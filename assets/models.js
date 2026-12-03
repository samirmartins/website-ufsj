(() => {
  'use strict';

  // Each experiment owns its random stream so comparisons reuse the same observations.
  function randomSource(seed) {
    let state = seed >>> 0;
    function uniform() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return (state + 0.5) / 4294967296;
    }
    function normal() {
      return Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
    }
    return { uniform, normal };
  }

  const dot = (a, b) => a.reduce((total, value, i) => total + value * b[i], 0);

  // QR by Householder reflections avoids squaring the condition number of the design.
  function leastSquares(rows, response) {
    const n = rows.length;
    const p = rows[0].length;
    const a = rows.map((row, i) => [...row, response[i]]);
    for (let j = 0; j < p; j++) {
      const v = a.slice(j).map(row => row[j]);
      const norm = Math.sqrt(dot(v, v));
      if (norm < 1e-10) return null;
      v[0] += (v[0] >= 0 ? 1 : -1) * norm;
      const scale = 2 / dot(v, v);
      for (let k = j; k <= p; k++) {
        let projection = 0;
        for (let i = j; i < n; i++) projection += v[i - j] * a[i][k];
        for (let i = j; i < n; i++) a[i][k] -= scale * projection * v[i - j];
      }
    }
    const weights = Array(p).fill(0);
    for (let i = p - 1; i >= 0; i--) {
      let rest = a[i][p];
      for (let j = i + 1; j < p; j++) rest -= a[i][j] * weights[j];
      weights[i] = rest / a[i][i];
    }
    return weights;
  }

  function scores(observed, predicted) {
    const mean = observed.reduce((a, b) => a + b, 0) / observed.length;
    const sse = observed.reduce((s, v, i) => s + (v - predicted[i]) ** 2, 0);
    const total = observed.reduce((s, v) => s + (v - mean) ** 2, 0);
    return { rrse: total > 0 ? Math.sqrt(sse / total) : null, r2: total > 0 ? 1 - sse / total : null };
  }

  const termNames = ['y[k−1]', 'y[k−2]', 'u[k−1]', 'u[k−2]', 'y[k−1]·u[k−1]', 'u[k−1]²', 'u[k−1]·u[k−2]', '1'];
  const plants = {
    linear: [1.12, -0.52, 0.43, 0, 0, 0, 0, 0],
    nonlinear: [0.52, 0, 0.64, 0, 0.33, 0, 0, 0]
  };

  function features(y1, y2, u1, u2) {
    return [y1, y2, u1, u2, y1 * u1, u1 * u1, u1 * u2, 1];
  }

  function fitTerms(x, y, ids) {
    const selected = x.map(row => ids.map(i => row[i]));
    const weights = ids.length ? leastSquares(selected, y) : [];
    if (!weights) return null;
    const error = y.reduce((s, v, i) => s + (v - dot(selected[i], weights)) ** 2, 0);
    const bic = y.length * Math.log(Math.max(error / y.length, 1e-20)) + ids.length * Math.log(y.length);
    return { ids, weights, bic };
  }

  function selectTerms(x, y, candidates) {
    let best = fitTerms(x, y, []);
    while (best.ids.length < candidates.length) {
      let next = best;
      for (const id of candidates) {
        if (best.ids.includes(id)) continue;
        const trial = fitTerms(x, y, [...best.ids, id].sort((a, b) => a - b));
        if (trial && trial.bic < next.bic - 1e-8) next = trial;
      }
      if (next === best) break;
      best = next;
    }
    return best;
  }

  function identify({ plant, mode, noise, seed, prediction, dictionary = 'polynomial' }) {
    const rng = randomSource(seed);
    const n = 360, split = 252;
    const u = Array.from({ length: n }, () => 2 * rng.uniform() - 1);
    const y = Array(n).fill(0);
    const truth = plants[plant];
    const xTrain = [];
    for (let k = 2; k < n; k++) {
      const row = features(y[k - 1], y[k - 2], u[k - 1], u[k - 2]);
      y[k] = dot(row, truth) + noise * rng.normal();
      if (k < split) xTrain.push(row);
    }
    const yTrain = y.slice(2, split);
    const known = truth.map((v, i) => v ? i : -1).filter(i => i >= 0);
    const candidates = dictionary === 'linear' ? [0, 1, 2, 3, 7] : termNames.map((_, i) => i);
    const fit = mode === 'structure' ? selectTerms(xTrain, yTrain, candidates) : fitTerms(xTrain, yTrain, known);
    const predicted = [];
    let prev = y[split - 1], prev2 = y[split - 2];
    for (let k = split; k < n; k++) {
      const f = features(prev, prev2, u[k - 1], u[k - 2]);
      const value = dot(fit.ids.map(i => f[i]), fit.weights);
      predicted.push(value);
      prev2 = prev;
      prev = prediction === 'free' ? value : y[k];
    }
    const observed = y.slice(split);
    return { ...fit, ...scores(observed, predicted), observed, predicted, input: u.slice(split),
      start: split, nTrain: yTrain.length, truth, known, candidates };
  }

  function classifyPoints(shape, noise, seed) {
    const rng = randomSource(seed);
    const train = [], test = [];
    for (let i = 0; i < 100; i++) {
      for (let label = 0; label <= 1; label++) {
        let x, y;
        if (shape === 'moons') {
          const angle = Math.PI * rng.uniform();
          x = label ? 0.5 - Math.cos(angle) : Math.cos(angle) - 0.5;
          y = label ? 0.25 - Math.sin(angle) : Math.sin(angle) - 0.25;
        } else {
          x = (label ? 0.68 : -0.68) + 0.36 * rng.normal();
          y = (label ? 0.34 : -0.34) + 0.36 * rng.normal();
        }
        const point = { x: x + noise * rng.normal(), y: y + noise * rng.normal(), label };
        (i < 70 ? train : test).push(point);
      }
    }
    return { train, test };
  }

  function nearestClass(train, k, x, y) {
    // Maintain only the k closest neighbors. The same rule colors the map and scores the test set.
    const nearest = [], labels = [];
    for (const p of train) {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      let j = nearest.length;
      if (j === k && d >= nearest[k - 1]) continue;
      while (j > 0 && nearest[j - 1] > d) j--;
      nearest.splice(j, 0, d);
      labels.splice(j, 0, p.label);
      if (nearest.length > k) { nearest.pop(); labels.pop(); }
    }
    return labels.reduce((sum, label) => sum + label, 0) > nearest.length / 2 ? 1 : 0;
  }

  function classification({ shape, noise, seed, k }) {
    const { train, test } = classifyPoints(shape, noise, seed);
    const predict = (x, y) => nearestClass(train, k, x, y);
    const confusion = [[0, 0], [0, 0]];
    test.forEach(p => confusion[p.label][predict(p.x, p.y)]++);
    const correct = confusion[0][0] + confusion[1][1];
    return { train, test, correct, accuracy: correct / test.length, predict, confusion };
  }

  function regression({ shape, noise, seed, degree }) {
    const rng = randomSource(seed);
    const truth = x => shape === 'sine' ? Math.sin(3.6 * x) + 0.12 * x : 1.6 * x * x - 0.35 * x - 0.55;
    const points = Array.from({ length: 100 }, () => {
      const x = 2 * rng.uniform() - 1;
      return { x, y: truth(x) + noise * rng.normal() };
    });
    const train = points.slice(0, 70), test = points.slice(70);
    const basis = x => Array.from({ length: degree + 1 }, (_, i) => x ** i);
    const weights = leastSquares(train.map(p => basis(p.x)), train.map(p => p.y));
    const predict = x => dot(basis(x), weights);
    return { train, test, weights, predict, truth, ...scores(test.map(p => p.y), test.map(p => predict(p.x))) };
  }

  // Hypothetical data for the regularization example. Three hidden factors (A, B, C) drive y.
  // x₁–x₂ and x₃–x₄ are noisy copies of A and B, x₅ follows C and x₆–x₈ have no effect on y.
  const featureNames = ['x₁', 'x₂', 'x₃', 'x₄', 'x₅', 'x₆', 'x₇', 'x₈'];
  const factors = [
    { id: 'A', features: [0, 1], effect: 3 },
    { id: 'B', features: [2, 3], effect: -2 },
    { id: 'C', features: [4], effect: 1.5 },
    { id: 'none', features: [5, 6, 7], effect: 0 }
  ];
  const regularizationLimits = { lambdaMin: 0.01, lambdaMax: 4, testSize: 72 };

  function drawRows(rng, count, corr, noise) {
    const spread = Math.sqrt(1 / corr - 1);
    return Array.from({ length: count }, () => {
      const a = rng.normal(), b = rng.normal(), c = rng.normal();
      const x = [a + spread * rng.normal(), a + spread * rng.normal(), b + spread * rng.normal(), b + spread * rng.normal(),
        c, rng.normal(), rng.normal(), rng.normal()];
      return { x, y: 3 * a - 2 * b + 1.5 * c + noise * rng.normal() };
    });
  }

  // Coordinate descent for SSE/(2n) + l1*||w||₁ + l2*||w||₂²/2.
  // With eight predictors, the small Gram matrix can be reused for every sweep.
  function sparseWeights(gram, cross, l1, l2) {
    const w = Array(cross.length).fill(0);
    for (let sweep = 0; sweep < 5000; sweep++) {
      let largestChange = 0;
      for (let j = 0; j < w.length; j++) {
        const partial = cross[j] - dot(gram[j], w) + gram[j][j] * w[j];
        const next = Math.sign(partial) * Math.max(0, Math.abs(partial) - l1) / (gram[j][j] + l2);
        largestChange = Math.max(largestChange, Math.abs(next - w[j]));
        w[j] = next;
      }
      if (largestChange < 1e-10) break;
    }
    return w;
  }

  // The test set has its own random stream, so it stays the same when the training size changes.
  function regularizationSetup({ seed, noise, size, corr }) {
    const train = drawRows(randomSource(seed), size, corr, noise);
    const test = drawRows(randomSource(Math.imul(seed, 2654435761) >>> 0), regularizationLimits.testSize, corr, noise);
    const n = train.length;
    const means = featureNames.map((_, j) => train.reduce((s, p) => s + p.x[j], 0) / n);
    const scales = means.map((m, j) => Math.sqrt(train.reduce((s, p) => s + (p.x[j] - m) ** 2, 0) / n));
    const standardize = x => x.map((v, j) => (v - means[j]) / scales[j]);
    const x = train.map(p => standardize(p.x));
    const intercept = train.reduce((s, p) => s + p.y, 0) / n;
    const y = train.map(p => p.y - intercept);
    const columns = featureNames.map((_, j) => x.map(row => row[j]));
    const setup = {
      n, x, y, intercept, xTest: test.map(p => standardize(p.x)), observed: test.map(p => p.y),
      gram: columns.map(a => columns.map(b => dot(a, b) / n)), cross: columns.map(col => dot(col, y) / n)
    };
    setup.ols = leastSquares(x, y);
    return setup;
  }

  function regularizationWeights(setup, method, lambda, mix) {
    if (method === 'ols' || lambda <= 0) return setup.ols;
    const { n, x, y, gram, cross } = setup;
    const ridge = () => {
      // Augmented least squares solves the Ridge problem with the same loss scaling.
      const diagonal = Math.sqrt(n * lambda);
      const penalty = featureNames.map((_, j) => featureNames.map((_, k) => j === k ? diagonal : 0));
      return leastSquares(x.concat(penalty), y.concat(Array(penalty.length).fill(0)));
    };
    if (method === 'ridge' || (method === 'elastic' && mix === 0)) return ridge();
    if (method === 'lasso' || (method === 'elastic' && mix === 1)) return sparseWeights(gram, cross, lambda, 0);
    return sparseWeights(gram, cross, lambda * mix, lambda * (1 - mix));
  }

  function regularizationScore(setup, weights) {
    const predicted = setup.xTest.map(row => setup.intercept + dot(row, weights));
    const active = weights.filter(v => Math.abs(v) > 1e-8).length;
    return { weights, predicted, active, ...scores(setup.observed, predicted) };
  }

  function regularization({ seed, noise, size, corr, lambda, mix }) {
    const setup = regularizationSetup({ seed, noise, size, corr });
    const fit = method => regularizationScore(setup, regularizationWeights(setup, method, lambda, mix));
    const observed = setup.observed;
    // Sorting is only for the display. Each prediction keeps its original test index.
    const order = observed.map((_, i) => i).sort((a, b) => observed[a] - observed[b]);
    return { observed, order, nTrain: setup.n, fits: { ols: fit('ols'), ridge: fit('ridge'), lasso: fit('lasso'), elastic: fit('elastic') } };
  }

  // Coefficients and test error along a grid of penalties. The grid is log-spaced because
  // most of the shrinkage happens at small λ.
  const pathCache = { key: '', value: null };
  function regularizationPath({ seed, noise, size, corr, mix, method }, points = 60) {
    const key = [seed, noise, size, corr, mix, method, points].join('|');
    if (pathCache.key === key) return pathCache.value;
    const setup = regularizationSetup({ seed, noise, size, corr });
    const { lambdaMin, lambdaMax } = regularizationLimits;
    const lambdas = Array.from({ length: points }, (_, i) => lambdaMin * (lambdaMax / lambdaMin) ** (i / (points - 1)));
    const weights = lambdas.map(l => regularizationWeights(setup, method, l, mix));
    const rrse = weights.map(w => regularizationScore(setup, w).rrse);
    const best = rrse.reduce((k, v, i) => v < rrse[k] ? i : k, 0);
    const value = { lambdas, weights, rrse, best, olsRrse: regularizationScore(setup, setup.ols).rrse };
    pathCache.key = key; pathCache.value = value;
    return value;
  }

  globalThis.MartinsModels = { identify, classification, regression, regularization, regularizationPath, regularizationLimits, featureNames, factors,
    randomSource, termNames };
})();
