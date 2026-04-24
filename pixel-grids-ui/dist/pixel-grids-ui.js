import { jsx as k } from "react/jsx-runtime";
import { useRef as P, useEffect as tt, useState as $t, forwardRef as wt, useMemo as z, useImperativeHandle as Mt, useReducer as Pt } from "react";
const Gt = 8, Dt = 127, Tt = 16, Lt = 8, Ot = 96, nt = 8;
function kt(t) {
  if (t == null || !Number.isFinite(Number(t))) return Tt;
  const n = Math.round(Number(t));
  return Math.max(Lt, Math.min(Ot, n));
}
function et(t, n = nt) {
  return (t - n) / 2;
}
const Nt = 2, Y = [0, 1, 2, 2, 1, 0, -1, -2], st = 48, yt = 0, Wt = 3, Vt = 2, lt = 1, K = 10;
function qt(t, n = nt) {
  return et(t, n) + (n - Vt) / 2;
}
const J = 8, Q = 9, Ht = 4, ut = (J + Ht) * Q;
function Ut(t, n = nt, r = yt) {
  const e = et(t, n), o = t - n - (e + r), c = e <= 0 ? 0 : -(e + r) + 2, i = e <= 0 ? 0 : Math.max(
    0,
    Math.min(Math.floor(o * 0.35), Math.round(e * 0.25))
  );
  return [o, i, c, i];
}
function jt(t, n) {
  return Ut(n)[t % 4];
}
const Ct = 120, ft = 200, Xt = 400, q = "#0a0a0a", N = "#1a1a1a", zt = "#ADFF2F";
function Yt(t, n, r, e, o, c, i, s) {
  const u = (r + 0.5) * o, l = (n + 0.5) * c;
  t.fillStyle = e ?? N, t.beginPath(), t.ellipse(u, l, i, s, 0, 0, Math.PI * 2), t.fill();
}
function Kt(t, n, r, e, o, c, i, s) {
  const u = r * o, l = n * c;
  t.fillStyle = q, t.fillRect(u, l, o, c);
  const f = (r + 0.5) * o, a = (n + 0.5) * c;
  t.fillStyle = e ?? N, t.beginPath(), t.ellipse(f, a, i, s, 0, 0, Math.PI * 2), t.fill();
}
function Jt(t, n, r, e) {
  const o = n % r, c = (n - o) / r;
  for (let i = -1; i <= 1; i++)
    for (let s = -1; s <= 1; s++) {
      const u = c + i, l = o + s;
      u >= 0 && u < e && l >= 0 && l < r && t.add(u * r + l);
    }
}
function bt({
  cols: t,
  rows: n,
  cellSize: r,
  pixelData: e,
  ariaLabel: o,
  incremental: c = !1,
  drawVersion: i = 0
}) {
  const s = P(null), u = P(null), l = P("");
  tt(() => {
    const h = s.current;
    if (!h) return;
    const d = h.getContext("2d");
    if (!d) return;
    const m = t * r, w = n * r, p = Math.max(1, Math.floor(window.devicePixelRatio || 1)), g = `${t},${n},${r},${p}`, y = l.current !== g;
    l.current = g;
    const M = m / t, b = w / n, A = Math.min(M, b) * 0.2, x = Math.max(0.25, (M - A) / 2), R = Math.max(0.25, (b - A) / 2);
    if (y || !c || !u.current || u.current.length !== e.length) {
      h.width = m * p, h.height = w * p, h.style.width = `${m}px`, h.style.height = `${w}px`, d.setTransform(p, 0, 0, p, 0, 0), d.fillStyle = q, d.fillRect(0, 0, m, w);
      for (let E = 0; E < n; E++)
        for (let $ = 0; $ < t; $++) {
          const G = E * t + $;
          Yt(d, E, $, e[G], M, b, x, R);
        }
      const B = u.current;
      if (!B || B.length !== e.length)
        u.current = e.slice();
      else
        for (let E = 0; E < e.length; E++) B[E] = e[E];
      return;
    }
    const F = u.current, _ = /* @__PURE__ */ new Set();
    for (let B = 0; B < e.length; B++)
      e[B] !== F[B] && Jt(_, B, t, n);
    for (const B of _) {
      const E = Math.floor(B / t), $ = B % t, G = e[B] ?? null;
      Kt(d, E, $, G, M, b, x, R), F[B] = G;
    }
  }, [t, n, r, e, c, i]);
  const f = t * r, a = n * r;
  return /* @__PURE__ */ k(
    "canvas",
    {
      ref: s,
      width: f,
      height: a,
      style: { display: "block" },
      "aria-label": o ?? `Сетка ${t}×${n}`,
      role: "img"
    }
  );
}
const Qt = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [2, 1]
], Zt = [
  [1, 3],
  [1, 6],
  [2, 3],
  [2, 6],
  [3, 2],
  [3, 3],
  [3, 4],
  [3, 5],
  [3, 6],
  [3, 7],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
  [4, 6],
  [4, 7],
  [4, 8],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [5, 5],
  [5, 6],
  [5, 7],
  [5, 8],
  [6, 3],
  [6, 4],
  [6, 5],
  [6, 6],
  [7, 4],
  [7, 5],
  [8, 4],
  [8, 5]
], tn = [
  [1, 1],
  [1, 4],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 6],
  [3, 2],
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [5, 5],
  [6, 2],
  [6, 4],
  [6, 5],
  [6, 6],
  [7, 2],
  [7, 3],
  [7, 4],
  [7, 6],
  [8, 1],
  [8, 4]
], nn = [
  [3, 3],
  [3, 6],
  [4, 4],
  [4, 5],
  [5, 4],
  [5, 5],
  [6, 3],
  [6, 6]
], en = [
  [4, 4],
  [4, 5],
  [5, 4],
  [5, 5]
];
function rn(t, n, r, e, o, c, i, s, u, l, f, a) {
  const h = l * f, d = a && a.length === h ? a : new Array(h);
  d.fill(null);
  const m = et(f), w = qt(f);
  for (const [p, g] of n) {
    const y = p - 1 + Nt, M = g - 1 + m + s;
    M >= 0 && M < f && y >= 0 && y < l && (d[M * l + y] = t);
  }
  if (i.forEach((p) => {
    const g = jt(p.id, f), y = p.state === "alive" ? r : p.state === "exploding4" ? e : o;
    for (const [M, b] of y) {
      const S = p.col + (M - 1), I = b - 1 + m + yt + g;
      I >= 0 && I < f && S >= 0 && S < l && (d[I * l + S] = t);
    }
  }), c !== null)
    for (const [p, g] of Qt) {
      const y = c + p, M = w + u + g;
      M >= 0 && M < f && y >= 0 && y < l && (d[M * l + y] = t);
    }
  return d;
}
function on(t) {
  return {
    blasterCol: K,
    blasterRowOffset: 0,
    invaders: [{ id: 0, col: t, state: "alive" }],
    spaceshipPhase: 0,
    frameSeq: 0
  };
}
function cn(t, n = 1) {
  const [r, e] = $t(() => on(t)), o = P(r);
  o.current = r;
  const c = P(1), i = P([]), s = P(null), u = P(0), l = P(0), f = P(0), a = P(0);
  return tt(() => {
    let h;
    const d = Math.max(0.1, Math.min(n, 10)), m = () => {
      if (document.hidden) {
        h = requestAnimationFrame(m);
        return;
      }
      const w = Date.now(), p = o.current;
      let g = [...p.invaders], y = p.blasterCol, M = p.blasterRowOffset, b = p.spaceshipPhase;
      const S = i.current;
      for (const x of S) {
        const R = w - x.hitAt;
        R >= ft / d ? (g = g.filter((v) => v.id !== x.hitId), s.current = {
          at: x.hitAt + Xt / d,
          rowOffset: Y[x.spaceshipPhaseAtHit]
        }) : R >= Ct / d && (g = g.map(
          (v) => v.id === x.hitId ? { ...v, state: "exploding5" } : v
        ));
      }
      i.current = S.filter(
        (x) => w - x.hitAt < ft / d
      );
      const I = s.current;
      for (I && w >= I.at && (y = K, M = I.rowOffset, s.current = null), f.current += d; f.current >= st; )
        f.current -= st, b = (b + 1) % Y.length;
      for (l.current += d; l.current >= ut; ) {
        l.current -= ut;
        const x = c.current++;
        g = [...g, { id: x, col: t, state: "alive" }];
      }
      for (u.current += d; u.current >= Q; )
        u.current -= Q, g = g.map((x) => x.state === "alive" ? { ...x, col: x.col - 1 } : x).filter((x) => x.col + J >= 0);
      if (y !== null) {
        let x = y;
        for (a.current += d; a.current >= lt; ) {
          a.current -= lt;
          const R = x + 1 > t ? K : x + 1, v = g.find(
            (F) => F.state === "alive" && R + Wt > F.col && R < F.col + J
          );
          if (v) {
            y = null, g = g.map(
              (F) => F.id === v.id ? { ...F, state: "exploding4" } : F
            ), i.current.push({
              hitId: v.id,
              hitAt: w,
              spaceshipPhaseAtHit: b
            });
            break;
          }
          x = R, y = R;
        }
      } else
        a.current = 0;
      const A = {
        blasterCol: y,
        blasterRowOffset: M,
        invaders: g,
        spaceshipPhase: b,
        frameSeq: p.frameSeq + 1
      };
      o.current = A, e(A), h = requestAnimationFrame(m);
    };
    return h = requestAnimationFrame(m), () => cancelAnimationFrame(h);
  }, [t, n]), r;
}
const an = wt(
  function({
    cellSize: n = 12,
    pixelColor: r = zt,
    wideCols: e = Dt,
    wideRows: o,
    animationSpeed: c = 1,
    className: i
  }, s) {
    const u = P([]), l = kt(o), { blasterCol: f, blasterRowOffset: a, invaders: h, spaceshipPhase: d, frameSeq: m } = cn(e, c), w = Y[d], p = z(() => {
      const M = e * l;
      return u.current.length !== M && (u.current = new Array(M)), rn(
        r,
        Zt,
        tn,
        nn,
        en,
        f,
        h,
        w,
        a,
        e,
        l,
        u.current
      );
    }, [
      r,
      f,
      h,
      w,
      a,
      e,
      l,
      m
    ]);
    Mt(
      s,
      () => ({
        getExportSnapshot: () => ({
          cols: e,
          rows: l,
          cellSize: n,
          pixelData: p.slice()
        })
      }),
      [e, l, n, p]
    );
    const g = e * n, y = l * n;
    return /* @__PURE__ */ k(
      "div",
      {
        className: i,
        style: {
          display: "flex",
          flexDirection: "column",
          gap: Gt,
          width: "max-content"
        },
        role: "group",
        "aria-label": `Пиксельные инвейдеры, сетка ${e}×${l}`,
        children: /* @__PURE__ */ k(
          "div",
          {
            style: {
              width: g,
              height: y,
              background: "transparent",
              borderRadius: 0,
              overflow: "auto"
            },
            children: /* @__PURE__ */ k(
              bt,
              {
                cols: e,
                rows: l,
                cellSize: n,
                pixelData: p,
                incremental: !0,
                drawVersion: m,
                ariaLabel: `Анимация инвейдеров ${e}×${l}`
              }
            )
          }
        )
      }
    );
  }
);
an.displayName = "PixelInvaders";
const xt = 48, ce = xt;
function At(t) {
  return t === void 0 || !Number.isFinite(t) ? xt : Math.max(1, Math.min(240, Math.round(t)));
}
const sn = 0.4, ln = 0.11, un = { r: 184, g: 233, b: 134 };
function fn(t) {
  return Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
}
function hn(t) {
  const n = t.trim();
  if (n.startsWith("#")) {
    const e = n.slice(1);
    if (e.length === 3)
      return {
        r: parseInt(e[0] + e[0], 16),
        g: parseInt(e[1] + e[1], 16),
        b: parseInt(e[2] + e[2], 16)
      };
    if (e.length >= 6)
      return {
        r: parseInt(e.slice(0, 2), 16),
        g: parseInt(e.slice(2, 4), 16),
        b: parseInt(e.slice(4, 6), 16)
      };
  }
  const r = n.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  return r ? {
    r: Math.round(Number(r[1])),
    g: Math.round(Number(r[2])),
    b: Math.round(Number(r[3]))
  } : { ...un };
}
function mn(t) {
  const { r: n, g: r, b: e } = hn(t), o = (l) => Math.max(0, Math.min(255, l | 0)), c = o(n), i = o(r), s = o(e);
  return {
    bright: t.trim().startsWith("#") && t.trim().length <= 7 ? t.trim() : `rgb(${c},${i},${s})`,
    mid: `rgba(${c},${i},${s},${sn})`,
    ghost: `rgba(${c},${i},${s},${ln})`
  };
}
function ht(t, n, r) {
  const e = t >>> 0, o = (n ^ r) >>> 0;
  let c = Math.imul(e ^ o & 65535, 2654435761) ^ Math.imul(o >>> 16 ^ Math.imul(e, 11643), 2246822507) ^ Math.imul(o, 3266489909) ^ Math.imul(r >>> 0, 461845907);
  return c ^= c >>> 16, c = Math.imul(c, 2146121005), c ^= c >>> 15, c = Math.imul(c, 2221713035), c ^= c >>> 16, (c >>> 0) / 4294967296;
}
const pn = 3;
function Rt(t) {
  return Math.min(pn, Math.max(1, t));
}
function j(t, n) {
  const r = Rt(n);
  if (r === 1) return 0;
  const e = Math.ceil(n / r);
  return Math.min(r - 1, Math.floor(t / e));
}
function dn(t, n, r) {
  const e = n >>> 0;
  let o = t * 131 + Math.imul(e & 65535, 7919) + Math.imul(e >>> 16, 5039) + r * 31 | 0;
  return o = (o ^ o >>> 8) * 2654435761, (o >>> 0 & 65535) / 65535;
}
function gn(t) {
  return Math.max(2.5, Math.min(6, t * 0.07 + 1.5));
}
function rt(t, n, r, e, o, c, i) {
  const s = t + 0.5;
  if (s >= n)
    return i ? null : o.ghost;
  const u = n - s;
  if (u > c)
    return o.bright;
  const l = ht(r, e, 1369153071), f = ht(r, e, 3081060033);
  return u > c * 0.45 ? l < 0.035 ? o.ghost : f < 0.4 ? o.mid : o.bright : l < 0.07 ? o.ghost : f < 0.52 ? o.mid : o.bright;
}
function St(t) {
  return Math.min(5, Math.max(1, t * 0.05));
}
function It(t, n, r, e) {
  const o = Rt(t), c = new Array(o);
  for (let i = 0; i < o; i++)
    c[i] = (dn(i, n, r) - 0.5) * 2 * e;
  return c;
}
function wn(t, n, r, e, o) {
  for (let c = 0; c < n; c++)
    for (let i = 0; i < r; i++)
      t[c * r + i] = i < e ? o : null;
}
function Mn(t, n, r, e, o, c, i) {
  const s = Math.floor(c / i), u = St(r), l = It(n, s, r, u);
  for (let f = 0; f < n; f++) {
    const a = l[j(f, n)], h = e + a, d = Math.min(r, Math.max(0, Math.floor(h + 1e-9)));
    for (let m = 0; m < r; m++)
      t[f * r + m] = m < d ? o : null;
  }
}
function yn(t, n, r, e, o, c, i) {
  const s = (Math.imul(Math.floor(e * 100), 1009) ^ Math.imul(r, 1663) ^ Math.imul(n, 3037)) >>> 0;
  for (let u = 0; u < n; u++) {
    const l = j(u, n), f = s + l * 4091 >>> 0;
    for (let a = 0; a < r; a++)
      t[u * r + a] = rt(
        a,
        e,
        l,
        f,
        o,
        c,
        i
      );
  }
}
function bn(t, n, r, e, o, c) {
  const i = (Math.imul(r, 7919) ^ Math.imul(n, 5039)) >>> 0;
  for (let s = 0; s < n; s++) {
    const u = j(s, n), l = i + u * 2657 >>> 0;
    for (let f = 0; f < r; f++)
      t[s * r + f] = rt(
        f,
        r + 0.5,
        u,
        l,
        e,
        o,
        c
      );
  }
}
function xn(t, n, r, e, o, c, i, s, u) {
  const l = Math.floor(i / s), f = (Math.imul(l, 1103515245) ^ Math.imul(i >>> 2, 2654435761) ^ Math.imul(r, 1597334677)) >>> 0, a = St(r), h = It(n, l, r, a);
  for (let d = 0; d < n; d++) {
    const m = j(d, n), w = h[m], p = e + w, g = f + m * 5027 >>> 0;
    for (let y = 0; y < r; y++)
      t[d * r + y] = rt(
        y,
        p,
        m,
        g,
        o,
        c,
        u
      );
  }
}
function An(t) {
  const {
    displayValue: n,
    safeRows: r,
    safeCols: e,
    fillColor: o,
    tiers: c,
    tipGlitchTiers: i,
    loading: s,
    loadingLoop: u,
    loadingGlitchFrame: l,
    loadingGlitchFrameStride: f,
    neutralOffPixels: a = !1
  } = t, h = At(f), m = n / 100 * e, w = new Array(r * e), p = gn(e);
  if (!i) {
    if (!s) {
      const g = Math.min(e, Math.round(m));
      return wn(w, r, e, g, o), w;
    }
    if (!u && n >= 100) {
      for (let g = 0; g < r * e; g++)
        w[g] = o;
      return w;
    }
    return Mn(
      w,
      r,
      e,
      m,
      o,
      l,
      h
    ), w;
  }
  return s ? !u && n >= 100 ? (bn(
    w,
    r,
    e,
    c,
    p,
    a
  ), w) : (xn(
    w,
    r,
    e,
    m,
    c,
    p,
    l,
    h,
    a
  ), w) : (yn(
    w,
    r,
    e,
    m,
    c,
    p,
    a
  ), w);
}
function Rn(t, n) {
  return {
    value: n.value,
    glitchFrame: (t.glitchFrame + 1) % 1e6
  };
}
const Sn = wt(function({
  value: n,
  rows: r,
  cols: e,
  cellSize: o = 12,
  fillColor: c = "#9aac7f",
  loading: i = !1,
  loadingDuration: s = 4e3,
  loadingLoop: u = !0,
  loadingGlitchFrameStride: l,
  tipGlitchTiers: f = !0,
  neutralOffPixels: a = !1,
  className: h,
  "aria-label": d
}, m) {
  const w = Math.max(1, Math.floor(r)), p = Math.max(1, Math.floor(e)), g = Number.isFinite(o) && o > 0 ? Math.max(0.25, o) : 12, y = z(() => mn(c), [c]), M = At(l), [b, S] = Pt(Rn, {
    value: 0,
    glitchFrame: 0
  }), I = P(null), A = P(0);
  tt(() => {
    if (!i) return;
    const _ = Math.max(100, s), B = (E) => {
      I.current === null && (I.current = E);
      const $ = E - I.current, G = Math.min(1, $ / _), D = G * 100;
      S({ type: "tick", value: D }), G < 1 ? A.current = requestAnimationFrame(B) : u && (I.current = null, A.current = requestAnimationFrame(B));
    };
    return I.current = null, A.current = requestAnimationFrame(B), () => cancelAnimationFrame(A.current);
  }, [i, s, u]);
  const x = i ? b.value : fn(n), R = b.glitchFrame, v = z(
    () => An({
      displayValue: x,
      safeRows: w,
      safeCols: p,
      fillColor: c,
      tiers: y,
      tipGlitchTiers: f,
      loading: i,
      loadingLoop: u,
      loadingGlitchFrame: R,
      loadingGlitchFrameStride: M,
      neutralOffPixels: a
    }),
    [
      x,
      w,
      p,
      c,
      y,
      f,
      i,
      u,
      R,
      M,
      a
    ]
  );
  Mt(
    m,
    () => ({
      getExportSnapshot: () => ({
        cols: p,
        rows: w,
        cellSize: g,
        pixelData: v.slice()
      })
    }),
    [p, w, g, v]
  );
  const F = d ?? `Progress ${Math.round(x)} percent`;
  return /* @__PURE__ */ k(
    "div",
    {
      className: h,
      style: { width: "max-content", lineHeight: 0 },
      role: "progressbar",
      "aria-valuenow": Math.round(x),
      "aria-busy": i && (u || x < 100),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-label": F,
      children: /* @__PURE__ */ k(
        bt,
        {
          cols: p,
          rows: w,
          cellSize: g,
          pixelData: v,
          ariaLabel: F,
          incremental: !0
        }
      )
    }
  );
});
Sn.displayName = "PixelProgressBar";
function W(t, n, r) {
  const e = t * r, o = n * r, c = e / t, i = o / n, u = Math.min(c, i) * 0.2, l = Math.max(0.25, (c - u) / 2), f = Math.max(0.25, (i - u) / 2);
  return { w: e, h: o, cellW: c, cellH: i, dotRx: l, dotRy: f };
}
function ot(t) {
  return t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function L(t) {
  const r = Number(t.toFixed(3)).toString();
  return r.includes(".") ? r.replace(/\.?0+$/, "") : r;
}
function In(t, n) {
  return it(0, 0, t, n);
}
function it(t, n, r, e) {
  const o = L(t - r), c = L(t + r), i = L(n), s = L(r), u = L(e);
  return `M${o},${i}A${s},${u} 0 1 0 ${c},${i}A${s},${u} 0 1 0 ${o},${i}`;
}
function Z(t) {
  const { cols: n, rows: r, pixelData: e, cellSize: o } = t, { cellW: c, cellH: i, dotRx: s, dotRy: u } = W(n, r, o), l = /* @__PURE__ */ new Map();
  for (let h = 0; h < r; h++)
    for (let d = 0; d < n; d++) {
      const m = e[h * n + d], w = ot(m ?? N), p = (d + 0.5) * c, g = (h + 0.5) * i, y = it(p, g, s, u);
      let M = l.get(w);
      M || (M = [], l.set(w, M)), M.push(y);
    }
  const f = [...l.keys()].sort(), a = [];
  for (const h of f) {
    const d = l.get(h);
    a.push(`<path fill="${h}" d="${d.join("")}"/>`);
  }
  return a.join("");
}
function En(t, n) {
  const r = /* @__PURE__ */ new Map(), { cols: e, rows: o, pixelData: c, cellSize: i } = t, { cellW: s, cellH: u, dotRx: l, dotRy: f } = W(e, o, i), a = e * o;
  for (const m of n) {
    if (m < 0 || m >= a) continue;
    const w = Math.floor(m / e), p = m % e, g = c[m], y = ot(g ?? N), M = (p + 0.5) * s, b = (w + 0.5) * u, S = it(M, b, l, f);
    let I = r.get(y);
    I || (I = [], r.set(y, I)), I.push(S);
  }
  const h = [...r.keys()].sort(), d = [];
  for (const m of h) {
    const w = r.get(m);
    d.push(`<path fill="${m}" d="${w.join("")}"/>`);
  }
  return d.join("");
}
function ae(t) {
  const { w: n, h: r } = W(t.cols, t.rows, t.cellSize), e = Z(t);
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${r}" viewBox="0 0 ${n} ${r}" role="img" aria-label="Pixel grid"><rect width="100%" height="100%" fill="${q}"/>${e}</svg>`;
}
function vn(t) {
  const { cols: n, rows: r, cellSize: e, pixelData: o } = t, { w: c, h: i, cellW: s, cellH: u, dotRx: l, dotRy: f } = W(n, r, e), a = document.createElement("canvas");
  a.width = c, a.height = i;
  const h = a.getContext("2d");
  if (!h) return a;
  h.fillStyle = q, h.fillRect(0, 0, c, i);
  for (let d = 0; d < r; d++)
    for (let m = 0; m < n; m++) {
      const w = o[d * n + m];
      h.fillStyle = w ?? N;
      const p = (m + 0.5) * s, g = (d + 0.5) * u;
      h.beginPath(), h.ellipse(p, g, l, f, 0, 0, Math.PI * 2), h.fill();
    }
  return a;
}
var Fn = { trailer: 59 };
function Et(t = 256) {
  let n = 0, r = new Uint8Array(t);
  return { get buffer() {
    return r.buffer;
  }, reset() {
    n = 0;
  }, bytesView() {
    return r.subarray(0, n);
  }, bytes() {
    return r.slice(0, n);
  }, writeByte(o) {
    e(n + 1), r[n] = o, n++;
  }, writeBytes(o, c = 0, i = o.length) {
    e(n + i);
    for (let s = 0; s < i; s++) r[n++] = o[s + c];
  }, writeBytesView(o, c = 0, i = o.byteLength) {
    e(n + i), r.set(o.subarray(c, c + i), n), n += i;
  } };
  function e(o) {
    var c = r.length;
    if (c >= o) return;
    var i = 1024 * 1024;
    o = Math.max(o, c * (c < i ? 2 : 1.125) >>> 0), c != 0 && (o = Math.max(o, 256));
    let s = r;
    r = new Uint8Array(o), n > 0 && r.set(s.subarray(0, n), 0);
  }
}
var C = 12, mt = 5003, Bn = [0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095, 8191, 16383, 32767, 65535];
function _n(t, n, r, e, o = Et(512), c = new Uint8Array(256), i = new Int32Array(mt), s = new Int32Array(mt)) {
  let u = i.length, l = Math.max(2, e);
  c.fill(0), s.fill(0), i.fill(-1);
  let f = 0, a = 0, h = l + 1, d = h, m = !1, w = d, p = (1 << w) - 1, g = 1 << h - 1, y = g + 1, M = g + 2, b = 0, S = r[0], I = 0;
  for (let R = u; R < 65536; R *= 2) ++I;
  I = 8 - I, o.writeByte(l), x(g);
  let A = r.length;
  for (let R = 1; R < A; R++)
    t: {
      let v = r[R], F = (v << C) + S, _ = v << I ^ S;
      if (i[_] === F) {
        S = s[_];
        break t;
      }
      let B = _ === 0 ? 1 : u - _;
      for (; i[_] >= 0; ) if (_ -= B, _ < 0 && (_ += u), i[_] === F) {
        S = s[_];
        break t;
      }
      x(S), S = v, M < 1 << C ? (s[_] = M++, i[_] = F) : (i.fill(-1), M = g + 2, m = !0, x(g));
    }
  return x(S), x(y), o.writeByte(0), o.bytesView();
  function x(R) {
    for (f &= Bn[a], a > 0 ? f |= R << a : f = R, a += w; a >= 8; ) c[b++] = f & 255, b >= 254 && (o.writeByte(b), o.writeBytesView(c, 0, b), b = 0), f >>= 8, a -= 8;
    if ((M > p || m) && (m ? (w = d, p = (1 << w) - 1, m = !1) : (++w, p = w === C ? 1 << w : (1 << w) - 1)), R == y) {
      for (; a > 0; ) c[b++] = f & 255, b >= 254 && (o.writeByte(b), o.writeBytesView(c, 0, b), b = 0), f >>= 8, a -= 8;
      b > 0 && (o.writeByte(b), o.writeBytesView(c, 0, b), b = 0);
    }
  }
}
var $n = _n;
function vt(t, n, r) {
  return t << 8 & 63488 | n << 2 & 992 | r >> 3;
}
function Ft(t, n, r, e) {
  return t >> 4 | n & 240 | (r & 240) << 4 | (e & 240) << 8;
}
function Bt(t, n, r) {
  return t >> 4 << 8 | n & 240 | r >> 4;
}
function H(t, n, r) {
  return t < n ? n : t > r ? r : t;
}
function U(t) {
  return t * t;
}
function pt(t, n, r) {
  var e = 0, o = 1e100;
  let c = t[n], i = c.cnt;
  c.ac;
  let s = c.rc, u = c.gc, l = c.bc;
  for (var f = c.fw; f != 0; f = t[f].fw) {
    let h = t[f], d = h.cnt, m = i * d / (i + d);
    if (!(m >= o)) {
      var a = 0;
      a += m * U(h.rc - s), !(a >= o) && (a += m * U(h.gc - u), !(a >= o) && (a += m * U(h.bc - l), !(a >= o) && (o = a, e = f)));
    }
  }
  c.err = o, c.nn = e;
}
function X() {
  return { ac: 0, rc: 0, gc: 0, bc: 0, cnt: 0, nn: 0, fw: 0, bk: 0, tm: 0, mtm: 0, err: 0 };
}
function Pn(t, n) {
  let r = n === "rgb444" ? 4096 : 65536, e = new Array(r), o = t.length;
  if (n === "rgba4444") for (let c = 0; c < o; ++c) {
    let i = t[c], s = i >> 24 & 255, u = i >> 16 & 255, l = i >> 8 & 255, f = i & 255, a = Ft(f, l, u, s), h = a in e ? e[a] : e[a] = X();
    h.rc += f, h.gc += l, h.bc += u, h.ac += s, h.cnt++;
  }
  else if (n === "rgb444") for (let c = 0; c < o; ++c) {
    let i = t[c], s = i >> 16 & 255, u = i >> 8 & 255, l = i & 255, f = Bt(l, u, s), a = f in e ? e[f] : e[f] = X();
    a.rc += l, a.gc += u, a.bc += s, a.cnt++;
  }
  else for (let c = 0; c < o; ++c) {
    let i = t[c], s = i >> 16 & 255, u = i >> 8 & 255, l = i & 255, f = vt(l, u, s), a = f in e ? e[f] : e[f] = X();
    a.rc += l, a.gc += u, a.bc += s, a.cnt++;
  }
  return e;
}
function Gn(t, n, r = {}) {
  let { format: e = "rgb565", clearAlpha: o = !0, clearAlphaColor: c = 0, clearAlphaThreshold: i = 0, oneBitAlpha: s = !1 } = r;
  if (!t || !t.buffer) throw new Error("quantize() expected RGBA Uint8Array data");
  if (!(t instanceof Uint8Array) && !(t instanceof Uint8ClampedArray)) throw new Error("quantize() expected RGBA Uint8Array data");
  let u = new Uint32Array(t.buffer), l = r.useSqrt !== !1, f = e === "rgba4444", a = Pn(u, e), h = a.length, d = h - 1, m = new Uint32Array(h + 1);
  for (var w = 0, p = 0; p < h; ++p) {
    let E = a[p];
    if (E != null) {
      var g = 1 / E.cnt;
      f && (E.ac *= g), E.rc *= g, E.gc *= g, E.bc *= g, a[w++] = E;
    }
  }
  U(n) / w < 0.022 && (l = !1);
  for (var p = 0; p < w - 1; ++p) a[p].fw = p + 1, a[p + 1].bk = p, l && (a[p].cnt = Math.sqrt(a[p].cnt));
  l && (a[p].cnt = Math.sqrt(a[p].cnt));
  var y, M, b;
  for (p = 0; p < w; ++p) {
    pt(a, p);
    var S = a[p].err;
    for (M = ++m[0]; M > 1 && (b = M >> 1, !(a[y = m[b]].err <= S)); M = b) m[M] = y;
    m[M] = p;
  }
  var I = w - n;
  for (p = 0; p < I; ) {
    for (var A; ; ) {
      var x = m[1];
      if (A = a[x], A.tm >= A.mtm && a[A.nn].mtm <= A.tm) break;
      A.mtm == d ? x = m[1] = m[m[0]--] : (pt(a, x), A.tm = p);
      var S = a[x].err;
      for (M = 1; (b = M + M) <= m[0] && (b < m[0] && a[m[b]].err > a[m[b + 1]].err && b++, !(S <= a[y = m[b]].err)); M = b) m[M] = y;
      m[M] = x;
    }
    var R = a[A.nn], v = A.cnt, F = R.cnt, g = 1 / (v + F);
    f && (A.ac = g * (v * A.ac + F * R.ac)), A.rc = g * (v * A.rc + F * R.rc), A.gc = g * (v * A.gc + F * R.gc), A.bc = g * (v * A.bc + F * R.bc), A.cnt += R.cnt, A.mtm = ++p, a[R.bk].fw = R.fw, a[R.fw].bk = R.bk, R.mtm = d;
  }
  let _ = [];
  var B = 0;
  for (p = 0; ; ++B) {
    let E = H(Math.round(a[p].rc), 0, 255), $ = H(Math.round(a[p].gc), 0, 255), G = H(Math.round(a[p].bc), 0, 255), D = 255;
    f && (D = H(Math.round(a[p].ac), 0, 255), s && (D = D <= (typeof s == "number" ? s : 127) ? 0 : 255), o && D <= i && (E = $ = G = c, D = 0));
    let at = f ? [E, $, G, D] : [E, $, G];
    if (Dn(_, at) || _.push(at), (p = a[p].fw) == 0) break;
  }
  return _;
}
function Dn(t, n) {
  for (let r = 0; r < t.length; r++) {
    let e = t[r], o = e[0] === n[0] && e[1] === n[1] && e[2] === n[2], c = e.length >= 4 && n.length >= 4 ? e[3] === n[3] : !0;
    if (o && c) return !0;
  }
  return !1;
}
function Tn(t, n, r = "rgb565") {
  if (!t || !t.buffer) throw new Error("quantize() expected RGBA Uint8Array data");
  if (!(t instanceof Uint8Array) && !(t instanceof Uint8ClampedArray)) throw new Error("quantize() expected RGBA Uint8Array data");
  if (n.length > 256) throw new Error("applyPalette() only works with 256 colors or less");
  let e = new Uint32Array(t.buffer), o = e.length, c = r === "rgb444" ? 4096 : 65536, i = new Uint8Array(o), s = new Array(c);
  if (r === "rgba4444") for (let u = 0; u < o; u++) {
    let l = e[u], f = l >> 24 & 255, a = l >> 16 & 255, h = l >> 8 & 255, d = l & 255, m = Ft(d, h, a, f), w = m in s ? s[m] : s[m] = Ln(d, h, a, f, n);
    i[u] = w;
  }
  else {
    let u = r === "rgb444" ? Bt : vt;
    for (let l = 0; l < o; l++) {
      let f = e[l], a = f >> 16 & 255, h = f >> 8 & 255, d = f & 255, m = u(d, h, a), w = m in s ? s[m] : s[m] = On(d, h, a, n);
      i[l] = w;
    }
  }
  return i;
}
function Ln(t, n, r, e, o) {
  let c = 0, i = 1e100;
  for (let s = 0; s < o.length; s++) {
    let u = o[s], l = u[3], f = O(l - e);
    if (f > i) continue;
    let a = u[0];
    if (f += O(a - t), f > i) continue;
    let h = u[1];
    if (f += O(h - n), f > i) continue;
    let d = u[2];
    f += O(d - r), !(f > i) && (i = f, c = s);
  }
  return c;
}
function On(t, n, r, e) {
  let o = 0, c = 1e100;
  for (let i = 0; i < e.length; i++) {
    let s = e[i], u = s[0], l = O(u - t);
    if (l > c) continue;
    let f = s[1];
    if (l += O(f - n), l > c) continue;
    let a = s[2];
    l += O(a - r), !(l > c) && (c = l, o = i);
  }
  return o;
}
function O(t) {
  return t * t;
}
function kn(t = {}) {
  let { initialCapacity: n = 4096, auto: r = !0 } = t, e = Et(n), o = 5003, c = new Uint8Array(256), i = new Int32Array(o), s = new Int32Array(o), u = !1;
  return { reset() {
    e.reset(), u = !1;
  }, finish() {
    e.writeByte(Fn.trailer);
  }, bytes() {
    return e.bytes();
  }, bytesView() {
    return e.bytesView();
  }, get buffer() {
    return e.buffer;
  }, get stream() {
    return e;
  }, writeHeader: l, writeFrame(f, a, h, d = {}) {
    let { transparent: m = !1, transparentIndex: w = 0, delay: p = 0, palette: g = null, repeat: y = 0, colorDepth: M = 8, dispose: b = -1 } = d, S = !1;
    if (r ? u || (S = !0, l(), u = !0) : S = !!d.first, a = Math.max(0, Math.floor(a)), h = Math.max(0, Math.floor(h)), S) {
      if (!g) throw new Error("First frame must include a { palette } option");
      Wn(e, a, h, g, M), dt(e, g), y >= 0 && Vn(e, y);
    }
    let I = Math.round(p / 10);
    Nn(e, b, I, m, w);
    let A = !!g && !S;
    qn(e, a, h, A ? g : null), A && dt(e, g), Hn(e, f, a, h, M, c, i, s);
  } };
  function l() {
    _t(e, "GIF89a");
  }
}
function Nn(t, n, r, e, o) {
  t.writeByte(33), t.writeByte(249), t.writeByte(4), o < 0 && (o = 0, e = !1);
  var c, i;
  e ? (c = 1, i = 2) : (c = 0, i = 0), n >= 0 && (i = n & 7), i <<= 2, t.writeByte(0 | i | 0 | c), T(t, r), t.writeByte(o || 0), t.writeByte(0);
}
function Wn(t, n, r, e, o = 8) {
  let c = 1, i = 0, s = ct(e.length) - 1, u = c << 7 | o - 1 << 4 | i << 3 | s;
  T(t, n), T(t, r), t.writeBytes([u, 0, 0]);
}
function Vn(t, n) {
  t.writeByte(33), t.writeByte(255), t.writeByte(11), _t(t, "NETSCAPE2.0"), t.writeByte(3), t.writeByte(1), T(t, n), t.writeByte(0);
}
function dt(t, n) {
  let r = 1 << ct(n.length);
  for (let e = 0; e < r; e++) {
    let o = [0, 0, 0];
    e < n.length && (o = n[e]), t.writeByte(o[0]), t.writeByte(o[1]), t.writeByte(o[2]);
  }
}
function qn(t, n, r, e) {
  if (t.writeByte(44), T(t, 0), T(t, 0), T(t, n), T(t, r), e) {
    let o = 0, c = 0, i = ct(e.length) - 1;
    t.writeByte(128 | o | c | 0 | i);
  } else t.writeByte(0);
}
function Hn(t, n, r, e, o = 8, c, i, s) {
  $n(r, e, n, o, t, c, i, s);
}
function T(t, n) {
  t.writeByte(n & 255), t.writeByte(n >> 8 & 255);
}
function _t(t, n) {
  for (var r = 0; r < n.length; r++) t.writeByte(n.charCodeAt(r));
}
function ct(t) {
  return Math.max(Math.ceil(Math.log2(t)), 1);
}
function se(t, n) {
  if (typeof document > "u" || t.length === 0) return null;
  const r = Math.min(2e3, Math.max(16, Math.round(n))), e = kn();
  for (let o = 0; o < t.length; o++) {
    const c = vn(t[o]), i = c.getContext("2d", { willReadFrequently: !0 });
    if (!i) return null;
    const s = i.getImageData(0, 0, c.width, c.height), u = Gn(s.data, 256), l = Tn(s.data, u);
    e.writeFrame(l, c.width, c.height, { palette: u, delay: r });
  }
  return e.finish(), new Blob([new Uint8Array(e.bytes())], { type: "image/gif" });
}
const Un = 220, gt = "pgDotG", jn = "v";
function Cn(t, n) {
  if (n <= 0) return "0";
  const r = t / n;
  return r <= 0 ? "0" : r >= 1 ? "1" : r.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}
function Xn(t, n) {
  const r = t.length - 1, e = ["0"];
  for (let o = 1; o <= r; o++)
    e.push(o === r ? "1" : Cn(t[o], n));
  return e.join(";");
}
function zn(t, n, r, e, o, c, i) {
  const { cellW: s, cellH: u, dotRx: l, dotRy: f } = W(
    r,
    e,
    o
  ), a = c[c.length - 1], h = Xn(c, a), d = Number.isFinite(i) && i > 0 ? i : 1, m = In(l, f), w = n.length, p = `attributeName="fill" attributeType="CSS" calcMode="discrete" repeatCount="indefinite" dur="${d}s" keyTimes="${h}"`, g = /* @__PURE__ */ new Map();
  for (const S of t) {
    const I = Math.floor(S / r), A = S % r, x = L((A + 0.5) * s), R = L((I + 0.5) * u), v = [];
    for (let $ = 0; $ < w; $++)
      v.push(ot(V(n[$].pixelData[S])));
    v.push(v[w - 1]);
    const F = v.join(";"), _ = v[0], B = `${_}	${F}`;
    let E = g.get(B);
    E || (E = { fill0: _, valuesStr: F, positions: [] }, g.set(B, E)), E.positions.push({ px: x, py: R });
  }
  const y = [...g.values()], M = [
    `<defs><path id="${gt}" d="${m}"/>`
  ], b = [];
  for (let S = 0; S < y.length; S++) {
    const I = y[S], A = `${jn}${S}`;
    M.push(
      `<g id="${A}"><use href="#${gt}" fill="${I.fill0}"><animate ${p} values="${I.valuesStr}"/></use></g>`
    );
    for (const { px: x, py: R } of I.positions)
      b.push(`<use href="#${A}" transform="translate(${x},${R})"/>`);
  }
  return M.push("</defs>"), M.join("") + b.join("");
}
function Yn(t, n = Un) {
  if (t.length <= 1 || t.length <= n) return t;
  const r = [];
  for (let e = 0; e < n; e++) {
    const o = Math.round(e * (t.length - 1) / (n - 1));
    r.push(t[o]);
  }
  return r;
}
function V(t) {
  return t ?? N;
}
function Kn(t, n) {
  if (t.cols !== n.cols || t.rows !== n.rows || t.cellSize !== n.cellSize) return !1;
  const r = t.pixelData, e = n.pixelData;
  if (r.length !== e.length) return !1;
  for (let o = 0; o < r.length; o++)
    if (V(r[o]) !== V(e[o])) return !1;
  return !0;
}
function Jn(t) {
  const n = [];
  for (const r of t) {
    const e = n[n.length - 1];
    e && Kn(e.snapshot, r) ? e.weight++ : n.push({ snapshot: r, weight: 1 });
  }
  return n;
}
function Qn(t) {
  const n = new Array(t.length + 1);
  n[0] = 0;
  for (let r = 0; r < t.length; r++)
    n[r + 1] = n[r] + t[r].weight;
  return n;
}
function Zn(t) {
  if (t.length === 0) return [];
  const { cols: n, rows: r } = t[0], e = n * r, o = [];
  for (let c = 0; c < e; c++) {
    const i = V(t[0].pixelData[c]);
    let s = !1;
    for (let u = 1; u < t.length; u++)
      if (V(t[u].pixelData[c]) !== i) {
        s = !0;
        break;
      }
    s && o.push(c);
  }
  return o;
}
function te(t, n) {
  if (n.length === 0) {
    const i = new Uint32Array(t);
    for (let s = 0; s < t; s++) i[s] = s;
    return i;
  }
  const r = new Uint8Array(t);
  for (let i = 0; i < n.length; i++) {
    const s = n[i];
    s >= 0 && s < t && (r[s] = 1);
  }
  let e = 0;
  for (let i = 0; i < t; i++)
    r[i] || e++;
  const o = new Uint32Array(e);
  let c = 0;
  for (let i = 0; i < t; i++)
    r[i] || (o[c++] = i);
  return o;
}
function le(t, n) {
  if (typeof document > "u") return "";
  if (t.length === 0) return null;
  const r = Yn(t), e = Jn(r), o = e[0].snapshot, { w: c, h: i } = W(o.cols, o.rows, o.cellSize), s = e.length, u = Qn(e), l = u[s], f = Math.max(16, n), a = l * f / 1e3, h = [];
  if (h.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${c}" height="${i}" viewBox="0 0 ${c} ${i}" role="img" aria-label="Grid">`
  ), h.push(`<rect width="100%" height="100%" fill="${q}"/>`), s === 1)
    return h.push(`<g>${Z(e[0].snapshot)}</g>`), h.push("</svg>"), h.join("");
  const d = e.map((y) => y.snapshot), m = Zn(d), w = o.cols * o.rows;
  if (m.length === 0)
    return h.push(`<g>${Z(o)}</g>`), h.push("</svg>"), h.join("");
  const p = te(w, m), g = En(o, p);
  return g && h.push(`<g>${g}</g>`), h.push(
    zn(
      m,
      d,
      o.cols,
      o.rows,
      o.cellSize,
      u,
      a
    )
  ), h.push("</svg>"), h.join("");
}
function ne() {
  return new Promise((t) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => t());
    });
  });
}
function ee(t, n) {
  if (n <= 0) return [];
  if (t.length === 0) return [];
  if (n >= t.length) return t.slice();
  if (n === 1) return [t[0]];
  const r = [];
  for (let e = 0; e < n; e++) {
    const o = Math.round(e * (t.length - 1) / (n - 1));
    r.push(t[o]);
  }
  return r;
}
async function ue(t, n) {
  const r = Math.max(1, Math.min(60, n.fps)), e = Math.min(240, Math.max(2, n.maxFrames)), o = Math.min(6e3, Math.max(500, n.maxDurationMs)), c = Math.min(900, e * 6), i = Math.min(2e3, Math.max(16, Math.round(1e3 / r))), s = [], u = performance.now();
  for (; performance.now() - u < o && s.length < c; ) {
    const a = t();
    a && a.pixelData.length === a.cols * a.rows && s.push({
      cols: a.cols,
      rows: a.rows,
      cellSize: a.cellSize,
      pixelData: a.pixelData.slice()
    }), await ne();
  }
  if (s.length < 2)
    return { frames: [], delayMs: i };
  const l = Math.min(e, s.length);
  return { frames: ee(s, Math.max(2, l)), delayMs: i };
}
export {
  xt as DEFAULT_LOADING_GLITCH_FRAME_STRIDE,
  Tt as DEFAULT_WIDE_ROWS,
  ce as LOADING_GLITCH_FRAME_STRIDE,
  Ot as MAX_WIDE_ROWS,
  Lt as MIN_WIDE_ROWS,
  an as PixelInvaders,
  Sn as PixelProgressBar,
  le as buildAnimatedGridSvg,
  ae as buildGridPixelSvg,
  At as clampLoadingGlitchFrameStride,
  kt as clampWideRows,
  se as encodeGridSnapshotsToGifBlob,
  ue as sampleGridsAnimationFrames
};
//# sourceMappingURL=pixel-grids-ui.js.map
