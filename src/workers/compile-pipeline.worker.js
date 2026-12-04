let dev = null;
let fail = null;
let count = 0;
// (?compileWorkersLog=1: what it has made, and what of it its collector has taken back, said twice a second)
let census = null;
const seen = (x, k) => { if (census) { census[k]++; census.fr.register(x, k); } return x; };
let leaving = false;
const layouts = new Map();
function res(v) {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(res);
  if (v.$ref !== undefined) return layouts.get(v.$ref);
  // (a module per pipeline, dropped with it: what's compiled stays in Safari's cache)
  if (v.$code !== undefined) return seen(dev.createShaderModule({ code: v.$code }), "m");
  const o = {};
  for (const k in v) o[k] = res(v[k]);
  return o;
}
const now = () => performance.timeOrigin + performance.now();
// one at a time: given them all at once, Safari answered none till it had
// done every one (an iPhone 12: all of a worker's ~44 at once, 9 s in),
// so the page could build nothing meanwhile
let chain = Promise.resolve();
async function compile(m) {
  const t0 = now();
  count++;
  // (the failures forced for testing: ?compileWorkersFail=)
  if (fail === "hang" && count > 10) return new Promise(() => {});
  if (fail === "crash" && count > 10) { setTimeout(() => { throw new Error("forced crash"); }); return new Promise(() => {}); }
  if (fail === "lost" && count === 11) dev.destroy();
  if (fail === "nocache") { postMessage({ id: m.id, ok: true, t0, t1: t0 + 200 }); return; }
  try {
    if (fail === "error" && count % 5 === 0) throw new Error("forced error");
    for (const [id, kind, d] of m.defs) {
      if (layouts.has(id)) continue;
      layouts.set(id, kind === "g" ? dev.createBindGroupLayout(res(d)) : dev.createPipelineLayout(res(d)));
    }
    const desc = res(m.desc);
    seen(await (m.kind === "render" ? dev.createRenderPipelineAsync(desc) : dev.createComputePipelineAsync(desc)), "p");
    postMessage({ id: m.id, ok: true, t0, t1: now() });
  } catch (err) {
    postMessage({ id: m.id, ok: false, error: String(err), t0, t1: now() });
  }
}
onmessage = async (e) => {
  const m = e.data;
  if (m.init) {
    fail = m.fail;
    if (m.log) {
      census = { p: 0, m: 0, dp: 0, dm: 0 };
      census.fr = new FinalizationRegistry((k) => { census["d" + k]++; });
      setInterval(() => postMessage({ stat: [census.p, census.m, census.dp, census.dm] }), 500);
    }
    try {
      if (fail === "init") throw new Error("forced init failure");
      const adapter = await navigator.gpu.requestAdapter();
      dev = await adapter.requestDevice({ requiredFeatures: m.features, requiredLimits: m.limits });
      dev.lost.then((i) => { if (!leaving) postMessage({ lost: i.reason + " " + i.message }); });
      postMessage({ ready: true });
    } catch (err) { postMessage({ ready: false, error: String(err) }); }
    return;
  }
  if (m.close) { leaving = true; try { dev && dev.destroy(); } catch (err) {} close(); return; }
  chain = chain.then(() => compile(m));
};
