import { radioTracks } from "../data/radio-playlist.js";
import { worldPreload, atlantisPreload } from "./preload.js";
import { soundCues } from "../data/sound-cues.js";
import { themeState, setTheme, useTheme } from "./theme.js";
import { loadLoadingAtlas } from "../rendering/atlas-png.js";
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "../devtools/render-scan.js",
      "../vendor/react/react-runtime.js",
      "../vendor/three/core.js",
      "../game/skate-world.js",
      "../vendor/rapier/rapier.js",
      "../vendor/react/react-three-fiber-webgpu.js",
      "../vendor/three/webgpu-renderer.js",
      "../vendor/three/shader-nodes.js",
      "../rendering/scene-effects.js",
      "../game/simulation-clock.js",
      "../game/rider-state.js",
      "/src/styles/scene-effects.css",
      "/src/styles/world.css",
      "../game/game-view.js",
      "/src/styles/game.css",
    ]),
) => i.map((i) => d[i]);
import { a as e, d as t, i as n, r, s as i, t as a } from "../vendor/react/react-runtime.js";
var o = t(e());
var c =
    typeof window > `u`
      ? null
      : new URLSearchParams(window.location.search).get(`debug`),
  l = c !== null && c !== `false` && c !== `0`;
if (l) {
  let e = window;
  if (!e.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    let t = new Map(),
      n = () => {};
    e.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      renderers: t,
      supportsFiber: !0,
      inject(e) {
        let n = t.size + 1;
        return (t.set(n, e), n);
      },
      checkDCE: n,
      onCommitFiberRoot: n,
      onCommitFiberUnmount: n,
      onPostCommitFiberRoot: n,
    };
  }
  n(
    () => import(`../devtools/render-scan.js`),
    __vite__mapDeps([0, 1, 2]),
    import.meta.url,
  ).catch((e) => {
    console.warn(`[render scan] failed to load`, e);
  });
}
var u =
    typeof window > `u`
      ? new URLSearchParams()
      : new URLSearchParams(window.location.search),
  d = `skate.compileWorkersOff`,
  f = (() => {
    try {
      return window.sessionStorage.getItem(d) === `1`;
    } catch {
      return !1;
    }
  })(),
  p = u.get(`compileWorkers`),
  m = p === null ? 2 : Math.max(0, Math.floor(Number(p)) || 0),
  h = f ? 0 : m,
  g = u.get(`compileWorkersReload`) !== `0` && u.get(`gpuReload`) !== `0`,
  _ = u.get(`compileWorkersFail`),
  v = u.get(`compileWorkersLog`) === `1`,
  y = 1e4,
  b = 5,
  x = Number(u.get(`compileWorkersIdle`) ?? 2000),
  S = 6e4,
  C = 80,
  w = {
    worker: 0,
    page: 0,
    failed: 0,
    ready: [],
    starts: 0,
    stops: 0,
    cacheSeen: 0,
    cacheSlow: 0,
    lost: !1,
    offAfterLoss: f,
    gaveUp: null,
    live: [],
    errors: [],
    log: [],
  },
  T = (e) => {
    w.errors.length < 20 && w.errors.push(e);
  },
  E = null,
  D = !1,
  O = null,
  te = 0,
  k = !1,
  ne = !1,
  re = 0,
  ie = 0;
function disableCompileWorkers(e) {
  if (!w.gaveUp) {
    ((w.gaveUp = e), T(e), (k = !0));
    for (let e of E ?? []) terminateCompileWorker(e);
  }
}
function terminateCompileWorker(e) {
  if (e.dead) return;
  ((e.dead = !0), (e.ready = !1));
  let t = [...e.waiting.values()];
  (e.waiting.clear(), e.costs.clear(), (e.busy = 0));
  try {
    e.worker.terminate();
  } catch {}
  for (let e of t) e(!1);
}
function A(e, t) {
  e.dead || (T(t), (k = !0), terminateCompileWorker(e));
}
function se() {
  re = 0;
  let e = performance.now(),
    t = 1 / 0;
  for (let n of E ?? []) {
    if (n.dead || n.waiting.size === 0) continue;
    let r = n.progress + y - e;
    r <= 0 ? A(n, `stalled: no answer in ${y} ms`) : (t = Math.min(t, r));
  }
  t < 1 / 0 && (re = window.setTimeout(se, t + 50));
}
function ce() {
  (window.clearTimeout(ie),
    (ie = window.setTimeout(
      () => {
        if (E && !E.some((e) => e.waiting.size > 0)) {
          for (let e of E)
            if (!e.dead) {
              ((e.dead = !0), (e.ready = !1));
              try {
                e.worker.postMessage({ close: !0 });
              } catch {
                e.worker.terminate();
              }
            }
          ((E = null), w.stops++);
        }
      },
      ne ? x : S,
    )));
}
typeof window < `u` &&
  typeof document < `u` &&
  (window.addEventListener(
    `skate-loader-done`,
    () => {
      ((ne = !0), E && E.every((e) => e.waiting.size === 0) && ce());
    },
    { once: !0 },
  ),
  document.addEventListener(`visibilitychange`, () => {
    let e = performance.now();
    for (let t of E ?? []) t.progress = e;
  }));
function le(e, t) {
  e < C || (w.cacheSeen++, t >= e && w.cacheSlow++);
}
var ue = `skate.gpuLostReloads`,
  de = 2,
  fe = !1;
function pe(e, t) {
  (window.addEventListener(`pagehide`, () => (fe = !0)),
    e.lost
      .then((e) => {
        if (fe || t()) return;
        (T(`page device lost: ${e?.reason} ${e?.message}`), (w.lost = !0));
        let n = 0;
        try {
          ((n = Number(window.sessionStorage.getItem(ue) ?? 0)),
            window.sessionStorage.setItem(ue, String(n + 1)),
            window.sessionStorage.setItem(d, `1`));
        } catch {
          return;
        }
        g && n < de && window.location.reload();
      })
      .catch(() => {}));
}
var me = new WeakMap(),
  he = new Map(),
  ge = 0,
  _e = () => void 0;
function ve() {
  ((D = !0), O && be(O));
}
function startCompileWorkers(e) {
  ((O ??= e), D && be(O));
}
function be(e) {
  if (E || k || h === 0 || !D) return;
  if (typeof Worker > `u`) {
    k = !0;
    return;
  }
  let t = [];
  try {
    if (_ === `spawn`) throw Error(`forced spawn failure`);
    let n = [...e.features],
      r = {};
    for (let t in e.limits) {
      let n = e.limits[t];
      typeof n == `number` && (r[t] = n);
    }
    const workerUrl = new URL("../workers/compile-pipeline.worker.js", import.meta.url);
    for (let e = 0; e < h; e++) {
      let e = {
        worker: new Worker(workerUrl),
        ready: !1,
        dead: !1,
        busy: 0,
        costs: new Map(),
        has: new Set(),
        waiting: new Map(),
        progress: 0,
        errors: 0,
      };
      (t.push(e),
        (e.worker.onmessage = (t) => handleCompileWorkerMessage(e, t.data)),
        (e.worker.onerror = (t) => {
          (t.preventDefault?.(), A(e, `worker error: ${t.message ?? `?`}`));
        }),
        e.worker.postMessage({
          init: !0,
          features: n,
          limits: r,
          fail: _,
          log: v,
        }));
    }
  } catch (e) {
    for (let e of t) terminateCompileWorker(e);
    ((E = []), disableCompileWorkers(`no workers: ${String(e)}`));
    return;
  }
  ((E = t), w.starts++);
}
function handleCompileWorkerMessage(e, t) {
  if (e.dead) return;
  if (`ready` in t) {
    ((e.ready = t.ready === !0),
      e.ready
        ? w.ready.push(Math.round(performance.now()))
        : A(e, `no device: ${t.error ?? `?`}`));
    return;
  }
  if (`stat` in t) {
    w.live.length < 600 &&
      w.live.push([
        Math.round(performance.now()),
        E?.indexOf(e) ?? -1,
        ...t.stat,
      ]);
    return;
  }
  if (`lost` in t) {
    A(e, `device lost: ${t.lost}`);
    return;
  }
  let n = e.waiting.get(t.id);
  if (!n) return;
  ((e.progress = performance.now()),
    (e.busy -= e.costs.get(t.id) ?? 0),
    e.costs.delete(t.id),
    e.waiting.delete(t.id),
    t.ok !== !0 &&
      (T(`compile failed: ${String(t.error).slice(0, 300)}`),
      ++e.errors >= b && disableCompileWorkers(`${b} compiles failed on a worker`)));
  let r = performance.timeOrigin;
  (n(t.ok === !0, t.t0 - r, t.t1 - r),
    E && E.every((e) => e.waiting.size === 0) && ce());
}
function j(e, t) {
  if (typeof e != `object` || !e) return e;
  if (Array.isArray(e)) return e.map((e) => j(e, t));
  let n = me.get(e);
  if (n) return (t.add(n), { $ref: n });
  let r = _e(e);
  if (r !== void 0) return { $code: r };
  let i = {};
  for (let n of Object.keys(e)) {
    let r = e[n];
    typeof r != `function` && (i[n] = j(r, t));
  }
  return i;
}
function Se(e, t) {
  let n = [],
    r = (t) => {
      if (e.has.has(t)) return;
      let i = he.get(t);
      if (i) {
        if ((e.has.add(t), i[0] === `l`)) {
          let e = new Set();
          (Ce(i[1], e), e.forEach(r));
        }
        n.push([t, i[0], i[1]]);
      }
    };
  return (t.forEach(r), n);
}
function Ce(e, t) {
  if (typeof e == `object` && e) {
    if (Array.isArray(e)) return e.forEach((e) => Ce(e, t));
    if (typeof e.$ref == `string`) t.add(e.$ref);
    else for (let n of Object.keys(e)) Ce(e[n], t);
  }
}
function we(e, t, n) {
  let r = e + ge++;
  (me.set(t, r), he.set(r, [e, j(n, new Set())]));
}
function Te(e) {
  _e = e;
}
var Ee = new Set(),
  De = 5,
  Oe = 60,
  ke = 2.4;
function Ae(e) {
  let t = De;
  for (let n of e) Ee.has(n) || (Ee.add(n), (t += Oe + (ke * n.length) / 1e3));
  return t;
}
var je = (e) => {
  let t = window.__shaderNonce;
  return t ? t(e) : e;
};
function Me(e, t) {
  return (e.then(t).catch(() => {}), e);
}
function Ne(e, t, n, r) {
  be(e);
  let i = [Math.round(performance.now()), -1, 0, 0, n.label ?? ``, 0, 0];
  v && w.log.push(i);
  let a = () => (
      w.page++,
      Me(r(), () => (i[3] = Math.round(performance.now())))
    ),
    o = null;
  for (let e of E ?? []) e.ready && (!o || e.busy < o.busy) && (o = e);
  if (!o) return a();
  let s,
    c = 0;
  try {
    let e = new Set(),
      r = [],
      i = (e) => {
        if (typeof e != `object` || !e) return e;
        if (Array.isArray(e)) return e.map(i);
        if (typeof e.$code == `string`) {
          let t = je(e.$code);
          return (r.push(t), { $code: t });
        }
        let t = {};
        for (let n of Object.keys(e)) t[n] = i(e[n]);
        return t;
      },
      a = i(j(n, e));
    ((c = Ae(r)), (s = { id: te++, kind: t, desc: a, defs: i(Se(o, e)) }));
  } catch (e) {
    return (T(`not sent: ${String(e)}`), a());
  }
  let l = o;
  return new Promise((e) => {
    (l.waiting.size === 0 && (l.progress = performance.now()),
      (l.busy += c),
      l.costs.set(s.id, c),
      l.waiting.set(s.id, (t, n, r) => {
        ((i[5] = Math.round(n ?? 0)), (i[6] = Math.round(r ?? 0)), e(t));
      }),
      window.clearTimeout(ie));
    try {
      l.worker.postMessage(s);
    } catch (e) {
      A(l, `not sent: ${String(e)}`);
      return;
    }
    re ||= window.setTimeout(se, 10050);
  }).then((e) => {
    let t = performance.now();
    return e
      ? (w.worker++,
        (i[1] = E?.indexOf(l) ?? 0),
        (i[2] = Math.round(t)),
        Me(r(), () => {
          let e = performance.now();
          ((i[3] = Math.round(e)), le(i[6] - i[5], e - t));
        }))
      : (w.failed++, a());
  });
}
typeof window < `u` && (window.__workerPipelines = w);
var Pe = globalThis.GPUDevice,
  M = globalThis.navigator?.userAgent ?? ``,
  Fe =
    /iPhone|iPad|iPod/.test(M) ||
    (/AppleWebKit/.test(M) &&
      /Version\/[\d.]+.*Safari/.test(M) &&
      /Chrome|Chromium|Edg|Android/.test(M) === !1) ||
    (typeof navigator < `u` &&
      navigator.maxTouchPoints > 1 &&
      /Macintosh/.test(M)),
  Ie = Pe !== void 0 && Fe,
  N = { copies: 0 },
  Le = [
    `createRenderPipeline`,
    `createRenderPipelineAsync`,
    `createComputePipeline`,
    `createComputePipelineAsync`,
  ],
  Re = [`vertex`, `fragment`, `compute`],
  ze =
    typeof window < `u` &&
    new URLSearchParams(window.location.search).get(`keepModules`) === `1`;
if (Ie && ze) {
  let e = Pe.prototype,
    t = new WeakMap(),
    n = new WeakSet(),
    r = e.createShaderModule;
  e.createShaderModule = function (e) {
    let n = r.call(this, e);
    return (t.set(n, { code: e.code, label: e.label }), n);
  };
  let i = (e, i) => {
    if (!i?.module) return i;
    let a = i.module;
    if (!n.has(a)) return (n.add(a), i);
    let o = t.get(a);
    if (!o) return i;
    N.copies++;
    let s = r.call(e, o);
    return (n.add(s), { ...i, module: s });
  };
  for (let t of Le) {
    let n = e[t];
    n &&
      (e[t] = function (e) {
        let t = { ...e };
        for (let n of Re) e[n] && (t[n] = i(this, e[n]));
        return n.call(this, t);
      });
  }
  window.__freshModules = N;
} else if (Ie) {
  let e = Pe.prototype,
    t = e.createShaderModule;
  class n {
    device;
    desc;
    constructor(e, t) {
      ((this.device = e), (this.desc = t));
    }
    get label() {
      return this.desc.label ?? ``;
    }
    set label(e) {
      this.desc.label = e;
    }
    getCompilationInfo() {
      return t.call(this.device, this.desc).getCompilationInfo();
    }
  }
  e.createShaderModule = function (e) {
    return typeof e?.code == `string` ? new n(this, { ...e }) : t.call(this, e);
  };
  let r = (e, r) =>
    r?.module instanceof n
      ? (N.copies++, { ...r, module: t.call(e, r.module.desc) })
      : r;
  Te((e) => (e instanceof n ? e.desc.code : void 0));
  let i = globalThis.GPUAdapter?.prototype;
  if (i?.requestDevice) {
    let t = i.requestDevice,
      n = new WeakSet(),
      r = !1,
      a = e.destroy;
    ((e.destroy = function () {
      return (n.add(this), a.call(this));
    }),
      (i.requestDevice = async function (e) {
        let i = await t.call(this, e);
        try {
          r || ((r = !0), pe(i, () => n.has(i)), startCompileWorkers(i));
        } catch {}
        return i;
      }));
  }
  for (let [t, n] of [
    [`createBindGroupLayout`, `g`],
    [`createPipelineLayout`, `l`],
  ]) {
    let r = e[t];
    e[t] = function (e) {
      let t = r.call(this, e);
      try {
        we(n, t, e);
      } catch {}
      return t;
    };
  }
  let a = (e) => {
    if (Array.isArray(e)) return e.map(a);
    if (
      typeof e != `object` ||
      !e ||
      e instanceof n ||
      Object.prototype.toString.call(e) !== `[object Object]`
    )
      return e;
    let t = {};
    for (let n of Object.keys(e)) t[n] = a(e[n]);
    return t;
  };
  for (let t of Le) {
    let n = e[t];
    if (!n) continue;
    let i = t.startsWith(`createCompute`) ? `compute` : `render`,
      o = t.endsWith(`Async`);
    e[t] = function (e) {
      let t = (e) => {
        let t = { ...e };
        for (let n of Re) e[n] && (t[n] = r(this, e[n]));
        return t;
      };
      if (!o) return n.call(this, t(e));
      let s = a(e);
      return Ne(this, i, s, () => n.call(this, t(s)));
    };
  }
  window.__freshModules = N;
}
var Be = `[xyzw]{1,4}|[rgba]{1,4}`,
  Ve = RegExp(`(?<=[\\w\\])])\\.(${Be})\\.(${Be})\\b`, `g`),
  He = (e, t) => {
    let n = ``;
    for (let r of t) {
      let t = `xyzw`.indexOf(r) >= 0 ? `xyzw`.indexOf(r) : `rgba`.indexOf(r);
      if (t >= e.length) return null;
      n += e[t];
    }
    return n;
  },
  Ue = (e) => {
    if (!/\.(?:[xyzw]{1,4}|[rgba]{1,4})\.(?:[xyzw]|[rgba])/.test(e)) return e;
    let t = e,
      n;
    do
      ((n = t),
        (t = t.replace(Ve, (e, t, n) => {
          let r = He(t, n);
          return r === null ? e : `.${r}`;
        })));
    while (t !== n);
    return t;
  },
  We = globalThis.navigator?.userAgent ?? ``,
  Ge = /Chrome\/|Chromium\//.test(We) && !/iPhone|iPad|iPod/.test(We),
  Ke = globalThis.GPUDevice?.prototype;
if (Ge && Ke?.createShaderModule) {
  let e = Ke.createShaderModule;
  Ke.createShaderModule = function (t) {
    if (typeof t?.code != `string`) return e.call(this, t);
    let n = Ue(t.code);
    return e.call(this, n === t.code ? t : { ...t, code: n });
  };
}
var P = t(i()),
  F = r(),
  qe = 0.85,
  Je = Math.PI * 1.25,
  Ye = 2.1,
  Xe = 1.2,
  Ze = 2.8,
  Qe = 9.2;
function $e(e) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  let t = Math.exp(-9.2 * e) * (1 + Qe * e),
    n = e <= 0.7 ? 0 : (e - 0.7) / 0.3;
  return 1 - t * (1 - n * n * (3 - 2 * n));
}
function et(e, t = 0.35) {
  let n = Je * $e(e / qe),
    r = 5.199999999999999,
    i = e - Ye,
    a = 0;
  if (i > 0) {
    let e = Math.floor(i / r),
      t = i - e * r;
    a = Math.PI * (e * 2 + $e(t / Xe) + $e((t - Ze) / Xe));
  }
  return t * e + n + a;
}
var tt = `loading`,
  nt = () => tt;
function rt(e) {
  tt !== e && (tt = e);
}
var it = !1,
  at = null,
  ot = !1,
  st = (e = !1) => {
    ((it ||= e), rt(`paper`));
  },
  ct = () => rt(`scene`),
  lt = () => it,
  ut = (e) => {
    at = e;
  },
  dt = () => at,
  ft = () => {
    ot = !0;
  },
  pt = () => ot,
  mt = (e) =>
    et(
      e.hold ?? (performance.timeOrigin + performance.now() - e.t0) / 1e3,
      e.spin,
    ),
  gt = new URL(`/assets/fonts/InterfaceSans.woff2`, import.meta.url).href,
  vt = `#f7f7f5`,
  yt = `#0a0a0a`;
var Et = () => (themeState.current === `dark` ? yt : vt),
  Dt = new Map();
function createModuleWorker(e, t = {}) {
  let n = new URL(e, location.href),
    r = { ...t, type: `module` };
  if (n.origin === location.origin) return new Worker(n, r);
  let i = Dt.get(n.href);
  return (
    i ||
      ((i = URL.createObjectURL(
        new Blob([`import ${JSON.stringify(n.href)};`], {
          type: `text/javascript`,
        }),
      )),
      Dt.set(n.href, i)),
    new Worker(i, r)
  );
}
var kt = new URL(`../workers/loading-animation.worker.js`, import.meta.url).href,
  isSafariWebKit = (e) => /AppleWebKit/.test(e) && !/Chrome\/|Chromium\/|Edg\//.test(e),
  supportsOffscreenCanvas = () =>
    typeof OffscreenCanvas < `u` &&
    `transferControlToOffscreen` in HTMLCanvasElement.prototype;
function mountLoadingAnimation(
  e,
  { onReady: t, onError: n, noReel: r = !1, ring: i = !1, paper: a },
) {
  if (!supportsOffscreenCanvas()) return null;
  let o = document.createElement(`canvas`);
  ((o.className = `ls-kinetic`),
    o.setAttribute(`aria-hidden`, `true`),
    e.prepend(o));
  // The intro is a separate full-screen GPU canvas alongside the game renderer.
  const scale = () => Math.min(window.devicePixelRatio || 1,
    1920 / Math.max(o.clientWidth, o.clientHeight, 1));
  let s = scale(),
    c = () => ({
      w: Math.round(o.clientWidth * scale()),
      h: Math.round(o.clientHeight * scale()),
    }),
    l = i
      ? Promise.race([
          loadLoadingAtlas().then((pixels) => pixels.buffer),
          new Promise((e) => window.setTimeout(() => e(null), 8e3)),
        ]).catch(() => null)
      : Promise.resolve(null),
    u,
    d = [],
    f = isSafariWebKit(navigator.userAgent),
    p = 0,
    m = () => {
      (u.postMessage({ type: `shown` }), (p = requestAnimationFrame(m)));
    },
    h = null,
    g = null,
    _ = null,
    v = null;
  try {
    u = createModuleWorker(kt);
  } catch (error) {
    o.remove();
    throw error;
  }
  ((u.onmessage = (e) => {
    let r = e.data;
    if (r.type === `ready`) t();
    else if (r.type === `revealing`) {
      if (r.globe && _) {
        let e = o.getBoundingClientRect();
        _({ ...r.globe, x: e.left + e.width / 2, y: e.top + e.height / 2 });
      }
      g?.(r.ms ?? 0);
    } else
      r.type === `handed`
        ? v?.()
        : r.type === `error`
          ? n(r.message ?? `error`)
          : r.type === `stats`
            ? d.shift()?.(r.stats)
            : r.type === `revealed` && h?.();
  }),
    (u.onerror = (e) => n(e.message)));
  let y;
  try {
    y = o.transferControlToOffscreen();
  } catch (error) {
    u.terminate();
    o.remove();
    throw error;
  }
  (u.postMessage(
    {
      type: `init`,
      canvas: y,
      ...c(),
      dpr: s,
      paced: f,
      dark: themeState.current === `dark`,
      noReel: r,
      ring: i,
      paper: a,
      fontURL: new URL(gt, location.href).href,
    },
    [y],
  ),
    i && l.then((e) => u.postMessage({ type: `field`, buf: e }, e ? [e] : [])));
  let b = new ResizeObserver(() => u.postMessage({ type: `resize`, ...c() }));
  return (
    b.observe(o),
    f && (p = requestAnimationFrame(m)),
    {
      stop: () => {
        (cancelAnimationFrame(p),
          b.disconnect(),
          u.postMessage({ type: `stop` }),
          u.terminate(),
          o.remove());
      },
      reveal: (e, t) =>
        new Promise((n) => {
          let r = window.setTimeout(n, e + 1500);
          ((g = (t) => {
            (window.clearTimeout(r),
              (r = window.setTimeout(n, Math.max(e, t) + 1500)));
          }),
            (h = () => {
              (window.clearTimeout(r), n());
            }));
          let { onGlobe: i, onHanded: a, ...o } = t ?? {};
          ((_ = i ?? null),
            (v = a ?? null),
            u.postMessage({ type: `reveal`, ms: e, ...o }));
        }),
      hold: (e) => u.postMessage({ type: `hold`, t: e }),
      progress: (e) => u.postMessage({ type: `progress`, pct: e }),
      stats: () =>
        new Promise((e) => {
          (d.push(e), u.postMessage({ type: `stats` }));
        }),
      bench: (e) =>
        new Promise((t) => {
          (d.push(t), u.postMessage({ type: `bench`, ts: e }));
        }),
    }
  );
}
var Nt = {
    files: null,
    dashReady: !1,
    presented: false,
    levelReady: !1,
    shadowsPending: !1,
    shadowsReady: !1,
    shadersPending: !1,
    shadersReady: !1,
    atlantisPending: !1,
    atlantisReady: !1,
  },
  Pt = new Set();
function L(e) {
  Nt = { ...Nt, ...e };
  for (let e of Pt) e();
}
var R = {
  get: () => Nt,
  subscribe(e) {
    return (
      Pt.add(e),
      () => {
        Pt.delete(e);
      }
    );
  },
};
if (typeof window < `u`) {
  let e = (e, t) => window.addEventListener(e, t);
  (e(`skate-loading`, (e) => L({ files: e.detail })),
    e("skate-view-presented", () => L({ presented: true })),
    e(`skate-dash-ready`, () => L({ dashReady: !0 })),
    e(`skate-level-ready`, () => L({ levelReady: !0 })),
    e(`skate-shadows-pending`, () => L({ shadowsPending: !0 })),
    e(`skate-shadows-ready`, () => L({ shadowsReady: !0 })),
    e(`skate-shaders-pending`, () =>
      L({ shadersPending: !0, shadersReady: !1 }),
    ),
    e(`skate-shaders-ready`, () => L({ shadersReady: !0 })),
    e(`skate-atlantis-pending`, () => L({ atlantisPending: !0 })),
    e(`skate-atlantis-ready`, () => L({ atlantisReady: !0 })));
}
var Ft = 8e3,
  It = 400,
  Lt = 5e3,
  Rt = 1e4,
  zt = 15e3,
  Bt = 6;
function Vt(e, t) {
  let n = { pct: 0, done: !1 },
    r = new Set(),
    i = !1,
    a = 0,
    o = 0,
    s = () => {},
    c = (e) => {
      if (e.pct !== n.pct || e.done !== n.done) {
        n = e;
        for (let e of r) e();
      }
    },
    l = () => {
      if (n.done) return;
      let t = performance.now(),
        r = e(R.get(), t),
        i = Math.max(n.pct, Math.min(99, Math.round(r.pct)));
      ((a = r.settled ? a || t : 0),
        !a || t - a < It || r.held
          ? c({ pct: i, done: !1 })
          : (window.clearInterval(o), s(), c({ pct: 100, done: !0 })));
    };
  return {
    get: () => n,
    subscribe(e) {
      return (
        r.add(e),
        () => {
          r.delete(e);
        }
      );
    },
    start() {
      i ||
        typeof window > `u` ||
        ((i = !0),
        t?.(R.get(), performance.now()),
        (s = R.subscribe(l)),
        (o = window.setInterval(l, 100)),
        l());
    },
  };
}
var Ht = (e, t) => Math.min(15, (15 * (t - e)) / Ft),
  Ut = 0,
  Wt = Vt(
    (e, t) => ({
      pct: e.files
        ? 15 + e.files.progress * 0.7 + (e.dashReady ? 15 : 0)
        : Ht(Ut, t),
      settled: e.files !== null && e.dashReady && !e.files.active,
      held: !1,
    }),
    (e, t) => {
      Ut = t;
    },
  ),
  Gt = { loaded: 0, total: 0 },
  Kt = 0,
  z = 0,
  qt = !1;
function Jt() {
  qt = !0;
}
var Yt = Vt(
    (e, t) => {
      let n = e.files,
        r = n
          ? Math.min(
              1,
              Math.max(
                0,
                (n.loaded - Gt.loaded) / Math.max(1, n.total - Gt.total),
              ),
            )
          : 0;
      e.levelReady && !z && (z = t);
      let i = (e) => z > 0 && t - z > e,
        a = !e.shadowsPending || e.shadowsReady || i(Lt),
        o = !e.shadersPending || e.shadersReady || i(Rt),
        s = !e.atlantisPending || e.atlantisReady || i(zt),
        c =
          15 +
          r * 70 +
          (e.levelReady ? 7 : 0) +
          (e.levelReady && o ? 3 : 0) +
          (e.levelReady && a ? 5 : 0);
      return {
        pct: qt
          ? e.atlantisPending
            ? (c * 94) / 100 + (s ? Bt : 0)
            : c
          : Ht(Kt, t),
        settled: qt && e.levelReady && !(n?.active ?? !1),
        held: !a || !o || !s,
      };
    },
    (e, t) => {
      ((Gt = { loaded: e.files?.loaded ?? 0, total: e.files?.total ?? 0 }),
        (Kt = t));
    },
  ),
  Xt = `/skate`,
  Zt = () => (window.location?.pathname ?? ``).replace(/\/+$/, ``) === Xt,
  Qt = typeof window > `u` || Zt() ? `/` : (window.location?.pathname ?? `/`),
  $t = () => typeof window < `u` && Zt(),
  en = $t(),
  tn = !en;
function nn(e) {
  if (typeof window > `u` || $t() === e) return;
  let { search: t, hash: n } = window.location;
  window.history.pushState(window.history.state, ``, `${e ? Xt : Qt}${t}${n}`);
}
var dn = en ? Yt : Wt,
  fn = (e) => dn.subscribe(e),
  pn = () => dn.get(),
  mn = ({ onDone, onGone }) => {
    const screen = document.getElementById("loading-screen");
    const animation = P.useRef(null);
    const { pct, done } = P.useSyncExternalStore(fn, pn);
    const presented = P.useSyncExternalStore(R.subscribe, () => R.get().presented);
    const leaving = done && presented;
    const percent = leaving ? 100 : Math.min(pct, 99);

    P.useEffect(() => dn.start(), []);
    P.useEffect(() => {
      if (!screen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const fallback = () => {
        screen.classList.remove("is-on");
        animation.current?.stop();
        animation.current = null;
      };
      try {
        animation.current = mountLoadingAnimation(screen, {
          ring: true,
          onReady: () => screen.classList.add("is-on"),
          onError: fallback,
        });
      } catch {
        fallback();
      }
      return fallback;
    }, [screen]);
    P.useLayoutEffect(() => {
      if (!screen) return;
      screen.setAttribute("aria-valuenow", percent);
      screen.querySelector("#loading-percent").textContent = percent + "%";
      animation.current?.progress(percent);
    }, [screen, percent]);
    P.useEffect(() => {
      if (!done) return;
      onDone?.();
      if (tn) { st(); ft(); }
    }, [done, onDone]);
    P.useEffect(() => {
      if (!leaving || !screen) return;
      screen.classList.add("is-leaving");
      const timer = setTimeout(() => {
        animation.current?.stop();
        animation.current = null;
        screen.remove();
        onGone?.();
      }, 220);
      return () => clearTimeout(timer);
    }, [leaving, screen, onGone]);
    return null;
  },
  H = a((e) => ({
    mode: `skating`,
    setMode: (t) => e((e) => (e.mode === t ? e : { mode: t })),
  })),
  hn = (e) => H.getState().setMode(e),
  gn = new Set(),
  _n = (e, t = `countdown`) => {
    e ? gn.add(t) : gn.delete(t);
  },
  vn = () => H.getState().mode === `skating` && gn.size === 0,
  yn = () => H((e) => e.mode === `skating`),
  bn = new Set(),
  xn = null,
  U = [],
  Sn = 200;
function W(e, ...[t]) {
  let n = t ?? {};
  if ((xn?.(e, n), U)) U.length < Sn && U.push([e, n]);
  else
    for (let t of bn)
      try {
        t(e, n);
      } catch (e) {
        console.error(`[gameEvent] listener:`, e);
      }
}
function Cn(e) {
  xn = e;
}
function wn(e) {
  bn.add(e);
  let t = U;
  if (((U = null), t))
    for (let [n, r] of t)
      try {
        e(n, r);
      } catch (e) {
        console.error(`[gameEvent] listener:`, e);
      }
  return () => {
    bn.delete(e);
  };
}
var Tn = class {
    size;
    random;
    order = [];
    last = -1;
    constructor(e, t = Math.random) {
      ((this.size = e), (this.random = t));
    }
    next() {
      if (this.size <= 1) return 0;
      if (this.order.length === 0) {
        let e = Array.from({ length: this.size }, (e, t) => t);
        for (let t = e.length - 1; t > 0; t--) {
          let n = Math.floor(this.random() * (t + 1));
          [e[t], e[n]] = [e[n], e[t]];
        }
        (e[e.length - 1] === this.last &&
          ([e[0], e[e.length - 1]] = [e[e.length - 1], e[0]]),
          (this.order = e));
      }
      return ((this.last = this.order.pop()), this.last);
    }
  },
  En = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  Dn = (e) => En(e) ** 2,
  G = (e) => 10 ** (e / 20),
  On = [`sfx`, `ui`, `music`],
  kn = { muffle: 0, reverb: 0 },
  An = { sfx: kn, ui: kn, music: kn, wobble: 0 },
  jn = 2e4,
  Mn = 4,
  Nn = 250,
  Pn = [-5.33, 2.33],
  Fn = 3,
  In = 0.025,
  Ln = 0.004,
  Rn = 0.7,
  zn = 6e3,
  Bn = 600,
  Vn = 0.01,
  Hn = (e) => (e < 0 ? 0 : e > 1 ? 1 : e);
function Un(e, t) {
  let n = t / 2;
  return e <= 0 ? n : Math.min(n, jn * (200 / jn) ** Hn(e));
}
function Wn(e) {
  let t = (Hn(e) * Math.PI) / 2;
  return [Math.cos(t), Math.sin(t)];
}
function Gn(e, t, n = Math.random) {
  let r = e.sampleRate,
    i = Math.max(1, Math.round(t * r)),
    a = e.createBuffer(2, i, r),
    o = Math.max(1, Vn * r),
    s = Math.exp(Math.log(0.001) / i);
  for (let e = 0; e < 2; e++) {
    let t = a.getChannelData(e),
      c = 0,
      l = 1,
      u = 0,
      d = 0;
    for (let e = 0; e < i; e++) {
      if (e % 128 == 0) {
        let t = zn * (Bn / zn) ** (e / i);
        u = 1 - Math.exp((-2 * Math.PI * t) / r);
      }
      c += u * (n() * 2 - 1 - c);
      let a = l * Math.min(1, e / o);
      ((t[e] = c * a), (d += (a * a) / 3), (l *= s));
    }
    let f = 1 / Math.sqrt(d);
    for (let e = 0; e < i; e++) t[e] *= f;
  }
  return a;
}
function K(e, t, n, r, i = !1) {
  (e.cancelScheduledValues(n),
    r <= 0
      ? e.setValueAtTime(t, n)
      : (e.setValueAtTime(e.value, n),
        i
          ? e.exponentialRampToValueAtTime(t, n + r)
          : e.linearRampToValueAtTime(t, n + r)));
}
var Kn = class {
    input;
    second;
    shelf;
    dry;
    send;
    constructor(e, t) {
      let n = (t) => {
        let n = e.createBiquadFilter();
        return (
          (n.type = `lowpass`),
          (n.frequency.value = e.sampleRate / 2),
          (n.Q.value = t),
          n
        );
      };
      ((this.input = n(Pn[0])),
        (this.second = n(Pn[1])),
        (this.shelf = e.createBiquadFilter()),
        (this.shelf.type = `lowshelf`),
        (this.shelf.frequency.value = Nn),
        (this.shelf.gain.value = 0),
        (this.dry = e.createGain()),
        (this.send = e.createGain()),
        (this.send.gain.value = 0),
        this.input.connect(this.second).connect(this.shelf).connect(this.dry),
        this.dry.connect(t),
        this.shelf.connect(this.send));
    }
    set(e, t, n) {
      let r = Un(e.muffle, this.input.context.sampleRate);
      (K(this.input.frequency, r, t, n, !0),
        K(this.second.frequency, r, t, n, !0),
        K(this.shelf.gain, Hn(e.muffle) * Mn, t, n));
      let [i, a] = Wn(e.reverb);
      (K(this.dry.gain, i, t, n), K(this.send.gain, a, t, n));
    }
    dispose() {
      for (let e of [this.input, this.second, this.shelf, this.dry, this.send])
        e.disconnect();
    }
  },
  qn = class {
    ctx;
    out;
    lanes;
    reverb = null;
    constructor(e, t) {
      ((this.ctx = e),
        (this.out = t),
        (this.lanes = {
          sfx: new Kn(e, t),
          ui: new Kn(e, t),
          music: new Kn(e, t),
        }));
    }
    input(e) {
      return this.lanes[e].input;
    }
    prepare() {
      this.makeReverb();
    }
    set(e, t) {
      let n = this.ctx.currentTime;
      On.some((t) => e[t].reverb > 0) && this.makeReverb();
      for (let r of On) this.lanes[r].set(e[r], n, t);
      this.reverb && K(this.reverb.depth.gain, Hn(e.wobble) * Ln, n, t);
    }
    makeReverb() {
      if (this.reverb) return;
      let e = this.ctx,
        t = e.createConvolver();
      ((t.normalize = !1), (t.buffer = Gn(e, Fn)));
      let n = e.createDelay(0.033);
      n.delayTime.value = In;
      let r = e.createOscillator();
      r.frequency.value = Rn;
      let i = e.createGain();
      ((i.gain.value = 0),
        r.connect(i).connect(n.delayTime),
        r.start(),
        t.connect(n).connect(this.out));
      for (let e of On) this.lanes[e].send.connect(t);
      this.reverb = { convolver: t, delay: n, sway: r, depth: i };
    }
    dispose() {
      for (let e of On) this.lanes[e].dispose();
      let e = this.reverb;
      if (((this.reverb = null), e)) {
        e.sway.stop();
        for (let t of [e.sway, e.depth, e.convolver, e.delay]) t.disconnect();
      }
    }
  },
  Jn = [`board`, `tricks`, `impacts`, `world`, `ambience`, `ui`, `music`],
  Yn = { ui: `ui`, music: `music` },
  Xn = 48e3,
  Zn = -12,
  Qn = 0.5,
  $n = 0.03,
  er = 48,
  tr = [`pointerdown`, `keydown`, `touchend`, `mousedown`],
  nr = {
    webm: `audio/webm; codecs=opus`,
    ogg: `audio/ogg; codecs=opus`,
    opus: `audio/ogg; codecs=opus`,
    m4a: `audio/mp4; codecs="mp4a.40.2"`,
    mp4: `audio/mp4; codecs="mp4a.40.2"`,
    aac: `audio/aac`,
    mp3: `audio/mpeg`,
    wav: `audio/wav`,
  };
function rr(e) {
  if (typeof document > `u`) return e;
  let t = document.createElement(`audio`),
    n = (e) => {
      let n = nr[e.split(/[?#]/)[0].split(`.`).pop()?.toLowerCase() ?? ``],
        r = n ? t.canPlayType(n) : `maybe`;
      return r === `probably` ? 0 : r === `maybe` ? 1 : 2;
    };
  return e
    .map((e, t) => [e, n(e), t])
    .sort((e, t) => e[1] - t[1] || e[2] - t[2])
    .map((e) => e[0]);
}
var ir = class {
  engine;
  sound;
  source;
  out;
  loop;
  pool;
  ended = !1;
  filter = null;
  level;
  constructor(e, t, n, r, i, a, o) {
    ((this.engine = e),
      (this.sound = t),
      (this.source = n),
      (this.out = r),
      (this.loop = a),
      (this.pool = o),
      (this.level = i));
  }
  wire(e, t, n) {
    let r = this.source;
    (n.lowpass !== void 0 &&
      ((this.filter = e.createBiquadFilter()),
      (this.filter.type = `lowpass`),
      (this.filter.frequency.value = n.lowpass),
      (this.filter.Q.value = 0.5),
      r.connect(this.filter),
      (r = this.filter)),
      r.connect(this.out),
      this.out.connect(t),
      (this.source.onended = () => this.dispose()));
  }
  setGain(e, t = 0.05) {
    this.ended ||
      ((this.level = e * G(this.sound.def.gain ?? 0)),
      this.out.gain.setTargetAtTime(this.level, this.now(), t / 3));
  }
  setRate(e, t = 0.05) {
    this.ended ||
      this.source.playbackRate.setTargetAtTime(
        Math.max(0.05, e),
        this.now(),
        t / 3,
      );
  }
  setLowpass(e, t = 0.05) {
    !this.ended &&
      this.filter &&
      this.filter.frequency.setTargetAtTime(e, this.now(), t / 3);
  }
  stop(e = 0.04) {
    if (this.ended) return;
    let t = this.now(),
      n = this.out.gain;
    (n.cancelScheduledValues(t),
      n.setValueAtTime(n.value, t),
      n.linearRampToValueAtTime(0, t + Math.max(0.005, e)));
    try {
      this.source.stop(t + Math.max(0.005, e) + 0.01);
    } catch {
      this.dispose();
    }
  }
  now() {
    return this.source.context.currentTime;
  }
  dispose() {
    this.ended ||
      ((this.ended = !0),
      (this.source.onended = null),
      this.source.disconnect(),
      this.filter?.disconnect(),
      this.out.disconnect(),
      this.engine.forget(this));
  }
};
function ar(e, t) {
  e.positionX
    ? ((e.positionX.value = t.x),
      (e.positionY.value = t.y),
      (e.positionZ.value = t.z))
    : e.setPosition(t.x, t.y, t.z);
}
var or = class {
    ctx;
    input;
    filter;
    panner;
    closed = !1;
    constructor(e, t) {
      ((this.ctx = e),
        (this.input = e.createGain()),
        (this.input.gain.value = 0),
        (this.filter = e.createBiquadFilter()),
        (this.filter.type = `lowpass`),
        (this.filter.frequency.value = 18e3),
        (this.filter.Q.value = 0.5));
      let n = e.createPanner();
      ((n.panningModel = `equalpower`),
        (n.distanceModel = `inverse`),
        (n.rolloffFactor = 0),
        (this.panner = n),
        this.input.connect(this.filter).connect(n).connect(t));
    }
    place(e, t, n, r = 0.1) {
      if (this.closed) return;
      let i = this.ctx.currentTime;
      (this.input.gain.setTargetAtTime(Math.max(0, t), i, r / 3),
        this.filter.frequency.setTargetAtTime(n, i, r / 3),
        ar(this.panner, e));
    }
    close(e = 0.1) {
      if (this.closed) return;
      this.closed = !0;
      let t = this.ctx.currentTime,
        n = this.input.gain;
      (n.cancelScheduledValues(t),
        n.setValueAtTime(n.value, t),
        n.linearRampToValueAtTime(0, t + Math.max(0.005, e)),
        setTimeout(() => this.panner.disconnect(), (e + 0.05) * 1e3));
    }
  },
  q = new (class {
    ctx = null;
    master = null;
    front = null;
    buses = new Map();
    musicPre = null;
    busLevels = new Map(Jn.map((e) => [e, 1]));
    game = null;
    gameLevel = 1;
    gameFades = new Map();
    underwater = null;
    underwaterMix = An;
    underwaterPrepared = !1;
    sounds = new Map();
    defs = new Map();
    all = [];
    warned = new Set();
    subscribers = new Set();
    snapshot;
    volume = Qn;
    muted = !1;
    paused = !1;
    hidden = !1;
    installed = !1;
    decoder = null;
    loads = new Map();
    constructor() {
      this.snapshot = this.makeSnapshot();
    }
    install(e = window) {
      if (this.installed) return;
      this.installed = !0;
      let t = (e) => {
        (e instanceof KeyboardEvent &&
          [`Shift`, `Control`, `Alt`, `Meta`, `Escape`].includes(e.key)) ||
          this.unlock();
      };
      for (let n of tr) e.addEventListener(n, t, { capture: !0, passive: !0 });
      e.document.addEventListener(`visibilitychange`, () => {
        ((this.hidden = e.document.visibilityState === `hidden`),
          this.applyRunState());
      });
    }
    unlock() {
      if (!this.ctx) {
        let e = window.AudioContext ?? window.webkitAudioContext;
        if (!e) return;
        let t = new e({ latencyHint: `interactive` });
        ((this.ctx = t), this.build(t));
        let n = t.createBufferSource();
        ((n.buffer = t.createBuffer(1, 1, t.sampleRate)),
          n.connect(t.destination),
          n.start(),
          (t.onstatechange = () => this.emit()));
      }
      this.applyRunState();
    }
    build(e) {
      let t = e.createDynamicsCompressor();
      ((t.threshold.value = -3),
        (t.knee.value = 0),
        (t.ratio.value = 20),
        (t.attack.value = 0.002),
        (t.release.value = 0.12));
      let n = e.createGain();
      ((n.gain.value = 0),
        n.connect(t).connect(e.destination),
        (this.master = n));
      let r = e.createGain();
      ((r.gain.value = 0), r.connect(t), (this.front = r));
      let i = new qn(e, n);
      (this.underwaterPrepared && i.prepare(),
        i.set(this.underwaterMix, 0),
        (this.underwater = i));
      let a = e.createGain();
      ((a.gain.value = this.gameLevel),
        a.connect(i.input(`sfx`)),
        (this.game = a));
      for (let t of Jn) {
        let n = e.createGain();
        n.gain.value = this.busLevels.get(t) ?? 1;
        let r = Yn[t];
        (n.connect(r ? i.input(r) : a), this.buses.set(t, n));
      }
      let o = e.createGain();
      (o.connect(this.buses.get(`music`)), (this.musicPre = o));
    }
    applyRunState() {
      let e = this.ctx;
      if (!e || !this.master) return this.emit();
      let t = Dn(this.volume) * G(Zn),
        n = e.currentTime,
        r = this.master.gain;
      if (
        (r.cancelScheduledValues(n),
        r.setTargetAtTime(
          !this.paused && !this.hidden && !this.muted ? t : 0,
          n,
          $n,
        ),
        this.front)
      ) {
        let e = this.front.gain;
        (e.cancelScheduledValues(n),
          e.setTargetAtTime(!this.hidden && !this.muted ? t : 0, n, $n));
      }
      (this.hidden
        ? setTimeout(
            () => {
              this.hidden &&
                e.state === `running` &&
                e.suspend().then(() => this.emit());
            },
            $n * 5 * 1e3,
          )
        : e.state !== `running` &&
          e.resume().then(
            () => this.emit(),
            () => this.emit(),
          ),
        this.emit());
    }
    setPaused(e) {
      e !== this.paused && ((this.paused = e), this.applyRunState());
    }
    setVolume(e) {
      ((this.volume = En(e)), this.applyRunState());
    }
    setMuted(e) {
      ((this.muted = e), this.applyRunState());
    }
    setBusLevel(e, t, n = 0.05) {
      this.busLevels.set(e, Math.max(0, t));
      let r = this.buses.get(e);
      r &&
        this.ctx &&
        r.gain.setTargetAtTime(Math.max(0, t), this.ctx.currentTime, n / 3);
    }
    fadeGame(e, t, n = 0.4) {
      (this.gameFades.set(e, Math.max(0, t)),
        (this.gameLevel = Math.min(1, ...this.gameFades.values())),
        this.game &&
          this.ctx &&
          this.game.gain.setTargetAtTime(
            this.gameLevel,
            this.ctx.currentTime,
            n / 3,
          ));
    }
    setUnderwater(e, t = 0.05) {
      ((this.underwaterMix = e), this.underwater?.set(e, t));
    }
    prepareUnderwater() {
      ((this.underwaterPrepared = !0), this.underwater?.prepare());
    }
    subscribe = (e) => (
      this.subscribers.add(e),
      () => this.subscribers.delete(e)
    );
    getSnapshot = () => this.snapshot;
    makeSnapshot() {
      return {
        state: this.ctx
          ? this.ctx.state === `running` && !this.paused && !this.hidden
            ? `running`
            : `paused`
          : `locked`,
        volume: this.volume,
        muted: this.muted,
        loaded: this.sounds.size,
        total: this.defs.size,
      };
    }
    emit() {
      let e = this.makeSnapshot(),
        t = this.snapshot;
      if (
        e.state !== t.state ||
        e.volume !== t.volume ||
        e.muted !== t.muted ||
        e.loaded !== t.loaded ||
        e.total !== t.total
      ) {
        this.snapshot = e;
        for (let e of this.subscribers) e();
      }
    }
    async load(e) {
      let t = typeof e == `string` ? await (await fetch(e)).json() : e,
        n = t.base ?? `/sfx/`;
      for (let [e, n] of Object.entries(t.sounds)) this.defs.set(e, n);
      (this.emit(),
        await Promise.all(
          Object.entries(t.sounds).map(async ([e, r]) => {
            let i = t.files[r.file];
            if (!i)
              return this.warnOnce(
                e,
                `[audio] "${e}": no file "${r.file}" in the manifest`,
              );
            let a = await this.loadFile(
              r.file,
              i.map((e) =>
                /^(https?:)?\/\//.test(e) || e.startsWith(`/`) ? e : n + e,
              ),
            );
            if (!a) return;
            let o = r.slices?.length ? r.slices : [[0, a.duration]];
            (this.sounds
              .get(e)
              ?.voices.slice()
              .forEach((e) => e.stop(0.02)),
              this.sounds.set(e, {
                def: r,
                buffer: a,
                slices: o,
                bag: new Tn(o.length),
                lastStart: new Map(),
                voices: [],
              }),
              this.emit());
          }),
        ));
    }
    loadFile(e, t) {
      let n = this.loads.get(e);
      return (
        n ||
          ((n = (async () => {
            for (let e of rr(t))
              try {
                let t = await fetch(e);
                if (!t.ok) throw Error(`${t.status}`);
                return await this.decode(await t.arrayBuffer());
              } catch (t) {
                console.warn(`[audio] ${e}: ${t.message ?? t}`);
              }
            return null;
          })()),
          this.loads.set(e, n)),
        n
      );
    }
    decode(e) {
      (!this.decoder || (this.ctx && this.decoder !== this.ctx)) &&
        (this.decoder = this.ctx ?? new OfflineAudioContext(1, 1, Xn));
      let t = this.decoder;
      return new Promise((n, r) => t.decodeAudioData(e, n, r));
    }
    duration(e, t = 0) {
      let n = this.sounds.get(e);
      return n ? n.slices[Math.min(t, n.slices.length - 1)][1] : 0;
    }
    play(e, t = {}) {
      return this.start(e, t, !1);
    }
    loop(e, t = {}) {
      return this.start(e, { randomStart: !0, ...t }, !0);
    }
    start(e, t, n) {
      let r = this.ctx,
        i = this.sounds.get(e);
      if (!r || !i) return this.missing(e);
      if ((this.paused && !t.overPause) || this.hidden) return null;
      let a = i.def,
        o = r.currentTime,
        s = t.pool ?? `local`,
        c = performance.now() / 1e3;
      if (!n && c - (i.lastStart.get(s) ?? -1e9) < (a.cooldown ?? 0.03))
        return null;
      i.lastStart.set(s, c);
      let l = a.maxVoices ?? 4,
        u = () => i.voices.filter((e) => e.pool === s);
      for (; u().length >= l;) this.steal(u()[0]);
      if (this.all.length >= er) {
        let e =
          this.all.find((e) => e.pool === `remote` && !e.loop) ??
          this.all.find((e) => e.pool === `remote`) ??
          (s === `local`
            ? (this.all.find((e) => !e.loop) ?? this.all[0])
            : null);
        if (!e) return null;
        this.steal(e);
      }
      let d =
          t.variant === void 0
            ? i.bag.next()
            : Math.max(0, Math.min(i.slices.length - 1, t.variant)),
        [f, p] = i.slices[d],
        m = Math.min(p, i.buffer.duration - f),
        h = r.createBufferSource();
      h.buffer = i.buffer;
      let g = a.pitchJitter ? (Math.random() * 2 - 1) * a.pitchJitter : 0;
      ((h.playbackRate.value = Math.max(0.05, t.rate ?? 1)),
        (h.detune.value = g + (t.detune ?? 0)));
      let _ = a.gainJitter ? (Math.random() * 2 - 1) * a.gainJitter : 0,
        v = (t.gain ?? 1) * G((a.gain ?? 0) + _),
        y = r.createGain(),
        b = o + Math.max(0, t.delay ?? 0);
      t.fadeIn
        ? ((y.gain.value = 0),
          y.gain.setValueAtTime(0, b),
          y.gain.linearRampToValueAtTime(v, b + t.fadeIn))
        : (y.gain.value = v);
      let x = new ir(this, i, h, y, v, n, s),
        S =
          t.overPause && this.front
            ? this.front
            : (t.channel?.input ?? this.bus(t.bus ?? a.bus));
      if ((x.wire(r, S, t), n)) {
        ((h.loop = !0), (h.loopStart = f), (h.loopEnd = f + m));
        let e = t.offset ?? (t.randomStart ? Math.random() * m : 0);
        h.start(b, f + (e % m));
      } else {
        let e = Math.max(0, Math.min(m - 0.005, t.offset ?? 0));
        h.start(b, f + e, m - e);
      }
      return (i.voices.push(x), this.all.push(x), x);
    }
    bus(e) {
      return e === `music` && this.musicPre
        ? this.musicPre
        : (this.buses.get(e ?? `board`) ?? this.master);
    }
    busInput(e) {
      return e === `music` ? this.musicPre : (this.buses.get(e) ?? null);
    }
    channel(e) {
      return this.ctx ? new or(this.ctx, this.bus(e)) : null;
    }
    steal(e) {
      (e.stop(0.015), this.forget(e));
    }
    forget(e) {
      let t = e.sound.voices.indexOf(e);
      t >= 0 && e.sound.voices.splice(t, 1);
      let n = this.all.indexOf(e);
      n >= 0 && this.all.splice(n, 1);
    }
    stopAll(e = 0.05) {
      for (let t of this.all.slice()) t.stop(e);
    }
    missing(e) {
      return (
        !this.defs.has(e) &&
          this.defs.size > 0 &&
          this.warnOnce(e, `[audio] no sound "${e}"`),
        null
      );
    }
    warnOnce(e, t) {
      this.warned.has(e) || (this.warned.add(e), console.warn(t));
    }
    setListener(e, t, n) {
      let r = this.ctx;
      if (!r || r.state !== `running`) return;
      let i = r.listener;
      if (i.positionX)
        ((i.positionX.value = e.x),
          (i.positionY.value = e.y),
          (i.positionZ.value = e.z),
          (i.forwardX.value = t.x),
          (i.forwardY.value = t.y),
          (i.forwardZ.value = t.z),
          (i.upX.value = n.x),
          (i.upY.value = n.y),
          (i.upZ.value = n.z));
      else {
        let r = i;
        (r.setPosition(e.x, e.y, e.z),
          r.setOrientation(t.x, t.y, t.z, n.x, n.y, n.z));
      }
    }
    stats() {
      return {
        voices: this.all.length,
        state: this.ctx?.state ?? `locked`,
        sampleRate: this.ctx?.sampleRate ?? 0,
      };
    }
    dispose() {
      this.stopAll(0.01);
      for (let e of this.all.slice()) this.forget(e);
      this.all.length = 0;
      let e = (e) => {
        try {
          e?.disconnect();
        } catch {}
      };
      (e(this.musicPre), (this.musicPre = null));
      for (let t of this.buses.values()) e(t);
      (this.buses.clear(),
        e(this.game),
        (this.game = null),
        this.underwater?.dispose(),
        (this.underwater = null),
        e(this.front),
        (this.front = null),
        e(this.master),
        (this.master = null));
      let t = this.ctx;
      ((this.ctx = null),
        this.decoder === t && (this.decoder = null),
        t && ((t.onstatechange = null), t.close()),
        this.emit());
    }
  })(),
  J = Object.keys(radioTracks),
  sr = `j3ntle-loop`,
  cr = `music.talk`,
  lr = 640,
  ur = 0.095,
  dr = 1.5,
  fr = {
    prefetchNext: 20,
    talkPreloadAfter: 10,
    intoTalk: 0.8,
    outOfTalk: 1.5,
    hush: 0.3,
  },
  pr = -16,
  mr = (e, t) => e + pr - t,
  hr = [5, 15, 60],
  gr = (e) => hr[Math.min(Math.max(e, 1), hr.length) - 1],
  _r = (e, t) => (e + 1) % t,
  vr = `audio/mp4; codecs="mp4a.40.2"`,
  yr = 250,
  br = [`pointerdown`, `keydown`, `touchend`],
  xr = class {
    url;
    ready = new Map();
    pending = new Set();
    fails = new Map();
    retryAt = new Map();
    constructor(e) {
      this.url = e;
    }
    get(e) {
      return (
        this.ready.get(e) ||
        (this.pending.has(e) ||
          performance.now() < (this.retryAt.get(e) ?? 0) ||
          (this.pending.add(e),
          fetch(this.url(e))
            .then((e) => {
              if (!e.ok) throw Error(`${e.status}`);
              return e.blob();
            })
            .then((t) => {
              (this.ready.set(e, URL.createObjectURL(t)), this.fails.delete(e));
            })
            .catch((t) => {
              let n = (this.fails.get(e) ?? 0) + 1;
              (this.fails.set(e, n),
                this.retryAt.set(e, performance.now() + gr(n) * 1e3),
                console.warn(
                  `[music] "${e}": ${t.message ?? t}; again in ${gr(n)} s`,
                ));
            })
            .finally(() => this.pending.delete(e))),
        null)
      );
    }
  },
  Sr = class {
    el = document.createElement(`audio`);
    gain = null;
    track = null;
    broken = !1;
    constructor() {
      this.el.onerror = () => {
        this.track && (this.broken = !0);
      };
    }
    blocked = !1;
    want = !1;
    timer = 0;
    set(e, t) {
      ((this.track = e),
        (this.broken = !1),
        (this.el.src = t),
        this.want && this.play());
    }
    left() {
      let e = this.el.duration;
      return Number.isFinite(e) ? e - this.el.currentTime : 1 / 0;
    }
    play() {
      ((this.want = !0),
        this.track &&
          this.el.paused &&
          this.el.play().then(
            () => (this.blocked = !1),
            (e) => {
              e?.name === `NotAllowedError` && (this.blocked = !0);
            },
          ));
    }
    fadeIn(e, t) {
      (clearTimeout(this.timer), this.ramp(e, 1, t), this.play());
    }
    fadeOut(e, t, n = !1) {
      ((this.want = !1),
        clearTimeout(this.timer),
        this.ramp(e, 0, t),
        (this.timer = window.setTimeout(
          () => {
            (this.el.pause(),
              n &&
                ((this.track = null),
                this.el.removeAttribute(`src`),
                this.el.load()));
          },
          t * 1e3 + 60,
        )));
    }
    release() {
      ((this.want = !1),
        clearTimeout(this.timer),
        this.el.pause(),
        (this.track = null),
        this.el.removeAttribute(`src`),
        this.el.load());
    }
    ramp(e, t, n) {
      let r = this.gain?.gain;
      if (!r) return;
      let i = e.currentTime;
      (r.cancelScheduledValues(i),
        r.setValueAtTime(r.value, i),
        r.linearRampToValueAtTime(t, i + Math.max(0.01, n)));
    }
  },
  Cr = class {
    decks = [];
    cur = 0;
    index = 0;
    setup = null;
    downloads = null;
    wired = !1;
    worldOn = !1;
    wasTalking = !1;
    talkVoice = null;
    talkAt = 0;
    talkLoading = !1;
    fileLufs = pr;
    held = !1;
    skipWanted = !1;
    listeners = new Set();
    level = 1;
    install(e = window) {
      if (this.decks.length) return;
      this.decks = [new Sr(), new Sr()];
      for (let e of this.decks)
        e.el.addEventListener(`ended`, () => this.tick());
      let t = !1,
        n = () => {
          if (!t) {
            t = !0;
            for (let e of this.decks) e.track || e.el.load();
          }
          for (let e of this.decks) e.blocked && e.play();
        };
      for (let t of br) e.addEventListener(t, n, { capture: !0, passive: !0 });
    }
    prefetch(e) {
      (this.install(),
        this.decks[0].el.canPlayType(vr) &&
          ((this.downloads ??= new xr(e)), this.downloads.get(J[this.index])));
    }
    start(e) {
      this.setup ||
        (this.install(),
        this.decks[0].el.canPlayType(vr) &&
          ((this.setup = e),
          (this.downloads ??= new xr(e.url)),
          (this.fileLufs = e.lufs),
          this.applyLevel(0.05),
          q.subscribe(this.tick),
          window.setInterval(this.tick, yr),
          this.tick()));
    }
    get volume() {
      return this.level;
    }
    setVolume(e) {
      let t = En(e);
      t !== this.level &&
        ((this.level = t), this.applyLevel(0.05), this.emit());
    }
    get lufs() {
      return this.fileLufs;
    }
    applyLevel(e) {
      q.setBusLevel(`music`, G(mr(dr, this.fileLufs)) * Dn(this.level), e);
    }
    skip() {
      let e = q.ctx,
        t = J[_r(this.index, J.length)];
      e && this.worldOn
        ? this.downloads?.get(t)
          ? this.advance(e, 1)
          : (this.skipWanted = !0)
        : (this.decks[this.cur]?.release(),
          (this.index = _r(this.index, J.length)),
          (this.skipWanted = !1),
          this.downloads?.get(t),
          this.emit());
    }
    get song() {
      return J[this.index];
    }
    get paused() {
      return this.held;
    }
    setPaused(e) {
      e !== this.held && ((this.held = e), this.tick(), this.emit());
    }
    subscribe = (e) => (
      this.listeners.add(e),
      () => {
        this.listeners.delete(e);
      }
    );
    emit() {
      for (let e of this.listeners) e();
    }
    talkGrid() {
      (!this.talkVoice || this.talkVoice.ended) && this.tick();
      let e = this.talkVoice,
        t = this.setup?.loops[sr];
      return !e || e.ended || !t
        ? null
        : { at: this.talkAt + ur, step: (t[1] - t[0]) / lr };
    }
    stats() {
      let e = this.decks[this.cur];
      return {
        song: e?.track ?? null,
        at: e?.el.currentTime ?? 0,
        talk: !!this.talkVoice && !this.talkVoice.ended,
      };
    }
    tick = () => {
      let e = q.ctx,
        t = this.setup,
        n = this.downloads;
      if (!e || !t || !n) return;
      if (!this.wired) {
        let t = q.busInput(`music`);
        if (!t) return;
        for (let n of this.decks)
          ((n.gain = e.createGain()),
            (n.gain.gain.value = 0),
            e.createMediaElementSource(n.el).connect(n.gain).connect(t));
        this.wired = !0;
      }
      let r = fr,
        i = t.talking(),
        a = i !== this.wasTalking;
      ((this.wasTalking = i),
        i && !this.held
          ? (this.loadTalk(),
            (!this.talkVoice || this.talkVoice.ended) &&
              ((this.talkVoice = q.loop(cr, {
                randomStart: !1,
                offset: 0,
                fadeIn: r.intoTalk,
              })),
              (this.talkAt = e.currentTime)))
          : (this.talkVoice &&= (this.talkVoice.stop(r.outOfTalk), null)));
      let o = wr() && !i && !this.held,
        s = this.decks[this.cur];
      if (!s.track) {
        let e = n.get(J[this.index]);
        e && s.set(J[this.index], e);
      }
      if (o !== this.worldOn) {
        this.worldOn = o;
        let t = a ? (o ? r.outOfTalk : r.intoTalk) : r.hush;
        if (o) s.fadeIn(e, t);
        else for (let n of this.decks) n.fadeOut(e, t);
      }
      if (!o || !s.track) return;
      s.el.currentTime > r.talkPreloadAfter && this.loadTalk();
      let c = s.el.ended || s.broken,
        l = s.left(),
        u = J[_r(this.index, J.length)],
        d = this.skipWanted || c || l <= r.prefetchNext ? n.get(u) : null;
      d && this.skipWanted
        ? ((this.skipWanted = !1), this.advance(e, 1))
        : d && c && this.advance(e, 0);
    };
    loadTalk() {
      let e = this.setup;
      if (this.talkLoading || !e) return;
      this.talkLoading = !0;
      let t = e.loops[sr];
      q.load({
        files: { [cr]: [e.url(sr)] },
        sounds: {
          [cr]: {
            file: cr,
            slices: t ? [[t[0], t[1]]] : void 0,
            bus: `music`,
            maxVoices: 2,
          },
        },
      }).catch((e) => console.warn(`[music] the talk's loop:`, e));
    }
    advance(e, t) {
      let n = this.decks[this.cur];
      ((this.index = _r(this.index, J.length)), (this.cur = 1 - this.cur));
      let r = this.decks[this.cur],
        i = J[this.index];
      (r.set(i, this.downloads.get(i)),
        (r.el.currentTime = 0),
        r.fadeIn(e, t),
        n.fadeOut(e, t, !0),
        this.emit());
    }
  },
  wr = () => q.getSnapshot().state === `running`,
  Tr = new Cr(),
  Er = new URL(`/assets/models/levels/atlantis.glb`, import.meta.url).href,
  Dr = new URL(`/assets/models/levels/beach.glb`, import.meta.url).href,
  Or = new URL(`/assets/scene/ivy.bin`, import.meta.url).href,
  kr = new URL(`/assets/models/clothing/headwear/Head_Antenna.glb`, import.meta.url).href,
  Ar = new URL(`/assets/models/clothing/headwear/Head_Bear.glb`, import.meta.url).href,
  jr = new URL(`/assets/models/clothing/headwear/Head_Cap.glb`, import.meta.url).href,
  Mr = new URL(`/assets/models/clothing/headwear/Head_Cat.glb`, import.meta.url).href,
  Nr = new URL(`/assets/models/clothing/headwear/Head_Punk.glb`, import.meta.url).href,
  Pr = new URL(`/assets/models/clothing/headwear/Head_Round.glb`, import.meta.url).href,
  Fr = new URL(`/assets/models/clothing/headwear/Head_Shark.glb`, import.meta.url).href,
  Ir = new URL(`/assets/models/clothing/headwear/Head_Spire.glb`, import.meta.url).href,
  Lr = new URL(`/assets/textures/clothing/Logos_and_Patterns.png`, import.meta.url).href,
  Rr = new URL(`/assets/textures/clothing/Logos_and_Patterns-fallback.png`, import.meta.url).href,
  zr = new URL(`/assets/textures/clothing/Skratchmask_1k.png`, import.meta.url).href,
  Br = new URL(`/assets/textures/clothing/Skratchmask_1k-fallback.png`, import.meta.url).href,
  Vr = new URL(`/assets/models/boards/board.glb`, import.meta.url).href,
  Hr = new URL(`/assets/models/clothing/bottoms/bottom_baggy-shorts.glb`, import.meta.url).href,
  Ur = new URL(`/assets/models/clothing/bottoms/bottom_baggy.glb`, import.meta.url).href,
  Wr = new URL(`/assets/models/clothing/bottoms/bottom_jogger.glb`, import.meta.url).href,
  Gr = new URL(`/assets/models/clothing/bottoms/bottom_shorts.glb`, import.meta.url).href,
  Kr = new URL(`/assets/models/clothing/bottoms/bottom_skinny.glb`, import.meta.url).href,
  qr = new URL(`/assets/models/clothing/shoes/feet_boots.glb`, import.meta.url).href,
  Jr = new URL(`/assets/models/clothing/shoes/feet_converse.glb`, import.meta.url).href,
  Yr = new URL(`/assets/models/clothing/shoes/feet_runners.glb`, import.meta.url).href,
  Xr = new URL(`/assets/models/clothing/shoes/feet_slippers.glb`, import.meta.url).href,
  Zr = new URL(`/assets/models/clothing/shoes/feet_vans.glb`, import.meta.url).href,
  Qr = new URL(`/assets/models/clothing/tops/top_hoodie.glb`, import.meta.url).href,
  $r = new URL(`/assets/models/clothing/tops/top_jeans-jacket.glb`, import.meta.url).href,
  ei = new URL(`/assets/models/clothing/tops/top_puffer-jacket.glb`, import.meta.url).href,
  ti = new URL(`/assets/models/clothing/tops/top_shirt.glb`, import.meta.url).href,
  ni = new URL(`/assets/models/clothing/tops/top_work-shirt.glb`, import.meta.url).href,
  ri = new URL(`/assets/models/characters/ClothingMerchant.glb`, import.meta.url).href,
  ii = new URL(`/assets/models/characters/ConstructionGuy.glb`, import.meta.url).href,
  ai = new URL(`/assets/models/characters/FoodGuy.glb`, import.meta.url).href,
  oi = new URL(`/assets/models/characters/GroundCargoBot.glb`, import.meta.url).href,
  si = new URL(`/assets/models/characters/Lifeguard.glb`, import.meta.url).href,
  ci = new URL(`/assets/models/characters/ServerGuy.glb`, import.meta.url).href,
  li = new URL(`/assets/models/characters/SkateMerchant.glb`, import.meta.url).href,
  ui = new URL(`/assets/models/props/backpack.glb`, import.meta.url).href,
  di = new URL(`/assets/models/props/museum-letters.glb`, import.meta.url).href,
  fi = new URL(`/assets/models/props/hardware.glb`, import.meta.url).href,
  pi = new URL(`/assets/models/props/archive-beacons.glb`, import.meta.url).href,
  mi = new URL(`/assets/models/props/sailboat.glb`, import.meta.url).href,
  hi = new URL(`/assets/models/props/sewing.glb`, import.meta.url).href,
  gi = new URL(`/assets/models/props/skate.glb`, import.meta.url).href,
  _i = new URL(`/assets/models/props/train.glb`, import.meta.url).href,
  vi = new URL(`/assets/audio/effects/beds.m4a`, import.meta.url).href,
  yi = new URL(`/assets/audio/effects/beds.webm`, import.meta.url).href,
  bi = new URL(`/assets/audio/effects/birds.m4a`, import.meta.url).href,
  xi = new URL(`/assets/audio/effects/birds.webm`, import.meta.url).href,
  Si = new URL(`/assets/audio/effects/celebration.m4a`, import.meta.url).href,
  Ci = new URL(`/assets/audio/effects/celebration.webm`, import.meta.url).href,
  wi = new URL(`/assets/audio/effects/confetti.m4a`, import.meta.url).href,
  Ti = new URL(`/assets/audio/effects/confetti.webm`, import.meta.url).href,
  Ei = new URL(`/assets/audio/effects/cues.m4a`, import.meta.url).href,
  Di = new URL(`/assets/audio/effects/cues.webm`, import.meta.url).href,
  Oi = new URL(`/assets/audio/effects/drill.m4a`, import.meta.url).href,
  ki = new URL(`/assets/audio/effects/drill.webm`, import.meta.url).href,
  Ai = new URL(`/assets/audio/effects/electric.m4a`, import.meta.url).href,
  ji = new URL(`/assets/audio/effects/electric.webm`, import.meta.url).href,
  Mi = new URL(`/assets/audio/effects/fans.m4a`, import.meta.url).href,
  Ni = new URL(`/assets/audio/effects/fans.webm`, import.meta.url).href,
  Pi = new URL(`/assets/audio/effects/fire.m4a`, import.meta.url).href,
  Fi = new URL(`/assets/audio/effects/fire.webm`, import.meta.url).href,
  Ii = new URL(`/assets/audio/effects/gulls.m4a`, import.meta.url).href,
  Li = new URL(`/assets/audio/effects/gulls.webm`, import.meta.url).href,
  Ri = new URL(`/assets/audio/effects/hedge.m4a`, import.meta.url).href,
  zi = new URL(`/assets/audio/effects/hedge.webm`, import.meta.url).href,
  Bi = new URL(`/assets/audio/effects/oneshots.m4a`, import.meta.url).href,
  Vi = new URL(`/assets/audio/effects/oneshots.webm`, import.meta.url).href,
  Hi = new URL(`/assets/audio/effects/quests.m4a`, import.meta.url).href,
  Ui = new URL(`/assets/audio/effects/quests.webm`, import.meta.url).href,
  Wi = new URL(`/assets/audio/effects/race.m4a`, import.meta.url).href,
  Gi = new URL(`/assets/audio/effects/race.webm`, import.meta.url).href,
  Ki = new URL(`/assets/audio/effects/rocket.m4a`, import.meta.url).href,
  qi = new URL(`/assets/audio/effects/rocket.webm`, import.meta.url).href,
  Ji = new URL(`/assets/audio/effects/ropes.m4a`, import.meta.url).href,
  Yi = new URL(`/assets/audio/effects/ropes.webm`, import.meta.url).href,
  Xi = new URL(`/assets/audio/effects/server.m4a`, import.meta.url).href,
  Zi = new URL(`/assets/audio/effects/server.webm`, import.meta.url).href,
  Qi = new URL(`/assets/audio/effects/sewing.m4a`, import.meta.url).href,
  $i = new URL(`/assets/audio/effects/sewing.webm`, import.meta.url).href,
  ea = new URL(`/assets/audio/effects/voices.m4a`, import.meta.url).href,
  ta = new URL(`/assets/audio/effects/voices.webm`, import.meta.url).href,
  na = new URL(`/assets/audio/effects/waterfall.m4a`, import.meta.url).href,
  ra = new URL(`/assets/audio/effects/waterfall.webm`, import.meta.url).href,
  ia = new URL(`/assets/audio/effects/waves.m4a`, import.meta.url).href,
  aa = new URL(`/assets/audio/effects/waves.webm`, import.meta.url).href,
  ha = { lufs: -32, loops: { "j3ntle-loop": [0.5, 73.905964] } },
  ga = {
    base: `/sfx/`,
    files: {
      oneshots: [`oneshots.webm`, `oneshots.m4a`],
      beds: [`beds.webm`, `beds.m4a`],
      ropes: [`ropes.webm`, `ropes.m4a`],
      rocket: [`rocket.webm`, `rocket.m4a`],
      electric: [`electric.webm`, `electric.m4a`],
      waves: [`waves.webm`, `waves.m4a`],
      fans: [`fans.webm`, `fans.m4a`],
      server: [`server.webm`, `server.m4a`],
      gulls: [`gulls.webm`, `gulls.m4a`],
      celebration: [`celebration.webm`, `celebration.m4a`],
      waterfall: [`waterfall.webm`, `waterfall.m4a`],
      birds: [`birds.webm`, `birds.m4a`],
      fire: [`fire.webm`, `fire.m4a`],
      drill: [`drill.webm`, `drill.m4a`],
      sewing: [`sewing.webm`, `sewing.m4a`],
      cues: [`cues.webm`, `cues.m4a`],
      confetti: [`confetti.webm`, `confetti.m4a`],
      hedge: [`hedge.webm`, `hedge.m4a`],
      quests: [`quests.webm`, `quests.m4a`],
      race: [`race.webm`, `race.m4a`],
      voices: [`voices.webm`, `voices.m4a`],
    },
    sounds: soundCues,
  },
  _a = Object.assign({
    "./assets/level/atlantis.glb": Er,
    "./assets/level/beach.glb": Dr,
    "./assets/level/ivy.bin": Or,
  }),
  va = Object.assign({
    "./assets/wearables/Head_Antenna.glb": kr,
    "./assets/wearables/Head_Bear.glb": Ar,
    "./assets/wearables/Head_Cap.glb": jr,
    "./assets/wearables/Head_Cat.glb": Mr,
    "./assets/wearables/Head_Punk.glb": Nr,
    "./assets/wearables/Head_Round.glb": Pr,
    "./assets/wearables/Head_Shark.glb": Fr,
    "./assets/wearables/Head_Spire.glb": Ir,
    "./assets/wearables/Logos_and_Patterns.png": Lr,
    "./assets/wearables/Logos_and_Patterns-fallback.png": Rr,
    "./assets/wearables/Skratchmask_1k.png": zr,
    "./assets/wearables/Skratchmask_1k-fallback.png": Br,
    "./assets/wearables/board.glb": Vr,
    "./assets/wearables/bottom_baggy-shorts.glb": Hr,
    "./assets/wearables/bottom_baggy.glb": Ur,
    "./assets/wearables/bottom_jogger.glb": Wr,
    "./assets/wearables/bottom_shorts.glb": Gr,
    "./assets/wearables/bottom_skinny.glb": Kr,
    "./assets/wearables/feet_boots.glb": qr,
    "./assets/wearables/feet_converse.glb": Jr,
    "./assets/wearables/feet_runners.glb": Yr,
    "./assets/wearables/feet_slippers.glb": Xr,
    "./assets/wearables/feet_vans.glb": Zr,
    "./assets/wearables/top_hoodie.glb": Qr,
    "./assets/wearables/top_jeans-jacket.glb": $r,
    "./assets/wearables/top_puffer-jacket.glb": ei,
    "./assets/wearables/top_shirt.glb": ti,
    "./assets/wearables/top_work-shirt.glb": ni,
  }),
  ya = Object.assign({
    "./assets/npcs/ClothingMerchant.glb": ri,
    "./assets/npcs/ConstructionGuy.glb": ii,
    "./assets/npcs/FoodGuy.glb": ai,
    "./assets/npcs/GroundCargoBot.glb": oi,
    "./assets/npcs/Lifeguard.glb": si,
    "./assets/npcs/ServerGuy.glb": ci,
    "./assets/npcs/SkateMerchant.glb": li,
  }),
  ba = Object.assign({
    "./assets/props/backpack.glb": ui,
    "./assets/props/museum-letters.glb": di,
    "./assets/props/hardware.glb": fi,
    "./assets/props/archive-beacons.glb": pi,
    "./assets/props/sailboat.glb": mi,
    "./assets/props/sewing.glb": hi,
    "./assets/props/skate.glb": gi,
    "./assets/props/train.glb": _i,
  }),
  xa = Object.assign({
    "./assets/sfx/beds.m4a": vi,
    "./assets/sfx/beds.webm": yi,
    "./assets/sfx/birds.m4a": bi,
    "./assets/sfx/birds.webm": xi,
    "./assets/sfx/celebration.m4a": Si,
    "./assets/sfx/celebration.webm": Ci,
    "./assets/sfx/confetti.m4a": wi,
    "./assets/sfx/confetti.webm": Ti,
    "./assets/sfx/cues.m4a": Ei,
    "./assets/sfx/cues.webm": Di,
    "./assets/sfx/drill.m4a": Oi,
    "./assets/sfx/drill.webm": ki,
    "./assets/sfx/electric.m4a": Ai,
    "./assets/sfx/electric.webm": ji,
    "./assets/sfx/fans.m4a": Mi,
    "./assets/sfx/fans.webm": Ni,
    "./assets/sfx/fire.m4a": Pi,
    "./assets/sfx/fire.webm": Fi,
    "./assets/sfx/gulls.m4a": Ii,
    "./assets/sfx/gulls.webm": Li,
    "./assets/sfx/hedge.m4a": Ri,
    "./assets/sfx/hedge.webm": zi,
    "./assets/sfx/oneshots.m4a": Bi,
    "./assets/sfx/oneshots.webm": Vi,
    "./assets/sfx/quests.m4a": Hi,
    "./assets/sfx/quests.webm": Ui,
    "./assets/sfx/race.m4a": Wi,
    "./assets/sfx/race.webm": Gi,
    "./assets/sfx/rocket.m4a": Ki,
    "./assets/sfx/rocket.webm": qi,
    "./assets/sfx/ropes.m4a": Ji,
    "./assets/sfx/ropes.webm": Yi,
    "./assets/sfx/server.m4a": Xi,
    "./assets/sfx/server.webm": Zi,
    "./assets/sfx/sewing.m4a": Qi,
    "./assets/sfx/sewing.webm": $i,
    "./assets/sfx/voices.m4a": ea,
    "./assets/sfx/voices.webm": ta,
    "./assets/sfx/waterfall.m4a": na,
    "./assets/sfx/waterfall.webm": ra,
    "./assets/sfx/waves.m4a": ia,
    "./assets/sfx/waves.webm": aa,
  });
function Y(e, t, n) {
  let r = e[`./assets/${t}/${n}`];
  if (!r) throw Error(`[assets] no assets/${t}/${n}`);
  return r;
}
var Ca = (e) => Y(_a, `level`, `${e}.glb`),
  wa = (e) => Y(_a, `level`, e),
  Ta = (e) => Y(va, `wearables`, e),
  Ea = (e) => Y(ya, `npcs`, e),
  Da = (e) => Y(ba, `props`, e),
  Oa = (id) => new URL(`/assets/audio/music/${id}.m4a`, import.meta.url).href,
  ka = ha.loops,
  Aa = ha.lufs,
  ja = {
    ...ga,
    files: Object.fromEntries(
      Object.entries(ga.files).map(([e, t]) => [
        e,
        t.map((e) => Y(xa, `sfx`, e)),
      ]),
    ),
  },
  Na = new URL(`/assets/models/animations/clips.glb`, import.meta.url).href,
  Pa = new URL(`/assets/models/characters/rider.glb`, import.meta.url).href,
  Fa = Na,
  La = !1;
function Ra() {
  La ||
    ((La = !0),
    q.load(ja).catch((e) => console.warn(`[audio] no sfx.json:`, e)));
}
var za = (e) => `skate.quest.${e}`;
function Ba(e) {
  try {
    let t = JSON.parse(localStorage.getItem(za(e)) ?? `null`);
    return {
      found: (Array.isArray(t?.found) ? t.found : []).filter(
        (e) => typeof e == `string`,
      ),
      done: t?.done === !0,
      told: t?.told === !0,
    };
  } catch {
    return { found: [], done: !1, told: !1 };
  }
}
function Va(e, t) {
  try {
    localStorage.setItem(za(e), JSON.stringify(t));
  } catch {}
}
const Ka = "atlantis";
function createWorldPreloader(urls, concurrency = 6) {
  const active = new Set();
  let index = 0;
  let stopped = false;
  function schedule() {
    while (!stopped && index < urls.length && active.size < concurrency) {
      const job = Za(urls[index++]).catch(() => {}).finally(() => {
        active.delete(job);
        schedule();
      });
      active.add(job);
    }
  }
  return {
    start: schedule,
    stop() {
      stopped = true;
      return Promise.all(active);
    },
  };
}
var Ja = (e) => {
  try {
    return new URL(e, window.location.href).href;
  } catch {
    return e;
  }
};
async function Za(e) {
  let n = await fetch(e, {
    credentials: `same-origin`,
    priority: `low`,
  });
  if (!n.ok) throw Error(`${n.status} ${e}`);
  let r = n.body?.getReader();
  if (r) for (; !(await r.read()).done;);
}
var X = null,
  Qa = !1;
function $a() {
  if (X || Qa || navigator.connection?.saveData) return;
  let e = Ba(Ka).done ? [...worldPreload, ...atlantisPreload] : worldPreload;
  e = e.map(Ja);
  e.length !== 0 && ((X = createWorldPreloader(e)), X.start());
}
var Z = a(() => ({ stage: `idle`, pct: 0, wantPlay: !1, world: null })),
  to = () => {
    H.getState().mode === `menu` && hn(`skating`);
  };
function no() {
  (Z.setState({ stage: `ready`, pct: 100 }),
    window.dispatchEvent(new CustomEvent(`skate-loader-done`)),
    Z.getState().wantPlay && (Z.setState({ wantPlay: !1 }), to()));
}
function ro() {
  if (Z.getState().stage !== `idle`) return;
  ve();
  Qa = true;
  const backgroundLoads = X?.stop() ?? Promise.resolve();
  (backgroundLoads.then(Ra).catch(() => {}),
    backgroundLoads.then(() => Tr.prefetch(Oa)).catch(() => {}),
    Z.setState({ stage: `loading` }));
  let t = Yt,
    r = t.subscribe(() => {
      let { pct: e, done: n } = t.get();
      n ? (r(), no()) : Z.setState({ pct: e });
    });
  (t.start(),
    n(
      () => import(`../game/skate-world.js`).then((module) => module.t),
      __vite__mapDeps([3, 4, 1, 5, 6, 2, 7, 8, 9, 10, 11, 12]),
      import.meta.url,
    )
      .then((e) => {
        (Jt(), Z.setState({ world: e }));
      })
      .catch((e) => {
        console.error(`[world] its chunk didn't load:`, e);
      }));
}
var io = !1;
function ao() {
  nn(!0);
  let e = Z.getState();
  (W(`menu_play_clicked`, { world_ready: e.stage === `ready`, first: !io }),
    (io = !0),
    e.stage === `ready` ? to() : (Z.setState({ wantPlay: !0 }), ro()));
}
function oo() {
  Z.getState().wantPlay && Z.setState({ wantPlay: !1 });
}
var so = (0, P.lazy)(() =>
  n(
    () => import(`../game/game-view.js`),
    __vite__mapDeps([13, 5, 6, 1, 2, 7, 8, 9, 10, 11, 14]),
    import.meta.url,
  ),
);
(en && ro(), _n(!0, `loading`));
function co() {
  let [e, t] = (0, P.useState)(!1),
    n = (0, P.useCallback)(() => {
      t(!0);
    }, []),
    r = (0, P.useCallback)(() => {
      (_n(!1, `loading`), tn && $a());
    }, []);
  return (0, F.jsxs)(F.Fragment, {
    children: [
      (0, F.jsx)(P.Suspense, {
        fallback: null,
        children: (0, F.jsx)(so, { loaded: e }),
      }),
      (0, F.jsx)(mn, { onDone: n, onGone: r }),
    ],
  });
}
function lo() {
  if (typeof window > `u`) return !1;
  let e = new URLSearchParams(window.location.search).get(`touch`);
  return (
    e === `1` ||
    (e !== `0` &&
      window.matchMedia?.(`(pointer: coarse)`).matches === !0 &&
      navigator.maxTouchPoints > 0)
  );
}
var Q = lo();
function uo(
  e = typeof navigator < `u` ? navigator.userAgent : ``,
  t = typeof navigator < `u` &&
    (navigator.standalone === !0 ||
      (typeof window < `u` &&
        window.matchMedia?.(`(display-mode: standalone)`).matches === !0)),
) {
  return t || !/iPhone|iPad|iPod/i.test(e)
    ? !1
    : /Twitter|Instagram|FBAN|FBAV|FBIOS|LinkedInApp|BytedanceWebview|musical_ly|TikTok|Snapchat|\bLine\/|Threads|Slack/i.test(
          e,
        )
      ? !0
      : /AppleWebKit/i.test(e) &&
        !/Safari\/|CriOS\/|FxiOS\/|EdgiOS\/|OPiOS\//i.test(e);
}
var fo = uo(),
  po = `#2B0037`,
  mo = `#C288F7`,
  ho = 64,
  go = 29,
  _o = 4,
  vo = 0.3,
  $ = 12,
  yo = 1e3;
function bo(e) {
  let t = document.createElement(`canvas`);
  t.width = t.height = ho;
  let n = t.getContext(`2d`),
    r = ho / 2;
  ((n.fillStyle = mo),
    n.beginPath(),
    n.arc(r, r, go, 0, Math.PI * 2),
    n.fill(),
    (n.strokeStyle = po),
    (n.lineWidth = _o),
    (n.lineCap = `round`),
    (n.lineJoin = `round`));
  let i = Math.cos(vo),
    a = Math.sin(vo),
    o = (t) => {
      n.beginPath();
      let o = !1;
      for (let s = 0; s <= 48; s++) {
        let [c, l] = t(s / 48),
          u = Math.cos(c) * Math.sin(l + e),
          d = Math.sin(c),
          f = Math.cos(c) * Math.cos(l + e),
          p = d * i - f * a;
        if (d * a + f * i < 0) {
          o = !1;
          continue;
        }
        let m = r + go * u,
          h = r - go * p;
        (o ? n.lineTo(m, h) : n.moveTo(m, h), (o = !0));
      }
      n.stroke();
    };
  for (let e = 0; e < 8; e++)
    o((t) => [(t - 0.5) * Math.PI, (e * Math.PI) / 4]);
  for (let e of [-Math.PI / 4, 0, Math.PI / 4]) o((t) => [e, t * Math.PI * 2]);
  return (
    n.beginPath(),
    n.arc(r, r, go, 0, Math.PI * 2),
    n.stroke(),
    t.toDataURL(`image/png`)
  );
}
function xo() {
  let e = document.querySelector(`link[rel~='icon']`);
  e ||
    ((e = document.createElement(`link`)),
    (e.rel = `icon`),
    (e.type = `image/png`),
    document.head.append(e));
  let t = Array.from({ length: Q ? 1 : $ }, (e, t) =>
    bo((-t / $) * (Math.PI / 4)),
  );
  if (((e.href = t[0]), Q)) return;
  let n = 0;
  setInterval(() => {
    ((n = (n + 1) % $), (e.href = t[n]));
  }, yo / $);
}
typeof location < `u` && new URLSearchParams(location.search).get(`data`);
function So(e) {
  let t = e.length;
  if (t === 0) return { fps: 0, fps_low: 0, long_frames: 0, frames: 0 };
  let n = 0,
    r = 0;
  for (let t of e) ((n += t), t >= 50 && r++);
  let i = [...e].sort((e, t) => e - t)[Math.min(t - 1, Math.floor(t * 0.95))],
    a = (e) => Math.round(e * 10) / 10;
  return {
    fps: n > 0 ? a((t * 1e3) / n) : 0,
    fps_low: i > 0 ? a(1e3 / i) : 0,
    long_frames: r,
    frames: t,
  };
}
var Co = {
    settle: 3.36,
    repeatDecay: 0.25,
    repeatFloor: 0.25,
    ollie: 50,
    flips: {
      Kickflip: 200,
      Hardflip: 300,
      Impossible: 350,
      "360 Flip": 400,
      "360 Shuv-it": 250,
      "Varial Kickflip": 300,
    },
    lateFlip: 1.5,
    grabs: {
      Method: 250,
      Judo: 300,
      Mute: 200,
      Stalefish: 300,
      Indy: 200,
      "Tail Grab": 200,
      Melon: 250,
      "Nose Grab": 250,
      Crossbone: 300,
      "Tuck Knee": 300,
    },
    somersault: 750,
    extraTurn: 1,
    spins: [0, 150, 400, 750, 1200],
    spinSlack: 35,
    wallAirSpinFrom: 2,
    wallplant: 300,
    grind: { start: 100, perSecond: 104 },
    slide: { start: 150, perSecond: 125 },
    darkslide: { start: 300, perSecond: 187.5 },
    casper: { start: 150, perSecond: 125 },
    casperSpin: 100,
    rope: 1.5,
    manual: { start: 50, perSecond: 62.5 },
    manualAfter: 0.72,
  },
  wo = new (class {
    total = 0;
    earned = 0;
    combo = [];
    idle = 0;
    listeners = new Set();
    on(e) {
      return (this.listeners.add(e), () => this.listeners.delete(e));
    }
    emit(e) {
      for (let t of this.listeners) t(e);
    }
    get active() {
      return this.combo.length > 0;
    }
    get tally() {
      let e = 0;
      for (let t of this.combo) e += t.points;
      return Math.round(e);
    }
    trick(e, t) {
      return this.add(e, t, !1);
    }
    begin(e, t, n = e) {
      return this.add(e, t, !0, n);
    }
    hold(e, t) {
      e.holding && this.combo.includes(e) && this.score(e, t * e.factor);
    }
    part(e, t, n, r) {
      e.holding &&
        this.combo.includes(e) &&
        (this.score(e, n * this.repeatFactor(t)),
        e.parts.push(t),
        (e.name = r),
        this.emit({ type: `part`, entry: e }));
    }
    rename(e, t) {
      e.name !== t &&
        this.combo.includes(e) &&
        ((e.name = t), this.emit({ type: `rename`, entry: e }));
    }
    end(e) {
      e.holding = !1;
    }
    tick(e, t) {
      this.active &&
        (t || this.combo.some((e) => e.holding)
          ? (this.idle = 0)
          : ((this.idle += e), this.idle >= Co.settle && this.bank()));
    }
    bank() {
      if (!this.active) return;
      let e = this.tally,
        t = this.combo.map((e) => e.name);
      ((this.total += e),
        this.clear(),
        this.emit({ type: `bank`, amount: e, names: t, total: this.total }));
    }
    drop() {
      this.active && (this.clear(), this.emit({ type: `drop` }));
    }
    reset() {
      (this.clear(), (this.total = 0), this.emit({ type: `reset` }));
    }
    clear() {
      ((this.combo.length = 0), (this.idle = 0));
    }
    score(e, t) {
      ((e.points += t), (this.earned += t), (this.idle = 0));
    }
    repeatFactor(e) {
      let t = Co,
        n = 0;
      for (let t of this.combo) for (let r of t.parts) r === e && n++;
      return Math.max(t.repeatFloor, 1 - t.repeatDecay * n);
    }
    add(e, t, n, r = e) {
      let i = this.repeatFactor(r),
        a = { name: e, points: 0, holding: n, factor: i, parts: [r] };
      return (
        this.combo.push(a),
        this.score(a, t * i),
        this.emit({ type: `trick`, entry: a }),
        a
      );
    }
  })(),
  To = [1e4, 5e4, 1e5, 25e4, 5e5, 1e6],
  Eo = 250,
  Do = 2e3,
  Oo = 1e4,
  ko = 1e3,
  Ao = !1,
  jo = ``;
function Mo(e) {
  return e ? `forced` : `gpu` in navigator ? `webgpu_failed` : `no_webgpu`;
}
function No(e, t) {
  if (jo) return;
  let n = e.backend,
    r = n.isWebGPUBackend === !0;
  jo = r ? `webgpu` : `webgl2`;
  let i = ``,
    a = ``;
  try {
    if (r)
      ((i = n.device?.adapterInfo?.vendor ?? ``),
        (a = n.device?.adapterInfo?.architecture ?? ``));
    else if (n.gl) {
      let e = n.gl.getExtension(`WEBGL_debug_renderer_info`);
      e && (i = String(n.gl.getParameter(e.UNMASKED_VENDOR_WEBGL)));
    }
  } catch {}
  W(`game_renderer`, {
    backend: r ? `webgpu` : `webgl2`,
    reason: r ? `` : Mo(t),
    gpu_vendor: i.slice(0, 60),
    gpu_arch: a.slice(0, 60),
  });
}
function Po() {
  if (Ao || typeof window > `u`) return;
  Ao = !0;
  let e = () => Math.round(performance.now()),
    t = Math.round,
    r = {
      quests: 0,
      challenges: 0,
      pieces: 0,
      trials: 0,
      trialsFinished: 0,
      talks: 0,
      tricks: 0,
      bestRun: 0,
      goals: 0,
      globeJumps: 0,
      rockets: 0,
    },
    i = !1,
    a = 0;
  Cn((e) => {
    e === `quest_completed`
      ? r.quests++
      : e === `challenge_completed`
        ? r.challenges++
        : e === `quest_piece_collected`
          ? r.pieces++
          : e === `trial_started`
            ? r.trials++
            : e === `trial_finished`
              ? r.trialsFinished++
              : e === `npc_talk_started`
                ? r.talks++
                : e === `soccer_goal_scored`
                  ? r.goals++
                  : e === `menu_play_clicked` &&
                    !i &&
                    ((i = !0), (a = performance.now()));
  });
  let o = !1,
    s = [`skate.quest.`, `skate.challenges`, `skate.best.`, `skate.outfit`];
  try {
    for (let e = 0; e < localStorage.length; e++) {
      let t = localStorage.key(e) ?? ``;
      s.some((e) => t.startsWith(e)) && (o = !0);
    }
  } catch {}
  W(`game_load_started`, { mobile: Q, returning: o });
  let c = () => Math.round(performance.now() - a),
    l = !1,
    u = 0,
    d = { dash: !1, level: !1, abandoned: !1 },
    f = () => {
      let t = R.get();
      (t.dashReady &&
        !d.dash &&
        ((d.dash = !0), W(`game_dash_ready`, { ms: e() })),
        t.levelReady &&
          !d.level &&
          ((d.level = !0),
          W(`game_level_ready`, { ms: e(), since_play_ms: c() })),
        !l &&
          t.levelReady &&
          H.getState().mode === `skating` &&
          ((l = !0),
          (u = performance.now()),
          W(`game_playable`, { ms: e(), since_play_ms: c() })));
    };
  R.subscribe(f);
  let p = { skating: 0, menu: 0, customizer: 0, dialog: 0, cutscene: 0 },
    m = H.getState().mode,
    h = performance.now(),
    g = 0,
    _ = () => {
      let e = performance.now();
      (document.visibilityState === `visible` && (p[m] += e - h), (h = e));
    };
  H.subscribe(({ mode: e }) => {
    e !== m &&
      (_(),
      e === `menu` && l
        ? ((g = performance.now()), W(`dashboard_opened`))
        : m === `menu` &&
          g &&
          (W(`dashboard_closed`, { seconds: t((performance.now() - g) / 1e3) }),
          (g = 0)),
      (m = e),
      f());
  });
  let v = {},
    y = () => {
      if (document.visibilityState !== `visible`) return null;
      let e = H.getState().mode;
      return e === `menu` &&
        !(`menu` in v) &&
        R.get().dashReady &&
        Z.getState().stage !== `loading`
        ? `menu`
        : e === `skating` && !(`skating` in v) && l
          ? `skating`
          : null;
    },
    b = 0,
    x = null,
    S = () => {
      let e = y();
      if (
        (b && x === e) ||
        (b && cancelAnimationFrame(b), (b = 0), (x = e), !e)
      )
        return;
      let t = 0,
        n = 0,
        r = [],
        i = 0,
        a = (o) => {
          if (((b = 0), y() !== e)) {
            x = null;
            return;
          }
          let s = t ? o - t : 0;
          if (
            ((t = o),
            s >= ko
              ? ((n = 0), (r.length = 0), (i = 0))
              : s > 0 && (n < Do ? (n += s) : (r.push(s), (i += s))),
            i < Oo)
          ) {
            b = requestAnimationFrame(a);
            return;
          }
          let c = So(r);
          ((v[e] = c.fps),
            (x = null),
            W(`game_fps`, {
              mode: e,
              ...c,
              backend: jo,
              dpr: Math.round(window.devicePixelRatio * 100) / 100,
              mobile: Q,
            }),
            S());
        };
      b = requestAnimationFrame(a);
    };
  (H.subscribe(S),
    R.subscribe(S),
    Z.subscribe(S),
    document.addEventListener(`visibilitychange`, S),
    S());
  let C = 0;
  wo.on((e) => {
    if ((e.type === `trick` && r.tricks++, e.type === `bank`))
      for (
        r.bestRun = Math.max(r.bestRun, e.amount);
        C < To.length && e.total >= To[C];
      )
        (W(`score_milestone`, {
          threshold: To[C],
          total: e.total,
          seconds: t((performance.now() - u) / 1e3),
        }),
          C++);
  });
  let w = { globe: !1, rocket: !1 },
    T = ({ hud: e }) =>
      window.setInterval(() => {
        let t = e.sim?.ctrl,
          n = { globe: !!t?.Launched, rocket: !!t?.RampAir };
        (n.globe &&
          !w.globe &&
          W(`globe_jump_launched`, { count: ++r.globeJumps }),
          n.rocket && !w.rocket && W(`rocket_launched`, { count: ++r.rockets }),
          (w = n));
      }, Eo),
    ee = !1,
    E = R.subscribe(() => {
      !ee &&
        R.get().levelReady &&
        ((ee = !0),
        queueMicrotask(E),
        n(
          () => import(`../game/rider-state.js`).then((module) => module.hudModule).then(T),
          __vite__mapDeps([10, 1, 2]),
          import.meta.url,
        ).catch(() => {}));
    });
  window.addEventListener(`pagehide`, () => {
    if (l || d.abandoned) return;
    let n = R.get();
    (!n.dashReady || i) &&
      ((d.abandoned = !0),
      W(`game_load_abandoned`, {
        stage: n.dashReady ? `world` : `dash`,
        files_pct: t(n.dashReady ? Z.getState().pct : (n.files?.progress ?? 0)),
        ms: e(),
      }));
  });
  let D = 0,
    O = ``,
    te = () => {
      _();
      let e = {
          seconds: t(performance.now() / 1e3),
          skating_s: t(p.skating / 1e3),
          menu_s: t(p.menu / 1e3),
          customizer_s: t(p.customizer / 1e3),
          dialog_s: t(p.dialog / 1e3),
          cutscene_s: t(p.cutscene / 1e3),
          played: l,
          quests_done: r.quests,
          challenges_done: r.challenges,
          pieces_collected: r.pieces,
          trials: r.trials,
          trials_finished: r.trialsFinished,
          talks: r.talks,
          total_score: wo.total,
          best_run: r.bestRun,
          tricks: r.tricks,
          goals: r.goals,
          globe_jumps: r.globeJumps,
          rockets: r.rockets,
          mobile: Q,
          renderer: jo,
          fps_menu: v.menu ?? -1,
          fps_skating: v.skating ?? -1,
        },
        n = JSON.stringify({ ...e, seconds: 0 });
      n !== O && ((O = n), W(`game_session_summary`, { seq: ++D, ...e }));
    };
  (document.addEventListener(`visibilitychange`, () => {
    document.visibilityState === `visible` ? (h = performance.now()) : te();
  }),
    window.addEventListener(`pagehide`, te));
}
var Fo = `input, textarea, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]`,
  Io = `button, a, select, label, [role="button"], .dlg-choice, .mm-root`;
function Lo(e) {
  return e instanceof Element
    ? e.closest(`[data-touch-control]`) !== null ||
        (e.tagName === `CANVAS` && e.closest(Io) === null)
    : !1;
}
function Ro(e) {
  let t = (e) => e.target instanceof Element && e.target.closest(Fo) !== null,
    n = (e) => {
      t(e) || e.preventDefault();
    },
    r = (e) => {
      Lo(e.target) && e.preventDefault();
    },
    i = (n) => {
      n.pointerType === `touch` && !t(n) && e.getSelection()?.removeAllRanges();
    },
    a = [`selectstart`, `contextmenu`, `dragstart`];
  for (let t of a) e.addEventListener(t, n, { capture: !0, passive: !1 });
  return (
    e.addEventListener(`touchstart`, r, { capture: !0, passive: !1 }),
    e.addEventListener(`pointerdown`, i, { capture: !0 }),
    () => {
      for (let t of a) e.removeEventListener(t, n, { capture: !0 });
      (e.removeEventListener(`touchstart`, r, { capture: !0 }),
        e.removeEventListener(`pointerdown`, i, { capture: !0 }));
    }
  );
}
typeof document < `u` &&
  document.fonts &&
  document.fonts.load(`750 16px "InterfaceOrganic"`, `$0,123456789`);
for (let e of [`gesturestart`, `gesturechange`])
  document.addEventListener(e, (e) => e.preventDefault(), { passive: !1 });
(document.addEventListener(
  `touchmove`,
  (e) => {
    e.touches.length > 1 && e.preventDefault();
  },
  { passive: !1 },
),
  document.documentElement.classList.toggle(`touch-game`, Q),
  document.documentElement.classList.toggle(`ios-inapp`, fo),
  Q && Ro(document),
  q.install(window),
  (window.skateAudio = q),
  Tr.install(window),
  (window.skateMusic = Tr),
  xo(),
  (document.title = `Pilouterie Skate`),
  Po(),
  (0, o.createRoot)(document.getElementById(`root`)).render(
    (0, F.jsx)(P.StrictMode, { children: (0, F.jsx)(co, {}) }),
  ));
export {
  mt as $,
  wn as A,
  R as B,
  Tr as C,
  G as D,
  En as E,
  yn as F,
  setTheme as G,
  vt as H,
  tn as I,
  pt as J,
  useTheme as K,
  Xt as L,
  vn as M,
  hn as N,
  Tn as O,
  H as P,
  nt as Q,
  $t as R,
  mr as S,
  An as T,
  yt as U,
  createModuleWorker as V,
  Et as W,
  dt as X,
  lt as Y,
  ct as Z,
  Oa as _,
  oo as a,
  Ta as b,
  Ka as c,
  Fa as d,
  l as et,
  Pa as f,
  Ca as g,
  wa as h,
  Q as i,
  _n as j,
  W as k,
  Ba as l,
  Aa as m,
  wo as n,
  ao as o,
  ka as p,
  gt as q,
  Co as r,
  Z as s,
  No as t,
  Va as u,
  Ea as v,
  q as w,
  dr as x,
  Da as y,
  nn as z,
};
