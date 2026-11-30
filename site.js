/* SIGERALL — site. Le window.SIGERALL (dados.js, gravado pelo launcher) e monta as secoes. */
(function () {
  'use strict';
  var D = window.SIGERALL || { apps: [], repositorios: [], itens: [], mcp: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var safeUrl = function (u) { return /^(https?:|sigerall:)/i.test(u || '') ? u : '#'; };
  var CAT = { gestao: 'Gestão', engenharia: 'Engenharia', documentos: 'Documentos', utilitarios: 'Utilitários', terceiros: 'Terceiros' };
  var apps = (D.apps || []).slice();
  var mine = apps.filter(function (a) { return a.meu; });
  var others = apps.filter(function (a) { return !a.meu; });

  function icon(a, cls) {
    if (a.icone) return '<img class="' + cls + '" src="' + esc(a.icone) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<div class=&quot;' + cls + ' ph&quot; style=&quot;background:rgb(' + (a.cor || [90, 90, 90]).join(',') + ')&quot;>' + esc((a.nome || '?').charAt(0)) + '</div>\'">';
    return '<div class="' + cls + ' ph" style="background:rgb(' + (a.cor || [90, 90, 90]).join(',') + ')">' + esc((a.nome || '?').charAt(0)) + '</div>';
  }
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('show'); }, 3200); }
  function dateBR(iso) { if (!iso) return ''; var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); }

  /* ---------------------------------------------------------------- tema */
  $('#btn-tema').addEventListener('click', function () {
    var cur = document.documentElement.dataset.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    var t = cur === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('sigerall-tema', t); } catch (e) { /* sem armazenamento: so nesta visita */ }
  });

  /* ---------------------------------------------------------------- numeros */
  var count = function (f) { return apps.filter(f).length; };
  var nInst = count(function (a) { return a.estado === 'instalado' || a.estado === 'atualizar' || a.estado === 'web'; });
  var nUpd = count(function (a) { return a.estado === 'atualizar'; });
  var nAvail = count(function (a) { return a.estado === 'instalar'; });
  var nSkills = (D.itens || []).filter(function (i) { return i.tipo === 'skill'; }).length;
  var nAgents = (D.itens || []).filter(function (i) { return i.tipo === 'agente'; }).length;
  var nRepos = (D.repositorios || []).length;
  var nMcp = (D.mcp || []).length;
  $('#n-apps').textContent = apps.length;
  $('#gerado').textContent = (D.gerado_em || '—') + (D.computador ? ' · ' + D.computador : '');
  $('#foot-gen').textContent = 'DADOS: ' + (D.gerado_em || '—') + (D.versao_sigerall ? ' · SIGERALL ' + D.versao_sigerall : '');
  $('#hero-meta').textContent = 'WINDOWS · SIGERALL ' + (D.versao_sigerall || '') + ' · ' + (D.computador || '');
  $('#hero-facts').innerHTML = [mine.length + ' apps da família', nInst + ' instalados', nUpd + ' atualizações', nRepos + ' repositórios', (nSkills + nAgents) + ' skills e agentes', nMcp + ' servidores MCP'].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  function stats(el, rows) { el.innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</dd></div>'; }).join(''); }
  stats($('#stats'), [['Apps', apps.length], ['Família SIGER', mine.length], ['Instalados', nInst], ['Atualizações', nUpd, nUpd ? 'disponíveis' : 'tudo em dia'], ['Para instalar', nAvail], ['Repositórios', nRepos]]);

  /* ---------------------------------------------------------------- hero: icones em orbita */
  // Os logos da familia giram numa elipse em volta do nome (dois aneis alternados); os que passam
  // por tras ficam menores e mais apagados. Com "reduzir movimento" ficam parados na mesma elipse.
  (function () {
    var box = $('#hero-icons'); if (!box) return;
    var pick = mine.filter(function (a) { return a.icone; }).slice(0, 12);
    box.innerHTML = pick.map(function (a) { return '<img src="' + esc(a.icone) + '" alt="" title="' + esc(a.nome) + '">'; }).join('');
    var imgs = [].slice.call(box.querySelectorAll('img')); if (!imgs.length) return;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, visible = true, t0 = performance.now(), VOLTA = 80;   // segundos por volta
    var txt = [];   // caixas do texto do topo: logo que passa por tras delas fica quase transparente
    function size() {
      var r = box.getBoundingClientRect(); W = r.width; H = r.height;
      txt = [].map.call(document.querySelectorAll('.hero-in > *'), function (el) {
        var q = el.getBoundingClientRect(), wl = 0, wr = q.width;
        if (el.matches('.wordmark, .facts, .btns, .sub, .lead, .meta') && el.firstElementChild === null && el.textContent) {
          var rg = document.createRange(); rg.selectNodeContents(el); var tq = rg.getBoundingClientRect(); wl = tq.left - q.left; wr = tq.right - q.left;
        }
        return { l: q.left - r.left + wl - 36, r: q.left - r.left + wr + 36, t: q.top - r.top - 36, b: q.bottom - r.top + 36 };
      });
    }
    function behindText(x, y) { return txt.some(function (q) { return x > q.l && x < q.r && y > q.t && y < q.b; }); }
    size(); window.addEventListener('resize', size); window.addEventListener('load', size);   // 'load': as fontes mudam o tamanho do texto
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box);
    function place(t) {
      if (visible || still) {
        var a0 = still ? -Math.PI / 2 : (t - t0) / 1000 * (2 * Math.PI / VOLTA);
        imgs.forEach(function (img, i) {
          var a = a0 + i * 2 * Math.PI / imgs.length, ring = i % 2 ? 0.84 : 1;
          var x = W / 2 + Math.cos(a) * W * 0.45 * ring, y = H * 0.53 + Math.sin(a) * H * 0.41 * ring;
          var depth = (Math.sin(a) + 1) / 2;                                   // 0 = atras (no alto), 1 = na frente
          var bob = still ? 0 : Math.sin((t - t0) / 1000 * 0.9 + i) * 5;       // flutua de leve
          img.style.transform = 'translate3d(' + (x - 32).toFixed(1) + 'px,' + (y - 32 + bob).toFixed(1) + 'px,0) scale(' + (0.74 + depth * 0.36).toFixed(3) + ')';
          img.style.opacity = behindText(x, y + bob) ? '0.12' : (0.5 + depth * 0.5).toFixed(2);
          img.style.zIndex = String(Math.round(depth * 10));
        });
      }
      if (!still) requestAnimationFrame(place);
    }
    requestAnimationFrame(place);
  })();

  /* ---------------------------------------------------------------- 01 grade de icones */
  $('#icon-grid').innerHTML = mine.concat(others.filter(function (a) { return a.estado !== 'ausente'; }).slice(0, 12)).map(function (a) {
    return '<a href="#app-' + esc(a.id) + '" data-go="' + esc(a.id) + '">' + icon(a, '') + esc(a.nome) + '</a>';
  }).join('');
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]'); if (!go) return;
    var el = document.getElementById('app-' + go.dataset.go);
    if (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  });

  /* ---------------------------------------------------------------- 02 a linha */
  var filtros = [
    ['todos', 'Todos', function () { return true; }],
    ['instalados', 'Instalados', function (a) { return /instalado|atualizar|web/.test(a.estado); }],
    ['atualizar', 'Atualizações', function (a) { return a.estado === 'atualizar'; }],
    ['instalar', 'Para instalar', function (a) { return a.estado === 'instalar'; }],
    ['gestao', 'Gestão', function (a) { return a.categoria === 'gestao'; }],
    ['engenharia', 'Engenharia', function (a) { return a.categoria === 'engenharia'; }],
    ['documentos', 'Documentos', function (a) { return a.categoria === 'documentos'; }],
    ['utilitarios', 'Utilitários', function (a) { return a.categoria === 'utilitarios'; }]
  ];
  var fApp = 'todos';
  $('#filters').innerHTML = filtros.map(function (f) { return '<button type="button" data-f="' + f[0] + '"' + (f[0] === fApp ? ' class="on"' : '') + '>' + f[1] + '<span>' + count(f[2]) + '</span></button>'; }).join('');
  $('#filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fApp = b.dataset.f; [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); renderApps(); });
  $('#q-apps').addEventListener('input', renderApps);

  function actions(a) {
    var out = [];
    if (a.estado === 'instalar') out.push('<a class="btn small primary" href="sigerall://instalar/' + esc(a.id) + '">INSTALAR ' + esc(a.release ? a.release.versao : '') + '</a>');
    else if (a.estado === 'atualizar') out.push('<a class="btn small primary" href="sigerall://instalar/' + esc(a.id) + '">ATUALIZAR PARA ' + esc(a.release ? a.release.versao : '') + '</a>');
    else if (a.estado !== 'ausente') out.push('<a class="btn small primary" href="sigerall://abrir/' + esc(a.id) + '">ABRIR</a>');
    else out.push('<a class="btn small" href="sigerall://pagina/apps:' + esc(a.id) + '">VER NO LAUNCHER</a>');
    out.push('<a class="btn small" href="#detalhe-' + esc(a.id) + '">DETALHES</a>');
    if (a.github) out.push('<a class="btn small" href="' + esc(safeUrl(a.github)) + '" target="_blank" rel="noopener">GITHUB ↗</a>');
    if (a.versoes) out.push('<a class="btn small" href="' + esc(safeUrl(a.versoes)) + '" target="_blank" rel="noopener">VERSÕES ↗</a>');
    if (a.site) out.push('<a class="btn small" href="' + esc(safeUrl(a.site)) + '" target="_blank" rel="noopener">SITE ↗</a>');
    return out.join('');
  }
  function splitName(n) { var m = /^(SIGER)(.+)$/.exec(n || ''); return m ? esc(m[1]) + '<span class="accent">' + esc(m[2]) + '</span>' : esc(n); }
  function renderApps() {
    var q = norm($('#q-apps').value), f = filtros.filter(function (x) { return x[0] === fApp; })[0][2];
    var hit = function (a) { return f(a) && (!q || norm([a.nome, a.linha, a.descricao, a.categoria, a.autor, (a.palavras || []).join(' ')].join(' ')).indexOf(q) >= 0); };
    var m = mine.filter(hit), o = others.filter(hit);
    $('#lineup').innerHTML = m.map(function (a, i) {
      var rel = a.release ? 'v' + a.release.versao + (a.release.data ? ' · ' + dateBR(a.release.data) : '') : (a.versao_local ? 'v' + a.versao_local : '');
      return '<article class="card" id="app-' + esc(a.id) + '" style="--c:rgb(' + (a.cor || []).join(',') + ')">' +
        '<span class="num">' + String(i + 1).padStart(2, '0') + '</span>' + icon(a, 'ic') +
        '<div class="cat">' + esc(CAT[a.categoria] || a.categoria) + ' · ' + esc(a.autor) + '</div>' +
        '<h3>' + splitName(a.nome) + '</h3><p>' + esc(a.linha || a.descricao) + '</p>' +
        '<div class="row"><span class="badge ' + esc(a.estado) + '">' + esc(a.situacao) + '</span>' + (rel ? '<span class="chip">' + esc(rel) + '</span>' : '') +
        '<span class="chip">' + (a.web ? 'WEB' : 'WINDOWS') + '</span>' + (a.repo ? '<span class="chip">' + esc(a.repo) + '</span>' : '') + '</div>' +
        '<div class="acts">' + actions(a) + '</div></article>';
    }).join('') || '<div class="empty">Nenhum app da família com esse filtro.</div>';
    $('#terceiros-h').style.display = o.length ? '' : 'none';
    $('#others').innerHTML = o.map(function (a) {
      var go = a.estado === 'ausente' ? '' : a.estado === 'instalar' ? '<a class="go" href="sigerall://instalar/' + esc(a.id) + '">INSTALAR</a>' : '<a class="go" href="sigerall://abrir/' + esc(a.id) + '">ABRIR</a>';
      return '<div class="mini" id="app-' + esc(a.id) + '">' + icon(a, '') + '<b><a href="#detalhe-' + esc(a.id) + '" style="text-decoration:none">' + esc(a.nome) + '</a></b><small>' + esc(a.linha || CAT[a.categoria] || '') + (a.estado === 'ausente' ? ' · não encontrado' : '') + '</small>' + go + '</div>';
    }).join('');
  }
  renderApps();

  /* ---------------------------------------------------------------- 03 principios */
  var P = [
    ['⌂', 'Um lugar só', 'Todo programa entra no catálogo do SIGERALL. Abrir, instalar e atualizar acontece no launcher — a Área de Trabalho fica limpa.'],
    ['⎇', 'O GitHub guarda', 'Cada app tem repositório na conta regivaldsud, com README, versão e release. O launcher lê o GitHub e avisa quando há versão nova.'],
    ['⬇', 'Instalador padrão', 'Release com instalador .exe (Inno Setup, só para o usuário). Um clique no launcher baixa e instala; nada de copiar pastas.'],
    ['⛨', 'Nunca travar', 'Erro vira aviso, não fechamento. Catálogo inválido aparece no rodapé; nada destrutivo sem backup e caminho de volta.'],
    ['◈', 'Marca da família', 'Monograma, símbolo e filete dourado no padrão SIGER Pro. Apps de terceiros mantêm o logo original.'],
    ['⚙', 'Pronto para agentes', 'Skills, agentes e servidores MCP em uma biblioteca: o Claude opera e evolui qualquer app do mesmo jeito.']
  ];
  $('#principles').innerHTML = P.map(function (p, i) { return '<div class="pr"><div class="g" aria-hidden="true">' + p[0] + '</div><span class="n">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(p[1]) + '</h3><p>' + esc(p[2]) + '</p></div>'; }).join('');

  /* ---------------------------------------------------------------- 04 repositorios */
  var repos = (D.repositorios || []).slice().sort(function (a, b) { return String(b.atualizado).localeCompare(String(a.atualizado)); });
  var tipos = ['todos'].concat(repos.map(function (r) { return r.tipo || 'outro'; }).filter(function (t, i, a) { return a.indexOf(t) === i; }));
  var fRepo = 'todos';
  $('#repo-filters').innerHTML = tipos.map(function (t) { var n = t === 'todos' ? repos.length : repos.filter(function (r) { return (r.tipo || 'outro') === t; }).length; return '<button type="button" data-t="' + esc(t) + '"' + (t === fRepo ? ' class="on"' : '') + '>' + esc(t) + '<span>' + n + '</span></button>'; }).join('');
  $('#repo-filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fRepo = b.dataset.t; [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); renderRepos(); });
  $('#q-repos').addEventListener('input', renderRepos);
  function renderRepos() {
    var q = norm($('#q-repos').value);
    $('#repos tbody').innerHTML = repos.filter(function (r) { return (fRepo === 'todos' || (r.tipo || 'outro') === fRepo) && (!q || norm([r.nome, r.titulo, r.faz, r.tipo, r.linguagem].join(' ')).indexOf(q) >= 0); }).map(function (r) {
      var rel = r.release ? '<a href="' + esc(safeUrl(r.release.url)) + '" target="_blank" rel="noopener">v' + esc(r.release.versao) + '</a><br><small>' + esc(dateBR(r.release.data)) + '</small>' : '<small>sem release</small>';
      var lib = (r.skills || r.agentes) ? '<br><small>' + r.skills + ' skills · ' + r.agentes + ' agentes</small>' : '';
      var app = r.app ? ' <a href="#app-' + esc(r.app) + '" data-go="' + esc(r.app) + '">app ↓</a>' : '';
      return '<tr><td><b>' + esc(r.titulo || r.nome) + '</b><small>' + esc(r.nome) + (r.privado ? ' · privado' : ' · público') + (r.linguagem ? ' · ' + esc(r.linguagem) : '') + '</small></td>' +
        '<td><span class="tp ' + esc(r.tipo) + '">' + esc(r.tipo || '—') + '</span></td><td>' + esc(r.faz) + (r.nota ? '<br><small>' + esc(r.nota) + '</small>' : '') + lib + '</td>' +
        '<td>' + rel + '</td><td><small>' + esc(dateBR(r.atualizado)) + '</small></td><td><a href="' + esc(safeUrl(r.url)) + '" target="_blank" rel="noopener">GITHUB ↗</a>' + app + '</td></tr>';
    }).join('') || '<tr><td colspan="6">Nenhum repositório com esse filtro.</td></tr>';
  }
  renderRepos();

  /* ---------------------------------------------------------------- 05 biblioteca */
  var itens = D.itens || [], fLib = 'todos', libMax = 30;
  $('#lib-filters').innerHTML = [['todos', 'Todos', itens.length], ['skill', 'Skills', nSkills], ['agente', 'Agentes', nAgents]].map(function (f) { return '<button type="button" data-k="' + f[0] + '"' + (f[0] === fLib ? ' class="on"' : '') + '>' + f[1] + '<span>' + f[2] + '</span></button>'; }).join('');
  var projs = {}; itens.forEach(function (i) { projs[i.projeto] = i.projeto_titulo || i.projeto; });
  $('#lib-proj').innerHTML = '<option value="">Todos os projetos</option>' + Object.keys(projs).sort().map(function (p) { return '<option value="' + esc(p) + '">' + esc(projs[p]) + '</option>'; }).join('');
  $('#lib-filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fLib = b.dataset.k; libMax = 30; [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); renderLib(); });
  $('#q-lib').addEventListener('input', function () { libMax = 30; renderLib(); });
  $('#lib-proj').addEventListener('change', function () { libMax = 30; renderLib(); });
  $('#lib').addEventListener('click', function (e) { if (e.target.id === 'lib-more') { libMax += 60; renderLib(); } });
  function renderLib() {
    var q = norm($('#q-lib').value), p = $('#lib-proj').value;
    var list = itens.filter(function (i) { return (fLib === 'todos' || i.tipo === fLib) && (!p || i.projeto === p) && (!q || norm([i.nome, i.faz, i.quando, i.projeto_titulo].join(' ')).indexOf(q) >= 0); });
    var st = { 'instalado': '<span class="ok">NO CLAUDE</span>', 'desatualizado': '<span class="old">DESATUALIZADO</span>' };
    $('#lib').innerHTML = list.slice(0, libMax).map(function (i) {
      return '<div class="it"><div class="k"><span>' + esc(i.tipo) + ' · ' + esc(i.projeto_titulo) + '</span>' + (st[i.estado] || '') + '</div><h4>' + esc(i.nome) + '</h4><p>' + esc(i.faz) + '</p>' + (i.quando ? '<p class="when">' + esc(i.quando) + '</p>' : '') + '</div>';
    }).join('') + (list.length > libMax ? '<div class="more"><button class="btn small" id="lib-more" type="button">MOSTRAR MAIS (' + (list.length - libMax) + ')</button></div>' : '') + (list.length ? '' : '<div class="more">Nada encontrado.</div>');
  }
  renderLib();

  /* ---------------------------------------------------------------- 06 mcp */
  var mcp = D.mcp || [];
  var globais = mcp.filter(function (m) { return m.escopo === 'todos os projetos'; }).length;
  stats($('#mcp-stats'), [['Servidores', mcp.length], ['Em todos os projetos', globais], ['Por projeto', mcp.length - globais]]);
  $('#mcp-list').innerHTML = mcp.map(function (m) {
    var esc_ = m.escopo === 'todos os projetos' ? 'todos os projetos' : m.escopo.split(/[\\/]/).filter(Boolean).slice(-1)[0];
    return '<div class="mc"><span class="t">' + esc(m.tipo) + '</span><h4>' + esc(m.nome) + '</h4><p>' + esc(m.alvo || '—') + '</p><p>' + esc(esc_) + '</p></div>';
  }).join('') || '<div class="mc"><p>Nenhum servidor MCP configurado no Claude Code deste PC.</p></div>';

  /* ---------------------------------------------------------------- 07 criar app */
  var S = [
    ['Ideia e especificação', 'Antes do código: perguntas até a ideia ficar clara, uma especificação curta e um plano em passos pequenos.', ['skill brainstorming', 'skill to-spec', 'skill writing-plans']],
    ['Estudar a referência', 'Programa ou site que serve de modelo? O REA mostra a estrutura e o comportamento dele para copiar o que importa, sem a marca.', ['skill reverse-engineer-anything', 'MCP rea']],
    ['Repositório padrão', 'Crie o repositório na conta regivaldsud com nome, descrição, tópico familia-siger, README em português e .gitignore.', ['skill sigerall-padrao-github', 'agente sigerall-github-padronizador']],
    ['Código e versão', 'Desenvolva com testes primeiro e uma versão única no próprio código (package.json, Cargo.toml ou arquivo de versão).', ['skill test-driven-development', 'skill rust-patterns', 'repo_version no catálogo']],
    ['Instalador padrão', 'Gere o instalador .exe com os modelos Inno Setup da casa: python-pyinstaller, pasta-portátil ou exe-único.', ['python tools/instalador.py novo', 'padrao/instaladores']],
    ['Release no GitHub', 'Publique o release com o instalador anexado. O launcher passa a avisar a versão nova em todos os PCs.', ['agente sigerall-publicador', 'tools/release.ps1']],
    ['Entrada no catálogo', 'Uma entrada em catalog/catalog.toml com repo e asset. Sem reinstalar: o launcher baixa o catálogo do GitHub.', ['skill sigerall-add-app', 'cargo xtask doctor']],
    ['Marca SIGER Pro', 'Monograma, símbolo Material e filete dourado — uma linha em design.py e os ícones são gerados.', ['skill sigerall-icons', 'agente sigerall-icon-designer']],
    ['Skills e agentes', 'Coloque as skills e os agentes do projeto em .claude/ e registre o projeto na biblioteca para aparecer aqui.', ['skill sigerall-biblioteca', 'biblioteca/fontes.toml']],
    ['Agentes operam o app', 'O servidor MCP do SIGERALL deixa o Claude listar, abrir e instalar os apps. Um app novo do catálogo entra nele sem mudar nada.', ['MCP sigerall', 'skill mcp-server-patterns']],
    ['Provar antes de entregar', 'Testes, doctor, instalação e teste de fumaça rodados — e o resultado mostrado, não suposto.', ['skill verification-before-completion', 'skill sigerall-build-install']],
    ['Paridade e dois PCs', 'Confira que GitHub e launcher têm os mesmos programas e deixe os dois computadores iguais.', ['agente sigerall-github-paridade', 'tools/sincronizar-pcs.ps1']]
  ];
  $('#steps').innerHTML = S.map(function (s) { return '<li><h4>' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p><div class="tags">' + s[2].map(function (t) { return '<code>' + esc(t) + '</code>'; }).join('') + '</div></li>'; }).join('');

  /* ---------------------------------------------------------------- 08 projetos */
  var PJ = D.projetos || null, pj = (PJ && PJ.projetos) || [], fProj = 'todos';
  var SIT = { ativo: ['ATIVO', 'instalado'], parado: ['PARADO', 'atualizar'], pendente: ['ALTERAÇÃO SEM COMMIT', 'atualizar'], enviar: ['COMMIT NÃO ENVIADO', 'atualizar'], academico: ['PROTEGIDO', 'web'], arquivo: ['ARQUIVO', 'ausente'] };
  var cnt = function (k) { return pj.filter(function (p) { return p.situacao === k; }).length; };
  if (pj.length) {
    $('#proj-gerado').textContent = 'Painel gerado em ' + (PJ.gerado_em || '—') + ' por tools/painel-projetos.py.';
    stats($('#proj-stats'), [['Projetos', pj.length], ['Ativos', cnt('ativo')], ['Parados', cnt('parado'), cnt('parado') ? 'precisam de ação' : 'nenhum'], ['Sem commit', cnt('pendente') + cnt('enviar')], ['Acadêmicos', cnt('academico'), 'protegidos'], ['Arquivo', cnt('arquivo')]]);
    var fs = [['todos', 'Todos', pj.length]].concat(Object.keys(SIT).map(function (k) { return [k, SIT[k][0], cnt(k)]; }));
    $('#proj-filters').innerHTML = fs.map(function (f) { return '<button type="button" data-p="' + f[0] + '"' + (f[0] === fProj ? ' class="on"' : '') + '>' + esc(f[1]) + '<span>' + f[2] + '</span></button>'; }).join('');
    $('#proj-filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fProj = b.dataset.p; [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); }); renderProj(); });
  } else {
    $('#proj-gerado').textContent = 'O painel ainda não rodou neste PC: python tools/painel-projetos.py (no repositório do SIGERALL).';
  }
  function renderProj() {
    $('#proj tbody').innerHTML = pj.filter(function (p) { return fProj === 'todos' || p.situacao === fProj; }).map(function (p) {
      var s = SIT[p.situacao] || [p.situacao, 'ausente'];
      var gh = p.repo ? '<br><small><a href="https://github.com/' + esc(p.repo) + '" target="_blank" rel="noopener">' + esc(p.repo) + ' ↗</a></small>' : '';
      return '<tr><td><b>' + esc(p.numero) + '</b></td><td><b>' + esc(p.titulo) + '</b><small>' + esc(p.pasta) + '</small>' + gh + '</td><td><span class="tp">' + esc(p.grupo) + '</span></td>' +
        '<td><span class="badge ' + s[1] + '">' + esc(s[0]) + '</span>' + (p.dias_parado != null ? '<br><small>' + esc(p.dias_parado) + ' dias sem mudança</small>' : '') + '</td>' +
        '<td><small>' + esc(p.ultima_mudanca || '—') + '</small></td><td>' + esc(p.proximo_passo || '') + '</td></tr>';
    }).join('') || '<tr><td colspan="6">Nenhum projeto com esse filtro.</td></tr>';
  }
  renderProj();

  /* ---------------------------------------------------------------- rodape */
  $('#foot-apps').innerHTML += mine.slice(0, 10).map(function (a) { return '<a href="#app-' + esc(a.id) + '" data-go="' + esc(a.id) + '">' + esc(a.nome) + '</a>'; }).join('');

  /* ---------------------------------------------------------------- navegacao: aba ativa e indice lateral */
  var secs = ['inicio', 'aplicativos', 'linha', 'principios', 'repositorios', 'biblioteca', 'mcp', 'criar', 'projetos'].map(function (id) { return document.getElementById(id); });
  var spy = [].slice.call(document.querySelectorAll('.spy a')), tabs = [].slice.call(document.querySelectorAll('.tabs a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = '#' + e.target.id;
        spy.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === id); });
        tabs.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) io.observe(s); });
  }

  /* ---------------------------------------------------------------- pagina de detalhe (#detalhe-<id>) */
  var dt = $('#detalhe');
  function detail(a) {
    var i = mine.indexOf(a), num = i >= 0 ? String(i + 1).padStart(2, '0') : '—';
    var rel = a.release;
    var repo = (D.repositorios || []).filter(function (r) { return a.repo && ('regivaldsud/' + r.nome).toLowerCase() === a.repo.toLowerCase(); })[0];
    var libs = (D.itens || []).filter(function (it) { return a.repo && it.repo && it.repo.toLowerCase() === a.repo.toLowerCase(); });
    var fam = (a.meu ? mine : others.filter(function (o) { return o.categoria === a.categoria; })).filter(function (o) { return o !== a; }).slice(0, 14);
    var secs = [['dt-app', a.nome], ['dt-destaques', 'Destaques'], ['dt-obter', 'Obter']].concat(libs.length ? [['dt-skills', 'Skills e agentes']] : []).concat([['dt-familia', 'A família']]);
    $('#dt-jump').innerHTML = secs.map(function (s) { return '<a href="#' + s[0] + '" data-jump="' + s[0] + '">' + esc(s[1]) + '</a>'; }).join('');
    var kv = function (k, v) { return v ? '<div><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>' : ''; };
    $('#dt-body').innerHTML =
      '<section id="dt-app" class="dt-hero" style="--c:rgb(' + (a.cor || []).join(',') + ')">' + icon(a, 'ic') +
        '<div><div class="label"><b>' + num + '</b> / ' + esc(CAT[a.categoria] || a.categoria) + ' · ' + esc(a.situacao) + '</div>' +
        '<h2 id="dt-nome">' + splitName(a.nome) + '</h2><p class="lead2">' + esc(a.linha || a.descricao) + '</p>' +
        '<div class="btns">' + actions(a).replace(/<a class="btn small" href="#detalhe-[^"]*">DETALHES<\/a>/, '') + '</div></div></section>' +
      '<section id="dt-destaques"><div class="label">DESTAQUES</div><p class="dt-desc">' + esc(a.descricao || a.linha) + '</p>' +
        (repo && repo.faz && repo.faz !== a.descricao ? '<p class="dt-desc">' + esc(repo.faz) + '</p>' : '') + (repo && repo.uso ? '<p class="note"><b>Como usar:</b> ' + esc(repo.uso) + '</p>' : '') +
        '<div class="dt-tags">' + (a.palavras || []).map(function (p) { return '<code>' + esc(p) + '</code>'; }).join('') + '</div></section>' +
      '<section id="dt-obter"><div class="label">OBTER</div><h3 class="mid">' + (a.estado === 'instalar' ? 'Pronto para instalar.' : a.estado === 'atualizar' ? 'Versão nova disponível.' : a.estado === 'ausente' ? 'Não está neste computador.' : 'Instalado neste computador.') + '</h3>' +
        '<dl class="dt-grid">' + kv('Situação', esc(a.situacao)) + kv('Versão instalada', a.versao_local ? esc(a.versao_local) : '') +
        kv('Último release', rel ? '<a href="' + esc(safeUrl(rel.url)) + '" target="_blank" rel="noopener">v' + esc(rel.versao) + '</a>' : '') + kv('Publicado em', rel ? esc(dateBR(rel.data)) : '') +
        kv('Instalador', rel && rel.instalador ? 'Sim, no release (.exe/.msi)' : (rel ? 'Release sem instalador' : '')) + kv('Plataforma', a.web ? 'Web' : 'Windows') +
        kv('Repositório', a.repo ? '<a href="' + esc(safeUrl(a.github)) + '" target="_blank" rel="noopener">' + esc(a.repo) + '</a>' : '') + kv('Autor', esc(a.autor)) + '</dl></section>' +
      (libs.length ? '<section id="dt-skills"><div class="label">SKILLS E AGENTES DO PROJETO</div><div class="lib">' + libs.map(function (it) { return '<div class="it"><div class="k"><span>' + esc(it.tipo) + '</span></div><h4>' + esc(it.nome) + '</h4><p>' + esc(it.faz) + '</p></div>'; }).join('') + '</div></section>' : '') +
      '<section id="dt-familia"><div class="label">' + (a.meu ? 'A FAMÍLIA SIGER' : 'NA MESMA CATEGORIA') + '</div><div class="dt-family">' + fam.map(function (o) { return '<a href="#detalhe-' + esc(o.id) + '">' + icon(o, '') + esc(o.nome) + '</a>'; }).join('') + '</div>' +
        '<div class="btns"><a class="btn" href="#linha">TODOS OS APLICATIVOS</a><a class="btn primary" href="sigerall://pagina/apps:' + esc(a.id) + '">VER NO LAUNCHER</a></div></section>';
  }
  function route() {
    var m = /^#detalhe-(.+)$/.exec(location.hash), a = m && apps.filter(function (x) { return x.id === decodeURIComponent(m[1]); })[0];
    if (a) { detail(a); dt.hidden = false; dt.scrollTop = 0; document.body.style.overflow = 'hidden'; $('#dt-nome') && $('#dt-nome').focus && dt.focus(); }
    else if (!dt.hidden) { dt.hidden = true; document.body.style.overflow = ''; }
  }
  dt.addEventListener('click', function (e) {
    var j = e.target.closest('[data-jump]'); if (!j) return;
    e.preventDefault(); var s = document.getElementById(j.dataset.jump); if (s) dt.scrollTo({ top: s.offsetTop - 48, behavior: 'smooth' });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dt.hidden) location.hash = 'linha'; });
  window.addEventListener('hashchange', route); route();

  /* ---------------------------------------------------------------- cor e movimento */
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CATVAR = { gestao: '--c-gestao', engenharia: '--c-engenharia', documentos: '--c-documentos', utilitarios: '--c-utilitarios', terceiros: '--c-terceiros' };
  // faixa de icones (duas vezes a lista, para a volta ser continua)
  var mq = mine.concat(others.filter(function (a) { return a.estado !== 'ausente' && a.icone; }).slice(0, 18)).map(function (a) {
    return '<a href="#detalhe-' + esc(a.id) + '" style="--c:rgb(' + (a.cor || []).join(',') + ')" tabindex="-1">' + icon(a, '') + esc(a.nome) + '</a>';
  }).join('');
  $('#marquee').innerHTML = mq + mq;
  // cor da categoria e do app em cada card; luz que segue o mouse
  function paint() {
    [].forEach.call(document.querySelectorAll('.card, .mini, .icon-grid a'), function (el) {
      var id = (el.id || '').replace(/^app-/, '') || (el.dataset.go || '');
      var a = apps.filter(function (x) { return x.id === id; })[0]; if (!a) return;
      el.style.setProperty('--c', 'rgb(' + (a.cor || [91, 155, 255]).join(',') + ')');
      if (CATVAR[a.categoria]) el.style.setProperty('--cat', 'var(' + CATVAR[a.categoria] + ')');
    });
    [].forEach.call(document.querySelectorAll('.it'), function (el) { var k = el.querySelector('.k span'); if (k) el.dataset.t = /agente/i.test(k.textContent) ? 'agente' : 'skill'; });
  }
  paint();
  ['#lineup', '#others', '#lib'].forEach(function (s) { var el = $(s); if (el && 'MutationObserver' in window) new MutationObserver(paint).observe(el, { childList: true }); });
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  // icones do topo acompanham o mouse de leve
  var hero = $('#inicio');
  if (!reduce && hero) hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    [].forEach.call(document.querySelectorAll('#hero-icons img'), function (img, i) { var k = 10 + (i % 4) * 6; img.style.translate = (dx * k) + 'px ' + (dy * k) + 'px'; });
  }, { passive: true });
  // numeros contam ate o valor quando aparecem (o valor final ja esta escrito)
  function countUp(dd) {
    var node = dd.firstChild; if (!node || node.nodeType !== 3) return;
    var end = parseInt(node.nodeValue, 10); if (!(end > 1)) return;
    var t0 = performance.now(), dur = 900;
    (function step(t) { var p = Math.min(1, (t - t0) / dur); node.nodeValue = String(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add('in');
        [].forEach.call(e.target.querySelectorAll('.stats dd'), countUp);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    [].forEach.call(document.querySelectorAll('.sec .big, .sec .mid, .stats, .grid6, .steps, .lineup, .lib, .mcp, .table-wrap'), function (el) { el.classList.add('rv'); seen.observe(el); });
  }

  /* atalhos e aviso dos links sigerall:// */
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#q-apps').focus(); $('#linha').scrollIntoView(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="sigerall:"]'); if (!a) return;
    toast('Pedindo ao launcher SIGERALL… (se o navegador perguntar, permita abrir o SIGERALL)');
  });
  if (!window.SIGERALL) toast('Sem dados: abra este site pelo botão SITE do launcher SIGERALL.');
})();
