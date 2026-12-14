/* @ds-bundle: {"format":4,"namespace":"Reciclala","components":[{"name":"Botao"},{"name":"Selo"},{"name":"Campo"},{"name":"Progresso"},{"name":"MarcoFase"},{"name":"Coleta"},{"name":"ResumoCaixa"},{"name":"Projeto"},{"name":"Certificado"},{"name":"Carteira"},{"name":"Peca"},{"name":"FaseConquistada"},{"name":"Falha"}]} */
(function () {
  var R = window.React, h = R.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function kg(g) { return (g / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' kg'; }
  function reais(c) { return (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' '); }

  function Botao(p) {
    var variante = p.variante || 'primario';
    var resto = Object.assign({}, p);
    delete resto.variante; delete resto.ocupado; delete resto.textoOcupado; delete resto.className;
    return h('button', Object.assign({ type: 'button' }, resto, {
      className: cx('rl-btn', 'rl-btn-' + variante, p.className),
      disabled: p.disabled || p.ocupado,
      'aria-busy': p.ocupado || undefined,
    }), p.ocupado ? (p.textoOcupado || p.children) : p.children);
  }

  function Selo(p) { return h('span', { className: 'rl-selo rl-selo-' + (p.tom || 'papel') }, p.children); }

  var SITUACAO = { em_conferencia: ['sol', 'Em conferência'], confirmada: ['folha', 'Confirmada'], precisa_ajuste: ['radiante', 'Precisa de ajuste'] };
  function SeloSituacao(p) { var s = SITUACAO[p.situacao]; return h(Selo, { tom: s[0] }, s[1]); }

  function Campo(p) {
    var id = p.id || 'campo';
    return h('div', { className: cx('rl-campo', p.erro && 'rl-com-erro') },
      h('label', { htmlFor: id }, p.rotulo),
      h('input', {
        id: id, defaultValue: p.valor, placeholder: p.placeholder, inputMode: p.inputMode || 'decimal',
        'aria-invalid': p.erro ? true : undefined, 'aria-describedby': id + '-ajuda',
      }),
      h('small', { id: id + '-ajuda', className: p.erro ? 'rl-erro' : undefined }, p.erro || p.ajuda || ' '));
  }

  function Progresso(p) {
    if (!p.proximo) return h('p', { className: 'rl-concluida' }, 'Trilha concluída');
    var pct = Math.min(100, (p.pontos / p.proximo.pontos) * 100);
    return h('div', { className: 'rl-progresso-bloco' },
      h('strong', { className: 'rl-num rl-placar' }, p.pontos + ' de ' + p.proximo.pontos + ' pontos'),
      h('div', { className: 'rl-progresso', role: 'progressbar', 'aria-label': 'Progresso até ' + p.proximo.nome, 'aria-valuemin': 0, 'aria-valuemax': p.proximo.pontos, 'aria-valuenow': p.pontos },
        h('span', { style: { width: pct + '%' } })),
      h('p', { className: 'rl-falta' }, 'Faltam ', h('strong', { className: 'rl-num' }, (p.proximo.pontos - p.pontos) + ' pontos'), ' para ' + p.proximo.nome + '.'));
  }

  function MarcoFase(p) {
    var e = p.estado || 'futura', svg;
    if (e === 'concluida') svg = h('svg', { viewBox: '0 0 64 64', 'aria-hidden': true },
      h('circle', { cx: 32, cy: 35, r: 25, fill: 'var(--tinta)' }),
      h('circle', { cx: 32, cy: 30, r: 25, fill: 'var(--folha)', stroke: 'var(--tinta)', strokeWidth: 3 }),
      h('path', { d: 'm20 30 8 8 16-18', stroke: 'var(--tinta)', strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }));
    else if (e === 'atual') svg = h('svg', { viewBox: '0 0 64 64', 'aria-hidden': true },
      h('circle', { cx: 32, cy: 35, r: 25, fill: 'var(--tinta)' }),
      h('circle', { cx: 32, cy: 30, r: 27, fill: 'none', stroke: 'var(--papel)', strokeWidth: 4 }),
      h('circle', { cx: 32, cy: 30, r: 22, fill: 'var(--sol)', stroke: 'var(--tinta)', strokeWidth: 3 }),
      h('text', { x: 32, y: 38, textAnchor: 'middle', fontSize: 24, fontWeight: 800, fill: 'var(--tinta)', fontFamily: 'var(--font-display)' }, p.numero));
    else svg = h('svg', { viewBox: '0 0 64 64', 'aria-hidden': true },
      h('circle', { cx: 32, cy: 35, r: 25, fill: 'var(--tinta)' }),
      h('circle', { cx: 32, cy: 30, r: 25, fill: 'var(--papel)', stroke: 'var(--tinta)', strokeWidth: 3 }),
      h('path', { d: 'M25 29v-6a7 7 0 0 1 14 0v6', stroke: 'var(--tinta)', strokeWidth: 4, fill: 'none' }),
      h('rect', { x: 21, y: 27, width: 22, height: 16, rx: 4, fill: 'var(--tinta)' }));
    return h('button', { type: 'button', className: 'rl-marco', 'aria-label': 'Fase ' + p.numero + ': ' + p.nome + ', ' + p.pontos + ' pontos, ' + e, onClick: p.onClick }, svg);
  }

  function Coleta(p) {
    return h('div', { className: cx('rl-coleta', p.situacao === 'em_conferencia' && 'rl-coleta-pendente') },
      h('div', null,
        h('strong', { className: 'rl-num rl-coleta-peso' }, kg(p.gramas)),
        h('span', { className: 'rl-meta' }, p.material + ' · ' + p.data)),
      h(SeloSituacao, { situacao: p.situacao }));
  }

  function ResumoCaixa(p) {
    var livre = p.saldo - p.reservado;
    function n(rotulo, valor, cls) { return h('div', { className: cx('rl-numero', cls) }, h('span', null, rotulo), h('strong', { className: 'rl-num' }, reais(valor))); }
    return h('div', { className: 'rl-numeros' },
      n('Saldo total', p.saldo), n('Reservado', p.reservado, 'rl-numero-sol'), n('Livre para decidir', livre, 'rl-numero-folha rl-destaque'));
  }

  function Projeto(p) {
    var falta = Math.max(0, p.meta - p.reservado - p.gasto);
    function l(a, b) { return h('div', null, h('dt', null, a), h('dd', { className: 'rl-num' }, reais(b))); }
    return h('article', { className: 'rl-cartao rl-projeto' },
      h('h3', null, p.nome),
      h('dl', null, l('Meta', p.meta), l('Reservado', p.reservado), l('Já gasto', p.gasto)),
      h('div', { className: 'rl-progresso', role: 'progressbar', 'aria-label': 'Arrecadado para ' + p.nome, 'aria-valuemin': 0, 'aria-valuemax': p.meta, 'aria-valuenow': p.reservado + p.gasto },
        h('span', { style: { width: Math.min(100, ((p.reservado + p.gasto) / p.meta) * 100) + '%' } })),
      h('p', { className: 'rl-falta' }, falta > 0 ? ['Faltam ', h('strong', { key: 'f', className: 'rl-num' }, reais(falta))] : h('strong', null, 'Meta alcançada')));
  }

  function Certificado(p) {
    return h('article', { className: 'rl-certificado' },
      p.demonstracao !== false && h('p', { className: 'rl-cert-demo' }, 'PRÉVIA DE DEMONSTRAÇÃO · dados fictícios'),
      p.medalha && h('img', { src: p.medalha, alt: '', width: 64, height: 77 }),
      h('h2', null, 'Certificado de conquista'),
      h('p', { className: 'rl-cert-texto' }, 'A ', h('strong', null, p.turma), ' da ', h('strong', null, p.escola), ' chegou ao ', h('strong', null, p.conquista), ' com ', h('strong', { className: 'rl-num' }, kg(p.gramas) + ' de recicláveis confirmados'), '.'),
      h('footer', null, h('span', null, p.data), h('span', null, 'Emissor: ' + p.emissor)));
  }

  function pts(n) { return n.toLocaleString('pt-BR') + ' pts'; }

  // Guarda-roupa: o saldo do apelido vem em destaque; turma e caixa ficam ao lado, sem ranking.
  function Carteira(p) {
    function item(rotulo, valor, destaque) {
      return h('div', { className: cx('rl-carteira-item', destaque && 'rl-carteira-destaque') },
        h('dt', null, rotulo), h('dd', { className: 'rl-num' }, valor));
    }
    return h('dl', { className: 'rl-carteira' },
      item('Saldo de ' + p.apelido, pts(p.saldo), true),
      item('Pontos da turma', pts(p.pontosTurma)),
      p.caixa != null && item('Caixa da turma', reais(p.caixa)));
  }

  // Peça do guarda-roupa: provar é grátis; comprar debita uma vez; vestir e retirar não custam nada.
  function Peca(p) {
    var falta = Math.max(0, p.preco - (p.saldo || 0));
    var acoes = [h('button', { key: 'p', type: 'button', 'aria-pressed': !!p.provando }, p.provando ? 'Provando' : 'Provar')];
    if (p.podeComprar !== false) {
      if (p.situacao === 'em_uso') acoes.push(h('button', { key: 'u', type: 'button', 'aria-pressed': true }, 'Em uso'));
      else if (p.situacao === 'comprada') acoes.push(h('button', { key: 'v', type: 'button' }, 'Vestir'));
      else acoes.push(h('button', { key: 'c', type: 'button', className: 'rl-adquirir', disabled: falta > 0 }, falta > 0 ? 'Faltam ' + pts(falta) : 'Comprar e vestir'));
    }
    return h('div', { className: cx('rl-peca', p.provando && 'rl-provando') },
      h('img', { src: p.miniatura, alt: '', width: 72, height: 72 }),
      h('div', null,
        h('h3', null, p.nome),
        h('small', { className: 'rl-num' }, p.situacao === 'a_venda' || !p.situacao ? pts(p.preco) : 'Comprada · ' + pts(p.preco)),
        h('div', { className: 'rl-peca-acoes' }, acoes)));
  }

  // Cartão da chegada: aparece depois que o Lá pousa no marco; o foco vai para "Continuar".
  function FaseConquistada(p) {
    var varias = p.fases > 1;
    return h('div', { className: 'rl-conquista', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'rl-conquista-titulo' },
      p.icone && h('img', { src: p.icone, alt: '', width: 56, height: 56 }),
      h(Selo, { tom: 'sol' }, varias ? p.fases + ' fases de uma vez' : 'Fase ' + p.numero),
      h('h3', { id: 'rl-conquista-titulo' }, p.ultima ? 'Trilha concluída!' : 'Fase conquistada!'),
      h('p', { className: 'rl-conquista-nome' }, p.nome),
      h('p', { className: 'rl-conquista-pontos' }, h('strong', { className: 'rl-num' }, p.pontos.toLocaleString('pt-BR')), ' pontos da turma'),
      p.missao && h('p', { className: 'rl-conquista-missao' }, h('strong', null, 'Nova missão: '), p.missao),
      h('div', { className: 'rl-palco rl-sem-respiro' },
        p.ultima && h(Botao, { variante: 'secundario' }, 'Ver certificado'),
        h(Botao, { variante: 'contorno' }, 'Continuar')));
  }

  // Falha de uma tela: diz o que continua salvo e o que conferir antes de reenviar.
  function Falha(p) {
    return h('section', { className: 'rl-falha', 'aria-labelledby': 'rl-falha-titulo' },
      p.mascote && h('img', { src: p.mascote, alt: '', width: 140, height: 140 }),
      h('div', null,
        h('h2', { id: 'rl-falha-titulo', tabIndex: -1 }, p.titulo || 'Algo travou nesta tela.'),
        h('p', { role: 'alert' }, 'O que já estava salvo continua neste navegador.'),
        h('p', null, p.pendente || 'Se você estava registrando uma coleta, uma venda ou uma compra, confira na lista se ela aparece antes de enviar de novo. Cada registro só conta uma vez.'),
        h('div', { className: 'rl-palco rl-sem-respiro' },
          h(Botao, { variante: 'primario' }, 'Tentar de novo'),
          h(Botao, { variante: 'contorno' }, 'Voltar ao início'))));
  }

  // Quique de desenho animado no clique (mouse, toque ou teclado); instalado uma vez por página.
  if (!window.__rlBoing) {
    window.__rlBoing = true;
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.rl-btn') : null;
      if (!b || b.disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      b.classList.remove('rl-boing');
      void b.offsetWidth;
      b.classList.add('rl-boing');
      setTimeout(function () { b.classList.remove('rl-boing'); }, 700);
    });
  }

  window.Reciclala = Object.assign(window.Reciclala || {}, { Botao: Botao, Selo: Selo, SeloSituacao: SeloSituacao, Campo: Campo, Progresso: Progresso, MarcoFase: MarcoFase, Coleta: Coleta, ResumoCaixa: ResumoCaixa, Projeto: Projeto, Certificado: Certificado, Carteira: Carteira, Peca: Peca, FaseConquistada: FaseConquistada, Falha: Falha });
})();
