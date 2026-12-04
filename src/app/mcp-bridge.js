// Pont entre le serveur MCP (server/pilou_mcp.py) et le jeu. Inactif sans « ?mcp » dans l'adresse.
import { riderInput } from '../game/rider-input.js';
import { jetons } from '../defis/shared/jetons.js';

const progressKey = 'skate.museum.discovered';
const enabled = new URLSearchParams(location.search).has('mcp') || sessionStorage.getItem('pilou.mcp') === '1';

function discovered() {
  try {
    const list = JSON.parse(localStorage.getItem(progressKey) ?? '[]');
    return Array.isArray(list) ? list.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function mountBadge() {
  const box = document.createElement('div');
  box.setAttribute('role', 'status');
  box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:min(360px,80vw);'
    + 'font:600 13px/1.35 system-ui,sans-serif;color:#0a0a0a;pointer-events:none;display:grid;gap:6px';
  const code = document.createElement('div');
  code.style.cssText = 'justify-self:start;background:#fff;border:2px solid #0a0a0a;border-radius:10px;padding:5px 9px';
  const bubble = document.createElement('div');
  bubble.style.cssText = 'background:#b78cff;border:2px solid #0a0a0a;border-radius:14px;padding:8px 11px;display:none';
  box.append(bubble, code);
  document.body.append(box);
  let hide = 0;
  return {
    code(text) { code.textContent = text; },
    say(text, seconds = 7) {
      bubble.textContent = text; // textContent : le texte de l'IA n'est jamais interprété comme du HTML.
      bubble.style.display = 'block';
      clearTimeout(hide);
      hide = setTimeout(() => { bubble.style.display = 'none'; }, seconds * 1000);
    },
  };
}

// Chasse au trésor de l'IA : énigmes affichées une par une, validées quand le joueur ouvre lui-même la fiche.
const huntKey = 'pilou.mcp.chasse';
const huntReward = 5;
let hunt = null;
let aiOpening = false;
try { hunt = JSON.parse(sessionStorage.getItem(huntKey)); } catch { hunt = null; }

function mountHunt() {
  const panel = document.createElement('div');
  panel.setAttribute('role', 'status');
  panel.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483000;display:none;'
    + 'width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;background:#fff6d8;color:#1a1024;'
    + 'border:3px solid #1a1024;border-radius:16px;box-shadow:5px 5px 0 #1a1024;font:600 14px/1.4 system-ui,sans-serif';
  const title = document.createElement('div');
  title.style.cssText = 'font-weight:900;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#7b3fe4';
  const riddle = document.createElement('div');
  riddle.style.cssText = 'margin:4px 0 8px;font-size:16px';
  const hint = document.createElement('button');
  hint.type = 'button';
  hint.textContent = 'Indice : montre-moi le chemin';
  hint.style.cssText = 'font:800 13px system-ui,sans-serif;padding:6px 10px;border:2px solid #1a1024;border-radius:10px;background:#ffd23f;cursor:pointer';
  hint.addEventListener('click', () => {
    if (!hunt || hunt.finie) return;
    const detail = { action: 'guide', id: hunt.etapes[hunt.i].cible, ok: false };
    window.dispatchEvent(new CustomEvent('pilou:mcp', { detail }));
    if (detail.ok) { hunt.indices++; save(); }
  });
  panel.append(title, riddle, hint);
  document.body.append(panel);
  return function render() {
    panel.style.display = hunt && !hunt.rangee ? 'block' : 'none';
    if (!hunt) return;
    hint.style.display = hunt.finie ? 'none' : '';
    title.textContent = hunt.finie ? `🏆 Chasse de l’IA terminée · +${huntReward} jetons` : `🗺️ Chasse de l’IA · énigme ${hunt.i + 1}/${hunt.etapes.length}`;
    riddle.textContent = hunt.finie ? 'Bravo, tu as retrouvé tous les souvenirs cachés !' : hunt.etapes[hunt.i].enigme;
  };
}

let renderHunt = () => {};
function save() {
  try { sessionStorage.setItem(huntKey, JSON.stringify(hunt)); } catch { /* La chasse vit encore en mémoire. */ }
  renderHunt();
}

function huntReport() {
  if (!hunt) return null;
  return { trouvees: hunt.etapes.slice(0, hunt.i).map(s => s.cible), total: hunt.etapes.length, finie: hunt.finie, indices: hunt.indices };
}

function onFiche(id, badge) {
  if (aiOpening || !hunt || hunt.finie || hunt.etapes[hunt.i].cible !== id) return;
  hunt.i++;
  if (hunt.i >= hunt.etapes.length) {
    hunt.finie = true;
    jetons.gagner(huntReward, 'Chasse au trésor de l’IA');
    badge.say('🏆 Chasse terminée ! L’IA te doit le respect.', 8);
    setTimeout(() => { if (hunt?.finie) { hunt.rangee = true; save(); } }, 12000);
    hunt.i = hunt.etapes.length;
  } else {
    badge.say('✅ Bien vu ! Énigme suivante en haut de l’écran.', 5);
  }
  save();
}

function trick() {
  // Le skate lit riderInput.crouch : s'accroupir puis relâcher déclenche un saut avec une figure.
  riderInput.crouch = true;
  setTimeout(() => { riderInput.crouch = false; }, 260);
}

function run(command, badge) {
  switch (command.action) {
    case 'message':
      badge.say(`🤖 IA : ${String(command.texte ?? '').slice(0, 160)}`);
      return { ok: true };
    case 'hunt': {
      const etapes = Array.isArray(command.etapes) ? command.etapes.slice(0, 5)
        .map(s => ({ cible: String(s?.cible ?? ''), enigme: String(s?.enigme ?? '').slice(0, 140) })) : [];
      if (etapes.length < 2) return { ok: false, raison: 'Chasse vide.' };
      hunt = { etapes, i: 0, finie: false, indices: 0 };
      save();
      badge.say('🗺️ L’IA a caché des souvenirs dans le parc. Lis l’énigme en haut !', 7);
      return { ok: true };
    }
    case 'open':
    case 'guide': {
      const detail = { action: command.action, id: command.cible, ok: false };
      aiOpening = command.action === 'open';
      window.dispatchEvent(new CustomEvent('pilou:mcp', { detail }));
      aiOpening = false;
      if (!detail.ok) {
        return { ok: false, raison: 'Le joueur doit être dans le skatepark, musée chargé, sans fiche déjà ouverte. Propose-lui de cliquer sur Play.' };
      }
      badge.say(command.action === 'open' ? '🤖 IA : je t’ouvre cette fiche.' : '🤖 IA : suis le chemin lumineux !');
      return { ok: true };
    }
    case 'trick':
      if (location.pathname !== '/skate') return { ok: false, raison: 'Le joueur est encore dans le menu.' };
      trick();
      badge.say('🤖 IA : kickflip demandé !', 4);
      return { ok: true };
    case 'confirm':
      badge.say(`⚠️ Une IA veut effacer tes découvertes. Si tu es d’accord, dicte-lui ce code : ${command.code}`, 45);
      return { ok: true };
    case 'reset':
      try {
        localStorage.removeItem(progressKey);
      } catch { /* Stockage indisponible : rien à effacer. */ }
      badge.say('Découvertes effacées. Rechargement…', 3);
      setTimeout(() => location.reload(), 1500);
      return { ok: true };
    default:
      return { ok: false, raison: 'Action inconnue.' };
  }
}

async function post(path, body) {
  const response = await fetch(`/api/mcp/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return response.ok ? response.json() : null;
}

async function start() {
  sessionStorage.setItem('pilou.mcp', '1');
  const badge = mountBadge();
  renderHunt = mountHunt();
  renderHunt();
  window.addEventListener('pilou:fiche', event => onFiche(event.detail?.id, badge));
  let sid = sessionStorage.getItem('pilou.mcp.sid');
  let shown = false;
  for (;;) {
    try {
      if (!shown) {
        // hello réutilise la session gardée après un rechargement et renvoie son code d'appairage.
        const hello = await post('hello', { sid });
        if (!hello) throw new Error('hello');
        sid = hello.sid;
        shown = true;
        sessionStorage.setItem('pilou.mcp.sid', sid);
        badge.code(`IA · code ${hello.code}`);
      }
      const state = { en_jeu: location.pathname === '/skate', decouvertes: discovered(), chasse: huntReport() };
      const reply = await post('poll', { sid, state });
      if (!reply) {
        sid = null;
        shown = false;
        sessionStorage.removeItem('pilou.mcp.sid');
        continue;
      }
      for (const command of reply.commands) {
        await post('ack', { sid, id: command.id, result: run(command, badge) });
      }
    } catch {
      badge.code('IA · serveur MCP injoignable');
    }
    await new Promise(resolve => setTimeout(resolve, 600));
  }
}

if (enabled) {
  const go = () => start();
  if (document.body) go();
  else addEventListener('DOMContentLoaded', go, { once: true });
}
