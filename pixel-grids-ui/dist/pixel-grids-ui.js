import { jsx as D } from "react/jsx-runtime";
import { useRef as I, useEffect as q, useState as rt, useMemo as W, useReducer as ct } from "react";
const ot = 8, st = 127, L = 16, v = (L - 8) / 2, it = 2, N = [0, 1, 2, 2, 1, 0, -1, -2], Y = 48, Q = 0, at = 3, lt = 2, X = 1, B = 10, ut = v + (8 - lt) / 2, V = 8, H = 9, ft = 4, j = (V + ft) * H, ht = L - V - (v + Q), K = 1, mt = -2, dt = [
  ht,
  K,
  mt,
  K
];
function Rt(t) {
  return dt[t % 4];
}
const pt = 120, U = 200, Mt = 400, Z = "#0a0a0a", z = "#1a1a1a", gt = "#ADFF2F";
function Et(t, o, n, e, c, r, i, s) {
  const a = (n + 0.5) * c, u = (o + 0.5) * r;
  t.fillStyle = e ?? z, t.beginPath(), t.ellipse(a, u, i, s, 0, 0, Math.PI * 2), t.fill();
}
function _t(t, o, n, e, c, r, i, s) {
  const a = n * c, u = o * r;
  t.fillStyle = Z, t.fillRect(a, u, c, r);
  const R = (n + 0.5) * c, h = (o + 0.5) * r;
  t.fillStyle = e ?? z, t.beginPath(), t.ellipse(R, h, i, s, 0, 0, Math.PI * 2), t.fill();
}
function At(t, o, n, e) {
  const c = o % n, r = (o - c) / n;
  for (let i = -1; i <= 1; i++)
    for (let s = -1; s <= 1; s++) {
      const a = r + i, u = c + s;
      a >= 0 && a < e && u >= 0 && u < n && t.add(a * n + u);
    }
}
function C({
  cols: t,
  rows: o,
  cellSize: n,
  pixelData: e,
  ariaLabel: c,
  incremental: r = !1,
  drawVersion: i = 0
}) {
  const s = I(null), a = I(null), u = I("");
  q(() => {
    const l = s.current;
    if (!l) return;
    const f = l.getContext("2d");
    if (!f) return;
    const m = t * n, p = o * n, M = Math.max(1, Math.floor(window.devicePixelRatio || 1)), g = `${t},${o},${n},${M}`, E = u.current !== g;
    u.current = g;
    const _ = m / t, b = p / o, T = Math.min(_, b) * 0.2, d = Math.max(0.25, (_ - T) / 2), S = Math.max(0.25, (b - T) / 2);
    if (E || !r || !a.current || a.current.length !== e.length) {
      l.width = m * M, l.height = p * M, l.style.width = `${m}px`, l.style.height = `${p}px`, f.setTransform(M, 0, 0, M, 0, 0), f.fillStyle = Z, f.fillRect(0, 0, m, p);
      for (let P = 0; P < o; P++)
        for (let x = 0; x < t; x++) {
          const $ = P * t + x;
          Et(f, P, x, e[$], _, b, d, S);
        }
      const A = a.current;
      if (!A || A.length !== e.length)
        a.current = e.slice();
      else
        for (let P = 0; P < e.length; P++) A[P] = e[P];
      return;
    }
    const F = a.current, G = /* @__PURE__ */ new Set();
    for (let A = 0; A < e.length; A++)
      e[A] !== F[A] && At(G, A, t, o);
    for (const A of G) {
      const P = Math.floor(A / t), x = A % t, $ = e[A] ?? null;
      _t(f, P, x, $, _, b, d, S), F[A] = $;
    }
  }, [t, o, n, e, r, i]);
  const R = t * n, h = o * n;
  return /* @__PURE__ */ D(
    "canvas",
    {
      ref: s,
      width: R,
      height: h,
      style: { display: "block" },
      "aria-label": c ?? `Сетка ${t}×${o}`,
      role: "img"
    }
  );
}
const It = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [2, 1]
], St = [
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
], Ft = [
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
], bt = [
  [3, 3],
  [3, 6],
  [4, 4],
  [4, 5],
  [5, 4],
  [5, 5],
  [6, 3],
  [6, 6]
], Ot = [
  [4, 4],
  [4, 5],
  [5, 4],
  [5, 5]
];
function Pt(t, o, n, e, c, r, i, s, a, u, R) {
  const h = u * L, l = R && R.length === h ? R : new Array(h);
  l.fill(null);
  for (const [f, m] of o) {
    const p = f - 1 + it, M = m - 1 + v + s;
    M >= 0 && M < L && p >= 0 && p < u && (l[M * u + p] = t);
  }
  if (i.forEach((f) => {
    const m = Rt(f.id), p = f.state === "alive" ? n : f.state === "exploding4" ? e : c;
    for (const [M, g] of p) {
      const E = f.col + (M - 1), _ = g - 1 + v + Q + m;
      _ >= 0 && _ < L && E >= 0 && E < u && (l[_ * u + E] = t);
    }
  }), r !== null)
    for (const [f, m] of It) {
      const p = r + f, M = ut + a + m;
      M >= 0 && M < L && p >= 0 && p < u && (l[M * u + p] = t);
    }
  return l;
}
function Lt(t) {
  return {
    blasterCol: B,
    blasterRowOffset: 0,
    invaders: [{ id: 0, col: t, state: "alive" }],
    spaceshipPhase: 0,
    frameSeq: 0
  };
}
function wt(t, o = 1) {
  const [n, e] = rt(() => Lt(t)), c = I(n);
  c.current = n;
  const r = I(1), i = I([]), s = I(null), a = I(0), u = I(0), R = I(0), h = I(0);
  return q(() => {
    let l;
    const f = Math.max(0.1, Math.min(o, 10)), m = () => {
      if (document.hidden) {
        l = requestAnimationFrame(m);
        return;
      }
      const p = Date.now(), M = c.current;
      let g = [...M.invaders], E = M.blasterCol, _ = M.blasterRowOffset, b = M.spaceshipPhase;
      const y = i.current;
      for (const d of y) {
        const S = p - d.hitAt;
        S >= U / f ? (g = g.filter((O) => O.id !== d.hitId), s.current = {
          at: d.hitAt + Mt / f,
          rowOffset: N[d.spaceshipPhaseAtHit]
        }) : S >= pt / f && (g = g.map(
          (O) => O.id === d.hitId ? { ...O, state: "exploding5" } : O
        ));
      }
      i.current = y.filter(
        (d) => p - d.hitAt < U / f
      );
      const w = s.current;
      for (w && p >= w.at && (E = B, _ = w.rowOffset, s.current = null), R.current += f; R.current >= Y; )
        R.current -= Y, b = (b + 1) % N.length;
      for (u.current += f; u.current >= j; ) {
        u.current -= j;
        const d = r.current++;
        g = [...g, { id: d, col: t, state: "alive" }];
      }
      for (a.current += f; a.current >= H; )
        a.current -= H, g = g.map((d) => d.state === "alive" ? { ...d, col: d.col - 1 } : d).filter((d) => d.col + V >= 0);
      if (E !== null) {
        let d = E;
        for (h.current += f; h.current >= X; ) {
          h.current -= X;
          const S = d + 1 > t ? B : d + 1, O = g.find(
            (F) => F.state === "alive" && S + at > F.col && S < F.col + V
          );
          if (O) {
            E = null, g = g.map(
              (F) => F.id === O.id ? { ...F, state: "exploding4" } : F
            ), i.current.push({
              hitId: O.id,
              hitAt: p,
              spaceshipPhaseAtHit: b
            });
            break;
          }
          d = S, E = S;
        }
      } else
        h.current = 0;
      const T = {
        blasterCol: E,
        blasterRowOffset: _,
        invaders: g,
        spaceshipPhase: b,
        frameSeq: M.frameSeq + 1
      };
      c.current = T, e(T), l = requestAnimationFrame(m);
    };
    return l = requestAnimationFrame(m), () => cancelAnimationFrame(l);
  }, [t, o]), n;
}
function jt({
  cellSize: t = 12,
  pixelColor: o = gt,
  wideCols: n = st,
  animationSpeed: e = 1,
  className: c
}) {
  const r = I([]), { blasterCol: i, blasterRowOffset: s, invaders: a, spaceshipPhase: u, frameSeq: R } = wt(n, e), h = N[u], l = W(() => {
    const p = n * L;
    return r.current.length !== p && (r.current = new Array(p)), Pt(
      o,
      St,
      Ft,
      bt,
      Ot,
      i,
      a,
      h,
      s,
      n,
      r.current
    );
  }, [
    o,
    i,
    a,
    h,
    s,
    n,
    R
  ]), f = n * t, m = L * t;
  return /* @__PURE__ */ D(
    "div",
    {
      className: c,
      style: {
        display: "flex",
        flexDirection: "column",
        gap: ot,
        width: "max-content"
      },
      role: "group",
      "aria-label": `Пиксельные инвейдеры, сетка ${n}×${L}`,
      children: /* @__PURE__ */ D(
        "div",
        {
          style: {
            width: f,
            height: m,
            background: "transparent",
            borderRadius: 0,
            overflow: "auto"
          },
          children: /* @__PURE__ */ D(
            C,
            {
              cols: n,
              rows: L,
              cellSize: t,
              pixelData: l,
              incremental: !0,
              drawVersion: R,
              ariaLabel: `Анимация инвейдеров ${n}×${L}`
            }
          )
        }
      )
    }
  );
}
const tt = 24, Tt = 0.4, xt = 0.11, Dt = { r: 184, g: 233, b: 134 };
function yt(t) {
  return Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
}
function Gt(t) {
  const o = t.trim();
  if (o.startsWith("#")) {
    const e = o.slice(1);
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
  const n = o.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  return n ? {
    r: Math.round(Number(n[1])),
    g: Math.round(Number(n[2])),
    b: Math.round(Number(n[3]))
  } : { ...Dt };
}
function $t(t) {
  const { r: o, g: n, b: e } = Gt(t), c = (u) => Math.max(0, Math.min(255, u | 0)), r = c(o), i = c(n), s = c(e);
  return {
    bright: t.trim().startsWith("#") && t.trim().length <= 7 ? t.trim() : `rgb(${r},${i},${s})`,
    mid: `rgba(${r},${i},${s},${Tt})`,
    ghost: `rgba(${r},${i},${s},${xt})`
  };
}
function J(t, o, n, e) {
  const c = (n ^ e) >>> 0;
  let r = Math.imul(t ^ c & 65535, 2654435761) ^ Math.imul(o ^ c >>> 16, 2246822507) ^ Math.imul(c, 3266489909) ^ Math.imul(e >>> 0, 461845907);
  return r ^= r >>> 16, r = Math.imul(r, 2146121005), r ^= r >>> 15, r = Math.imul(r, 2221713035), r ^= r >>> 16, (r >>> 0) / 4294967296;
}
function nt(t, o, n) {
  const e = o >>> 0;
  let c = t * 17 + Math.imul(e & 65535, 7919) + Math.imul(e >>> 16, 5039) + n * 31 | 0;
  return c = (c ^ c >>> 8) * 2654435761, (c >>> 0 & 65535) / 65535;
}
function vt(t) {
  return Math.max(2.5, Math.min(6, t * 0.07 + 1.5));
}
function k(t, o, n, e, c, r) {
  const i = o + 0.5;
  if (i >= n)
    return c.ghost;
  const s = n - i;
  if (s > r)
    return c.bright;
  const a = J(t, o, e, 1369153071), u = J(t, o, e, 3081060033);
  return s > r * 0.45 ? a < 0.035 ? c.ghost : u < 0.4 ? c.mid : c.bright : a < 0.07 ? c.ghost : u < 0.52 ? c.mid : c.bright;
}
function et(t) {
  return Math.min(5, Math.max(1, t * 0.05));
}
function Vt(t, o, n, e, c) {
  for (let r = 0; r < o; r++)
    for (let i = 0; i < n; i++)
      t[r * n + i] = i < e ? c : null;
}
function Wt(t, o, n, e, c, r) {
  const i = Math.floor(r / tt), s = et(n);
  for (let a = 0; a < o; a++) {
    const u = (nt(a, i, n) - 0.5) * 2 * s, R = e + u, h = Math.min(n, Math.max(0, Math.floor(R + 1e-9)));
    for (let l = 0; l < n; l++)
      t[a * n + l] = l < h ? c : null;
  }
}
function Nt(t, o, n, e, c, r) {
  const i = (Math.imul(Math.floor(e * 100), 1009) ^ Math.imul(n, 1663) ^ Math.imul(o, 3037)) >>> 0;
  for (let s = 0; s < o; s++)
    for (let a = 0; a < n; a++) {
      const u = i + s * 4091 + a * 1021 >>> 0;
      t[s * n + a] = k(s, a, e, u, c, r);
    }
}
function Bt(t, o, n, e, c) {
  const r = (Math.imul(n, 7919) ^ Math.imul(o, 5039)) >>> 0;
  for (let i = 0; i < o; i++)
    for (let s = 0; s < n; s++) {
      const a = r + i * 2657 + s * 911 >>> 0;
      t[i * n + s] = k(i, s, n + 0.5, a, e, c);
    }
}
function Ht(t, o, n, e, c, r, i) {
  const s = Math.floor(i / tt), a = (Math.imul(s, 1103515245) ^ Math.imul(i >>> 2, 2654435761) ^ Math.imul(n, 1597334677)) >>> 0, u = et(n);
  for (let R = 0; R < o; R++) {
    const h = (nt(R, s, n) - 0.5) * 2 * u, l = e + h;
    for (let f = 0; f < n; f++) {
      const m = a + R * 5027 + f * 1729 >>> 0;
      t[R * n + f] = k(R, f, l, m, c, r);
    }
  }
}
function qt(t) {
  const {
    displayValue: o,
    safeRows: n,
    safeCols: e,
    fillColor: c,
    tiers: r,
    tipGlitchTiers: i,
    loading: s,
    loadingLoop: a,
    loadingGlitchFrame: u
  } = t, h = o / 100 * e, l = new Array(n * e), f = vt(e);
  if (!i) {
    if (!s) {
      const m = Math.min(e, Math.round(h));
      return Vt(l, n, e, m, c), l;
    }
    if (!a && o >= 100) {
      for (let m = 0; m < n * e; m++)
        l[m] = c;
      return l;
    }
    return Wt(l, n, e, h, c, u), l;
  }
  return s ? !a && o >= 100 ? (Bt(l, n, e, r, f), l) : (Ht(l, n, e, h, r, f, u), l) : (Nt(l, n, e, h, r, f), l);
}
function kt(t, o) {
  return {
    value: o.value,
    glitchFrame: (t.glitchFrame + 1) % 1e6
  };
}
function Kt({
  value: t,
  rows: o,
  cols: n,
  cellSize: e = 12,
  fillColor: c = "#b8e986",
  loading: r = !1,
  loadingDuration: i = 4e3,
  loadingLoop: s = !0,
  tipGlitchTiers: a = !0,
  className: u,
  "aria-label": R
}) {
  const h = Math.max(1, Math.floor(o)), l = Math.max(1, Math.floor(n)), f = Math.max(1, Math.floor(e)), m = W(() => $t(c), [c]), [p, M] = ct(kt, {
    value: 0,
    glitchFrame: 0
  }), g = I(null), E = I(0);
  q(() => {
    if (!r) return;
    const T = Math.max(100, i), d = (S) => {
      g.current === null && (g.current = S);
      const O = S - g.current, F = Math.min(1, O / T), G = F * 100;
      M({ type: "tick", value: G }), F < 1 ? E.current = requestAnimationFrame(d) : s && (g.current = null, E.current = requestAnimationFrame(d));
    };
    return g.current = null, E.current = requestAnimationFrame(d), () => cancelAnimationFrame(E.current);
  }, [r, i, s]);
  const _ = r ? p.value : yt(t), b = p.glitchFrame, y = W(
    () => qt({
      displayValue: _,
      safeRows: h,
      safeCols: l,
      fillColor: c,
      tiers: m,
      tipGlitchTiers: a,
      loading: r,
      loadingLoop: s,
      loadingGlitchFrame: b
    }),
    [
      _,
      h,
      l,
      c,
      m,
      a,
      r,
      s,
      b
    ]
  ), w = R ?? `Progress ${Math.round(_)} percent`;
  return /* @__PURE__ */ D(
    "div",
    {
      className: u,
      style: { width: "max-content", lineHeight: 0 },
      role: "progressbar",
      "aria-valuenow": Math.round(_),
      "aria-busy": r && (s || _ < 100),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-label": w,
      children: /* @__PURE__ */ D(
        C,
        {
          cols: l,
          rows: h,
          cellSize: f,
          pixelData: y,
          ariaLabel: w,
          incremental: !0
        }
      )
    }
  );
}
export {
  jt as PixelInvaders,
  Kt as PixelProgressBar
};
//# sourceMappingURL=pixel-grids-ui.js.map
