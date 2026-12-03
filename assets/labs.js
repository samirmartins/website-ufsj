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
    regularize: { lambda: 0.30, mix: 0.5, noise: 2, size: 24, corr: 0.90, seed: 107, method: 'elastic', probe: null },
    regView: 'path'
  };
  const regularizeExample = isId => !isId && mlState.task === 'regress' && mlState.example === 'regularize';
  const groupOf = [];
  models.factors.forEach((factor, g) => factor.features.forEach(j => { groupOf[j] = g; }));
  const scenarios = [
    ['standard', { size: 24, corr: 0.90, noise: 2.0, lambda: 0.30, seed: 107 }],
    ['few', { size: 14, corr: 0.90, noise: 2.0, lambda: 0.40, seed: 128 }],
    ['twins', { size: 40, corr: 0.99, noise: 1.5, lambda: 0.30, seed: 100 }],
    ['noisy', { size: 30, corr: 0.90, noise: 3.5, lambda: 0.50, seed: 184 }]
  ];
  const scenarioOf = s => (scenarios.find(([, p]) => ['size', 'corr', 'noise', 'lambda'].every(k => Math.abs(s[k] - p[k]) < 1e-9)) || ['custom'])[0];
  const scenarioNames = () => ({
    standard: t('Standard', 'Padrão'), few: t('Few samples', 'Poucas amostras'), twins: t('Twin variables', 'Variáveis gêmeas'),
    noisy: t('High noise', 'Muito ruído'), custom: t('Custom', 'Personalizado')
  });
  const regMethods = () => [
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
    } else if (regularizeExample(isId)) {
      const s = mlState.regularize, active = scenarioOf(s), names = scenarioNames();
      const choices = scenarios.map(([id]) => id).concat(active === 'custom' ? ['custom'] : []);
      fields = '<label class="control" for="ctl-scenario"><span>' + t('Scenario', 'Cenário') + '</span><select id="ctl-scenario" data-preset-select>' +
        choices.map(id => '<option value="' + id + '"' + (id === active ? ' selected' : '') + '>' + names[id] + '</option>').join('') + '</select></label>' +
        slider('lambda', t('Penalty strength λ', 'Penalização λ'), s.lambda, 0, 4, 0.01, 2) +
        slider('mix', t('Elastic Net · L1 fraction ρ', 'Elastic Net · fração L1 ρ'), s.mix, 0, 1, 0.05, 2) +
        slider('noise', t('Output noise σ', 'Ruído na saída σ'), s.noise, 0, 4, 0.1, 2) +
        slider('size', t('Training samples n', 'Amostras de treino n'), s.size, 12, 60, 2, 0) +
        slider('corr', t('Correlation inside pairs', 'Correlação dentro dos pares'), s.corr, 0.3, 0.99, 0.01, 2);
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
    const reg = regularizeExample(isId), regPath = reg && mlState.regView === 'path';
    if (reg && regPath && mlState.regularize.method === 'ols') mlState.regularize.method = 'elastic';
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
    } else if (reg) {
      const methods = regMethods().filter(([key]) => !regPath || key !== 'ols');
      toolbar = '<div class="plot-model">' + segments('regView', t('Chart view', 'Visualização'), mlState.regView, [
        ['path', t('Regularization path', 'Caminho de regularização')], ['predict', t('Test predictions', 'Previsões no teste')]]) +
        select('method', t('Model', 'Modelo'), mlState.regularize.method, methods) + '</div>';
      const groups = [t('Factor A · x₁, x₂', 'Fator A · x₁, x₂'), t('Factor B · x₃, x₄', 'Fator B · x₃, x₄'),
        t('Factor C · x₅', 'Fator C · x₅'), t('No effect · x₆–x₈', 'Sem efeito · x₆–x₈')];
      chartLegend = regPath ? legend(groups.map((label, g) => ['swatch g' + g, label]).concat([['marker', t('Current λ', 'λ atual')]])) :
        legend([['circle', t('Observed y', 'y observado')], ['diamond', t('Predicted ŷ', 'ŷ previsto')]]);
      plotAttr = 'tabindex="0" role="group" aria-label="' + (regPath ?
        t('Set the penalty λ by selecting a position on the chart or using the arrow keys.', 'Defina a penalização λ selecionando uma posição no gráfico ou usando as setas do teclado.') :
        t('Inspect predictions using the keyboard arrows or by selecting a point.', 'Consulte previsões com as setas do teclado ou selecionando um ponto.')) +
        '" aria-describedby="probe-hint"';
    } else {
      toolbar = '<label class="check"><input data-ctl="train" type="checkbox"' + (mlState[mlState.task].train ? ' checked' : '') + '> ' +
        t('Show training data','Mostrar dados de treino') + '</label>';
      chartLegend = cls ? legend([['circle',t('Class A','Classe A')],['diamond',t('Class B','Classe B')]]) : legend([['circle',t('Observations',
        'Observações')],['solid-fit',t('Fitted curve','Curva ajustada')]]);
      plotAttr = interactive;
    }
    const plotTitle = isId ? t('Validation signal','Sinal de validação') : cls ? t('Decision boundary','Fronteira de decisão') :
      reg ? (regPath ? t('Coefficients and test error along λ', 'Coeficientes e erro de teste ao longo de λ') : t('Predictions on the test set', 'Previsões no conjunto de teste')) :
      t('Regression curve','Curva de regressão');
    const examples = !isId && !cls ? segments('example', t('Regression example', 'Exemplo de regressão'), mlState.example, [
      ['curve', t('Polynomial curve', 'Curva polinomial')], ['regularize', t('Regularization', 'Regularização')]
    ]) : '';
    const modeRow = isId ? '' : '<div class="task-tabs">' + segments('task',t('Learning task','Tarefa de aprendizado'),mlState.task,
      [['classify', t('Classification','Classificação')],['regress',t('Regression','Regressão')]]) + examples + '</div>';
    const hint = reg ? (regPath ? t('Click the chart or use the left and right arrows to set λ. Dashed lines mark the second variable of each pair.',
      'Clique no gráfico ou use as setas esquerda e direita para definir λ. As linhas tracejadas marcam a segunda variável de cada par.') :
      t('Test samples sorted by observed y. Select a pair or use the left and right arrows to read its error.',
      'Amostras de teste ordenadas pelo y observado. Selecione um par ou use as setas esquerda e direita para consultar o erro.')) :
      t('Click the chart or use the arrow keys to query the model.', 'Clique no gráfico ou use as setas do teclado para consultar o modelo.');
    return head(isId) + '<div class="wrap section lab-section">' + modeRow + '<div class="lab-layout">' + controls(isId) +
      '<div class="plot-panel"><div class="plot-heading"><h2>' + plotTitle + '</h2>' + toolbar + '</div>' + chartLegend +
      (reg ? '<div class="plot-split">' : '') + '<canvas class="main-plot' + (reg ? ' tall' : '') + '" id="experiment-plot" ' + plotAttr + '></canvas>' +
      (reg ? '<aside class="coef-panel" id="coef-panel" aria-label="' + t('Coefficients of the selected model', 'Coeficientes do modelo selecionado') + '"></aside></div>' : '') + (!isId ? '<p class="probe-hint" id="probe-hint">' +
        hint + ' <output id="probe-value" aria-live="polite"></output></p>' : '') +
      '<div class="metrics" id="metrics" aria-live="polite"></div></div></div><div class="lab-explanation' +
      (reg ? ' reg-report' : '') + '" id="lab-explanation"></div></div>';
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

  // Coefficient bars sit beside the chart, so they stay in view while the penalty slider moves.
  function coefPanel(result, selected, lambda) {
    const names = models.featureNames, ols = result.fits.ols, fit = result.fits[selected];
    const showOls = selected !== 'ols';
    const peak = Math.max(1e-9, ...fit.weights.map(Math.abs), ...ols.weights.map(Math.abs));
    const shown = v => Math.abs(v) <= 1e-8 ? '0' : fmt(v, 2);
    const modelName = regMethods().find(([key]) => key === selected)[1];
    const rows = names.map((name, j) => {
      const w = fit.weights[j], g = groupOf[j];
      const bar = '<span class="bar g' + g + '" style="width:' + (Math.abs(w) / peak * 50).toFixed(2) + '%;' + (w < 0 ? 'right' : 'left') + ':50%"></span>';
      const tick = showOls ? '<span class="ols-tick" style="left:' + (50 + ols.weights[j] / peak * 50).toFixed(2) + '%"></span>' : '';
      return '<tr><th scope="row"><i class="dot g' + g + '" aria-hidden="true"></i>' + name + '</th><td class="bar-cell"><div class="bar-track">' +
        bar + tick + '</div></td><td>' + shown(w) + '</td></tr>';
    }).join('');
    return '<h3>' + t('Coefficients', 'Coeficientes') + '</h3><p class="coef-caption">' + modelName + (selected === 'ols' ? '' : ' · λ = ' + fmt(lambda)) + '</p>' +
      '<table class="coef-table"><tbody>' + rows + '</tbody></table><p class="coef-key">' +
      (showOls ? '<i class="ols-key" aria-hidden="true"></i>' + t('Mark = OLS coefficient', 'Marca = coeficiente do MQO') : '') + '</p>';
  }

  function regularizeReport(result, path, selected, scenario) {
    const methods = regMethods();
    const names = models.featureNames, ols = result.fits.ols, fit = result.fits[selected];
    const headName = (key, name) => key === 'ols' ? t('OLS', 'MQO') : name;
    const highlight = key => key === selected ? ' class="selected-fit"' : '';
    const performance = methods.map(([key, name]) => {
      const f = result.fits[key];
      return '<tr' + highlight(key) + '><th scope="row">' + headName(key, name) + '</th><td>' +
        fmt(f.rrse, 3) + '</td><td>' + fmt(f.r2, 3) + '</td><td>' + f.active + ' / ' + names.length + '</td></tr>';
    }).join('');
    const noiseKept = fit.weights.filter((v, j) => groupOf[j] === 3 && Math.abs(v) > 1e-8).length;
    const modelName = headName(selected, regMethods().find(([key]) => key === selected)[1]);
    const lessons = {
      standard: t('Move λ along the path. Ridge shrinks every coefficient together, while LASSO sets the no-effect variables x₆–x₈ to zero first.',
        'Varie λ ao longo do caminho. O Ridge reduz todos os coeficientes juntos, enquanto o LASSO zera primeiro as variáveis sem efeito x₆–x₈.'),
      few: t('With so few training samples for eight variables, OLS is unstable and tends to have the largest test error. Penalized models accept a little bias to cut the variance.',
        'Com tão poucas amostras de treino para oito variáveis, o MQO é instável e tende a ter o maior erro de teste. Os modelos penalizados aceitam um pouco de viés para reduzir a variância.'),
      twins: t('Inside each pair the variables are almost copies of each other. OLS may split the weight very unevenly between twins, Ridge shares it almost equally, and LASSO tends to keep only one of them.',
        'Dentro de cada par, as variáveis são quase cópias uma da outra. O MQO pode dividir o peso de forma muito desigual entre os gêmeos, o Ridge o divide quase igualmente, e o LASSO tende a manter apenas um deles.'),
      noisy: t('When the noise is high, the data say less, so a stronger penalty pays off: the lowest point of the error curve tends to move to the right.',
        'Com muito ruído, os dados informam menos, então uma penalização maior compensa: o ponto mais baixo da curva de erro tende a se deslocar para a direita.'),
      custom: t('Change one setting at a time and watch the path and the error curve respond. The scenario menu restores a preset.',
        'Altere um parâmetro por vez e observe a resposta do caminho e da curva de erro. O menu de cenário restaura uma predefinição.')
    };
    const lowest = path ? '<p>' + t('Along the ' + modelName + ' path the lowest test RRSE is ', 'Ao longo do caminho do ' + modelName + ', o menor RRSE de teste é ') +
      '<strong>' + fmt(path.rrse[path.best], 3) + '</strong>' + t(' at λ = ', ' em λ = ') + '<strong>' + fmt(path.lambdas[path.best]) + '</strong>' +
      t('. OLS gives ', '. O MQO fornece ') + '<strong>' + fmt(path.olsRrse, 3) + '</strong>.</p>' : '';
    return '<section class="table-panel"><h2>' + t('Compare the models', 'Compare os modelos') + '</h2><p>' +
      t('All four models use the same ' + result.nTrain + ' training and ' + result.observed.length + ' test observations. The target y depends on three hidden factors. x₁ and x₂ are noisy copies of factor A, x₃ and x₄ of factor B, x₅ follows factor C, and x₆–x₈ are pure noise.',
        'Os quatro modelos usam as mesmas ' + result.nTrain + ' observações de treino e ' + result.observed.length + ' de teste. A saída y depende de três fatores ocultos. x₁ e x₂ são cópias ruidosas do fator A, x₃ e x₄ do fator B, x₅ acompanha o fator C, e x₆–x₈ são puro ruído.') +
      '</p><table><thead><tr><th>' + t('Model', 'Modelo') + '</th><th>RRSE</th><th>R²</th><th>' +
      t('Active', 'Ativas') + '</th></tr></thead><tbody>' + performance +  '</tbody></table></section><section class="table-panel"><h2>' + t('What to notice', 'O que observar') + '</h2><p>' + lessons[scenario] + '</p>' + lowest + '<p>' +
      t('No-effect variables kept by ' + modelName + ': ', 'Variáveis sem efeito mantidas pelo ' + modelName + ': ') + '<strong>' + noiseKept + ' / 3</strong>.</p>' +
      '<p class="table-note">' + t('Choosing λ on the test set is optimistic. In practice, choose it by cross-validation on the training data.',
        'Escolher λ no conjunto de teste é otimista. Na prática, escolha λ por validação cruzada nos dados de treino.') + '</p><p class="table-note">' +
      t('Each coefficient is in units of y per training standard deviation of that variable. Centering and scaling use only training data. The intercept is the mean training y.',
        'Cada coeficiente está em unidades de y por desvio padrão da variável no treino. A centralização e a escala usam apenas as amostras de treino. O intercepto é a média de y no treino.') +
      '</p></section>';
  }

  function mountRegularize(root, canvas, rerender) {
    const state = mlState.regularize;
    let result, path, axes;
    const isPath = () => mlState.regView === 'path';
    function draw() {
      if (!result) return;
      const fit = result.fits[state.method], out = document.getElementById('probe-value');
      if (isPath()) {
        axes = plots.pathPlot(canvas, path, state.lambda, groupOf, {
          fmt, x: 'λ', coef: t('Coefficient', 'Coeficiente'), rrse: t('Test RRSE', 'RRSE no teste'),
          best: t('Lowest error', 'Menor erro'), ols: t('OLS', 'MQO')
        });
        out.textContent = 'λ = ' + fmt(state.lambda) + ' · RRSE = ' + fmt(fit.rrse, 3) + ' · ' + t('active ', 'ativas ') + fit.active + ' / ' + models.featureNames.length;
        return;
      }
      axes = plots.predictionPlot(canvas, result, state.method, state.probe, { x: t('Test rank', 'Ordem no teste'), y: 'y', fmt });
      const i = state.probe;
      out.textContent = i === null ? '' : t('Test sample ', 'Amostra de teste ') + (i + 1) + ' · y = ' + fmt(result.observed[i]) +
        ' · ŷ = ' + fmt(fit.predicted[i]) + ' · y − ŷ = ' + fmt(result.observed[i] - fit.predicted[i]);
    }
    function update() {
      result = models.regularization(state);
      path = state.method === 'ols' ? null : models.regularizationPath(state);
      const fit = result.fits[state.method];
      const mix = document.getElementById('ctl-mix');
      if (mix) mix.disabled = state.method !== 'elastic';
      document.getElementById('metrics').innerHTML = metric(t('Test RRSE', 'RRSE no teste'), fmt(fit.rrse, 3)) +
        metric(t('Test R²', 'R² no teste'), fmt(fit.r2, 3)) +
        metric(t('Active variables', 'Variáveis ativas'), fit.active + ' / ' + models.featureNames.length);
      document.getElementById('coef-panel').innerHTML = coefPanel(result, state.method, state.lambda);
      document.getElementById('lab-explanation').innerHTML = regularizeReport(result, path, state.method, scenarioOf(state));
      draw();
    }
    function setLambda(value) {
      state.lambda = Math.max(models.regularizationLimits.lambdaMin, Math.min(models.regularizationLimits.lambdaMax, Math.round(value * 100) / 100));
      document.getElementById('ctl-lambda').value = state.lambda;
      document.getElementById('out-lambda').textContent = fmt(state.lambda);
      update();
    }
    bindControls(root, state, rerender, update, draw);
    root.addEventListener('change', event => {
      const el = event.target;
      if (!('presetSelect' in el.dataset) || el.value === 'custom') return;
      Object.assign(state, scenarios.find(([id]) => id === el.value)[1], { probe: null });
      rerender();
      document.getElementById('ctl-scenario').focus({ preventScroll: true });
    });
    canvas.addEventListener('click', e => {
      if (!axes) return;
      const box = canvas.getBoundingClientRect();
      if (isPath()) return setLambda(axes.fromX(e.clientX - box.left));
      const [rank] = axes.from(e.clientX - box.left, e.clientY - box.top);
      state.probe = result.order[Math.round(rank) - 1];
      draw();
    });
    canvas.addEventListener('keydown', e => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(e.key) && !(!isPath() && ['Enter', ' '].includes(e.key))) return;
      e.preventDefault();
      if (isPath()) {
        const { lambdaMin, lambdaMax } = models.regularizationLimits;
        if (e.key === 'Home') return setLambda(lambdaMin);
        if (e.key === 'End') return setLambda(lambdaMax);
        const base = Math.max(state.lambda, lambdaMin / 1.15);
        return setLambda(e.key === 'ArrowRight' ? Math.max(base * 1.15, base + 0.01) : base / 1.15);
      }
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
      document.getElementById('out-' + name).textContent = fmt(state[name], ['k', 'degree', 'size'].includes(name) ? 0 : 2);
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
    if (regularizeExample(isId)) return mountRegularize(root, canvas, rerender);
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
