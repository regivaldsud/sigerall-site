<div align="center">

# SIGERALL — SITE

**Vitrine pública da família SIGER: aplicativos, repositórios públicos, skills e agentes.**

</div>

<div align="justify">

## 1 O QUE É

Este repositório contém a versão pública do site do SIGERALL, a central de aplicativos da família SIGER. A página apresenta os aplicativos da família, os repositórios públicos e a biblioteca de *skills* e agentes usada com o Claude Code.

O conteúdo é gerado pelo próprio launcher SIGERALL e publicado pelo GitHub Pages, sem os repositórios privados, sem o nome do computador e sem os servidores MCP.

## 2 O QUE FAZ

- **Aplicativos**: cards com nome, categoria e versão publicada, e página de detalhe de cada aplicativo.
- **A linha**: apresentação da família SIGER e dos princípios adotados.
- **Repositórios**: cada repositório público com a descrição do que faz e o link para o GitHub.
- **Skills e agentes**: a biblioteca reunida de todos os projetos.
- **Criar app**: o roteiro de criação de um aplicativo do zero ao lançamento.
- **Ligação com o launcher**: os botões ABRIR, INSTALAR, ATUALIZAR e VER NO LAUNCHER usam o protocolo `sigerall://`.
- **Tema claro e escuro**, navegação por seções e redução de movimento respeitada.

## 3 TELAS

<p align="center"><b>Figura 1 – Tela inicial</b></p>
<p align="center"><img src="docs/telas/01-tela-inicial.png" width="900" alt="Tela inicial"></p>
<p align="center"><sub>Fonte: captura de tela do SIGERALL — SITE (2026).</sub></p>

## 4 COMO INSTALAR

Não há instalação. O site está disponível em <https://regivaldsud.github.io/sigerall-site/>. Os botões que abrem ou instalam aplicativos só funcionam num computador com o SIGERALL instalado, que registra o protocolo `sigerall://`.

## 5 COMO USAR

1. Abrir o endereço do site no navegador.
2. Escolher um aplicativo para ver o detalhe ou navegar pelas seções do menu.
3. Num computador com o SIGERALL, usar ABRIR ou INSTALAR para agir diretamente pelo launcher.

## 6 DADOS E SEGURANÇA

O site é estático e não coleta dados. A versão pública exclui os repositórios privados, o nome do computador e os servidores MCP. Todo texto vindo dos dados é escapado antes de ir para a tela e os links externos passam por verificação.

## 7 DESENVOLVIMENTO

| Arquivo | Conteúdo |
|---|---|
| `index.html` | estrutura e seções |
| `site.css` | aparência, com cores por *tokens* e temas claro e escuro |
| `site.js` | montagem dos cards, páginas de detalhe, rotas e animações |
| `dados.js` | dados gerados pelo launcher (`window.SIGERALL`) |

O código-fonte do site fica na pasta `site/` do repositório SIGERALL, embutido no launcher; o botão SITE do launcher gera a página com `dados.js`. Para alterar o site, editar `site/*` no SIGERALL, recompilar e reinstalar o launcher. Orientações na *skill* `sigerall-site` do SIGERALL.

</div>

---

<div align="center"><sub>Família SIGER — abre e atualiza pelo SIGERALL.</sub></div>
