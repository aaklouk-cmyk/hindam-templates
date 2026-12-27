/* Quick preview engine. Runs only in the visitor's browser; nothing is uploaded.
   cutout() and bounds() are pure (typed arrays in, typed arrays out) and are tested in Node. */
(function (root) {
  /** Remove a plain background: flood from the edges over pixels close to the edge colour. */
  function cutout(px, w, h, tol) {
    const t = Math.max(4, tol) ** 2 * 3, n = w * h, seen = new Uint8Array(n), stack = new Int32Array(n);
    let sp = 0, r = 0, g = 0, b = 0, c = 0;
    // median-ish edge colour: average of the four corners' small patches
    const patch = Math.max(2, Math.round(Math.min(w, h) * 0.03));
    for (const [ox, oy] of [[0, 0], [w - patch, 0], [0, h - patch], [w - patch, h - patch]])
      for (let y = oy; y < oy + patch; y++) for (let x = ox; x < ox + patch; x++) { const i = (y * w + x) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; c++; }
    r /= c; g /= c; b /= c;
    const near = (i, pr, pg, pb) => {
      const q = i * 4, d = (px[q] - r) ** 2 + (px[q + 1] - g) ** 2 + (px[q + 2] - b) ** 2;
      if (d > t * 4) return false;                       // far from the backdrop: product
      const s = (px[q] - pr) ** 2 + (px[q + 1] - pg) ** 2 + (px[q + 2] - pb) ** 2;
      return d <= t || s <= t * 0.02;                     // close to it, or a smooth shadow step
    };
    const push = i => { if (!seen[i]) { seen[i] = 1; stack[sp++] = i; } };
    for (let x = 0; x < w; x++) for (const i of [x, (h - 1) * w + x]) if (near(i, r, g, b)) push(i);
    for (let y = 0; y < h; y++) for (const i of [y * w, y * w + w - 1]) if (near(i, r, g, b)) push(i);
    while (sp) {
      const i = stack[--sp], x = i % w, q = i * 4, a = px[q], d = px[q + 1], e = px[q + 2];
      if (x > 0 && !seen[i - 1] && near(i - 1, a, d, e)) push(i - 1);
      if (x < w - 1 && !seen[i + 1] && near(i + 1, a, d, e)) push(i + 1);
      if (i >= w && !seen[i - w] && near(i - w, a, d, e)) push(i - w);
      if (i < n - w && !seen[i + w] && near(i + w, a, d, e)) push(i + w);
    }
    // eat backdrop-coloured slivers left at the rim (shadow edges under the product), three pixels at most
    for (let pass = 0; pass < 3; pass++) {
      const edge = [];
      for (let i = 0; i < n; i++) if (!seen[i]) {
        const x = i % w; if (!((x > 0 && seen[i - 1]) || (x < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < n - w && seen[i + w]))) continue;
        const q = i * 4; if ((px[q] - r) ** 2 + (px[q + 1] - g) ** 2 + (px[q + 2] - b) ** 2 < t * 14) edge.push(i);
      }
      for (const i of edge) seen[i] = 1;
    }
    const out = new Uint8ClampedArray(px);
    for (let i = 0; i < n; i++) if (seen[i]) out[i * 4 + 3] = 0;
      else { // soften the rim by one pixel
        const x = i % w; let k = 0;
        if (x > 0) k += seen[i - 1]; if (x < w - 1) k += seen[i + 1]; if (i >= w) k += seen[i - w]; if (i < n - w) k += seen[i + w];
        if (k) out[i * 4 + 3] = k > 1 ? 0 : 90;
      }
    // feather: a small blur of the mask, inwards only, so the cut has no steps and no halo
    const m = new Uint8Array(n); for (let i = 0; i < n; i++) m[i] = seen[i] ? 0 : 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!m[i]) continue;
      if (x > 1 && x < w - 2 && y > 1 && y < h - 2 && m[i - 2] && m[i + 2] && m[i - 2 * w] && m[i + 2 * w] && m[i - w - 1] && m[i - w + 1] && m[i + w - 1] && m[i + w + 1]) continue;
      let k = 0, c = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const xx = x + a, yy = y + b; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; c++; k += m[yy * w + xx]; }
      out[i * 4 + 3] = Math.round(px[i * 4 + 3] * Math.min(1, Math.max(0, (k / c - 0.5) * 2)));
    }
    return out;
  }

  /** Tight box around visible pixels, or null when nothing is left. */
  function bounds(px, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  /** Where the podium stands in each background render (fractions of the picture). */
  const formats = {
    sq:   { w: 1008, h: 1008, x: 0.5,  y: 0.708, tall: 0.45, wide: 0.42 },
    tall: { w: 648,  h: 1152, x: 0.5,  y: 0.735, tall: 0.42, wide: 0.62 },
    wide: { w: 1152, h: 540,  x: 0.22, y: 0.838,  tall: 0.72, wide: 0.25 }
  };

  /** Fit a product box on the podium. scale is the visitor's size slider, 0.6 to 1.4. */
  function place(fmt, bw, bh, scale) {
    const f = formats[fmt], room = 2 * Math.min(f.x, 1 - f.x) * f.w;        // stay inside the picture at any size
    const k = Math.min(Math.min(f.h * f.tall / bh, f.w * f.wide / bw) * Math.min(1.4, Math.max(0.6, scale)), room / bw, f.y * f.h * 0.96 / bh);
    const w = bw * k, h = bh * k;
    return { x: f.x * f.w - w / 2, y: f.y * f.h - h, w, h };
  }

  /** Soft shadow of the product's own shape, lying low to the right like the light in every scene; it ends on the podium. Made tiny, then stretched: that is the blur. */
  function castShadow(ctx, cut, p, by) {
    const w = 26, h = Math.max(12, Math.round(w * p.h / p.w)), m = 5, s = document.createElement('canvas'); s.width = w + 2 * m; s.height = h + 2 * m;
    const c = s.getContext('2d'); c.globalAlpha = 0.2;
    for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4]]) c.drawImage(cut, m + dx, m + dy, w, h);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-in';
    const g = c.createLinearGradient(0, m + h, 0, m); g.addColorStop(0, 'rgba(30,5,15,.6)'); g.addColorStop(0.16, 'rgba(30,5,15,.38)'); g.addColorStop(0.36, 'rgba(30,5,15,0)'); c.fillStyle = g; c.fillRect(0, 0, s.width, s.height);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.translate(p.x, by - p.w * 0.02); ctx.transform(1, 0, -0.8, 0.1, 0, 0);
    const kx = p.w / w, ky = p.h / h; ctx.drawImage(s, -m * kx, -(h + m) * ky, s.width * kx, s.height * ky); ctx.restore();
  }

  function draw(ctx, fmt, bg, cut, o) {
    const f = formats[fmt]; ctx.clearRect(0, 0, f.w, f.h); ctx.drawImage(bg, 0, 0, f.w, f.h);
    if (cut) {
      const p = place(fmt, cut.width, cut.height, o.scale), cx = p.x + p.w / 2, by = p.y + p.h;
      castShadow(ctx, cut, p, by);
      ctx.save(); ctx.translate(cx + p.w * 0.05, by - p.w * 0.022); ctx.scale(p.w * 0.6, Math.max(8, p.w * 0.075));
      const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1); g.addColorStop(0, 'rgba(30,5,15,.6)'); g.addColorStop(0.6, 'rgba(30,5,15,.26)'); g.addColorStop(1, 'rgba(30,5,15,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(cx, by - p.w * 0.012); ctx.scale(p.w * 0.48, Math.max(5, p.w * 0.03));   // tight contact line under the product
      const c = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 1); c.addColorStop(0, 'rgba(20,3,10,.6)'); c.addColorStop(1, 'rgba(20,3,10,0)'); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
      ctx.drawImage(cut, p.x, p.y, p.w, p.h);
    }
    if (o.title) {
      ctx.save(); ctx.direction = /[\u0600-\u06ff]/.test(o.title) ? 'rtl' : 'ltr'; ctx.fillStyle = o.color; ctx.textBaseline = 'middle';
      const box = { sq: [f.w / 2, f.h * 0.925, f.w * 0.86, 72], tall: [f.w / 2, f.h * 0.13, f.w * 0.86, 76], wide: [f.w * 0.76, f.h * 0.46, f.w * 0.42, 84] }[fmt];
      ctx.textAlign = 'center'; let s = box[3]; const font = z => '700 ' + z + 'px Alexandria, sans-serif'; ctx.font = font(s);
      while (s > 34 && ctx.measureText(o.title).width > box[2]) ctx.font = font(s -= 2);
      if (o.shade && fmt !== 'wide') {                                   // white text on the light parts of the pomegranate scene
        const top = fmt === 'tall', a = top ? f.h * 0.27 : f.h * 0.76, b = top ? f.h * 0.17 : f.h * 0.86, g = ctx.createLinearGradient(0, a, 0, b);
        g.addColorStop(0, 'rgba(59,8,24,0)'); g.addColorStop(1, 'rgba(59,8,24,.46)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, top ? 0 : a, f.w, top ? a : f.h - a); ctx.restore();
      }
      ctx.fillText(o.title, box[0], box[1], box[2]);
      if (o.sub) { ctx.font = '400 ' + Math.round(Math.min(34, s * 0.52)) + 'px "Readex Pro", sans-serif'; ctx.fillText(o.sub, box[0], box[1] + s * 0.95, box[2]); }
      ctx.restore();
    }
  }
  const api = { cutout, bounds, place, draw, formats };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Studio = api;
})(typeof self !== 'undefined' ? self : this);
