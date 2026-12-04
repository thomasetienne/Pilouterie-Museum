// Relais MCP stdio → HTTP : branché par .mcp.json, il lance le serveur du jeu si besoin et lit son jeton local.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const url = process.env.PILOU_MCP_URL ?? 'http://127.0.0.1:47683/mcp';
let session = null;
let protocolVersion = null;

const token = () => process.env.PILOU_MCP_TOKEN ?? readFileSync(process.env.PILOU_MCP_TOKEN_FILE ?? join(here, '.mcp-token'), 'utf8').trim();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function reachable() {
  try {
    await fetch(url, { method: 'GET', signal: AbortSignal.timeout(1500) });
    return true;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await reachable()) return;
  // Le Mac n'a que python3, Windows souvent que python : on essaie les deux.
  for (const python of ['python3', 'python']) {
    const child = spawn(python, ['-B', join(here, 'launch.py'), '--serve-only'], { detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', () => {});
    child.unref();
    for (let i = 0; i < 20; i++) {
      await sleep(250);
      if (await reachable()) return;
    }
  }
  throw new Error('impossible de lancer server/launch.py (Python 3 requis)');
}

async function forward(line) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: `Bearer ${token()}` };
  if (session) headers['Mcp-Session-Id'] = session;
  if (protocolVersion) headers['MCP-Protocol-Version'] = protocolVersion;
  const response = await fetch(url, { method: 'POST', headers, body: line });
  session = response.headers.get('Mcp-Session-Id') ?? session;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const body = await response.text();
  if (body && JSON.parse(line).method === 'initialize') protocolVersion = JSON.parse(body).result?.protocolVersion;
  return body;
}

const queue = [];
let busy = false;
async function drain() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const line = queue.shift();
    let body;
    try {
      await ensureServer();
      body = await forward(line);
    } catch (error) {
      let id = null;
      try { id = JSON.parse(line).id ?? null; } catch { /* ligne illisible */ }
      body = id === null ? '' : JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32000, message: `Serveur Pilouterie indisponible : ${error.message}` } });
    }
    if (body.trim()) process.stdout.write(`${body.trim()}\n`);
  }
  busy = false;
}

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  queue.push(line);
  drain();
});
