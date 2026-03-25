import { jsxs as ve, Fragment as xe, jsx as q0 } from "react/jsx-runtime";
import { useState as p0, useRef as o0, useMemo as $0, useEffect as J0, forwardRef as Me, useCallback as B0 } from "react";
function Q(n) {
  return Math.min(1, Math.max(0, n));
}
function be(n, a) {
  return Math.round(Math.min(n, a) * 0.04);
}
function we(n) {
  if (typeof document > "u") return { r: 255, g: 255, b: 255 };
  const a = document.createElement("canvas");
  a.width = 1, a.height = 1;
  const e = a.getContext("2d");
  if (!e) return { r: 255, g: 255, b: 255 };
  e.fillStyle = "#ffffff", e.fillStyle = n;
  const i = String(e.fillStyle).trim();
  if (i.startsWith("#")) {
    const f = i.slice(1);
    if (f.length === 3) {
      const s = Number.parseInt(f[0] + f[0], 16), g = Number.parseInt(f[1] + f[1], 16), o = Number.parseInt(f[2] + f[2], 16);
      return { r: s, g, b: o };
    }
    if (f.length === 6) {
      const s = Number.parseInt(f.slice(0, 2), 16), g = Number.parseInt(f.slice(2, 4), 16), o = Number.parseInt(f.slice(4, 6), 16);
      return { r: s, g, b: o };
    }
  }
  const l = i.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (l) {
    const f = Math.round(Number(l[1])), s = Math.round(Number(l[2])), g = Math.round(Number(l[3]));
    return {
      r: Math.min(255, Math.max(0, f)),
      g: Math.min(255, Math.max(0, s)),
      b: Math.min(255, Math.max(0, g))
    };
  }
  return { r: 255, g: 255, b: 255 };
}
async function Fe(n) {
  const a = new Image();
  return a.decoding = "async", a.crossOrigin = "anonymous", a.src = n, await a.decode(), await createImageBitmap(a);
}
function N0(n, a, e, i, l) {
  if (typeof document > "u" || !n.complete || !n.naturalWidth) {
    const d = e, w = new Uint8ClampedArray(a * d), F = i.mode === "color" ? new Uint8ClampedArray(a * d * 3) : void 0;
    return { rows: a, cols: e, stripCols: d, intensity: w, rgb: F };
  }
  const f = 12, s = Math.min(1400, Math.max(e * f, 240)), g = Math.min(1400, Math.max(a * f, 240));
  let o;
  l ? ((!l.canvas || l.w !== s || l.h !== g) && (l.canvas = document.createElement("canvas"), l.canvas.width = s, l.canvas.height = g, l.w = s, l.h = g), o = l.canvas) : (o = document.createElement("canvas"), o.width = s, o.height = g);
  const p = o.getContext("2d", { willReadFrequently: !0 });
  if (!p)
    return { rows: a, cols: e, stripCols: e, intensity: new Uint8ClampedArray(a * e), rgb: void 0 };
  p.clearRect(0, 0, s, g);
  const h = n.naturalWidth, t = n.naturalHeight;
  let r = 0, m = 0, c = s, u = g;
  if (i.fit !== "stretch" && h > 0 && t > 0) {
    const d = i.fit === "contain" ? Math.min(s / h, g / t) : Math.max(s / h, g / t);
    c = h * d, u = t * d, r = (s - c) / 2, m = (g - u) / 2;
  }
  r = Math.round(r), m = Math.round(m), c = Math.round(c), u = Math.round(u), p.imageSmoothingEnabled = !0, p.imageSmoothingQuality = "high", p.drawImage(n, r, m, c, u);
  const y = p.getImageData(0, 0, s, g).data;
  return te(y, s, g, a, e, i);
}
function ee(n, a, e, i) {
  const l = e, f = new Uint8ClampedArray(a * l), s = i.mode === "color" ? new Uint8ClampedArray(a * l * 3) : void 0;
  if (typeof document > "u") return { rows: a, cols: e, stripCols: l, intensity: f, rgb: s };
  const g = 12, o = Math.min(1400, Math.max(e * g, 240)), p = Math.min(1400, Math.max(a * g, 240)), h = document.createElement("canvas");
  h.width = o, h.height = p;
  const t = h.getContext("2d", { willReadFrequently: !0 });
  if (!t) return { rows: a, cols: e, stripCols: l, intensity: f, rgb: s };
  t.clearRect(0, 0, o, p), t.imageSmoothingEnabled = !0, t.imageSmoothingQuality = "high";
  const r = n.width, m = n.height;
  let c = 0, u = 0, y = o, d = p;
  if (i.fit !== "stretch" && r > 0 && m > 0) {
    const F = Math.min(o / r, p / m), R = Math.max(o / r, p / m), x = i.fit === "contain" ? F : R;
    y = r * x, d = m * x, c = (o - y) / 2, u = (p - d) / 2;
  }
  c = Math.round(c), u = Math.round(u), y = Math.round(y), d = Math.round(d), t.drawImage(n, c, u, y, d);
  const w = t.getImageData(0, 0, o, p).data;
  return te(w, o, p, a, e, i);
}
function Re(n) {
  let a = 0, e = 0;
  for (let i = 0; i < n.length - 3; i += 16) {
    const l = n[i] / 255, f = n[i + 1] / 255, s = n[i + 2] / 255, g = n[i + 3] / 255;
    a += g * (0.2126 * l + 0.7152 * f + 0.0722 * s), e += 1;
  }
  return e > 0 ? a / e : 0.5;
}
function te(n, a, e, i, l, f) {
  const s = l, g = new Uint8ClampedArray(i * s), o = f.mode === "color" ? new Uint8ClampedArray(i * s * 3) : void 0, p = a / l, h = e / i, t = Math.max(2, Math.min(10, Math.floor(f.samples))), r = Q(f.threshold), m = Re(n), c = Q(0.45 * r + 0.55 * m), u = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  for (let y = 0; y < i; y++)
    for (let d = 0; d < l; d++) {
      let w = 0, F = 0, R = 0, x = 0, B = 0;
      for (let v = 0; v < t; v++)
        for (let b = 0; b < t; b++) {
          const T = (d + (b + 0.5) / t) * p, E = (y + (v + 0.5) / t) * h, L = Math.min(a - 1, Math.max(0, Math.floor(T))), N = (Math.min(e - 1, Math.max(0, Math.floor(E))) * a + L) * 4, H = n[N] / 255, W = n[N + 1] / 255, O = n[N + 2] / 255, z = n[N + 3] / 255, $ = 0.2126 * H + 0.7152 * W + 0.0722 * O;
          w += z * $, F += z, o && (R += z * H, x += z * W, B += z * O);
        }
      let S = w / (t * t);
      f.invert && (S = 1 - S);
      const M = y * s + d;
      if (f.mode === "binary") {
        let v = c;
        if (f.dither === "bayer4") {
          const b = u[y & 3][d & 3] / 16;
          v = Q(c + (b - 0.5) * 0.24);
        }
        g[M] = S >= v ? 255 : 0;
      } else if (f.mode === "mono") {
        let b = Q((S - (c - 0.3)) / 0.6);
        if (f.dither === "bayer4") {
          const T = u[y & 3][d & 3] / 16;
          b = Q(b + (T - 0.5) * 0.12);
        }
        g[M] = Math.round(Math.pow(b * b * (3 - 2 * b), 1.35) * 255);
      } else {
        const v = Math.max(1e-3, r);
        let b = Q(S / v);
        if (f.dither === "bayer4") {
          const T = u[y & 3][d & 3] / 16;
          b = Q(b + (T - 0.5) * 0.18);
        }
        g[M] = Math.round(Math.pow(b, 0.72) * 255);
      }
      if (o) {
        const v = F > 1e-6 ? F : 1, b = M * 3;
        o[b] = Math.round(Q(R / v) * 255), o[b + 1] = Math.round(Q(x / v) * 255), o[b + 2] = Math.round(Q(B / v) * 255);
      }
    }
  return { rows: i, cols: l, stripCols: s, intensity: g, rgb: o };
}
function Se(n, a, e) {
  let i = n * 131 + a * 17 + e * 521 | 0;
  return i = (i ^ i >>> 9) * 2246822507, (i >>> 0 & 65535) / 65535 * 0.92 + 0.05;
}
function Ie(n, a) {
  const e = n.getContext("2d");
  if (!e) return () => {
  };
  const i = a.width ?? a.size, l = a.height ?? a.size, f = be(i, l), s = Math.max(
    0,
    Math.min(a.contentPadding ?? f, Math.min(i, l) * 0.22)
  ), g = Math.max(1, Math.floor(window.devicePixelRatio || 1));
  n.width = Math.floor(i * g), n.height = Math.floor(l * g), n.style.width = `${i}px`, n.style.height = `${l}px`, e.setTransform(g, 0, 0, g, 0, 0);
  const o = i / 2, p = l / 2, h = i * 0.49, t = l * 0.49, r = Math.max(1, h - s), m = Math.max(1, t - s), c = Math.max(1, i - s * 2), u = Math.max(1, l - s * 2), y = c / a.cols, d = u / a.rows, w = Math.min(y, d), R = w * 0.2, x = Math.max(0.25, (y - R) / 2), B = Math.max(0.25, (d - R) / 2), M = (w - R) / 2 * 2, v = we(a.pixelColor), b = 0.08, T = 0.92, E = { r: 26, g: 26, b: 26 }, L = e.createRadialGradient(
    o,
    p,
    Math.min(h, t) * 0.1,
    o,
    p,
    Math.max(h, t) * 1.2
  );
  L.addColorStop(0, "#0c0c0c"), L.addColorStop(1, "#050505");
  const t0 = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, N = (C, G, I, k, n0) => {
    const q = Math.max(0, Math.min(n0, Math.min(I, k) / 2));
    if (e.beginPath(), typeof e.roundRect == "function") {
      e.roundRect(
        C,
        G,
        I,
        k,
        q
      );
      return;
    }
    e.moveTo(C + q, G), e.lineTo(C + I - q, G), e.quadraticCurveTo(C + I, G, C + I, G + q), e.lineTo(C + I, G + k - q), e.quadraticCurveTo(C + I, G + k, C + I - q, G + k), e.lineTo(C + q, G + k), e.quadraticCurveTo(C, G + k, C, G + k - q), e.lineTo(C, G + q), e.quadraticCurveTo(C, G, C + q, G);
  };
  let H = 0;
  const W = performance.now(), {
    baseFrame: O,
    imageFrame: z,
    imageFrames: $,
    imageFrameDelaysMs: X,
    gifImage: K,
    imageFrameOpts: V,
    gifFps: Z = 15,
    rows: A,
    cols: U,
    shape: j,
    cornerRadius: ae,
    pixelShape: Ne,
    scroll: ie,
    scrollSpeed: oe
  } = a, D0 = !!$?.length, G0 = !!(K && V), P0 = Math.max(1, Math.min(30, Z ?? 15)), se = 1e3 / P0, ce = Math.round(1e3 / P0);
  let y0 = null, R0 = 0, S0 = !1;
  const U0 = { canvas: null, w: 0, h: 0 }, le = A * U, r0 = j === "circle" ? (() => {
    const C = new Float32Array(le);
    let G = 0;
    for (let I = 0; I < A; I++)
      for (let k = 0; k < U; k++) {
        const n0 = s + (k + 0.5) * y, q = s + (I + 0.5) * d, I0 = n0 - o, x0 = q - p, s0 = Math.sqrt(
          (I0 / r) ** 2 + (x0 / m) ** 2
        );
        C[G] = s0 > 1 ? -1 : Q((1 - s0) / 0.18), G++;
      }
    return C;
  })() : null, ue = `rgb(${E.r},${E.g},${E.b})`, de = `rgb(${v.r},${v.g},${v.b})`, T0 = 2, v0 = !!a.textEntranceRollBand && !t0 ? Math.max(
    450,
    Math.min(2200, a.textEntranceRollBandMs ?? 950)
  ) : 0, fe = (C, G) => {
    e.beginPath(), e.ellipse(C, G, x, B, 0, 0, Math.PI * 2), e.fill();
  }, k0 = (C) => {
    const G = a.pixelShape;
    let I;
    if (D0 && $?.length) {
      const _ = C - W, D = Math.floor(_ / se) % $.length;
      I = $[D] ?? $[0];
    } else G0 && K && V ? (S0 ? (y0 = N0(
      K,
      A,
      U,
      V,
      U0
    ), R0 = C, S0 = !1) : y0 === null ? (y0 = N0(
      K,
      A,
      U,
      V,
      U0
    ), R0 = C) : C - R0 >= ce && (S0 = !0), I = y0 ?? O) : I = z ?? O;
    const k = !z && !$?.length, n0 = C - W, q = !k || v0 <= 0 ? 1 : Math.min(1, n0 / v0), I0 = Math.floor(n0 / 42), x0 = q * (A + T0), s0 = k && ie && !t0 && I.stripCols > I.cols, me = (C - W) / 1e3;
    let c0;
    s0 ? c0 = Math.floor(me * oe) : k && I.stripCols > I.cols ? c0 = Math.floor((I.stripCols - I.cols) / 2) : c0 = 0, e.clearRect(0, 0, i, l), e.save(), j === "circle" ? (e.beginPath(), typeof e.ellipse == "function" ? e.ellipse(o, p, h, t, 0, 0, Math.PI * 2) : e.arc(o, p, Math.min(h, t), 0, Math.PI * 2), e.clip()) : (N(0.5, 0.5, i - 1, l - 1, ae), e.clip()), e.fillStyle = L, e.fillRect(0, 0, i, l);
    const M0 = I.stripCols, C0 = !!I.rgb, E0 = (_, D, Y) => q >= 1 || Y < x0 - T0 ? _ : Y < x0 ? Se(D, Y, I0) : 0, L0 = (_, D, Y, a0) => {
      if (G === "circle")
        fe(Y, a0);
      else if (k) {
        const l0 = s + _ * y, u0 = s + D * d, d0 = _ < U - 1 ? y : c - (U - 1) * y, i0 = D < A - 1 ? d : u - (A - 1) * d, b0 = l0 + R / 2, w0 = u0 + R / 2, F0 = Math.max(0.5, d0 - R), f0 = Math.max(0.5, i0 - R);
        e.fillRect(b0, w0, F0, f0);
      } else
        e.fillRect(Y - M / 2, a0 - M / 2, M, M);
    };
    if (!C0) {
      e.fillStyle = ue;
      for (let _ = 0; _ < A; _++)
        for (let D = 0; D < U; D++) {
          const Y = _ * U + D;
          if (r0 && r0[Y] < 0) continue;
          const a0 = s + (D + 0.5) * y, l0 = s + (_ + 0.5) * d, u0 = (D + c0) % M0, d0 = _ * M0 + u0, i0 = (I.intensity[d0] ?? 0) / 255;
          E0(i0, D, _) >= 0.01 || L0(D, _, a0, l0);
        }
    }
    e.globalAlpha = 1;
    for (let _ = 0; _ < A; _++)
      for (let D = 0; D < U; D++) {
        const Y = _ * U + D;
        if (r0 && r0[Y] < 0) continue;
        const a0 = r0 ? r0[Y] : 1, l0 = s + (D + 0.5) * y, u0 = s + (_ + 0.5) * d, d0 = (D + c0) % M0, i0 = _ * M0 + d0, b0 = (I.intensity[i0] ?? 0) / 255, w0 = E0(b0, D, _);
        if (!C0 && w0 < 0.01) continue;
        const F0 = (b + (T - b) * w0) * (0.65 + 0.35 * a0);
        if (C0) {
          const f0 = i0 * 3, ge = I.rgb[f0], pe = I.rgb[f0 + 1], ye = I.rgb[f0 + 2];
          e.fillStyle = `rgba(${ge},${pe},${ye},${F0})`;
        } else
          e.fillStyle = de, e.globalAlpha = F0;
        L0(D, _, l0, u0), e.globalAlpha = 1;
      }
    e.restore();
    const he = k && v0 > 0 && n0 < v0;
    (s0 || D0 || G0 || he) && (H = requestAnimationFrame(k0));
  };
  return k0(W), () => {
    H && cancelAnimationFrame(H);
  };
}
function _0(n, a) {
  if (n === a) return !0;
  if (n.rows !== a.rows || n.cols !== a.cols || n.stripCols !== a.stripCols) return !1;
  const e = n.intensity, i = a.intensity;
  if (e.length !== i.length) return !1;
  for (let l = 0; l < e.length; l++)
    if (e[l] !== i[l]) return !1;
  return !0;
}
function Ce(n, a) {
  if (a === null) return null;
  if (n === null || n.length !== a.length) return a;
  for (let e = 0; e < n.length; e++)
    if (!_0(n[e], a[e])) return a;
  return n;
}
var J = {}, A0 = {}, e0 = {}, W0;
function ne() {
  if (W0) return e0;
  W0 = 1, Object.defineProperty(e0, "__esModule", {
    value: !0
  }), e0.loop = e0.conditional = e0.parse = void 0;
  var n = function i(l, f) {
    var s = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {}, g = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : s;
    if (Array.isArray(f))
      f.forEach(function(p) {
        return i(l, p, s, g);
      });
    else if (typeof f == "function")
      f(l, s, g, i);
    else {
      var o = Object.keys(f)[0];
      Array.isArray(f[o]) ? (g[o] = {}, i(l, f[o], s, g[o])) : g[o] = f[o](l, s, g, i);
    }
    return s;
  };
  e0.parse = n;
  var a = function(l, f) {
    return function(s, g, o, p) {
      f(s, g, o) && p(s, l, g, o);
    };
  };
  e0.conditional = a;
  var e = function(l, f) {
    return function(s, g, o, p) {
      for (var h = [], t = s.pos; f(s, g, o); ) {
        var r = {};
        if (p(s, l, g, r), s.pos === t)
          break;
        t = s.pos, h.push(r);
      }
      return h;
    };
  };
  return e0.loop = e, e0;
}
var P = {}, O0;
function re() {
  if (O0) return P;
  O0 = 1, Object.defineProperty(P, "__esModule", {
    value: !0
  }), P.readBits = P.readArray = P.readUnsigned = P.readString = P.peekBytes = P.readBytes = P.peekByte = P.readByte = P.buildStream = void 0;
  var n = function(t) {
    return {
      data: t,
      pos: 0
    };
  };
  P.buildStream = n;
  var a = function() {
    return function(t) {
      return t.data[t.pos++];
    };
  };
  P.readByte = a;
  var e = function() {
    var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0;
    return function(r) {
      return r.data[r.pos + t];
    };
  };
  P.peekByte = e;
  var i = function(t) {
    return function(r) {
      return r.data.subarray(r.pos, r.pos += t);
    };
  };
  P.readBytes = i;
  var l = function(t) {
    return function(r) {
      return r.data.subarray(r.pos, r.pos + t);
    };
  };
  P.peekBytes = l;
  var f = function(t) {
    return function(r) {
      return Array.from(i(t)(r)).map(function(m) {
        return String.fromCharCode(m);
      }).join("");
    };
  };
  P.readString = f;
  var s = function(t) {
    return function(r) {
      var m = i(2)(r);
      return t ? (m[1] << 8) + m[0] : (m[0] << 8) + m[1];
    };
  };
  P.readUnsigned = s;
  var g = function(t, r) {
    return function(m, c, u) {
      for (var y = typeof r == "function" ? r(m, c, u) : r, d = i(t), w = new Array(y), F = 0; F < y; F++)
        w[F] = d(m);
      return w;
    };
  };
  P.readArray = g;
  var o = function(t, r, m) {
    for (var c = 0, u = 0; u < m; u++)
      c += t[r + u] && Math.pow(2, m - u - 1);
    return c;
  }, p = function(t) {
    return function(r) {
      for (var m = a()(r), c = new Array(8), u = 0; u < 8; u++)
        c[7 - u] = !!(m & 1 << u);
      return Object.keys(t).reduce(function(y, d) {
        var w = t[d];
        return w.length ? y[d] = o(c, w.index, w.length) : y[d] = c[w.index], y;
      }, {});
    };
  };
  return P.readBits = p, P;
}
var z0;
function Be() {
  return z0 || (z0 = 1, (function(n) {
    Object.defineProperty(n, "__esModule", {
      value: !0
    }), n.default = void 0;
    var a = ne(), e = re(), i = {
      blocks: function(r) {
        for (var m = 0, c = [], u = r.data.length, y = 0, d = (0, e.readByte)()(r); d !== m && d; d = (0, e.readByte)()(r)) {
          if (r.pos + d >= u) {
            var w = u - r.pos;
            c.push((0, e.readBytes)(w)(r)), y += w;
            break;
          }
          c.push((0, e.readBytes)(d)(r)), y += d;
        }
        for (var F = new Uint8Array(y), R = 0, x = 0; x < c.length; x++)
          F.set(c[x], R), R += c[x].length;
        return F;
      }
    }, l = (0, a.conditional)({
      gce: [{
        codes: (0, e.readBytes)(2)
      }, {
        byteSize: (0, e.readByte)()
      }, {
        extras: (0, e.readBits)({
          future: {
            index: 0,
            length: 3
          },
          disposal: {
            index: 3,
            length: 3
          },
          userInput: {
            index: 6
          },
          transparentColorGiven: {
            index: 7
          }
        })
      }, {
        delay: (0, e.readUnsigned)(!0)
      }, {
        transparentColorIndex: (0, e.readByte)()
      }, {
        terminator: (0, e.readByte)()
      }]
    }, function(t) {
      var r = (0, e.peekBytes)(2)(t);
      return r[0] === 33 && r[1] === 249;
    }), f = (0, a.conditional)({
      image: [{
        code: (0, e.readByte)()
      }, {
        descriptor: [{
          left: (0, e.readUnsigned)(!0)
        }, {
          top: (0, e.readUnsigned)(!0)
        }, {
          width: (0, e.readUnsigned)(!0)
        }, {
          height: (0, e.readUnsigned)(!0)
        }, {
          lct: (0, e.readBits)({
            exists: {
              index: 0
            },
            interlaced: {
              index: 1
            },
            sort: {
              index: 2
            },
            future: {
              index: 3,
              length: 2
            },
            size: {
              index: 5,
              length: 3
            }
          })
        }]
      }, (0, a.conditional)({
        lct: (0, e.readArray)(3, function(t, r, m) {
          return Math.pow(2, m.descriptor.lct.size + 1);
        })
      }, function(t, r, m) {
        return m.descriptor.lct.exists;
      }), {
        data: [{
          minCodeSize: (0, e.readByte)()
        }, i]
      }]
    }, function(t) {
      return (0, e.peekByte)()(t) === 44;
    }), s = (0, a.conditional)({
      text: [{
        codes: (0, e.readBytes)(2)
      }, {
        blockSize: (0, e.readByte)()
      }, {
        preData: function(r, m, c) {
          return (0, e.readBytes)(c.text.blockSize)(r);
        }
      }, i]
    }, function(t) {
      var r = (0, e.peekBytes)(2)(t);
      return r[0] === 33 && r[1] === 1;
    }), g = (0, a.conditional)({
      application: [{
        codes: (0, e.readBytes)(2)
      }, {
        blockSize: (0, e.readByte)()
      }, {
        id: function(r, m, c) {
          return (0, e.readString)(c.blockSize)(r);
        }
      }, i]
    }, function(t) {
      var r = (0, e.peekBytes)(2)(t);
      return r[0] === 33 && r[1] === 255;
    }), o = (0, a.conditional)({
      comment: [{
        codes: (0, e.readBytes)(2)
      }, i]
    }, function(t) {
      var r = (0, e.peekBytes)(2)(t);
      return r[0] === 33 && r[1] === 254;
    }), p = [
      {
        header: [{
          signature: (0, e.readString)(3)
        }, {
          version: (0, e.readString)(3)
        }]
      },
      {
        lsd: [{
          width: (0, e.readUnsigned)(!0)
        }, {
          height: (0, e.readUnsigned)(!0)
        }, {
          gct: (0, e.readBits)({
            exists: {
              index: 0
            },
            resolution: {
              index: 1,
              length: 3
            },
            sort: {
              index: 4
            },
            size: {
              index: 5,
              length: 3
            }
          })
        }, {
          backgroundColorIndex: (0, e.readByte)()
        }, {
          pixelAspectRatio: (0, e.readByte)()
        }]
      },
      (0, a.conditional)({
        gct: (0, e.readArray)(3, function(t, r) {
          return Math.pow(2, r.lsd.gct.size + 1);
        })
      }, function(t, r) {
        return r.lsd.gct.exists;
      }),
      // content frames
      {
        frames: (0, a.loop)([l, g, o, f, s], function(t) {
          var r = (0, e.peekByte)()(t);
          return r === 33 || r === 44;
        })
      }
    ], h = p;
    n.default = h;
  })(A0)), A0;
}
var m0 = {}, j0;
function Ae() {
  if (j0) return m0;
  j0 = 1, Object.defineProperty(m0, "__esModule", {
    value: !0
  }), m0.deinterlace = void 0;
  var n = function(e, i) {
    for (var l = new Array(e.length), f = e.length / i, s = function(m, c) {
      var u = e.slice(c * i, (c + 1) * i);
      l.splice.apply(l, [m * i, i].concat(u));
    }, g = [0, 4, 2, 1], o = [8, 8, 4, 2], p = 0, h = 0; h < 4; h++)
      for (var t = g[h]; t < f; t += o[h])
        s(t, p), p++;
    return l;
  };
  return m0.deinterlace = n, m0;
}
var h0 = {}, H0;
function _e() {
  if (H0) return h0;
  H0 = 1, Object.defineProperty(h0, "__esModule", {
    value: !0
  }), h0.lzw = void 0;
  var n = function(e, i, l) {
    var f = 4096, s = -1, g = l, o, p, h, t, r, m, c, S, u, y, B, d, M, v, T, b, w = new Array(l), F = new Array(f), R = new Array(f), x = new Array(f + 1);
    for (d = e, p = 1 << d, r = p + 1, o = p + 2, c = s, t = d + 1, h = (1 << t) - 1, u = 0; u < p; u++)
      F[u] = 0, R[u] = u;
    var B, S, M, v, b, T;
    for (B = S = M = v = b = T = 0, y = 0; y < g; ) {
      if (v === 0) {
        if (S < t) {
          B += i[T] << S, S += 8, T++;
          continue;
        }
        if (u = B & h, B >>= t, S -= t, u > o || u == r)
          break;
        if (u == p) {
          t = d + 1, h = (1 << t) - 1, o = p + 2, c = s;
          continue;
        }
        if (c == s) {
          x[v++] = R[u], c = u, M = u;
          continue;
        }
        for (m = u, u == o && (x[v++] = M, u = c); u > p; )
          x[v++] = R[u], u = F[u];
        M = R[u] & 255, x[v++] = M, o < f && (F[o] = c, R[o] = M, o++, (o & h) === 0 && o < f && (t++, h += o)), c = m;
      }
      v--, w[b++] = x[v], y++;
    }
    for (y = b; y < g; y++)
      w[y] = 0;
    return w;
  };
  return h0.lzw = n, h0;
}
var X0;
function De() {
  if (X0) return J;
  X0 = 1, Object.defineProperty(J, "__esModule", {
    value: !0
  }), J.decompressFrames = J.decompressFrame = J.parseGIF = void 0;
  var n = f(Be()), a = ne(), e = re(), i = Ae(), l = _e();
  function f(h) {
    return h && h.__esModule ? h : { default: h };
  }
  var s = function(t) {
    var r = new Uint8Array(t);
    return (0, a.parse)((0, e.buildStream)(r), n.default);
  };
  J.parseGIF = s;
  var g = function(t) {
    for (var r = t.pixels.length, m = new Uint8ClampedArray(r * 4), c = 0; c < r; c++) {
      var u = c * 4, y = t.pixels[c], d = t.colorTable[y] || [0, 0, 0];
      m[u] = d[0], m[u + 1] = d[1], m[u + 2] = d[2], m[u + 3] = y !== t.transparentIndex ? 255 : 0;
    }
    return m;
  }, o = function(t, r, m) {
    if (!t.image) {
      console.warn("gif frame does not have associated image.");
      return;
    }
    var c = t.image, u = c.descriptor.width * c.descriptor.height, y = (0, l.lzw)(c.data.minCodeSize, c.data.blocks, u);
    c.descriptor.lct.interlaced && (y = (0, i.deinterlace)(y, c.descriptor.width));
    var d = {
      pixels: y,
      dims: {
        top: t.image.descriptor.top,
        left: t.image.descriptor.left,
        width: t.image.descriptor.width,
        height: t.image.descriptor.height
      }
    };
    return c.descriptor.lct && c.descriptor.lct.exists ? d.colorTable = c.lct : d.colorTable = r, t.gce && (d.delay = (t.gce.delay || 10) * 10, d.disposalType = t.gce.extras.disposal, t.gce.extras.transparentColorGiven && (d.transparentIndex = t.gce.transparentColorIndex)), m && (d.patch = g(d)), d;
  };
  J.decompressFrame = o;
  var p = function(t, r) {
    return t.frames.filter(function(m) {
      return m.image;
    }).map(function(m) {
      return o(m, t.gct, r);
    });
  };
  return J.decompressFrames = p, J;
}
var Y0 = De();
function Ge(n) {
  return /\.gif(\?|$)/i.test(n);
}
function Pe(n) {
  return n.startsWith("blob:");
}
function Ue(n) {
  return n.startsWith("data:");
}
function g0(n) {
  return Pe(n) || Ue(n);
}
async function Te(n, a, e, i) {
  const l = await fetch(n);
  if (!l.ok) throw new Error(`Failed to fetch GIF: ${l.status}`);
  const f = await l.arrayBuffer();
  let s, g;
  try {
    s = Y0.parseGIF(f), g = Y0.decompressFrames(s, !0);
  } catch {
    return { frames: [], delaysMs: [] };
  }
  const o = s.lsd?.width ?? 0, p = s.lsd?.height ?? 0, h = s.lsd?.backgroundColorIndex ?? 0, t = s.gct ?? [];
  if (typeof document > "u" || g.length === 0 || o <= 0 || p <= 0)
    return { frames: [], delaysMs: [] };
  const r = document.createElement("canvas");
  r.width = o, r.height = p;
  const m = r.getContext("2d", { willReadFrequently: !0 });
  if (!m) return { frames: [], delaysMs: [] };
  const c = t.length > 0 && h >= 0 && h < t.length ? t[h] : null, u = [], y = [];
  let d = null, w = 0;
  for (let F = 0; F < g.length; F++)
    try {
      const R = g[F], { dims: x, patch: B, delay: S, disposalType: M } = R, v = x.width * x.height * 4;
      if (!B || B.length < v) continue;
      F === 0 ? (m.clearRect(0, 0, o, p), c && (m.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`, m.fillRect(0, 0, o, p))) : w === 2 ? (m.clearRect(0, 0, o, p), c && (m.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`, m.fillRect(0, 0, o, p))) : w === 3 && d && m.putImageData(d, 0, 0);
      const b = B.length === v ? new Uint8ClampedArray(B) : new Uint8ClampedArray(B.subarray(0, v)), T = new ImageData(
        b,
        x.width,
        x.height
      );
      m.putImageData(T, x.left, x.top), d = m.getImageData(0, 0, o, p), w = M ?? 0;
      const E = await createImageBitmap(r), L = ee(E, a, e, i);
      E.close(), u.push(L);
      const N = Math.min(50, Math.max(16, S ?? 0));
      y.push(N);
    } catch {
    }
  return { frames: u, delaysMs: y };
}
const Q0 = {
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "01010", "00100", "00100", "00100", "01010", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  // Cyrillic (uppercase). Lowercase is handled via toUpperCase().
  А: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  Б: ["11111", "10000", "10000", "11110", "10001", "10001", "11110"],
  В: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  Г: ["11111", "10000", "10000", "10000", "10000", "10000", "10000"],
  Д: ["00111", "01001", "01001", "01001", "01001", "11111", "10001"],
  Е: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  Ё: ["10101", "00000", "11111", "10000", "11110", "10000", "11111"],
  Ж: ["10101", "10101", "01110", "00100", "01110", "10101", "10101"],
  З: ["01110", "10001", "00001", "00110", "00001", "10001", "01110"],
  И: ["10001", "10011", "10101", "11001", "10001", "10001", "10001"],
  Й: ["01010", "10001", "10011", "10101", "11001", "10001", "10001"],
  К: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  Л: ["00111", "01001", "10001", "10001", "10001", "10001", "10001"],
  М: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  Н: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  О: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  П: ["11111", "10001", "10001", "10001", "10001", "10001", "10001"],
  Р: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  С: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  Т: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  У: ["10001", "10001", "01010", "00100", "00100", "00100", "01000"],
  Ф: ["01110", "10101", "10101", "01110", "00100", "00100", "00100"],
  Х: ["10001", "01010", "00100", "00100", "00100", "01010", "10001"],
  Ц: ["10001", "10001", "10001", "10001", "10001", "11111", "00001"],
  Ч: ["10001", "10001", "10001", "01111", "00001", "00001", "00001"],
  Ш: ["10101", "10101", "10101", "10101", "10101", "10101", "11111"],
  Щ: ["10101", "10101", "10101", "10101", "10101", "11111", "00001"],
  Ъ: ["11000", "01000", "01000", "01110", "01001", "01001", "01110"],
  Ы: ["10001", "10001", "10001", "11101", "10101", "10101", "11101"],
  Ь: ["10000", "10000", "10000", "11110", "10001", "10001", "11110"],
  Э: ["01110", "10001", "00001", "00111", "00001", "10001", "01110"],
  Ю: ["10011", "10101", "10101", "11101", "10101", "10101", "10011"],
  Я: ["01111", "10001", "10001", "01111", "00101", "01001", "10001"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00100", "00100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"]
};
function ke(n) {
  const a = n.rows, e = (n.text ?? "").toUpperCase(), i = 5 * n.scale, l = 7 * n.scale, f = i + n.letterSpacing, s = e.length > 0 ? e.length * f - n.letterSpacing : 0, g = Math.floor((a - l) / 2) + n.yOffset, o = s + n.gapCols, p = n.cols + 1;
  let h, t, r;
  n.noRepeat ? (h = n.cols, t = 1, r = () => Math.max(0, Math.round((n.cols - s) / 2))) : (h = o <= 0 ? p : Math.max(p, o * Math.ceil(p / o)), t = o <= 0 ? 1 : Math.ceil(h / o), r = (c) => c * o);
  const m = new Uint8ClampedArray(a * h);
  for (let c = 0; c < t; c++) {
    const u = r(c);
    for (let y = 0; y < e.length; y++) {
      const d = e[y], w = Q0[d] ?? Q0[" "], F = u + y * f;
      for (let R = 0; R < 7; R++)
        for (let x = 0; x < 5; x++)
          if (w[R][x] === "1")
            for (let B = 0; B < n.scale; B++)
              for (let S = 0; S < n.scale; S++) {
                const M = F + x * n.scale + S, v = g + R * n.scale + B;
                M >= 0 && M < h && v >= 0 && v < a && (m[v * h + M] = 255);
              }
    }
  }
  return { rows: a, cols: n.cols, stripCols: h, intensity: m };
}
const K0 = 6, V0 = "bayer4";
function Ee(n, a) {
  return n ?? (a ? "color" : "binary");
}
const Z0 = (n, a, e, i, l, f) => ({
  fit: n,
  threshold: a,
  samples: e,
  invert: i,
  dither: l,
  mode: f
});
function Le(n, a) {
  const {
    text: e,
    imageSrc: i,
    imageFit: l,
    imageThreshold: f,
    imageInvert: s,
    imageMode: g,
    imageColor: o,
    rows: p,
    cols: h,
    shape: t,
    scale: r,
    letterSpacing: m,
    scroll: c,
    textNoRepeat: u,
    scrollGap: y
  } = n, d = Ee(g, o), [w, F] = p0(null), [R, x] = p0(null), [B, S] = p0([]), M = o0(null), [v, b] = p0(!1), T = $0(
    () => i ? Z0(
      l,
      f,
      K0,
      s,
      V0,
      d
    ) : null,
    [
      i,
      l,
      f,
      s,
      d
    ]
  ), E = $0(
    () => ke({
      text: e,
      rows: p,
      cols: h,
      scale: r,
      letterSpacing: m,
      yOffset: t === "circle" ? -2 : 0,
      gapCols: y,
      noRepeat: u ?? !c
    }),
    [e, p, h, r, m, t, y, c, u]
  );
  J0(() => {
    let X = !1;
    if (!i || i.trim().length === 0) {
      F(null), x(null), S([]), M.current?.parentNode && M.current.remove(), M.current = null, b(!1);
      return;
    }
    M.current?.parentNode && M.current.remove(), M.current = null, b(!1), g0(i) && (F(null), x(null), S([]));
    const K = Z0(
      l,
      f,
      K0,
      s,
      V0,
      d
    ), V = () => {
      F(null), x(null), S([]);
      const A = new Image();
      i.startsWith("blob:") || (A.crossOrigin = "anonymous"), A.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;", document.body.appendChild(A), A.onload = () => {
        X ? A.remove() : (M.current = A, b(!0));
      }, A.onerror = () => {
        A.remove(), X || Z();
      }, A.src = i;
    }, Z = async () => {
      const A = await Fe(i);
      if (X) return;
      const U = ee(A, p, h, K);
      X || (F(U), x(null), S([]), M.current = null, b(!1));
    };
    return (async () => {
      try {
        if (Ge(i) || g0(i))
          try {
            const { frames: U, delaysMs: j } = await Te(
              i,
              p,
              h,
              K
            );
            if (X) return;
            U.length > 0 ? (x(U), S(j), F(U[0])) : g0(i) ? await Z() : V();
          } catch {
            g0(i) ? await Z() : V();
          }
        else
          await Z();
      } catch {
        X || (F(null), x(null), S([]));
      }
    })(), () => {
      X = !0, M.current?.parentNode && M.current.remove(), M.current = null, b(!1);
    };
  }, [
    i,
    p,
    h,
    l,
    f,
    s,
    d
  ]);
  const L = a?.liveGifImgRef?.current ?? null, N = L != null && g0(n.imageSrc ?? "") && L.complete && L.naturalWidth > 0 ? L : v ? M.current : null, H = o0(E);
  _0(H.current, E) || (H.current = E);
  const W = H.current, O = o0(null);
  w === null ? O.current = null : (O.current === null || !_0(O.current, w)) && (O.current = w);
  const z = O.current, $ = o0(null);
  return $.current = Ce(
    $.current,
    R
  ), {
    baseFrame: W,
    imageFrame: z,
    imageFrames: $.current,
    imageFrameDelaysMs: B,
    gifImage: N,
    imageFrameOpts: T
  };
}
function qe(n, a, e) {
  a.current = n, typeof e == "function" ? e(n) : e && "current" in e && (e.current = n);
}
const $e = Me(function({
  text: a = "WALID",
  imageSrc: e,
  imageFit: i = "contain",
  imageThreshold: l = 0.5,
  imageInvert: f = !1,
  imageMode: s,
  imageColor: g = !0,
  shape: o = "circle",
  size: p = 320,
  width: h,
  height: t,
  cornerRadius: r,
  contentPadding: m,
  rows: c = 64,
  cols: u = 64,
  pixelShape: y = "square",
  pixelColor: d = "#ffffff",
  scale: w = 2,
  letterSpacing: F = 2,
  scroll: R = !0,
  textNoRepeat: x,
  scrollSpeed: B = 12,
  scrollGap: S = 14,
  gifFps: M = 15,
  textEntranceRollBand: v = !1,
  textEntranceRollBandMs: b,
  className: T
}, E) {
  const L = o0(null), t0 = B0(
    (j) => {
      qe(j, L, E);
    },
    [E]
  ), N = o0(null), [, H] = p0(0), W = B0(() => {
    H((j) => j + 1);
  }, []), O = B0((j) => {
    N.current = j, W();
  }, [W]), z = o === "rect" ? r ?? 0 : r ?? 18, $ = w, { baseFrame: X, imageFrame: K, imageFrames: V, imageFrameDelaysMs: Z, gifImage: A, imageFrameOpts: U } = Le(
    {
      text: a,
      imageSrc: e,
      imageFit: i,
      imageThreshold: l,
      imageInvert: f,
      imageMode: s,
      imageColor: g,
      rows: c,
      cols: u,
      shape: o,
      scale: $,
      letterSpacing: F,
      scroll: R,
      textNoRepeat: x,
      scrollGap: S
    },
    e?.startsWith("blob:") || e?.startsWith("data:") ? { liveGifImgRef: N } : void 0
  );
  return J0(() => {
    const j = L.current;
    if (j)
      return Ie(j, {
        size: p,
        width: h,
        height: t,
        contentPadding: m,
        rows: c,
        cols: u,
        shape: o,
        cornerRadius: z,
        pixelShape: y,
        pixelColor: d,
        baseFrame: X,
        imageFrame: K,
        imageFrames: V,
        imageFrameDelaysMs: Z,
        gifImage: A ?? null,
        imageFrameOpts: U ?? null,
        gifFps: M,
        scroll: R,
        scrollSpeed: B,
        textEntranceRollBand: v,
        textEntranceRollBandMs: b
      });
  }, [
    p,
    h,
    t,
    m,
    c,
    u,
    o,
    z,
    y,
    d,
    X,
    K,
    V,
    Z,
    A,
    U,
    M,
    R,
    B,
    S,
    w,
    v,
    b
  ]), /* @__PURE__ */ ve(xe, { children: [
    (e?.startsWith("blob:") || e?.startsWith("data:")) && /* @__PURE__ */ q0(
      "img",
      {
        ref: O,
        src: e,
        alt: "",
        "aria-hidden": !0,
        onLoad: W,
        style: {
          position: "absolute",
          width: 2,
          height: 2,
          opacity: 0,
          pointerEvents: "none",
          left: -9999,
          top: 0
        }
      }
    ),
    /* @__PURE__ */ q0(
      "canvas",
      {
        ref: t0,
        className: T,
        "aria-label": "Dot matrix display",
        role: "img"
      }
    )
  ] });
});
$e.displayName = "DotMatrixDisplay";
export {
  $e as DotMatrixDisplay
};
//# sourceMappingURL=dot-matrix-display.js.map
