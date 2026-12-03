# Site acadêmico de Samir Martins

Abra `index.html` no navegador para revisar o site. As páginas, os gráficos, a foto e os playgrounds estão nesta pasta. O primeiro acesso abre em inglês. O seletor **EN / PT** troca o idioma em qualquer página.

## Revisão local

- Em **Playgrounds → Identificação de sistemas**, escolha **Selecionar a estrutura**, mantenha o sistema não linear e zere o ruído. Com candidatos lineares e não lineares, compare os três coeficientes recuperados com os valores do sistema gerador. Depois restrinja os candidatos aos termos lineares e observe o erro de simulação.
- Em **Machine learning**, altere o número de vizinhos na classificação. Na regressão, selecione a curva quadrática, zere o ruído e compare os graus 1 e 2. Clique no gráfico para consultar uma previsão. As métricas usam amostras de teste.
- Em **Regressão → Regularização**, compare mínimos quadrados, Ridge, LASSO e Elastic Net em dados hipotéticos com variáveis correlacionadas e sem efeito. O gráfico mostra o caminho dos coeficientes e do RRSE de teste ao longo de λ (com λ igual a zero, os quatro ajustes coincidem). O controle ρ ajusta a fração L1 do Elastic Net, e os cenários e os controles de amostras, ruído e correlação permitem explorar quando cada método ajuda.

Para revisar via HTTP, execute na pasta do projeto e abra [localhost na porta 8000](http://localhost:8000/).

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

## Publicação no GitHub Pages

Coloque `index.html`, `assets/` e `.nojekyll` na raiz da branch de publicação. Em **Settings → Pages → Build and deployment**, selecione **Deploy from a branch**, a branch desejada e **/(root)**. O site usa caminhos relativos e roda também no endereço de um repositório de projeto. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Para encaminhar visitantes de `www.ufsj.edu.br/martins` ao Pages, o redirecionamento desse caminho é configurado na UFSJ. Se a universidade disponibilizar um subdomínio próprio para o site, ele poderá ser associado ao repositório. [Domínios personalizados no GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)

## Edição

Os textos bilíngues estão em `assets/pages.js`, os links de referência em `assets/ui.js` e o visual em `assets/style.css`. Os cálculos dos playgrounds estão em `assets/models.js`, separados dos gráficos e dos controles.
