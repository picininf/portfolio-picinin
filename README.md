# portfolio-picinin

Portfólio pessoal de Filipe Picinin: projetos web, trajetória, tecnologias e certificações.

**Site:** https://picininf.github.io/portfolio-picinin/

Site estático (HTML, CSS e JavaScript puros), sem etapa de build. Para ver localmente, abra o `index.html` no navegador.

## Estrutura

| Arquivo | Para que serve |
|---|---|
| `index.html` | Conteúdo (hero, sobre, trajetória, techs, soft skills, projetos, certificados, contato) |
| `style.css` | Visual, temas claro/escuro (escuro por padrão; a escolha fica salva) e responsividade |
| `script.js` | Arco-íris animado, menu, tema, animações de entrada e lightbox dos certificados |
| `og-image.jpg` | Imagem de pré-visualização ao compartilhar o link |
| `robots.txt`, `sitemap.xml`, `404.html` | SEO e página de erro do GitHub Pages |
| `*.jpg` | Imagens otimizadas (avatar, projetos e certificados) |

## Como editar

- **Novo projeto:** copie um bloco `<article class="project-card">` na seção `#projetos` e coloque a imagem (JPG com cerca de 960px de largura) na raiz, ao lado do `index.html`.
- **Nova etapa na trajetória:** copie um `<li class="timeline-item">` na seção `#trajetoria`.
- **Novo certificado:** copie um `<article class="cert-card">` e adicione a imagem do certificado (clicar nela abre ampliada).

## Dependências externas

Apenas Font Awesome (ícones) e a fonte Inter (Google Fonts), carregados por CDN.
