(() => {
  'use strict';
  const observedColor = '#f3be62', modelColor = '#f4efe5', muted = '#bcb1a4', grid = '#50483f';
  const TAU = 2 * Math.PI;
  const model = globalThis.MartinsModels;

  function surface(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 2 || height < 2) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { ctx, width, height };
  }

  function line(ctx, points, color, weight = 1, dash = []) {
    if (points.length < 2) return;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const range = n => Array.from({ length: n }, (_, i) => i);

  function field(canvas) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, width: w, height: h } = s;
    // A bank of underdamped impulse responses indexed by damping, drawn in perspective.
    function project(t, depth) {
      const decay = 1.0 + depth * 0.9;
      const signal = Math.sin((3.4 + depth * 0.55) * Math.PI * t) * Math.exp(-decay * t);
      const x = 0.006 + 0.72 * t + 0.29 * depth;
      const y = 0.80 + 0.13 * depth - 0.33 * t - 0.24 * signal * (0.70 + 0.30 * depth);
      return [x * w, y * h];
    }
    for (let j = 0; j <= 36; j++) {
      const d = j / 36;
      ctx.globalAlpha = 0.28 + 0.55 * d;
      line(ctx, range(150).map(i => project(i / 149, d)), observedColor, j % 6 === 0 ? 1.35 : 0.85);
    }
    for (let i = 0; i <= 64; i += 2) {
      ctx.globalAlpha = 0.25;
      line(ctx, range(37).map(j => project(i / 64, j / 36)), observedColor, 0.7);
    }
    const d = 0.78;
    ctx.globalAlpha = 1;
    line(ctx, range(150).map(i => project(i / 149, d)), observedColor, 1.6);
  }

  function miniSignal(canvas) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, width: w, height: h } = s;
    const rng = model.randomSource(87);
    const n = 128;
    let a = 0, b = 0;
    const inputs = [0, 0.93, -0.22, -0.9, 0.51, -0.48, 0.91, 0.16, -0.78, 0.36, 0.08];
    const output = range(n).map(i => {
      const v = 1.6 * a - 0.77 * b + 0.17 * inputs[Math.min(10, Math.floor(i / 12))];
      b = a; a = v;
      return v;
    });
    const pos = (v, i) => [w * i / (n - 1), h * (0.51 - 0.24 * v)];
    const fit = output.map(pos);
    const measured = output.map((v, i) => pos(v + 0.095 * rng.normal(), i));
    ctx.beginPath(); ctx.moveTo(0, h);
    fit.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(w, h); ctx.closePath();
    const shade = ctx.createLinearGradient(0, h * 0.25, 0, h);
    shade.addColorStop(0, 'rgba(243,190,98,.23)'); shade.addColorStop(1, 'rgba(243,190,98,0)');
    ctx.fillStyle = shade; ctx.fill();
    line(ctx, measured, observedColor, 1.7);
    line(ctx, fit, modelColor, 1.6, [6, 5]);
  }

  function miniClass(canvas) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, width: w, height: h } = s;
    const rng = model.randomSource(324);
    const edge = x => h * (0.52 + 0.21 * Math.sin(x / w * TAU + 0.4) - 0.12 * x / w);
    const contour = range(120).map(i => { const x = i * w / 119; return [x, edge(x)]; });
    ctx.fillStyle = 'rgba(243,190,98,.12)'; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(w, 0); [...contour].reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
    line(ctx, contour, '#d8c7bd', 1.4, [5, 5]);
    for (let i = 0; i < 100; i++) {
      const x = w * (0.06 + 0.88 * rng.uniform());
      const group = i % 2;
      const y = edge(x) + (group ? 1 : -1) * h * (0.14 + 0.10 * rng.normal());
      if (y > 5 && y < h - 5) marker(ctx, x, y, group, 1.9 + rng.uniform() * 1.25, 0.87, false);
    }
  }

  function marker(ctx, x, y, kind, radius, alpha, hollow) {
    ctx.globalAlpha = alpha;
    const color = kind ? modelColor : observedColor;
    ctx.beginPath();
    if (kind) {
      ctx.moveTo(x, y - radius * 1.15); ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius * 1.15); ctx.lineTo(x - radius, y); ctx.closePath();
    } else ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = hollow ? '#1a1816' : color; ctx.fill();
    if (hollow) { ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.globalAlpha = 1;
  }

  function padded(values, fraction = 0.12) {
    const lo = Math.min(...values), hi = Math.max(...values);
    const pad = (hi - lo || 1) * fraction;
    return [lo - pad, hi + pad];
  }

  function axes(s, xlim, ylim, labels, drawBackground) {
    const { ctx, width: w, height: h } = s;
    const l = 56, r = w - 18, t = 30, b = h - 40;
    const x = v => l + (v - xlim[0]) / (xlim[1] - xlim[0]) * (r - l);
    const y = v => b - (v - ylim[0]) / (ylim[1] - ylim[0]) * (b - t);
    const from = (px, py) => [
      xlim[0] + (Math.max(l, Math.min(r, px)) - l) * (xlim[1] - xlim[0]) / (r - l),
      ylim[0] + (b - Math.max(t, Math.min(b, py))) * (ylim[1] - ylim[0]) / (b - t)
    ];
    if (drawBackground) drawBackground({ l, r, t, b, from, x, y });
    ctx.font = '12px "Plex Mono", monospace'; ctx.fillStyle = muted;
    const nx = w < 430 ? 3 : 5;
    for (let i = 0; i <= nx; i++) {
      const v = xlim[0] + (xlim[1] - xlim[0]) * i / nx, px = x(v);
      line(ctx, [[px, t], [px, b]], grid, 0.8);
      ctx.textAlign = 'center'; ctx.fillText(labels.integer ? Math.round(v) : labels.fmt(v, 1), px, b + 17);
    }
    for (let i = 0; i <= 4; i++) {
      const v = ylim[0] + (ylim[1] - ylim[0]) * i / 4, py = y(v);
      line(ctx, [[l, py], [r, py]], grid, 0.8);
      ctx.textAlign = 'right'; ctx.fillText(labels.fmt(v, 1), l - 7, py + 4);
    }
    ctx.textAlign = 'left'; ctx.fillText(labels.y, l, 16);
    ctx.textAlign = 'right'; ctx.fillText(labels.x, r, h - 2);
    return { x, y, from, l, r, t, b };
  }

  function timePlot(canvas, result, labels, showInput) {
    const s = surface(canvas);
    if (!s) return;
    const { observed, predicted, start } = result, { ctx } = s;
    const values = [...observed, ...predicted];
    if (showInput) values.push(...result.input);
    const a = axes(s, [start, start + observed.length - 1], padded(values), { ...labels, integer: true });
    const series = values => values.map((v, i) => [a.x(start + i), a.y(v)]);
    if (showInput) line(ctx, series(result.input), '#aeb9a5', 1.1, [2, 4]);
    line(ctx, series(observed), observedColor, 2.2);
    line(ctx, series(predicted), modelColor, 2, [6, 5]);
  }

  function crosshair(ctx, x, y) {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.strokeStyle = '#faf5ee'; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, [[x - 11, y], [x - 4, y]], '#faf5ee'); line(ctx, [[x + 4, y], [x + 11, y]], '#faf5ee');
    line(ctx, [[x, y - 11], [x, y - 4]], '#faf5ee'); line(ctx, [[x, y + 4], [x, y + 11]], '#faf5ee');
  }

  function decisionMap(result, xlim, ylim) {
    if (result.map) return result.map;
    const image = document.createElement('canvas');
    image.width = 100; image.height = 65;
    const ctx = image.getContext('2d');
    for (let j = 0; j < image.height; j++) {
      for (let i = 0; i < image.width; i++) {
        const x = xlim[0] + (i + 0.5) / image.width * (xlim[1] - xlim[0]);
        const y = ylim[1] - (j + 0.5) / image.height * (ylim[1] - ylim[0]);
        ctx.fillStyle = result.predict(x, y) ? '#393832' : '#473926';
        ctx.fillRect(i, j, 1, 1);
      }
    }
    result.map = image;
    return image;
  }

  function learningPlot(canvas, result, task, showTrain, probe, labels) {
    const s = surface(canvas);
    if (!s) return null;
    const { ctx } = s;
    const pts = [...result.train, ...result.test];
    const isClass = task === 'classify';
    const xlim = isClass ? padded(pts.map(p => p.x), 0.07) : [-1, 1];
    const curve = isClass ? [] : range(161).map(i => { const x = -1 + i / 80; return [x, result.predict(x)]; });
    const ylim = padded([...pts.map(p => p.y), ...curve.map(p => p[1])]);
    const a = axes(s, xlim, ylim, labels, isClass ? ({ l, r, t, b }) => {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(decisionMap(result, xlim, ylim), l, t, r - l, b - t);
    } : null);
    if (showTrain) result.train.forEach(p => marker(ctx, a.x(p.x), a.y(p.y), isClass ? p.label : 0, 2.3, 0.36, false));
    if (!isClass) line(ctx, curve.map(([x, y]) => [a.x(x), a.y(y)]), modelColor, 2.2);
    result.test.forEach(p => marker(ctx, a.x(p.x), a.y(p.y), isClass ? p.label : 0, 3.6, 1, true));
    if (probe) {
      const px = Math.max(xlim[0], Math.min(xlim[1], probe[0]));
      const py = isClass ? Math.max(ylim[0], Math.min(ylim[1], probe[1])) : result.predict(px);
      crosshair(ctx, a.x(px), a.y(py));
    }
    return { ...a, xlim, ylim };
  }

  function predictionPlot(canvas, result, method, probe, labels) {
    const s = surface(canvas);
    if (!s) return null;
    const { observed, order, fits } = result;
    const values = [...observed, ...Object.values(fits).flatMap(fit => fit.predicted)];
    const a = axes(s, [1, order.length], padded(values), { ...labels, integer: true });
    const r = s.width < 450 ? 2 : 3;
    for (const [rank, index] of order.entries()) {
      const x = a.x(rank + 1);
      const y = a.y(observed[index]), predicted = a.y(fits[method].predicted[index]);
      line(s.ctx, [[x, y], [x, predicted]], muted, 0.8);
      marker(s.ctx, x, y, 0, r + 0.7, 1, true);
      marker(s.ctx, x, predicted, 1, r, 1, false);
      if (index === probe) crosshair(s.ctx, x, predicted);
    }
    return a;
  }

  // Coefficients (top) and test error (bottom) along the penalty path. Both share one log-scaled λ axis.
  const groupColors = ['#338ced', '#e76624', '#00a888', '#9a8f82'];
  function pathPlot(canvas, path, lambda, groupOf, labels) {
    const s = surface(canvas);
    if (!s) return null;
    const { ctx, width: w, height: h } = s;
    const { lambdas, weights, rrse, best, olsRrse } = path;
    const { lambdaMin, lambdaMax } = model.regularizationLimits;
    const l = 56, r = w - 18, top = 28, bottom = h - 32, gap = 40;
    const coefBottom = top + (bottom - top - gap) * 0.6, rrseTop = coefBottom + gap;
    const lo = Math.log(lambdaMin), hi = Math.log(lambdaMax);
    const x = v => l + (Math.log(Math.max(v, lambdaMin)) - lo) / (hi - lo) * (r - l);
    const fromX = px => Math.exp(lo + (Math.max(l, Math.min(r, px)) - l) / (r - l) * (hi - lo));
    const coefLim = padded(weights.flat().concat(0), 0.08);
    const lowest = Math.min(...rrse), highest = Math.max(...rrse, olsRrse);
    const errLim = [lowest - 0.35 * (highest - lowest || 0.1), highest + 0.1 * (highest - lowest || 0.1)];
    const ticks = w < 430 ? [0.01, 0.1, 1, 4] : [0.01, 0.03, 0.1, 0.3, 1, 4];
    const panel = (t, b, lim, title) => {
      const y = v => b - (v - lim[0]) / (lim[1] - lim[0]) * (b - t);
      const raw = (lim[1] - lim[0]) / 3, power = 10 ** Math.floor(Math.log10(raw));
      const step = [1, 2, 2.5, 5, 10].map(m => m * power).find(v => v >= raw * 0.9);
      const digits = Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
      ctx.font = '12px "Plex Mono", monospace'; ctx.fillStyle = muted;
      ticks.forEach(v => line(ctx, [[x(v), t], [x(v), b]], grid, 0.8));
      for (let v = Math.ceil(lim[0] / step - 1e-9) * step; v <= lim[1] + 1e-9; v += step) {
        const py = y(v);
        line(ctx, [[l, py], [r, py]], grid, 0.8);
        ctx.textAlign = 'right'; ctx.fillText(labels.fmt(v, digits), l - 7, py + 4);
      }
      ctx.textAlign = 'left'; ctx.fillText(title, l, t - 10);
      return y;
    };
    const yc = panel(top, coefBottom, coefLim, labels.coef);
    const ye = panel(rrseTop, bottom, errLim, labels.rrse);
    ctx.fillStyle = muted; ctx.textAlign = 'center';
    ticks.forEach(v => ctx.fillText(v < 0.1 ? labels.fmt(v, 2) : v < 1 ? labels.fmt(v, 1) : labels.fmt(v, 0), x(v), bottom + 17));
    ctx.textAlign = 'right'; ctx.fillText(labels.x, r, h - 2);
    line(ctx, [[l, yc(0)], [r, yc(0)]], '#796b59', 1.2);
    const second = new Set();
    weights[0].forEach((_, j) => { if (groupOf.slice(0, j).includes(groupOf[j])) second.add(j); });
    weights[0].forEach((_, j) => line(ctx, lambdas.map((v, i) => [x(v), yc(weights[i][j])]), groupColors[groupOf[j]], 1.9,
      second.has(j) ? [6, 4] : []));
    line(ctx, [[l, ye(olsRrse)], [r, ye(olsRrse)]], muted, 1.1, [5, 4]);
    ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText(labels.ols, r, ye(olsRrse) - 6);
    line(ctx, lambdas.map((v, i) => [x(v), ye(rrse[i])]), observedColor, 2.2);
    const bx = x(lambdas[best]), by = ye(rrse[best]);
    ctx.beginPath(); ctx.arc(bx, by, 5, 0, TAU); ctx.fillStyle = observedColor; ctx.fill();
    ctx.strokeStyle = '#1a1816'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = muted; ctx.textAlign = bx < l + 50 ? 'left' : bx > r - 50 ? 'right' : 'center';
    ctx.fillText(labels.best, bx, by + 20);
    const cx = x(lambda);
    line(ctx, [[cx, top], [cx, bottom]], modelColor, 1.6);
    return { fromX, l, r };
  }

  globalThis.MartinsPlots = { field, miniSignal, miniClass, timePlot, learningPlot, predictionPlot, pathPlot };
})();
