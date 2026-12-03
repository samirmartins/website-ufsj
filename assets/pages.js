(() => {
  'use strict';
  const { t, icon, urls, link, socials, profileLinks, pageHead, sectionTitle } = globalThis.MartinsUI;
  const action = (href, name, symbol, primary = false) => link(href, icon(symbol, 18) + name, 'button' + (primary ? ' primary' : ''));
  const textLinks = pairs => '<div class="text-links">' + pairs.map(([url, name]) => link(url, name)).join('') + '</div>';

  function labCards() {
    const labs = [
      ['system-id', 'mini-signal', 'wave', t('System identification','Identificação de sistemas'),
        t('Estimate coefficients or discover which past inputs and outputs belong in a model.',
          'Estime coeficientes ou descubra quais entradas e saídas passadas devem compor um modelo.'),
        t('Measured output','Saída medida'), t('Model','Modelo')],
      ['machine-learning', 'mini-class', 'network', 'Machine learning',
        t('Explore decision boundaries, fit curves and compare Ridge, LASSO and Elastic Net on sensor data.',
          'Explore fronteiras de decisão, ajuste curvas e compare Ridge, LASSO e Elastic Net com dados de sensores.'),
        t('Class A','Classe A'), t('Class B','Classe B')]
    ];
    return '<div class="lab-cards">' + labs.map(([route, canvas, symbol, title, desc, a, b]) =>
      '<a class="lab-card" href="#' + route + '"><div class="mini-chart ' + canvas + '"><div class="mini-key"><span>' + a + '</span><span>' + b +
        '</span></div><canvas data-plot="' + canvas + '" aria-hidden="true"></canvas></div><div class="lab-card-body"><div class="card-name">' +
        icon(symbol, 24) + '<h3>' + title + '</h3></div><p>' + desc + '</p><span class="card-action">' + icon('play', 15) + t('Open playground',
        'Abrir playground') + '</span></div></a>'
    ).join('') + '</div>';
  }

  function artwork() {
    return '<figure class="hero-art" aria-label="' + t('Portrait of Samir Martins with a plot of damped impulse responses',
      'Retrato de Samir Martins com um gráfico de respostas ao impulso amortecidas') +
      '"><div class="art-grid"></div><div class="art-orbit"><div class="orbit-line"></div><div class="portrait-wrap"><img src="./assets/samir-martins.webp" width="630" height="840" fetchpriority="high" alt="Samir Angelo Milani Martins"></div></div><div class="art-cross cross-a" aria-hidden="true"></div><div class="art-cross cross-b" aria-hidden="true"></div><canvas class="mesh" data-plot="field" aria-hidden="true"></canvas><figcaption><i aria-hidden="true"></i>h[k] <span>/</span> ' +
      t('Impulse response','Resposta ao impulso') + '</figcaption></figure>';
  }

  function home() {
    return '<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><div class="eyebrow"><span class="rule"></span>' +
      t('Professor · PhD in Electrical Engineering · UFSJ','Professor · Doutor em Engenharia Elétrica · UFSJ') +
      '</div><h1>Samir <em>Martins</em></h1><p class="hero-description">' +
      t('I use <strong>system identification</strong> and <strong>machine learning</strong> to model physical systems from experimental data.',
        'Uso <strong>identificação de sistemas</strong> e <strong>machine learning</strong> para modelar sistemas físicos a partir de dados experimentais.') +
      '</p><div class="hero-buttons">' + action('#playgrounds', t('Explore the playgrounds','Explorar os playgrounds'), 'play', true) +
        action('#research',t('My research','Minha pesquisa'),'book') + '</div>' + socials() + '</div>' + artwork() + '</div></section>' +
      '<section class="wrap section home-labs">' + sectionTitle(t('Interactive playgrounds','Playgrounds interativos'),
        '<span class="section-note">' + t('Run experiments in your browser','Faça experimentos no navegador') + '</span>') + labCards() + '</section>' +
      '<section class="wrap home-software">' + sectionTitle(t('Selected software','Software em destaque'), link(urls.github,t('All software',
        'Ver projetos'),'quiet-link')) +
      '<div class="software-strip"><div><span class="project-code">' + icon('wave',22) + '</span><div><h3>' + link(urls.pydaq,'PYDAQ') +
        '</h3><p>' + t('Data acquisition and experimental analysis in Python.','Aquisição de dados e análise experimental em Python.') +
        '</p></div></div><div><span class="project-code">' + icon('network',22) + '</span><div><h3>' + link(urls.sysident,'SysIdentPy') +
        '</h3><p>' + t('Nonlinear system identification with NARMAX models.','Identificação de sistemas não lineares com modelos NARMAX.') +
        '</p></div></div></div></section>';
  }

  function playgrounds() {
    return pageHead('Playgrounds',t('Interactive playgrounds','Playgrounds interativos'),
      t('Work with synthetic data from a known process. Change one setting, keep the sample fixed and see exactly what changes on the test set.',
      'Trabalhe com dados sintéticos de um processo conhecido. Mude uma configuração, mantenha a amostra fixa e veja o que muda no conjunto de teste.')) +
      '<section class="wrap section">' + labCards() + '</section>';
  }

  function research() {
    const areas = [
      ['wave', t('Nonlinear system identification','Identificação de sistemas não lineares'),
        t('Which past inputs and outputs explain a system’s response? I study how to select NARX and NARMAX model structures, estimate their parameters and evaluate their behavior in free-run simulation.',
        'Quais entradas e saídas passadas explicam a resposta de um sistema? Estudo como selecionar estruturas NARX e NARMAX, estimar seus parâmetros e avaliar seu comportamento em simulação livre.'),
        '#system-id', t('Identify a system','Identificar um sistema')],
      ['network', t('Machine learning for engineering','Machine learning na engenharia'),
        t('I use classification and regression to extract information from signals and time series. Testing a model on unseen data is part of the experiment.',
        'Uso classificação e regressão para extrair informações de sinais e séries temporais. Testar o modelo com dados que ficaram fora do ajuste faz parte do experimento.'),
        '#machine-learning', t('Fit a model','Ajustar um modelo')],
      ['sliders', t('Model-based control and instrumentation','Controle baseado em modelos e instrumentação'),
        t('I work with data acquisition, signal processing and control of physical processes.',
        'Trabalho com aquisição de dados, processamento de sinais e controle de processos físicos.'),
        urls.pydaqDocs, t('Explore PYDAQ','Conhecer o PYDAQ')]
    ];
    const papers = [
      ['2026','Detection of Generalized Synchronization in Chaotic Oscillators Using Multiobjective System Identification','Samir A. M. Martins',
        'International Journal of Bifurcation and Chaos',urls.syncPaper],
      ['2023','PYDAQ: Data Acquisition and Experimental Analysis with Python','Samir A. M. Martins','Journal of Open Source Software',urls.pydaqPaper],
      ['2021','Meta-Model Structure Selection: Building Polynomial NARX Model for Regression and Classification',
        'Wilson R. Lacerda Junior, Samir A. M. Martins & Erivelton G. Nepomuceno','arXiv preprint',urls.metaPaper,'arXiv'],
      ['2020','SysIdentPy: A Python package for System Identification using NARMAX models',
        'Wilson Rocha Lacerda, Luan P. C. da Andrade, Samuel C. P. Oliveira & Samir A. M. Martins','Journal of Open Source Software',urls.sysidentPaper],
      ['2019','Control of Hysteretic Systems Through an Analytical Inverse Compensation Based on a NARX Model',
        'Wilson R. Lacerda Junior, Samir A. M. Martins, Erivelton G. Nepomuceno & Marcio J. Lacerda','IEEE Access',urls.hystPaper],
      ['2018','Computation of the largest positive Lyapunov exponent using rounding mode and recursive least square algorithm',
        'Márcia L. C. Peixoto, Erivelton G. Nepomuceno, Samir A. M. Martins & Márcio J. Lacerda','Chaos, Solitons & Fractals',urls.lyapunovPaper],
      ['2018','Detecting unreliable computer simulations of recursive functions with interval extensions',
        'Erivelton G. Nepomuceno, Samir A. M. Martins, Bruno C. Silva, Gleison F. V. Amaral & Matjaž Perc','Applied Mathematics and Computation',urls.unreliablePaper],
      ['2016','A lower bound error for free-run simulation of the polynomial NARMAX','Erivelton G. Nepomuceno & Samir A. M. Martins',
        'Systems Science & Control Engineering',urls.lowerBoundPaper],
      ['2016','Sufficient conditions for rate-independent hysteresis in autoregressive identified models','Samir A. M. Martins & Luis Antonio Aguirre',
        'Mechanical Systems and Signal Processing',urls.sufficientPaper],
      ['2013','Improved Structure Detection For Polynomial NARX Models Using a Multiobjective Error Reduction Ratio',
        'Samir A. M. Martins, Erivelton G. Nepomuceno & Márcio F. S. Barroso','Journal of Control, Automation and Electrical Systems',urls.merrPaper]
    ];
    return pageHead(t('Research','Pesquisa'),t('Research','Pesquisa'),
      t('I use machine learning, system identification and AI to turn data into predictions that support decisions in industry, healthcare, agribusiness or financial markets.',
      'Uso machine learning, identificação de sistemas e IA para transformar dados em previsões que apoiem decisões na indústria, na saúde, no agronegócio ou no mercado financeiro.')) +
      '<div class="wrap section"><div class="topic-grid">' + areas.map(([ico, title, desc, url,
        label]) => '<article class="topic"><div class="topic-icon">' + icon(ico,24) + '</div><h2>' + title + '</h2><p>' + desc + '</p>' +
        link(url,label,'quiet-link') + '</article>').join('') + '</div><section class="subsection">' +
      sectionTitle(t('Selected publications','Publicações selecionadas')) + '<div class="paper-list">' +
      papers.map(([year,title,authors,journal,url,label = 'DOI']) => '<article class="paper"><span class="year">' + year + '</span><div><h3>' + link(url,
        title) + '</h3><p>' + authors + '</p><p class="journal">' + journal + '</p></div>' + link(url,label,'doi') + '</article>').join('') + '</div>' +
      profileLinks([[urls.lattes, t('Lattes CV','Currículo Lattes'), 'file'], [urls.scholar, 'Google Scholar', 'cap'], [urls.orcid, 'ORCID', 'orcid']]) +
      '</section><aside class="related"><h2>' + t('Human gait analysis','Análise da marcha humana') + '</h2><p>' +
        t('I co-invented a system that automates the measurement of human gait parameters. UFSJ holds the granted Brazilian patent.',
        'Sou coinventor de um sistema que automatiza a medição de parâmetros da marcha humana. A UFSJ é titular da patente brasileira concedida.') +
        '</p>' + link(urls.patent,'BR 10 2017 008238-5','quiet-link') + '</aside></div>';
  }

  function teaching() {
    const repositories = [
      [t('Machine Learning Applied to Engineering', 'Machine Learning Aplicado à Engenharia'),
        t('Undergraduate course with slides, Python notebooks and assignments on classification, regression and system identification.',
          'Disciplina de graduação com slides, notebooks em Python e trabalhos sobre classificação, regressão e identificação de sistemas.'),
        [[urls.ml, 'English'], [urls.github + '/machine_learning_pt-br', 'Português']]],
      [t('Instrumentation and Measurements', 'Instrumentação e Medidas'),
        t('Code used in the Electrical Engineering instrumentation course.', 'Códigos usados na disciplina de Instrumentação e Medidas da Engenharia Elétrica.'),
        [[urls.github + '/InstrumentacaoMedidas', 'InstrumentacaoMedidas']]],
      [t('Linear Systems', 'Sistemas Lineares'),
        t('Notebooks for linear system analysis.', 'Notebooks de apoio à análise de sistemas lineares.'),
        [[urls.github + '/SistemasLineares', 'SistemasLineares']]],
      [t('Arduino and NI-DAQ guide', 'Guia de Arduino e NI-DAQ'),
        t('A guide I coauthored on acquisition hardware, with setup instructions and measurement examples in Portuguese.',
          'Guia que escrevi em coautoria sobre hardware de aquisição, com instruções de configuração e exemplos de medição em português.'),
        [[urls.github + '/guia_arduino_nidaq', 'guia_arduino_nidaq'], [urls.hardware, t('Read online', 'Ler online')]]],
      [t('Lab report template', 'Modelo de relatório'),
        t('Editable LaTeX template for my courses.', 'Modelo editável em LaTeX para as minhas disciplinas.'),
        [[urls.github + '/ModeloRelatorio', 'ModeloRelatorio']]],
      [t('Circuits I pre-lab report', 'Pré-relatório de Circuitos I'),
        t('LaTeX template for the Circuits I teaching laboratory.', 'Modelo em LaTeX para o Laboratório de Circuitos I.'),
        [[urls.github + '/ModeloPreRelatorio', 'ModeloPreRelatorio']]]
    ];
    return pageHead(t('Teaching','Ensino'),t('Teaching','Ensino'),
      t('Open materials for students and instructors. Students enrolled in my courses can find semester activities in UFSJ’s Campus Virtual.',
      'Materiais abertos para estudantes e professores. Quem está matriculado nas minhas disciplinas encontra as atividades do semestre no Campus Virtual da UFSJ.')) +
      '<div class="wrap section"><section>' + sectionTitle(t('Student resources', 'Materiais para estudantes')) +
      '<div class="resource-list teaching-repos">' + repositories.map(([title, desc, links]) =>
        '<article>' + icon('github', 22) + '<div><h3>' + title + '</h3><p>' + desc + '</p></div>' + textLinks(links) + '</article>'
      ).join('') + '</div></section></div>';
  }

  function software() {
    const projects = [
      ['PYDAQ','wave',t('Data acquisition and experimental analysis','Aquisição de dados e análise experimental'),
        t('Connect Arduino or NI-DAQ hardware, acquire signals and take the measurements into modeling and control experiments. I created PYDAQ and wrote its original implementation. Later extensions grew out of student projects I supervised.',
          'Conecte um Arduino ou uma placa NI-DAQ, adquira sinais e use as medições em experimentos de modelagem e controle. Criei o PYDAQ e escrevi sua primeira implementação. Extensões posteriores nasceram de trabalhos de alunos que orientei.'),
        [[urls.pydaq,'GitHub'],[urls.pydaqDocs,t('Documentation','Documentação')],[urls.pydaqPaper,t('Software paper','Artigo')]]],
      ['SysIdentPy','network',t('Nonlinear system identification in Python','Identificação de sistemas não lineares em Python'),
        t('Build polynomial NARMAX models from input–output data. The project began in a master’s course I taught. I supervised the initial work, contributed code and coauthored the software paper.',
          'Construa modelos NARMAX polinomiais com dados de entrada e saída. O projeto começou em uma disciplina que ministrei no mestrado. Orientei o trabalho inicial, contribuí com código e sou coautor do artigo sobre a biblioteca.'),
        [[urls.sysident,'GitHub'],[urls.sysidentDocs,t('Documentation','Documentação')],[urls.sysidentPaper,t('Software paper','Artigo')]]]
    ];
    return pageHead('Software',t('Scientific software','Software científico'),
      t('Projects that connect my work in the lab with the models I teach and use in research.',
      'Projetos que conectam meu trabalho de laboratório aos modelos que ensino e uso em pesquisa.')) +
      '<div class="wrap section project-list">' + projects.map(([name,ico,subtitle,desc,
        pairs])=>'<article class="project-row"><div class="project-name"><span class="project-code">' + icon(ico,32) + '</span><h2>' + name +
        '</h2></div><div><h3>' + subtitle + '</h3><p>' + desc + '</p>' + textLinks(pairs) + '</div></article>').join('') +
      '<aside class="related related-action"><div><h2>' + t('Other software','Outros softwares') + '</h2><p>' +
        t('I also maintain non-scientific software. If you are interested, you can find it on my GitHub.',
        'Também mantenho softwares não científicos. Quem tiver interesse pode encontrá-los no meu GitHub.') +
        '</p></div>' + action(urls.github, 'GitHub', 'github', true) + '</aside></div>';
  }

  // Newest first. Events of the same year share one row, with the year as a large sticky label.
  function timelineAlt(events) {
    const years = [];
    [...events].reverse().forEach(([year, title, desc]) => {
      const last = years[years.length - 1];
      if (last && last.year === year) last.items.push([title, desc]);
      else years.push({ year, items: [[title, desc]] });
    });
    return '<ol class="tl-alt">' + years.map(({ year, items }) => '<li class="tl-year"><h2 class="tl-label">' + year + '</h2><div class="tl-cards">' +
      items.map(([title, desc]) => '<article class="tl-card"><h3>' + title + '</h3><p>' + desc + '</p></article>').join('') + '</div></li>').join('') + '</ol>';
  }

  function about() {
    const events = [
      ['2007',t('Three undergraduate research projects','Três projetos de iniciação científica'),
        t('Three scientific initiation projects in system identification and mathematical modeling of nonlinear processes.',
        'Três projetos de iniciação científica em identificação de sistemas/modelagem matemática de processos não lineares.')],
      ['2010',t('Last semester at New Mexico State University','Último semestre na New Mexico State University'),
        t('Final semester of my degree in the United States, on a UFSJ scholarship.',
        'Último semestre da graduação nos Estados Unidos, com bolsa da UFSJ.')],
      ['2011',t('Electrical engineering degree','Graduação em Engenharia Elétrica'),
        t('I completed my degree at UFSJ, with a period of study at New Mexico State University in the United States.',
        'Concluí a graduação na UFSJ, com um período de estudos na New Mexico State University, nos Estados Unidos.')],
      ['2012',t('Master’s degree at UFSJ','Mestrado na UFSJ'),t('MSc in Electrical Engineering from the Universidade Federal de São João del-Rei.', 'Mestrado em Engenharia Elétrica pela Universidade Federal de São João del-Rei.')],
      ['2012–',t('Reviewing for journals and conferences','Revisão de artigos'),
        t('Reviewer of scientific papers for journals in my field (I still contribute as a reviewer).',
        'Revisor de artigos científicos de periódicos da minha área (continuo colaborando como revisor).')],
      ['2013',t('Joined the UFSJ faculty','Ingresso na docência na UFSJ'),
        t('I joined the Department of Electrical Engineering (DEPEL) as a professor.', 'Ingressei como professor no Departamento de Engenharia Elétrica (DEPEL).')],
      ['2016',t('PhD at UFMG','Doutorado na UFMG'),t('PhD in Electrical Engineering from the Universidade Federal de Minas Gerais.',
        'Doutorado em Engenharia Elétrica pela Universidade Federal de Minas Gerais.')],
      ['2017',t('Paraninfo for two graduating classes','Paraninfo de duas turmas'),
        t('The UFSJ Electrical Engineering classes of 2016/2 (day program) and 2017/1 chose me as their graduation patron, or paraninfo.',
        'Fui escolhido como paraninfo pelas turmas de Engenharia Elétrica da UFSJ de 2016/2 (integral) e 2017/1.')],
      ['2018',t('Faculty honors from two classes','Professor homenageado por duas turmas'),
        t('The day and evening Electrical Engineering classes of 2017/2 each honored me at graduation.',
        'As turmas do integral e do noturno de Engenharia Elétrica de 2017/2 me escolheram como professor homenageado.')],
      ['2025',t('Leadership of GCoM','Liderança do GCoM'),
        t('In January I took on leadership of the Control and Modeling Group at UFSJ, which I joined as a student in 2007.',
        'Em janeiro assumi a liderança do Grupo de Controle e Modelagem da UFSJ, do qual participo desde 2007, quando ainda era aluno.')],
      ['2025',t('Organizing committee of SBAI 2025','Comitê organizador do SBAI 2025'),
        t('Technical lead of the XVII SBAI organizing committee: I managed the papers and was the editor of the event.',
        'Responsável técnico no comitê organizador do XVII SBAI: geri os artigos e fui o editor do evento.')],
      ['2026',t('Paraninfo once again','Paraninfo mais uma vez'),
        t('Chosen again as paraninfo by the Electrical Engineering graduates.',
        'Escolhido novamente como paraninfo pelos formandos de Engenharia Elétrica.')],
      ['2026',t('Student awards at the XXXII SIC','Premiações de alunos no XXXII SIC'),
        t('Advisor of the works “Application of Artificial Intelligence and computer vision to music-score recognition” (Destaque) and “Data-driven control with Pydaq” (Honorable Mention).',
        'Orientador dos trabalhos “Aplicação de Inteligência Artificial e visão computacional no reconhecimento de partituras musicais” (Destaque) e “Controle orientado a dados com o Pydaq” (Menção Honrosa).')]
    ];
    return pageHead(t('About','Trajetória'),t('Academic timeline','Trajetória acadêmica'),
      t('I’m Samir Angelo Milani Martins, a professor in Electrical Engineering at UFSJ, in São João del-Rei, Brazil.',
      'Sou Samir Angelo Milani Martins, professor do Departamento de Engenharia Elétrica da UFSJ, em São João del-Rei, MG.')) +
      '<div class="wrap section about-layout">' + timelineAlt(events) + '<aside class="about-aside"><div class="topic-icon">' + icon('cap',24) + '</div><h2>' + t('Academic record','Currículo acadêmico') +
        '</h2><p>' + t('Publications, supervision and the student distinctions listed in my CV.',
        'Publicações, orientações e homenagens das turmas registradas no meu currículo.') + '</p>' + profileLinks([[urls.lattes, 'Lattes', 'file'], [urls.scholar, 'Google Scholar', 'cap'], [urls.orcid, 'ORCID', 'orcid']]) + '</aside></div>';
  }

  function contact() {
    return pageHead(t('Contact','Contato'),t('Get in touch','Entre em contato'),
      t('For research collaborations, supervision or questions about teaching and software, ' + link(urls.mail, 'email') + ' is the easiest way to reach me.',
      'Para falar sobre colaboração em pesquisa, orientação, disciplinas ou software, o caminho mais direto é o ' + link(urls.mail, 'e-mail') + '.')) +
      '<div class="wrap section"><nav class="contact-profiles" aria-label="' + t('Profiles','Perfis') + '">' +
      profileLinks([[urls.linkedin, 'LinkedIn', 'linkedin'], [urls.github, 'GitHub', 'github'], [urls.lattes, 'Lattes', 'file']]) +
      '</nav><div class="contact-grid"><article class="contact-card"><div class="topic-icon">' + icon('mail',24) + '</div><h2>' +
      t('Professional email','E-mail profissional') + '</h2>' + link(urls.mail,'martins@ufsj.edu.br','contact-mail') +
      '</article><article class="contact-card"><div class="topic-icon">' + icon('pin',24) + '</div><h2>' + t('Office at UFSJ','Sala na UFSJ') +
      '</h2><address>' + t('Department of Electrical Engineering','Departamento de Engenharia Elétrica') + '<br>' + t('Room','Sala') +
      ' 4.07EL<br>Praça Frei Orlando, 170 · Centro<br>São João del-Rei, MG · 36307-352</address></article></div></div>';
  }
  globalThis.MartinsPages = { home, research, teaching, software, playgrounds, about, contact };
})();
