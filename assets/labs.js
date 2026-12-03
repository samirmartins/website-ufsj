(() => {
  'use strict';
  const { t, fmt, icon, link, urls } = globalThis.MartinsUI;
  const models = globalThis.MartinsModels, plots = globalThis.MartinsPlots;
  const idState = { plant: 'nonlinear', mode: 'parameters', dictionary: 'polynomial', noise: 0.08, seed: 718, prediction: 'free', showInput: false };
  const mlState = {
    task: 'classify',
    example: 'curve',
    classify: { shape: 'moons', k: 5, noise: 0.22, seed: 86, train: true, probe: null },
    regress: { shape: 'sine', degree: 3, noise: 0.15, seed: 275, train: true, probe: null },
    sensors: { lambda: 0.30, mix: 0.5, noise: 1.8, seed: 407, method: 'elastic', probe: null }
  };
  const sensorExample = isId => !isId && mlState.task === 'regress' && mlState.example === 'sensors';
  const sensorMethods = () => [
    ['ols', t('Least squares (OLS)', 'Mínimos quadrados (MQO)')],
    ['ridge', 'Ridge'], ['lasso', 'LASSO'], ['elastic', 'Elastic Net']
  ];

  function select(name, title, value, options) {
    return '<label class="control" for="ctl-' + name + '"><span>' + title + '</span><select id="ctl-' + name + '" data-ctl="' + name + '">' +
      options.map(([v, label]) =>
      '<option value="' + v + '"' + (v === value ? ' selected' : '') + '>' + label + '</option>').join('') + '</select></label>';
  }

  function slider(name, title, value, min, max, step, digits) {
    return '<label class="control range" for="ctl-' + name + '"><span>' + title + '<output id="out-' + name + '" for="ctl-' + name + '">' +
      fmt(value, digits) + '</output></span><input id="ctl-' + name + '" data-ctl="' + name + '" type="range" min="' + min + '" max="' + max +
      '" step="' + step + '" value="' + value + '"></label>';
  }

  function segments(name, title, active, items) {
    return '<div class="segments" role="group" aria-label="' + title + '">' + items.map(([value,label]) =>
      '<button type="button" data-switch="' + name + '" data-value="' + value + '" aria-pressed="' + (value === active) + '">' + label +
        '</button>').join('') + '</div>';
  }

  function legend(entries) {
    return '<div class="legend">' + entries.map(([type,label])=>'<span><i class="' + type + '" aria-hidden="true"></i>' + label + '</span>').join('') + '</div>';
  }

  function metric(label, value) {
    return '<div><span>' + label + '</span><strong>' + value + '</strong></div>';
  }

  function head(isId) {
    const name = isId ? t('System identification','Identificação de sistemas') : 'Machine learning';
    const desc = isId ? t('Recover the equation of a dynamic system from its input and output. Then test it on the last 108 samples of the experiment.',
      'Recupere a equação de um sistema dinâmico a partir da entrada e da saída. Depois, teste o modelo nas últimas 108 amostras do experimento.') :
      t('Fit a model on one sample and evaluate it on another. Select a point in the chart to inspect the model’s prediction.',
        'Ajuste um modelo com uma amostra e avalie com outra. Selecione um ponto no gráfico para consultar a previsão do modelo.');
    return '<div class="page-head lab-head"><div class="wrap"><div class="crumb">' + link('#playgrounds','Playgrounds') + '<span>/</span>' +
      name + '</div><h1>' + name + '</h1><p>' + desc + '</p></div></div>';
  }

  function controls(isId) {
    const task = mlState.task, state = isId ? idState : mlState[task];
    let fields = '';
    if (isId) {
      fields = select('plant',t('Generating system','Sistema gerador'),state.plant,[
        ['linear',t('Linear · ARX','Linear · ARX')],['nonlinear',t('Nonlinear · NARX','Não linear · NARX')]]) +
        select('mode',t('Estimation task','Tarefa de estimação'),state.mode,[
          ['parameters',t('Estimate parameters','Estimar parâmetros')],['structure',t('Select model structure','Selecionar a estrutura')]]) +
        (state.mode === 'structure' ? select('dictionary',t('Candidate terms','Termos candidatos'),state.dictionary,[
          ['linear',t('Linear terms only','Apenas termos lineares')],['polynomial',t('Linear and nonlinear','Lineares e não lineares')]]) : '') +
        slider('noise',t('Process noise σ','Ruído de processo σ'),state.noise,0,0.30,0.01,2);
    } else if (sensorExample(isId)) {
      const s = mlState.sensors;
      fields = slider('lambda', t('Penalty strength λ', 'Penalização λ'), s.lambda, 0, 6, 0.05, 2) +
        slider('mix', t('Elastic Net · L1 fraction ρ', 'Elastic Net · fração L1 ρ'), s.mix, 0, 1, 0.05, 2) +
        slider('noise', t('Temperature noise σ (°C)', 'Ruído na temperatura σ (°C)'), s.noise, 0, 4, 0.1, 2);
    } else {
      const cls = task === 'classify';
      fields = select('shape',t('Dataset','Conjunto de dados'),state.shape,cls ? [
        ['moons',t('Two moons','Duas luas')],['clusters',t('Two clusters','Dois grupos')]] : [
        ['sine',t('Sine wave','Senoide')],['quadratic',t('Quadratic curve','Curva quadrática')]]) +
        (cls ? slider('k',t('Neighbors (k)','Vizinhos (k)'),state.k,1,21,2,0) : slider('degree',t('Polynomial degree','Grau do polinômio'),state.degree,1,7,1,0)) +
        slider('noise',cls ? t('Feature noise σ','Ruído nos atributos σ') : t('Output noise σ','Ruído na saída σ'),state.noise,0,0.5,0.01,2);
    }
    return '<aside class="controls"><h2>' + icon('sliders',19) + t('Experiment settings','Configurações') + '</h2>' + fields +
      '<button type="button" class="button sample" id="new-sample">' + icon('shuffle',16) + t('New sample','Nova amostra') +
        '</button><p class="control-note">' + t('The random seed stays fixed until you draw a new sample.',
        'A semente aleatória fica fixa até você gerar uma nova amostra.') + '</p></aside>';
  }

  function layout(isId) {
    let toolbar, chartLegend, plotAttr;
    const cls = mlState.task === 'classify';
    const sensors = sensorExample(isId);
    const interactive = 'tabindex="0" role="group" aria-label="' +
      t('Inspect predictions using the keyboard arrows or by selecting a point.', 'Consulte previsões com as setas do teclado ou selecionando um ponto.') +
      '" aria-describedby="probe-hint"';
    if (isId) {
      toolbar = segments('prediction',t('Prediction mode','Modo de previsão'),idState.prediction,[['free',t('Free run','Simulação livre')],
        ['step',t('One step','Um passo')]]);
      chartLegend = '<div class="signal-key">' + legend([['trace',t('Measured','Medição')],['fit',t('Estimated','Modelo')]]) +
        '<label class="check input-key"><input type="checkbox" data-ctl="showInput"' + (idState.showInput ? ' checked' : '') + '>' +
        t('Show input u[k]','Exibir entrada u[k]') + '</label></div>';
      plotAttr = 'role="img" aria-label="' + t('Measured and modeled outputs on held-out samples. Numerical scores follow the chart.',
        'Saídas medida e estimada nas amostras de teste. As métricas aparecem após o gráfico.') + '"';
    } else if (sensors) {
      toolbar = '<div class="plot-model">' +
        select('method', t('Model on chart', 'Modelo no gráfico'), mlState.sensors.method, sensorMethods()) + '</div>';
      chartLegend = legend([['circle', t('Measured temperature', 'Temperatura medida')], ['diamond', t('Predicted temperature', 'Temperatura prevista')]]);
      plotAttr = interactive;
    } else {
      toolbar = '<label class="check"><input data-ctl="train" type="checkbox"' + (mlState[mlState.task].train ? ' checked' : '') + '> ' +
        t('Show training data','Mostrar dados de treino') + '</label>';
      chartLegend = cls ? legend([['circle',t('Class A','Classe A')],['diamond',t('Class B','Classe B')]]) : legend([['circle',t('Observations',
        'Observações')],['solid-fit',t('Fitted curve','Curva ajustada')]]);
      plotAttr = interactive;
    }
    const plotTitle = isId ? t('Validation signal','Sinal de validação') : cls ? t('Decision boundary','Fronteira de decisão') :
      sensors ? t('Motor temperature on the test set','Temperatura do motor no teste') : t('Regression curve','Curva de regressão');
    const examples = !isId && !cls ? segments('example', t('Regression example', 'Exemplo de regressão'), mlState.example, [
      ['curve', t('Polynomial curve', 'Curva polinomial')], ['sensors', t('Sensor regularization', 'Regularização com sensores')]
    ]) : '';
    const modeRow = isId ? '' : '<div class="task-tabs">' + segments('task',t('Learning task','Tarefa de aprendizado'),mlState.task,
      [['classify', t('Classification','Classificação')],['regress',t('Regression','Regressão')]]) + examples + '</div>';
    const hint = sensors ? t('Test samples sorted by measured temperature. Select a pair or use the left and right arrows to read its error.',
      'Amostras de teste ordenadas pela temperatura medida. Selecione um par ou use as setas esquerda e direita para consultar o erro.') :
      t('Click the chart or use the arrow keys to query the model.', 'Clique no gráfico ou use as setas do teclado para consultar o modelo.');
    return head(isId) + '<div class="wrap section lab-section">' + modeRow + '<div class="lab-layout">' + controls(isId) +
      '<div class="plot-panel"><div class="plot-heading"><h2>' + plotTitle + '</h2>' + toolbar + '</div>' + chartLegend +
      '<canvas class="main-plot" id="experiment-plot" ' + plotAttr + '></canvas>' + (!isId ? '<p class="probe-hint" id="probe-hint">' +
        hint + ' <output id="probe-value" aria-live="polite"></output></p>' : '') +
      '<div class="metrics" id="metrics" aria-live="polite"></div></div></div><div class="lab-explanation' +
      (sensors ? ' sensor-report' : '') + '" id="lab-explanation"></div></div>';
  }

  function equation(ids, weights) {
    const terms = ids.map((id, i) => {
      const value = weights[i];
      const sign = value < 0 ? '− ' : i > 0 ? '+ ' : '';
      return sign + fmt(Math.abs(value), 3) + (models.termNames[id] === '1' ? '' : ' ' + models.termNames[id]);
    });
    return 'ŷ[k] = ' + (terms.join(' ') || '0');
  }

  function interpretationId(result) {
    const isKnown = idState.mode === 'parameters';
    const desc = isKnown ? t('The generating terms are given to the estimator. Ordinary least squares estimates their coefficients from the first 250 usable input–output pairs.',
      'O estimador recebe os termos do sistema gerador. Mínimos quadrados ordinários estimam os coeficientes com os primeiros 250 pares de entrada e saída utilizáveis.') :
      t('Forward selection starts with an empty model. At each step, it adds the candidate term that most reduces the Bayesian information criterion (BIC) on the training set. Coefficients are refitted by least squares.',
        'A seleção progressiva começa com um modelo vazio. A cada passo, entra o termo que mais reduz o critério de informação bayesiano (BIC) no treino. Os coeficientes são reajustados por mínimos quadrados.');
    const prediction = idState.prediction === 'free' ?
      t('Free run uses the model’s own prior outputs after initialization. Only the validation input is supplied at each step.',
        'Na simulação livre, após a inicialização o modelo realimenta suas próprias saídas. A cada passo, ele recebe apenas a entrada de validação.') :
      t('One-step prediction uses the measured prior outputs at each test sample.',
        'Na previsão de um passo, o modelo usa as saídas passadas medidas em cada amostra de teste.');
    const ids = isKnown ? result.known : models.termNames.map((_, i) => i);
    const rows = ids.map(i => {
      const pos = result.ids.indexOf(i);
      const value = pos !== -1 ? fmt(result.weights[pos],3) : result.candidates.includes(i) ? '—' : t('Outside pool','Fora do conjunto');
      return '<tr><th scope="row"><code>' + models.termNames[i] + '</code></th><td>' + value + '</td><td>' + fmt(result.truth[i],3) + '</td></tr>';
    }).join('');
    return '<section class="method"><h2>' + t('Estimated model','Modelo estimado') + '</h2><p class="equation">' + equation(result.ids,
      result.weights) + '</p><p>' + desc + '</p><p>' + prediction + '</p><p>' +
      t('Try setting the noise to zero and comparing the coefficients with the generating system.',
        'Experimente zerar o ruído e comparar os coeficientes estimados com os do sistema gerador.') + '</p>' + link(urls.sysidentDocs,
        icon('network', 18) + t('Explore nonlinear identification with SysIdentPy','Explore identificação não linear com o SysIdentPy'),'button primary') +
      '</section><section class="table-panel"><h2>' + t('Model terms','Termos do modelo') + '</h2><table><thead><tr><th>' + t('Term','Termo') +
        '</th><th>' + t('Estimate','Estimativa') + '</th><th>' + t('True value','Valor real') + '</th></tr></thead><tbody>' + rows +
        '</tbody></table>' + (!isKnown ? '<p class="table-note">' + t('Training BIC','BIC no treino') + ' = ' + fmt(result.bic,1) + '. ' +
        t('A dash marks terms excluded by BIC.', 'O traço indica termos excluídos pelo BIC.') + '</p>' : '') + '</section>';
  }

  function interpretationMl(result, cls) {
    const method = cls ? t('For every location in the plot, the k-nearest-neighbors classifier finds the closest training points and assigns their majority class. The background shows that prediction. Outlined symbols are test observations.',
      'Para cada posição do gráfico, o classificador k-NN encontra os vizinhos mais próximos no treino e atribui a classe majoritária. O fundo mostra essa previsão. Os símbolos contornados são observações de teste.') :
      t('Least squares fits a polynomial to the training points. The line shows its predictions and the outlined points show the unseen observations used to compute the error.',
        'Mínimos quadrados ajustam um polinômio aos pontos de treino. A linha mostra as previsões, e os pontos contornados são as observações de teste usadas no cálculo do erro.');
    const exercise = cls ? t('Set k to 1, then increase it. Watch what happens to small isolated regions and to accuracy on the test set.',
      'Use k igual a 1 e depois aumente esse valor. Observe as pequenas regiões isoladas e a acurácia no conjunto de teste.') :
      t('Choose the quadratic dataset and set the noise to zero. Compare degrees 1 and 2. Then add noise and see whether a higher degree helps on the test set.',
        'Escolha a curva quadrática e zere o ruído. Compare os graus 1 e 2. Depois acrescente ruído e veja se um grau maior ajuda no teste.');
    let detail;
    if (cls) {
      const matrix = result.confusion;
      detail = '<h2>' + t('Confusion matrix','Matriz de confusão') + '</h2><table><thead><tr><th>' + t('Observed','Observada') + '</th><th>' +
        t('Predicted A','Prevista A') + '</th><th>' + t('Predicted B','Prevista B') + '</th></tr></thead><tbody>' + matrix.map((r,
        i)=>'<tr><th>' + (i ? 'B':'A') + '</th><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') +
        '</tbody></table><p class="table-note">' + t('Counts on 60 test observations, 30 per class.',
        'Contagens em 60 observações de teste, 30 por classe.') + '</p>';
    } else {
      detail = '<h2>' + t('Polynomial coefficients','Coeficientes do polinômio') + '</h2><table><thead><tr><th>' + t('Term','Termo') +
        '</th><th>' + t('Estimate','Estimativa') + '</th></tr></thead><tbody>' + result.weights.map((v,i)=>'<tr><th scope="row">' +
        (i === 0 ? '1' : i === 1 ? 'x' : 'x<sup>' + i + '</sup>') + '</th><td>' + fmt(v,3) + '</td></tr>').join('') + '</tbody></table>';
    }
    return '<section class="method"><h2>' + (cls ? t('How the classifier works','Como funciona o classificador') : t('How the curve is fitted',
      'Como a curva é ajustada')) + '</h2><p>' + method + '</p><p>' + exercise + '</p>' + link(t(urls.ml, urls.github + '/machine_learning_pt-br'),icon('github', 18) + t('Course notebooks on GitHub',
      'Notebooks da disciplina no GitHub'),'button primary') + '</section><section class="table-panel">' + detail + '</section>';
  }

  function sensorReport(result, selected) {
    const methods = sensorMethods();
    const headName = (key, name) => key === 'ols' ? t('OLS', 'MQO') : name;
    const highlight = key => key === selected ? ' class="selected-fit"' : '';
    const performance = methods.map(([key, name]) => {
      const fit = result.fits[key];
      return '<tr' + highlight(key) + '><th scope="row">' + headName(key, name) + '</th><td>' +
        fmt(fit.rrse, 3) + '</td><td>' + fmt(fit.r2, 3) + '</td><td>' + fit.active + '</td></tr>';
    }).join('');
    const headers = methods.map(([key, name]) => '<th scope="col"' + highlight(key) + '>' + headName(key, name) + '</th>').join('');
    const weights = models.sensorNames.map((name, i) => {
      const cells = methods.map(([key]) => {
        const w = result.fits[key].weights[i], magnitude = Math.abs(w);
        let shown = fmt(w, 3);
        if (magnitude <= 1e-8) shown = '0';
        else if (magnitude < 0.0005) shown = fmt(w * 1e6, 1) + '×10⁻⁶';
        return '<td' + highlight(key) + '>' + shown + '</td>';
      }).join('');
      return '<tr><th scope="row">' + name + '</th>' + cells + '</tr>';
    }).join('');
    const notes = t('I₁ and I₂ measure motor current. The two speed channels n₁ and n₂ also track each other. Tₐ is ambient temperature. N₁–N₃ are independent noise channels.',
      'I₁ e I₂ medem a corrente do motor. Os dois canais de rotação n₁ e n₂ também são correlacionados. Tₐ é a temperatura ambiente. N₁–N₃ são canais de ruído independente.');
    return '<section class="table-panel"><h2>' + t('Compare the models', 'Compare os modelos') + '</h2><p>' +
      t('All four models use the same 48 training and 72 test observations from a simulated motor bench.',
        'Os quatro modelos usam as mesmas 48 observações de treino e 72 de teste de uma bancada de motor simulada.') +
      '</p><table><thead><tr><th>' + t('Model', 'Modelo') + '</th><th>RRSE</th><th>R²</th><th>' +
      t('Active sensors', 'Sensores ativos') + '</th></tr></thead><tbody>' + performance + '</tbody></table><p>' +
      t('At λ = 0, all four fits coincide. Increasing λ shrinks the coefficient vector in Ridge. The L1 penalty in LASSO can set individual coefficients to zero. In Elastic Net, move ρ from 0 (Ridge) to 1 (LASSO).',
        'Com λ = 0, os quatro ajustes coincidem. Aumentar λ reduz a norma do vetor de coeficientes no Ridge. A penalização L1 do LASSO pode zerar coeficientes individuais. No Elastic Net, varie ρ entre 0 (Ridge) e 1 (LASSO).') +
      '</p></section><section class="table-panel"><h2>' + t('Sensor coefficients', 'Coeficientes dos sensores') + '</h2><p>' + notes +
      '</p><div class="coef-scroll" tabindex="0" role="region" aria-label="' + t('Sensor coefficient comparison', 'Comparação dos coeficientes dos sensores') +
      '"><table><thead><tr><th scope="col">' + t('Channel', 'Canal') + '</th>' + headers + '</tr></thead><tbody>' + weights +
      '</tbody></table></div><p class="table-note">' +
      t('Each coefficient is in °C per training standard deviation of that sensor. Centering and scaling use only training data. The intercept is the mean training temperature.',
        'Cada coeficiente está em °C por desvio padrão do sensor no treino. A centralização e a escala usam apenas as amostras de treino. O intercepto é a temperatura média de treino.') +
      '</p></section>';
  }

  function mountSensors(root, canvas, rerender) {
    const state = mlState.sensors;
    let result, axes;
    function draw() {
      const fit = result.fits[state.method];
      axes = plots.temperaturePlot(canvas, result, state.method, state.probe, {
        x: t('Test rank', 'Ordem no teste'), y: '°C', fmt
      });
      const i = state.probe;
      document.getElementById('probe-value').textContent = i === null ? '' :
        t('Test sample ', 'Amostra de teste ') + (i + 1) + ' · y = ' + fmt(result.observed[i]) + ' °C · ŷ = ' +
        fmt(fit.predicted[i]) + ' °C · y − ŷ = ' + fmt(result.observed[i] - fit.predicted[i]) + ' °C';
    }
    function update() {
      result = models.sensorRegression(state);
      const fit = result.fits[state.method];
      document.getElementById('metrics').innerHTML = metric(t('Test RRSE', 'RRSE no teste'), fmt(fit.rrse, 3)) +
        metric(t('Test R²', 'R² no teste'), fmt(fit.r2, 3)) +
        metric(t('Active sensors', 'Sensores ativos'), fit.active + ' / ' + models.sensorNames.length);
      document.getElementById('lab-explanation').innerHTML = sensorReport(result, state.method);
      draw();
    }
    bindControls(root, state, rerender, update, draw);
    canvas.addEventListener('click', e => {
      if (!axes) return;
      const box = canvas.getBoundingClientRect();
      const [rank] = axes.from(e.clientX - box.left, e.clientY - box.top);
      state.probe = result.order[Math.round(rank) - 1];
      draw();
    });
    canvas.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
      e.preventDefault();
      const last = result.order.length - 1;
      let rank = result.order.indexOf(state.probe);
      if (e.key === 'Home') rank = 0;
      else if (e.key === 'End') rank = last;
      else if (e.key === 'ArrowRight') rank++;
      else if (e.key === 'ArrowLeft') rank--;
      state.probe = result.order[Math.max(0, Math.min(last, rank))];
      draw();
    });
    update();
    return draw;
  }

  function bindControls(root, state, rerender, update, draw) {
    root.addEventListener('input', event => {
      const el = event.target;
      if (el.type !== 'range') return;
      const name = el.dataset.ctl;
      state[name] = Number(el.value);
      document.getElementById('out-' + name).textContent = fmt(state[name], name === 'k' || name === 'degree' ? 0 : 2);
      update();
    });
    root.addEventListener('change', event => {
      const el = event.target;
      if (!el.dataset.ctl || el.type === 'range') return;
      if (el.type === 'checkbox') { state[el.dataset.ctl] = el.checked; draw(); return; }
      state[el.dataset.ctl] = el.value;
      if (el.dataset.ctl === 'mode') {
        rerender();
        document.getElementById('ctl-mode').focus({ preventScroll: true });
        return;
      }
      if (el.dataset.ctl === 'shape') state.probe = null;
      update();
    });
    root.addEventListener('click', event => {
      const sw = event.target.closest('[data-switch]');
      if (sw) {
        const name = sw.dataset.switch;
        if (name === 'prediction') idState.prediction = sw.dataset.value;
        else mlState[name] = sw.dataset.value;
        rerender();
        document.querySelector('[data-switch="' + sw.dataset.switch + '"][aria-pressed="true"]').focus({ preventScroll: true });
      } else if (event.target.closest('#new-sample')) {
        state.seed = (state.seed + 9973) >>> 0;
        if ('probe' in state) state.probe = null;
        update();
      }
    });
  }

  function mount(isId, rerender) {
    const root = document.querySelector('.lab-section');
    const canvas = document.getElementById('experiment-plot');
    if (sensorExample(isId)) return mountSensors(root, canvas, rerender);
    const cls = mlState.task === 'classify';
    const state = isId ? idState : mlState[mlState.task];
    let result, axes;
    function draw() {
      if (!result) return;
      if (isId) {
        plots.timePlot(canvas, result, { x: t('Sample k','Amostra k'), y: state.showInput ? 'u[k], y[k]' : 'y[k]', fmt }, state.showInput);
      } else {
        axes = plots.learningPlot(canvas, result, mlState.task, state.train, state.probe, { x: cls ? 'x₁' : 'x', y: cls ? 'x₂' : 'y', fmt });
        if (cls && state.probe && axes) {
          const [x,y] = state.probe;
          state.probe = [Math.max(axes.xlim[0], Math.min(axes.xlim[1], x)), Math.max(axes.ylim[0], Math.min(axes.ylim[1], y))];
        }
        const p = state.probe;
        document.getElementById('probe-value').textContent = p ? (cls ? 'x₁ = ' + fmt(p[0]) + ' · x₂ = ' + fmt(p[1]) + ' · ' + t('Class ',
          'Classe ') + (result.predict(...p) ? 'B' : 'A') : 'x = ' + fmt(p[0]) + ' · ŷ = ' + fmt(result.predict(p[0]))) : '';
      }
    }
    function update() {
      result = isId ? models.identify(state) : cls ? models.classification(state) : models.regression(state);
      const summary = isId ?
        metric(t('Test RRSE','RRSE no teste'),fmt(result.rrse,3)) + metric(t('Test R²','R² no teste'),fmt(result.r2,3)) + metric(t('Model terms',
          'Termos do modelo'),result.ids.length) :
        cls ? metric(t('Test accuracy','Acurácia no teste'),fmt(100 * result.accuracy,1) + '%') + metric(t('Correct predictions',
          'Acertos no teste'),result.correct + ' / ' + result.test.length) + metric(t('Training samples','Amostras de treino'),result.train.length) :
        metric(t('Test RRSE','RRSE no teste'),fmt(result.rrse,3)) + metric(t('Test R²','R² no teste'),fmt(result.r2,3)) +
          metric(t('Train / test','Treino / teste'),result.train.length + ' / ' + result.test.length);
      document.getElementById('metrics').innerHTML = summary;
      document.getElementById('lab-explanation').innerHTML = isId ? interpretationId(result) : interpretationMl(result, cls);
      draw();
    }
    bindControls(root, state, rerender, update, draw);
    if (!isId) {
      canvas.addEventListener('click', e => {
        if (!axes) return;
        const box = canvas.getBoundingClientRect();
        state.probe = axes.from(e.clientX - box.left, e.clientY - box.top);
        draw();
      });
      canvas.addEventListener('keydown', e => {
        if (!axes || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)) return;
        e.preventDefault();
        const { xlim, ylim } = axes;
        const [x,y] = state.probe || [(xlim[0]+xlim[1])/2,(ylim[0]+ylim[1])/2];
        const dx = (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * (xlim[1]-xlim[0])/40;
        const dy = (Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')) * (ylim[1]-ylim[0])/40;
        state.probe = [Math.max(xlim[0],Math.min(xlim[1],x+dx)),Math.max(ylim[0],Math.min(ylim[1],y+dy))];
        draw();
      });
    }
    update();
    return draw;
  }

  globalThis.MartinsLabs = { layout, mount };
})();
