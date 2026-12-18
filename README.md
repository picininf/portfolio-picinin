# portfolio-picinin

Portfólio pessoal de Filipe Picinin: projetos web, trajetória, tecnologias e certificações.

**Site:** https://picininf.github.io/portfolio-picinin/

Site estático (HTML, CSS e JavaScript puros), sem build e **sem dependências externas em tempo de execução**: fonte, ícones e imagens ficam no próprio repositório. Para ver localmente, abra o `index.html` no navegador (ou rode `python3 -m http.server`).

## Estrutura

| Arquivo | Para que serve |
|---|---|
| `index.html` | Conteúdo: hero, sobre, projetos, stack, trajetória, certificados, soft skills e contato. Contém o sprite de ícones SVG e a política de segurança (CSP) |
| `style.css` | Design tokens, temas claro/escuro (escuro por padrão; a escolha fica salva) e responsividade |
| `script.js` | Menu, tema, scroll-spy, efeitos dinâmicos (cursor, tilt, contadores, linha do tempo), crachá com física (fita elástica), lightbox dos certificados e botão de copiar e-mail |
| `fonts/` | Inter (variável, subconjuntos latin e latin-ext), hospedada localmente |
| `*.webp` | Imagens otimizadas (avatar, projetos e certificados) |
| `og-image.jpg`, `favicon.svg` | Pré-visualização ao compartilhar o link e ícone da aba |
| `robots.txt`, `sitemap.xml`, `404.html` | SEO e página de erro do GitHub Pages |

## Como editar

- **Novo projeto:** copie um `<article class="project-card">` em `#projetos` e coloque a imagem (WebP, 960px de largura) na raiz.
- **Nova etapa na trajetória:** copie um `<li class="timeline-item">` em `#trajetoria`.
- **Novo certificado:** copie um `<article class="cert-card">`; clicar na imagem abre a versão ampliada.
- **Novo ícone:** adicione um `<symbol>` ao sprite no topo do `<body>` e use `<svg class="icon"><use href="#i-nome"/></svg>`.
- **Se mudar o script inline do `<head>`** (aplica o tema antes de pintar), atualize o hash `sha256` na meta tag `Content-Security-Policy`.

## Qualidade

Auditado com axe-core (WCAG 2.x A/AA) nos dois temas, sem violações; testado em desktop e celular, sem erros de console e sem violações de CSP.

## Créditos

- Fonte [Inter](https://rsms.me/inter/), licença SIL OFL 1.1.
- Ícones [Font Awesome Free](https://fontawesome.com/license/free), licença CC BY 4.0.
