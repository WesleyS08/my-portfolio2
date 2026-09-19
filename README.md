# Wesley Silva — Portfólio

Portfólio pessoal com direção visual dark cinematic / editorial: uma única página estruturada como experiência de scroll storytelling, sem hero tradicional — abertura com composição abstrata gerada em Three.js, capítulos de projeto em sticky-stack, timeline de experiência vertical e revelações progressivas guiadas pelo scroll. Site estático, sem build, publicado no GitHub Pages.

🔗 **[wesleys08.github.io/my-portfolio2](https://wesleys08.github.io/my-portfolio2/)**

## Stack

Site 100% estático — HTML, CSS e JavaScript puro, sem `package.json`, bundler ou framework.

- **HTML5 / CSS3** — layout em grid/flexbox, fontes Fraunces (display) + Inter (texto), Google Fonts
- **JavaScript vanilla** — sem dependências de build, tudo via `<script>` direto
- **[GSAP](https://gsap.com/) + ScrollTrigger** — pin/scrub da abertura, entrada dos capítulos de projeto, staggers de tags/contadores, transições de UI (menu mobile)
- **[Three.js](https://threejs.org/)** (via ES module) — cena abstrata generativa da abertura (rede de nós conectados + wireframe), substituindo temporariamente as imagens que serão geradas no KAIROGEN
- **IntersectionObserver** — reveals de seção ao rolar a página (mais robusto que scroll-trigger a saltos instantâneos, como clicar num link do menu)
- **GitHub API** — número de repositórios e estatísticas de linguagens em tempo real

GSAP é a única biblioteca de animação do projeto (cobre scroll, staggers, contadores e transições de UI); Three.js cuida só da cena de abertura.

### Placeholders de imagem (KAIROGEN)

Os três projetos institucionais/de clientes (Desafio Liga Jovem, SuperNova, Plataforma AVA) não têm captura de tela real disponível — são representados por um monograma sobre composição em CSS (gradiente, grade de pontos, marcas de canto). Cada ponto está marcado no `index.html` com um atributo `data-kairogen-slot="..."` e um comentário HTML logo acima descrevendo a direção de arte sugerida, para gerar a imagem definitiva no [KAIROGEN](https://app.kairogen.ai/studio/image). Os projetos pessoais (SALV, EcoSocket, Sistema de Emprego) já usam capturas de tela reais de `src/assets/portfolio/`.

## Funcionalidades

- **Abertura cinematográfica** — cena Three.js pinned que reage ao scroll (zoom, texto que se desloca e dá lugar à introdução)
- **Projetos em sticky-stack** — cada projeto ocupa a tela inteira e é coberto pelo próximo conforme o scroll avança
- **Stack por categoria** — tecnologias reveladas progressivamente por categoria (Back-end, Front-end, Database, DevOps, Integrações, Outros)
- **Timeline vertical de experiência** — Formação e Experiência profissional em trilhos separados, com marcador destacado no cargo atual
- **Estatísticas do GitHub** — repositórios públicos e linguagens mais usadas calculados a partir da API/`languages.json`
- **SEO básico** — `robots.txt`, `sitemap.xml` e dados estruturados `Person` (JSON-LD) no `<head>`
- **Responsivo e acessível ao movimento** — animações pesadas (pin, scrub, Three.js) desativadas em mobile e quando `prefers-reduced-motion: reduce` está ativo

## Estrutura

```text
├── index.html                  # página única
├── robots.txt
├── sitemap.xml
├── src/
│   ├── styles/
│   │   └── cinematic.css       # estilos principais (tema dark cinematic)
│   ├── assets/                 # imagens de projetos, ícones
│   └── doc/                    # certificados/currículo
├── js/
│   ├── scene.js                # cena Three.js da abertura (ES module)
│   └── cinematic.js            # GSAP (scroll, staggers, contadores, UI), fetch GitHub/languages.json
├── languages.json               # estatísticas de linguagens (gerado por CI)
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
