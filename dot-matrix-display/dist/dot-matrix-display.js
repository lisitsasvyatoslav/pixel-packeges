import { jsxs as Tn, Fragment as Ln, jsx as Ue } from "react/jsx-runtime";
import { useRef as Ct, useState as oe, useEffect as Pe, useMemo as Ne, forwardRef as _n, useCallback as ve, useImperativeHandle as kn } from "react";
const mn = {
  maxSide: 2048,
  maxPixels: 2048 * 2048
}, Gn = {
  maxSide: 8192,
  maxPixels: 8192 * 8192
};
function On(t, n, e = mn) {
  if (!Number.isFinite(t) || !Number.isFinite(n) || t <= 0 || n <= 0)
    return { outW: 1, outH: 1 };
  let r = 1;
  const { maxSide: o, maxPixels: s } = e;
  t > o && (r = Math.min(r, o / t)), n > o && (r = Math.min(r, o / n)), t * n * r * r > s && (r = Math.min(r, Math.sqrt(s / (t * n))));
  const c = Math.max(1, Math.floor(t * r)), u = Math.max(1, Math.floor(n * r));
  return { outW: c, outH: u };
}
async function Ce(t, n, e, r = mn) {
  const o = On(n, e, r);
  if (o.outW === n && o.outH === e && n > 0 && e > 0)
    try {
      return await createImageBitmap(t);
    } catch {
    }
  if (typeof document > "u")
    return await createImageBitmap(t);
  const a = document.createElement("canvas"), c = a.getContext("2d", { willReadFrequently: !0 });
  if (!c)
    return await createImageBitmap(t);
  c.imageSmoothingEnabled = !0, c.imageSmoothingQuality = "high";
  let u = o.outW, h = o.outH;
  for (let l = 0; l < 12; l++) {
    a.width = u, a.height = h;
    try {
      return c.clearRect(0, 0, u, h), c.drawImage(t, 0, 0, u, h), await createImageBitmap(a);
    } catch {
      u = Math.max(1, Math.floor(u * 0.65)), h = Math.max(1, Math.floor(h * 0.65));
    }
  }
  throw new Error(
    "Не удалось выделить ImageBitmap: изображение слишком большое или нехватка памяти GPU. Попробуйте файл меньшего разрешения."
  );
}
function ft(t) {
  return Math.min(1, Math.max(0, t));
}
function xe(t, n, e, r) {
  const o = ft(t), s = Math.max(0.08, Math.min(4, n)), a = Math.max(
    Math.max(0, e) + 1e-5,
    Math.min(1, r)
  ), c = Math.max(0, Math.min(e, a - 1e-5)), u = Math.pow(o, s) * a;
  return u < c ? 0 : u;
}
function be(t, n) {
  return Math.round(Math.min(t, n) * 0.04);
}
function qt(t) {
  if (typeof document > "u") return { r: 255, g: 255, b: 255 };
  const n = document.createElement("canvas");
  n.width = 1, n.height = 1;
  const e = n.getContext("2d");
  if (!e) return { r: 255, g: 255, b: 255 };
  e.fillStyle = "#ffffff", e.fillStyle = t;
  const r = String(e.fillStyle).trim();
  if (r.startsWith("#")) {
    const s = r.slice(1);
    if (s.length === 3) {
      const a = Number.parseInt(s[0] + s[0], 16), c = Number.parseInt(s[1] + s[1], 16), u = Number.parseInt(s[2] + s[2], 16);
      return { r: a, g: c, b: u };
    }
    if (s.length === 6) {
      const a = Number.parseInt(s.slice(0, 2), 16), c = Number.parseInt(s.slice(2, 4), 16), u = Number.parseInt(s.slice(4, 6), 16);
      return { r: a, g: c, b: u };
    }
  }
  const o = r.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (o) {
    const s = Math.round(Number(o[1])), a = Math.round(Number(o[2])), c = Math.round(Number(o[3]));
    return {
      r: Math.min(255, Math.max(0, s)),
      g: Math.min(255, Math.max(0, a)),
      b: Math.min(255, Math.max(0, c))
    };
  }
  return { r: 255, g: 255, b: 255 };
}
const ye = 4096;
function Un(t) {
  if (typeof window > "u" || t.startsWith("blob:") || t.startsWith("data:")) return !1;
  try {
    return new URL(t, window.location.href).origin !== window.location.origin;
  } catch {
    return !1;
  }
}
async function Nn(t, n) {
  if (n?.aborted)
    throw new DOMException("Aborted", "AbortError");
  const e = new Image();
  if (e.decoding = "async", Un(t) && (e.crossOrigin = "anonymous"), e.src = t, await new Promise((r, o) => {
    const s = () => {
      e.removeEventListener("load", a), e.removeEventListener("error", c), n?.removeEventListener("abort", u);
    }, a = () => {
      s(), r();
    }, c = () => {
      s(), o(
        new Error(
          "Изображение не загрузилось или формат не поддерживается."
        )
      );
    }, u = () => {
      s(), o(new DOMException("Aborted", "AbortError"));
    };
    if (n?.addEventListener("abort", u), e.complete) {
      if (e.naturalWidth > 0 && e.naturalHeight > 0) {
        s(), r();
        return;
      }
      s(), o(
        new Error(
          "Не удалось декодировать изображение (битый кадр или нулевой размер)."
        )
      );
      return;
    }
    e.addEventListener("load", a, { once: !0 }), e.addEventListener("error", c, { once: !0 });
  }), n?.aborted)
    throw new DOMException("Aborted", "AbortError");
  if (e.naturalWidth <= 0 || e.naturalHeight <= 0)
    throw new Error(
      "Не удалось декодировать изображение. Попробуйте другой файл или URL."
    );
  try {
    await e.decode();
  } catch {
  }
  return e;
}
async function qn(t, n) {
  const e = await Nn(t, n?.signal);
  return Ce(e, e.naturalWidth, e.naturalHeight);
}
function qe(t, n, e, r, o) {
  if (typeof document > "u" || !t.complete || !t.naturalWidth) {
    const p = e, F = new Uint8ClampedArray(n * p), b = r.mode === "color" ? new Uint8ClampedArray(n * p * 3) : void 0;
    return { rows: n, cols: e, stripCols: p, intensity: F, rgb: b };
  }
  const s = 12, a = Math.min(ye, Math.max(e * s, 240)), c = Math.min(ye, Math.max(n * s, 240));
  let u;
  o ? ((!o.canvas || o.w !== a || o.h !== c) && (o.canvas = document.createElement("canvas"), o.canvas.width = a, o.canvas.height = c, o.w = a, o.h = c), u = o.canvas) : (u = document.createElement("canvas"), u.width = a, u.height = c);
  const h = u.getContext("2d", { willReadFrequently: !0 });
  if (!h)
    return { rows: n, cols: e, stripCols: e, intensity: new Uint8ClampedArray(n * e), rgb: void 0 };
  h.clearRect(0, 0, a, c);
  const l = t.naturalWidth, i = t.naturalHeight;
  let f = 0, y = 0, m = a, d = c;
  if (r.fit !== "stretch" && l > 0 && i > 0) {
    const p = r.fit === "contain" ? Math.min(a / l, c / i) : Math.max(a / l, c / i);
    m = l * p, d = i * p, f = (a - m) / 2, y = (c - d) / 2;
  }
  f = Math.round(f), y = Math.round(y), m = Math.round(m), d = Math.round(d), h.imageSmoothingEnabled = !0, h.imageSmoothingQuality = "high", h.drawImage(t, f, y, m, d);
  const g = h.getImageData(0, 0, a, c).data;
  return gn(g, a, c, n, e, r);
}
function De(t, n, e, r) {
  const o = e, s = new Uint8ClampedArray(n * o), a = r.mode === "color" ? new Uint8ClampedArray(n * o * 3) : void 0;
  if (typeof document > "u") return { rows: n, cols: e, stripCols: o, intensity: s, rgb: a };
  const c = 12, u = Math.min(ye, Math.max(e * c, 240)), h = Math.min(ye, Math.max(n * c, 240)), l = document.createElement("canvas");
  l.width = u, l.height = h;
  const i = l.getContext("2d", { willReadFrequently: !0 });
  if (!i) return { rows: n, cols: e, stripCols: o, intensity: s, rgb: a };
  i.clearRect(0, 0, u, h), i.imageSmoothingEnabled = !0, i.imageSmoothingQuality = "high";
  const f = t.width, y = t.height;
  let m = 0, d = 0, g = u, p = h;
  if (r.fit !== "stretch" && f > 0 && y > 0) {
    const b = Math.min(u / f, h / y), x = Math.max(u / f, h / y), $ = r.fit === "contain" ? b : x;
    g = f * $, p = y * $, m = (u - g) / 2, d = (h - p) / 2;
  }
  m = Math.round(m), d = Math.round(d), g = Math.round(g), p = Math.round(p), i.drawImage(t, m, d, g, p);
  const F = i.getImageData(0, 0, u, h).data;
  return gn(F, u, h, n, e, r);
}
function Hn(t) {
  let n = 0, e = 0;
  for (let r = 0; r < t.length - 3; r += 16) {
    const o = t[r] / 255, s = t[r + 1] / 255, a = t[r + 2] / 255, c = t[r + 3] / 255;
    n += c * (0.2126 * o + 0.7152 * s + 0.0722 * a), e += 1;
  }
  return e > 0 ? n / e : 0.5;
}
function gn(t, n, e, r, o, s) {
  const a = o, c = new Uint8ClampedArray(r * a), u = s.mode === "color" ? new Uint8ClampedArray(r * a * 3) : void 0, h = n / o, l = e / r, i = Math.max(2, Math.min(10, Math.floor(s.samples))), f = ft(s.threshold), y = Hn(t), m = ft(0.45 * f + 0.55 * y), d = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  for (let g = 0; g < r; g++)
    for (let p = 0; p < o; p++) {
      let F = 0, b = 0, x = 0, $ = 0, I = 0;
      for (let M = 0; M < i; M++)
        for (let A = 0; A < i; A++) {
          const v = (p + (A + 0.5) / i) * h, k = (g + (M + 0.5) / i) * l, G = Math.min(n - 1, Math.max(0, Math.floor(v))), O = (Math.min(e - 1, Math.max(0, Math.floor(k))) * n + G) * 4, U = t[O] / 255, N = t[O + 1] / 255, X = t[O + 2] / 255, Z = t[O + 3] / 255, tt = 0.2126 * U + 0.7152 * N + 0.0722 * X;
          F += Z * tt, b += Z, u && (x += Z * U, $ += Z * N, I += Z * X);
        }
      let w = F / (i * i);
      s.invert && (w = 1 - w);
      const E = g * a + p;
      if (s.mode === "binary") {
        let M = m;
        if (s.dither === "bayer4") {
          const A = d[g & 3][p & 3] / 16;
          M = ft(m + (A - 0.5) * 0.24);
        }
        c[E] = w >= M ? 255 : 0;
      } else if (s.mode === "mono")
        if (s.videoLinearLuma) {
          let M = ft(w);
          M = Math.pow(M, 0.88), c[E] = Math.round(M * 255);
        } else {
          let A = ft((w - (m - 0.3)) / 0.6);
          if (s.dither === "bayer4") {
            const v = d[g & 3][p & 3] / 16;
            A = ft(A + (v - 0.5) * 0.12);
          }
          c[E] = Math.round(Math.pow(A * A * (3 - 2 * A), 1.35) * 255);
        }
      else if (s.videoLinearLuma) {
        let M = ft(w);
        M = Math.pow(M, 0.88), c[E] = Math.round(M * 255);
      } else {
        const M = Math.max(1e-3, f);
        let A = ft(w / M);
        if (s.dither === "bayer4") {
          const v = d[g & 3][p & 3] / 16;
          A = ft(A + (v - 0.5) * 0.18);
        }
        c[E] = Math.round(Math.pow(A, 0.72) * 255);
      }
      if (u) {
        const M = b > 1e-6 ? b : 1, A = E * 3;
        u[A] = Math.round(ft(x / M) * 255), u[A + 1] = Math.round(ft($ / M) * 255), u[A + 2] = Math.round(ft(I / M) * 255);
      }
    }
  return { rows: r, cols: o, stripCols: a, intensity: c, rgb: u };
}
function Wn(t, n, e) {
  let r = t * 131 + n * 17 + e * 521 | 0;
  return r = (r ^ r >>> 9) * 2246822507, (r >>> 0 & 65535) / 65535 * 0.92 + 0.05;
}
function zn(t, n) {
  const e = t.getContext("2d");
  if (!e) return () => {
  };
  const r = n.width ?? n.size, o = n.height ?? n.size, s = be(r, o), a = Math.max(
    0,
    Math.min(n.contentPadding ?? s, Math.min(r, o) * 0.22)
  ), c = Math.max(1, Math.floor(window.devicePixelRatio || 1));
  t.width = Math.floor(r * c), t.height = Math.floor(o * c), t.style.width = `${r}px`, t.style.height = `${o}px`, e.setTransform(c, 0, 0, c, 0, 0);
  const u = r / 2, h = o / 2, l = r * 0.49, i = o * 0.49, f = Math.max(1, l - a), y = Math.max(1, i - a), m = Math.max(1, r - a * 2), d = Math.max(1, o - a * 2), g = m / n.cols, p = d / n.rows, F = Math.min(g, p), b = Math.max(
    0.04,
    Math.min(0.45, n.pixelGapRatio ?? 0.2)
  ), x = F * b, $ = Math.max(0.25, (g - x) / 2), I = Math.max(0.25, (p - x) / 2), E = (F - x) / 2 * 2, M = qt(n.pixelColor), A = 0.08, v = 0.92, k = { r: 26, g: 26, b: 26 }, R = (n.matrixBackgroundMode ?? "gradient") === "solid" ? (() => {
    const D = qt(
      n.matrixSolidBackgroundColor ?? "#000000"
    );
    return `rgb(${D.r},${D.g},${D.b})`;
  })() : (() => {
    const D = e.createRadialGradient(
      u,
      h,
      Math.min(l, i) * 0.1,
      u,
      h,
      Math.max(l, i) * 1.2
    );
    return D.addColorStop(0, "#0c0c0c"), D.addColorStop(1, "#050505"), D;
  })(), O = a + m / 2, U = a + d / 2, N = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, X = (D, j, H, nt, Tt) => {
    const St = Math.max(0, Math.min(Tt, Math.min(H, nt) / 2));
    if (e.beginPath(), typeof e.roundRect == "function") {
      e.roundRect(
        D,
        j,
        H,
        nt,
        St
      );
      return;
    }
    e.moveTo(D + St, j), e.lineTo(D + H - St, j), e.quadraticCurveTo(D + H, j, D + H, j + St), e.lineTo(D + H, j + nt - St), e.quadraticCurveTo(D + H, j + nt, D + H - St, j + nt), e.lineTo(D + St, j + nt), e.quadraticCurveTo(D, j + nt, D, j + nt - St), e.lineTo(D, j + St), e.quadraticCurveTo(D, j, D + St, j);
  };
  let Z = 0;
  const tt = performance.now(), {
    baseFrame: pt,
    imageFrame: xt,
    imageFrames: it,
    imageFrameDelaysMs: dt,
    gifImage: lt,
    imageFrameOpts: st,
    gifFps: Rt = 15,
    rows: rt,
    cols: L,
    shape: vt,
    cornerRadius: mt,
    pixelShape: yt,
    scroll: Mt,
    scrollSpeed: _,
    mapIntensityToDotRadius: S = !1,
    spotHalftoneSizeExponent: B = 0.5,
    spotHalftoneMinScale: T = 0.04,
    spotHalftoneMaxScale: q = 0.98,
    spotHalftoneIntensityFloor: V = 0,
    gridRotationDeg: K = 0,
    pendingImageDecode: bt = !1
  } = n, at = !!it?.length, $t = !!(lt && st), et = at && !!it?.length || $t || xt != null, gt = Math.max(1, Math.min(60, Rt ?? 15)), W = 1e3 / gt, It = Math.round(1e3 / gt);
  let Et = null, C = 0, P = !1;
  const z = { canvas: null, w: 0, h: 0 }, Q = rt * L, ot = vt === "circle" ? (() => {
    const D = new Float32Array(Q);
    let j = 0;
    for (let H = 0; H < rt; H++)
      for (let nt = 0; nt < L; nt++) {
        const Tt = a + (nt + 0.5) * g, St = a + (H + 0.5) * p, we = Tt - u, ie = St - h, Qt = Math.sqrt(
          (we / f) ** 2 + (ie / y) ** 2
        );
        D[j] = Qt > 1 ? -1 : ft((1 - Qt) / 0.18), j++;
      }
    return D;
  })() : null, wt = `rgb(${k.r},${k.g},${k.b})`, Y = `rgb(${M.r},${M.g},${M.b})`, Ft = 2, Pt = !!n.textEntranceRollBand && !N ? Math.max(
    450,
    Math.min(2200, n.textEntranceRollBandMs ?? 950)
  ) : 0, kt = (D, j) => {
    e.beginPath(), e.ellipse(D, j, $, I, 0, 0, Math.PI * 2), e.fill();
  }, Dt = (D) => {
    const j = n.pixelShape;
    let H;
    if (at && it?.length) {
      const ct = D - tt, ut = Math.floor(ct / W) % it.length;
      H = it[ut] ?? it[0];
    } else $t && lt && st ? (P ? (Et = qe(
      lt,
      rt,
      L,
      st,
      z
    ), C = D, P = !1) : Et === null ? (Et = qe(
      lt,
      rt,
      L,
      st,
      z
    ), C = D) : D - C >= It && (P = !0), H = Et ?? pt) : H = xt ?? pt;
    const nt = !et, Tt = D - tt, St = !nt || Pt <= 0 ? 1 : Math.min(1, Tt / Pt), we = Math.floor(Tt / 42), ie = St * (rt + Ft), Qt = nt && Mt && !N && H.stripCols > H.cols, Bn = (D - tt) / 1e3;
    let Zt;
    Qt ? Zt = Math.floor(Bn * _) : nt && H.stripCols > H.cols ? Zt = Math.floor((H.stripCols - H.cols) / 2) : Zt = 0, e.clearRect(0, 0, r, o), e.save(), vt === "circle" ? (e.beginPath(), typeof e.ellipse == "function" ? e.ellipse(u, h, l, i, 0, 0, Math.PI * 2) : e.arc(u, h, Math.min(l, i), 0, Math.PI * 2), e.clip()) : (X(0.5, 0.5, r - 1, o - 1, mt), e.clip()), e.fillStyle = R, e.fillRect(0, 0, r, o);
    const se = H.stripCols, ce = !!H.rgb, Le = (ct, ut, Bt) => St >= 1 || Bt < ie - Ft ? ct : Bt < ie ? Wn(ut, Bt, we) : 0, _e = S && !ce && !nt && (j === "circle" || j === "square"), ke = K * Math.PI / 180, Ge = !nt && Math.abs(ke) > 1e-6;
    Ge && (e.save(), e.translate(O, U), e.rotate(ke), e.translate(-O, -U));
    const Oe = (ct, ut, Bt, Ht) => {
      if (j === "circle")
        kt(Bt, Ht);
      else if (nt) {
        const Gt = a + ct * g, Ot = a + ut * p, Jt = ct < L - 1 ? g : m - (L - 1) * g, jt = ut < rt - 1 ? p : d - (rt - 1) * p, le = Gt + x / 2, Yt = Ot + x / 2, ue = Math.max(0.5, Jt - x), Wt = Math.max(0.5, jt - x);
        e.fillRect(le, Yt, ue, Wt);
      } else
        e.fillRect(Bt - E / 2, Ht - E / 2, E, E);
    };
    if (!ce && !_e) {
      e.fillStyle = wt;
      for (let ct = 0; ct < rt; ct++)
        for (let ut = 0; ut < L; ut++) {
          const Bt = ct * L + ut;
          if (ot && ot[Bt] < 0) continue;
          const Ht = a + (ut + 0.5) * g, Gt = a + (ct + 0.5) * p, Ot = (ut + Zt) % se, Jt = ct * se + Ot, jt = (H.intensity[Jt] ?? 0) / 255;
          Le(jt, ut, ct) >= 0.01 || Oe(ut, ct, Ht, Gt);
        }
    }
    e.globalAlpha = 1;
    for (let ct = 0; ct < rt; ct++)
      for (let ut = 0; ut < L; ut++) {
        const Bt = ct * L + ut;
        if (ot && ot[Bt] < 0) continue;
        const Ht = ot ? ot[Bt] : 1, Gt = a + (ut + 0.5) * g, Ot = a + (ct + 0.5) * p, Jt = (ut + Zt) % se, jt = ct * se + Jt, le = (H.intensity[jt] ?? 0) / 255, Yt = Le(le, ut, ct);
        if (!ce && Yt < 1e-3) continue;
        if (_e) {
          const Wt = ft(V);
          if (Yt < Wt) continue;
          const zt = xe(
            Yt,
            B,
            T,
            q
          ), fe = 1 * (0.65 + 0.35 * Ht);
          if (fe < 0.02 || zt <= 0) continue;
          if (e.fillStyle = Y, e.globalAlpha = fe, j === "circle") {
            if (e.beginPath(), typeof e.ellipse == "function")
              e.ellipse(Gt, Ot, $ * zt, I * zt, 0, 0, Math.PI * 2);
            else {
              const Ut = Math.min($, I) * zt;
              e.arc(Gt, Ot, Ut, 0, Math.PI * 2);
            }
            e.fill();
          } else {
            const Ut = E * zt;
            e.fillRect(Gt - Ut / 2, Ot - Ut / 2, Ut, Ut);
          }
          e.globalAlpha = 1;
          continue;
        }
        const ue = (A + (v - A) * Yt) * (0.65 + 0.35 * Ht);
        if (ce) {
          const Wt = jt * 3, zt = H.rgb[Wt], fe = H.rgb[Wt + 1], Ut = H.rgb[Wt + 2];
          e.fillStyle = `rgba(${zt},${fe},${Ut},${ue})`;
        } else
          e.fillStyle = Y, e.globalAlpha = ue;
        Oe(ut, ct, Gt, Ot), e.globalAlpha = 1;
      }
    Ge && e.restore(), e.restore();
    const Cn = nt && Pt > 0 && Tt < Pt, Dn = bt && Tt < 12e4;
    (Qt || at || $t || Cn || Dn) && (Z = requestAnimationFrame(Dt));
  };
  return Dt(tt), () => {
    Z && cancelAnimationFrame(Z);
  };
}
const Kt = { r: 26, g: 26, b: 26 }, Me = 0.08, pn = 0.92, yn = 1, Mn = 0.2, He = 2;
function J(t) {
  return Number(t.toFixed(2)).toString();
}
function ge(t, n, e) {
  const r = (o) => o.toString(16).padStart(2, "0");
  return `#${r(t)}${r(n)}${r(e)}`;
}
function Vn(t, n, e) {
  let r = t * 131 + n * 17 + e * 521 | 0;
  return r = (r ^ r >>> 9) * 2246822507, (r >>> 0 & 65535) / 65535 * 0.92 + 0.05;
}
function xn(t) {
  if (typeof document > "u") return "";
  const n = t.width ?? t.size, e = t.height ?? t.size, r = t.rows, o = t.cols, s = be(n, e), a = Math.max(
    0,
    Math.min(t.contentPadding ?? s, Math.min(n, e) * 0.22)
  ), c = n / 2, u = e / 2, h = n * 0.49, l = e * 0.49, i = Math.max(1, h - a), f = Math.max(1, l - a), y = Math.max(1, n - a * 2), m = Math.max(1, e - a * 2), d = y / o, g = m / r, p = Math.min(d, g), F = Math.max(
    0.04,
    Math.min(0.45, t.pixelGapRatio ?? Mn)
  ), b = p * F, x = Math.max(0.25, (d - b) / 2), $ = Math.max(0.25, (g - b) / 2), w = (p - b) / 2 * 2, E = qt(t.pixelColor), M = `rgb(${E.r},${E.g},${E.b})`, A = `rgb(${Kt.r},${Kt.g},${Kt.b})`, v = t.frame, k = v.stripCols, G = !!v.rgb, R = t.contentMode === "text", O = !!t.mapIntensityToDotRadius && !G && t.contentMode === "image" && (t.pixelShape === "circle" || t.pixelShape === "square"), U = a + y / 2, N = a + m / 2, X = t.spotHalftoneSizeExponent ?? 0.5, Z = t.spotHalftoneMinScale ?? 0.04, tt = t.spotHalftoneMaxScale ?? 0.98, pt = ft(
    t.spotHalftoneIntensityFloor ?? 0
  ), xt = t.gridRotationDeg ?? 0, it = !R && Math.abs(xt) > 1e-6, dt = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === !0, lt = R && t.textEntranceRollBand ? Math.max(450, Math.min(2200, t.textEntranceRollBandMs ?? 950)) : 0, st = (t.textExportElapsedSec ?? 0) * 1e3, Rt = !R || lt <= 0 ? 1 : Math.min(1, st / lt), rt = Math.floor(st / 42), L = Rt * (r + He), vt = R && !!t.scroll && !dt && v.stripCols > v.cols, mt = t.scrollSpeed ?? 12;
  let yt;
  vt ? yt = Math.floor((t.textExportElapsedSec ?? 0) * mt) : R && v.stripCols > v.cols ? yt = Math.floor((v.stripCols - v.cols) / 2) : yt = 0;
  const Mt = (C, P, z) => Rt >= 1 || z < L - He ? C : z < L ? Vn(P, z, rt) : 0, _ = r * o, S = t.shape === "circle" ? (() => {
    const C = new Array(_);
    let P = 0;
    for (let z = 0; z < r; z++)
      for (let Q = 0; Q < o; Q++) {
        const ot = a + (Q + 0.5) * d, wt = a + (z + 0.5) * g, Y = ot - c, Ft = wt - u, At = Math.sqrt(
          (Y / i) ** 2 + (Ft / f) ** 2
        );
        C[P] = At > 1 ? -1 : ft((1 - At) / 0.18), P++;
      }
    return C;
  })() : null, B = (C, P, z, Q, ot) => {
    if (t.pixelShape === "circle")
      C.push(
        `<ellipse cx="${Q}" cy="${ot}" rx="${x}" ry="${$}" fill="${A}"/>`
      );
    else if (R) {
      const wt = a + P * d, Y = a + z * g, Ft = P < o - 1 ? d : y - (o - 1) * d, At = z < r - 1 ? g : m - (r - 1) * g, Pt = wt + b / 2, kt = Y + b / 2, Dt = Math.max(0.5, Ft - b), D = Math.max(0.5, At - b);
      C.push(`<rect x="${Pt}" y="${kt}" width="${Dt}" height="${D}" fill="${A}"/>`);
    } else {
      const wt = Q - w / 2, Y = ot - w / 2;
      C.push(
        `<rect x="${wt}" y="${Y}" width="${w}" height="${w}" fill="${A}"/>`
      );
    }
  }, T = (C, P, z, Q, ot, wt) => {
    if (t.pixelShape === "circle")
      C.push(
        `<ellipse cx="${Q}" cy="${ot}" rx="${x}" ry="${$}" ${wt}/>`
      );
    else if (R) {
      const Y = a + P * d, Ft = a + z * g, At = P < o - 1 ? d : y - (o - 1) * d, Pt = z < r - 1 ? g : m - (r - 1) * g, kt = Y + b / 2, Dt = Ft + b / 2, D = Math.max(0.5, At - b), j = Math.max(0.5, Pt - b);
      C.push(`<rect x="${kt}" y="${Dt}" width="${D}" height="${j}" ${wt}/>`);
    } else {
      const Y = Q - w / 2, Ft = ot - w / 2;
      C.push(
        `<rect x="${Y}" y="${Ft}" width="${w}" height="${w}" ${wt}/>`
      );
    }
  }, q = `dm${Math.random().toString(36).slice(2, 10)}`, V = `${q}-clip`, K = `${q}-bg`, bt = t.matrixBackgroundMode ?? "gradient";
  let at;
  if (t.shape === "circle")
    at = `<ellipse cx="${c}" cy="${u}" rx="${h}" ry="${l}"/>`;
  else {
    const C = n - 1, P = e - 1, z = Math.max(
      0,
      Math.min(t.cornerRadius, Math.min(C, P) / 2)
    );
    at = `<rect x="0.5" y="0.5" width="${C}" height="${P}" rx="${z}" ry="${z}"/>`;
  }
  const $t = Math.max(h, l) * 1.2, et = qt(
    t.matrixSolidBackgroundColor ?? "#000000"
  ), gt = ge(et.r, et.g, et.b), W = [];
  W.push('<?xml version="1.0" encoding="UTF-8"?>'), W.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${e}" viewBox="0 0 ${n} ${e}" role="img" aria-label="Dot matrix display">`
  ), W.push("<defs>"), W.push(`<clipPath id="${V}">${at}</clipPath>`), bt !== "solid" && (W.push(
    `<radialGradient id="${K}" gradientUnits="userSpaceOnUse" cx="${c}" cy="${u}" r="${$t}">`
  ), W.push('<stop offset="0%" stop-color="#0c0c0c"/>'), W.push('<stop offset="100%" stop-color="#050505"/>'), W.push("</radialGradient>")), W.push("</defs>"), W.push(`<g clip-path="url(#${V})">`), W.push(
    bt === "solid" ? `<rect x="0" y="0" width="${n}" height="${e}" fill="${gt}"/>` : `<rect x="0" y="0" width="${n}" height="${e}" fill="url(#${K})"/>`
  ), it && W.push(
    `<g transform="rotate(${J(xt)} ${J(U)} ${J(N)})">`
  );
  const It = [];
  if (!G && !O)
    for (let C = 0; C < r; C++)
      for (let P = 0; P < o; P++) {
        const z = C * o + P;
        if (S && S[z] < 0) continue;
        const Q = a + (P + 0.5) * d, ot = a + (C + 0.5) * g, wt = (P + yt) % k, Y = C * k + wt, Ft = (v.intensity[Y] ?? 0) / 255;
        Mt(Ft, P, C) >= 0.01 || B(It, P, C, Q, ot);
      }
  It.length && W.push(`<g>${It.join("")}</g>`);
  const Et = [];
  for (let C = 0; C < r; C++)
    for (let P = 0; P < o; P++) {
      const z = C * o + P;
      if (S && S[z] < 0) continue;
      const Q = a + (P + 0.5) * d, ot = a + (C + 0.5) * g, wt = (P + yt) % k, Y = C * k + wt, Ft = (v.intensity[Y] ?? 0) / 255, At = Mt(Ft, P, C);
      if (!G && At < 1e-3) continue;
      const Pt = S ? S[z] : 1;
      if (O) {
        if (At < pt) continue;
        const D = xe(
          At,
          X,
          Z,
          tt
        );
        if (D <= 0) continue;
        const j = yn * (0.65 + 0.35 * Pt);
        if (j < 0.02) continue;
        if (t.pixelShape === "circle") {
          const H = x * D, nt = $ * D;
          Et.push(
            `<ellipse cx="${J(Q)}" cy="${J(ot)}" rx="${J(H)}" ry="${J(nt)}" fill="${M}" fill-opacity="${J(j)}"/>`
          );
        } else {
          const H = w * D, nt = Q - H / 2, Tt = ot - H / 2;
          Et.push(
            `<rect x="${J(nt)}" y="${J(Tt)}" width="${J(H)}" height="${J(H)}" fill="${M}" fill-opacity="${J(j)}"/>`
          );
        }
        continue;
      }
      const kt = (Me + (pn - Me) * At) * (0.65 + 0.35 * Pt);
      let Dt;
      if (G) {
        const D = Y * 3, j = v.rgb[D], H = v.rgb[D + 1], nt = v.rgb[D + 2];
        Dt = `fill="rgb(${j},${H},${nt})" fill-opacity="${kt}"`;
      } else
        Dt = `fill="${M}" fill-opacity="${kt}"`;
      T(Et, P, C, Q, ot, Dt);
    }
  return Et.length && W.push(`<g>${Et.join("")}</g>`), it && W.push("</g>"), W.push("</g>"), W.push("</svg>"), W.join("");
}
function Xn(t) {
  return xn({ ...t, contentMode: "image" });
}
function $e(t, n, e, r) {
  const o = J(t - e), s = J(t + e), a = J(n), c = J(e), u = J(r);
  return `M${o},${a}A${c},${u} 0 1 0 ${s},${a}A${c},${u} 0 1 0 ${o},${a}`;
}
function Fe(t, n, e) {
  const r = J(e);
  return `M${J(t)},${J(n)}h${r}v${r}h-${r}z`;
}
function We(t, n, e) {
  let r = t.get(n);
  r || (r = [], t.set(n, r)), r.push(e);
}
function ze(t) {
  if (typeof document > "u") return "";
  const n = t.width ?? t.size, e = t.height ?? t.size, r = t.rows, o = t.cols, s = be(n, e), a = Math.max(
    0,
    Math.min(t.contentPadding ?? s, Math.min(n, e) * 0.22)
  ), c = n / 2, u = e / 2, h = n * 0.49, l = e * 0.49, i = Math.max(1, h - a), f = Math.max(1, l - a), y = Math.max(1, n - a * 2), m = Math.max(1, e - a * 2), d = y / o, g = m / r, p = Math.min(d, g), F = Math.max(
    0.04,
    Math.min(0.45, t.pixelGapRatio ?? Mn)
  ), b = p * F, x = Math.max(0.25, (d - b) / 2), $ = Math.max(0.25, (g - b) / 2), w = (p - b) / 2 * 2, E = a + y / 2, M = a + m / 2, A = t.spotHalftoneSizeExponent ?? 0.5, v = t.spotHalftoneMinScale ?? 0.04, k = t.spotHalftoneMaxScale ?? 0.98, G = ft(
    t.spotHalftoneIntensityFloor ?? 0
  ), R = t.gridRotationDeg ?? 0, O = qt(t.pixelColor), U = ge(O.r, O.g, O.b), N = ge(Kt.r, Kt.g, Kt.b), X = t.frame, Z = X.stripCols, tt = !!X.rgb, xt = !!t.mapIntensityToDotRadius && !tt && (t.pixelShape === "circle" || t.pixelShape === "square"), it = t.includeOffPixels ?? !0, dt = t.includeOnPixels ?? !0, lt = t.allOffPixels ?? !1, st = 0, Rt = (B) => B, rt = r * o, L = t.shape === "circle" ? (() => {
    const B = new Array(rt);
    let T = 0;
    for (let q = 0; q < r; q++)
      for (let V = 0; V < o; V++) {
        const K = a + (V + 0.5) * d, bt = a + (q + 0.5) * g, at = K - c, $t = bt - u, et = Math.sqrt(
          (at / i) ** 2 + ($t / f) ** 2
        );
        B[T] = et > 1 ? -1 : ft((1 - et) / 0.18), T++;
      }
    return B;
  })() : null, vt = `fill="${N}"`, mt = /* @__PURE__ */ new Map();
  if (!tt && it && !xt)
    for (let B = 0; B < r; B++)
      for (let T = 0; T < o; T++) {
        const q = B * o + T;
        if (L && L[q] < 0) continue;
        const V = a + (T + 0.5) * d, K = a + (B + 0.5) * g;
        if (!lt) {
          const at = (T + st) % Z, $t = B * Z + at, et = (X.intensity[$t] ?? 0) / 255;
          if (Rt(et) >= 0.01) continue;
        }
        const bt = t.pixelShape === "circle" ? $e(V, K, x, $) : Fe(V - w / 2, K - w / 2, w);
        We(mt, vt, bt);
      }
  const yt = /* @__PURE__ */ new Map(), Mt = [];
  if (dt)
    for (let B = 0; B < r; B++)
      for (let T = 0; T < o; T++) {
        const q = B * o + T;
        if (L && L[q] < 0) continue;
        const V = a + (T + 0.5) * d, K = a + (B + 0.5) * g, bt = (T + st) % Z, at = B * Z + bt, $t = (X.intensity[at] ?? 0) / 255, et = Rt($t);
        if (!tt && et < 1e-3) continue;
        const gt = L ? L[q] : 1;
        if (xt) {
          if (et < G) continue;
          const C = xe(
            et,
            A,
            v,
            k
          );
          if (C <= 0) continue;
          const P = yn * (0.65 + 0.35 * gt);
          if (P < 0.02) continue;
          if (t.pixelShape === "circle") {
            const z = x * C, Q = $ * C, ot = $e(V, K, z, Q);
            Mt.push(
              `<path fill="${U}" fill-opacity="${J(P)}" d="${ot}"/>`
            );
          } else {
            const z = w * C, Q = Fe(V - z / 2, K - z / 2, z);
            Mt.push(
              `<path fill="${U}" fill-opacity="${J(P)}" d="${Q}"/>`
            );
          }
          continue;
        }
        const W = (Me + (pn - Me) * et) * (0.65 + 0.35 * gt);
        let It;
        if (tt) {
          const C = at * 3, P = X.rgb[C], z = X.rgb[C + 1], Q = X.rgb[C + 2];
          It = `fill="${ge(P, z, Q)}" fill-opacity="${J(W)}"`;
        } else
          It = `fill="${U}" fill-opacity="${J(W)}"`;
        const Et = t.pixelShape === "circle" ? $e(V, K, x, $) : Fe(V - w / 2, K - w / 2, w);
        We(yt, It, Et);
      }
  const _ = [];
  if (mt.size) {
    const B = [...mt.keys()].sort();
    for (const T of B) {
      const q = mt.get(T);
      _.push(`<path ${T} d="${q.join("")}"/>`);
    }
  }
  if (yt.size) {
    const B = [...yt.keys()].sort();
    for (const T of B) {
      const q = yt.get(T);
      _.push(`<path ${T} d="${q.join("")}"/>`);
    }
  }
  Mt.length && _.push(Mt.join(""));
  let S = _.join("");
  return Math.abs(R) > 1e-6 && (S = `<g transform="rotate(${J(R)} ${J(E)} ${J(M)})">${S}</g>`), S;
}
var jn = { trailer: 59 };
function bn(t = 256) {
  let n = 0, e = new Uint8Array(t);
  return { get buffer() {
    return e.buffer;
  }, reset() {
    n = 0;
  }, bytesView() {
    return e.subarray(0, n);
  }, bytes() {
    return e.slice(0, n);
  }, writeByte(o) {
    r(n + 1), e[n] = o, n++;
  }, writeBytes(o, s = 0, a = o.length) {
    r(n + a);
    for (let c = 0; c < a; c++) e[n++] = o[c + s];
  }, writeBytesView(o, s = 0, a = o.byteLength) {
    r(n + a), e.set(o.subarray(s, s + a), n), n += a;
  } };
  function r(o) {
    var s = e.length;
    if (s >= o) return;
    var a = 1024 * 1024;
    o = Math.max(o, s * (s < a ? 2 : 1.125) >>> 0), s != 0 && (o = Math.max(o, 256));
    let c = e;
    e = new Uint8Array(o), n > 0 && e.set(c.subarray(0, n), 0);
  }
}
var Se = 12, Ve = 5003, Yn = [0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095, 8191, 16383, 32767, 65535];
function Kn(t, n, e, r, o = bn(512), s = new Uint8Array(256), a = new Int32Array(Ve), c = new Int32Array(Ve)) {
  let u = a.length, h = Math.max(2, r);
  s.fill(0), c.fill(0), a.fill(-1);
  let l = 0, i = 0, f = h + 1, y = f, m = !1, d = y, g = (1 << d) - 1, p = 1 << f - 1, F = p + 1, b = p + 2, x = 0, $ = e[0], I = 0;
  for (let M = u; M < 65536; M *= 2) ++I;
  I = 8 - I, o.writeByte(h), E(p);
  let w = e.length;
  for (let M = 1; M < w; M++)
    t: {
      let A = e[M], v = (A << Se) + $, k = A << I ^ $;
      if (a[k] === v) {
        $ = c[k];
        break t;
      }
      let G = k === 0 ? 1 : u - k;
      for (; a[k] >= 0; ) if (k -= G, k < 0 && (k += u), a[k] === v) {
        $ = c[k];
        break t;
      }
      E($), $ = A, b < 1 << Se ? (c[k] = b++, a[k] = v) : (a.fill(-1), b = p + 2, m = !0, E(p));
    }
  return E($), E(F), o.writeByte(0), o.bytesView();
  function E(M) {
    for (l &= Yn[i], i > 0 ? l |= M << i : l = M, i += d; i >= 8; ) s[x++] = l & 255, x >= 254 && (o.writeByte(x), o.writeBytesView(s, 0, x), x = 0), l >>= 8, i -= 8;
    if ((b > g || m) && (m ? (d = y, g = (1 << d) - 1, m = !1) : (++d, g = d === Se ? 1 << d : (1 << d) - 1)), M == F) {
      for (; i > 0; ) s[x++] = l & 255, x >= 254 && (o.writeByte(x), o.writeBytesView(s, 0, x), x = 0), l >>= 8, i -= 8;
      x > 0 && (o.writeByte(x), o.writeBytesView(s, 0, x), x = 0);
    }
  }
}
var Qn = Kn;
function wn(t, n, e) {
  return t << 8 & 63488 | n << 2 & 992 | e >> 3;
}
function vn(t, n, e, r) {
  return t >> 4 | n & 240 | (e & 240) << 4 | (r & 240) << 8;
}
function $n(t, n, e) {
  return t >> 4 << 8 | n & 240 | e >> 4;
}
function de(t, n, e) {
  return t < n ? n : t > e ? e : t;
}
function pe(t) {
  return t * t;
}
function Xe(t, n, e) {
  var r = 0, o = 1e100;
  let s = t[n], a = s.cnt;
  s.ac;
  let c = s.rc, u = s.gc, h = s.bc;
  for (var l = s.fw; l != 0; l = t[l].fw) {
    let f = t[l], y = f.cnt, m = a * y / (a + y);
    if (!(m >= o)) {
      var i = 0;
      i += m * pe(f.rc - c), !(i >= o) && (i += m * pe(f.gc - u), !(i >= o) && (i += m * pe(f.bc - h), !(i >= o) && (o = i, r = l)));
    }
  }
  s.err = o, s.nn = r;
}
function Re() {
  return { ac: 0, rc: 0, gc: 0, bc: 0, cnt: 0, nn: 0, fw: 0, bk: 0, tm: 0, mtm: 0, err: 0 };
}
function Zn(t, n) {
  let e = n === "rgb444" ? 4096 : 65536, r = new Array(e), o = t.length;
  if (n === "rgba4444") for (let s = 0; s < o; ++s) {
    let a = t[s], c = a >> 24 & 255, u = a >> 16 & 255, h = a >> 8 & 255, l = a & 255, i = vn(l, h, u, c), f = i in r ? r[i] : r[i] = Re();
    f.rc += l, f.gc += h, f.bc += u, f.ac += c, f.cnt++;
  }
  else if (n === "rgb444") for (let s = 0; s < o; ++s) {
    let a = t[s], c = a >> 16 & 255, u = a >> 8 & 255, h = a & 255, l = $n(h, u, c), i = l in r ? r[l] : r[l] = Re();
    i.rc += h, i.gc += u, i.bc += c, i.cnt++;
  }
  else for (let s = 0; s < o; ++s) {
    let a = t[s], c = a >> 16 & 255, u = a >> 8 & 255, h = a & 255, l = wn(h, u, c), i = l in r ? r[l] : r[l] = Re();
    i.rc += h, i.gc += u, i.bc += c, i.cnt++;
  }
  return r;
}
function Jn(t, n, e = {}) {
  let { format: r = "rgb565", clearAlpha: o = !0, clearAlphaColor: s = 0, clearAlphaThreshold: a = 0, oneBitAlpha: c = !1 } = e;
  if (!t || !t.buffer) throw new Error("quantize() expected RGBA Uint8Array data");
  if (!(t instanceof Uint8Array) && !(t instanceof Uint8ClampedArray)) throw new Error("quantize() expected RGBA Uint8Array data");
  let u = new Uint32Array(t.buffer), h = e.useSqrt !== !1, l = r === "rgba4444", i = Zn(u, r), f = i.length, y = f - 1, m = new Uint32Array(f + 1);
  for (var d = 0, g = 0; g < f; ++g) {
    let R = i[g];
    if (R != null) {
      var p = 1 / R.cnt;
      l && (R.ac *= p), R.rc *= p, R.gc *= p, R.bc *= p, i[d++] = R;
    }
  }
  pe(n) / d < 0.022 && (h = !1);
  for (var g = 0; g < d - 1; ++g) i[g].fw = g + 1, i[g + 1].bk = g, h && (i[g].cnt = Math.sqrt(i[g].cnt));
  h && (i[g].cnt = Math.sqrt(i[g].cnt));
  var F, b, x;
  for (g = 0; g < d; ++g) {
    Xe(i, g);
    var $ = i[g].err;
    for (b = ++m[0]; b > 1 && (x = b >> 1, !(i[F = m[x]].err <= $)); b = x) m[b] = F;
    m[b] = g;
  }
  var I = d - n;
  for (g = 0; g < I; ) {
    for (var w; ; ) {
      var E = m[1];
      if (w = i[E], w.tm >= w.mtm && i[w.nn].mtm <= w.tm) break;
      w.mtm == y ? E = m[1] = m[m[0]--] : (Xe(i, E), w.tm = g);
      var $ = i[E].err;
      for (b = 1; (x = b + b) <= m[0] && (x < m[0] && i[m[x]].err > i[m[x + 1]].err && x++, !($ <= i[F = m[x]].err)); b = x) m[b] = F;
      m[b] = E;
    }
    var M = i[w.nn], A = w.cnt, v = M.cnt, p = 1 / (A + v);
    l && (w.ac = p * (A * w.ac + v * M.ac)), w.rc = p * (A * w.rc + v * M.rc), w.gc = p * (A * w.gc + v * M.gc), w.bc = p * (A * w.bc + v * M.bc), w.cnt += M.cnt, w.mtm = ++g, i[M.bk].fw = M.fw, i[M.fw].bk = M.bk, M.mtm = y;
  }
  let k = [];
  var G = 0;
  for (g = 0; ; ++G) {
    let R = de(Math.round(i[g].rc), 0, 255), O = de(Math.round(i[g].gc), 0, 255), U = de(Math.round(i[g].bc), 0, 255), N = 255;
    l && (N = de(Math.round(i[g].ac), 0, 255), c && (N = N <= (typeof c == "number" ? c : 127) ? 0 : 255), o && N <= a && (R = O = U = s, N = 0));
    let X = l ? [R, O, U, N] : [R, O, U];
    if (tr(k, X) || k.push(X), (g = i[g].fw) == 0) break;
  }
  return k;
}
function tr(t, n) {
  for (let e = 0; e < t.length; e++) {
    let r = t[e], o = r[0] === n[0] && r[1] === n[1] && r[2] === n[2], s = r.length >= 4 && n.length >= 4 ? r[3] === n[3] : !0;
    if (o && s) return !0;
  }
  return !1;
}
function er(t, n, e = "rgb565") {
  if (!t || !t.buffer) throw new Error("quantize() expected RGBA Uint8Array data");
  if (!(t instanceof Uint8Array) && !(t instanceof Uint8ClampedArray)) throw new Error("quantize() expected RGBA Uint8Array data");
  if (n.length > 256) throw new Error("applyPalette() only works with 256 colors or less");
  let r = new Uint32Array(t.buffer), o = r.length, s = e === "rgb444" ? 4096 : 65536, a = new Uint8Array(o), c = new Array(s);
  if (e === "rgba4444") for (let u = 0; u < o; u++) {
    let h = r[u], l = h >> 24 & 255, i = h >> 16 & 255, f = h >> 8 & 255, y = h & 255, m = vn(y, f, i, l), d = m in c ? c[m] : c[m] = nr(y, f, i, l, n);
    a[u] = d;
  }
  else {
    let u = e === "rgb444" ? $n : wn;
    for (let h = 0; h < o; h++) {
      let l = r[h], i = l >> 16 & 255, f = l >> 8 & 255, y = l & 255, m = u(y, f, i), d = m in c ? c[m] : c[m] = rr(y, f, i, n);
      a[h] = d;
    }
  }
  return a;
}
function nr(t, n, e, r, o) {
  let s = 0, a = 1e100;
  for (let c = 0; c < o.length; c++) {
    let u = o[c], h = u[3], l = Xt(h - r);
    if (l > a) continue;
    let i = u[0];
    if (l += Xt(i - t), l > a) continue;
    let f = u[1];
    if (l += Xt(f - n), l > a) continue;
    let y = u[2];
    l += Xt(y - e), !(l > a) && (a = l, s = c);
  }
  return s;
}
function rr(t, n, e, r) {
  let o = 0, s = 1e100;
  for (let a = 0; a < r.length; a++) {
    let c = r[a], u = c[0], h = Xt(u - t);
    if (h > s) continue;
    let l = c[1];
    if (h += Xt(l - n), h > s) continue;
    let i = c[2];
    h += Xt(i - e), !(h > s) && (s = h, o = a);
  }
  return o;
}
function Xt(t) {
  return t * t;
}
function or(t = {}) {
  let { initialCapacity: n = 4096, auto: e = !0 } = t, r = bn(n), o = 5003, s = new Uint8Array(256), a = new Int32Array(o), c = new Int32Array(o), u = !1;
  return { reset() {
    r.reset(), u = !1;
  }, finish() {
    r.writeByte(jn.trailer);
  }, bytes() {
    return r.bytes();
  }, bytesView() {
    return r.bytesView();
  }, get buffer() {
    return r.buffer;
  }, get stream() {
    return r;
  }, writeHeader: h, writeFrame(l, i, f, y = {}) {
    let { transparent: m = !1, transparentIndex: d = 0, delay: g = 0, palette: p = null, repeat: F = 0, colorDepth: b = 8, dispose: x = -1 } = y, $ = !1;
    if (e ? u || ($ = !0, h(), u = !0) : $ = !!y.first, i = Math.max(0, Math.floor(i)), f = Math.max(0, Math.floor(f)), $) {
      if (!p) throw new Error("First frame must include a { palette } option");
      ir(r, i, f, p, b), je(r, p), F >= 0 && sr(r, F);
    }
    let I = Math.round(g / 10);
    ar(r, x, I, m, d);
    let w = !!p && !$;
    cr(r, i, f, w ? p : null), w && je(r, p), lr(r, l, i, f, b, s, a, c);
  } };
  function h() {
    Fn(r, "GIF89a");
  }
}
function ar(t, n, e, r, o) {
  t.writeByte(33), t.writeByte(249), t.writeByte(4), o < 0 && (o = 0, r = !1);
  var s, a;
  r ? (s = 1, a = 2) : (s = 0, a = 0), n >= 0 && (a = n & 7), a <<= 2, t.writeByte(0 | a | 0 | s), Nt(t, e), t.writeByte(o || 0), t.writeByte(0);
}
function ir(t, n, e, r, o = 8) {
  let s = 1, a = 0, c = Te(r.length) - 1, u = s << 7 | o - 1 << 4 | a << 3 | c;
  Nt(t, n), Nt(t, e), t.writeBytes([u, 0, 0]);
}
function sr(t, n) {
  t.writeByte(33), t.writeByte(255), t.writeByte(11), Fn(t, "NETSCAPE2.0"), t.writeByte(3), t.writeByte(1), Nt(t, n), t.writeByte(0);
}
function je(t, n) {
  let e = 1 << Te(n.length);
  for (let r = 0; r < e; r++) {
    let o = [0, 0, 0];
    r < n.length && (o = n[r]), t.writeByte(o[0]), t.writeByte(o[1]), t.writeByte(o[2]);
  }
}
function cr(t, n, e, r) {
  if (t.writeByte(44), Nt(t, 0), Nt(t, 0), Nt(t, n), Nt(t, e), r) {
    let o = 0, s = 0, a = Te(r.length) - 1;
    t.writeByte(128 | o | s | 0 | a);
  } else t.writeByte(0);
}
function lr(t, n, e, r, o = 8, s, a, c) {
  Qn(e, r, n, o, t, s, a, c);
}
function Nt(t, n) {
  t.writeByte(n & 255), t.writeByte(n >> 8 & 255);
}
function Fn(t, n) {
  for (var e = 0; e < n.length; e++) t.writeByte(n.charCodeAt(e));
}
function Te(t) {
  return Math.max(Math.ceil(Math.log2(t)), 1);
}
const Ee = { r: 26, g: 26, b: 26 }, Ye = 0.08, ur = 0.92;
function fr(t, n, e, r, o, s) {
  const a = Math.max(0, Math.min(s, Math.min(r, o) / 2));
  if (t.beginPath(), typeof t.roundRect == "function") {
    t.roundRect(n, e, r, o, a);
    return;
  }
  t.moveTo(n + a, e), t.lineTo(n + r - a, e), t.quadraticCurveTo(n + r, e, n + r, e + a), t.lineTo(n + r, e + o - a), t.quadraticCurveTo(n + r, e + o, n + r - a, e + o), t.lineTo(n + a, e + o), t.quadraticCurveTo(n, e + o, n, e + o - a), t.lineTo(n, e + a), t.quadraticCurveTo(n, e, n + a, e);
}
function Sn(t, n, e) {
  const r = n.width ?? n.size, o = n.height ?? n.size, s = n.rows, a = n.cols, c = be(r, o), u = Math.max(
    0,
    Math.min(n.contentPadding ?? c, Math.min(r, o) * 0.22)
  ), h = r / 2, l = o / 2, i = r * 0.49, f = o * 0.49, y = Math.max(1, i - u), m = Math.max(1, f - u), d = Math.max(1, r - u * 2), g = Math.max(1, o - u * 2), p = d / a, F = g / s, b = Math.min(p, F), x = Math.max(
    0.04,
    Math.min(0.45, n.pixelGapRatio ?? 0.2)
  ), $ = b * x, I = Math.max(0.25, (p - $) / 2), w = Math.max(0.25, (F - $) / 2), M = (b - $) / 2 * 2, A = qt(n.pixelColor), v = `rgb(${Ee.r},${Ee.g},${Ee.b})`, k = `rgb(${A.r},${A.g},${A.b})`, R = (n.matrixBackgroundMode ?? "gradient") === "solid" ? (() => {
    const _ = qt(
      n.matrixSolidBackgroundColor ?? "#000000"
    );
    return `rgb(${_.r},${_.g},${_.b})`;
  })() : (() => {
    const _ = t.createRadialGradient(
      h,
      l,
      Math.min(i, f) * 0.1,
      h,
      l,
      Math.max(i, f) * 1.2
    );
    return _.addColorStop(0, "#0c0c0c"), _.addColorStop(1, "#050505"), _;
  })(), O = u + d / 2, U = u + g / 2, N = n.spotHalftoneSizeExponent ?? 0.5, X = n.spotHalftoneMinScale ?? 0.04, Z = n.spotHalftoneMaxScale ?? 0.98, tt = ft(
    n.spotHalftoneIntensityFloor ?? 0
  ), pt = n.gridRotationDeg ?? 0, xt = s * a, it = n.shape, dt = it === "circle" ? (() => {
    const _ = new Float32Array(xt);
    let S = 0;
    for (let B = 0; B < s; B++)
      for (let T = 0; T < a; T++) {
        const q = u + (T + 0.5) * p, V = u + (B + 0.5) * F, K = q - h, bt = V - l, at = Math.sqrt(
          (K / y) ** 2 + (bt / m) ** 2
        );
        _[S] = at > 1 ? -1 : ft((1 - at) / 0.18), S++;
      }
    return _;
  })() : null, lt = e.stripCols, st = !!e.rgb, Rt = 0, rt = n.pixelShape, L = !!n.mapIntensityToDotRadius && !st && (rt === "circle" || rt === "square"), vt = (_, S) => {
    t.beginPath(), t.ellipse(_, S, I, w, 0, 0, Math.PI * 2), t.fill();
  }, mt = (_, S) => {
    rt === "circle" ? vt(_, S) : t.fillRect(_ - M / 2, S - M / 2, M, M);
  };
  t.setTransform(1, 0, 0, 1, 0, 0), t.clearRect(0, 0, r, o), t.save(), it === "circle" ? (t.beginPath(), typeof t.ellipse == "function" ? t.ellipse(h, l, i, f, 0, 0, Math.PI * 2) : t.arc(h, l, Math.min(i, f), 0, Math.PI * 2), t.clip()) : (fr(t, 0.5, 0.5, r - 1, o - 1, n.cornerRadius), t.clip()), t.fillStyle = R, t.fillRect(0, 0, r, o);
  const yt = pt * Math.PI / 180, Mt = Math.abs(yt) > 1e-6;
  if (Mt && (t.save(), t.translate(O, U), t.rotate(yt), t.translate(-O, -U)), !st && !L) {
    t.fillStyle = v;
    for (let _ = 0; _ < s; _++)
      for (let S = 0; S < a; S++) {
        const B = _ * a + S;
        if (dt && dt[B] < 0) continue;
        const T = u + (S + 0.5) * p, q = u + (_ + 0.5) * F, V = (S + Rt) % lt, K = _ * lt + V;
        (e.intensity[K] ?? 0) / 255 >= 0.01 || mt(T, q);
      }
  }
  t.globalAlpha = 1;
  for (let _ = 0; _ < s; _++)
    for (let S = 0; S < a; S++) {
      const B = _ * a + S;
      if (dt && dt[B] < 0) continue;
      const T = dt ? dt[B] : 1, q = u + (S + 0.5) * p, V = u + (_ + 0.5) * F, K = (S + Rt) % lt, bt = _ * lt + K, at = (e.intensity[bt] ?? 0) / 255;
      if (!st && at < 1e-3) continue;
      if (L) {
        if (at < tt) continue;
        const et = xe(
          at,
          N,
          X,
          Z
        ), gt = 1 * (0.65 + 0.35 * T);
        if (gt < 0.02 || et <= 0) continue;
        if (t.fillStyle = k, t.globalAlpha = gt, rt === "circle")
          t.beginPath(), t.ellipse(q, V, I * et, w * et, 0, 0, Math.PI * 2), t.fill();
        else {
          const W = M * et;
          t.fillRect(q - W / 2, V - W / 2, W, W);
        }
        t.globalAlpha = 1;
        continue;
      }
      const $t = (Ye + (ur - Ye) * at) * (0.65 + 0.35 * T);
      if (st) {
        const et = bt * 3, gt = e.rgb[et], W = e.rgb[et + 1], It = e.rgb[et + 2];
        t.fillStyle = `rgba(${gt},${W},${It},${$t})`;
      } else
        t.fillStyle = k, t.globalAlpha = $t;
      mt(q, V), t.globalAlpha = 1;
    }
  Mt && t.restore(), t.restore();
}
const dr = 96, hr = 3e5;
function mr(t, n) {
  if (t.length !== n.length) return !1;
  for (let e = 0; e < t.length; e++)
    if (t[e] !== n[e]) return !1;
  return !0;
}
function gr(t, n, e, r, o) {
  const s = Math.max(1, r.length * n * e), a = Math.max(
    1,
    Math.ceil(s / hr)
  ), c = [];
  for (let h = 0; h < r.length; h++) {
    Sn(t, o, r[h]);
    const l = t.getImageData(0, 0, n, e).data;
    for (let i = 0, f = 0; i < l.length; i += 4, f++)
      f % a === 0 && c.push(l[i], l[i + 1], l[i + 2], l[i + 3]);
  }
  const u = c.length > 0 ? Uint8Array.from(c) : t.getImageData(0, 0, n, e).data;
  return Jn(u, dr);
}
function pr(t, n, e) {
  if (typeof document > "u" || t.length === 0) return null;
  const r = Math.max(1, Math.floor(e.width ?? e.size)), o = Math.max(1, Math.floor(e.height ?? e.size)), s = document.createElement("canvas");
  s.width = r, s.height = o;
  const a = s.getContext("2d", { willReadFrequently: !0 });
  if (!a) return null;
  const c = Math.max(1, Math.min(60, e.gifFps ?? 15)), u = Math.min(2e3, Math.max(16, Math.round(1e3 / c))), h = gr(a, r, o, t, e), l = or();
  let i = null, f = 0;
  const y = () => {
    i && (l.writeFrame(i, r, o, { palette: h, delay: f }), i = null, f = 0);
  };
  for (let d = 0; d < t.length; d++) {
    Sn(a, e, t[d]);
    const g = a.getImageData(0, 0, r, o), p = er(g.data, h);
    if (i && mr(i, p)) {
      f = Math.min(6e4, f + u);
      continue;
    }
    y(), i = p, f = u;
  }
  y(), l.finish();
  const m = l.bytes();
  return new Blob([new Uint8Array(m)], { type: "image/gif" });
}
function yr(t, n, e) {
  const r = (o) => o.toString(16).padStart(2, "0");
  return `#${r(t)}${r(n)}${r(e)}`;
}
const Mr = 220;
function he(t, n) {
  if (n <= 0) return "0";
  const e = t / n;
  return e <= 0 ? "0" : e >= 1 ? "1" : e.toFixed(10).replace(/0+$/, "").replace(/\.$/, "");
}
function xr(t, n, e) {
  if (n <= 1) return "";
  const r = Number.isFinite(e) && e > 0 ? e : 1;
  if (t === 0) {
    const a = he(1, n);
    return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${r}s" keyTimes="0;${a};1" values="1;0;0"/>`;
  }
  if (t === n - 1) {
    const a = he(n - 1, n);
    return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${r}s" keyTimes="0;${a};1" values="0;1;1"/>`;
  }
  const o = he(t, n), s = he(t + 1, n);
  return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${r}s" keyTimes="0;${o};${s};1" values="0;1;0;0"/>`;
}
function br(t) {
  let n = 2166136261;
  const e = t.intensity;
  for (let r = 0; r < e.length; r++)
    n ^= e[r], n = Math.imul(n, 16777619);
  if (t.rgb) {
    const r = t.rgb;
    for (let o = 0; o < r.length; o++)
      n ^= r[o], n = Math.imul(n, 16777619);
  }
  return n >>> 0;
}
function wr(t, n = Mr) {
  if (t.length <= 1) return t;
  const e = [];
  let r = -1;
  for (const s of t) {
    const a = br(s);
    a !== r && e.push(s), r = a;
  }
  if (e.length <= n) return e;
  const o = [];
  for (let s = 0; s < n; s++) {
    const a = Math.round(s * (e.length - 1) / (n - 1));
    o.push(e[a]);
  }
  return o;
}
function vr(t, n) {
  if (typeof document > "u") return "";
  if (t.length === 0) return null;
  const {
    gifFps: e = 15,
    size: r,
    width: o,
    height: s,
    shape: a,
    cornerRadius: c,
    ...u
  } = n, h = o ?? r, l = s ?? r, i = Math.max(1, Math.min(60, e)), f = wr(t), y = f.length, m = y / i, d = `dm${Math.random().toString(36).slice(2, 9)}`, g = `${d}-clip`, p = `${d}-bg`, F = h / 2, b = l / 2, x = h * 0.49, $ = l * 0.49, I = Math.max(x, $) * 1.2;
  let w;
  if (a === "circle")
    w = `<ellipse cx="${F}" cy="${b}" rx="${x}" ry="${$}"/>`;
  else {
    const O = h - 1, U = l - 1, N = Math.max(0, Math.min(c, Math.min(O, U) / 2));
    w = `<rect x="0.5" y="0.5" width="${O}" height="${U}" rx="${N}" ry="${N}"/>`;
  }
  const E = {
    size: r,
    width: o,
    height: s,
    shape: a,
    cornerRadius: c,
    ...u
  }, M = !!n.mapIntensityToDotRadius, A = n.matrixBackgroundMode ?? "gradient", v = qt(
    n.matrixSolidBackgroundColor ?? "#000000"
  ), k = yr(v.r, v.g, v.b), G = ze({
    ...E,
    mapIntensityToDotRadius: M,
    frame: f[0],
    includeOffPixels: !M,
    includeOnPixels: !1,
    allOffPixels: !M
  }), R = [];
  R.push('<?xml version="1.0" encoding="UTF-8"?>'), R.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${h}" height="${l}" viewBox="0 0 ${h} ${l}" role="img" aria-label="Dot matrix animation">`
  ), R.push("<defs>"), R.push(`<clipPath id="${g}">${w}</clipPath>`), A !== "solid" && (R.push(
    `<radialGradient id="${p}" gradientUnits="userSpaceOnUse" cx="${F}" cy="${b}" r="${I}">`
  ), R.push('<stop offset="0%" stop-color="#0c0c0c"/>'), R.push('<stop offset="100%" stop-color="#050505"/>'), R.push("</radialGradient>")), R.push("</defs>"), R.push(`<g clip-path="url(#${g})">`), R.push(
    A === "solid" ? `<rect x="0" y="0" width="${h}" height="${l}" fill="${k}"/>` : `<rect x="0" y="0" width="${h}" height="${l}" fill="url(#${p})"/>`
  ), G && R.push(`<g>${G}</g>`);
  for (let O = 0; O < y; O++) {
    const U = ze({
      ...E,
      mapIntensityToDotRadius: M,
      frame: f[O],
      includeOffPixels: !1,
      includeOnPixels: !0
    });
    if (y === 1)
      R.push(`<g>${U}</g>`);
    else {
      const N = xr(O, y, m);
      R.push(`<g opacity="0">${N}${U}</g>`);
    }
  }
  return R.push("</g>"), R.push("</svg>"), R.join("");
}
function Be(t, n) {
  if (t === n) return !0;
  if (t.rows !== n.rows || t.cols !== n.cols || t.stripCols !== n.stripCols) return !1;
  const e = t.intensity, r = n.intensity;
  if (e.length !== r.length) return !1;
  for (let o = 0; o < e.length; o++)
    if (e[o] !== r[o]) return !1;
  return !0;
}
function $r(t, n) {
  if (n === null) return null;
  if (t === null || t.length !== n.length) return n;
  for (let e = 0; e < t.length; e++)
    if (!Be(t[e], n[e])) return n;
  return t;
}
var Lt = {}, Ae = {}, _t = {}, Ke;
function Rn() {
  if (Ke) return _t;
  Ke = 1, Object.defineProperty(_t, "__esModule", {
    value: !0
  }), _t.loop = _t.conditional = _t.parse = void 0;
  var t = function r(o, s) {
    var a = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {}, c = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : a;
    if (Array.isArray(s))
      s.forEach(function(h) {
        return r(o, h, a, c);
      });
    else if (typeof s == "function")
      s(o, a, c, r);
    else {
      var u = Object.keys(s)[0];
      Array.isArray(s[u]) ? (c[u] = {}, r(o, s[u], a, c[u])) : c[u] = s[u](o, a, c, r);
    }
    return a;
  };
  _t.parse = t;
  var n = function(o, s) {
    return function(a, c, u, h) {
      s(a, c, u) && h(a, o, c, u);
    };
  };
  _t.conditional = n;
  var e = function(o, s) {
    return function(a, c, u, h) {
      for (var l = [], i = a.pos; s(a, c, u); ) {
        var f = {};
        if (h(a, o, c, f), a.pos === i)
          break;
        i = a.pos, l.push(f);
      }
      return l;
    };
  };
  return _t.loop = e, _t;
}
var ht = {}, Qe;
function En() {
  if (Qe) return ht;
  Qe = 1, Object.defineProperty(ht, "__esModule", {
    value: !0
  }), ht.readBits = ht.readArray = ht.readUnsigned = ht.readString = ht.peekBytes = ht.readBytes = ht.peekByte = ht.readByte = ht.buildStream = void 0;
  var t = function(i) {
    return {
      data: i,
      pos: 0
    };
  };
  ht.buildStream = t;
  var n = function() {
    return function(i) {
      return i.data[i.pos++];
    };
  };
  ht.readByte = n;
  var e = function() {
    var i = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 0;
    return function(f) {
      return f.data[f.pos + i];
    };
  };
  ht.peekByte = e;
  var r = function(i) {
    return function(f) {
      return f.data.subarray(f.pos, f.pos += i);
    };
  };
  ht.readBytes = r;
  var o = function(i) {
    return function(f) {
      return f.data.subarray(f.pos, f.pos + i);
    };
  };
  ht.peekBytes = o;
  var s = function(i) {
    return function(f) {
      return Array.from(r(i)(f)).map(function(y) {
        return String.fromCharCode(y);
      }).join("");
    };
  };
  ht.readString = s;
  var a = function(i) {
    return function(f) {
      var y = r(2)(f);
      return i ? (y[1] << 8) + y[0] : (y[0] << 8) + y[1];
    };
  };
  ht.readUnsigned = a;
  var c = function(i, f) {
    return function(y, m, d) {
      for (var g = typeof f == "function" ? f(y, m, d) : f, p = r(i), F = new Array(g), b = 0; b < g; b++)
        F[b] = p(y);
      return F;
    };
  };
  ht.readArray = c;
  var u = function(i, f, y) {
    for (var m = 0, d = 0; d < y; d++)
      m += i[f + d] && Math.pow(2, y - d - 1);
    return m;
  }, h = function(i) {
    return function(f) {
      for (var y = n()(f), m = new Array(8), d = 0; d < 8; d++)
        m[7 - d] = !!(y & 1 << d);
      return Object.keys(i).reduce(function(g, p) {
        var F = i[p];
        return F.length ? g[p] = u(m, F.index, F.length) : g[p] = m[F.index], g;
      }, {});
    };
  };
  return ht.readBits = h, ht;
}
var Ze;
function Fr() {
  return Ze || (Ze = 1, (function(t) {
    Object.defineProperty(t, "__esModule", {
      value: !0
    }), t.default = void 0;
    var n = Rn(), e = En(), r = {
      blocks: function(f) {
        for (var y = 0, m = [], d = f.data.length, g = 0, p = (0, e.readByte)()(f); p !== y && p; p = (0, e.readByte)()(f)) {
          if (f.pos + p >= d) {
            var F = d - f.pos;
            m.push((0, e.readBytes)(F)(f)), g += F;
            break;
          }
          m.push((0, e.readBytes)(p)(f)), g += p;
        }
        for (var b = new Uint8Array(g), x = 0, $ = 0; $ < m.length; $++)
          b.set(m[$], x), x += m[$].length;
        return b;
      }
    }, o = (0, n.conditional)({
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
    }, function(i) {
      var f = (0, e.peekBytes)(2)(i);
      return f[0] === 33 && f[1] === 249;
    }), s = (0, n.conditional)({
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
      }, (0, n.conditional)({
        lct: (0, e.readArray)(3, function(i, f, y) {
          return Math.pow(2, y.descriptor.lct.size + 1);
        })
      }, function(i, f, y) {
        return y.descriptor.lct.exists;
      }), {
        data: [{
          minCodeSize: (0, e.readByte)()
        }, r]
      }]
    }, function(i) {
      return (0, e.peekByte)()(i) === 44;
    }), a = (0, n.conditional)({
      text: [{
        codes: (0, e.readBytes)(2)
      }, {
        blockSize: (0, e.readByte)()
      }, {
        preData: function(f, y, m) {
          return (0, e.readBytes)(m.text.blockSize)(f);
        }
      }, r]
    }, function(i) {
      var f = (0, e.peekBytes)(2)(i);
      return f[0] === 33 && f[1] === 1;
    }), c = (0, n.conditional)({
      application: [{
        codes: (0, e.readBytes)(2)
      }, {
        blockSize: (0, e.readByte)()
      }, {
        id: function(f, y, m) {
          return (0, e.readString)(m.blockSize)(f);
        }
      }, r]
    }, function(i) {
      var f = (0, e.peekBytes)(2)(i);
      return f[0] === 33 && f[1] === 255;
    }), u = (0, n.conditional)({
      comment: [{
        codes: (0, e.readBytes)(2)
      }, r]
    }, function(i) {
      var f = (0, e.peekBytes)(2)(i);
      return f[0] === 33 && f[1] === 254;
    }), h = [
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
      (0, n.conditional)({
        gct: (0, e.readArray)(3, function(i, f) {
          return Math.pow(2, f.lsd.gct.size + 1);
        })
      }, function(i, f) {
        return f.lsd.gct.exists;
      }),
      // content frames
      {
        frames: (0, n.loop)([o, c, u, s, a], function(i) {
          var f = (0, e.peekByte)()(i);
          return f === 33 || f === 44;
        })
      }
    ], l = h;
    t.default = l;
  })(Ae)), Ae;
}
var te = {}, Je;
function Sr() {
  if (Je) return te;
  Je = 1, Object.defineProperty(te, "__esModule", {
    value: !0
  }), te.deinterlace = void 0;
  var t = function(e, r) {
    for (var o = new Array(e.length), s = e.length / r, a = function(y, m) {
      var d = e.slice(m * r, (m + 1) * r);
      o.splice.apply(o, [y * r, r].concat(d));
    }, c = [0, 4, 2, 1], u = [8, 8, 4, 2], h = 0, l = 0; l < 4; l++)
      for (var i = c[l]; i < s; i += u[l])
        a(i, h), h++;
    return o;
  };
  return te.deinterlace = t, te;
}
var ee = {}, tn;
function Rr() {
  if (tn) return ee;
  tn = 1, Object.defineProperty(ee, "__esModule", {
    value: !0
  }), ee.lzw = void 0;
  var t = function(e, r, o) {
    var s = 4096, a = -1, c = o, u, h, l, i, f, y, m, w, d, g, I, p, E, M, v, A, F = new Array(o), b = new Array(s), x = new Array(s), $ = new Array(s + 1);
    for (p = e, h = 1 << p, f = h + 1, u = h + 2, m = a, i = p + 1, l = (1 << i) - 1, d = 0; d < h; d++)
      b[d] = 0, x[d] = d;
    var I, w, E, M, A, v;
    for (I = w = E = M = A = v = 0, g = 0; g < c; ) {
      if (M === 0) {
        if (w < i) {
          I += r[v] << w, w += 8, v++;
          continue;
        }
        if (d = I & l, I >>= i, w -= i, d > u || d == f)
          break;
        if (d == h) {
          i = p + 1, l = (1 << i) - 1, u = h + 2, m = a;
          continue;
        }
        if (m == a) {
          $[M++] = x[d], m = d, E = d;
          continue;
        }
        for (y = d, d == u && ($[M++] = E, d = m); d > h; )
          $[M++] = x[d], d = b[d];
        E = x[d] & 255, $[M++] = E, u < s && (b[u] = m, x[u] = E, u++, (u & l) === 0 && u < s && (i++, l += u)), m = y;
      }
      M--, F[A++] = $[M], g++;
    }
    for (g = A; g < c; g++)
      F[g] = 0;
    return F;
  };
  return ee.lzw = t, ee;
}
var en;
function Er() {
  if (en) return Lt;
  en = 1, Object.defineProperty(Lt, "__esModule", {
    value: !0
  }), Lt.decompressFrames = Lt.decompressFrame = Lt.parseGIF = void 0;
  var t = s(Fr()), n = Rn(), e = En(), r = Sr(), o = Rr();
  function s(l) {
    return l && l.__esModule ? l : { default: l };
  }
  var a = function(i) {
    var f = new Uint8Array(i);
    return (0, n.parse)((0, e.buildStream)(f), t.default);
  };
  Lt.parseGIF = a;
  var c = function(i) {
    for (var f = i.pixels.length, y = new Uint8ClampedArray(f * 4), m = 0; m < f; m++) {
      var d = m * 4, g = i.pixels[m], p = i.colorTable[g] || [0, 0, 0];
      y[d] = p[0], y[d + 1] = p[1], y[d + 2] = p[2], y[d + 3] = g !== i.transparentIndex ? 255 : 0;
    }
    return y;
  }, u = function(i, f, y) {
    if (!i.image) {
      console.warn("gif frame does not have associated image.");
      return;
    }
    var m = i.image, d = m.descriptor.width * m.descriptor.height, g = (0, o.lzw)(m.data.minCodeSize, m.data.blocks, d);
    m.descriptor.lct.interlaced && (g = (0, r.deinterlace)(g, m.descriptor.width));
    var p = {
      pixels: g,
      dims: {
        top: i.image.descriptor.top,
        left: i.image.descriptor.left,
        width: i.image.descriptor.width,
        height: i.image.descriptor.height
      }
    };
    return m.descriptor.lct && m.descriptor.lct.exists ? p.colorTable = m.lct : p.colorTable = f, i.gce && (p.delay = (i.gce.delay || 10) * 10, p.disposalType = i.gce.extras.disposal, i.gce.extras.transparentColorGiven && (p.transparentIndex = i.gce.transparentColorIndex)), y && (p.patch = c(p)), p;
  };
  Lt.decompressFrame = u;
  var h = function(i, f) {
    return i.frames.filter(function(y) {
      return y.image;
    }).map(function(y) {
      return u(y, i.gct, f);
    });
  };
  return Lt.decompressFrames = h, Lt;
}
var nn = Er();
async function An(t) {
  const n = await fetch(t);
  if (!n.ok) throw new Error(`Failed to fetch GIF: ${n.status}`);
  const e = await n.arrayBuffer();
  let r, o;
  try {
    r = nn.parseGIF(e), o = nn.decompressFrames(r, !0);
  } catch {
    return { bitmaps: [], delaysMs: [] };
  }
  const s = r.lsd?.width ?? 0, a = r.lsd?.height ?? 0, c = r.lsd?.backgroundColorIndex ?? 0, u = r.gct ?? [];
  if (typeof document > "u" || o.length === 0 || s <= 0 || a <= 0)
    return { bitmaps: [], delaysMs: [] };
  const h = document.createElement("canvas");
  h.width = s, h.height = a;
  const l = h.getContext("2d", { willReadFrequently: !0 });
  if (!l) return { bitmaps: [], delaysMs: [] };
  const i = u.length > 0 && c >= 0 && c < u.length ? u[c] : null, f = [], y = [];
  let m = null, d = 0;
  for (let g = 0; g < o.length; g++)
    try {
      const p = o[g], { dims: F, patch: b, delay: x, disposalType: $ } = p, I = F.width * F.height * 4;
      if (!b || b.length < I) continue;
      g === 0 ? (l.clearRect(0, 0, s, a), i && (l.fillStyle = `rgb(${i[0]}, ${i[1]}, ${i[2]})`, l.fillRect(0, 0, s, a))) : d === 2 ? (l.clearRect(0, 0, s, a), i && (l.fillStyle = `rgb(${i[0]}, ${i[1]}, ${i[2]})`, l.fillRect(0, 0, s, a))) : d === 3 && m && l.putImageData(m, 0, 0);
      const w = b.length === I ? new Uint8ClampedArray(b) : new Uint8ClampedArray(b.subarray(0, I)), E = new ImageData(w, F.width, F.height);
      l.putImageData(E, F.left, F.top), m = l.getImageData(0, 0, s, a), d = $ ?? 0;
      const M = await Ce(
        h,
        s,
        a,
        Gn
      );
      f.push(M);
      const A = x ?? 0;
      y.push(Math.min(50, Math.max(16, A)));
    } catch {
    }
  return { bitmaps: f, delaysMs: y };
}
function Ar(t) {
  return /\.gif(\?|$)/i.test(t);
}
function Ir(t) {
  return t.startsWith("blob:");
}
function Pr(t) {
  return t.startsWith("data:");
}
function ne(t) {
  return Ir(t) || Pr(t);
}
async function c0(t) {
  return An(t);
}
function Br(t, n, e, r) {
  const o = [];
  for (let s = 0; s < t.length; s++)
    o.push(De(t[s], n, e, r));
  return o;
}
const rn = {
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
function Cr(t) {
  const n = t.rows, e = (t.text ?? "").toUpperCase(), r = 5 * t.scale, o = 7 * t.scale, s = r + t.letterSpacing, a = e.length > 0 ? e.length * s - t.letterSpacing : 0, c = Math.floor((n - o) / 2) + t.yOffset, u = a + t.gapCols, h = t.cols + 1;
  let l, i, f;
  t.noRepeat ? (l = t.cols, i = 1, f = () => Math.max(0, Math.round((t.cols - a) / 2))) : (l = u <= 0 ? h : Math.max(h, u * Math.ceil(h / u)), i = u <= 0 ? 1 : Math.ceil(l / u), f = (m) => m * u);
  const y = new Uint8ClampedArray(n * l);
  for (let m = 0; m < i; m++) {
    const d = f(m);
    for (let g = 0; g < e.length; g++) {
      const p = e[g], F = rn[p] ?? rn[" "], b = d + g * s;
      for (let x = 0; x < 7; x++)
        for (let $ = 0; $ < 5; $++)
          if (F[x][$] === "1")
            for (let I = 0; I < t.scale; I++)
              for (let w = 0; w < t.scale; w++) {
                const E = b + $ * t.scale + w, M = c + x * t.scale + I;
                E >= 0 && E < l && M >= 0 && M < n && (y[M * l + E] = 255);
              }
    }
  }
  return { rows: n, cols: t.cols, stripCols: l, intensity: y };
}
function Dr(t, n, e, r, o) {
  const c = Math.min(o.maxDecodeWidth, Math.max(80, e * 4)), u = Math.min(o.maxDecodeHeight, Math.max(80, r * 4)), h = Math.min(c / t, u / n, 1);
  return {
    cw: Math.max(1, Math.floor(t * h)),
    ch: Math.max(1, Math.floor(n * h))
  };
}
const Tr = {
  /** Не обрабатываем дольше (сек), остальное обрезаем. */
  maxDurationSec: 30,
  /** Верхняя граница числа кадров (память / время). */
  maxFrames: 300,
  /** Если исходное видео выше — ошибка (до даунскейла). */
  maxSourceWidth: 3840,
  maxSourceHeight: 2160,
  /** Даунскейл перед семплом (ускоряет drawImage + createImageBitmap). */
  maxDecodeWidth: 1920,
  maxDecodeHeight: 1080
}, Vt = "[dot-matrix video]";
function Lr(t) {
  const n = t.trim();
  return n.startsWith("blob:") ? n.length > 48 ? `${n.slice(0, 44)}…` : n : n.startsWith("data:") ? `data:… (~${Math.max(1, Math.round(n.length / 1024))} KiB)` : n.length > 72 ? `${n.slice(0, 70)}…` : n;
}
const on = 0.4, ae = {
  seekTimeoutMs: 45e3,
  /** Совпадает с таймаутом `waitVideoReadyForSampling`. */
  metaWarmupTimeoutMs: 45e3,
  bufferWaitFirstMs: 14e3,
  bufferWaitRestMs: 4e3,
  paintRvfcFullMs: 420,
  paintRvfcFastMs: 160,
  paintFallbackRafFull: 4,
  paintFallbackRafFast: 2,
  /** Уже на целевом времени — только дождаться отрисовки. */
  seekAlreadyAtTargetSec: 0.02,
  /** Seek завершился до события `seeked`. */
  seekRafNoSeekedToleranceSec: 0.12,
  seekTargetClampEps: 1e-3,
  clampDurationFallbackEps: 1e-3
};
function an(t, n) {
  try {
    const e = t.buffered;
    if (e.length === 0) return !1;
    for (let r = 0; r < e.length; r++) {
      const o = e.start(r), s = e.end(r);
      if (n + on >= o && n - on <= s) return !0;
    }
  } catch {
    return !1;
  }
  return !1;
}
async function _r(t, n, e) {
  if (an(t, n)) return;
  const r = Date.now() + e;
  for (; Date.now() < r; )
    if (await new Promise((o) => {
      const s = Math.max(1, Math.min(220, r - Date.now())), a = window.setTimeout(o, s), c = () => {
        window.clearTimeout(a), t.removeEventListener("progress", c), t.removeEventListener("loadeddata", c), t.removeEventListener("canplay", c), t.removeEventListener("canplaythrough", c), o();
      };
      t.addEventListener("progress", c, { once: !0 }), t.addEventListener("loadeddata", c, { once: !0 }), t.addEventListener("canplay", c, { once: !0 }), t.addEventListener("canplaythrough", c, { once: !0 });
    }), an(t, n)) return;
}
function kr(t) {
  try {
    if (t.buffered.length === 0) return null;
    const n = t.buffered.end(t.buffered.length - 1);
    if (Number.isFinite(n) && n > 0) return n;
  } catch {
  }
  return null;
}
function sn(t) {
  try {
    if (t.seekable.length === 0) return !1;
    const n = t.seekable.end(t.seekable.length - 1);
    return Number.isFinite(n) && n > 0;
  } catch {
    return !1;
  }
}
const Gr = ae.clampDurationFallbackEps;
function Or(t, n, e) {
  const r = [];
  Number.isFinite(n) && n > 0 && r.push(Math.min(n, e));
  const o = t.duration;
  Number.isFinite(o) && o > 0 && r.push(Math.min(o, e));
  try {
    if (t.seekable.length > 0) {
      const s = t.seekable.end(t.seekable.length - 1);
      Number.isFinite(s) && s > 0 && r.push(Math.min(s, e));
    }
  } catch {
  }
  return r.length === 0 ? Math.min(Math.max(n, Gr), e) : Math.min(...r);
}
function Ur(t, n) {
  const e = t.duration;
  if (Number.isFinite(e) && e > 0)
    return Math.min(e, n);
  if (e === 1 / 0) {
    try {
      if (t.seekable.length > 0) {
        const o = t.seekable.end(t.seekable.length - 1);
        if (Number.isFinite(o) && o > 0) return Math.min(o, n);
      }
    } catch {
    }
    const r = kr(t);
    return r != null ? Math.min(r, n) : n;
  }
  try {
    if (t.seekable.length > 0) {
      const r = t.seekable.end(t.seekable.length - 1);
      if (Number.isFinite(r) && r > 0) return Math.min(r, n);
    }
  } catch {
  }
  throw new Error("Пустое или неподдерживаемое видео (нет длительности)");
}
function Nr(t) {
  const n = t.videoWidth, e = t.videoHeight;
  if (n <= 0 || e <= 0) return !1;
  const r = t.duration;
  return Number.isFinite(r) && r > 0 || r === 1 / 0 && sn(t) ? !0 : !Number.isFinite(r) || r <= 0 ? sn(t) : !1;
}
function In() {
  return new Promise((t) => {
    requestAnimationFrame(() => requestAnimationFrame(() => t()));
  });
}
function qr() {
  return new Promise((t) => {
    requestAnimationFrame(() => t());
  });
}
function Hr(t) {
  return new Promise((n) => {
    const e = () => {
      --t <= 0 ? n() : requestAnimationFrame(e);
    };
    requestAnimationFrame(e);
  });
}
function Ie(t, n) {
  const e = t, r = ae, o = n === "full" ? r.paintRvfcFullMs : r.paintRvfcFastMs, s = n === "full" ? In : qr, a = n === "full" ? r.paintFallbackRafFull : r.paintFallbackRafFast;
  return typeof e.requestVideoFrameCallback == "function" ? Promise.race([
    new Promise((c) => {
      e.requestVideoFrameCallback(() => {
        s().then(() => c());
      });
    }),
    new Promise((c) => {
      window.setTimeout(() => {
        s().then(() => c());
      }, o);
    })
  ]) : Hr(a);
}
const me = ae;
async function Wr(t, n, e, r, o) {
  const s = e;
  if (!Number.isFinite(s) || s <= 0)
    throw new Error("Некорректная длительность видео");
  const a = Math.max(0, Math.min(n, s - me.seekTargetClampEps));
  await _r(t, a, o);
  const c = async () => {
    await Ie(t, r);
  };
  if (Math.abs(t.currentTime - a) < me.seekAlreadyAtTargetSec) {
    await c();
    return;
  }
  await new Promise((u, h) => {
    let l = !1, i = 0;
    const f = () => {
      window.clearTimeout(i);
    }, y = () => {
      l || (l = !0, f(), u());
    }, m = (p) => {
      l || (l = !0, f(), h(p));
    }, d = () => {
      t.removeEventListener("seeked", d), t.removeEventListener("error", g), Ie(t, r).then(() => y());
    }, g = () => {
      t.removeEventListener("seeked", d), t.removeEventListener("error", g), m(new Error("Ошибка позиционирования по видео"));
    };
    t.addEventListener("seeked", d), t.addEventListener("error", g), i = window.setTimeout(() => {
      t.removeEventListener("seeked", d), t.removeEventListener("error", g), m(
        new Error(
          "Таймаут seek по видео — мало данных в буфере, необычный кодек или повреждённый файл. Попробуйте перекодировать в H.264+AAC (MP4) или VP9/WebM."
        )
      );
    }, me.seekTimeoutMs);
    try {
      t.currentTime = a;
    } catch {
      t.removeEventListener("seeked", d), t.removeEventListener("error", g), m(new Error("Не удалось перейти к кадру видео"));
      return;
    }
    requestAnimationFrame(() => {
      l || !t.seeking && Math.abs(t.currentTime - a) < me.seekRafNoSeekedToleranceSec && (t.removeEventListener("seeked", d), t.removeEventListener("error", g), f(), Ie(t, r).then(() => y()));
    });
  });
}
function zr(t) {
  typeof document > "u" || t.parentNode || (t.style.cssText = "position:fixed;left:-9999px;top:0;width:4px;height:4px;opacity:0.02;pointer-events:none;z-index:-1;border:0;margin:0;padding:0", document.body.appendChild(t));
}
function Vr(t) {
  t.remove();
}
function Xr(t) {
  return new Promise((n, e) => {
    let r = 0, o = !1, s = !1;
    const a = () => {
      window.clearTimeout(r), t.removeEventListener("loadedmetadata", l), t.removeEventListener("loadeddata", i), t.removeEventListener("durationchange", f), t.removeEventListener("canplay", y), t.removeEventListener("timeupdate", m), t.removeEventListener("progress", d), t.removeEventListener("error", c);
    }, c = () => {
      o || (o = !0, a(), e(new Error("Не удалось открыть видео (формат или источник)")));
    }, u = () => {
      s || o || (s = !0, (async () => {
        try {
          await t.play(), await In(), t.pause();
        } catch {
        }
        h();
      })());
    }, h = () => {
      if (o) return;
      if (Nr(t)) {
        o = !0, a(), n();
        return;
      }
      const g = t.videoWidth, p = t.videoHeight;
      g > 0 && p > 0 && u();
    }, l = () => h(), i = () => h(), f = () => h(), y = () => h(), m = () => h(), d = () => h();
    t.addEventListener("loadedmetadata", l), t.addEventListener("loadeddata", i), t.addEventListener("durationchange", f), t.addEventListener("canplay", y), t.addEventListener("timeupdate", m), t.addEventListener("progress", d), t.addEventListener("error", c), r = window.setTimeout(() => {
      o || (o = !0, a(), e(
        new Error(
          "Таймаут загрузки видео (нет кадра или длительности — проверьте формат и кодек)."
        )
      ));
    }, ae.metaWarmupTimeoutMs), queueMicrotask(() => h());
  });
}
const jr = 8;
function Yr() {
  return new Promise((t) => {
    requestAnimationFrame(() => t());
  });
}
async function Kr(t) {
  if (typeof document > "u")
    throw new Error("Декодирование видео доступно только в браузере");
  const n = performance.now(), e = { ...Tr, ...t.limits }, r = Math.max(1, Math.min(60, t.sampleFps)), o = Math.min(2e3, Math.max(16, Math.round(1e3 / r))), s = Lr(t.src), a = ae;
  console.info(`${Vt} старт декода`, {
    src: s,
    rows: t.rows,
    cols: t.cols,
    sampleFps: r,
    stage: "открытие и метаданные…"
  });
  const c = document.createElement("video");
  c.muted = !0, c.playsInline = !0, c.setAttribute("playsinline", ""), c.preload = "auto", c.src = t.src, zr(c);
  try {
    await Xr(c);
    const u = Math.round(performance.now() - n), h = c.videoWidth, l = c.videoHeight;
    if (h <= 0 || l <= 0)
      throw new Error("Нулевой размер кадра видео");
    const i = Math.min(640, Math.max(64, h)), f = Math.min(360, Math.max(64, l));
    if (c.style.width = `${i}px`, c.style.height = `${f}px`, h > e.maxSourceWidth || l > e.maxSourceHeight)
      throw new Error(
        `Видео слишком большое: максимум ${e.maxSourceWidth}×${e.maxSourceHeight} px (сейчас ${h}×${l})`
      );
    let y;
    try {
      y = Ur(c, e.maxDurationSec);
    } catch (v) {
      throw v instanceof Error ? v : new Error(String(v));
    }
    const m = Or(c, y, e.maxDurationSec);
    let d = Math.max(1, Math.floor(m * r));
    d = Math.min(d, e.maxFrames);
    const g = m / d;
    console.info(`${Vt} метаданные готовы`, {
      ms: u,
      frameSize: `${h}×${l}`,
      sampleDurationSec: Number(m.toFixed(3)),
      framesPlanned: d
    });
    const { cw: p, ch: F } = Dr(
      h,
      l,
      t.cols,
      t.rows,
      e
    ), b = document.createElement("canvas");
    b.width = p, b.height = F;
    const x = b.getContext("2d", { willReadFrequently: !0 });
    if (!x)
      throw new Error("Canvas недоступен");
    x.imageSmoothingEnabled = !1;
    const $ = typeof t.mapDecodeCanvasToFrame == "function";
    console.info(`${Vt} извлечение кадров`, {
      decodeCanvas: `${p}×${F}`,
      pipeline: $ ? "canvas→пиксели (без ImageBitmap/кадр)" : "ImageBitmap/кадр",
      stage: `покадровый seek + растр (1…${d})`,
      hint: "время зависит от CPU и кодека; далее — прогресс и оценка остатка по среднему"
    });
    const I = [], w = Array.from({ length: d }, () => o), E = performance.now(), M = Math.max(1, Math.floor(d / 8));
    t.onFrameProgress?.(0, d);
    for (let v = 0; v < d; v++) {
      const k = v === d - 1 ? Math.max(0, m - a.seekTargetClampEps) : v * g;
      if (await Wr(
        c,
        k,
        m,
        v === 0 ? "full" : "fast",
        v === 0 ? a.bufferWaitFirstMs : a.bufferWaitRestMs
      ), x.fillStyle = "#ffffff", x.fillRect(0, 0, p, F), x.drawImage(c, 0, 0, p, F), $)
        I.push(
          t.mapDecodeCanvasToFrame(
            x,
            p,
            F,
            t.rows,
            t.cols
          )
        );
      else {
        const G = await Ce(b, p, F);
        try {
          I.push(
            t.mapBitmapToFrame ? t.mapBitmapToFrame(G, t.rows, t.cols) : De(
              G,
              t.rows,
              t.cols,
              t.opts
            )
          );
        } finally {
          G.close();
        }
      }
      if (t.onFrameProgress?.(v + 1, d), v > 0 && v % jr === 0 && v < d - 1 && await Yr(), v === 0) {
        const G = Math.round(performance.now() - E);
        console.info(`${Vt} первый кадр готов`, {
          msSinceLoopStart: G,
          roughTotalMsEstimate: Math.round(G * d),
          note: "линейная оценка; обычно следующие кадры быстрее первого"
        });
      } else if (v % M === 0 || v === d - 1) {
        const G = performance.now() - E, R = v + 1, O = G / R, U = Math.round(O * (d - R));
        console.info(`${Vt} прогресс`, {
          frame: `${R}/${d}`,
          elapsedMs: Math.round(G),
          estRemainingMs: U
        });
      }
    }
    if (I.length === 0)
      throw new Error("Не удалось извлечь кадры из видео");
    const A = Math.round(performance.now() - n);
    return console.info(`${Vt} готово`, {
      totalMs: A,
      frames: I.length,
      ok: !0
    }), { frames: I, delaysMs: w };
  } catch (u) {
    const h = u instanceof Error ? u.message : String(u);
    throw console.error(`${Vt} ошибка`, {
      totalMs: Math.round(performance.now() - n),
      message: h,
      src: s
    }), u;
  } finally {
    c.removeAttribute("src"), c.load(), Vr(c);
  }
}
const cn = 2048, ln = 4, un = 160;
let re = null;
function Qr(t, n, e, r, o, s, a) {
  const c = o, u = new Uint8ClampedArray(r * c), h = n / o, l = e / r, i = Math.max(2, Math.min(10, Math.floor(s)));
  for (let f = 0; f < r; f++)
    for (let y = 0; y < o; y++) {
      let m = 0;
      for (let g = 0; g < i; g++)
        for (let p = 0; p < i; p++) {
          const F = (y + (p + 0.5) / i) * h, b = (f + (g + 0.5) / i) * l, x = Math.min(n - 1, Math.max(0, Math.floor(F))), I = (Math.min(e - 1, Math.max(0, Math.floor(b))) * n + x) * 4, w = t[I] / 255, E = t[I + 1] / 255, M = t[I + 2] / 255, A = t[I + 3] / 255, v = 0.2126 * w + 0.7152 * E + 0.0722 * M;
          m += A * v + (1 - A) * 1;
        }
      let d = m / (i * i);
      a && (d = 1 - d), d = ft(d), d = Math.pow(d, 0.9), u[f * c + y] = Math.round(d * 255);
    }
  return { rows: r, cols: o, stripCols: c, intensity: u };
}
function Pn(t, n, e, r, o, s, a, c) {
  const u = o, h = {
    rows: r,
    cols: o,
    stripCols: u,
    intensity: new Uint8ClampedArray(r * u)
  };
  if (typeof document > "u") return h;
  const l = Math.min(
    cn,
    Math.max(o * ln, un)
  ), i = Math.min(
    cn,
    Math.max(r * ln, un)
  );
  (!re || re.w !== l || re.h !== i) && (re = {
    canvas: document.createElement("canvas"),
    w: l,
    h: i
  });
  const f = re.canvas;
  f.width = l, f.height = i;
  const y = f.getContext("2d", { willReadFrequently: !0 });
  if (!y) return h;
  y.fillStyle = "#ffffff", y.fillRect(0, 0, l, i), y.imageSmoothingEnabled = !1;
  let m = 0, d = 0, g = l, p = i;
  if (s !== "stretch" && n > 0 && e > 0) {
    const b = Math.min(l / n, i / e), x = Math.max(l / n, i / e), $ = s === "contain" ? b : x;
    g = n * $, p = e * $, m = (l - g) / 2, d = (i - p) / 2;
  }
  m = Math.round(m), d = Math.round(d), g = Math.round(g), p = Math.round(p), y.drawImage(t, m, d, g, p);
  const { data: F } = y.getImageData(0, 0, l, i);
  return Qr(
    F,
    l,
    i,
    r,
    o,
    a,
    c
  );
}
function l0(t, n, e, r, o, s) {
  return Pn(
    t,
    t.width,
    t.height,
    n,
    e,
    r,
    o,
    s
  );
}
function Zr(t, n, e, r, o, s, a, c) {
  return Pn(
    t,
    n,
    e,
    r,
    o,
    s,
    a,
    c
  );
}
const Jr = {
  fit: "cover",
  threshold: 0.5,
  samples: 6,
  invert: !1,
  dither: "none",
  mode: "mono"
};
async function t0(t) {
  const n = t.samplesPerCell ?? 2;
  return Kr({
    src: t.src,
    rows: t.rows,
    cols: t.cols,
    sampleFps: t.sampleFps,
    limits: t.limits,
    opts: Jr,
    onFrameProgress: t.onFrameProgress,
    mapDecodeCanvasToFrame: (e, r, o, s, a) => Zr(
      e.canvas,
      r,
      o,
      s,
      a,
      t.imageFit,
      n,
      t.imageInvert
    )
  });
}
const fn = 6, e0 = 2, dn = "bayer4";
function n0(t, n) {
  return t ?? (n ? "color" : "binary");
}
const hn = (t, n, e, r, o, s) => ({
  fit: t,
  threshold: n,
  samples: e,
  invert: r,
  dither: o,
  mode: s
});
function r0(t, n) {
  const {
    text: e,
    imageSrc: r,
    imageMediaType: o = "auto",
    imageFit: s,
    imageThreshold: a,
    imageInvert: c,
    imageMode: u,
    imageColor: h,
    rows: l,
    cols: i,
    shape: f,
    scale: y,
    letterSpacing: m,
    scroll: d,
    textNoRepeat: g,
    scrollGap: p,
    gifFps: F = 15,
    onMediaDecodeError: b,
    onVideoPixelProgress: x
  } = t, $ = Ct(b);
  $.current = b;
  const I = Ct(x);
  I.current = x;
  const w = n0(u, h), [E, M] = oe(null), [A, v] = oe(null), [k, G] = oe([]), R = Ct(null), [O, U] = oe(!1), N = Ct(null), X = Ct(
    null
  );
  Pe(() => () => {
    const L = N.current;
    if (L) {
      for (const mt of L.bitmaps) mt.close();
      N.current = null;
    }
    const vt = X.current;
    vt && (vt.bmp.close(), X.current = null);
  }, []);
  const Z = Ne(
    () => r ? hn(
      s,
      a,
      fn,
      c,
      dn,
      w
    ) : null,
    [
      r,
      s,
      a,
      c,
      w
    ]
  ), tt = Ne(
    () => Cr({
      text: e,
      rows: l,
      cols: i,
      scale: y,
      letterSpacing: m,
      yOffset: f === "circle" ? -2 : 0,
      gapCols: p,
      noRepeat: g ?? !d
    }),
    [e, l, i, y, m, f, p, d, g]
  );
  Pe(() => {
    let L = !1;
    o !== "video" && I.current?.(null);
    const vt = () => {
      const S = N.current;
      if (S) {
        for (const B of S.bitmaps) B.close();
        N.current = null;
      }
    }, mt = () => {
      const S = X.current;
      S && (S.bmp.close(), X.current = null);
    };
    if (!r || r.trim().length === 0) {
      I.current?.(null), vt(), mt(), M(null), v(null), G([]), R.current?.parentNode && R.current.remove(), R.current = null, U(!1), $.current?.(null);
      return;
    }
    if (o === "video")
      return vt(), mt(), R.current?.parentNode && R.current.remove(), R.current = null, U(!1), $.current?.(null), (async () => {
        try {
          const { frames: S, delaysMs: B } = await t0({
            src: r,
            rows: l,
            cols: i,
            sampleFps: F,
            imageFit: s,
            imageInvert: c,
            samplesPerCell: e0,
            onFrameProgress: (T, q) => {
              L || I.current?.({ done: T, total: q });
            }
          });
          if (L) return;
          I.current?.(null), S.length > 0 ? (v(S), G(B), M(S[0]), $.current?.(null)) : (M(null), v(null), G([]), $.current?.("Видео не дало ни одного кадра"));
        } catch (S) {
          if (!L) {
            I.current?.(null), M(null), v(null), G([]);
            const B = S instanceof Error ? S.message : String(S);
            $.current?.(B);
          }
        }
      })(), () => {
        L = !0, I.current?.(null);
      };
    R.current?.parentNode && R.current.remove(), R.current = null, U(!1), ne(r) && (M(null), v(null), G([]));
    const yt = hn(
      s,
      a,
      fn,
      c,
      dn,
      w
    ), Mt = () => {
      M(null), v(null), G([]);
      const S = new Image();
      r.startsWith("blob:") || (S.crossOrigin = "anonymous"), S.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;", document.body.appendChild(S), S.onload = () => {
        L ? S.remove() : (R.current = S, U(!0));
      }, S.onerror = () => {
        S.remove(), L || _();
      }, S.src = r;
    }, _ = async () => {
      vt();
      const S = X.current;
      let B;
      if (S?.src === r)
        B = S.bmp;
      else {
        if (mt(), B = await qn(r), L) {
          B.close();
          return;
        }
        X.current = { src: r, bmp: B };
      }
      if (L) return;
      const T = De(B, l, i, yt);
      L || (M(T), v(null), G([]), R.current = null, U(!1));
    };
    return (async () => {
      try {
        if (Ar(r) || ne(r))
          try {
            let B, T;
            const q = N.current;
            if (q && q.src === r && q.bitmaps.length > 0)
              B = q.bitmaps, T = q.delaysMs;
            else {
              if (q) {
                for (const K of q.bitmaps) K.close();
                N.current = null;
              }
              const V = await An(r);
              if (L) {
                for (const K of V.bitmaps) K.close();
                return;
              }
              B = V.bitmaps, T = V.delaysMs, B.length > 0 && (N.current = {
                src: r,
                bitmaps: B,
                delaysMs: T
              });
            }
            if (L) return;
            if (B.length > 0) {
              const V = X.current;
              V && (V.bmp.close(), X.current = null);
              const K = Br(
                B,
                l,
                i,
                yt
              );
              v(K), G(T), M(K[0]);
            } else
              ne(r) ? await _() : Mt();
          } catch {
            ne(r) ? await _() : Mt();
          }
        else
          await _();
      } catch {
        L || (M(null), v(null), G([]));
      }
    })(), () => {
      L = !0, R.current?.parentNode && R.current.remove(), R.current = null, U(!1);
    };
  }, [
    r,
    o,
    F,
    l,
    i,
    s,
    a,
    c,
    w
  ]);
  const pt = n?.liveGifImgRef?.current ?? null, it = pt != null && ne(t.imageSrc ?? "") && pt.complete && pt.naturalWidth > 0 ? pt : O ? R.current : null, dt = Ct(tt);
  Be(dt.current, tt) || (dt.current = tt);
  const lt = dt.current, st = Ct(null);
  E === null ? st.current = null : (st.current === null || !Be(st.current, E)) && (st.current = E);
  const Rt = st.current, rt = Ct(null);
  return rt.current = $r(
    rt.current,
    A
  ), {
    baseFrame: lt,
    imageFrame: Rt,
    imageFrames: rt.current,
    imageFrameDelaysMs: k,
    gifImage: it,
    imageFrameOpts: Z
  };
}
function o0(t, n, e) {
  n.current = t, typeof e == "function" ? e(t) : e && "current" in e && (e.current = t);
}
const a0 = _n(function({
  text: n = "WALID",
  imageSrc: e,
  imageFit: r = "contain",
  imageThreshold: o = 0.5,
  imageInvert: s = !1,
  imageMode: a,
  imageColor: c = !0,
  shape: u = "circle",
  size: h = 320,
  width: l,
  height: i,
  cornerRadius: f,
  contentPadding: y,
  rows: m = 64,
  cols: d = 64,
  pixelShape: g = "square",
  pixelColor: p = "#ffffff",
  scale: F = 2,
  letterSpacing: b = 2,
  scroll: x = !0,
  textNoRepeat: $,
  scrollSpeed: I = 12,
  scrollGap: w = 14,
  gifFps: E = 15,
  imageMediaType: M = "auto",
  onMediaDecodeError: A,
  onVideoPixelProgress: v,
  externalPixelFrames: k = null,
  externalPixelFrameDelaysMs: G,
  externalRasterPending: R = !1,
  mapIntensityToDotRadius: O = !1,
  pixelGapRatio: U,
  spotHalftoneSizeExponent: N,
  spotHalftoneMinScale: X,
  spotHalftoneMaxScale: Z,
  spotHalftoneIntensityFloor: tt,
  matrixBackgroundMode: pt,
  matrixSolidBackgroundColor: xt,
  gridRotationDeg: it,
  textEntranceRollBand: dt = !1,
  textEntranceRollBandMs: lt,
  className: st,
  matrixApiRef: Rt
}, rt) {
  const L = Ct(null), vt = ve(
    (Y) => {
      o0(Y, L, rt);
    },
    [rt]
  ), mt = Ct(null), [, yt] = oe(0), Mt = ve(() => {
    yt((Y) => Y + 1);
  }, []), _ = ve((Y) => {
    mt.current = Y, Mt();
  }, [Mt]), S = u === "rect" ? f ?? 0 : f ?? 18, B = F, T = Ct(null), q = M !== "video" && (e?.startsWith("blob:") || e?.startsWith("data:")), {
    baseFrame: V,
    imageFrame: K,
    imageFrames: bt,
    imageFrameDelaysMs: at,
    gifImage: $t,
    imageFrameOpts: et
  } = r0(
    {
      text: n,
      imageSrc: e,
      imageMediaType: M,
      imageFit: r,
      imageThreshold: o,
      imageInvert: s,
      imageMode: a,
      imageColor: c,
      rows: m,
      cols: d,
      shape: u,
      scale: B,
      letterSpacing: b,
      scroll: x,
      textNoRepeat: $,
      scrollGap: w,
      gifFps: E,
      onMediaDecodeError: A,
      onVideoPixelProgress: v
    },
    q ? { liveGifImgRef: mt } : void 0
  ), gt = k, W = gt != null && gt.length > 0, It = Math.max(1, Math.min(60, E)), Et = Math.round(1e3 / It), C = W ? gt[0] : K, P = W ? gt : bt, z = W ? G?.length === gt.length ? G : gt.map(() => Et) : at, Q = W ? null : $t, ot = W ? null : et, wt = R || !!e?.trim() && !W && C == null && (P == null || P.length === 0) && Q == null;
  return kn(
    Rt ?? T,
    () => ({
      exportStaticImageSvg: () => C == null || P != null && P.length > 1 ? null : Xn({
        size: h,
        width: l,
        height: i,
        contentPadding: y,
        rows: m,
        cols: d,
        shape: u,
        cornerRadius: S,
        pixelShape: g,
        pixelColor: p,
        frame: C,
        mapIntensityToDotRadius: O,
        pixelGapRatio: U,
        spotHalftoneSizeExponent: N,
        spotHalftoneMinScale: X,
        spotHalftoneMaxScale: Z,
        spotHalftoneIntensityFloor: tt,
        matrixBackgroundMode: pt,
        matrixSolidBackgroundColor: xt,
        gridRotationDeg: it
      }) || null,
      exportTextSvg: () => {
        if (P != null && P.length > 0 || C != null || Q != null) return null;
        const Y = dt ? Math.max(450, Math.min(2200, lt ?? 950)) : 0, Ft = Y > 0 ? Y / 1e3 + 1e-3 : 0;
        return xn({
          size: h,
          width: l,
          height: i,
          contentPadding: y,
          rows: m,
          cols: d,
          shape: u,
          cornerRadius: S,
          pixelShape: g,
          pixelColor: p,
          frame: V,
          contentMode: "text",
          scroll: x,
          scrollSpeed: I,
          textEntranceRollBand: dt,
          textEntranceRollBandMs: lt,
          textExportElapsedSec: Ft
        }) || null;
      },
      exportPixelAnimationGif: () => P == null || P.length === 0 ? null : pr(
        P,
        z,
        {
          size: h,
          width: l,
          height: i,
          contentPadding: y,
          rows: m,
          cols: d,
          shape: u,
          cornerRadius: S,
          pixelShape: g,
          pixelColor: p,
          gifFps: E,
          mapIntensityToDotRadius: O,
          pixelGapRatio: U,
          spotHalftoneSizeExponent: N,
          spotHalftoneMinScale: X,
          spotHalftoneMaxScale: Z,
          spotHalftoneIntensityFloor: tt,
          matrixBackgroundMode: pt,
          matrixSolidBackgroundColor: xt,
          gridRotationDeg: it
        }
      ),
      exportPixelAnimationSvg: () => P == null || P.length === 0 ? null : vr(P, {
        size: h,
        width: l,
        height: i,
        contentPadding: y,
        rows: m,
        cols: d,
        shape: u,
        cornerRadius: S,
        pixelShape: g,
        pixelColor: p,
        gifFps: E,
        mapIntensityToDotRadius: O,
        pixelGapRatio: U,
        spotHalftoneSizeExponent: N,
        spotHalftoneMinScale: X,
        spotHalftoneMaxScale: Z,
        spotHalftoneIntensityFloor: tt,
        matrixBackgroundMode: pt,
        matrixSolidBackgroundColor: xt,
        gridRotationDeg: it
      })
    }),
    [
      e,
      C,
      P,
      Q,
      V,
      h,
      l,
      i,
      y,
      m,
      d,
      u,
      S,
      g,
      p,
      x,
      I,
      dt,
      lt,
      z,
      E,
      O,
      U,
      N,
      X,
      Z,
      tt,
      pt,
      xt,
      it
    ]
  ), Pe(() => {
    const Y = L.current;
    if (Y)
      return zn(Y, {
        size: h,
        width: l,
        height: i,
        contentPadding: y,
        rows: m,
        cols: d,
        shape: u,
        cornerRadius: S,
        pixelShape: g,
        pixelColor: p,
        baseFrame: V,
        imageFrame: C,
        imageFrames: P,
        imageFrameDelaysMs: z,
        gifImage: Q ?? null,
        imageFrameOpts: ot ?? null,
        gifFps: E,
        scroll: x,
        scrollSpeed: I,
        textEntranceRollBand: dt,
        textEntranceRollBandMs: lt,
        mapIntensityToDotRadius: O,
        pixelGapRatio: U,
        spotHalftoneSizeExponent: N,
        spotHalftoneMinScale: X,
        spotHalftoneMaxScale: Z,
        spotHalftoneIntensityFloor: tt,
        matrixBackgroundMode: pt,
        matrixSolidBackgroundColor: xt,
        gridRotationDeg: it,
        pendingImageDecode: wt
      });
  }, [
    h,
    l,
    i,
    y,
    m,
    d,
    u,
    S,
    g,
    p,
    V,
    C,
    P,
    z,
    Q,
    ot,
    E,
    x,
    I,
    w,
    F,
    dt,
    lt,
    O,
    U,
    N,
    X,
    Z,
    tt,
    pt,
    xt,
    it,
    wt
  ]), /* @__PURE__ */ Tn(Ln, { children: [
    q && /* @__PURE__ */ Ue(
      "img",
      {
        ref: _,
        src: e,
        alt: "",
        "aria-hidden": !0,
        onLoad: Mt,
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
    /* @__PURE__ */ Ue(
      "canvas",
      {
        ref: vt,
        className: st,
        "aria-label": "Dot matrix display",
        role: "img"
      }
    )
  ] });
});
a0.displayName = "DotMatrixDisplay";
export {
  a0 as DotMatrixDisplay,
  Gn as GIF_FRAME_BITMAP_SAFE_LIMITS,
  mn as IMAGE_BITMAP_SAFE_LIMITS,
  Tr as VIDEO_PIXEL_LIMITS,
  vr as buildAnimatedDotMatrixSvg,
  xn as buildDotMatrixFrameSvg,
  Xn as buildStaticImageDotMatrixSvg,
  pr as encodePixelAnimationGifBlob,
  t0 as extractVideoPixelFrames,
  Ar as isGifUrl,
  ne as isLiveGifSrc,
  c0 as loadGifFrameBitmaps,
  qn as loadImageBitmapFromSrc,
  Kr as loadVideoPixelFrames,
  l0 as videoBitmapToPixelFrame,
  Zr as videoDecodeCanvasToPixelFrame
};
//# sourceMappingURL=dot-matrix-display.js.map
