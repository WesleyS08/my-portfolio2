# Wesley Silva — Portfólio

Portfólio pessoal com tema de mangá/quadrinho: capítulos, painéis, speedlines e uma capa de "volume" que abre revelando o site. Site estático, sem build, publicado no GitHub Pages.

🔗 **[wesleys08.github.io/my-portfolio2](https://wesleys08.github.io/my-portfolio2/)**

## Stack

Site 100% estático — HTML, CSS e JavaScript puro, sem `package.json`, bundler ou framework.

- **HTML5 / CSS3** — layout em grid/flexbox, fontes Bangers + Comic Neue (Google Fonts)
- **JavaScript vanilla** — sem dependências de build, tudo via `<script>` direto
- **[GSAP](https://gsap.com/) + ScrollTrigger** — reveal dos painéis ao rolar a página
- **[anime.js](https://animejs.com/)** — contadores do hero, barras de linguagem, medidor de poder, timeline de entrada da capa
- **[Motion](https://motion.dev/)** — transições do modal de projeto, menu mobile e barra de progresso de scroll
- **GitHub API** — número de repositórios e estatísticas de linguagens em tempo real

Cada biblioteca de animação tem uma responsabilidade fixa (evitando sobreposição): GSAP cuida do reveal por scroll, anime.js dos contadores/preenchimentos, Motion das transições de UI (abrir/fechar).

## Funcionalidades

- **Capa de volume de mangá** — abre com page-flip 3D ao clicar ou automaticamente, com entrada do título letra por letra
- **Medidor de poder** — HUD circular no hero, inspirado no visual da home do animejs.com
- **Chapters temáticos** — Sobre, Skills, Projetos, Experiência e Contato como capítulos de mangá
- **Estatísticas do GitHub** — linguagens mais usadas calculadas automaticamente a partir dos repositórios públicos
- **Modal de projetos** — detalhes de cada projeto (pessoal ou parceiro) com tags e link para o repositório
- **Formulário de contato** — fallback via `mailto:`
- **Totalmente responsivo** — menu mobile animado, layout adaptado para telas pequenas

## Estrutura

```text
├── index.html                  # página única
├── src/
│   ├── styles/
│   │   ├── manga.css           # estilos principais (tema mangá)
│   │   └── style.css
│   ├── assets/                 # imagens de projetos, ícones
│   └── doc/                    # certificados/currículo
├── js/
│   ├── manga.js                # dados/lógica: fetch GitHub, modal, form, nav
│   └── animations.js           # GSAP + anime.js + Motion (window.PortfolioAnim)
├── languages.json              # estatísticas de linguagens (gerado por CI)
└── .github/workflows/
    └── update-repos.yml        # atualiza languages.json automaticamente
```

## Rodando localmente

Não há build — basta servir os arquivos estáticos:

```bash
npx serve .
# ou
python -m http.server 8000
```

## Atualização automática de linguagens

Um workflow do GitHub Actions (`update-repos.yml`) roda a cada push na `main`, consulta a API do GitHub para todos os repositórios públicos, calcula o percentual de uso de cada linguagem e commita o resultado em `languages.json`, que é lido pelo site em tempo de execução.

## Contato

- **GitHub**: [github.com/WesleyS08](https://github.com/WesleyS08)
- **LinkedIn**: [wesley-silva-dos-santos](https://www.linkedin.com/in/wesley-silva-dos-santos-33624b17a/)
- **Email**: [wesleysilvadossantos002@gmail.com](mailto:wesleysilvadossantos002@gmail.com)

Sugestões, issues e pull requests são bem-vindos.
