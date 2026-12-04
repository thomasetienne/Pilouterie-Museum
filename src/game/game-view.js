import { drawIntroView } from "./museum/intro-camera.js";
import { drawPocketView } from "./museum/pocket-camera.js";
import { playlistName } from "../data/radio-playlist.js";
import { signalPath } from "../rendering/museum-mark.js";
let menuControlsReady = false;
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "../devtools/three-inspector.js",
      "../vendor/react/react-three-fiber-webgpu.js",
      "../vendor/three/webgpu-renderer.js",
      "../vendor/react/react-runtime.js",
      "../vendor/three/core.js",
      "../vendor/three/shader-nodes.js",
      "../devtools/renderer-inspector.js",
      "../rendering/scene-effects.js",
      "../app/main.js",
      "/src/styles/app.css",
      "./simulation-clock.js",
      "./rider-state.js",
      "/src/styles/scene-effects.css",
      "./free-camera.js",
    ]),
) => i.map((i) => d[i]);
import {
  g as e,
  i as t,
  o as n,
  r,
  s as i,
  t as a,
} from "../vendor/react/react-three-fiber-webgpu.js";
import { d as o, i as s, o as c, r as l, s as u } from "../vendor/react/react-runtime.js";
import {
  $r as d,
  Hi as f,
  Lt as p,
  Ni as m,
  Qi as h,
  Rn as g,
  Rt as _,
  St as v,
  U as y,
  Wn as b,
  Yt as x,
  _r as S,
  _t as C,
  ft as w,
  ir as T,
  j as E,
  ja as D,
  no as O,
  qa as ee,
  ro as k,
  to as A,
  zt as j,
} from "../vendor/three/core.js";
import { a as M, s as te } from "../vendor/three/webgpu-renderer.js";
import {
  F as N,
  G as ne,
  H as re,
  I as ie,
  K as ae,
  M as oe,
  P as se,
  R as ce,
  U as le,
  W as ue,
  a as de,
  et as fe,
  i as pe,
  o as me,
  s as he,
  t as ge,
  w as _e,
  z as ve,
} from "../app/main.js";
import {
  $i as ye,
  $n as be,
  B as xe,
  Bt as Se,
  C as Ce,
  D as we,
  Dn as Te,
  Dr as Ee,
  Ei as P,
  En as F,
  F as De,
  Ft as Oe,
  G as ke,
  Hn as Ae,
  I as je,
  It as Me,
  J as Ne,
  Jn as Pe,
  K as Fe,
  Kn as Ie,
  Kr as Le,
  Mt as Re,
  Nt as ze,
  On as Be,
  Pt as Ve,
  Qn as He,
  Qr as Ue,
  Rt as We,
  S as Ge,
  T as Ke,
  Tn as qe,
  Tr as Je,
  Un as Ye,
  X as Xe,
  Xn as Ze,
  Xr as Qe,
  Yn as $e,
  Yr as I,
  _ as et,
  _n as tt,
  a as nt,
  ar as rt,
  at as it,
  b as at,
  bn as ot,
  br as st,
  cn as ct,
  dn as lt,
  dr as ut,
  er as dt,
  et as ft,
  fn as pt,
  fr as mt,
  g as ht,
  gn as gt,
  gr as _t,
  h as vt,
  hn as yt,
  i as bt,
  kn as xt,
  ln as Ct,
  lo as wt,
  lr as Tt,
  lt as Et,
  m as Dt,
  mn as Ot,
  mr as kt,
  mt as At,
  n as jt,
  na as Mt,
  oo as Nt,
  or as Pt,
  p as Ft,
  pn as It,
  qr as Lt,
  rn as Rt,
  t as zt,
  tn as Bt,
  un as Vt,
  ur as Ht,
  v as Ut,
  vn as Wt,
  w as Gt,
  wr as Kt,
  xn as qt,
  xt as Jt,
  y as Yt,
  yn as Xt,
  yt as Zt,
  z as Qt,
  zt as $t,
} from "../rendering/scene-effects.js";
import {
  Br as en,
  Ca as tn,
  Eo as L,
  Et as nn,
  Fo as rn,
  G as R,
  Gt as an,
  Ha as on,
  Ho as sn,
  Hr as cn,
  Io as ln,
  Jo as z,
  Ka as un,
  Kr as B,
  Pa as dn,
  Qn as fn,
  Ro as pn,
  Si as mn,
  So as hn,
  St as gn,
  Tn as _n,
  To as vn,
  Tr as yn,
  Ur as bn,
  Wn as V,
  Wo as xn,
  X as H,
  Zo as Sn,
  _ as Cn,
  ba as U,
  bo as wn,
  cr as Tn,
  fi as En,
  fs as W,
  g as Dn,
  is as G,
  ls as On,
  mo as kn,
  ms as K,
  ns as An,
  ps as jn,
  qa as Mn,
  qr as Nn,
  tn as Pn,
  ut as Fn,
  wa as In,
  wo as Ln,
  xi as Rn,
  yo as zn,
  yr as Bn,
  yt as Vn,
} from "../vendor/three/shader-nodes.js";
import { setSlowMotion, unscaleDelta, updateTimeScale } from "./simulation-clock.js";
import { isTextEntry } from "./rider-input.js";
import { riderState } from "./rider-state.js";
var q = o(u()),
  qn = new O(),
  Jn = new O();
function Yn() {
  return (
    t(({ camera: e }) => {
      (qn.set(0, 0, -1).applyQuaternion(e.quaternion),
        Jn.set(0, 1, 0).applyQuaternion(e.quaternion),
        _e.setListener(e.position, qn, Jn));
    }),
    null
  );
}
function Xn() {
  let e = N(),
    t = Je((e) => e.up);
  return e && !t;
}
var Zn = () => se.getState().mode === `skating` && !Je.getState().up,
  J = l(),
  Qn = `M8.866 4.324c.788-.788 2.134-.23 2.134.884v9.585c0 1.114-1.346 1.672-2.134.884l-2.603-2.603a.25.25 0 0 0-.177-.073h-1.336a1.75 1.75 0 0 1-1.75-1.75v-2.5c0-.967.784-1.75 1.75-1.75h1.336a.25.25 0 0 0 .177-.074l2.603-2.603Zm.634 1.487-2.177 2.177a1.75 1.75 0 0 1-1.237.512h-1.336a.25.25 0 0 0-.25.25v2.5c0 .139.112.25.25.25h1.336c.464 0 .909.185 1.237.513l2.177 2.177v-8.379Z`,
  $n = [
    `M11.907 7.345a.75.75 0 0 1 1.047-.166 4.152 4.152 0 0 1 .496 6.294.75.75 0 0 1-1.061-1.06 2.65 2.65 0 0 0-.316-4.02.75.75 0 0 1-.166-1.048Z`,
    `M14.62 4.886a.75.75 0 0 0-.881 1.214 5.486 5.486 0 0 1 .654 8.317.75.75 0 1 0 1.06 1.061 6.986 6.986 0 0 0-.833-10.592Z`,
  ],
  er = `M17.4 7.8c.2.3.2.8 0 1.1l-1.2 1.1 1.2 1.1c.2.3.2.7 0 1-.3.3-.8.3-1.1 0l-1.1-1.1-1.1 1.1c-.3.3-.7.3-1 0-.3-.3-.3-.7 0-1l1.1-1.1-1.1-1.1c-.3-.3-.3-.8 0-1.1.3-.3.7-.3 1 0l1.1 1.1 1.1-1.1c.3-.3.8-.3 1.1 0Z`,
  tr = {
    ...Nt,
    "É": [`..#`, `.#.`, `###`, `#..`, `###`, `#..`, `###`],
    "-": [`...`, `...`, `...`, `###`, `...`, `...`, `...`],
    "!": [`#`, `#`, `#`, `#`, `#`, `.`, `#`],
    "♪": [`..#..`, `..##.`, `..#.#`, `..#..`, `.##..`, `###..`, `.#...`],
  },
  nr = 23,
  rr = 3,
  ir = 10,
  ar = 64,
  or = 18,
  sr = (e) => e.stopPropagation(),
  cr = (e) => e.preventDefault();
function lr(e, t, n) {
  let r = t;
  for (let t of e) {
    let e = t === ` ` ? null : tr[t];
    if (!e) r += 3;
    else {
      for (let i = 0; i < e.length; i++)
        for (let a = 0; a < e[i].length; a++)
          e[i][a] === `#` && n(r + a, rr + i, t);
      r += e[0].length + 1;
    }
  }
  return r - t;
}
var Y = 32,
  ur = Float32Array.from({ length: Y }, (e, t) =>
    Math.cos((t / Y) * Math.PI * 2 - Math.PI / 2),
  ),
  dr = Float32Array.from({ length: Y }, (e, t) =>
    Math.sin((t / Y) * Math.PI * 2 - Math.PI / 2),
  ),
  fr = 1e3 / 30;
function pr(e, t, n) {
  (0, q.useEffect)(() => {
    let r = e.current,
      i = r?.getContext(`2d`);
    if (!r || !i || !n) return;
    let a = t.current,
      o = a?.getContext(`2d`) ?? null,
      s = new Float32Array(ar),
      c = new Float32Array(ar),
      l = new Float32Array(Y),
      u = new Float32Array(Y),
      d = document.createElement(`canvas`),
      f = d.getContext(`2d`),
      p = document.createElement(`canvas`),
      m = p.getContext(`2d`),
      h = 0,
      g = 0,
      _ = 0,
      v = !1,
      y = ``,
      b = ``,
      x = 1,
      S = !0,
      C = 0,
      w = 0,
      T = 0,
      E = 0,
      D = 1,
      O = 0,
      ee = 0,
      k = 1,
      A = 0,
      j = 0,
      M = 0,
      te = 2,
      N = () => {
        let e = Math.min(window.devicePixelRatio || 1, 2);
        if (
          ((C = r.clientWidth),
          (w = r.clientHeight),
          C > 0 &&
            w > 0 &&
            ((r.width = Math.round(C * e)),
            (r.height = Math.round(w * e)),
            i.setTransform(e, 0, 0, e, 0, 0),
            (D = w / nr),
            (O = Math.floor(C / D)),
            (ee = (C - O * D) / 2),
            (k = D * 0.8),
            (d.width = r.width),
            (d.height = r.height),
            f))
        ) {
          (f.setTransform(e, 0, 0, e, 0, 0),
            f.clearRect(0, 0, C, w),
            (f.fillStyle = `#0a0610`));
          let t = (D - k) / 2;
          for (let e = 0; e < nr; e++) {
            let n = e * D + t;
            for (let e = 0; e < O; e++) f.fillRect(ee + e * D + t, n, k, k);
          }
        }
        if (
          a &&
          o &&
          ((T = a.clientWidth), (E = a.clientHeight), T > 0 && E > 0)
        ) {
          ((a.width = Math.round(T * e)),
            (a.height = Math.round(E * e)),
            o.setTransform(e, 0, 0, e, 0, 0));
          let t = T / 2,
            n = E / 2;
          if (
            ((j = Math.min(T, E) * 0.5 - 1.5),
            (A = j * 0.52),
            (M = j - A),
            (te = Math.max(1.8, ((Math.PI * 2 * A) / Y) * 0.52)),
            (p.width = a.width),
            (p.height = a.height),
            m)
          ) {
            (m.setTransform(e, 0, 0, e, 0, 0),
              m.clearRect(0, 0, T, E),
              (m.lineCap = `butt`),
              (m.lineWidth = te),
              (m.strokeStyle = `#3b1961`),
              m.beginPath());
            for (let e = 0; e < Y; e++) {
              let r = ur[e],
                i = dr[e];
              (m.moveTo(t + r * A, n + i * A), m.lineTo(t + r * j, n + i * j));
            }
            m.stroke();
          }
        }
        v = !1;
      };
    N();
    let ne = () => {
        !h && !document.hidden && (h = requestAnimationFrame(ae));
      },
      re = () => {
        ((v = !1), (_ = 0), ne());
      },
      ie = new ResizeObserver(() => {
        (N(), re());
      });
    (ie.observe(r), a && ie.observe(a));
    let ae = (e) => {
        if (((h = 0), document.hidden || C === 0)) return;
        let t = I.getSnapshot();
        if (
          ((t.track.id !== y || t.playing !== S) &&
            ((y = t.track.id),
            (S = t.playing),
            (b = `${t.track.title.toLocaleUpperCase("fr")}  ♪  ${playlistName.toLocaleUpperCase("fr")} ♪        `),
            (x = Math.max(
              1,
              lr(b, 0, () => {}),
            )),
            (v = !1)),
          v)
        )
          return;
        if (_ > 0 && e - _ < fr) {
          ne();
          return;
        }
        let n = _ > 0 ? Math.min(0.1, (e - _) / 1e3) : 1 / 30;
        _ = e;
        let r = (D - k) / 2,
          a = (e, t) => i.fillRect(ee + e * D + r, t * D + r, k, k);
        (i.clearRect(0, 0, C, w), i.drawImage(d, 0, 0, C, w));
        let f = Math.min(ar, Math.floor((O + 1) / 3)),
          m = s.subarray(0, f);
        I.sampleLevels(m, e / 1e3);
        let N = Math.floor((O - (f * 3 - 1)) / 2),
          re = 0;
        i.fillStyle = `#422176`;
        for (let e = 0; e < f; e++) {
          let t = m[e];
          (t > re && (re = t),
            (c[e] = Math.max(t, c[e] - n * 0.72)),
            c[e] > re && (re = c[e]));
          let r = Math.max(1, Math.round(t * ir)),
            i = N + e * 3;
          for (let e = 0; e < r - 1; e++) {
            let t = 21 - e;
            (a(i, t), a(i + 1, t));
          }
        }
        i.fillStyle = `#7a44c8`;
        for (let e = 0; e < f; e++) {
          let t = Math.max(1, Math.round(m[e] * ir)),
            n = N + e * 3,
            r = 21 - (t - 1);
          (a(n, r), a(n + 1, r));
        }
        if (t.playing) {
          i.fillStyle = `#f55706`;
          for (let e = 0; e < f; e++) {
            let t = Math.round(c[e] * ir);
            if (t >= 2 && t < 8) {
              let n = N + e * 3,
                r = 21 - t;
              (a(n, r), a(n + 1, r));
            }
          }
          i.fillStyle = `#ff7a29`;
          for (let e = 0; e < f; e++) {
            let t = Math.round(c[e] * ir);
            if (t >= 8) {
              let n = N + e * 3,
                r = 21 - Math.min(ir, t);
              (a(n, r), a(n + 1, r));
            }
          }
        }
        if (o && T > 0 && E > 0) {
          (o.clearRect(0, 0, T, E), o.drawImage(p, 0, 0, T, E));
          let r = T / 2,
            i = E / 2;
          ((o.lineCap = `butt`), (o.lineWidth = te));
          let a = Math.max(4, Math.floor(f * 0.65)),
            s = (e * 0.0012) % Y;
          for (let e = 0; e < Y; e++) {
            if (t.playing) {
              let t = (((e + Math.floor(s)) % Y) * 3) % Y,
                n = t < Y / 2 ? t / (Y / 2) : (Y - t) / (Y / 2),
                r = Math.min(a - 1, Math.floor(n * (a - 1)));
              l[e] = m[r];
            } else l[e] = 0;
            ((u[e] = Math.max(l[e], u[e] - n * 1.15)),
              u[e] > re && (re = u[e]));
          }
          ((o.strokeStyle = `#c288f7`), o.beginPath());
          for (let e = 0; e < Y; e++) {
            let t = l[e];
            if (t <= 0.04) continue;
            let n = ur[e],
              a = dr[e],
              s = A + M * Math.min(1, 0.16 + t * 0.84);
            (o.moveTo(r + n * A, i + a * A), o.lineTo(r + n * s, i + a * s));
          }
          if ((o.stroke(), t.playing)) {
            let e = A + M * 0.5;
            ((o.strokeStyle = `#f55706`), o.beginPath());
            for (let t = 0; t < Y; t++) {
              let n = l[t];
              if (n <= 0.42) continue;
              let a = ur[t],
                s = dr[t],
                c = A + M * Math.min(1, 0.16 + n * 0.84);
              (o.moveTo(r + a * e, i + s * e), o.lineTo(r + a * c, i + s * c));
            }
            o.stroke();
            let t = Math.max(2, M * 0.14);
            ((o.strokeStyle = `#ff6b1a`), o.beginPath());
            for (let e = 0; e < Y; e++) {
              if (u[e] <= 0.35) continue;
              let n = ur[e],
                a = dr[e],
                s = A + M * Math.min(0.92, u[e] * 0.92),
                c = Math.min(j, s + t);
              (o.moveTo(r + n * s, i + a * s), o.lineTo(r + n * c, i + a * c));
            }
            o.stroke();
          }
        }
        t.playing && (g += n * or);
        let ie = t.playing ? `#eee2ff` : `#9f8cbf`,
          ae = t.playing ? `#ff6b1a` : `#a85c36`,
          oe = 2 - (Math.floor(g) % x);
        i.fillStyle = ie;
        let se = (e, t, n) => {
          e >= 0 && e < O && n !== `♪` && a(e, t);
        };
        for (let e = oe; e < O; e += x) lr(b, e, se);
        i.fillStyle = ae;
        let ce = (e, t, n) => {
          e >= 0 && e < O && n === `♪` && a(e, t);
        };
        for (let e = oe; e < O; e += x) lr(b, e, ce);
        !t.playing && re < 0.02 ? (v = !0) : ne();
      },
      oe = I.subscribe(re),
      se = () => {
        document.hidden
          ? (h &&= (cancelAnimationFrame(h), 0))
          : v || ((_ = 0), ne());
      };
    return (
      document.addEventListener(`visibilitychange`, se),
      ne(),
      () => {
        (h && cancelAnimationFrame(h),
          (h = 0),
          oe(),
          document.removeEventListener(`visibilitychange`, se),
          ie.disconnect(),
          (d.width = 0),
          (d.height = 0),
          (p.width = 0),
          (p.height = 0));
      }
    );
  }, [e, t, n]);
}
var mr = (0, q.memo)(function ({ forceVisible: e = !1 } = {}) {
    let t = (0, q.useSyncExternalStore)(I.subscribe, I.getSnapshot),
      { open: n, playing: r, muted: i, volume: a } = t,
      o = i,
      s = Xn(),
      c = !e && !s,
      l = Le(c),
      u = Ue((e) => e.open),
      [d, f] = (0, q.useState)(!1),
      [p, m] = (0, q.useState)(n);
    p === n ? d && c && f(!1) : (m(n), f(!n && !c));
    let h = (n && ` open`) || (d && ` closing`) || ``,
      g = (0, q.useRef)(null),
      _ = (0, q.useRef)(null),
      v = (0, q.useRef)(null),
      [y, b] = (0, q.useState)(0);
    (pr(_, v, (n || d) && !c),
      (0, q.useEffect)(() => {
        (c || u) && I.setOpen(!1);
      }, [c, u]),
      (0, q.useEffect)(() => () => I.setOpen(!1), []),
      (0, q.useEffect)(() => {
        if (!n || c) return;
        let e = (e) => {
            e.code === `Escape` &&
              (e.stopImmediatePropagation(), I.setOpen(!1));
          },
          t = (e) => {
            (e.target instanceof Node && g.current?.contains(e.target)) ||
              I.setOpen(!1);
          };
        return (
          window.addEventListener(`keydown`, e, !0),
          pe && window.addEventListener(`pointerdown`, t, !0),
          () => {
            (window.removeEventListener(`keydown`, e, !0),
              window.removeEventListener(`pointerdown`, t, !0));
          }
        );
      }, [n, c]));
    let x = (0, q.useRef)(null),
      S = (e) => {
        let t = x.current;
        if (!t) return;
        let n = t.getBoundingClientRect(),
          r = t.querySelector(`.radio-fader-cap`),
          i = r ? r.offsetWidth / 2 : n.height * 0.14;
        I.setVolume((e.clientX - n.left - i) / Math.max(1, n.width - 2 * i));
      },
      C = (0, J.jsxs)(`svg`, {
        viewBox: `0 0 20 20`,
        "aria-hidden": `true`,
        children: [
          (0, J.jsx)(`path`, { fillRule: `evenodd`, d: Qn }),
          o
            ? (0, J.jsx)(`path`, { fillRule: `evenodd`, d: er })
            : $n.map((e) => (0, J.jsx)(`path`, { d: e }, e)),
        ],
      }),
      w = Math.round(a * 100);
    return (0, J.jsx)(`div`, {
      ref: g,
      className: `mute-button${o ? ` is-muted` : ``}${h}${l.cls}`,
      hidden: l.hidden,
      "aria-hidden": c || void 0,
      onPointerDown: sr,
      onTouchStart: sr,
      onPointerLeave: () => {
        let e = g.current;
        e &&
          requestAnimationFrame(() => {
            e.matches(`:hover`) || delete e.dataset.unhover;
          });
      },
      children: (0, J.jsxs)(`div`, {
        className: `radio-shell`,
        role: n ? `group` : void 0,
        "aria-label": n ? `Radio Pilouterie · ${playlistName}` : void 0,
        onTransitionEnd: (e) => {
          e.target === e.currentTarget &&
            e.propertyName === `width` &&
            !n &&
            f(!1);
        },
        children: [
          (0, J.jsx)(`div`, { className: `radio-base`, "aria-hidden": `true` }),
          (0, J.jsxs)(`div`, {
            className: `radio-face`,
            children: [
              (0, J.jsx)(`span`, { className: `hud-wipe` }),
              (0, J.jsx)(`i`, {
                className: `radio-screw`,
                "data-at": `tl`,
                "aria-hidden": `true`,
              }),
              (0, J.jsx)(`i`, {
                className: `radio-screw`,
                "data-at": `tr`,
                "aria-hidden": `true`,
              }),
              n || d
                ? (0, J.jsxs)(`div`, {
                    className: `radio-controls`,
                    children: [
                      (0, J.jsxs)(`button`, {
                        type: `button`,
                        className: `radio-dial${r ? ` is-on` : ``}`,
                        "aria-label": r ? `Mettre la radio en pause` : `Écouter la radio`,
                        title: r ? `Pause` : `Lecture`,
                        tabIndex: -1,
                        onMouseDown: cr,
                        onClick: () => I.togglePlay(),
                        children: [
                          (0, J.jsx)(`canvas`, {
                            ref: v,
                            className: `radio-dial-viz`,
                            "aria-hidden": `true`,
                          }),
                          (0, J.jsxs)(`span`, {
                            className: `radio-dial-cap`,
                            children: [
                              (0, J.jsx)(`span`, {
                                className: `radio-dial-pip`,
                                "aria-hidden": `true`,
                              }),
                              r
                                ? (0, J.jsxs)(`svg`, {
                                    viewBox: `0 0 20 20`,
                                    "aria-hidden": `true`,
                                    children: [
                                      (0, J.jsx)(`rect`, {
                                        x: `5`,
                                        y: `4`,
                                        width: `3.4`,
                                        height: `12`,
                                        rx: `0.6`,
                                      }),
                                      (0, J.jsx)(`rect`, {
                                        x: `11.6`,
                                        y: `4`,
                                        width: `3.4`,
                                        height: `12`,
                                        rx: `0.6`,
                                      }),
                                    ],
                                  })
                                : (0, J.jsx)(`svg`, {
                                    viewBox: `0 0 20 20`,
                                    "aria-hidden": `true`,
                                    children: (0, J.jsx)(`path`, {
                                      d: `M6.5 4.2v11.6a.6.6 0 0 0 .9.5l9-5.8a.6.6 0 0 0 0-1l-9-5.8a.6.6 0 0 0-.9.5Z`,
                                    }),
                                  }),
                            ],
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`button`, {
                        type: `button`,
                        className: `radio-screen`,
                        "aria-label": `${t.track.title} · Morceau suivant`,
                        title: `Morceau suivant`,
                        tabIndex: -1,
                        onMouseDown: cr,
                        onClick: () => {
                          (I.nextTrack(), b((e) => e + 1));
                        },
                        children: [
                          (0, J.jsx)(`canvas`, {
                            ref: _,
                            "aria-hidden": `true`,
                          }),
                          y
                            ? (0, J.jsx)(
                                `span`,
                                { className: `radio-flash` },
                                y,
                              )
                            : null,
                        ],
                      }),
                      (0, J.jsxs)(`div`, {
                        className: `radio-vol`,
                        children: [
                          (0, J.jsx)(`span`, {
                            className: `radio-vol-label`,
                            "aria-hidden": `true`,
                            children: `VOL`,
                          }),
                          (0, J.jsxs)(`div`, {
                            ref: x,
                            className: `radio-fader`,
                            role: `slider`,
                            "aria-label": `Volume`,
                            "aria-valuemin": 0,
                            "aria-valuemax": 100,
                            "aria-valuenow": w,
                            tabIndex: -1,
                            style: { "--v": a },
                            onPointerDown: (e) => {
                              (e.currentTarget.setPointerCapture(e.pointerId),
                                S(e));
                            },
                            onPointerMove: (e) => {
                              e.currentTarget.hasPointerCapture(e.pointerId) &&
                                S(e);
                            },
                            onKeyDown: (e) => {
                              let t =
                                  e.key === `ArrowRight` || e.key === `ArrowUp`,
                                n =
                                  e.key === `ArrowLeft` ||
                                  e.key === `ArrowDown`;
                              (t || n) && I.setVolume(a + (t ? 0.05 : -0.05));
                            },
                            children: [
                              (0, J.jsx)(`span`, {
                                className: `radio-fader-slot`,
                                children: (0, J.jsx)(`span`, {
                                  className: `radio-fader-fill`,
                                }),
                              }),
                              (0, J.jsx)(`span`, {
                                className: `radio-fader-cap`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  })
                : null,
              (0, J.jsxs)(`button`, {
                type: `button`,
                className: `radio-toggle`,
                "aria-label": n ? `Fermer la radio` : `Ouvrir la radio et le volume`,
                "aria-expanded": n,
                title: n ? `Fermer la radio` : `Radio Pilouterie · ${playlistName}`,
                tabIndex: -1,
                onMouseDown: cr,
                onClick: () => {
                  (n
                    ? g.current &&
                      window.matchMedia(`(hover: hover)`).matches &&
                      g.current.matches(`:hover`) &&
                      (g.current.dataset.unhover = ``)
                    : (delete g.current?.dataset.unhover, Qe(), Ee()),
                    I.toggleOpen());
                },
                children: [
                  (0, J.jsx)(`span`, { className: `hud-hit` }),
                  (0, J.jsxs)(`span`, {
                    className: `radio-toggle-speaker`,
                    "aria-hidden": n,
                    children: [
                      C,
                      (0, J.jsx)(`span`, { className: `hud-ink`, children: C }),
                    ],
                  }),
                  (0, J.jsx)(`svg`, {
                    className: `radio-x`,
                    viewBox: `0 0 24 24`,
                    "aria-hidden": `true`,
                    children: (0, J.jsx)(`path`, {
                      d: `M3.5 3.5l17 17M20.5 3.5l-17 17`,
                      strokeWidth: 3.1,
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    });
  }),
  hr = (e) => W(1).div(W(Sn(e))),
  gr = new an(void 0),
  _r = new A(),
  vr,
  yr = jn(0.2126729, 0.7151522, 0.072175),
  br = [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ],
  xr = [
    [-2, 2],
    [0, 2],
    [2, 2],
    [-2, 0],
    [2, 0],
    [-2, -2],
    [0, -2],
    [2, -2],
  ],
  Sr = 0.125,
  Cr = 0.05556,
  wr = [
    [-0.5, 0.5],
    [0.5, 0.5],
    [-0.5, -0.5],
    [0.5, -0.5],
  ],
  Tr = 0.25,
  Er = 1.1,
  Dr = 0.7,
  Or = 0.7,
  kr = 1.6,
  Ar = class extends Vn {
    static get type() {
      return `DualFilterBloomNode`;
    }
    inputNode;
    levels;
    _downTargets = [];
    _upTargets = [];
    _down0Material = null;
    _downMaterial = null;
    _upMaterial = null;
    _down0Input = null;
    _downInput = null;
    _upInput = null;
    _upSupport = null;
    _textureOutput;
    _width = -1;
    _height = -1;
    constructor(e, t) {
      (super(`vec4`), (this.inputNode = e), (this.levels = Math.max(2, t - 1)));
      for (let e = 0; e < this.levels; e++) {
        let t = new f(1, 1, { depthBuffer: !1, type: x });
        if (
          ((t.texture.name = `DualFilterBloom.down${e}`),
          (t.texture.generateMipmaps = !1),
          this._downTargets.push(t),
          e < this.levels - 1)
        ) {
          let t = new f(1, 1, { depthBuffer: !1, type: x });
          ((t.texture.name = `DualFilterBloom.up${e}`),
            (t.texture.generateMipmaps = !1),
            this._upTargets.push(t));
        }
      }
      ((this._textureOutput = Mn(this, this._upTargets[0].texture)),
        (this.updateBeforeType = nn.FRAME));
    }
    getTextureNode() {
      return this._textureOutput;
    }
    setSize(e, t) {
      if (e === this._width && t === this._height) return;
      ((this._width = e), (this._height = t));
      let n = Math.max(1, Math.round(e * 0.5)),
        r = Math.max(1, Math.round(t * 0.5));
      for (let e = 0; e < this.levels; e++)
        ((n = Math.max(1, Math.round(n * 0.5))),
          (r = Math.max(1, Math.round(r * 0.5))),
          this._downTargets[e].setSize(n, r),
          e < this._upTargets.length && this._upTargets[e].setSize(n, r));
    }
    updateBefore(e) {
      if (this._downMaterial === null) return;
      let t = e.renderer;
      vr = Pn.resetRendererState(t, vr);
      let n = t.getDrawingBufferSize(_r);
      (this.setSize(n.width, n.height),
        (this._down0Input.value = this.inputNode.value));
      for (let e = 0; e < this.levels; e++)
        (e === 0
          ? (gr.material = this._down0Material)
          : ((gr.material = this._downMaterial),
            (this._downInput.value = this._downTargets[e - 1].texture)),
          t.setRenderTarget(this._downTargets[e]),
          gr.render(t));
      gr.material = this._upMaterial;
      for (let e = this.levels - 2; e >= 0; e--)
        ((this._upInput.value =
          e === this.levels - 2
            ? this._downTargets[this.levels - 1].texture
            : this._upTargets[e + 1].texture),
          (this._upSupport.value = this._downTargets[e].texture),
          t.setRenderTarget(this._upTargets[e]),
          gr.render(t));
      Pn.restoreRendererState(t, vr);
    }
    setup(e) {
      let t = e.getSharedContext();
      if (this._downMaterial === null) {
        {
          let n = z(this.inputNode.value);
          this._down0Input = n;
          let r = hr(n),
            i = (e) => {
              let t = e.r.add(e.g).add(e.b).add(e.a),
                n = Nn(t).bitAnd(An(2139095040)).equal(An(2139095040));
              return L(n, K(0), e);
            },
            a = $e(e.renderer),
            o = (e) => {
              let t = i(e),
                n = a ? K(In(t.rgb, tn(t.rgb, kr), Ie), t.a) : t;
              return n.mul(pn(Or, 1.7, n.rgb.dot(yr)));
            },
            s = (e, t, i) => {
              let a = On().add(W(e, t).mul(r)),
                s = xn(0, a.x).mul(xn(a.x, 1)).mul(xn(0, a.y)).mul(xn(a.y, 1));
              return o(n.sample(a)).mul(s.mul(i));
            },
            c = s(br[0][0], br[0][1], 0.25);
          for (let [e, t] of br.slice(1)) c = c.add(s(e, t, 0.25));
          let l = new gn();
          ((l.fragmentNode = dn(c).context(t)),
            (l.name = `DualFilterBloom_down0`),
            (l.needsUpdate = !0),
            (this._down0Material = l));
        }
        {
          let e = z(this._downTargets[0].texture);
          this._downInput = e;
          let n = hr(e),
            r = (t, r, i) => {
              let a = On().add(W(t, r).mul(n)),
                o = xn(0, a.x).mul(xn(a.x, 1)).mul(xn(0, a.y)).mul(xn(a.y, 1));
              return e.sample(a).mul(o.mul(i));
            },
            i = e.sample(On()).mul(Cr);
          for (let [e, t] of br) i = i.add(r(e, t, Sr));
          for (let [e, t] of xr) i = i.add(r(e, t, Cr));
          let a = new gn();
          ((a.fragmentNode = dn(i).context(t)),
            (a.name = `DualFilterBloom_down`),
            (a.needsUpdate = !0),
            (this._downMaterial = a));
        }
        {
          let e = z(this._downTargets[this.levels - 1].texture),
            n = z(this._downTargets[0].texture);
          ((this._upInput = e), (this._upSupport = n));
          let r = hr(e),
            i = K(0);
          for (let [t, n] of wr)
            i = i.add(e.sample(On().add(W(t, n).mul(r))).mul(Tr));
          let a = In(n.sample(On()), dn(i), Dr),
            o = new gn();
          ((o.fragmentNode = a.context(t)),
            (o.name = `DualFilterBloom_up`),
            (o.needsUpdate = !0),
            (this._upMaterial = o));
        }
      }
      return K(dn(this._textureOutput).rgb.mul(Er), 1);
    }
    dispose() {
      for (let e of this._downTargets) e.dispose();
      for (let e of this._upTargets) e.dispose();
      (this._down0Material?.dispose(),
        this._downMaterial?.dispose(),
        this._upMaterial?.dispose(),
        super.dispose());
    }
  },
  jr = new URLSearchParams(
    typeof window > `u` ? `` : window.location.search,
  ).has(`shaderaudit`),
  Mr = jr || fe,
  Nr = `loading`;
typeof window < `u` &&
  window.addEventListener(`skate-loader-done`, () => {
    Nr = `playing`;
  });
var Pr = new Map(),
  Fr = new Map(),
  Ir = new WeakSet(),
  Lr = new Set();
function Rr(e) {
  let t = [];
  for (let n = e; n && t.length < 4 && !n.isScene; n = n.parent)
    t.unshift(n.name || n.type);
  return t.join(` / `);
}
var zr = (e) => (e ? `${e.name || `(unnamed)`} [${e.type}]` : `?`);
function Br(e) {
  if (!Mr) return;
  let t = e;
  if (t.__shaderAudit) return;
  let n = t._pipelines;
  if (!n?._getRenderPipeline) return;
  t.__shaderAudit = !0;
  let r = n._getRenderPipeline;
  n._getRenderPipeline = function (e, t, n, i, a) {
    let o = i ? this.caches.get(i) : void 0,
      s = r.call(this, e, t, n, i, a);
    if (!o && s && !Pr.has(s)) {
      let r = {
        object: Rr(e.object),
        material: zr(e.material),
        by: a === null ? `draw` : `warmup`,
        phase: Nr,
        at: Math.round(performance.now()),
        drawn: !1,
        released: !1,
        key: i,
        programs: [t.id, n.id],
      };
      if (
        (Pr.set(s, r), Fr.set(s, e.object), e.material?.userData?.hungPipeline)
      ) {
        Lr.add(s);
        let e = [...Lr].filter((e) => !Pr.get(e)?.released);
        e.length > 1 &&
          console.warn(
            `[shaders] the hung draws (flags/hungMaterial.ts) are on ${e.length} pipelines, not one:`,
            e.map((e) => Pr.get(e)),
          );
      }
      r.by === `draw` &&
        Nr === `playing` &&
        (console.warn(`[shaders] built mid-play: ${r.object} — ${r.material}`),
        fe && Gr(r.material));
    }
    return s;
  };
  let i = n._releasePipeline;
  if (
    ((n._releasePipeline = function (e) {
      let t = Pr.get(e);
      return (t && (t.released = !0), i.call(this, e));
    }),
    jr)
  ) {
    let e = t.backend,
      r = e.draw;
    e.draw = function (e, t) {
      let i = Pr.get(n.get(e).pipeline);
      return (i && (i.drawn = !0), Ir.add(e.object), r.call(this, e, t));
    };
  }
  window.__shaders = { built: Pr, owners: Fr, report: Kr };
}
var Vr = null,
  Hr = 0,
  Ur = 0,
  Wr = 1800;
function Gr(e) {
  (Vr ||
    ((Vr = document.createElement(`div`)),
    Object.assign(Vr.style, {
      position: `fixed`,
      top: `12px`,
      left: `50%`,
      transform: `translateX(-50%)`,
      zIndex: `2147483647`,
      pointerEvents: `none`,
      padding: `6px 12px`,
      borderRadius: `999px`,
      background: `#e5484d`,
      color: `#fff`,
      font: `600 12px/1.2 ui-monospace, Menlo, monospace`,
      boxShadow: `0 2px 12px rgba(0,0,0,.35)`,
      transition: `opacity .3s`,
      opacity: `0`,
    }),
    document.body.appendChild(Vr)),
    Ur++,
    (Vr.textContent = `shader compiled mid-play${Ur > 1 ? ` ×${Ur}` : ``}: ${e}`),
    (Vr.style.opacity = `1`),
    window.clearTimeout(Hr),
    (Hr = window.setTimeout(() => {
      (Vr && (Vr.style.opacity = `0`), (Ur = 0));
    }, Wr)));
}
function Kr() {
  let e = [...Pr.values()],
    t = e.filter((e) => e.by === `warmup`),
    n = e.filter((e) => e.by === `draw` && e.phase === `playing`),
    r = [],
    i = 0;
  if (jr)
    for (let [e, t] of Pr)
      t.by !== `warmup` ||
        (t.drawn && !t.released) ||
        (t.released || Ir.has(Fr.get(e)) ? r.push(t) : i++);
  let a = {
    pipelines: e.length,
    "hung (ropes, bunting, cloths: 1)": [...Lr].filter(
      (e) => !Pr.get(e)?.released,
    ).length,
    "warmed (behind the loader)": t.length,
    "built by draws while loading": e.filter(
      (e) => e.by === `draw` && e.phase === `loading`,
    ).length,
    "missed (built mid-play)": n.length,
    "wasted (warmed, object drawn with another / dropped)": jr
      ? r.length
      : `(add ?shaderaudit)`,
    "warmed, not drawn yet (not in view so far)": jr ? i : `(add ?shaderaudit)`,
  };
  return (
    console.table(a),
    n.length && (console.log(`missed:`), console.table(n)),
    r.length && (console.log(`wasted:`), console.table(r)),
    { summary: a, missed: n, wasted: r }
  );
}
var qr = new an(),
  Jr = new A(),
  Yr,
  Xr = class extends Vn {
    static get type() {
      return `SMAANode`;
    }
    constructor(e) {
      (super(`vec4`),
        (this.textureNode = e),
        (this.updateBeforeType = nn.FRAME),
        (this._renderTargetEdges = new f(1, 1, { depthBuffer: !1, type: x })),
        (this._renderTargetEdges.texture.name = `SMAANode.edges`),
        (this._renderTargetWeights = new f(1, 1, { depthBuffer: !1, type: x })),
        (this._renderTargetWeights.texture.name = `SMAANode.weights`),
        (this._renderTargetBlend = new f(1, 1, { depthBuffer: !1, type: x })),
        (this._renderTargetBlend.texture.name = `SMAANode.blend`));
      let t = this,
        n = new Image();
      ((n.src = this._getAreaTexture()),
        (n.onload = function () {
          t._areaTexture.needsUpdate = !0;
        }),
        (this._areaTexture = new D()),
        (this._areaTexture.name = `SMAANode.area`),
        (this._areaTexture.image = n),
        (this._areaTexture.minFilter = g),
        (this._areaTexture.generateMipmaps = !1),
        (this._areaTexture.flipY = !1));
      let r = new Image();
      ((r.src = this._getSearchTexture()),
        (r.onload = function () {
          t._searchTexture.needsUpdate = !0;
        }),
        (this._searchTexture = new D()),
        (this._searchTexture.name = `SMAANode.search`),
        (this._searchTexture.image = r),
        (this._searchTexture.magFilter = S),
        (this._searchTexture.minFilter = S),
        (this._searchTexture.generateMipmaps = !1),
        (this._searchTexture.flipY = !1),
        (this._invSize = G(new A())),
        (this._areaTextureUniform = z(this._areaTexture)),
        (this._searchTextureUniform = z(this._searchTexture)),
        (this._edgesTextureUniform = z(this._renderTargetEdges.texture)),
        (this._weightsTextureUniform = z(this._renderTargetWeights.texture)),
        (this._materialEdges = new gn()),
        (this._materialEdges.name = `SMAANode.edges`),
        (this._materialWeights = new gn()),
        (this._materialWeights.name = `SMAANode.weights`),
        (this._materialBlend = new gn()),
        (this._materialBlend.name = `SMAANode.blend`),
        (this._textureNode = Mn(this, this._renderTargetBlend.texture)));
    }
    getTextureNode() {
      return this._textureNode;
    }
    setSize(e, t) {
      (this._invSize.value.set(1 / e, 1 / t),
        this._renderTargetEdges.setSize(e, t),
        this._renderTargetWeights.setSize(e, t),
        this._renderTargetBlend.setSize(e, t));
    }
    updateBefore(e) {
      let { renderer: t } = e;
      Yr = Pn.resetRendererState(t, Yr);
      let n = t.getDrawingBufferSize(Jr);
      (this.setSize(n.width, n.height),
        t.setRenderTarget(this._renderTargetEdges),
        (qr.material = this._materialEdges),
        qr.render(t),
        t.setRenderTarget(this._renderTargetWeights),
        (qr.material = this._materialWeights),
        qr.render(t),
        t.setRenderTarget(this._renderTargetBlend),
        (qr.material = this._materialBlend),
        qr.render(t),
        Pn.restoreRendererState(t, Yr));
    }
    setup(e) {
      let t = 0.1,
        n = W(1 / 160, 1 / 560),
        r = this.textureNode.uvNode || On(),
        i = R(() => {
          let e = K(r.xy, r.xy)
              .add(K(this._invSize.xy, this._invSize.xy).mul(K(-1, 0, 0, -1)))
              .toVertexStage(),
            n = K(r.xy, r.xy)
              .add(K(this._invSize.xy, this._invSize.xy).mul(K(1, 0, 0, 1)))
              .toVertexStage(),
            i = K(r.xy, r.xy)
              .add(K(this._invSize.xy, this._invSize.xy).mul(K(-2, 0, 0, -2)))
              .toVertexStage(),
            a = W(t, t),
            o = K().toVar(),
            s = this.textureNode.sample(r).rgb.toVar(),
            c = this.textureNode.sample(e.xy).rgb.toVar(),
            l = V(s.sub(c));
          o.x = U(l.r, l.g, l.b);
          let u = this.textureNode.sample(e.zw).rgb.toVar();
          ((l = V(s.sub(u))), (o.y = U(l.r, l.g, l.b)));
          let d = xn(a, o.xy).toVar();
          cn(d, W(1, 1)).equal(0).discard();
          let f = this.textureNode.sample(n.xy).rgb.toVar();
          ((l = V(s.sub(f))), (o.z = U(l.r, l.g, l.b)));
          let p = this.textureNode.sample(n.zw).rgb.toVar();
          ((l = V(s.sub(p))), (o.w = U(l.r, l.g, l.b)));
          let m = U(o.x, o.y, o.z, o.w).toVar(),
            h = this.textureNode.sample(i.xy).rgb.toVar();
          ((l = V(s.sub(h))), (o.z = U(l.r, l.g, l.b)));
          let g = this.textureNode.sample(i.zw).rgb.toVar();
          return (
            (l = V(s.sub(g))),
            (o.w = U(l.r, l.g, l.b)),
            (m = U(m, o.z, o.w)),
            d.xy.mulAssign(W(xn(B(0.5).mul(m), o.xy))),
            K(d, 0, 0)
          );
        }),
        a = R(([e, t, n, r]) => {
          let i = W(t).toVar();
          return ((i.r = n.add(i.r.mul(r))), B(255).mul(e.sample(i)).r);
        }),
        o = R(([e, t, r, i, a]) => {
          let o = B(16)
            .mul(B(4).mul(W(r, i)).round())
            .add(t);
          return (
            (o = n.mul(o).add(B(0.5).mul(n))),
            o.y.addAssign(B(0.14285714285714285).mul(a)),
            e.sample(o).rg
          );
        }),
        s = R(([e, t, n, r]) => {
          let i = W(0, 1).toVar(),
            o = W(n).toVar();
          return (
            Fn(
              { start: En(0), end: En(8), type: `int`, condition: `<` },
              () => {
                (i.assign(e.sample(o).rg),
                  o.subAssign(W(2, 0).mul(this._invSize)),
                  H(
                    o.x
                      .lessThanEqual(r)
                      .or(i.g.lessThanEqual(B(0.8281)).or(i.r.notEqual(B(0)))),
                    () => {
                      Cn();
                    },
                  ));
              },
            ),
            o.x.addAssign(B(0.25).mul(this._invSize.x)),
            o.x.addAssign(this._invSize.x),
            o.x.addAssign(B(2).mul(this._invSize.x)),
            o.x.subAssign(this._invSize.x.mul(a(t, i, 0, 0.5))),
            o.x
          );
        }),
        c = R(([e, t, n, r]) => {
          let i = W(0, 1).toVar(),
            o = W(n).toVar();
          return (
            Fn(
              { start: En(0), end: En(8), type: `int`, condition: `<` },
              () => {
                (i.assign(e.sample(o).rg),
                  o.addAssign(W(2, 0).mul(this._invSize)),
                  H(
                    o.x
                      .greaterThanEqual(r)
                      .or(i.g.lessThanEqual(B(0.8281)).or(i.r.notEqual(B(0)))),
                    () => {
                      Cn();
                    },
                  ));
              },
            ),
            o.x.subAssign(B(0.25).mul(this._invSize.x)),
            o.x.subAssign(this._invSize.x),
            o.x.subAssign(B(2).mul(this._invSize.x)),
            o.x.addAssign(this._invSize.x.mul(a(t, i, 0.5, 0.5))),
            o.x
          );
        }),
        l = R(([e, t, n, r]) => {
          let i = W(1, 0).toVar(),
            o = W(n).toVar();
          return (
            Fn(
              { start: En(0), end: En(8), type: `int`, condition: `<` },
              () => {
                (i.assign(e.sample(o).rg),
                  o.addAssign(W(0, -2).mul(this._invSize)),
                  H(
                    o.y
                      .lessThanEqual(r)
                      .or(i.r.lessThanEqual(B(0.8281)).or(i.g.notEqual(B(0)))),
                    () => {
                      Cn();
                    },
                  ));
              },
            ),
            o.y.addAssign(B(0.25).mul(this._invSize.y)),
            o.y.addAssign(this._invSize.y),
            o.y.addAssign(B(2).mul(this._invSize.y)),
            o.y.subAssign(this._invSize.y.mul(a(t, i.gr, 0, 0.5))),
            o.y
          );
        }),
        u = R(([e, t, n, r]) => {
          let i = W(1, 0).toVar(),
            o = W(n).toVar();
          return (
            Fn(
              { start: En(0), end: En(8), type: `int`, condition: `<` },
              () => {
                (i.assign(e.sample(o).rg),
                  o.subAssign(W(0, -2).mul(this._invSize)),
                  H(
                    o.y
                      .greaterThanEqual(r)
                      .or(i.r.lessThanEqual(B(0.8281)).or(i.g.notEqual(B(0)))),
                    () => {
                      Cn();
                    },
                  ));
              },
            ),
            o.y.subAssign(B(0.25).mul(this._invSize.y)),
            o.y.subAssign(this._invSize.y),
            o.y.subAssign(B(2).mul(this._invSize.y)),
            o.y.addAssign(this._invSize.y.mul(a(t, i.gr, 0.5, 0.5))),
            o.y
          );
        }),
        d = R(() => {
          let e = r.xy.div(this._invSize).toVertexStage(),
            t = K(r.xy, r.xy)
              .add(
                K(this._invSize.xy, this._invSize.xy).mul(
                  K(-0.25, -0.125, 1.25, -0.125),
                ),
              )
              .toVertexStage(),
            n = K(r.xy, r.xy)
              .add(
                K(this._invSize.xy, this._invSize.xy).mul(
                  K(-0.125, -0.25, -0.125, 1.25),
                ),
              )
              .toVertexStage(),
            i = K(t.xz, n.yw)
              .add(
                K(-2, 2, -2, 2)
                  .mul(K(this._invSize.xx, this._invSize.yy))
                  .mul(B(8)),
              )
              .toVertexStage(),
            a = K(0, 0, 0, 0).toVar(),
            d = K(0, 0, 0, 0).toVar(),
            f = this._edgesTextureUniform.sample(r).rg.toVar();
          return (
            H(f.g.greaterThan(B(0)), () => {
              let r = W().toVar(),
                l = W().toVar();
              ((l.x = s(
                this._edgesTextureUniform,
                this._searchTextureUniform,
                t.xy,
                i.x,
              )),
                (l.y = n.y),
                (r.x = l.x));
              let u = this._edgesTextureUniform.sample(l).r.toVar(),
                f = W().toVar();
              ((f.x = c(
                this._edgesTextureUniform,
                this._searchTextureUniform,
                t.zw,
                i.y,
              )),
                (f.y = n.y),
                (r.y = f.x),
                (r = r.div(this._invSize.x).sub(e.x)));
              let p = sn(V(r)),
                m = this._edgesTextureUniform
                  .sample(f.add(W(1, 0).mul(this._invSize)))
                  .r.toVar();
              ((a.r = m),
                (a.rg = o(this._areaTextureUniform, p, u, m, B(d.y))));
            }),
            H(f.r.greaterThan(B(0)), () => {
              let r = W().toVar(),
                s = W().toVar();
              ((s.y = l(
                this._edgesTextureUniform,
                this._searchTextureUniform,
                n.xy,
                i.z,
              )),
                (s.x = t.x),
                (r.x = s.y));
              let c = this._edgesTextureUniform.sample(s).g.toVar(),
                f = W().toVar();
              ((f.y = u(
                this._edgesTextureUniform,
                this._searchTextureUniform,
                n.zw,
                i.w,
              )),
                (f.x = t.x),
                (r.y = f.y),
                (r = r.div(this._invSize.y).sub(e.y)));
              let p = sn(V(r)),
                m = this._edgesTextureUniform
                  .sample(f.add(W(0, 1).mul(this._invSize)))
                  .g.toVar();
              a.ba = o(this._areaTextureUniform, p, c, m, B(d.x));
            }),
            a
          );
        }),
        f = R(() => {
          let e = K(r.xy, r.xy)
              .add(K(this._invSize.xy, this._invSize.xy).mul(K(1, 0, 0, 1)))
              .toVertexStage(),
            t = K().toVar(),
            n = K().toVar();
          return (
            (n.xz = this._weightsTextureUniform.sample(r).xz),
            (n.y = this._weightsTextureUniform.sample(e.zw).g),
            (n.w = this._weightsTextureUniform.sample(e.xy).a),
            H(cn(n, K(1)).lessThan(1e-5), () => {
              t.assign(this.textureNode.sample(r));
            }).Else(() => {
              let e = W().toVar();
              ((e.x = n.a.greaterThan(n.b).select(n.a, n.b.negate())),
                (e.y = n.g.greaterThan(n.r).select(n.g, n.r.negate())),
                H(V(e.x).greaterThan(V(e.y)), () => {
                  e.y.assign(0);
                }).Else(() => {
                  e.x.assign(0);
                }));
              let i = this.textureNode.sample(r).toVar(),
                a = W(r).toVar();
              a.addAssign(rn(e).mul(this._invSize));
              let o = this.textureNode.sample(a).toVar(),
                s = V(e.x).greaterThan(V(e.y)).select(V(e.x), V(e.y)).toVar(),
                c = In(i, o, s);
              t.assign(c);
            }),
            t
          );
        }),
        p = yn(e.getSharedContext());
      return (
        (this._materialEdges.contextNode = p),
        (this._materialEdges.fragmentNode = i()),
        (this._materialEdges.needsUpdate = !0),
        (this._materialWeights.contextNode = p),
        (this._materialWeights.fragmentNode = d()),
        (this._materialWeights.needsUpdate = !0),
        (this._materialBlend.contextNode = p),
        (this._materialBlend.fragmentNode = f()),
        (this._materialBlend.needsUpdate = !0),
        this._textureNode
      );
    }
    dispose() {
      (super.dispose(),
        this._renderTargetEdges.dispose(),
        this._renderTargetWeights.dispose(),
        this._renderTargetBlend.dispose(),
        this._areaTexture.dispose(),
        this._searchTexture.dispose(),
        this._materialEdges.dispose(),
        this._materialWeights.dispose(),
        this._materialBlend.dispose());
    }
    _getAreaTexture() {
      return `/assets/textures/postprocessing/01-smaa-area.png`;
    }
    _getSearchTexture() {
      return `/assets/textures/postprocessing/02-smaa-search.png`;
    }
  };
function Zr(e) {
  let t = e.setup.bind(e),
    n = !1;
  e.setup = (r) => (n ? _n.prototype.setup.call(e, r) : ((n = !0), t(r)));
}
var Qr = new an(void 0),
  $r = new A(),
  ei,
  ti = class extends Xr {
    _blendUv;
    constructor(e, t = null) {
      (super(e),
        (this._blendUv = t),
        (e.updateBeforeType = nn.FRAME),
        (this._renderTargetEdges.texture.type = ee),
        (this._renderTargetEdges.texture.format = m),
        (this._renderTargetWeights.texture.type = ee),
        this._renderTargetBlend.dispose());
    }
    setSize(e, t) {
      (this._invSize.value.set(1 / e, 1 / t),
        this._renderTargetEdges.setSize(e, t),
        this._renderTargetWeights.setSize(e, t));
    }
    updateBefore(e) {
      let t = e.renderer;
      ei = Pn.resetRendererState(t, ei);
      let n = t.getDrawingBufferSize($r);
      (this.setSize(n.width, n.height),
        t.setRenderTarget(this._renderTargetEdges),
        (Qr.material = this._materialEdges),
        Qr.render(t),
        t.setRenderTarget(this._renderTargetWeights),
        (Qr.material = this._materialWeights),
        Qr.render(t),
        Pn.restoreRendererState(t, ei));
    }
    setup(e) {
      super.setup(e);
      let t = this.textureNode,
        n = this._weightsTextureUniform,
        r = this._invSize,
        i = this._blendUv ?? t.uvNode ?? On();
      return R(() => {
        let e = K(i.xy, i.xy).add(K(r.xy, r.xy).mul(K(1, 0, 0, 1))),
          a = K().toVar(),
          o = K().toVar();
        return (
          o.xz.assign(n.sample(i).xz),
          o.y.assign(n.sample(e.zw).g),
          o.w.assign(n.sample(e.xy).a),
          H(cn(o, K(1)).lessThan(1e-5), () => {
            a.assign(t.sample(i));
          }).Else(() => {
            let e = W().toVar();
            (e.x.assign(o.a.greaterThan(o.b).select(o.a, o.b.negate())),
              e.y.assign(o.g.greaterThan(o.r).select(o.g, o.r.negate())),
              H(V(e.x).greaterThan(V(e.y)), () => {
                e.y.assign(0);
              }).Else(() => {
                e.x.assign(0);
              }));
            let n = t.sample(i).toVar(),
              s = W(i).toVar();
            s.addAssign(rn(e).mul(r));
            let c = t.sample(s).toVar(),
              l = V(e.x).greaterThan(V(e.y)).select(V(e.x), V(e.y)).toVar();
            a.assign(In(n, c, l));
          }),
          a
        );
      })();
    }
  },
  ni = 1800,
  ri = 1.7,
  ii = 0.75,
  ai = 5.2,
  oi = 60,
  si = 250,
  ci = G(oi).onRenderUpdate(() => (st() ? Ke : oi)),
  li = G(si).onRenderUpdate(() => (st() ? 100 : si)),
  ui = 2.1,
  di = 0.57,
  fi = 1.95,
  pi = 0.8,
  mi = 1.46,
  hi = 0.12,
  gi = 1e9,
  _i = Math.fround,
  vi = _i(_i(0.06) * _i(0.4)),
  yi = _i(_i(mi) * _i(hi)),
  bi = _i(_i(di) + 1),
  xi = () => ({
    width: G(ri),
    floorPx: G(ii),
    wobble: G(ui),
    depthCoeffs: G(new k(0, -1, 0, 1)),
    tanHalf: G(new A(1, 1)),
    reachMax: G(1e3),
    camWorld: G(new T()),
    lineFar: G(gi),
  }),
  Si = new O();
function Ci(e, t, n, r = null) {
  let i = Math.min(1, n / ni);
  ((e.width.value = ri * i),
    (e.floorPx.value = ii * i),
    (e.wobble.value = ui * i));
  let a = Math.max(e.width.value, e.floorPx.value);
  e.reachMax.value = Math.max(a * 1.5699999999999998, 1) + e.wobble.value + 1;
  let o = t.projectionMatrixInverse.elements;
  e.depthCoeffs.value.set(o[10], o[14], o[11], o[15]);
  let s = t.projectionMatrix.elements;
  (e.tanHalf.value.set(1 / s[0], 1 / s[5]),
    e.camWorld.value.copy(t.matrixWorld),
    (e.lineFar.value = r
      ? Si.setFromMatrixPosition(t.matrixWorld).distanceTo(r)
      : gi));
}
var wi = R(([e, t], n) => {
    let r = n.renderer.coordinateSystem === 2001 ? e : e.mul(2).sub(1);
    return t.x.mul(r).add(t.y).div(t.z.mul(r).add(t.w)).negate();
  }),
  Ti = (e) => {
    let t = e.floor(),
      n = e.fract(),
      r = n.mul(n).mul(n.mul(-2).add(3)),
      i = cn(t, jn(1, 57, 113)),
      a = (e) =>
        ln(K(i.add(e[0]), i.add(e[1]), i.add(e[2]), i.add(e[3])))
          .mul(43758.5453)
          .fract(),
      o = In(a([0, 1, 57, 58]), a([113, 114, 170, 171]), r.z),
      s = In(o.xy, o.zw, r.y);
    return In(s.x, s.y, r.x);
  },
  Ei = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [Math.SQRT1_2, Math.SQRT1_2],
    [-Math.SQRT1_2, Math.SQRT1_2],
    [Math.SQRT1_2, -Math.SQRT1_2],
    [-Math.SQRT1_2, -Math.SQRT1_2],
  ],
  Di = (e) => e.z.mul(16).round(),
  Oi = (e) => Di(e).div(2).floor().mod(2).greaterThan(0.5),
  ki = (e) => Di(e).div(4).floor().mod(2).greaterThan(0.5),
  Ai = (e) => Di(e).greaterThanEqual(7.5),
  ji = (e) =>
    e.r
      .add(e.g)
      .lessThan(0.5 / 255)
      .and(e.b.greaterThan(1 - 0.5 / 255)),
  Mi = (e) =>
    e.r
      .add(e.b)
      .lessThan(0.5 / 255)
      .and(e.g.greaterThan(1 - 0.5 / 255)),
  Ni = 4,
  Pi = new an(void 0),
  Fi = new A(),
  Ii,
  Li = () => {
    let e = new f(1, 1, { depthBuffer: !1, type: _ });
    return (
      (e.texture.minFilter = e.texture.magFilter = S),
      (e.texture.generateMipmaps = !1),
      e
    );
  },
  Ri = 1e30,
  zi = -2,
  Bi = (e) =>
    e
      .mul(255)
      .round()
      .dot(jn(65536, 256, 1)),
  Vi = class extends Vn {
    idTex;
    infoTex;
    depthTex;
    deps;
    u;
    static get type() {
      return `InkTilesNode`;
    }
    levels;
    rtS = Li();
    rt1 = Li();
    rt2 = Li();
    fullSize = G(new A(1, 1));
    tileSize = G(new A(1, 1));
    summaryMat;
    dilate;
    constructor(e, t, n, r, i) {
      (super(`float`),
        (this.idTex = e),
        (this.infoTex = t),
        (this.depthTex = n),
        (this.deps = r),
        (this.u = i),
        (this.updateBeforeType = nn.FRAME),
        (this.levels = [this.rt1.texture, this.rt2.texture]),
        (this.summaryMat = this.makeSummary(i)),
        (this.dilate = [this.makeDilate(this.rtS), this.makeDilate(this.rt1)]));
    }
    makeSummary(e) {
      let t = z(this.idTex),
        n = z(this.infoTex),
        r = z(this.depthTex),
        i = new gn();
      return (
        (i.name = `InkTiles.summary`),
        (i.fragmentNode = R((i, a) => {
          let o = Rn(hn.xy).mul(Ni).toVar(),
            s = Rn(this.fullSize).sub(1).toVar(),
            c = (e) => tn(o.add(Rn(e.mod(Ni), e.div(Ni))), s).toVar(),
            l = (e, t) =>
              Fn(
                { start: En(e), end: En(16), type: `int`, condition: `<` },
                ({ i: e }) => {
                  t(c(e));
                },
              ),
            u = tn(o, s).toVar(),
            d = K(-1).toVar(),
            f = Tn(!0).toVar();
          l(0, (e) => {
            let n = t.load(e).toVar();
            H(Mi(n).not(), () => {
              H(d.a.lessThan(0), () => {
                d.assign(n);
              });
              let e = n.rgb.sub(d.rgb).toVar();
              f.assign(f.and(n.a.greaterThan(0.5)).and(e.dot(e).equal(0)));
            });
          });
          let p = L(d.a.lessThan(0), B(zi), L(f, Bi(d.rgb), B(-1))).toVar(),
            m = B(0).toVar(),
            h = B(0).toVar(),
            g = () =>
              l(0, (e) => {
                let t = Di(n.load(e)).toVar();
                (m.assign(U(m, xn(1.5, t.mod(8)))), h.assign(U(h, xn(7.5, t))));
              }),
            _ = this.infoTex;
          if (
            a.renderer.coordinateSystem === 2001 &&
            _.magFilter === 1006 &&
            _.wrapS === 1001 &&
            _.wrapT === 1001
          ) {
            let e = B(0).toVar();
            for (let t = 0; t < 4; t++) {
              let r = W(o).add(W(1 + 2 * (t & 1), 1 + 2 * (t >> 1))),
                i = n.sample(r.div(this.fullSize));
              e.assign(e.add(i.level(0).z));
            }
            H(e.greaterThan(0), g);
          } else g();
          let v = B(Ri).toVar(),
            y = B(0).toVar();
          return (
            H(h.greaterThan(0.5), () => {
              let t = r.load(u).r.toVar(),
                n = t.toVar();
              l(1, (e) => {
                let i = r.load(e).r.toVar();
                (t.assign(tn(t, i)), n.assign(U(n, i)));
              });
              let i = wi(t, e.depthCoeffs).toVar(),
                a = wi(n, e.depthCoeffs).toVar();
              (v.assign(tn(i, a)), y.assign(U(i, a)));
            }),
            K(p, m, v, y)
          );
        })()),
        i
      );
    }
    makeDilate(e) {
      let t = z(e.texture),
        n = new gn();
      return (
        (n.name = `InkTiles.dilate`),
        (n.fragmentNode = R(() => {
          let e = Rn(hn.xy).toVar(),
            n = Rn(this.tileSize).sub(1).toVar(),
            r = t.load(e).toVar(),
            i = r.x.toVar(),
            a = r.x.notEqual(-1).toVar(),
            o = r.y.toVar(),
            s = r.z.toVar(),
            c = r.w.toVar();
          for (let r = -1; r <= 1; r++)
            for (let l = -1; l <= 1; l++) {
              if (l === 0 && r === 0) continue;
              let u = t.load(Bn(e.add(Rn(l, r)), Rn(0, 0), n)).toVar();
              (i.assign(L(i.equal(zi), u.x, i)),
                a.assign(
                  a.and(u.x.notEqual(-1)).and(u.x.equal(zi).or(u.x.equal(i))),
                ),
                o.assign(U(o, u.y)),
                s.assign(tn(s, u.z)),
                c.assign(U(c, u.w)));
            }
          return K(L(a, i, B(-1)), o, s, c);
        })()),
        n
      );
    }
    setup(e) {
      let t = e.getNodeProperties(this);
      return (this.deps.forEach((e, n) => (t[`dep${n}`] = e)), B(0));
    }
    updateBefore(e) {
      let t = e.renderer;
      Ii = Pn.resetRendererState(t, Ii);
      let n = t.getDrawingBufferSize(Fi),
        r = Math.ceil(n.x / Ni),
        i = Math.ceil(n.y / Ni);
      (this.fullSize.value.copy(n), this.tileSize.value.set(r, i));
      for (let e of [this.rtS, this.rt1, this.rt2]) e.setSize(r, i);
      let a = (e, n) => {
        (t.setRenderTarget(n), (Pi.material = e), Pi.render(t));
      };
      (a(this.summaryMat, this.rtS),
        a(this.dilate[0], this.rt1),
        Math.fround(this.u.reachMax.value) > 4 && a(this.dilate[1], this.rt2),
        Pn.restoreRendererState(t, Ii));
    }
    dispose() {
      for (let e of [this.rtS, this.rt1, this.rt2]) e.dispose();
      for (let e of [this.summaryMat, ...this.dilate]) e.dispose();
      super.dispose();
    }
  };
function Hi(e, t, n, r, i) {
  let a = new Vi(r.id, r.info, r.depth, [e, t, n], i),
    o = a.levels.map((e) => z(e)),
    s = (e) =>
      e.x
        .notEqual(-1)
        .and(e.w.sub(e.z).lessThanEqual(U(B(yi), B(vi).mul(e.z)).mul(0.999)));
  return {
    alpha: R(() => {
      let r = Rn(Ln).sub(1),
        c = Rn(hn.xy),
        l = c.div(En(Ni)).toVar(),
        u = (e) => Bn(Rn(e.floor()), Rn(0, 0), r),
        d = (e) => wi(n.load(e).r, i.depthCoeffs),
        f = B(0).toVar(),
        p = B(0).toVar();
      return (
        H(i.reachMax.lessThanEqual(4), () => {
          p.assign(L(s(o[0].load(l)), B(1), B(0)));
        }),
        H(i.reachMax.greaterThan(4).and(i.reachMax.lessThanEqual(8)), () => {
          p.assign(L(s(o[1].load(l)), B(1), B(0)));
        }),
        H(p.lessThan(0.5), () => {
          p.assign(L(Mi(e.load(c)), B(1), B(0)));
        }),
        H(p.lessThan(0.5), () => {
          let n = d(c).toVar(),
            r = W(vn.x, vn.y.oneMinus()).mul(2).sub(1),
            a = jn(r.mul(i.tanHalf), 1),
            p = n.mul(mn(a)).min(i.lineFar).toVar(),
            m = Bn(B(ai).div(p.max(0.001)), 0, 1),
            h = U(i.width.mul(m), i.floorPx).toVar(),
            g = U(h.mul(bi), 1).add(1).toVar(),
            _ = U(h.mul(bi), 1).add(i.wobble.mul(m)).add(1).toVar(),
            v = K(-1, 1, 0, 0).toVar();
          (H(_.lessThanEqual(4), () => {
            v.assign(o[0].load(l));
          }),
            H(
              _.greaterThan(4)
                .and(_.lessThanEqual(8))
                .and(i.reachMax.greaterThan(4)),
              () => {
                v.assign(o[1].load(l));
              },
            ),
            H(s(v).not(), () => {
              let n = B(0).toVar(),
                o = B(0).toVar();
              H(v.y.greaterThan(0.5), () => {
                let e = t.load(c).toVar();
                (n.assign(L(Oi(e), B(1), B(0))),
                  o.assign(L(ki(e), B(1), B(0))));
                let r = fn(Ei.map(([e, t]) => W(e, t)));
                Fn(16, ({ i: e }) => {
                  let i = L(e.lessThan(8), B(0.5), B(1)),
                    a = t
                      .load(u(hn.xy.add(r.element(e.mod(8)).mul(g.mul(i)))))
                      .toVar();
                  (n.assign(U(n, L(Oi(a), B(1), B(0)))),
                    o.assign(U(o, L(ki(a), B(1), B(0)))));
                });
              });
              let s = L(o.greaterThan(0.5), B(pi), B(1)).toVar(),
                l = W(0).toVar(),
                _ = B(1).toVar();
              H(n.lessThan(0.5), () => {
                let e = jn(r.mul(i.tanHalf), -1).mul(tn(p, 5e3).div(mn(a))),
                  t = i.camWorld.mul(K(e, 1)).xyz.mul(fi);
                (_.assign(
                  B(1).add(Ti(t.mul(0.6).add(41.7)).sub(0.5).mul(2).mul(di)),
                ),
                  l.assign(
                    W(Ti(t), Ti(t.add(17.3)))
                      .sub(0.5)
                      .mul(2)
                      .mul(i.wobble)
                      .mul(m),
                  ));
              });
              let y = hn.xy.add(l),
                b = u(y).toVar(),
                x = e.load(b).toVar(),
                S = t.load(b).toVar(),
                C = d(b).toVar(),
                w = ji(x).toVar(),
                T = Mi(x).toVar(),
                E = Ai(S).and(x.a.greaterThan(0.5)).and(w.not()).toVar(),
                D = h.mul(_).mul(s).toVar(),
                O = D.max(1).toVar(),
                ee = V(i.camWorld.mul(K(on(a.mul(jn(1, 1, -1))), 0)).y),
                k = B(Qt)
                  .mul(
                    B(xe)
                      .div(U(ee, xe / 15))
                      .max(1),
                  )
                  .toVar(),
                A = fn(Ei.map(([e, t]) => W(e, t))),
                j = (n) => {
                  let r = Tn(!1).toVar();
                  return (
                    Fn(
                      { start: En(0), end: En(8), type: `int`, condition: `<` },
                      ({ i }) => {
                        let a = u(y.add(A.element(i).mul(n))).toVar(),
                          o = e.load(a).toVar(),
                          s = ji(o).toVar(),
                          c = Mi(o).toVar(),
                          l = en(o.rgb, x.rgb)
                            .greaterThan(0)
                            .and(c.not())
                            .toVar(),
                          f = B(0).toVar();
                        H(l.and(w.or(s)).or(E), () => {
                          f.assign(d(a));
                        });
                        let p = l
                          .and(
                            w
                              .or(s)
                              .and(V(f.sub(C)).lessThan(tn(f, C).mul(k)))
                              .not(),
                          )
                          .toVar();
                        (H(E.and(p.not()), () => {
                          let e = S.x.mul(S.x),
                            n = U(
                              B(mi).mul(In(B(hi), B(1), e)),
                              B(vi).mul(tn(f, C)),
                            );
                          p.assign(
                            Ai(t.load(a))
                              .and(o.a.greaterThan(0.5))
                              .and(s.not())
                              .and(c.not())
                              .and(V(f.sub(C)).greaterThan(n)),
                          );
                        }),
                          H(p, () => {
                            (r.assign(!0), Cn());
                          }));
                      },
                    ),
                    r
                  );
                };
              H(T.not(), () => {
                H(j(O), () => {
                  let e = O.sub(O.mul(0.75)).add(0.5).saturate().toVar();
                  H(O.greaterThan(1), () => {
                    let t = O.mul(0.5).max(1).toVar();
                    H(j(t), () => {
                      e.assign(
                        U(
                          e,
                          O.sub(t.sub(O.mul(0.25)).max(0))
                            .add(0.5)
                            .saturate(),
                        ),
                      );
                    });
                  });
                  let t = D.div(O).saturate(),
                    n = B(1).sub(p.sub(ci).div(li.sub(ci)).saturate());
                  f.assign(e.mul(t).mul(n));
                });
              });
            }));
        }),
        f.add(dn(a))
      );
    })(),
    tiles: a,
  };
}
var Ui = pe ? 4 : 8,
  Wi = 0.22;
function Gi(e) {
  let t = In(B(2), B(4.5), Ie),
    n = U(e.rgb.sub(1), 0),
    r = tn(e.rgb, 1).add(
      B(1)
        .sub(bn(n.div(t).negate()))
        .mul(t),
    );
  return K(r, e.a);
}
function Ki(e, t) {
  return R(() => {
    let n = K(e).toVar(),
      r = B(1).sub(n.a.clamp(0, 1)),
      i = U(n.rgb.add(t.mul(r)), 0),
      a = wn(i);
    return K(a, 1);
  })();
}
function qi() {
  let e = i((e) => e.scene),
    n = i((e) => e.camera),
    r = i((e) => e.renderer),
    a = (0, q.useRef)(null),
    o = (0, q.useRef)(null),
    s = (0, q.useMemo)(() => {
      let t = $e(r),
        i = Ze(r),
        a = ue(),
        s = G(new y().setStyle(a, b)),
        { outputColorSpace: c } = r;
      qe.able = !0;
      let l = un(e, n),
        u = De();
      (u.setBlendMode(`idMask`, new Dn(6)),
        u.setBlendMode(`inkInfo`, new Dn(6)),
        l.setMRT(u));
      let d = l.getTextureNode(`output`),
        f = l.getTextureNode(`idMask`),
        p = l.getTextureNode(`depth`),
        m = l.getTextureNode(`inkInfo`);
      for (let e of [`idMask`, `inkInfo`]) {
        let t = l.getTexture(e);
        ((t.type = ee), (t.colorSpace = ``));
      }
      let h = xi(),
        g = Hi(
          f,
          m,
          p,
          {
            id: l.getTexture(`idMask`),
            info: l.getTexture(`inkInfo`),
            depth: l.getTexture(`depth`),
          },
          h,
        ),
        _ = jn(0),
        v = ye(d.rgb),
        S = v.w,
        C = v.xyz,
        w = g.alpha.mul(B(1).sub(S)),
        T = In(C, _, w),
        E = new Ar(d, Ui),
        D = dn(E),
        O = T,
        k = B(1).sub(S),
        A = D.rgb.mul(t ? k.mul(In(B(1), B(Wi), Ie)) : k),
        j = t
          ? O.add(A).sub(tn(tn(O, 1).mul(A), 1))
          : O.add(A).sub(tn(O.mul(A), 1)),
        M = K(j, U(d.a, D.a)),
        te = kn(t ? Gi(M) : M, 0, c),
        N = Ye(te, t),
        ne = gt(),
        re = Xt(
          N,
          p,
          d.a,
          ne,
          h,
          jn(Ae),
          t,
          { info: m, lines: w },
          z(Xe().texture),
          S,
        ),
        ie = zn(re, null, null, { type: t ? x : ee, depthBuffer: !1 });
      ((ie.renderTarget.texture.name = `Smaa.input`), Zr(ie));
      let ae = new ti(ie, ke()),
        oe = dn(ae),
        se = i ? Ki(oe, s) : oe;
      return (
        (o.current = a),
        {
          outputNode: se,
          framebuffersReleased: false,
          releaseFramebuffers() {
            this.framebuffersReleased = true;
            // These passes overwrite every pixel on the next visible frame.
            for (const target of [
              l.renderTarget, ie.renderTarget, ae._renderTargetEdges, ae._renderTargetWeights,
              ...E._downTargets, ...E._upTargets, g.tiles.rtS, g.tiles.rt1, g.tiles.rt2,
            ]) target.dispose();
          },
          dispose: () => {
            (l.dispose(),
              E.dispose(),
              ie.renderTarget?.dispose(),
              ae.dispose(),
              g.tiles.dispose());
          },
          ink: h,
          menuFx: ne,
          scenePass: l,
          paper: s,
        }
      );
    }, [e, n, r]);
  (0, q.useEffect)(() => {
    let e = new M(r);
    let idleTimer;
    const onVisibilityChange = () => {
      clearTimeout(idleTimer);
      if (document.hidden) idleTimer = setTimeout(() => {
        if (document.hidden) s.releaseFramebuffers();
      }, 2000);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    const releaseDevice = (event) => {
      if (!event.persisted) r.backend.device?.destroy();
    };
    window.addEventListener('pagehide', releaseDevice);
    return (
      (e.outputNode = s.outputNode),
      (e.outputColorTransform = !1),
      (a.current = e),
      () => {
        clearTimeout(idleTimer);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', releaseDevice);
        (e.dispose(), s.dispose(), (a.current = null));
      }
    );
  }, [r, e, s]);
  const presentationSent = (0, q.useRef)(false);
  let c = () => Rt({ renderer: r, scenePass: s.scenePass, scene: e });
  return (
    t(({ size: t, viewport: i }, l) => {
      Mt.tick(Math.min(unscaleDelta(l), 0.1));
      let u = a.current;
      if (!u) return;
      if (s.framebuffersReleased) {
        if (document.hidden) return;
        s.framebuffersReleased = false;
      }
      Br(r);
      let { ink: d, menuFx: f } = s,
        p = ue();
      (p !== o.current && ((o.current = p), s.paper.value.setStyle(p, b)),
        qt(f, Te(), Math.min(l, 0.05)),
        (Ie.value = f.dash.value),
        ft({
          reveal: f.reveal.value,
          dash: f.dash.value,
          lag: yt,
          lagNear: 8,
          lagFar: 400,
        }));
      let m = F.k > 0;
      if (
        ((f.talk.value = F.k),
        (f.talkOnly.value = +!!F.only),
        (f.talkGlow.value = F.glow),
        (f.talkRipple.value = F.ripple),
        F.ripple < 1 && f.talkPrev.value.setStyle(F.paperPrev, b),
        f.talkInk.value.copy(Ne.ink),
        f.talkAt.value.copy(F.at),
        f.shade.value.copy(qe.at),
        (f.shadeReach.value = qe.reach),
        f.shadeNormal.value.copy(qe.normal),
        f.reveal.value < 1 || f.dash.value > 0 || m)
      ) {
        (ot(f, m ? F.paper : ue()),
          (f.dashOnly.value = +!!pt.dashOnly),
          (f.dashIn.value = pt.dashIn),
          be.centre && f.globe.value.set(...be.centre, be.radius));
        let e = n.projectionMatrix.elements;
        f.shift.value.set(e[8], e[9]);
      }
      let h = t.height * i.dpr;
      (n.updateMatrixWorld(),
        Ci(d, n, h, F.only ? F.at : null),
        Mt.update(n),
        Fe(r, t.width, t.height));
      let g = Bt(e);
      if (g && pt.dashOnly) {
        let { scenePass: t } = s;
        (Vt(() => {
          let i = r.getRenderTarget(),
            a = r.getMRT();
          (r.setRenderTarget(t.renderTarget), r.setMRT(t.getMRT()));
          try {
            r.render(e, n);
          } finally {
            (r.setRenderTarget(i), r.setMRT(a));
          }
        }),
          g(),
          drawIntroView(n, u, drawPocketView));
      } else (drawIntroView(n, u, drawPocketView), g?.());
      if (!presentationSent.current && t.width > 0 && t.height > 0) {
        const ready = Te() ? menuControlsReady : he.getState().stage === "ready";
        if (ready) {
          presentationSent.current = true;
          // The frame callback runs before the browser composites the WebGPU canvas.
          const submitted = r.backend?.device?.queue?.onSubmittedWorkDone();
          Promise.resolve(submitted).then(() => requestAnimationFrame(() =>
            window.dispatchEvent(new Event("skate-view-presented"))
          ), () => { presentationSent.current = false; });
        }
      }
      c();
    }, it),
    null
  );
}
var Ji = c(),
  Yi = 1300,
  Xi = -Math.PI / 4,
  Zi = (e) => 1 - (1 - e) ** 4,
  Qi = [`#F55706`, null, `#4F6BE0`],
  $i = [`#C288F7`, `#2B0037`],
  ea = 0.08,
  ta = 0.9,
  na = 0.25,
  ra = 0.07,
  ia = 4,
  aa = 0.05,
  oa = 13,
  sa = 0.57,
  ca = 2,
  la = 3.7,
  ua = 4,
  da = 48,
  fa = 80,
  pa = 0.05,
  ma = 3,
  ha = (e) => e - Math.floor(e),
  ga = (e) => ((e % 256) + 256) % 256,
  _a = (e, t, n) => ha(Math.sin(ga(e) + 57 * ga(t) + 113 * ga(n)) * 43758.5453);
function va(e, t, n, r, i) {
  let a = Math.floor(n),
    o = Math.floor(r),
    s = Math.floor(i);
  (e[t] !== a || e[t + 1] !== o || e[t + 2] !== s) &&
    ((e[t] = a),
    (e[t + 1] = o),
    (e[t + 2] = s),
    (e[t + 3] = _a(a, o, s)),
    (e[t + 4] = _a(a + 1, o, s)),
    (e[t + 5] = _a(a, o + 1, s)),
    (e[t + 6] = _a(a + 1, o + 1, s)),
    (e[t + 7] = _a(a, o, s + 1)),
    (e[t + 8] = _a(a + 1, o, s + 1)),
    (e[t + 9] = _a(a, o + 1, s + 1)),
    (e[t + 10] = _a(a + 1, o + 1, s + 1)));
  let c = n - a,
    l = r - o,
    u = i - s,
    d = c * c * (3 - 2 * c),
    f = l * l * (3 - 2 * l),
    p = u * u * (3 - 2 * u),
    m = e[t + 3] + (e[t + 4] - e[t + 3]) * d,
    h = m + (e[t + 5] + (e[t + 6] - e[t + 5]) * d - m) * f,
    g = e[t + 7] + (e[t + 8] - e[t + 7]) * d;
  return h + (g + (e[t + 9] + (e[t + 10] - e[t + 9]) * d - g) * f - h) * p;
}
function ya(e, t, n) {
  let r = Math.log2(e) + 0.5,
    i = Math.floor(r),
    a = r - i,
    o = [],
    s = [],
    c = [],
    l = 0,
    u = 1;
  for (let e = 0; e <= t; e++) {
    let r = i + e;
    o.push(2 ** r);
    let d = 1;
    (e === 0 ? (d = 1 - a) : e === t && (d = a),
      s.push(u * d),
      c.push(r),
      (l += s[e]),
      (u *= n));
  }
  let d = Math.max(l, 1e-4);
  return {
    slots: t + 1,
    at(e, n, r, i, a) {
      let l = 0;
      for (let u = 0; u <= t; u++) {
        let t = c[u],
          d = o[u];
        l +=
          (va(e, (n + u) * 11, r * d + 1.7 * t, i * d + 9.2 * t, 3.1 * t + a) -
            0.5) *
          s[u];
      }
      return (l / d) * 2;
    },
  };
}
var ba = ya(ia, 2, 0.5),
  xa = ya(oa, 3, sa),
  Sa = (e) => Math.max(-1, Math.min(1, e * 2)),
  Ca = (e) => 1 - (1 - e) ** 2,
  wa = (e) => Math.min(1, Math.max(0, e)),
  Ta = (e, t) => `${e.toFixed(1)} ${t.toFixed(1)}`,
  Ea = (e) => {
    let t = ``;
    for (let n = 0; n < e.length; n += 2)
      t += (n ? `L` : `M`) + Ta(e[n], e[n + 1]);
    return t;
  },
  Da = (e, t, n) => {
    let r = e.length / 2,
      i = 2 * ((t + r - 1) % r),
      a = 2 * ((t + 1) % r),
      o = e[a] - e[i],
      s = e[a + 1] - e[i + 1],
      c = Math.hypot(o, s) || 1;
    return Ta(e[2 * t] - (s / c) * n, e[2 * t + 1] + (o / c) * n);
  },
  Oa = (e, t) => {
    let n = ``;
    for (let r = 0; r < e.length / 2; r++) n += (r ? `L` : `M`) + Da(e, r, t);
    return n;
  },
  ka = (e, t, n) => {
    let r = n.toFixed(1),
      i = (2 * n).toFixed(1);
    return `M${Ta(e - n, t)}a${r} ${r} 0 1 0 ${i} 0a${r} ${r} 0 1 0 -${i} 0Z`;
  };
function Aa(e, t) {
  let n = lt.r > 0,
    r = n ? lt.x : e / 2,
    i = n ? lt.y : t / 2,
    a = 0.12000000000000001 * t,
    o = Math.max(0, (n ? lt.r : 0.3 * t) - a / 2),
    s = Math.hypot(Math.max(r, e - r), Math.max(i, t - i)),
    c = o + (s + a - o) / Ca(0.9),
    l = Array.from({ length: fa }, (e, t) => ({
      a: _a(t, 3, 7) * Math.PI * 2,
      d: o + _a(t, 5, 11) * (s + a - o),
      s: ma + _a(t, 13, 17) * 8,
    })),
    u = (n, r) => n > -8 && r > -8 && n < e + 8 && r < t + 8,
    d = Qi.length + 1,
    f = n ? lt.r : 0,
    p = 1 - ea * (d - 1),
    m = Math.ceil((2 * Math.PI * s) / ua),
    h = Math.max(1, Math.round(da / ua)),
    g = Float64Array.from({ length: m }, (e, t) =>
      Math.cos((t / m) * 2 * Math.PI),
    ),
    _ = Float64Array.from({ length: m }, (e, t) =>
      Math.sin((t / m) * 2 * Math.PI),
    ),
    v = Array.from({ length: d }, () => new Float64Array(m)),
    y = ba.slots + xa.slots,
    b = new Float64Array(d * y * 11).fill(NaN),
    x = new Float64Array(m),
    S = 1 / 0,
    C = `M-64 -64H${e + 64}V${t + 64}H-64Z`;
  return (e) => {
    let n = Array.from({ length: d }, (t, n) => Ca(wa((e - n * ea) / p))),
      a = n.map((e) => o + e * (c - o)),
      s = n.map((e) => ta * e),
      w = n.map((e, t) => (1 - e) * ca + la * t),
      T = e < S;
    S = e;
    let E = new Float64Array(d * m);
    for (let e = 0; e < m; e++) {
      let n = (e / m) * 2 * Math.PI,
        o = 1 / 0,
        c = T ? 0 : x[e];
      for (let l = 0; l < d; l++) {
        let u = n - s[l] + c,
          p = (r + Math.cos(u) * a[l]) / t,
          h = (i + Math.sin(u) * a[l]) / t,
          g = l * y,
          _ = Sa(ba.at(b, g, p, h, w[l])) * ra * t,
          S = Sa(xa.at(b, g + ba.slots, p, h, w[l] + 11.3)) * aa * t,
          C = Math.max(f, a[l] + _ + S),
          D = ((Math.round((u / (2 * Math.PI)) * m) % m) + m) % m;
        (T || (C = Math.max(C, v[l][D])),
          l === 0 && (x[e] = (na * _) / Math.max(C, 40)),
          (v[l][D] = C),
          l === d - 1 && (C = Math.min(C, o)),
          (o = Math.min(o, C)),
          (E[l * m + e] = C));
      }
    }
    let D = n.map(() => []);
    for (let e = 0; e < d; e++) {
      let t = (t) => {
        let n = (t + m) % m,
          a = E[e * m + n];
        return u(r + g[n] * a, i + _[n] * a);
      };
      for (let n = 0; n < m; n++)
        if (n % h === 0 || t(n - 1) || t(n) || t(n + 1)) {
          let t = E[e * m + n];
          D[e].push(r + g[n] * t, i + _[n] * t);
        }
    }
    let O = D.map(Ea),
      ee = Oa(D[d - 1], 1.5),
      k = ``;
    for (let e of l) {
      let n = (e.a + s[0]) / (2 * Math.PI),
        a = e.d - E[Math.round((n - Math.floor(n)) * m) % m],
        o = 1 - a / (pa * t);
      if (o <= 0) continue;
      let c = e.s * Math.min(1, o) ** 0.7;
      if (a <= 1.3 * c || c < 0.8) continue;
      let l = r + Math.cos(e.a + s[0]) * e.d,
        d = i + Math.sin(e.a + s[0]) * e.d;
      u(l, d) && (k += ka(l, d, c));
    }
    return {
      bands: Qi.map((e, t) => `path(evenodd, "${O[t]}Z${ee}Z${t ? `` : k}")`),
      page: `path("${O[d - 1]}Z")`,
      rest: `path(evenodd, "${C}${O[d - 1]}Z")`,
      bandD: Qi.map((e, t) => `${O[t]}Z${ee}Z${t ? `` : k}`),
    };
  };
}
var ja = `http://www.w3.org/2000/svg`,
  Ma = null;
function Na(e) {
  Ma?.();
  let t = document.querySelector(`.mm-root`);
  if (!t) {
    ne(e);
    return;
  }
  let n = document.documentElement,
    r = window.innerWidth,
    i = window.innerHeight,
    a = Aa(r, i),
    o = document.createElement(`div`);
  o.className = `mm-reveal`;
  let s = document.createElement(`div`);
  ((s.className = `mm-reveal-old`), (s.style.background = ue()));
  let c = t.cloneNode(!0);
  (c.classList.add(`mm-reveal-copy`),
    c.setAttribute(`aria-hidden`, `true`),
    (c.inert = !0));
  let l = t.querySelectorAll(`canvas`);
  c.querySelectorAll(`canvas`).forEach((e, t) => {
    try {
      l[t]?.width && l[t]?.height && e.getContext(`2d`)?.drawImage(l[t], 0, 0);
    } catch {}
  });
  let u = new Map();
  if (
    (c.querySelectorAll(`svg [id]`).forEach((e) => {
      if (!e.id) return;
      let t = `${e.id}-still`;
      (u.set(e.id, t), (e.id = t));
    }),
    u.size)
  ) {
    let e = `http://www.w3.org/1999/xlink`,
      t = [`fill`, `stroke`, `clip-path`, `mask`, `filter`],
      n = (e) =>
        e.replace(/url\((["']?)#([^"')]+)\1\)/g, (e, t, n) => {
          let r = u.get(n);
          return r ? `url(${t}#${r}${t})` : e;
        });
    c.querySelectorAll(`*`).forEach((r) => {
      let i = r.getAttribute(`href`);
      if (i?.startsWith(`#`)) {
        let e = u.get(i.slice(1));
        e && r.setAttribute(`href`, `#${e}`);
      }
      let a = r.getAttributeNS(e, `href`);
      if (a?.startsWith(`#`)) {
        let t = u.get(a.slice(1));
        t && r.setAttributeNS(e, `xlink:href`, `#${t}`);
      } else {
        let e = r.getAttribute(`xlink:href`);
        if (e?.startsWith(`#`)) {
          let t = u.get(e.slice(1));
          t && r.setAttribute(`xlink:href`, `#${t}`);
        }
      }
      for (let e of t) {
        let t = r.getAttribute(e);
        if (t?.includes(`url(`)) {
          let i = n(t);
          i !== t && r.setAttribute(e, i);
        }
      }
      if (`style` in r) {
        let e = r.style;
        if (e.filter.includes(`url(`)) {
          let t = n(e.filter);
          t !== e.filter && (e.filter = t);
        }
      }
    });
  }
  s.append(c);
  let d = document.createElementNS(ja, `svg`);
  (d.setAttribute(`class`, `mm-reveal-bands`),
    d.setAttribute(`viewBox`, `0 0 ${r} ${i}`),
    d.setAttribute(`preserveAspectRatio`, `none`));
  let f = Math.max(16, 0.03 * i),
    p = f / 2;
  d.innerHTML = `<defs><pattern id="mm-reveal-checks" patternUnits="userSpaceOnUse" x="${(r - f) / 2}" y="${(i - f) / 2}" width="${f}" height="${f}"><rect width="${f}" height="${f}" fill="${$i[1]}"/><rect x="${p}" width="${p}" height="${p}" fill="${$i[0]}"/><rect y="${p}" width="${p}" height="${p}" fill="${$i[0]}"/></pattern></defs>`;
  let m = Qi.map((e) => {
    let t = document.createElementNS(ja, `path`);
    return (
      t.setAttribute(`fill-rule`, `evenodd`),
      t.setAttribute(`fill`, e ?? `url(#mm-reveal-checks)`),
      d.append(t),
      t
    );
  });
  o.append(s, d);
  let h = (e) => {
    let t = a(e);
    ((s.style.clipPath = t.rest),
      t.bandD.forEach((e, t) => m[t].setAttribute(`d`, e)));
  };
  (h(0), (t.parentElement ?? document.body).append(o));
  let g = t.querySelectorAll(`.db-cols`),
    _ = c.querySelectorAll(`.db-cols`);
  g.forEach((e, t) => {
    _[t] &&
      (e.scrollTop || e.scrollLeft) &&
      _[t].scrollTo(e.scrollLeft, e.scrollTop);
  });
  for (let e of c.getAnimations({ subtree: !0 }))
    try {
      e.finish();
    } catch {
      e.pause();
    }
  ((n.dataset.themeReveal = ``), (0, Ji.flushSync)(() => ne(e)));
  let v = 0,
    y = () => {
      (cancelAnimationFrame(v),
        o.remove(),
        Ma === y && ((Ma = null), delete n.dataset.themeReveal));
    };
  Ma = y;
  let b = performance.now(),
    x = 0,
    S = (e) => {
      let t = Math.min(1, Math.max(0, (e - b) / Yi)),
        n = Xi * Zi(t);
      if (((dt.delta += n - x), (x = n), t >= 1)) return y();
      (h(t), (v = requestAnimationFrame(S)));
    };
  v = requestAnimationFrame(S);
}
var X = (e) => Number(e.toFixed(2)),
  Pa = 12.2,
  Fa = 1.85 / Pa,
  Ia = 8.4 / Pa,
  La = 0.96 / Pa,
  Ra = 0.325;
function za(e, t, n) {
  let r = Math.max(0, e - t),
    i = Math.max(n, r / 2, 1),
    a = r / 2 / i,
    o = i * (1 - Math.cos(a));
  return {
    h: t,
    w: e,
    rc: i,
    phi: a,
    sag: o,
    cx: e / 2,
    cy: t + o - t / 2 - i,
  };
}
function Ba(e, t) {
  let n = Math.max(0.01, t - e.h),
    r = Math.min(e.phi, n / 2 / e.rc);
  return { ...e, w: Math.min(e.w, t), phi: r };
}
function Va(e, t) {
  let n = e.h + e.sag - e.h / 2;
  if (Math.abs(t) < 1e-4 || e.phi < 1e-4) {
    let t = 1e6;
    return { h: e.h, w: e.w, rc: t, phi: 0, sag: 0, cx: e.cx, cy: n - t };
  }
  let r = e.phi * t,
    i = Math.max(0, e.w - e.h),
    a = i > 0 ? i / (2 * r) : e.rc / t,
    o = a * (1 - Math.cos(r));
  return { h: e.h, w: e.w, rc: a, phi: r, sag: o, cx: e.cx, cy: n - a };
}
var Ha = (e, t, n, r = 0) =>
  `${X(e.cx + n * t * Math.sin(e.phi))} ${X(e.cy + t * Math.cos(e.phi) + r)}`;
function Ua(e, t, n) {
  if (n <= 0.05) return Wa(e, t);
  if (e.phi <= 1e-4) {
    let r = e.cy + e.rc,
      i = Math.max(0, e.w / 2 - e.h / 2),
      a = e.cx - i,
      o = e.cx + i;
    return [
      `M${X(a)} ${X(r - t)}`,
      `L${X(o)} ${X(r - t)}`,
      `A${X(t)} ${X(t)} 0 0 1 ${X(o + t)} ${X(r)}`,
      `L${X(o + t)} ${X(r + n)}`,
      `A${X(t)} ${X(t)} 0 0 1 ${X(o)} ${X(r + t + n)}`,
      `L${X(a)} ${X(r + t + n)}`,
      `A${X(t)} ${X(t)} 0 0 1 ${X(a - t)} ${X(r + n)}`,
      `L${X(a - t)} ${X(r)}`,
      `A${X(t)} ${X(t)} 0 0 1 ${X(a)} ${X(r - t)}Z`,
    ].join(``);
  }
  let r = e.rc - t,
    i = e.rc + t,
    a = e.cx - e.rc * Math.sin(e.phi),
    o = e.cy + e.rc * Math.cos(e.phi),
    s = e.cx + e.rc * Math.sin(e.phi),
    c = o;
  return [
    `M${Ha(e, r, -1)}`,
    `A${X(r)} ${X(r)} 0 0 0 ${Ha(e, r, 1)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${X(s + t)} ${X(c)}`,
    `L${X(s + t)} ${X(c + n)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${Ha(e, i, 1, n)}`,
    `A${X(i)} ${X(i)} 0 0 1 ${Ha(e, i, -1, n)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${X(a - t)} ${X(o + n)}`,
    `L${X(a - t)} ${X(o)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${Ha(e, r, -1)}Z`,
  ].join(``);
}
function Wa(e, t) {
  if (e.phi <= 1e-4) {
    let n = e.cy + e.rc,
      r = Math.max(0, e.w / 2 - e.h / 2),
      i = e.cx - r,
      a = e.cx + r,
      o = n - t,
      s = n + t;
    return `M${X(i)} ${X(o)}L${X(a)} ${X(o)}A${X(t)} ${X(t)} 0 0 1 ${X(a)} ${X(s)}L${X(i)} ${X(s)}A${X(t)} ${X(t)} 0 0 1 ${X(i)} ${X(o)}Z`;
  }
  let n = e.rc - t,
    r = e.rc + t;
  return [
    `M${Ha(e, n, -1)}`,
    `A${X(n)} ${X(n)} 0 0 0 ${Ha(e, n, 1)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${Ha(e, r, 1)}`,
    `A${X(r)} ${X(r)} 0 0 1 ${Ha(e, r, -1)}`,
    `A${X(t)} ${X(t)} 0 0 1 ${Ha(e, n, -1)}Z`,
  ].join(``);
}
function Ga(e, t) {
  if (e.phi <= 1e-4) {
    let n = e.cy + e.rc + t,
      r = Math.max(e.w, 1),
      i = e.cx - 1.5 * r,
      a = e.cx + 1.5 * r;
    return { d: `M${X(i)} ${X(n)}L${X(a)} ${X(n)}`, length: 3 * r, scale: 1 };
  }
  let n = e.rc + t,
    r = Math.min(Math.PI * 0.48, Math.max(e.phi + 0.45, 0.6)),
    i = n * Math.sin(r),
    a = n * Math.cos(r);
  return {
    d: `M${X(e.cx - i)} ${X(e.cy + a)}A${X(n)} ${X(n)} 0 0 0 ${X(e.cx + i)} ${X(e.cy + a)}`,
    length: 2 * n * r,
    scale: n / e.rc,
  };
}
function Ka(e, t, n) {
  if (e.phi <= 1e-4) return { tx: 0, ty: 0, rot: 0 };
  let r = e.rc + e.h / 2 - n,
    i = (t - e.cx) / r;
  return { tx: e.cx + r * Math.sin(i) - t, ty: r * (Math.cos(i) - 1), rot: -i };
}
function qa(e) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  let t = e;
  for (let n = 0; n < 5; n++) {
    let n = 1 - t,
      r = 3 * n * n * t * 0.4 + 3 * n * t * t * 0.2 + t * t * t,
      i = 3 * n * n * 0.4 + 6 * n * t * -0.2 + 3 * t * t * 0.8;
    if (Math.abs(i) < 1e-6) break;
    t = Math.min(1, Math.max(0, t - (r - e) / i));
  }
  return 3 * (1 - t) * t * t + t * t * t;
}
var Ja = null;
function Ya(e, t, n, r) {
  return (
    !Ja &&
      typeof document < `u` &&
      (Ja = document.createElement(`canvas`).getContext(`2d`)),
    Ja
      ? ((Ja.font = `${t} ${e}px ${n}`),
        Ja.measureText(`LOADING\xA0100%`).width + r * 11)
      : e * 12 * 0.62
  );
}
var Z = new WeakMap(),
  Xa = new WeakMap(),
  Za = `url(#mm-play-wave-clip)`,
  Qa = 16;
function $a(e) {
  let t = e.querySelector(`:scope > .mm-play-shadow`),
    n = t?.querySelector(`.mm-play-shadow-path`),
    r = t?.querySelector(`pattern`),
    i = r?.querySelector(`rect`),
    a = r?.querySelector(`path`),
    o = t?.querySelector(`.mm-play-checks`),
    s = t?.querySelector(`.mm-play-extrude-rim`) ?? null,
    c = e.querySelector(`.mm-play-solid`),
    l = e.querySelector(`.mm-play-outline-svg`),
    u = l?.querySelector(`.mm-play-inv-wrap`) ?? null,
    d = l?.querySelector(`.mm-play-wave-path`) ?? null,
    f = c?.querySelector(`.mm-play-pill-bg`),
    p = c?.querySelector(`.mm-play-extrude-solid`) ?? null,
    m = l?.querySelector(`.mm-play-pill-outline`),
    h = l?.querySelector(`.mm-play-extrude-inv`) ?? null,
    g = c?.querySelector(`#mm-play-text-arc`);
  return !t || !r || !i || !a || !n || !o || !c || !l || !f || !m || !g
    ? null
    : {
        shadowSvg: t,
        shadowPath: n,
        shadowPat: r,
        shadowPatBg: i,
        shadowPatFg: a,
        shadowChecks: o,
        solidSvg: c,
        outlineSvg: l,
        invWrap: u,
        wavePath: d,
        bgPath: f,
        outlinePath: m,
        extrudeSolid: p,
        extrudeInv: h,
        extrudeRim: s,
        textArc: g,
        arrows: [...e.querySelectorAll(`.mm-play-arrow`)],
        wordPaths: [...e.querySelectorAll(`.mm-play-words textPath`)],
      };
}
function eo(e) {
  return (
    e.shadowSvg.isConnected &&
    e.shadowPath.isConnected &&
    e.solidSvg.isConnected &&
    e.outlineSvg.isConnected &&
    e.bgPath.isConnected &&
    e.outlinePath.isConnected &&
    e.textArc.isConnected &&
    (!e.invWrap || e.invWrap.isConnected) &&
    (!e.wavePath || e.wavePath.isConnected) &&
    e.arrows.length > 0 &&
    e.arrows.every((e) => e.isConnected)
  );
}
function to(e) {
  if (!e) return !1;
  let t = Z.get(e);
  return !(!t || eo(t.refs));
}
function no(e, t, n, r, i = !1, a = !0) {
  let o = i || Math.abs(e.drawnW - n) >= 0.08,
    s = i || Math.abs(e.drawnK - r) >= 0.003;
  if (!o && !s) return;
  ((e.drawnW = n), (e.drawnK = r));
  let c = Math.abs(r - 1) < 0.001 ? t : Va(t, r),
    l = Math.abs(n - c.w) < 0.05 ? c : Ba(c, n),
    u = Math.max(2.2, t.h * 0.044),
    d = Math.max(4.5, t.h * 0.115),
    f = Wa(l, t.h / 2),
    p = Wa(l, t.h / 2 - 0.75),
    m = Wa(l, t.h / 2 - u / 2),
    h = Ua(l, t.h / 2, d);
  if (
    ((a || o) &&
      (e.refs.shadowPath.setAttribute(`d`, p),
      e.refs.shadowPath.setAttribute(`transform`, `translate(0 ${X(d)})`),
      e.refs.extrudeRim?.setAttribute(`d`, p),
      e.refs.extrudeRim?.setAttribute(`transform`, `translate(0 ${X(d)})`)),
    e.refs.bgPath.setAttribute(`d`, f),
    e.refs.extrudeSolid?.setAttribute(`d`, h),
    e.refs.extrudeInv?.setAttribute(`d`, h),
    e.refs.outlinePath.setAttribute(`d`, m),
    e.refs.outlinePath.setAttribute(`stroke-width`, `${X(u)}`),
    s)
  ) {
    let n = Ga(c, Ra * e.fs);
    e.refs.textArc.setAttribute(`d`, n.d);
    let r = `${(50 + ((((e.padLTotal - e.padR) / 2) * n.scale) / n.length) * 100).toFixed(3)}%`;
    for (let t of e.refs.wordPaths) t.setAttribute(`startOffset`, r);
    let i = t.h * Fa,
      a = t.h * Ia,
      o = i + a / 2,
      s = Ka(c, o, t.h / 2),
      l = o + s.tx,
      u = t.h + t.sag - t.h / 2 + s.ty,
      d = (s.rot * 180) / Math.PI,
      f = `translate(${X(l)} ${X(u)}) rotate(${X(d)}) scale(${(a / 100).toFixed(4)})`;
    for (let t of e.refs.arrows) t.setAttribute(`transform`, f);
  }
}
function ro(e, t, n) {
  let { invWrap: r, wavePath: i } = e.refs;
  if (!r || !i) return;
  if (t <= 0.001) {
    ((r.style.visibility = ``),
      r.hasAttribute(`clip-path`) && r.removeAttribute(`clip-path`));
    return;
  }
  if (t >= 0.999) {
    ((r.style.visibility = `hidden`),
      r.hasAttribute(`clip-path`) && r.removeAttribute(`clip-path`));
    return;
  }
  ((r.style.visibility = ``),
    r.getAttribute(`clip-path`) !== Za && r.setAttribute(`clip-path`, Za));
  let a = e.full,
    o = Math.max(4.5, a.h * 0.115),
    s = a.w + 14,
    c = a.h + a.sag + o + 14,
    l = Math.sin(t * Math.PI) * Math.max(6, a.h * 0.17),
    u = c - t * (c - -14),
    d = n / 1e3,
    f = `M${X(-14)} ${X(-14)}L${X(s)} ${X(-14)}`;
  for (let e = Qa; e >= 0; e--) {
    let t = e / Qa,
      n = -14 + (s - -14) * t,
      r =
        l *
        (0.64 * Math.sin(t * Math.PI * 2.3 - d * 6.4) +
          0.36 * Math.sin(t * Math.PI * 4.4 + d * 9.8));
    f += `L${X(n)} ${X(u + r)}`;
  }
  ((f += `Z`), i.setAttribute(`d`, f));
}
function io(e) {
  if (e.raf) return;
  let t = (n) => {
    if (((e.raf = 0), !eo(e.refs))) {
      ((e.widthJob = null), (e.bendJob = null), (e.waveJob = null));
      return;
    }
    let r = !1,
      i = !1;
    if (e.widthJob) {
      let t = e.widthJob,
        a = n - t.t0 - t.delay;
      if (a > 0) {
        let n = Math.min(1, a / t.dur);
        ((e.curW = t.fromW + (t.toW - t.fromW) * qa(n)),
          (r = !0),
          (i = !0),
          n >= 1 && ((e.curW = t.toW), (e.widthJob = null)));
      }
    }
    if (e.bendJob) {
      let t = e.bendJob,
        a = n - t.t0;
      if (a > 0) {
        let n = Math.min(1, a / t.dur),
          o = 1 - n * n * n;
        if (t.kind === `intro`) {
          let t = Math.PI * 2.25 * n,
            r = 1 - Math.exp(-3.1 * n) * (Math.cos(t) - 0.5 * Math.sin(t));
          ((e.curK = Math.max(0, 1 + (r - 1) * o)), (i = !0));
        } else if (t.kind === `hover`) {
          let r = 0.46 * Math.exp(-2.8 * n) * Math.sin(Math.PI * 2.5 * n),
            i = t.fromK + (1 - t.fromK) * (1 - (1 - n) ** 3);
          e.curK = Math.max(0.35, i + r * o);
        } else if (t.kind === `press`) {
          let r = -0.68 * Math.exp(-3.4 * n) * Math.sin(Math.PI * 2.1 * n),
            i = t.fromK + (1 - t.fromK) * (1 - (1 - n) ** 3);
          e.curK = Math.max(0.15, i + r * o);
        } else {
          let r =
            t.toK > t.fromK
              ? 1 + 2.1 * (n - 1) ** 3 + 1.1 * (n - 1) ** 2
              : qa(n);
          e.curK = t.fromK + (t.toK - t.fromK) * r;
        }
        ((r = !0), n >= 1 && ((e.curK = t.toK), (e.bendJob = null)));
      }
    }
    if ((r && no(e, e.full, e.curW, e.curK, !1, i), e.waveJob)) {
      let t = e.waveJob,
        r = Math.min(1, Math.max(0, (n - t.t0) / t.dur)),
        i = t.to > t.from ? 1 - (1 - r) ** 4 : 1 - (1 - r) ** 3;
      ((e.wave = t.from + (t.to - t.from) * i),
        ro(e, e.wave, n),
        r >= 1 && ((e.wave = t.to), ro(e, e.wave, n), (e.waveJob = null)));
    }
    (e.widthJob || e.bendJob || e.waveJob) &&
      (e.raf = requestAnimationFrame(t));
  };
  e.raf = requestAnimationFrame(t);
}
function ao(e) {
  if (!e) return;
  let t = Z.get(e),
    n = e.querySelector(`:scope > .mm-play-ripples`);
  if (!t || !n) return;
  let r = t.full,
    i = r.h + r.sag;
  n.setAttribute(`viewBox`, `0 0 ${X(r.w)} ${X(i)}`);
  let a = [0.07, 0.12, 0.17],
    o = Math.max(0, r.rc - r.h / 2 - 1);
  n.querySelectorAll(`path`).forEach((e, t) => {
    let n = Math.min(r.h * (a[t] ?? 0.25), o);
    e.setAttribute(`d`, Wa(r, r.h / 2 + n));
  });
}
function oo(e, t) {
  let n = e.querySelector(`:scope > .mm-play-sizer`),
    r = e.parentElement;
  if (!n || !r) return;
  let i = getComputedStyle(n),
    a = parseFloat(i.width) || 0,
    o = parseFloat(i.height) || 0;
  if (!a || !o) return;
  let s = parseFloat(i.paddingLeft) || 0,
    c = parseFloat(i.paddingRight) || 0,
    l = parseFloat(i.fontSize) || 15,
    u = parseFloat(i.letterSpacing) || 0,
    d = getComputedStyle(r),
    f = parseFloat(d.paddingBottom) || 0,
    p = r.getBoundingClientRect().bottom - f,
    m = parseFloat(d.getPropertyValue(`--mm-play-arc-k`)),
    h = m > 0 ? za(a, o, a * m) : za(a, o, p - o / 2 - t),
    g = `${X(h.rc)} ${X(a)} ${X(o)} ${X(l)} ${X(s)} ${X(c)}`,
    _ = Z.get(e),
    v = !_;
  if (_ && !eo(_.refs)) {
    let t = $a(e);
    if (!t) return;
    ((_.refs = t), (_.baseKey = ``), (_.drawnW = NaN), (_.drawnK = NaN));
  }
  let y = !_ || _.baseKey !== g;
  if (!_) {
    let t = $a(e);
    if (!t) return;
    ((_ = {
      baseKey: ``,
      full: h,
      refs: t,
      fs: l,
      padLTotal: s,
      padR: c,
      loadW: a,
      curW: a,
      drawnW: NaN,
      curK: 1,
      drawnK: NaN,
      wave: 0,
      waveTarget: 0,
      loading: !1,
      raf: 0,
      widthJob: null,
      bendJob: null,
      waveJob: null,
    }),
      Z.set(e, _));
  }
  if (y) {
    ((_.baseKey = g),
      (_.full = h),
      (_.fs = l),
      (_.padLTotal = s),
      (_.padR = c));
    let t = o + h.sag,
      n = `0 0 ${X(a)} ${X(t)}`,
      r = o * La,
      d = 2 * r,
      f = Math.max(4.5, o * 0.115),
      p = e.style;
    (p.setProperty(`--mm-arc-sag`, `${X(h.sag)}px`),
      p.setProperty(`--mm-arc-cx`, `${X(h.cx)}px`),
      p.setProperty(`--mm-arc-cy`, `${X(h.cy)}px`),
      p.setProperty(`--mm-arc-out`, `${X(h.rc + o / 2 + f + 4)}px`),
      p.setProperty(`--mm-arc-in`, `0px`),
      p.setProperty(`--mm-check-step`, `${X(d)}px`));
    let { refs: m } = _;
    (m.shadowSvg.setAttribute(`viewBox`, n),
      m.solidSvg.setAttribute(`viewBox`, n),
      m.outlineSvg.setAttribute(`viewBox`, n));
    let y = t - Math.floor(t / d) * d;
    (m.shadowPat.setAttribute(`width`, `${X(d)}`),
      m.shadowPat.setAttribute(`height`, `${X(d)}`),
      m.shadowPat.setAttribute(`y`, `${X(y)}`),
      m.shadowPatBg.setAttribute(`width`, `${X(d)}`),
      m.shadowPatBg.setAttribute(`height`, `${X(d)}`),
      m.shadowPatFg.setAttribute(
        `d`,
        `M0 0h${X(r)}v${X(r)}H0zM${X(r)} ${X(r)}h${X(r)}v${X(r)}H${X(r)}z`,
      ),
      m.shadowChecks.setAttribute(`x`, `${X(-d)}`),
      m.shadowChecks.setAttribute(`y`, `0`),
      m.shadowChecks.setAttribute(`width`, `${X(a + 2 * d)}`),
      m.shadowChecks.setAttribute(`height`, `${X(t + f + d)}`));
    let b = Ya(l, i.fontWeight, i.fontFamily, u);
    ((_.loadW = Math.min(a, Math.max(o, b + 2 * c))),
      v || (!_.loading && !_.widthJob)
        ? (_.curW = a)
        : _.loading && !_.widthJob && (_.curW = _.loadW),
      _.widthJob && _.loading && (_.widthJob.toW = _.loadW),
      (e.dataset.bent = ``));
    let x = Xa.get(e);
    x === void 0
      ? (no(_, h, _.curW, _.curK, !0), ro(_, _.wave, performance.now()), ao(e))
      : (Xa.delete(e),
        no(_, h, _.curW, 0, !0),
        ro(_, _.wave, performance.now()),
        ao(e),
        co(e, Math.max(0, x - performance.now())));
  }
}
function so(e) {
  if (!e || !Z.has(e)) return !1;
  let t = Z.get(e);
  return t?.bendJob !== null && t?.bendJob !== void 0;
}
function co(e, t = 0, n = !1) {
  if (!e) return;
  let r = Z.get(e);
  r
    ? (Xa.delete(e),
      n
        ? ((r.bendJob = null), (r.curK = 1), no(r, r.full, r.curW, 1, !1, !0))
        : ((r.curK = 0),
          no(r, r.full, r.curW, 0, !1, !0),
          (r.bendJob = {
            kind: `intro`,
            fromK: 0,
            toK: 1,
            t0: performance.now() + Math.max(0, t) + 110,
            dur: 760,
          }),
          io(r)))
    : n || Xa.set(e, performance.now() + Math.max(0, t));
}
function lo(e) {
  if (!e) return;
  let t = Z.get(e);
  t &&
    (Xa.delete(e),
    (t.bendJob = {
      kind: `hover`,
      fromK: t.curK,
      toK: 1,
      t0: performance.now(),
      dur: 540,
    }),
    io(t));
}
function uo(e) {
  if (!e) return;
  let t = Z.get(e);
  t &&
    (Xa.delete(e),
    (t.bendJob = {
      kind: `press`,
      fromK: t.curK,
      toK: 1,
      t0: performance.now(),
      dur: 460,
    }),
    io(t));
}
function fo(e, t, n = !1) {
  if (!e) return;
  let r = Z.get(e);
  if (!r) return;
  let i = +!!t;
  ((r.waveTarget = i),
    n || Math.abs(r.wave - i) < 0.005
      ? ((r.waveJob = null), (r.wave = i), ro(r, i, performance.now()))
      : ((r.waveJob = {
          from: r.wave,
          to: i,
          t0: performance.now(),
          dur: t ? 460 : 340,
        }),
        io(r)));
}
function po(e, t, n = !1) {
  if (!e) return;
  Xa.delete(e);
  let r = Z.get(e);
  if (!r) return;
  let i = t ? 1.15 : 1;
  n || Math.abs(i - r.curK) < 0.005
    ? ((r.bendJob = null), (r.curK = i), no(r, r.full, r.curW, i, !1, !1))
    : ((r.bendJob = {
        kind: `morph`,
        fromK: r.curK,
        toK: i,
        t0: performance.now(),
        dur: t ? 360 : 300,
      }),
      io(r));
}
function mo(e, t, n = !1) {
  let r = Z.get(e);
  if (!r) return;
  r.loading = t;
  let i = t ? r.loadW : r.full.w;
  n || Math.abs(i - r.curW) < 0.1
    ? ((r.widthJob = null), (r.curW = i), no(r, r.full, i, r.curK, !1, !0))
    : ((r.widthJob = {
        fromW: r.curW,
        toW: i,
        t0: performance.now(),
        delay: t ? 40 : 0,
        dur: t ? 400 : 340,
      }),
      io(r));
}
function ho(e) {
  if (!e) return;
  Xa.delete(e);
  let t = Z.get(e);
  t &&
    ((t.raf &&= (cancelAnimationFrame(t.raf), 0)),
    (t.widthJob = null),
    (t.bendJob = null),
    (t.waveJob = null),
    Z.delete(e));
}
var go = new URL(`/assets/ui/pilouterie/pilouterie-logotype-noir.svg`, import.meta.url).href,
  _o = ({ children: e }) =>
    (0, J.jsx)(`svg`, {
      className: `mm-stat-icon`,
      viewBox: `0 0 24 24`,
      fill: `currentColor`,
      "aria-hidden": !0,
      children: e,
    }),
  vo = { stroke: `var(--ground)` },
  yo = (0, q.memo)(function () {
    return (0, J.jsxs)(_o, {
      children: [
        (0, J.jsx)(`path`, {
          d: `M5 6.4h14a2.2 2.2 0 0 1 2.2 2l1.1 12.9a2.5 2.5 0 0 1-2.5 2.7H4.2a2.5 2.5 0 0 1-2.5-2.7L2.8 8.4A2.2 2.2 0 0 1 5 6.4z`,
        }),
        (0, J.jsx)(`path`, {
          d: `M8 10.6V6a4 4 0 0 1 8 0v4.6`,
          fill: `none`,
          strokeWidth: `2.6`,
          strokeLinecap: `round`,
          style: vo,
        }),
        (0, J.jsx)(`path`, {
          d: `M8 6.4V6a4 4 0 0 1 8 0v.4`,
          fill: `none`,
          stroke: `currentColor`,
          strokeWidth: `2.6`,
        }),
      ],
    });
  }),
  bo = (0, q.memo)(function () {
    return (0, J.jsxs)(_o, {
      children: [
        (0, J.jsx)(`circle`, { cx: `12`, cy: `5.6`, r: `5.6` }),
        (0, J.jsx)(`path`, {
          d: `M1.6 21.4a7.6 7.6 0 0 1 7.6-7.6h5.6a7.6 7.6 0 0 1 7.6 7.6 2.6 2.6 0 0 1-2.6 2.6H4.2a2.6 2.6 0 0 1-2.6-2.6z`,
        }),
      ],
    });
  }),
  xo = (0, q.memo)(function () {
    return (0, J.jsxs)(_o, {
      children: [
        (0, J.jsx)(`circle`, { cx: `12`, cy: `12`, r: `11.4` }),
        (0, J.jsx)(`path`, {
          d: `M12 5.6V12l4.2 2.8`,
          fill: `none`,
          strokeWidth: `2.6`,
          strokeLinecap: `round`,
          strokeLinejoin: `round`,
          style: vo,
        }),
      ],
    });
  }),
  So = (0, q.memo)(function () {
    return (0, J.jsxs)(_o, {
      children: [
        (0, J.jsx)(`path`, {
          d: `M2.4 10.2L21.2 2.2a.8.8 0 0 1 1.06 1.02l-7.4 18.9a.8.8 0 0 1-1.46.06L10.2 14 2.3 11.66a.8.8 0 0 1 .1-1.46z`,
          stroke: `currentColor`,
          strokeWidth: `1.6`,
          strokeLinejoin: `round`,
        }),
        (0, J.jsx)(`path`, {
          d: `M10.2 14l6.6-6.6`,
          fill: `none`,
          strokeWidth: `2.2`,
          strokeLinecap: `round`,
          style: vo,
        }),
      ],
    });
  }),
  Co = (0, q.memo)(function () {
    return (0, J.jsx)(_o, {
      children: (0, J.jsx)(`path`, {
        fillRule: `evenodd`,
        d: `M2.6 0h8.2a2.6 2.6 0 0 1 1.84.76l10.6 10.6a2.6 2.6 0 0 1 0 3.68l-8.2 8.2a2.6 2.6 0 0 1-3.68 0L.76 12.64A2.6 2.6 0 0 1 0 10.8V2.6A2.6 2.6 0 0 1 2.6 0zM6.4 4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z`,
      }),
    });
  }),
  wo = (0, q.memo)(function () {
    return (0, J.jsx)(_o, {
      children: (0, J.jsx)(`path`, {
        d: `M12 1.2l3.2 6.5 7.2 1-5.2 5.1 1.2 7.1L12 17.5l-6.4 3.4 1.2-7.1L1.6 8.7l7.2-1z`,
        stroke: `currentColor`,
        strokeWidth: `2`,
        strokeLinejoin: `round`,
      }),
    });
  }),
  To = 36,
  Eo = (e) => Number(e.toFixed(4)),
  Do = 0.84,
  Oo = 0.12;
function ko(e, t) {
  let n = Math.max(1, ...e),
    r = Math.min(n, ...e),
    i = Math.min(n, Math.max((n - r) * t, n * Oo));
  return (e) => Math.max(0, Math.min(1, 1 - (n - e) / i));
}
function Ao(e, t) {
  let n = ko(e, 1.45);
  return (e) => Math.max(t, n(e) * Do);
}
var jo = [
    0.42, 0.58, 0.48, 0.68, 0.54, 0.76, 0.62, 0.84, 0.66, 0.56, 0.72, 0.5,
  ],
  Mo = [
    0.76, 0.75, 0.73, 0.7, 0.67, 0.63, 0.58, 0.54, 0.5, 0.46, 0.43, 0.41, 0.39,
    0.38, 0.37, 0.38, 0.4, 0.42, 0.44, 0.46, 0.49, 0.52, 0.55, 0.58, 0.6, 0.62,
    0.64, 0.66, 0.68, 0.71, 0.74, 0.77, 0.78, 0.77, 0.75, 0.73,
  ],
  No = 2e3;
function Po({ series: e, value: t }) {
  let n = (0, q.useRef)({
      bars: [],
      nextId: 1,
      lastAt: -1e9,
      seeded: !1,
    }).current,
    r = performance.now();
  if (
    (!n.seeded &&
      e.length > 0 &&
      ((n.seeded = !0),
      (n.bars = e.slice(-36).map((e) => ({ id: n.nextId++, v: e }))),
      (n.lastAt = r)),
    t != null && t > 0)
  )
    n.bars.length === 0
      ? ((n.seeded = !0), (n.bars = [{ id: n.nextId++, v: t }]), (n.lastAt = r))
      : r - n.lastAt >= No &&
        ((n.bars = [...n.bars.slice(-35), { id: n.nextId++, v: t }]),
        (n.lastAt = r));
  else if (e.length > n.bars.length && n.bars.length < To) {
    let t = e.slice(n.bars.length, To);
    n.bars = [...n.bars, ...t.map((e) => ({ id: n.nextId++, v: e }))].slice(
      -36,
    );
  }
  let i = n.bars;
  if (!i.length)
    return (0, J.jsx)(`div`, {
      className: `db-fragments-bars is-skel`,
      "aria-hidden": !0,
      children: Mo.map((e, t) =>
        (0, J.jsx)(
          `span`,
          {
            className: `db-fragments-slot`,
            style: { "--bi": t },
            children: (0, J.jsx)(`i`, {
              className: `db-fragments-bar`,
              style: { "--h": e },
            }),
          },
          t,
        ),
      ),
    });
  let a = Ao(
      i.map((e) => e.v),
      0.22,
    ),
    o = Math.max(0, To - i.length);
  return (0, J.jsxs)(J.Fragment, {
    children: [
      (0, J.jsx)(`i`, {
        className: `db-avg`,
        style: { "--y": 0.16000000000000003 },
      }),
      (0, J.jsxs)(`div`, {
        className: `db-fragments-bars`,
        "aria-hidden": !0,
        children: [
          o > 0
            ? Array.from({ length: o }, (e, t) =>
                (0, J.jsx)(
                  `span`,
                  { className: `db-fragments-slot is-empty` },
                  `pad-${t}`,
                ),
              )
            : null,
          i.map((e, t) => {
            let n = t === i.length - 1,
              r = a(e.v);
            return (0, J.jsxs)(
              `span`,
              {
                className: `db-fragments-slot${n ? ` is-now` : ``}`,
                style: { "--bi": t },
                children: [
                  (0, J.jsx)(`i`, {
                    className: `db-fragments-bar`,
                    style: { "--h": Eo(r) },
                  }),
                  n
                    ? (0, J.jsx)(`b`, {
                        className: `db-fragments-dot`,
                        style: { "--h": Eo(r) },
                      })
                    : null,
                ],
              },
              e.id,
            );
          }),
        ],
      }),
    ],
  });
}
var Fo = 4,
  Io = 48,
  Lo = Math.PI * 2,
  Ro = 32,
  zo = 1050,
  Bo = 280,
  Vo = 320;
function Ho({ series: e, on: t = !0 }) {
  let n = e.slice(-12),
    r = (0, q.useRef)(null),
    i = n.length > 0,
    a = (0, q.useRef)({
      targets: Array(12).fill(0),
      prevRows: Array(12).fill(0),
      prevKey: ``,
      rippleAt: -1e9,
      newColsFrom: Io,
      kick: null,
    });
  if (i) {
    let e = 12 - n.length,
      t = ko(n, 2),
      r = Array.from({ length: 12 }, (r, i) => (i < e ? 0 : t(n[i - e]))),
      i = n.join(`,`),
      o = a.current;
    if (i !== o.prevKey) {
      let t = o.prevKey === ``;
      ((o.prevKey = i),
        (o.targets = r),
        (o.rippleAt = performance.now()),
        (o.newColsFrom = t ? e * Fo : 44),
        o.kick?.());
    }
  }
  return (
    (0, q.useEffect)(() => {
      if (!i || !t) return;
      let e = r.current;
      if (!e) return;
      let n = e.getContext(`2d`);
      if (!n) return;
      let o = 0,
        s = 0,
        c = 1,
        l = 0,
        u = 1,
        d = document.documentElement.dataset.theme === `dark`,
        f = !0,
        p = 0,
        m = () => {
          let t = e.getBoundingClientRect();
          c = Math.min(window.devicePixelRatio || 1, 2);
          let n = Math.max(0, Math.round(t.width * c)),
            r = Math.max(0, Math.round(t.height * c));
          (n !== o || r !== s) &&
            ((o = n),
            (s = r),
            (e.width = o),
            (e.height = s),
            (l = o > 0 ? o / Io : 0),
            (u = l > 0 ? Math.min(Ro, Math.max(1, Math.floor(s / l))) : 1));
        },
        h = (e) => {
          if (((p = 0), !f || document.hidden || o <= 0 || s <= 0 || l <= 0))
            return;
          let t = a.current,
            r = e - t.rippleAt,
            i = r >= 0 && r < zo;
          (n.clearRect(0, 0, o, s), (n.fillStyle = d ? `#ff6d24` : `#f55706`));
          let c = l * 0.285;
          if (i) {
            n.beginPath();
            for (let e = 0; e < Io; e++) {
              let i = (e / Fo) | 0,
                a = t.targets[i],
                o = Math.min(u, Math.floor((a * s) / l));
              if (o <= 0) continue;
              let d = (e + 0.5) * l,
                f = e >= t.newColsFrom;
              for (let i = 0; i < o; i++) {
                let a = s - (i + 0.5) * l,
                  o = 1;
                if (f) {
                  let n = (r - ((e - t.newColsFrom) * 18 + i * 24)) / Bo;
                  if (n <= 0) continue;
                  n < 1 &&
                    (o =
                      1 -
                      (1 - n) ** 3 +
                      Math.sin(n * Math.PI) * 0.24 * (1 - n * 0.5));
                } else {
                  let t = (r - ((47 - e) * 13 + i * 11)) / Vo;
                  t > 0 &&
                    t < 1 &&
                    (o = 1 + 0.34 * Math.sin(t * Math.PI) * (1 - 0.35 * t));
                }
                let u = Math.min(l * 0.46, c * o);
                u <= 0.3 || (n.moveTo(d + u, a), n.arc(d, a, u, 0, Lo));
              }
            }
            (n.fill(), (p = requestAnimationFrame(h)));
          } else {
            n.beginPath();
            for (let e = 0; e < Io; e++) {
              let r = t.targets[(e / Fo) | 0],
                i = Math.min(u, Math.floor((r * s) / l));
              if (i <= 0) continue;
              let a = (e + 0.5) * l;
              for (let e = 0; e < i; e++) {
                let t = s - (e + 0.5) * l;
                (n.moveTo(a + c, t), n.arc(a, t, c, 0, Lo));
              }
            }
            n.fill();
          }
        },
        g = () => {
          !p && f && !document.hidden && (p = requestAnimationFrame(h));
        };
      ((a.current.kick = g), m());
      let _ = new ResizeObserver(() => {
        (m(), g());
      });
      _.observe(e);
      let v = new MutationObserver(() => {
        let e = document.documentElement.dataset.theme === `dark`;
        e !== d && ((d = e), g());
      });
      v.observe(document.documentElement, {
        attributes: !0,
        attributeFilter: [`data-theme`],
      });
      let y = new IntersectionObserver(
        (e) => {
          ((f = e.some((e) => e.isIntersecting)),
            f ? g() : (p &&= (cancelAnimationFrame(p), 0)));
        },
        { threshold: 0 },
      );
      y.observe(e);
      let b = () => {
        document.hidden ? (p &&= (cancelAnimationFrame(p), 0)) : g();
      };
      return (
        document.addEventListener(`visibilitychange`, b),
        g(),
        () => {
          ((a.current.kick = null),
            p && cancelAnimationFrame(p),
            _.disconnect(),
            v.disconnect(),
            y.disconnect(),
            document.removeEventListener(`visibilitychange`, b),
            (e.width = 0),
            (e.height = 0));
        }
      );
    }, [i, t]),
    i
      ? (0, J.jsx)(`canvas`, {
          ref: r,
          className: `db-reports-canvas`,
          "aria-hidden": !0,
        })
      : (0, J.jsx)(J.Fragment, {
          children: jo.map((e, t) =>
            (0, J.jsx)(
              `i`,
              { className: `is-skel`, style: { "--h": e, "--n": t } },
              `skel-${e}`,
            ),
          ),
        })
  );
}
var Wo = `#F4E9C2`,
  Go = `#4F6BE0`,
  Ko = `#C288F7`,
  qo = `#2B0037`,
  Jo = `#CAE5D7`,
  Yo = `#003E2D`,
  Xo = `#DCCBF5`,
  Zo = `#F55706`,
  Qo = `#FB6B58`,
  $o = `#F7F7F5`,
  es = `#0A0A0A`,
  ts = Math.PI * 2,
  ns = 70,
  rs = `"InterfaceSans", system-ui, sans-serif`,
  is = `"${We}", "InterfaceSans", ui-monospace, monospace`,
  as = 0.36,
  os = 0.03,
  Q = 1,
  ss = 0.727,
  cs = 0.698,
  ls = 0.88,
  us = $t,
  ds = null,
  fs = () => (ds ??= document.createElement(`canvas`).getContext(`2d`)),
  ps = (e) => `700 ${((e * Q) / ss).toFixed(2)}px ${rs}`,
  ms = (e) => (e * Q) / cs,
  hs = (e) => `500 ${ms(e).toFixed(2)}px ${is}`,
  gs = !1,
  _s =
    typeof document > `u` || !document.fonts
      ? Promise.resolve()
      : Promise.all([
          document.fonts.load(`700 100px "InterfaceSans"`).catch(() => []),
          Se(),
        ]).then(() => {
          let e = fs();
          ((e.font = `700 100px ${rs}`),
            (ss = e.measureText(`H`).actualBoundingBoxAscent / 100 || 0.727),
            (e.font = `500 100px ${is}`),
            (cs = e.measureText(`8`).actualBoundingBoxAscent / 100 || 0.698),
            (gs = !0));
        }),
  vs = new Map();
function ys(e) {
  let t = vs.get(e);
  if (!t) {
    let n = fs();
    n.font = e;
    let r = new Map(),
      i = 0;
    for (let e of `0123456789`)
      (r.set(e, n.measureText(e).width), (i = Math.max(i, r.get(e))));
    (vs.size > 64 && vs.clear(), vs.set(e, (t = { D: i, adv: r })));
  }
  return t;
}
var bs = (e) => e >= `0` && e <= `9`;
function xs(e, t, n = 0) {
  let { D: r, adv: i } = ys(t),
    a = fs();
  a.font = t;
  let o = [],
    s = [0],
    c = 0;
  for (let t = 0; t < e.length; t++) {
    let l = e[t],
      u = i.get(l);
    u ?? i.set(l, (u = a.measureText(l).width));
    let d = Math.max(
      1,
      l === `,` || l === `.` ? u * 0.58 : (bs(l) ? r : u) + n,
    );
    (o.push(c + (d - u) / 2), (c += d), s.push(c));
  }
  return { w: c, off: o, edge: s };
}
var Ss = (e) => e.replace(/\d/g, `0`),
  $ = (e) => ({ w: Math.round(e * Q), key: `_${e}` });
function Cs(e, t) {
  let n = [],
    r = 0;
  for (let t of e) {
    for (let [e, i] of t.pieces ?? []) n.push([r + e, i]);
    r += t.w;
  }
  return {
    w: r,
    id: t,
    key: e.map((e) => e.key).join(`,`),
    draw: (t, n) => {
      for (let r of e) (r.draw?.(t, n), (n += r.w));
    },
    pieces: n,
  };
}
var ws = 0;
function Ts(e, t, n, r = ns + t / 2 + ws) {
  let i = ps(t),
    a = fs();
  return (
    (a.font = i),
    {
      w: Math.ceil(a.measureText(e).width),
      key: `t${e}${t}${n}${r}`,
      draw: (t, a) => {
        ((t.font = i), (t.fillStyle = n), t.fillText(e, a, r * Q));
      },
    }
  );
}
function Es(e, t, n = 24) {
  let r = n * 1.55,
    i = ns - (n + r) / 2 + n,
    a = Ts(e[0], n, t, i),
    o = Ts(e[1], n, t, i + r);
  return {
    w: Math.max(a.w, o.w),
    key: `l${a.key}${o.key}`,
    draw: (e, t) => {
      (a.draw(e, t), o.draw(e, t));
    },
  };
}
function Ds(e, t, n, r, i = 11, a = 129) {
  let o = Cs(e),
    s = Math.round(n * Q),
    c = o.w + 2 * s;
  return {
    w: c,
    key: `b${t}${n}${r}${i}${a}[${o.key}]`,
    draw: (e, n) => {
      ((e.fillStyle = t),
        e.beginPath(),
        e.roundRect(n, i * Q, c, (a - i) * Q, r * Q),
        e.fill(),
        o.draw(e, n + s));
    },
    pieces: o.pieces.map(([e, t]) => [e + s, t]),
  };
}
const signalOutline = new Path2D(signalPath);
const museumWordmark = new Image();
museumWordmark.src = go;
const tintedWordmarks = new Map();
function paintWordmark(context, color) {
  if (!museumWordmark.naturalWidth) {
    context.font = "bold 61px system-ui";
    context.fillText("Pilouterie", 4, 73);
    return;
  }
  if (!tintedWordmarks.has(color)) {
    const stencil = document.createElement("canvas");
    stencil.width = 764;
    stencil.height = 198;
    const brush = stencil.getContext("2d");
    brush.drawImage(museumWordmark, 0, 0, 764, 198);
    brush.globalCompositeOperation = "source-in";
    brush.fillStyle = color;
    brush.fillRect(0, 0, 764, 198);
    tintedWordmarks.set(color, stencil);
  }
  context.drawImage(tintedWordmarks.get(color), 0, 0, 382, 99);
}
function drawMuseumMark(height, color, outline, width, prefix) {
  const scale = height * Q / 99;
  return {
    w: Math.ceil(width * scale),
    key: prefix + height + color,
    draw(context, x) {
      context.save();
      context.translate(x, (70 - height / 2) * Q);
      context.scale(scale, scale);
      context.fillStyle = color;
      if (outline) context.fill(outline, "evenodd");
      else paintWordmark(context, color);
      context.restore();
    },
  };
}
const ks = (height, color) => drawMuseumMark(height, color, null, 382, "L");
const js = (height, color) => drawMuseumMark(height, color, signalOutline, 88, "B");
var Ms = (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
  Ns = (e, t) => e - Math.floor(e / t) * t,
  Ps = (e, t, n) => Math.floor(e / t) + Ms(Math.min(1, Ns(e, t) / n));
function Fs(e, t, n, r = 0, i = 0) {
  let a = (e) => (e / (140 * Q)) * 0.09,
    o = (e, t) => (e ? e - a(t) : 0),
    s = {
      w: Math.ceil(e),
      paint: (e, t, r) => n(e, t, o(r, t)),
      busy: (e, t) => !r || Ns(o(e, t), r) < i + 0.05,
    };
  return { w: s.w, key: `m${t}`, pieces: [[0, s]] };
}
var Is = (e, t) =>
    Fs(e * Q, `d${e}${t}`, (n, r, i) => {
      if (Ns(i, 1.1) >= 0.65) return;
      let a = (e * Q) / 2;
      ((n.fillStyle = t),
        n.beginPath(),
        n.arc(r + a, 70 * Q, a, 0, ts),
        n.fill());
    }),
  Ls = (e, t) =>
    Fs(
      e * Q,
      `s${e}${t}`,
      (n, r, i) => {
        let a = (e * Q) / 2,
          o = r + a,
          s = 70 * Q,
          c = (Ps(i, 2, 0.7) * Math.PI) / 4;
        ((n.fillStyle = t), n.beginPath());
        for (let e = 0; e < 16; e++) {
          let t = (e * Math.PI) / 8 + c,
            r = e % 2 ? 0.42 * a : a;
          n.lineTo(o + r * Math.sin(t), s - r * Math.cos(t));
        }
        (n.closePath(), n.fill());
      },
      2,
      0.7,
    ),
  Rs = ts / 20;
[-50, -20, 10, 40].map((e) => (e * Math.PI) / 180);
var zs = Math.PI / 6 / Rs;
(Math.round(zs * 60), P.h, P.amp, P.period * P.h, P.rowOff);
var Bs = () => performance.now() / 1e3,
  Vs = { frames: 0, ms: 0, max: 0 },
  Hs = 1.125,
  Us = [],
  Ws = 0;
function Gs(e) {
  Ws = 0;
  let t = performance.now(),
    n = e / 1e3;
  for (let e = 0; e < Us.length; e++) (Us[e].move(n), Us[e].frame(n));
  let r = performance.now() - t;
  (Vs.frames++,
    (Vs.ms += r),
    r > Vs.max && (Vs.max = r),
    Us.length && (Ws = requestAnimationFrame(Gs)));
}
var Ks = class {
    root;
    dir;
    canvas = document.createElement(`canvas`);
    base = document.createElement(`canvas`);
    g = this.canvas.getContext(`2d`);
    source = null;
    laid = [];
    startEdge = 0;
    end = 0;
    s = 0;
    c0 = 0;
    placed = [];
    figs = new Map();
    using = null;
    h = 0;
    view = 0;
    dpr = 1;
    ox = 0;
    oy = 0;
    x = NaN;
    hScale = 1;
    placedScale = 1;
    resizeTimer = 0;
    last = 0;
    shown = !1;
    active = !1;
    io;
    ro;
    kit;
    constructor(e, t = 1) {
      ((this.root = e),
        (this.dir = t),
        (this.canvas.style.transformOrigin = `0 0`),
        e.appendChild(this.canvas),
        (this.kit = { fig: (e, t, n, r, i) => this.figure(e, t, n, r, i) }),
        (this.io = new IntersectionObserver(([e]) => {
          ((this.shown = e.isIntersecting), this.run());
        })),
        this.io.observe(e),
        (this.ro = new ResizeObserver(() => this.resize())),
        this.ro.observe(e),
        document.addEventListener(`visibilitychange`, this.run),
        document.addEventListener(`transitionend`, this.resnap),
        _s.then(() => this.resize()));
    }
    setSource(e) {
      ((this.source = e),
        this.laid.length ? this.applyFigures() : this.start());
    }
    setActive(e) {
      ((this.active = e), e && !this.laid.length && this.start(), this.run());
    }
    destroy() {
      ((this.resizeTimer &&= (clearTimeout(this.resizeTimer), 0)),
        this.io.disconnect(),
        this.ro.disconnect(),
        document.removeEventListener(`visibilitychange`, this.run),
        document.removeEventListener(`transitionend`, this.resnap),
        this.setLive(!1),
        this.canvas.remove());
    }
    get running() {
      return this.shown && this.active && !document.hidden;
    }
    run = () => this.setLive(this.running);
    setLive(e) {
      let t = Us.indexOf(this);
      (e && t < 0 && Us.push(this),
        !e && t >= 0 && Us.splice(t, 1),
        e || (this.last = 0),
        Us.length && !Ws && (Ws = requestAnimationFrame(Gs)));
    }
    get left() {
      return this.dir === 1 ? this.s : -this.s - this.view;
    }
    get look() {
      return Math.max(this.h, Math.round(this.view / 3));
    }
    resize() {
      let e = devicePixelRatio || 1,
        t = Math.round(this.root.clientHeight * e),
        n = Math.ceil(this.root.clientWidth * e);
      if (!t || !n) return;
      if (!this.h || !this.laid.length || e !== this.dpr) {
        ((this.resizeTimer &&= (clearTimeout(this.resizeTimer), 0)),
          (this.hScale = 1),
          this.start());
        return;
      }
      if (t === this.h && n === this.view && this.hScale === 1) return;
      if (t === this.h && this.hScale === 1) {
        ((this.view = n), this.fill(), this.redraw());
        return;
      }
      let r = t / this.h;
      this.hScale = r;
      let i = Math.ceil(n / r);
      (i === this.view
        ? ((this.x = NaN), this.place())
        : ((this.view = i), this.fill(), this.redraw()),
        this.resizeTimer && clearTimeout(this.resizeTimer),
        (this.resizeTimer = window.setTimeout(() => {
          if (((this.resizeTimer = 0), !this.active || !this.source)) return;
          let e = devicePixelRatio || 1,
            t = Math.round(this.root.clientHeight * e),
            n = Math.ceil(this.root.clientWidth * e);
          t &&
            n &&
            ((this.hScale = 1),
            t === this.h && e === this.dpr
              ? ((this.view = n), this.fill(), this.redraw())
              : this.start());
        }, 160)));
    }
    start() {
      if (!gs || !this.source || !this.active) return;
      let e = devicePixelRatio || 1,
        t = Math.round(this.root.clientHeight * e),
        n = Math.ceil(this.root.clientWidth * e);
      t &&
        n &&
        ((this.h = t),
        (this.view = n),
        (this.dpr = e),
        (this.hScale = 1),
        (this.placedScale = NaN),
        (this.laid = []),
        this.figs.clear(),
        (this.s = 0),
        (this.startEdge = 0),
        (this.end = 0),
        this.fill(),
        this.redraw());
    }
    fill() {
      let e = !1;
      for (; this.source && this.end < this.s + this.view + this.look;) {
        ((Q = this.h / 140), (this.using = []));
        let t = this.source.next(this.kit),
          n = this.using;
        this.using = null;
        let r = Math.max(1, t.w);
        (this.laid.push({
          x: this.dir === 1 ? this.end : -this.end - r,
          it: t,
          figs: n,
        }),
          (this.end += r),
          (e = !0));
      }
      for (; this.source && this.startEdge > this.s - this.look;) {
        ((Q = this.h / 140), (this.using = []));
        let t = this.source.next(this.kit),
          n = this.using;
        this.using = null;
        let r = Math.max(1, t.w);
        ((this.startEdge -= r),
          this.laid.unshift({
            x: this.dir === 1 ? this.startEdge : -this.startEdge - r,
            it: t,
            figs: n,
          }),
          (e = !0));
      }
      return e;
    }
    releaseFigs(e) {
      for (let t of e) {
        let e = this.figs.get(t);
        e && --e.refs <= 0 && this.figs.delete(t);
      }
    }
    applyFigures() {
      if (!this.source?.figures) return;
      let e = !1;
      for (let [t, n] of this.source.figures()) {
        let r = this.figs.get(t);
        r && r.now !== n && (this.set(r, n), (e = !0));
      }
      e && !this.running && this.redraw();
    }
    move(e) {
      let t = this.last ? e - this.last : 0;
      if (((this.last = e), !this.h || !this.laid.length)) return;
      this.s += Hs * this.h * t;
      let n = Math.max(this.look * 2, this.view * 2);
      for (
        ;
        this.laid.length > 1 && this.startEdge + this.laid[0].it.w < this.s - n;
      ) {
        let e = this.laid.shift();
        ((this.startEdge += e.it.w), this.releaseFigs(e.figs));
      }
      for (
        ;
        this.laid.length > 1 &&
        this.end - this.laid[this.laid.length - 1].it.w >
          this.s + this.view + n;
      ) {
        let e = this.laid.pop();
        ((this.end -= e.it.w), this.releaseFigs(e.figs));
      }
      let r = this.fill(),
        i = Math.abs(this.left - (this.c0 + this.look)) > this.look * 0.85;
      ((r || i) && this.redraw(), this.place());
    }
    snap() {
      let e = this.root.getBoundingClientRect(),
        t = this.dpr,
        n = (e) => (Math.round(e * t) - e * t) / t;
      ((this.ox = n(e.left)), (this.oy = n(e.top)));
    }
    resnap = () => {
      if (!this.h) return;
      let { ox: e, oy: t } = this;
      (this.snap(),
        (e !== this.ox || t !== this.oy) && ((this.x = NaN), this.place()));
    };
    place() {
      let e = Math.round(this.left - this.c0);
      if (e === this.x && this.hScale === this.placedScale) return;
      ((this.x = e), (this.placedScale = this.hScale));
      let t = (-e * this.hScale) / this.dpr + this.ox;
      this.canvas.style.transform =
        this.hScale === 1
          ? `translate(${t}px, ${this.oy}px)`
          : `translate(${t}px, ${this.oy}px) scale(${this.hScale})`;
    }
    redraw() {
      if (!this.source || !this.h) return;
      Q = this.h / 140;
      let e = Math.floor(this.left - this.look),
        t = this.view + 2 * this.look + 1,
        n = this.h + 1;
      ((this.c0 = e), this.snap());
      let r = this.base;
      (r.width !== t || r.height !== n) &&
        ((r.width = t),
        (r.height = n),
        (this.canvas.width = t),
        (this.canvas.height = n),
        (this.canvas.style.width = `${t / this.dpr}px`),
        (this.canvas.style.height = `${n / this.dpr}px`));
      let i = r.getContext(`2d`);
      ((i.fillStyle = this.source.ground),
        i.fillRect(0, 0, t, n),
        (i.textBaseline = `alphabetic`),
        (this.placed = []));
      for (let { x: n, it: r } of this.laid) {
        let a = n - e;
        if (!(a >= t || a + r.w <= 0)) {
          r.draw?.(i, a);
          for (let [e, t] of r.pieces ?? [])
            this.placed.push({ x: a + e, w: t.w, p: t, was: !0 });
        }
      }
      let a = this.g;
      ((a.textBaseline = `alphabetic`), a.drawImage(r, 0, 0));
      let o = this.running ? Bs() : 0;
      for (let e of this.placed) e.p.paint(a, e.x, o);
      ((this.x = NaN), this.place());
    }
    restore = (e, t) => {
      t > e &&
        this.g.drawImage(this.base, e, 0, t - e, this.h, e, 0, t - e, this.h);
    };
    frame(e) {
      let t = this.g,
        n = this.h;
      Q = n / 140;
      for (let r = 0; r < this.placed.length; r++) {
        let i = this.placed[r],
          a = i.p.busy(e, i.x);
        (a || i.was) &&
          ((i.was = a),
          i.p.frame
            ? i.p.frame(t, i.x, e, this.restore)
            : (t.drawImage(this.base, i.x, 0, i.w, n, i.x, 0, i.w, n),
              i.p.paint(t, i.x, e)));
      }
    }
    set(e, t) {
      let n = (e) => Number(e.replace(/[^\d.]/g, ``));
      ((e.rolls = Ss(e.now) === Ss(t)),
        (e.dir = n(t) < n(e.now) ? -1 : 1),
        (e.prev = e.now),
        (e.prevOff = e.off),
        (e.now = t),
        ({ off: e.off, edge: e.edge } = xs(t, e.font, e.track)),
        (e.since = this.running ? Bs() : -1e9));
    }
    figure(e, t, n, r, i) {
      let a = n * ls,
        o = hs(a),
        s = ms(a) * us,
        c = this.figs.get(e);
      if (c) c.now !== t && this.set(c, t);
      else {
        let { off: n, edge: r } = xs(t, o, s);
        this.figs.set(
          e,
          (c = {
            now: t,
            prev: t,
            since: -1e9,
            off: n,
            prevOff: n,
            edge: r,
            rolls: !1,
            dir: 1,
            font: o,
            track: s,
            refs: 0,
          }),
        );
      }
      (c.refs++, this.using?.push(e));
      let l = c,
        u = Math.ceil(
          Math.max(i ? xs(i, o, s).w : 0, l.edge[l.edge.length - 1]),
        ),
        d = () => Math.max(0, u - l.edge[l.edge.length - 1]),
        f = (ns + a / 2 + ws) * Q,
        p = a * 1.4 * Q,
        m = f - a * 1.2 * Q,
        h = {
          w: u,
          busy: (e) =>
            e - l.since < as + Math.max(0, l.now.length - 1) * os + 0.05,
          paint: (e, t) => {
            let { now: i, off: a } = l;
            if (i === `—`) {
              let i = Math.max(u * 0.86, n * 1.45 * Q),
                a = n * 0.9 * Q,
                o = t + (u - i),
                s = f - a;
              (e.save(),
                (e.globalAlpha = 0.28),
                (e.fillStyle = r),
                e.beginPath(),
                e.roundRect(o, s, i, a, 12 * Q),
                e.fill(),
                e.restore());
              return;
            }
            let s = l.edge[l.edge.length - 1],
              c = s > u ? u / s : 1,
              d = Math.max(0, u - s * c);
            if ((e.save(), (e.font = o), (e.fillStyle = r), c < 1)) {
              (e.translate(t + d, 0), e.scale(c, 1));
              for (let t = 0; t < i.length; t++) e.fillText(i[t], a[t], f);
            } else
              for (let n = 0; n < i.length; n++)
                e.fillText(i[n], t + d + a[n], f);
            e.restore();
          },
          frame: (e, t, n, i) => {
            let { now: a, prev: s, off: c, prevOff: g, edge: _, dir: v } = l,
              y = _[_.length - 1];
            if (!l.rolls || y > u) {
              (i(Math.floor(t), Math.ceil(t + u)), h.paint(e, t, n));
              return;
            }
            let b = d();
            ((e.font = o), (e.fillStyle = r));
            let x = 0;
            for (let r = 0; r < a.length; r++) {
              if (s[r] === a[r]) continue;
              let o = n - l.since - x * os;
              x++;
              let u = Ms(Math.min(1, Math.max(0, o / as))),
                d = Math.round(t + b + _[r]),
                h = Math.round(t + b + _[r + 1]);
              (i(d, h),
                e.save(),
                e.beginPath(),
                e.rect(d, m, h - d, p),
                e.clip(),
                u < 1 && e.fillText(s[r], t + b + g[r], f - v * u * p),
                u > 0 && e.fillText(a[r], t + b + c[r], f + v * (1 - u) * p),
                e.restore());
            }
          },
        };
      return { w: u, key: `f${e}`, pieces: [[0, h]] };
    }
  },
  qs = `#FF3B30`,
  Js = [
    [`PILOUTERIE OUVRE SA RESERVE`, Ko],
    [`NUIT DE L’INFO · 20e EDITION`, Wo],
    [`TRANSMISSION FICTIVE DE 2046`, Jo],
  ],
  Ys = `#8A8A8A`,
  Xs = `#FFFFFF`,
  Zs = () =>
    Tt() === `replay`
      ? [Is(18, Ys), $(8), Ts(`ARCHIVE 2046`, 28, $o)]
      : [Is(18, qs), $(8), Ts(`DIRECT`, 28, $o)],
  Qs = (e) => Math.round(e).toLocaleString(`en-US`),
  $s = (e) => {
    let t = Math.abs(e);
    return t >= 1e9
      ? `${(e / 1e9).toFixed(1)}B`
      : t >= 1e6
        ? `${(e / 1e6).toFixed(1)}M`
        : t >= 1e3
          ? `${(e / 1e3).toFixed(1)}K`
          : Qs(e);
  },
  ec = class {
    ground = es;
    value = `—`;
    km = `—`;
    update(e, t) {
      ((this.value = e == null ? `—` : e >= 1e6 ? $s(e) : Qs(e)),
        (this.km = t == null ? `—` : $s(t)));
    }
    next(e) {
      return Cs([
        $(28),
        ks(66, $o),
        $(34),
        ...Js.flatMap(([e, t]) => [Ts(e, 40, t), $(32), Ls(36, $o), $(32)]),
      ]);
    }
    *figures() {}
  },
  tc = [
    [Wo, es],
    [Ko, qo],
    [Jo, Yo],
    [Xo, qo],
    [Qo, qo],
  ],
  nc = 4,
  rc = class {
    ground = es;
    list = new Dt(!1);
    items = [];
    since = -1;
    drawn = 0;
    update(e) {
      ((this.items = e),
        this.list.offer(e.map((e) => ({ id: e.name, rank: 0, value: e }))));
    }
    next() {
      if (this.since < 0 || !this.items.length)
        return (
          (this.since = 0),
          Cs([
            $(28),
            js(70, $o),
            $(14),
            Es([`OBJET`, `RECU`], $o),
            $(36),
            ...Zs(),
            $(40),
            ...(this.items.length
              ? []
              : [Ts(`EN ATTENTE DU SIGNAL`, 38, $o), $(40)]),
          ])
        );
      if (this.since >= nc)
        return (
          (this.since = 0),
          Cs([js(70, $o), $(14), Es([`OBJET`, `RECU`], $o), $(40)])
        );
      this.since++;
      let { name: e, total: t } = this.list.next(),
        [n, r] = tc[this.drawn++ % tc.length];
      return Cs([
        Ds(
          [Ts(Qs(t), 42, r), $(12), Ts(e.toUpperCase(), 42, r)],
          n,
          32,
          41,
          29,
          111,
        ),
        $(30),
      ]);
    }
  },
  ic = [
    [Go, Xs],
    [Zo, Xs],
    [Yo, Jo],
    [Qo, qo],
  ],
  ac = class {
    ground = es;
    infra = null;
    i = 0;
    update(e) {
      this.infra = e;
    }
    value(e) {
      let t = this.infra?.[e.key];
      return t == null ? `—` : e.show(t);
    }
    next(e) {
      let t = this.infra != null && ut.some((e) => this.infra?.[e.key] != null);
      if (this.i === 0)
        return (
          (this.i = 1),
          Cs([
            $(10),
            Ds([ks(64, t ? es : $o)], t ? Xo : `#242329`, 38, 16),
            $(20),
            Es([`PER`, `SECOND`], $o),
            $(18),
          ])
        );
      let n = ut[this.i - 1],
        r = this.infra?.[n.key] != null,
        i = this.value(n),
        a = r ? i.replace(/[0-9]/g, `0`) : n.room,
        [o, s] = ic[(this.i - 1) % ic.length],
        c = r ? o : `#242329`,
        l = r ? s : `#a3a1ab`;
      return (
        (this.i = this.i % ut.length === 0 ? 0 : this.i + 1),
        Cs([
          $(10),
          Ds(
            [e.fig(`infra|${n.key}`, i, 64, l, a), $(10), Es(n.lines, l)],
            c,
            36,
            16,
          ),
        ])
      );
    }
    *figures() {
      for (let e of ut) yield [`infra|${e.key}`, this.value(e)];
    }
  };
function oc({ source: e, dir: t = 1, on: n, label: r, syncRef: i }) {
  let a = (0, q.useRef)(null),
    o = (0, q.useRef)(null);
  return (
    (0, q.useEffect)(() => {
      let e = new Ks(a.current, t);
      return (
        (o.current = e),
        () => {
          (e.destroy(), (o.current = null));
        }
      );
    }, [t]),
    (0, q.useEffect)(() => {
      if (i)
        return (
          (i.current = (t) => {
            (o.current?.setSource(e),
              t !== void 0 && a.current?.setAttribute(`aria-label`, t));
          }),
          () => {
            i.current = null;
          }
        );
    }, [e, i]),
    (0, q.useEffect)(() => o.current?.setSource(e)),
    (0, q.useEffect)(() => o.current?.setActive(n), [n]),
    (0, J.jsx)(`div`, {
      ref: a,
      className: `db-ticker`,
      role: `img`,
      "aria-label": r,
    })
  );
}
function sc({ milestone: e }) {
  let t = Yt(e).map((e) => e.place),
    n = t.join(`|`),
    r = (0, q.useRef)(null),
    [i, a] = (0, q.useState)(0);
  return (
    (0, q.useLayoutEffect)(() => {
      let e = r.current,
        t = e?.closest(`.db-feed-pill-place`),
        n = t?.parentElement;
      if (!e || !t || !n) return;
      let i = !1,
        o = () => {
          if (i) return;
          let r = [...e.querySelectorAll(`[data-location-probe]`)],
            o = [...n.children].filter((e) => e !== t),
            s = getComputedStyle(t),
            c = parseFloat(getComputedStyle(n).columnGap) || 0,
            l =
              n.getBoundingClientRect().width -
              o.reduce((e, t) => e + t.getBoundingClientRect().width, 0) -
              c * o.length -
              parseFloat(s.paddingLeft) -
              parseFloat(s.paddingRight) -
              1,
            u = r.findIndex((e) => e.getBoundingClientRect().width <= l);
          a(u === -1 ? r.length - 1 : u);
        };
      o();
      let s = new ResizeObserver(o);
      return (
        s.observe(n),
        document.fonts.ready.then(o),
        () => {
          ((i = !0), s.disconnect());
        }
      );
    }, [n]),
    (0, J.jsxs)(`span`, {
      ref: r,
      className: `db-feed-pill-txt db-location-label`,
      title: t[0],
      children: [
        t.map((e) =>
          (0, J.jsx)(
            `span`,
            {
              "data-location-probe": !0,
              "aria-hidden": `true`,
              className: `db-location-probe`,
              children: e,
            },
            e,
          ),
        ),
        (0, J.jsx)(`span`, {
          className: `db-location-chosen`,
          children: t[Math.min(i, t.length - 1)],
        }),
      ],
    })
  );
}
var cc = (e) => Math.round(e).toLocaleString(`en-US`),
  lc = (e) => (e == null ? `—` : cc(e)),
  uc = (e) => (e == null ? `—` : `${cc(e)}`),
  dc = (e) => {
    let t = Math.abs(e);
    return t >= 1e9
      ? `${(e / 1e9).toFixed(1)}B`
      : t >= 1e6
        ? `${(e / 1e6).toFixed(1)}M`
        : t >= 1e3
          ? `${(e / 1e3).toFixed(1)}K`
          : cc(e);
  },
  fc = (e) => (e == null ? null : e >= 1e6 ? dc(e) : lc(e)),
  pc = (e, t, n = !0) => ({
    "--w": n ? Math.min(1, e.count / t) : e.count / t,
  }),
  mc = (e) => `${new Date(e).toISOString().slice(11, 19)} UTC`,
  hc = 0.7,
  gc = [
    [`#F4E9C2`, `#4F6BE0`],
    [`#C288F7`, `#2B0037`],
    [`#CAE5D7`, `#003E2D`],
    [`#DCCBF5`, `#F55706`],
  ];
function _c(e, t) {
  let n = new Map();
  return e.map((e) => {
    let r = t(e),
      i = n.get(r) ?? 0;
    return (n.set(r, i + 1), i ? `${r}#${i}` : r);
  });
}
var vc = `EXPLORER PILOUTERIE`.replace(/ /g, `\xA0`),
  yc = (e) => `LOADING\u00a0${e}%`,
  bc = 520,
  xc = (0, q.memo)(function ({ loadingPct: e }) {
    return (0, J.jsxs)(J.Fragment, {
      children: [
        (0, J.jsxs)(`g`, {
          className: `mm-play-face`,
          children: [
            (0, J.jsx)(`g`, {
              className: `mm-play-arrow`,
              children: (0, J.jsxs)(`g`, {
                className: `mm-play-icon`,
                children: [
                  (0, J.jsx)(`circle`, {
                    className: `mm-play-disc-3d`,
                    cx: `0`,
                    cy: `8`,
                    r: `50`,
                  }),
                  (0, J.jsx)(`circle`, {
                    className: `mm-play-disc`,
                    cx: `0`,
                    cy: `0`,
                    r: `50`,
                  }),
                  (0, J.jsx)(`path`, {
                    className: `mm-play-tri`,
                    d: `M-11.25 -18.9 L22.95 0 L-11.25 18.9 Z`,
                    strokeWidth: `6.3`,
                    strokeLinejoin: `round`,
                    strokeLinecap: `round`,
                  }),
                ],
              }),
            }),
            (0, J.jsx)(`text`, {
              className: `mm-play-words`,
              children: (0, J.jsx)(`textPath`, {
                href: `#mm-play-text-arc`,
                startOffset: `50%`,
                textAnchor: `middle`,
                children: vc,
              }),
            }),
          ],
        }),
        e === null
          ? null
          : (0, J.jsx)(`text`, {
              className: `mm-play-load`,
              children: (0, J.jsx)(`textPath`, {
                href: `#mm-play-text-arc`,
                startOffset: `50%`,
                textAnchor: `middle`,
                children: yc(e),
              }),
            }),
      ],
    });
  }),
  Sc = (0, q.memo)(function () {
    return (0, J.jsx)(`img`, {
      className: `mm-lockup`,
      src: go,
      alt: `Pilouterie`,
      draggable: !1,
    });
  }),
  Cc = (e) => rt(e),
  wc = (0, q.memo)(function ({ live: e }) {
    let t = { maskImage: `url("${go}")` };
    return (0, J.jsxs)(J.Fragment, {
      children: [
        (0, J.jsx)(`span`, {
          className: `mm-enter-bag`,
          style: t,
          "aria-hidden": !0,
        }),
        (0, J.jsx)(`span`, {
          className: `mm-enter-word`,
          style: t,
          "aria-hidden": !0,
        }),
        e ? (0, J.jsx)(Dc, {}) : null,
      ],
    });
  }),
  Tc = (0, q.memo)(function ({ veiled: e, forced: t }) {
    let n = Xn(),
      r = xt(),
      i = (0, q.useSyncExternalStore)(Cc, Tt, Tt) === `live`,
      a = t ? r : !n,
      o = (0, q.useRef)(!a);
    a || (o.current = !0);
    let s = i ? `Radio Pilouterie` : `Pilouterie`;
    return (0, J.jsx)(`div`, {
      className: `mm-enter-box${a ? ` is-off` : ``}`,
      inert: a,
      children: (0, J.jsx)(`button`, {
        type: `button`,
        className: `mm-enter${i ? `` : ` is-compact`}`,
        style: e && !o.current ? { visibility: `hidden` } : void 0,
        onClick: () => {
          Zn() && Be(!0);
        },
        title: s,
        "aria-label": s,
        children: (0, J.jsx)(wc, { live: i }),
      }),
    });
  }),
  Ec = {
    connecting: `CONNEXION`,
    live: `HORS DIRECT`,
    lost: `EN PAUSE`,
    offline: `HORS LIGNE`,
    replay: `ARCHIVE 2046`,
  },
  Dc = (0, q.memo)(function ({ notLive: e, replay: t }) {
    return t
      ? (0, J.jsxs)(`span`, {
          className: `mm-live`,
          children: [(0, J.jsx)(`i`, {}), `ARCHIVE 2046`],
        })
      : e === void 0
        ? (0, J.jsxs)(`span`, {
            className: `mm-live`,
            children: [(0, J.jsx)(`i`, {}), `DIRECT`],
          })
        : (0, J.jsxs)(`span`, {
            className: `mm-live mm-live-off`,
            children: [(0, J.jsx)(`i`, {}), Ec[e]],
          });
  }),
  Oc = 1.3,
  kc = (e, t) => ({ "--d": `${Number((e * Oc).toFixed(3))}s`, ...t }),
  Ac = (0, q.memo)(function ({ cols: e, on: t }) {
    let [n, r] = (0, q.useState)(0),
      [i, a] = (0, q.useState)(4);
    (0, q.useEffect)(() => {
      let t = e.current;
      if (!t) return;
      let n = 0,
        i = () => {
          n = 0;
          let e = t.scrollWidth > t.clientWidth + 1,
            i = Math.max(1, e ? t.clientWidth : t.clientHeight);
          (r(Math.round((e ? t.scrollLeft : t.scrollTop) / i)),
            a(
              Math.max(1, Math.round((e ? t.scrollWidth : t.scrollHeight) / i)),
            ));
        },
        o = () => {
          n ||= requestAnimationFrame(i);
        };
      t.addEventListener(`scroll`, o, { passive: !0 });
      let s = new ResizeObserver(o);
      return (
        s.observe(t),
        () => {
          (t.removeEventListener(`scroll`, o),
            s.disconnect(),
            cancelAnimationFrame(n));
        }
      );
    }, [e]);
    let o = (t) => {
      let n = e.current;
      n &&
        n.scrollTo(
          n.scrollWidth > n.clientWidth + 1
            ? { left: t * n.clientWidth, behavior: `smooth` }
            : { top: t * n.clientHeight, behavior: `smooth` },
        );
    };
    return (0, J.jsx)(`nav`, {
      className: `db-pages mm-in`,
      style: kc(1.26),
      "aria-label": `Pages`,
      children: Array.from({ length: i }, (e, r) =>
        (0, J.jsx)(
          `button`,
          {
            type: `button`,
            tabIndex: t ? 0 : -1,
            "aria-label": `Page ${r + 1}`,
            "aria-current": r === n || void 0,
            onClick: () => o(r),
          },
          r,
        ),
      ),
    });
  }),
  jc = (0, q.memo)(function ({ on: e, beside: t }) {
    let n = ae() === `dark` ? `light` : `dark`,
      r = n === `dark` ? `Mode sombre` : `Mode clair`;
    return (0, J.jsx)(`button`, {
      type: `button`,
      className: `db-theme mm-in${t ? ` is-beside` : ``}`,
      style: kc(0.64),
      tabIndex: e ? 0 : -1,
      onClick: () => Na(n),
      "aria-label": r,
      title: r,
      children: (0, J.jsxs)(`svg`, {
        viewBox: `0 0 24 24`,
        "aria-hidden": !0,
        children: [
          (0, J.jsx)(`circle`, {
            cx: `12`,
            cy: `12`,
            r: `9`,
            fill: `none`,
            strokeWidth: `2.2`,
          }),
          (0, J.jsx)(`path`, { d: `M12 3a9 9 0 0 1 0 18z` }),
        ],
      }),
    });
  }),
  Mc = (0, q.memo)(function ({
    className: e,
    title: t,
    series: n,
    value: r,
    plot: i,
    on: a = !0,
    d: o,
  }) {
    let s = n.slice(-12);
    return (0, J.jsxs)(`div`, {
      className: `db-bars ${e} mm-in`,
      style: kc(o),
      children: [
        (0, J.jsx)(`h2`, { children: (0, J.jsx)(`span`, { children: t }) }),
        (0, J.jsx)(`div`, {
          className: `db-plot${s.length || r != null ? `` : ` is-empty`}`,
          children: (0, J.jsx)(i, { series: n, value: r, on: a }),
        }),
      ],
    });
  }),
  Nc = [62, 50, 74, 56, 68, 46, 60, 52],
  Pc = (0, q.memo)(function ({
    className: e,
    title: t,
    rows: n,
    slots: r,
    dots: i,
    unit: a = `signaux`,
    figure: o = (e) => cc(e.count),
    d: s,
    children: c,
  }) {
    let l = Math.max(0, r - n.length),
      u = i ? Math.max(1, ...n.map((e) => e.count)) : Ce(n),
      d = _c(n, (e) => e.name),
      f = (0, q.useRef)(null),
      p = (0, q.useRef)(new Map()),
      m = (0, q.useRef)(0),
      h = (0, q.useRef)(new Set()),
      [g, _] = (0, q.useState)([]),
      v = i ? `` : d.join(`|`);
    return (
      (0, q.useEffect)(() => {
        let e = h.current;
        return () => {
          for (let t of e) clearTimeout(t);
          e.clear();
        };
      }, []),
      (0, q.useLayoutEffect)(() => {
        if (i) return;
        let e = f.current;
        if (!e) return;
        let t = e.clientHeight;
        if (t <= 0) return;
        let r = p.current,
          a = new Map(),
          s = [],
          c = e.querySelectorAll(`li[data-rank-key]`);
        for (let e of c) {
          let i = e.dataset.rankKey,
            c = Number(e.dataset.rankIdx ?? -1),
            l = e.offsetHeight;
          if (l <= 0 || c < 0 || c >= n.length) continue;
          let d = n[c],
            f = e.offsetTop,
            p = c + 1,
            m = {
              top: f,
              height: l,
              name: d.name,
              rank: p,
              countText: o(d),
              color: Ge(d.name),
              w: d.count / u,
            };
          if ((a.set(i, m), r.size > 0)) {
            let n = r.get(i);
            if (n) {
              if (n.rank !== p) {
                let t = n.top - f;
                Math.abs(t) >= 2 && s.push({ el: e, dy: t });
              }
            } else {
              let n = Math.max(l, t - f + l * 0.15);
              s.push({ el: e, dy: n });
            }
          }
        }
        if (r.size > 0) {
          let n = [];
          for (let [e, i] of r)
            a.has(e) ||
              n.push({
                uid: ++m.current,
                name: i.name,
                rank: i.rank,
                countText: i.countText,
                color: i.color,
                w: i.w,
                top: i.top,
                height: i.height,
                exitDy: Math.ceil(t - i.top + i.height * 0.2),
              });
          if (n.length > 0) {
            let e = new Set(n.map((e) => e.uid));
            _((e) => [...e, ...n]);
            let t = window.setTimeout(() => {
              (h.current.delete(t), _((t) => t.filter((t) => !e.has(t.uid))));
            }, 420);
            h.current.add(t);
          }
          if (s.length > 0) {
            for (let { el: e, dy: t } of s)
              ((e.style.transition = `none`),
                (e.style.transform = `translate3d(0, ${t.toFixed(1)}px, 0)`));
            e.offsetHeight;
            for (let { el: e } of s)
              ((e.style.transition = `transform 460ms cubic-bezier(0.22, 1, 0.36, 1)`),
                (e.style.transform = `translate3d(0, 0, 0)`));
          }
        }
        p.current = a;
      }, [i, v]),
      (0, J.jsxs)(`section`, {
        className: `db-sec ${e} mm-in`,
        style: kc(s),
        children: [
          (0, J.jsxs)(`h2`, {
            children: [
              (0, J.jsx)(`span`, { children: t }),
              (0, J.jsx)(`span`, { children: a }),
            ],
          }),
          (0, J.jsxs)(`div`, {
            className: i ? void 0 : `db-cats-stage`,
            children: [
              (0, J.jsxs)(`ol`, {
                ref: f,
                children: [
                  n.map((e, t) => {
                    let n = e.count / u,
                      r = !i && n > 1.02,
                      a = !i && n > 1.15;
                    return (0, J.jsxs)(
                      `li`,
                      {
                        "data-rank-key": i ? void 0 : d[t],
                        "data-rank-idx": i ? void 0 : t,
                        className: `db-row${r ? ` is-overflow` : ``}${a ? ` is-over-count` : ``}`,
                        "data-category-color": i ? void 0 : Ge(e.name),
                        style: { ...pc(e, u, !!i), "--n": t },
                        onTransitionEnd: i
                          ? void 0
                          : (e) => {
                              e.target === e.currentTarget &&
                                e.propertyName === `transform` &&
                                ((e.currentTarget.style.transition = ``),
                                (e.currentTarget.style.transform = ``));
                            },
                        children: [
                          (0, J.jsx)(`span`, {
                            className: `db-rank`,
                            children: t + 1,
                          }),
                          (0, J.jsx)(`span`, {
                            className: `db-name`,
                            title: e.name,
                            children: i
                              ? e.name
                              : (0, J.jsxs)(J.Fragment, {
                                  children: [
                                    (0, J.jsx)(`span`, {
                                      className: `db-name-out`,
                                      children: e.name,
                                    }),
                                    (0, J.jsx)(`span`, {
                                      className: `db-name-bar`,
                                      "aria-hidden": !0,
                                      children: (0, J.jsx)(`span`, {
                                        className: `db-name-in`,
                                        children: e.name,
                                      }),
                                    }),
                                  ],
                                }),
                          }),
                          i
                            ? (0, J.jsx)(`span`, {
                                className: `db-dots${e.count <= 0 ? ` is-zero` : ``}`,
                                children: (0, J.jsx)(`i`, {}),
                              })
                            : null,
                          (0, J.jsx)(`span`, {
                            className: `db-count`,
                            children: o(e),
                          }),
                        ],
                      },
                      d[t],
                    );
                  }),
                  Array.from({ length: l }, (e, t) =>
                    (0, J.jsxs)(
                      `li`,
                      {
                        className: `db-row is-blank`,
                        style: { "--n": n.length + t },
                        "aria-hidden": !0,
                        children: [
                          (0, J.jsx)(`span`, {
                            className: `db-rank`,
                            children: n.length + t + 1,
                          }),
                          (0, J.jsx)(`span`, {
                            className: `db-name`,
                            children: (0, J.jsx)(`span`, {
                              className: `db-skel db-skel-name`,
                              style: {
                                "--sw": `${Nc[(n.length + t) % Nc.length]}%`,
                                "--sn": n.length + t,
                              },
                            }),
                          }),
                          i
                            ? (0, J.jsx)(`span`, {
                                className: `db-dots is-skel`,
                              })
                            : null,
                          (0, J.jsx)(`span`, {
                            className: `db-count`,
                            children: (0, J.jsx)(`span`, {
                              className: `db-skel db-skel-count`,
                              style: { "--sn": n.length + t },
                            }),
                          }),
                        ],
                      },
                      `blank-${t}`,
                    ),
                  ),
                ],
              }),
              !i && g.length > 0
                ? (0, J.jsx)(`div`, {
                    className: `db-cats-exits`,
                    "aria-hidden": !0,
                    children: g.map((e) =>
                      (0, J.jsxs)(
                        `div`,
                        {
                          className: `db-row is-cat-exit`,
                          "data-category-color": e.color,
                          style: {
                            "--w": e.w,
                            "--exit-dy": `${e.exitDy}px`,
                            top: `${e.top}px`,
                            height: `${e.height}px`,
                          },
                          children: [
                            (0, J.jsx)(`span`, {
                              className: `db-rank`,
                              children: e.rank,
                            }),
                            (0, J.jsxs)(`span`, {
                              className: `db-name`,
                              children: [
                                (0, J.jsx)(`span`, {
                                  className: `db-name-out`,
                                  children: e.name,
                                }),
                                (0, J.jsx)(`span`, {
                                  className: `db-name-bar`,
                                  "aria-hidden": !0,
                                  children: (0, J.jsx)(`span`, {
                                    className: `db-name-in`,
                                    children: e.name,
                                  }),
                                }),
                              ],
                            }),
                            (0, J.jsx)(`span`, {
                              className: `db-count`,
                              children: e.countText,
                            }),
                          ],
                        },
                        e.uid,
                      ),
                    ),
                  })
                : null,
            ],
          }),
          c,
        ],
      })
    );
  }),
  Fc = { edgeTbps: ` Tb`, observabilityGbps: ` GB` },
  Ic = 4,
  Lc = 12e3,
  Rc = {
    edgeRequests: 85e5,
    edgeTbps: 2,
    mysqlQueries: 45e6,
    cacheCommands: 25e7,
    graphqlRequests: 6e5,
    backgroundJobs: 5e5,
    webhooks: 4e5,
    functionRuns: 15e4,
    yugabyteQueries: 6e5,
    observabilityEvents: 8e7,
    observabilityGbps: 200,
  },
  zc = (0, q.memo)(function ({ infra: e, on: t, d: n }) {
    let [r] = (0, q.useState)(() => new ac());
    r.update(e);
    let i = (0, q.useRef)(null),
      a = (0, q.useRef)(null),
      [o, s] = (0, q.useState)(!1),
      c = ut.length;
    (0, q.useLayoutEffect)(() => {
      let e = i.current,
        t = a.current;
      if (!e || !t) return;
      let n = () => {
          let n = t.firstElementChild?.getBoundingClientRect().height ?? 0,
            r = parseFloat(getComputedStyle(t).rowGap) || 0;
          s(n > 0 && c * n + (c - 1) * r <= e.clientWidth);
        },
        r = new ResizeObserver(n);
      return (r.observe(e), r.observe(t), n(), () => r.disconnect());
    }, [c]);
    let l = o ? 0 : (Math.floor(Date.now() / Lc) * Ic) % c,
      u = o ? ut : Array.from({ length: Ic }, (e, t) => ut[(l + t) % c]),
      d = o ? 2 : 5,
      f = u.some((t) => e[t.key] != null);
    return (0, J.jsxs)(`section`, {
      className: `db-sec db-kinds db-infra mm-in`,
      style: kc(n),
      children: [
        (0, J.jsxs)(`h2`, {
          children: [
            (0, J.jsx)(`span`, { children: `Régie de Pilouterie` }),
            (0, J.jsx)(`span`, { children: `par seconde` }),
          ],
        }),
        (0, J.jsxs)(`div`, {
          className: `db-kinds-body`,
          children: [
            (0, J.jsx)(`div`, {
              ref: i,
              className: `db-waffle${f ? `` : ` is-empty`}`,
              "aria-hidden": !0,
              children: Array.from({ length: 100 }, (t, n) => {
                let r = n % 10,
                  i = Math.floor(n / 10),
                  a = (r < 5 ? 0 : 1) + Math.floor(i / d) * 2,
                  o = r % 5,
                  s = i % d,
                  f = d - 1 - s,
                  p = u[a],
                  m = e[p.key],
                  h;
                if (m != null) {
                  let e = Math.min(1, Math.max(0.2, m / Rc[p.key])),
                    t = ((l + a) % c) * 1.73,
                    n =
                      Math.sin(o * 1.15 + t) * 0.55 +
                      Math.sin(o * 2.37 - t * 1.3) * 0.45;
                  f < Math.min(d, Math.max(1, Math.round(e * d + n * 0.95))) &&
                    (h = ic[a % ic.length][0]);
                }
                let g = r + i;
                return (0, J.jsx)(
                  `i`,
                  { style: { "--n": g, ...(h ? { "--c": h } : {}) } },
                  n,
                );
              }),
            }),
            (0, J.jsx)(`ul`, {
              ref: a,
              className: `db-key`,
              children: u.map((t, n) => {
                let r = e[t.key];
                return (0, J.jsxs)(
                  `li`,
                  {
                    className: r == null ? `is-empty` : void 0,
                    style: { "--c": ic[n % ic.length][0], "--n": n },
                    children: [
                      (0, J.jsx)(`span`, { children: t.name }),
                      (0, J.jsx)(`span`, {
                        className: `db-count`,
                        children:
                          r == null
                            ? (0, J.jsx)(`span`, {
                                className: `db-skel db-skel-count`,
                                style: { "--sn": n },
                                "aria-hidden": !0,
                              })
                            : `${t.show(r)}${Fc[t.key] ?? ``}`,
                      }),
                    ],
                  },
                  t.key,
                );
              }),
            }),
          ],
        }),
        (0, J.jsx)(
          oc,
          {
            source: r,
            dir: -1,
            on: t,
            label: ut
              .map(
                (t) => `${t.name} ${e[t.key] == null ? `—` : t.show(e[t.key])}`,
              )
              .join(`, `),
          },
          f ? `infra-live` : `infra-empty`,
        ),
      ],
    });
  });
function Bc(e, t) {
  let n = (0, q.useRef)(Ft);
  return (
    t != null && e.length && (n.current = vt(n.current, e, t)),
    n.current.items
  );
}
var Vc = (0, q.memo)(function ({ items: e, on: t }) {
    let [n] = (0, q.useState)(() => new rc());
    return (
      n.update(e),
      (0, J.jsx)(oc, {
        source: n,
        on: t,
        label: `Objets reçus : ${e.map((e) => `${cc(e.total)} ${e.name}`).join(`, `)}`,
      })
    );
  }),
  Hc = [
    [
      { ground: `#c288f7`, ink: `#2b0037` },
      { ground: `#003e2d`, ink: `#cae5d7` },
    ],
    [
      { ground: `#f55706`, ink: `#ffffff` },
      { ground: `#4f6be0`, ink: `#ffffff` },
    ],
    [
      { ground: `#cae5d7`, ink: `#003e2d` },
      { ground: `#fb6b58`, ink: `#2b0037` },
    ],
    [
      { ground: `#4f6be0`, ink: `#ffffff` },
      { ground: `#f4e9c2`, ink: `#4f6be0` },
    ],
    [
      { ground: `#fb6b58`, ink: `#2b0037` },
      { ground: `#dccbf5`, ink: `#2b0037` },
    ],
    [
      { ground: `#f4e9c2`, ink: `#4f6be0` },
      { ground: `#003e2d`, ink: `#cae5d7` },
    ],
    [
      { ground: `#003e2d`, ink: `#cae5d7` },
      { ground: `#c288f7`, ink: `#2b0037` },
    ],
    [
      { ground: `#dccbf5`, ink: `#2b0037` },
      { ground: `#f55706`, ink: `#ffffff` },
    ],
  ],
  Uc = (e) => {
    if (e.kind === `first`) return `PREMIER SIGNAL`;
    if (e.kind === `best_day`) return `ARCHIVE RESTAUREE`;
    let { figure: t } = ht(e.label);
    return t === `MILESTONE` ? `MILESTONE` : `${t} SIGNAUX`;
  },
  Wc = (e) => Hc[e % Hc.length][0],
  Gc = (e) => Hc[e % Hc.length][1],
  Kc = (e) => `${e.kind}|${e.at}|${e.la}|${e.lo}`;
function qc({ items: e, now: t, d: n }) {
  let r = e[0] ?? null,
    i = (0, q.useRef)({
      cur: null,
      curSeq: 0,
      prev: null,
      prevSeq: 0,
      prevAgo: null,
      seq: 0,
    });
  if (r && et(t, r.landed) && (!i.current.cur || Kc(r) !== Kc(i.current.cur))) {
    let e = i.current.seq + 1,
      n = i.current.cur && et(t, i.current.cur.landed);
    i.current = {
      cur: r,
      curSeq: e,
      prev: n ? i.current.cur : null,
      prevSeq: i.current.curSeq,
      prevAgo: n && i.current.cur ? at(t, i.current.cur.landed) : null,
      seq: e,
    };
  }
  let { cur: a, curSeq: o, prev: s, prevSeq: c, prevAgo: l } = i.current,
    u = a != null && et(t, a.landed),
    d = a ? at(t, a.landed) : null,
    f = (e, t, n, r, i) => {
      let a = Ut(e),
        o = Wc(t),
        s = Gc(t);
      return (0, J.jsxs)(
        `div`,
        {
          className: `db-feed-row ${r}`,
          "aria-hidden": i,
          children: [
            (0, J.jsx)(`span`, {
              className: `db-feed-pill`,
              style: { background: o.ground, color: o.ink },
              children: Uc(e),
            }),
            a
              ? (0, J.jsxs)(J.Fragment, {
                  children: [
                    (0, J.jsx)(`span`, {
                      className: `db-feed-mid`,
                      children: `RELAIS DE`,
                    }),
                    (0, J.jsx)(`span`, {
                      className: `db-feed-pill db-feed-pill-place`,
                      style: { background: s.ground, color: s.ink },
                      children: (0, J.jsx)(sc, { milestone: e }),
                    }),
                  ],
                })
              : (0, J.jsx)(`span`, {
                  className: `db-feed-mid`,
                  children: `RELAIS`,
                }),
            (0, J.jsx)(`span`, {
              className: `db-feed-ago${i ? `` : ` is-fresh`}`,
              children: n == null ? `` : `il y a ${cc(n)} s`,
            }),
          ],
        },
        Kc(e),
      );
    };
  return (0, J.jsxs)(`section`, {
    className: `db-sec db-feed mm-in`,
    style: kc(n),
    children: [
      (0, J.jsx)(`h2`, {
        children: (0, J.jsx)(`span`, { children: `Repères des archives` }),
      }),
      (0, J.jsxs)(`div`, {
        className: `db-ticker db-feed-box`,
        role: `status`,
        "aria-label": u
          ? [Uc(a), Ut(a)].filter(Boolean).join(`, `)
          : `Aucune découverte récente`,
        children: [
          u && s ? f(s, c, l, `is-out-up`, !0) : null,
          a ? f(a, o, d, u ? `is-in-up` : `is-out-up is-expired`, !u) : null,
        ],
      }),
    ],
  });
}
var Jc = 3,
  Yc = 8e3,
  Xc = 740,
  Zc = (0, q.memo)(function ({ forceTab: e = !1 } = {}) {
    let t = xt(),
      firstMenu = (0, q.useRef)(t),
      [n, r] = (0, q.useState)(!1);
    (0, q.useEffect)(() => {
      let e = requestAnimationFrame(() => {
        e = requestAnimationFrame(() => r(!0));
      });
      return () => cancelAnimationFrame(e);
    }, []);
    let [i, a] = (0, q.useState)(tt.text),
      o = t && n && i,
      [s, c] = (0, q.useState)(!tt.text);
    (0, q.useEffect)(() => {
      t || c(!1);
    }, [t]);
    (0, q.useLayoutEffect)(() => {
      if (!t) firstMenu.current = false;
      menuControlsReady = o;
      return () => { menuControlsReady = false; };
    }, [o, t]);
    let [l, u] = (0, q.useState)(!1);
    (0, q.useEffect)(() => {
      if (t || !l) return;
      let e = setTimeout(() => u(!1), 400);
      return () => clearTimeout(e);
    }, [t, l]);
    let d = (0, q.useRef)(null),
      p = (0, q.useRef)(null),
      h = he((e) => (e.wantPlay && e.stage !== `ready` ? e.pct : null)),
      _ = ae(),
      E = he((e) => e.stage),
      D = he((e) => e.pct),
      [O, ee] = (0, q.useState)(!1),
      [k, A] = (0, q.useState)(t),
      j = O;
    (h === null ? (E === `ready` ? t && !k && (j = !1) : (j = !1)) : (j = !0),
      j !== O && ee(j),
      t !== k && (A(t), t && u(!0)));
    let [M, te] = (0, q.useState)(!1),
      [N, ne] = (0, q.useState)(!1),
      [ie, oe] = (0, q.useState)(!1),
      [se, ce] = (0, q.useState)(!1),
      de = () => {
        let e = p.current;
        (e && e.removeAttribute(`data-intro`), oe(!1));
      };
    ((0, q.useLayoutEffect)(() => {
      if (!o || firstMenu.current) {
        (oe(!1), ce(!1));
        return;
      }
      (oe(!0), ce(!0));
      let e = s ? 1060 : Wt.seconds * 550,
        t = requestAnimationFrame(() => {
          co(p.current, e, pe);
        }),
        n = window.setTimeout(() => {
          oe(!1);
        }, e + 890),
        r = window.setTimeout(() => {
          ce(!1);
        }, e + 1760);
      return () => {
        (cancelAnimationFrame(t), clearTimeout(n), clearTimeout(r));
      };
    }, [o, s]),
      (0, q.useLayoutEffect)(() => {
        se && !N && ao(p.current);
      }, [se, N]));
    let [fe, ge] = (0, q.useState)(!1),
      _e = (0, q.useRef)(0);
    (0, q.useEffect)(() => () => clearTimeout(_e.current), []);
    let ve = he((e) => e.wantPlay);
    ((0, q.useEffect)(() => {
      t || (clearTimeout(_e.current), ne(!1));
    }, [t]),
      (0, q.useEffect)(() => {
        t && (te(!1), ge(!1), fo(p.current, !1, !0));
      }, [t]));
    let ye = (0, q.useRef)(ve);
    ((0, q.useEffect)(() => {
      let e = ye.current && !ve;
      ((ye.current = ve),
        e &&
          he.getState().stage !== `ready` &&
          (clearTimeout(_e.current),
          te(!1),
          ge(!1),
          po(p.current, !1, !0),
          fo(p.current, !1, !0)));
    }, [ve]),
      (0, q.useEffect)(() => {
        ve && ge(!1);
      }, [ve]));
    let be = fe || h !== null || j,
      xe = h;
    xe === null && (j ? (xe = 100) : fe && (xe = D));
    let Se = M || be,
      Ce = (0, q.useRef)({ n: 0 });
    (0, q.useEffect)(() => {
      let e = p.current;
      if (!e) return;
      if (!t) {
        (delete e.dataset.disc, delete e.dataset.hop);
        return;
      }
      if (Se) {
        delete e.dataset.hop;
        return;
      }
      let n = Ce.current;
      ((n.n = 0), (e.dataset.disc = `0`), delete e.dataset.hop);
      let r = ((s ? 1.06 : Wt.seconds * 0.55) + 0.89) * 1e3,
        i = 0,
        a = 0,
        o = () => {
          (clearTimeout(i), clearTimeout(a), (i = 0), (a = 0));
        },
        c = () => {
          document.hidden ||
            ((n.n = (n.n + 1) % Jc),
            (e.dataset.disc = String(n.n)),
            (e.dataset.hop = ``),
            pe ||
              e.matches(`:hover`) ||
              e.hasAttribute(`data-intro`) ||
              so(e) ||
              lo(e),
            clearTimeout(a),
            (a = window.setTimeout(() => {
              delete e.dataset.hop;
            }, Xc)));
        },
        l = (e) => {
          (clearTimeout(i),
            document.hidden ||
              (i = window.setTimeout(
                function e() {
                  (c(), document.hidden || (i = window.setTimeout(e, Yc)));
                },
                Math.max(0, e),
              )));
        },
        u = () => {
          document.hidden ? (o(), delete e.dataset.hop) : l(Yc);
        };
      return (
        document.addEventListener(`visibilitychange`, u),
        l(r + Yc),
        () => {
          (document.removeEventListener(`visibilitychange`, u),
            o(),
            delete e.dataset.hop);
        }
      );
    }, [t, Se, s]);
    let we = (0, q.useRef)(NaN);
    (0, q.useEffect)(() => {
      let e = 0,
        t = !1;
      we.current = NaN;
      let n = () => {
          if (Te() && d.current) It.logoBottom = d.current.getBoundingClientRect().bottom;
        },
        r = new ResizeObserver(() => {
          ((we.current = NaN), n());
        }),
        i = p.current;
      (i && (r.observe(i), i.parentElement && r.observe(i.parentElement)),
        d.current && r.observe(d.current),
        n());
      let o = new Map(),
        s = (e, t, n) => {
          let r = (e === document.documentElement.style ? `html` : `root`) + t;
          o.get(r) !== n && (o.set(r, n), e.setProperty(t, n));
        },
        c = () => {
          let n = Te() || Wt.progress > 0;
          if (!n && t) {
            e = requestAnimationFrame(c);
            return;
          }
          ((t = !n), a(tt.text));
          let r = d.current?.parentElement;
          if (r) {
            s(r.style, `--mm-backdrop`, ue());
            let e = document.documentElement.style;
            (s(e, `--mm-paper`, re),
              s(e, `--mm-paper-dark`, le),
              s(r.style, `--mm-sweep`, `${Wt.seconds}s`),
              s(r.style, `--db-zoom`, String(ct)));
          }
          let i = p.current,
            o = lt.y;
          (i &&
            Te() &&
            pt.dashOnly &&
            lt.r > 0 &&
            !so(i) &&
            (!(Math.abs(o - we.current) < 2) || to(i)) &&
            ((we.current = o), oo(i, o)),
            (e = requestAnimationFrame(c)));
        };
      return (
        (e = requestAnimationFrame(c)),
        () => {
          (cancelAnimationFrame(e),
            r.disconnect(),
            ho(i),
            (It.logoBottom = 0),
            (It.heroTop = 0));
        }
      );
    }, []);
    let Ee = (0, q.useRef)(t);
    (0, q.useLayoutEffect)(() => {
      let e = !Ee.current && t;
      Ee.current = t;
      let n = p.current;
      if ((e && po(n, !1, !0), !t || !n)) return;
      let r = d.current?.parentElement;
      r && r.style.setProperty(`--db-zoom`, String(ct));
      if (d.current) It.logoBottom = d.current.getBoundingClientRect().bottom;
      let o =
        pt.dashOnly && lt.r > 0
          ? lt.y
          : Ot(window.innerWidth, window.innerHeight);
      ((we.current = o), oo(n, o), mo(n, be, e));
    }, [be, t]);
    return (0, J.jsxs)(`div`, {
      "data-first-menu": firstMenu.current ? "" : undefined,
      className: `mm-root is-${_}${o ? ` is-on` : ``}${s ? ` is-reveal` : ``}`,
      children: [
        (0, J.jsx)(Tc, { veiled: t && !i, forced: e }),
        (0, J.jsx)(`header`, {
          className: `mm-header`,
          ref: d,
          children: (0, J.jsxs)(`div`, {
            className: `mm-logo`,
            children: [
              (0, J.jsx)(Sc, {}),
            ],
          }),
        }),
        (0, J.jsx)(jc, { on: o, beside: l }),
        l
          ? (0, J.jsx)(`button`, {
              type: `button`,
              className: `db-close mm-in`,
              style: kc(0.64),
              tabIndex: o ? 0 : -1,
              onClick: () => me(),
              "aria-label": `Fermer`,
              title: `Fermer`,
              children: (0, J.jsx)(`svg`, {
                viewBox: `0 0 24 24`,
                "aria-hidden": !0,
                children: (0, J.jsx)(`path`, {
                  d: `M5.5 5.5l13 13M18.5 5.5l-13 13`,
                }),
              }),
            })
          : null,
        (0, J.jsx)(`div`, {
          className: `db-foot`,
          children: (0, J.jsxs)(`button`, {
            type: `button`,
            className: `mm-play mm-in`,
            "data-component-name": `play-the-piloum-game`,
            "aria-label": be ? `Chargement à ${xe ?? 0} %` : `Explorer Pilouterie`,
            ref: p,
            style: kc(0),
            onClick: () => {
              M ||
                (te(!0),
                ne(!0),
                fo(p.current, !0),
                pe || uo(p.current),
                he.getState().stage === `ready`
                  ? me()
                  : (ge(!0), (_e.current = window.setTimeout(me, bc))));
            },
            "data-held": M || void 0,
            "data-still": N || void 0,
            "data-intro": ie && !N ? `` : void 0,
            "data-ripples": se && !N ? `` : void 0,
            "data-loading": be || void 0,
            "aria-busy": h !== null || void 0,
            onPointerEnter: (e) => {
              e.pointerType === `mouse` &&
                (ie && de(), fo(p.current, !0), !pe && !M && lo(p.current));
            },
            onPointerLeave: () => {
              M || fo(p.current, !1);
            },
            onFocus: () => {
              (ie && de(), fo(p.current, !0), !pe && !M && lo(p.current));
            },
            onBlur: () => {
              M || fo(p.current, !1);
            },
            children: [
              (0, J.jsx)(`span`, {
                className: `mm-play-sizer`,
                "aria-hidden": !0,
                children: vc,
              }),
              (0, J.jsxs)(`svg`, {
                className: `mm-play-shadow`,
                "aria-hidden": !0,
                children: [
                  (0, J.jsxs)(`defs`, {
                    children: [
                      (0, J.jsxs)(`pattern`, {
                        id: `mm-play-checks-pat`,
                        patternUnits: `userSpaceOnUse`,
                        width: `10`,
                        height: `10`,
                        children: [
                          (0, J.jsx)(`rect`, {
                            width: `10`,
                            height: `10`,
                            fill: `#f7f7f5`,
                          }),
                          (0, J.jsx)(`path`, {
                            d: `M0 0h5v5H0zM5 5h5v5H5z`,
                            fill: `#0a0a0a`,
                          }),
                        ],
                      }),
                      (0, J.jsx)(`clipPath`, {
                        id: `mm-play-shadow-clip`,
                        children: (0, J.jsx)(`path`, {
                          className: `mm-play-shadow-path`,
                        }),
                      }),
                    ],
                  }),
                  (0, J.jsx)(`path`, { className: `mm-play-extrude-rim` }),
                  (0, J.jsx)(`g`, {
                    clipPath: `url(#mm-play-shadow-clip)`,
                    children: (0, J.jsx)(`rect`, {
                      className: `mm-play-checks`,
                      fill: `url(#mm-play-checks-pat)`,
                    }),
                  }),
                ],
              }),
              (0, J.jsxs)(`span`, {
                className: `mm-play-body`,
                "aria-hidden": !0,
                children: [
                  (0, J.jsxs)(`svg`, {
                    className: `mm-play-layer mm-play-solid`,
                    children: [
                      (0, J.jsx)(`defs`, {
                        children: (0, J.jsx)(`path`, {
                          id: `mm-play-text-arc`,
                        }),
                      }),
                      (0, J.jsx)(`path`, {
                        className: `mm-play-extrude-solid`,
                      }),
                      (0, J.jsx)(`path`, { className: `mm-play-pill-bg` }),
                      (0, J.jsx)(xc, { loadingPct: be ? (xe ?? 0) : null }),
                    ],
                  }),
                  (0, J.jsx)(`span`, {
                    className: `mm-play-inv`,
                    children: (0, J.jsxs)(`svg`, {
                      className: `mm-play-layer mm-play-outline-svg`,
                      children: [
                        (0, J.jsx)(`defs`, {
                          children: (0, J.jsx)(`clipPath`, {
                            id: `mm-play-wave-clip`,
                            children: (0, J.jsx)(`path`, {
                              className: `mm-play-wave-path`,
                            }),
                          }),
                        }),
                        (0, J.jsxs)(`g`, {
                          className: `mm-play-inv-wrap`,
                          children: [
                            (0, J.jsx)(`path`, {
                              className: `mm-play-extrude-inv`,
                            }),
                            (0, J.jsx)(`path`, {
                              className: `mm-play-pill-outline`,
                            }),
                            (0, J.jsx)(xc, {
                              loadingPct: be ? (xe ?? 0) : null,
                            }),
                          ],
                        }),
                      ],
                    }),
                  }),
                ],
              }),
              se && !N
                ? (0, J.jsxs)(`svg`, {
                    className: `mm-play-ripples`,
                    "aria-hidden": !0,
                    children: [
                      (0, J.jsx)(`path`, {
                        className: `mm-play-ring mm-play-ring-a`,
                      }),
                      (0, J.jsx)(`path`, {
                        className: `mm-play-ring mm-play-ring-b`,
                      }),
                      (0, J.jsx)(`path`, {
                        className: `mm-play-ring mm-play-ring-c`,
                      }),
                    ],
                  })
                : null,
            ],
          }),
        }),
      ],
    });
  }),
  Qc = [
    `normalMap`,
    `emissiveMap`,
    `roughnessMap`,
    `metalnessMap`,
    `aoMap`,
    `lightMap`,
    `alphaMap`,
    `bumpMap`,
    `displacementMap`,
    `envMap`,
  ],
  $c = null;
function el() {
  return (
    $c ||
    (($c = new w(new Uint8Array([255, 255, 255, 255]), 1, 1, d, ee)),
    ($c.colorSpace = h),
    ($c.minFilter = g),
    ($c.magFilter = g),
    ($c.generateMipmaps = !1),
    ($c.needsUpdate = !0),
    $c)
  );
}
var tl = (e) =>
  e.isTexture === !0 &&
  !e.isCubeTexture &&
  !e.isDataArrayTexture &&
  !e.isCompressedArrayTexture &&
  !e.isData3DTexture &&
  !e.isDepthTexture &&
  !e.isStorageTexture &&
  !e.isRenderTargetTexture &&
  (e.type === 1009 || e.isCompressedTexture === !0) &&
  (e.minFilter !== 1003 || e.magFilter !== 1003);
function nl(e) {
  if (
    e.type !== `MeshStandardMaterial` ||
    e.isNodeMaterial ||
    e.transparent ||
    e.alphaTest > 0 ||
    e.alphaHash ||
    e.alphaToCoverage ||
    e.flatShading ||
    e.wireframe ||
    e.fog === !1 ||
    (e.map && !tl(e.map))
  )
    return !1;
  for (let t of Qc) if (e[t]) return !1;
  for (let t in e) if (t.endsWith(`Node`) && e[t] != null) return !1;
  return !0;
}
function rl(e) {
  if (
    !e.isMesh ||
    e.isSkinnedMesh ||
    e.isInstancedMesh ||
    e.isBatchedMesh ||
    !e.receiveShadow ||
    Array.isArray(e.material) ||
    e.morphTargetInfluences?.length
  )
    return !1;
  let t = e.geometry;
  return !(
    !t?.attributes.position ||
    !t.attributes.normal ||
    Object.keys(t.morphAttributes).length
  );
}
var il = 2e4,
  al = new WeakMap(),
  ol = new WeakSet(),
  sl = new WeakSet(),
  cl = new WeakMap();
function ll(e) {
  if ((sl.add(e), !rl(e))) return;
  let t = e.material;
  if (ol.has(t)) return;
  if (!al.has(t)) {
    if (!nl(t)) {
      ol.add(t);
      return;
    }
    (al.set(t, { vertexColors: t.vertexColors }),
      (t.map ||= el()),
      (t.vertexColors = !0),
      (t.needsUpdate = !0));
  }
  let n = e.geometry,
    r = al.get(t),
    i = n.attributes.position.count;
  if (!r.vertexColors && n.attributes.color) {
    let t = new E();
    t.setIndex(n.index);
    for (let [e, r] of Object.entries(n.attributes)) t.setAttribute(e, r);
    for (let e of n.groups) t.addGroup(e.start, e.count, e.materialIndex);
    ((t.boundingBox = n.boundingBox),
      (t.boundingSphere = n.boundingSphere),
      (t.drawRange = { ...n.drawRange }),
      (t.userData = n.userData),
      t.setAttribute(`color`, new p(new Float32Array(i * 4).fill(1), 4)),
      (n = t),
      (e.geometry = n));
  }
  let a = cl.get(n);
  if (a && a !== e) {
    if (i > il) return;
    ((n = n.clone()), n.deleteAttribute(we), (e.geometry = n));
  }
  if (
    (n.attributes.uv || n.setAttribute(`uv`, new p(new Float32Array(i * 2), 2)),
    n.attributes.color ||
      n.setAttribute(`color`, new p(new Float32Array(i * 4).fill(1), 4)),
    !n.attributes.color_1)
  ) {
    let t = je(e),
      r = new Float32Array(i * 4);
    for (let e = 0; e < i; e++) r.set([t.x, t.y, t.z, 1], e * 4);
    (n.setAttribute(we, new p(r, 4)), cl.set(n, e));
  }
}
function ul(e) {
  if (!e || e.__toonUnify) return;
  e.__toonUnify = !0;
  let t = e.get;
  e.get = function (e, ...n) {
    return (sl.has(e) || ll(e), t.call(this, e, ...n));
  };
}
function dl(e) {
  if (e.__toonUnifyDraw) return;
  e.__toonUnifyDraw = !0;
  let t = e.renderObject;
  e.renderObject = function (e, ...n) {
    return (sl.has(e) || ll(e), t.call(this, e, ...n));
  };
}
function fl(e) {
  let t = e;
  dl(t);
  let n = t._objects;
  (ul(n),
    Object.defineProperty(t, "_objects", {
      configurable: !0,
      get: () => n,
      set: (e) => {
        ((n = e), ul(e));
      },
    }));
}
var pl =
    typeof navigator < `u` && /Firefox|Deno/.test(navigator.userAgent) ? 0 : 20,
  ml = 512,
  hl = pl > 0 ? 768 : 1024,
  gl = pl > 0 ? 3 : 20,
  _l = pl > 0 ? 1.25 : 3,
  vl = (2 * gl) / hl,
  yl = vl * Math.max(1, Math.round((2 * pl) / ml / vl)),
  bl = 120,
  xl = new O(),
  Sl = new O().crossVectors(new O(0, 1, 0), Re).normalize(),
  Cl = new O().crossVectors(Re, Sl),
  wl = (e, t) => {
    let n = Math.round(t.dot(Sl) / yl) * yl,
      r = Math.round(t.dot(Cl) / yl) * yl,
      i = t.dot(Re);
    return e
      .copy(Sl)
      .multiplyScalar(n)
      .addScaledVector(Cl, r)
      .addScaledVector(Re, i);
  },
  Tl = () => riderState.rider?.root ?? null,
  El = () => {
    let e = new v(16777215, 1);
    ((e.name = `sun far`), (e.castShadow = !0));
    let t = e.shadow;
    return (
      t.mapSize.set(ml, ml),
      (t.radius = _l),
      (t.camera.left = -pl),
      (t.camera.right = pl),
      (t.camera.top = pl),
      (t.camera.bottom = -pl),
      (t.camera.near = 20),
      (t.camera.far = 260),
      t.camera.updateProjectionMatrix(),
      e
    );
  },
  Dl = (e) => {
    let t = new v(16777215, 1);
    ((t.name = `sun`), (t.castShadow = !0));
    let n = t.shadow;
    return (
      n.mapSize.set(hl, hl),
      (n.radius = _l),
      (n.camera.left = -gl),
      (n.camera.right = gl),
      (n.camera.top = gl),
      (n.camera.bottom = -gl),
      (n.camera.near = 20),
      (n.camera.far = 260),
      n.camera.updateProjectionMatrix(),
      (n.shadowNode = new Zt(t, e ? { light: e, own: Tl } : null)),
      t
    );
  },
  Ol = () => {
    let e = pl > 0 ? El() : null;
    return { light: Dl(e), far: e };
  },
  kl = () => {
    let { light: e, far: n } = (0, q.useMemo)(Ol, []),
      r = (0, q.useRef)(null);
    return (
      t(() => {
        let t = r.current;
        if (t) {
          if (n) wl(t.position, riderState.riderPosition);
          else {
            let e = Math.round(riderState.riderPosition.x / 2) * 2,
              n = Math.round(riderState.riderPosition.z / 2) * 2;
            t.position.set(e, 0, n);
          }
          (t.updateMatrixWorld(),
            xl.copy(Re).multiplyScalar(bl).add(t.position),
            e.position.copy(xl),
            (e.target = t),
            n &&
              (n.position.copy(xl),
              n.target.position.copy(t.position),
              n.target.updateMatrixWorld(),
              n.updateMatrixWorld()));
        }
      }),
      (0, J.jsxs)(J.Fragment, {
        children: [
          (0, J.jsx)(`object3D`, { ref: r }),
          (0, J.jsx)(`primitive`, { object: e }),
        ],
      })
    );
  },
  Al = new y(`#495781`),
  jl = new y(`#9389b7`),
  Ml = 0,
  Nl = 880,
  Pl = new y(Gt),
  Fl = () => {
    let e = i((e) => e.scene);
    return (
      (0, q.useEffect)(() => nt(Re), []),
      t(({ camera: t }) => {
        if (!(e.fog instanceof j)) return;
        let n = e.fog,
          r = e.background instanceof y ? e.background : null;
        if (st()) {
          ((Oe.inside = 0),
            n.color.copy(Pl),
            (n.near = Ke),
            (n.far = 100),
            r?.copy(Pl));
          return;
        }
        let i = Me(t.position.x, t.position.y, t.position.z);
        ((Oe.inside = i),
          n.color.copy(jl),
          i > 0 && n.color.lerp(ze, i),
          (n.near = Ml),
          (n.far = Nl),
          r?.copy(Al));
      }),
      (0, J.jsxs)(J.Fragment, {
        children: [
          (0, J.jsx)(`color`, { attach: `background`, args: [Al] }),
          (0, J.jsx)(`fog`, { attach: `fog`, args: [jl, Ml, Nl] }),
        ],
      })
    );
  },
  Il = () => {
    let e = he((e) => e.stage !== `idle`) || !ie;
    return (
      (0, q.useEffect)(() => {
        e && Ve();
      }, [e]),
      (0, J.jsx)(bt, { follow: !0, keepFog: !0, loadClouds: e })
    );
  },
  Ll = () =>
    (0, J.jsxs)(J.Fragment, {
      children: [
        (0, J.jsx)(Fl, {}),
        (0, J.jsx)(Il, {}),
        (0, J.jsx)(kl, {}),
        (0, J.jsx)(zt, {}),
      ],
    }),
  Rl = { progress: 0, active: !1, loaded: 0, total: 0 },
  zl = new Set(),
  Bl = (e) => {
    Rl = { ...Rl, ...e };
    for (let e of zl) e();
  },
  Vl = 0,
  Hl = 0,
  Ul = 0,
  Wl = () => ((Vl - Ul) / (Hl - Ul)) * 100 || 100;
{
  let e = C,
    t = e.itemStart,
    n = e.itemEnd;
  ((e.itemStart = (n) => {
    (Hl++,
      t.call(e, n),
      Bl({ active: !0, loaded: Vl, total: Hl, progress: Wl() }));
  }),
    (e.itemEnd = (t) => {
      (Vl++, n.call(e, t));
      let r = Vl >= Hl,
        i = Wl();
      (r && (Ul = Hl), Bl({ active: !r, loaded: Vl, total: Hl, progress: i }));
    }));
}
var Gl = (e) => (
    zl.add(e),
    () => {
      zl.delete(e);
    }
  ),
  Kl = () => Rl,
  ql = (0, q.memo)(function () {
    let {
      active: e,
      progress: t,
      loaded: n,
      total: r,
    } = (0, q.useSyncExternalStore)(Gl, Kl);
    return (
      (0, q.useEffect)(() => {
        window.dispatchEvent(
          new CustomEvent(`skate-loading`, {
            detail: { progress: t, active: e, loaded: n, total: r },
          }),
        );
      }, [e, t, n, r]),
      null
    );
  }),
  Jl = !1;
function Yl() {
  let e = se.getState().mode === `menu`;
  ce()
    ? e && !he.getState().wantPlay && me()
    : !e && Kt()
      ? ve(!0)
      : (de(), e || Be(!0));
}
function Xl() {
  Jl ||
    typeof window > `u` ||
    ((Jl = !0),
    window.addEventListener(`popstate`, Yl),
    window.addEventListener(`hashchange`, Yl),
    se.subscribe((e, t) => {
      e.mode !== t.mode &&
        (e.mode === `menu` ? ve(!1) : t.mode === `menu` && ve(!0));
    }));
}
var Zl = ({ enabled: t }) => (
    (0, q.useEffect)(() => {
      let t = e(),
        n = t.computeRootDelta;
      return (
        (t.computeRootDelta = function (...e) {
          return n.apply(this, e) * updateTimeScale();
        }),
        () => {
          t.computeRootDelta = n;
        }
      );
    }, []),
    (0, q.useEffect)(() => {
      if (!t) return;
      let e = (e) => e.code === `ShiftLeft` || e.code === `ShiftRight`,
        n = (t) => {
          e(t) && setSlowMotion(!0);
        },
        r = (t) => {
          e(t) && setSlowMotion(!1);
        },
        i = () => setSlowMotion(!1);
      return (
        window.addEventListener(`keydown`, n),
        window.addEventListener(`keyup`, r),
        window.addEventListener(`blur`, i),
        () => {
          (setSlowMotion(!1),
            window.removeEventListener(`keydown`, n),
            window.removeEventListener(`keyup`, r),
            window.removeEventListener(`blur`, i));
        }
      );
    }, [t]),
    null
  ),
  Ql = () => (
    t((e, t) => {
      Jt(Math.min(t, 0.1));
    }),
    null
  ),
  $l = (0, q.lazy)(() =>
    s(
      () =>
        import(`../devtools/three-inspector.js`).then((e) => ({
          default: e.ThreeInspector,
        })),
      __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
      import.meta.url,
    ),
  ),
  eu = (0, q.lazy)(() =>
    s(
      () => import(`./free-camera.js`).then((e) => ({ default: e.FlyCam })),
      __vite__mapDeps([13, 1, 2, 3, 4, 5, 10]),
      import.meta.url,
    ),
  );
Xl();
var tu = class extends te {
    _getFrameBufferTarget() {
      return null;
    }
  },
  nu = new URLSearchParams(window.location.search).get(`webgl`) === `true`,
  ru = Number(new URLSearchParams(window.location.search).get(`dpr`)) || void 0,
  iu = 8294400,
  au = pe ? 1.75 : 2,
  ou = (e, t) =>
    Math.min(
      Math.min(window.devicePixelRatio || 1, au),
      Math.sqrt(iu / Math.max(1, e * t)),
    ),
  su = ru ?? ou(window.innerWidth, window.innerHeight);
function cu() {
  let e = n();
  return (
    (0, q.useEffect)(() => {
      if (ru) return;
      let t = (e) => {
        let t = ou(e.size.width, e.size.height);
        Math.abs(t - e.viewport.dpr) > 0.01 && e.setDpr(t);
      };
      return (t(e.getState()), e.subscribe(t));
    }, [e]),
    null
  );
}
var lu = He(),
  uu = (e) => {
    let t = new tu({
      ...e,
      powerPreference: `high-performance`,
      antialias: !1,
      depth: !1,
      forceWebGL: nu,
      outputType: lu ? x : void 0,
    });
    return (lu && Pe(t.domElement), At(t), fl(t), _t(t), t);
  },
  du = ({ renderer: e }) => {
    ((e.toneMapping = 0),
      e
        .init()
        .then((e) => ge(e, nu))
        .catch(() => {}));
  },
  fu = (e) => ({ ...r(e), enabled: !1 }),
  pu = { position: [0, 4, 8], fov: 68, near: 0.1, far: 5e3 };
function mu() {
  let e = (0, q.useRef)(null),
    n = (0, q.useRef)(!1);
  return (
    t(() => {
      (!st() || se.getState().mode === `menu`
        ? (n.current = !1)
        : oe() && (n.current = !0),
        e.current && (e.current.visible = !n.current));
    }),
    (0, J.jsx)(`group`, { ref: e, children: (0, J.jsx)(Et, {}) })
  );
}
var hu = (0, q.memo)(function ({ flycam: e, world: t }) {
  let n = (0, q.useMemo)(
      () =>
        (0, J.jsxs)(J.Fragment, {
          children: [
            fe
              ? (0, J.jsx)(q.Suspense, {
                  fallback: null,
                  children: (0, J.jsx)($l, {}),
                })
              : null,
            (0, J.jsx)(Ll, {}),
            (0, J.jsx)(Yn, {}),
            (0, J.jsx)(qi, {}),
          ],
        }),
      [],
    ),
    r = (0, q.useMemo)(
      () =>
        (0, J.jsxs)(J.Fragment, {
          children: [
            (0, J.jsx)(Ql, {}),
            (0, J.jsx)(jt, { children: (0, J.jsx)(mu, {}) }),
          ],
        }),
      [],
    ),
    i = t;
  return (0, J.jsxs)(a, {
    dpr: su,
    shadows: `percentage`,
    camera: pu,
    renderer: uu,
    events: fu,
    onCreated: du,
    children: [
      (0, J.jsx)(cu, {}),
      n,
      (0, J.jsx)(Ct, { flycam: e }),
      fe
        ? (0, J.jsx)(q.Suspense, {
            fallback: null,
            children: (0, J.jsx)(eu, { enabled: e }),
          })
        : null,
      (0, J.jsx)(Zl, { enabled: fe }),
      r,
      i
        ? (0, J.jsx)(q.Suspense, {
            fallback: null,
            children: (0, J.jsx)(i, { flycam: e }),
          })
        : null,
    ],
  });
});
function GameView({ loaded: e }) {
  let [t, n] = (0, q.useState)(!1),
    r = he((e) => e.world),
    i = he((e) => e.stage === `ready`);
  (0, q.useEffect)(() => {
    let e = (e) => {
      e.repeat ||
        isTextEntry(e.target) ||
        (e.code === `KeyF` && fe && n((e) => !e),
        e.code === `Escape` && oe() && Zn() && Be(!0));
    };
    return (
      window.addEventListener(`keydown`, e),
      () => window.removeEventListener(`keydown`, e)
    );
  }, []);
  let a = xt(),
    o = N(),
    s = Xn();
  ((0, q.useEffect)(() => _e.setPaused(a), [a]),
    (0, q.useEffect)(() => wt(), []));
  let c = { loaded: e && i, playable: o, hudOn: s, flycam: t };
  return (0, J.jsxs)(J.Fragment, {
    children: [
      (0, J.jsx)(hu, { flycam: t, world: r?.WorldScene ?? null }),
      r ? (0, J.jsx)(r.WorldDom, { ...c }) : null,
      e ? (0, J.jsx)(Zc, {}) : null,
      e ? (0, J.jsx)(mr, {}) : null,
      r ? (0, J.jsx)(r.WorldDomTop, { ...c }) : null,
      (0, J.jsx)(ql, {}),
    ],
  });
}
export { GameView as default };
