/* =========================================================
   VML Sinapse Digital · v23
   Simulador com segmentos, Raio-X animado, comparativo antes/depois,
   spotlight dos cartões, mensagem do WhatsApp conforme o que a pessoa vê,
   e pausa das animações fora da tela.
   ========================================================= */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var WA = '5511965123951';
  var wa = function (t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var HOVER = window.matchMedia && matchMedia('(hover:hover)').matches;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. spotlight nas bordas dos cartões (computador) ---------- */
  if (HOVER) {
    var sp = null, spt = 0;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var c = e.target && e.target.closest ? e.target.closest('.v20-card,.pl-card,.v23-spot') : null;
      if (!c) return;
      sp = { c: c, x: e.clientX, y: e.clientY };
      if (!spt) spt = requestAnimationFrame(function () {
        spt = 0; var r = sp.c.getBoundingClientRect();
        sp.c.style.setProperty('--sx', (sp.x - r.left) + 'px'); sp.c.style.setProperty('--sy', (sp.y - r.top) + 'px');
      });
    }, { passive: true });
  }

  /* ---------- 2. mensagem do WhatsApp conforme o que a pessoa está vendo ---------- */
  var ctx = { video: null, plan: null, seg: null };
  window.vmlWaMsg = function (best, def) {
    if (best === 'videos' && ctx.video) return ctx.video.msg;
    if (best === 'planos' && ctx.plan) return ctx.plan;
    if (best === 'simulador' && ctx.seg) return 'Olá! Testei a IA no site da VML (segmento: ' + ctx.seg + ') e quero saber como ficaria no meu negócio.';
    return def;
  };
  function planMsg(name) {
    var on = $('#planos .pl-toggle button.on');
    var anual = on && on.getAttribute('data-mode') === 'a';
    return 'Olá! Quero contratar o plano ' + name + ' (' + (anual ? 'anual' : 'mensal') + ') da VML Sinapse Digital.';
  }
  function refreshWa() {
    var f = $('.wa-float'); var best = window.__vmlBest;
    if (f && best) f.href = wa(window.vmlWaMsg(best, window.__vmlDef || ''));
    var sh = $('#waShare');
    if (sh) {
      var base = ''; try { base = location.origin + '/'; } catch (e) { }
      var anchor = (best && ['videos', 'simulador', 'planos'].indexOf(best) >= 0) ? '#' + best : '';
      var txt = 'Olá! Segue o resumo da VML Sinapse Digital: agente de IA no WhatsApp oficial, com planos a partir de R$ 285 por mês (Básico R$ 285, Intermediário R$ 439 e Avançado R$ 850). Dá para ver os vídeos e testar a IA no site: ' + base + anchor;
      sh.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    }
  }
  setInterval(refreshWa, 1500); refreshWa();
  document.addEventListener('vml:video', function (e) { ctx.video = e.detail; refreshWa(); });
  $$('#planos .pl-card').forEach(function (c) {
    var set = function () { ctx.plan = planMsg(c.getAttribute('data-name')); refreshWa(); };
    c.addEventListener('pointerenter', function (e) { if (!e.pointerType || e.pointerType === 'mouse') set(); });
    c.addEventListener('focusin', set); c.addEventListener('click', set);
  });
  if ('IntersectionObserver' in window) {
    var ratios = new Map();
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ratios.set(e.target, e.intersectionRatio); });
      var big = []; ratios.forEach(function (v, k) { if (v >= 0.55) big.push(k); });
      ctx.plan = big.length === 1 ? planMsg(big[0].getAttribute('data-name')) : null; refreshWa();
    }, { threshold: [0, 0.3, 0.55, 0.8, 1] });
    $$('#planos .pl-card').forEach(function (c) { pio.observe(c); });
  }
  $$('#planos .pl-toggle button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { var cur = $('#planos .pl-card:hover'); if (cur) ctx.plan = planMsg(cur.getAttribute('data-name')); refreshWa(); }, 30); }); });

  /* ---------- 3. simulador com segmentos ---------- */
  (function () {
    var root = $('#simulador'); if (!root) return;
    var chat = $('#simChat'), chips = $$('[data-sc]', root), segs = $$('#simSeg button'), modes = $$('.v20-seg button', root);
    var E = { ai: $('#stAi'), aiCard: $('#stAiCard'), first: $('#stFirst'), rows: $('#stRows'), hand: $('#stHand'), sheet: $('#simSheet'), bar: $('#stBar'), txt: $('#stBarTxt'), state: $('#simState'), name: $('#simName'), av: $('#simAv'), badge: $('#simBadge'), sheetT: $('#simSheetT'), tl: $('#simTl'), tll: $('#simTlList') };
    var FILE = '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>';
    var SEG = [
      { n: 'Loja Exemplo', av: 'LE', sheet: 'Planilha da loja (exemplo)', hand: 'Repassado ao dono: pedido especial', chips: ['Prazo de entrega', 'Pedido pelo catálogo', 'Pagamento por Pix', 'Falar com uma pessoa'], S: [
        [{ w: 'me', t: 'Vocês entregam essa semana ainda?' }, { w: 'bot', t: 'Entregamos sim! Me passa seu CEP que eu já confirmo o prazo certinho' }, { w: 'me', t: '01124-000' }, { w: 'bot', t: 'Anotei o CEP 01124-000. Vou conferir o prazo para esse endereço e já te respondo. Quer que eu deixe o pedido separado?' }],
        [{ w: 'me', t: 'Quero uma camiseta preta, tamanho M.' }, { w: 'bot', t: 'Temos a Camiseta Básica Preta, tam. M, por R$ 59,90. Posso registrar o pedido?' }, { w: 'me', t: 'Pode sim' }, { w: 'bot', t: 'Pedido registrado! ✓ Ele já aparece na planilha da loja.', row: ['Pedido', 'Camiseta preta M', 'R$ 59,90', 'novo'] }],
        [{ w: 'file', t: 'comprovante-pix.jpg' }, { w: 'bot', t: 'Recebi o seu comprovante de R$ 59,90. Já anotei na planilha e avisei a equipe para conferir.', row: ['Comprovante', 'Pix recebido', 'R$ 59,90', 'conferir'] }],
        [{ w: 'me', t: 'Prefiro falar com uma pessoa mesmo.' }, { w: 'bot', t: 'Sem problema! Já te encaminho, um instante.', hand: true }]] },
      { n: 'Clínica Exemplo', av: 'CE', sheet: 'Planilha da recepção (exemplo)', hand: 'Repassado à recepção', chips: ['Horário disponível', 'Valores e endereço', 'Sinal por Pix', 'Falar com a recepção'], S: [
        [{ w: 'me', t: 'Tem horário para limpeza de pele esta semana?' }, { w: 'bot', t: 'Temos quinta às 15h e sexta às 10h. Qual você prefere?' }, { w: 'me', t: 'Quinta às 15h' }, { w: 'bot', t: 'Pedido de horário registrado: quinta, 15h. ✓ A recepção confirma com você em seguida.', row: ['Horário', 'Limpeza de pele · qui 15h', 'R$ 120,00', 'confirmar'] }],
        [{ w: 'me', t: 'Qual o endereço e o valor da avaliação?' }, { w: 'bot', t: 'Ficamos na Rua Exemplo, 100. A avaliação inicial é R$ 90,00. Quer que eu veja um horário?' }, { w: 'me', t: 'Quero sim' }, { w: 'bot', t: 'Anotei seu interesse. Já passo para a recepção encaixar o melhor horário.', row: ['Interesse', 'Avaliação inicial', 'R$ 90,00', 'retornar'] }],
        [{ w: 'file', t: 'comprovante-sinal.jpg' }, { w: 'bot', t: 'Recebi o comprovante do sinal de R$ 40,00. Já anotei na planilha e avisei a recepção.', row: ['Comprovante', 'Sinal recebido', 'R$ 40,00', 'conferir'] }],
        [{ w: 'me', t: 'Prefiro falar com a recepção.' }, { w: 'bot', t: 'Claro! Já chamo a recepção, um instante.', hand: true }]] },
      { n: 'Autopeças Exemplo', av: 'AE', sheet: 'Planilha de reservas (exemplo)', hand: 'Repassado ao balcão', chips: ['Peça para o meu carro', 'Orçamento de revisão', 'Pagamento por Pix', 'Falar com o mecânico'], S: [
        [{ w: 'me', t: 'Tem pastilha de freio para Onix 2019?' }, { w: 'bot', t: 'Temos o jogo dianteiro por R$ 189,00. Me confirma a versão do motor para eu garantir a compatibilidade?' }, { w: 'me', t: 'É 1.0' }, { w: 'bot', t: 'Compatível! Posso separar para retirada hoje? ✓', row: ['Reserva', 'Pastilha dianteira · Onix 2019', 'R$ 189,00', 'separar'] }],
        [{ w: 'me', t: 'Quanto fica a revisão de 30 mil km?' }, { w: 'bot', t: 'Depende do modelo. Me passa o modelo e o ano que eu já monto o orçamento.' }, { w: 'me', t: 'Polo 2020' }, { w: 'bot', t: 'Anotei o pedido de orçamento. Um atendente confirma o valor e já te retorna.', row: ['Orçamento', 'Revisão 30 mil km · Polo 2020', 'a calcular', 'retornar'] }],
        [{ w: 'file', t: 'comprovante-pix.jpg' }, { w: 'bot', t: 'Recebi o comprovante de R$ 189,00. Já anotei na planilha e avisei a equipe para separar a peça.', row: ['Comprovante', 'Pix recebido', 'R$ 189,00', 'separar'] }],
        [{ w: 'me', t: 'Preciso falar com o mecânico sobre um barulho.' }, { w: 'bot', t: 'Entendi! Já chamo quem entende do assunto, um instante.', hand: true }]] },
      { n: 'Delivery Exemplo', av: 'DE', sheet: 'Planilha de pedidos (exemplo)', hand: 'Repassado ao atendente', chips: ['Cardápio e entrega', 'Tempo de entrega', 'Pagamento por Pix', 'Falar com um atendente'], S: [
        [{ w: 'me', t: 'Qual o cardápio de hoje? Entregam no Bom Retiro?' }, { w: 'bot', t: 'Hoje temos marmita de frango e de carne, a partir de R$ 26,00. Entregamos no Bom Retiro, sim! Qual você quer?' }, { w: 'me', t: 'Duas de frango' }, { w: 'bot', t: 'Anotei: 2 marmitas de frango, R$ 52,00. Qual o endereço de entrega? ✓', row: ['Pedido', '2 marmitas de frango', 'R$ 52,00', 'novo'] }],
        [{ w: 'me', t: 'Quanto tempo demora?' }, { w: 'bot', t: 'Pelo movimento de agora, a previsão é de até 40 minutos. Quer que eu registre o pedido?' }, { w: 'me', t: 'Quero' }, { w: 'bot', t: 'Pedido registrado! ✓ A cozinha já recebe na planilha.', row: ['Pedido', '1 marmita de carne', 'R$ 26,00', 'novo'] }],
        [{ w: 'file', t: 'comprovante-pix.jpg' }, { w: 'bot', t: 'Recebi o comprovante de R$ 52,00. Já anotei na planilha e avisei a cozinha.', row: ['Comprovante', 'Pix recebido', 'R$ 52,00', 'conferir'] }],
        [{ w: 'me', t: 'Quero falar com um atendente.' }, { w: 'bot', t: 'Sem problema! Já chamo um atendente, um instante.', hand: true }]] }
    ];
    var TL = {
      auto: [['0 s', 'A mensagem chega ao WhatsApp oficial da empresa.'], ['1–2 s', 'A IA lê, consulta as informações do negócio e responde.'], ['1–2 s', 'Pedido ou comprovante vai para a planilha (planos Intermediário e Avançado).'], ['se precisar', 'Passa a conversa para uma pessoa, com o resumo.']],
      man: [['agora', 'A mensagem chega. Alguém precisa estar com o celular na mão.'], ['quando livre', 'Depende de uma pessoa ver e ter tempo de responder.'], ['depois', 'A resposta é escrita à mão, mensagem por mensagem.'], ['se der tempo', 'O pedido e o comprovante são anotados à mão na planilha.']]
    };
    var seg = 0, mode = 'auto', token = 0, stA = { ai: 0, rows: [], hand: 0, last: false }, stM = { hand: 0 };
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? Math.min(ms, 120) : ms); }); };
    function add(cls, html) { var d = document.createElement('div'); d.className = 'm ' + cls; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
    function renderTl() {
      var m = mode === 'auto' ? 'auto' : 'man';
      E.tl.classList.toggle('man', m === 'man');
      E.tll.innerHTML = TL[m].map(function (x) { return '<li><time>' + esc(x[0]) + '</time><span>' + esc(x[1]) + '</span></li>'; }).join('');
    }
    function render() {
      var auto = mode === 'auto', ai = auto ? stA.ai : 0, rows = auto ? stA.rows : [], hand = auto ? stA.hand : stM.hand;
      E.ai.textContent = ai; E.rows.textContent = rows.length; E.hand.textContent = hand;
      E.aiCard.classList.toggle('off', !auto);
      E.bar.style.width = Math.max(2, Math.min(100, ai / 250 * 100)) + '%';
      E.txt.textContent = auto ? ai + ' de 250 respostas de IA no mês (demonstração)' : '0 de 250: no modo manual não há respostas de IA. Atender e anotar depende de alguém estar livre.';
      E.badge.textContent = auto ? 'API OFICIAL' : 'MANUAL'; E.badge.classList.toggle('man', !auto);
      E.sheet.innerHTML = rows.length ? '<table><thead><tr><th>Tipo</th><th>Detalhe</th><th>Valor</th><th>Situação</th></tr></thead><tbody>' + rows.map(function (r, i) { return '<tr' + (i === rows.length - 1 && stA.last ? ' class="new"' : '') + '>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p class="none">' + (auto ? 'Nada registrado ainda.' : 'Nada registrado: no manual, a anotação é feita à mão, quando der tempo.') + '</p>';
    }
    function paintSeg() {
      var d = SEG[seg];
      E.name.textContent = d.n; E.av.textContent = d.av; E.sheetT.textContent = d.sheet;
      chips.forEach(function (b, k) { b.textContent = d.chips[k]; b.classList.remove('on'); });
      segs.forEach(function (b, k) { b.classList.toggle('on', k === seg); });
      ctx.seg = ['Loja / Varejo', 'Clínica / Serviços', 'Autopeças / Oficina', 'Delivery / Local'][seg];
    }
    function resetAll() {
      token++; stA = { ai: 0, rows: [], hand: 0, last: false }; stM = { hand: 0 };
      chips.forEach(function (c) { c.classList.remove('on'); });
      chat.innerHTML = '<p class="sim-empty">Toque em uma pergunta abaixo para começar.</p>';
      E.first.textContent = 'escolha uma situação';
      E.state.textContent = mode === 'auto' ? '● atendimento automático' : '● atendimento manual';
      render();
    }
    async function play(i) {
      var my = ++token, d = SEG[seg];
      chips.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      chat.innerHTML = ''; E.first.textContent = mode === 'auto' ? 'na hora' : 'quando alguém estiver livre';
      E.state.textContent = mode === 'auto' ? '● atendimento automático' : '● atendimento manual'; render();
      var firstBot = true;
      for (var n = 0; n < d.S[i].length; n++) {
        var s = d.S[i][n];
        if (my !== token) return;
        if (s.w === 'me' || s.w === 'file') {
          await sleep(650); if (my !== token) return;
          add('me' + (s.w === 'file' ? ' file' : ''), s.w === 'file' ? FILE + '<span>' + esc(s.t) + '</span>' : esc(s.t)); await sleep(350);
        } else {
          var ind = document.createElement('div');
          if (mode === 'auto') { ind.className = 'typing'; ind.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(ind); chat.scrollTop = chat.scrollHeight; await sleep(firstBot ? 750 : 950); }
          else { ind.className = 'wait'; ind.textContent = firstBot ? 'aguardando alguém ver a mensagem…' : 'escrevendo à mão…'; chat.appendChild(ind); chat.scrollTop = chat.scrollHeight; await sleep(firstBot ? 3400 : 2200); }
          if (my !== token) return; ind.remove(); firstBot = false;
          add(mode === 'auto' ? 'bot' : 'hum', '<small>' + (mode === 'auto' ? 'IA da empresa' : 'Atendente (manual)') + '</small>' + esc(s.t));
          if (mode === 'auto') {
            stA.ai++; stA.last = false; if (s.row) { stA.rows.push(s.row); stA.last = true; }
            if (s.hand) { stA.hand++; await sleep(500); if (my !== token) return; var y = document.createElement('div'); y.className = 'sys'; y.textContent = d.hand; chat.appendChild(y); chat.scrollTop = chat.scrollHeight; }
          } else if (s.row || s.hand) {
            if (s.hand) stM.hand++;
            var y2 = document.createElement('div'); y2.className = 'sys'; y2.textContent = s.hand ? 'Conversa já está com uma pessoa' : 'Anotar na planilha à mão, se der tempo'; chat.appendChild(y2);
          }
          render();
        }
      }
    }
    chips.forEach(function (b, k) { b.addEventListener('click', function () { play(k); }); });
    segs.forEach(function (b) { b.addEventListener('click', function () { seg = +b.getAttribute('data-seg'); paintSeg(); resetAll(); }); });
    modes.forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode'); modes.forEach(function (x) { x.classList.toggle('on', x === b); });
        renderTl(); render();
        var on = chips.findIndex(function (c) { return c.classList.contains('on'); });
        if (on >= 0) play(on); else { E.state.textContent = mode === 'auto' ? '● atendimento automático' : '● atendimento manual'; render(); }
      });
    });
    $('#simReset').addEventListener('click', resetAll);
    paintSeg(); renderTl(); resetAll();
    window.VMLSim = {
      go: function (i, scene) { seg = i; paintSeg(); resetAll(); var s = document.getElementById('simulador'); if (s) s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); setTimeout(function () { play(scene || 0); }, RM ? 50 : 700); }
    };
  })();

  /* ---------- 4. Raio-X: linhas que acendem, descrição em cartão ---------- */
  (function () {
    var rx = $('#rx'), info = $('#rxInfo'); if (!rx || !info) return;
    var T = {
      meta: 'O cliente fala com você no WhatsApp oficial (Meta), no número da sua empresa. É a conexão aprovada pela própria Meta.',
      vml: 'Aqui a IA lê a mensagem, consulta as informações do seu negócio e decide: responde, registra o pedido ou passa a conversa para uma pessoa.',
      sheet: 'Pedidos, comprovantes e catálogo ficam em planilhas do Google, organizados e sob o seu controle (pedidos na planilha: Intermediário e Avançado).',
      panel: 'Um painel para acompanhar as conversas e os números, mais um relatório mensal (Intermediário e Avançado).',
      nfc: 'Uma tag NFC que leva o cliente direto à tela de avaliação do Google, sem digitar nada (plano Avançado).',
      ads: 'Campanhas no Google Ads e presença nas redes, como no caso Moema Rack. É um serviço à parte, e a verba é paga por você direto ao Google.'
    };
    var l1 = $('[data-l="1"]', rx), l2 = $('[data-l="2"]', rx);
    function pick(k) {
      var btns = $$('.rx-n', rx), cur = null;
      btns.forEach(function (b) { var on = b.getAttribute('data-k') === k; b.classList.toggle('on', on); if (on) cur = b; });
      $$('.rx-row', rx).forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-k') === k); });
      var out = ['sheet', 'panel', 'nfc', 'ads'].indexOf(k) >= 0;
      l1.classList.toggle('on', k !== 'meta'); l2.classList.toggle('on', out);
      if (!cur) return;
      info.innerHTML = '<span class="v20-ic">' + cur.querySelector('.v20-ic').innerHTML + '</span><div><h4>' + esc(cur.getAttribute('data-t')) + '</h4><p>' + esc(T[k]) + '</p></div>';
    }
    $$('.rx-n', rx).forEach(function (b) {
      b.addEventListener('click', function () { pick(b.getAttribute('data-k')); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(b.getAttribute('data-k')); });
      b.addEventListener('focus', function () { pick(b.getAttribute('data-k')); });
    });
    pick('meta');
  })();

  /* ---------- 5. casos reais: botões que levam ao simulador ou ao vídeo ---------- */
  (function () {
    var sec = $('#servicos'); if (!sec) return;
    sec.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-sim],button[data-vid]') : null; if (!b) return;
      if (b.hasAttribute('data-sim')) { if (window.VMLSim) window.VMLSim.go(+b.getAttribute('data-sim'), 0); }
      else if (window.VMLVideos) window.VMLVideos.select(b.getAttribute('data-vid'), { autoplay: true });
    });
  })();

  /* ---------- 6. antes e depois da caixa de entrada ---------- */
  (function () {
    var ba = $('#ba'), r = $('#baRange'); if (!ba || !r) return;
    function set(v) { ba.style.setProperty('--pos', v + '%'); }
    r.addEventListener('input', function () { set(r.value); });
    set(r.value);
    if (!RM && 'IntersectionObserver' in window) {
      var done = false;
      new IntersectionObserver(function (es, o) {
        if (done || !es[0].isIntersecting) return; done = true; o.disconnect();
        var t0 = performance.now();
        (function f(n) {
          var k = Math.min(1, (n - t0) / 2600), v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
          if (document.activeElement === r) return; r.value = v; set(v); if (k < 1) requestAnimationFrame(f); else { r.value = 50; set(50); }
        })(t0);
      }, { threshold: 0.5 }).observe(ba);
    }
  })();

  /* ---------- 7. fora da tela, as animações pausam (abertura mais leve no celular) ---------- */
  if ('IntersectionObserver' in window) {
    var oio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('v23-off', !e.isIntersecting); });
    }, { rootMargin: '160px 0px' });
    $$('section,header.hero').forEach(function (s) { oio.observe(s); });
  }

/* ---------- v26: "Ver funcionando" no verso dos cards ---------- */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.b-link') : null; if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var t = document.getElementById(a.getAttribute('data-go')); if (!t) return;
    var card = a.closest('.nc'); if (card) card.classList.remove('flipped');
    t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }, true);
})();
})();
