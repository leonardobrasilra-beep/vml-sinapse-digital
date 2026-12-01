/* =========================================================
   VML Sinapse Digital · vídeos explicativos em código
   ---------------------------------------------------------
   Cada um dos 6 vídeos é uma "linha do tempo" em HTML/CSS/JS:
   o player controla o relógio (play, pausa, arrastar, reiniciar)
   e mostra, em cada segundo, o que deve estar na tela + a legenda.

   Se existir um arquivo .mp4 na pasta /videos (nomes em cada vídeo
   abaixo, campo "file"), o player usa o .mp4. Se não existir, roda a
   versão animada em código. Por isso o site funciona hoje, sem render.

   Como mudar um texto: procure o vídeo na lista V (mais abaixo) e
   edite "caps" (legendas) ou o texto das mensagens do palco.
   ========================================================= */
(function () {
  'use strict';
  var WA = '5511981310151';
  var root = document.getElementById('vmlVideos');
  if (!root) return;

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wa(t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function mmss(t) { t = Math.max(0, Math.round(t)); var m = Math.floor(t / 60), s = t % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  var IC = {
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>',
    sheet: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    nfc: '<svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8a6 6 0 0 0 0 8M20 8a6 6 0 0 1 0 8"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    panel: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6"/><path d="M20 20l-5.5-5.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1zM19 9v6"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.2-5 6.5-5s5.7 1.5 6.5 5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c2 .6 3.2 2 3.5 5"/></svg>',
    waicon: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.7 14.2c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-1.7-.6-3.3-1.7-4.6-3.5-.8-1.2-1.2-2.1-1.2-3 0-.9.5-1.4.7-1.6.2-.2.4-.3.6-.3h.4c.2 0 .4 0 .5.4l.8 1.8c.1.2.1.4 0 .6l-.4.6c-.1.2-.2.3 0 .6.5.9 1.2 1.6 2.1 2.1.3.2.5.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.8.9c.2.1.3.2.3.4 0 .2 0 .8-.2 1.5z"/></svg>'
  };

  /* ---------- peças do palco (cada peça tem data-s = segundo em que aparece) ---------- */
  function tag() { return '<div class="vdemo">Demonstração · dados fictícios</div>'; }
  function bub(cls, s, txt, rate, e) {
    return '<div class="vb ' + cls + '" data-s="' + s + '"' + (e ? ' data-e="' + e + '"' : '') + '><span data-type="' + esc(txt) + '" data-rate="' + (rate || 32) + '"></span></div>';
  }
  function typing(s, e) { return '<div class="vt" data-s="' + s + '" data-e="' + e + '" style="--d:flex"><i></i><i></i><i></i></div>'; }
  function wait(s, e, txt) { return '<div class="vwait" data-s="' + s + '" data-e="' + e + '" style="--d:flex">' + IC.clock + '<span>' + esc(txt) + '</span></div>'; }
  function step(s, txt) { return '<div class="vstep ok" data-s="' + s + '" style="--d:flex"><i>✓</i><span>' + esc(txt) + '</span></div>'; }
  function chip(cls, s, txt, e) { return '<span class="vchip ' + cls + '" data-s="' + s + '"' + (e ? ' data-e="' + e + '"' : '') + ' style="--d:inline-flex">' + esc(txt) + '</span>'; }
  function endcard(s, seal, title, sub, extra) {
    return '<div class="vcta-s" data-s="' + s + '" style="--d:flex"><div class="vseal">' + seal + '</div><b>' + esc(title) + '</b>' + (extra || '') + '<span>' + esc(sub) + '</span></div>';
  }
  function phone(name, sub, inner) {
    return '<div class="vphone"><div class="vph-top"><i>' + esc(name.slice(0, 2).toUpperCase()) + '</i><div><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></div></div><div class="vchat">' + inner + '</div></div>';
  }
  function fileb(s, valor, nome, scanS, scanE) {
    return '<div class="vb me vfile" data-s="' + s + '"><div class="vrec"><b>PIX ENVIADO</b><em>' + valor + '</em><span>' + nome + '</span><i class="vscan" data-s="' + scanS + '" data-e="' + scanE + '" data-prog="' + (scanE - scanS) + '"></i></div></div>';
  }
  function stars(lit) {
    var h = '<div class="vstars">';
    for (var i = 0; i < 5; i++) h += '<i' + (lit ? ' class="vis"' : '') + '></i>';
    return h + '</div>';
  }

  /* ---------- os 6 vídeos ---------- */
  var V = [
    {
      id: 'whatsapp', n: '01', short: 'Atendimento no WhatsApp', sub: 'responde sozinho', ic: 'chat', dur: 24, plan: 'Todos os planos', sim: 0,
      file: 'videos/produto-01-atendimento-whatsapp.mp4',
      cover: 'Veja em 20s: como o WhatsApp responde sozinho e passa o que importa para você',
      cta: 'Quero atendimento automático no WhatsApp',
      msg: 'Olá! Vi o vídeo do atendimento automático no WhatsApp da VML Sinapse Digital e quero atendimento automático no meu negócio.',
      caps: [[0, 4, 'Demorou para responder? O cliente pode fechar com o concorrente.'], [4, 14, 'A IA responde na hora com os dados do seu negócio.'], [14, 20, 'Pedido especial? Vai direto para você com contexto.'], [20, 24, 'Pronto em até 5 dias úteis.']],
      steps: [
        { t: [0, 4], h: 'O cliente pergunta', p: 'Chega uma mensagem no WhatsApp da empresa perguntando sobre entrega e horário. Sem resposta, o cliente pode procurar outro lugar.' },
        { t: [4, 14], h: 'A IA responde na hora', p: 'A IA usa as informações que você cadastrou (prazo, horário, preço) e responde, inclusive registrando o pedido.' },
        { t: [14, 20], h: 'Condição especial vai para você', p: 'Quando o cliente pede algo fora do combinado, a IA avisa o dono e entrega um resumo da conversa.' },
        { t: [20, 24], h: 'Pronto para usar', p: 'A instalação leva até 5 dias úteis, contados do envio das informações e da liberação da Meta.' }
      ],
      stage: function () {
        return tag() + '<div class="vgrid">' + phone('Loja Exemplo', '● WhatsApp oficial',
          bub('me', 0.6, 'Oi! Vocês entregam hoje? Qual o horário?', 30) +
          wait(2.2, 4.2, 'Cliente esperando resposta…') +
          typing(4.3, 5.3) +
          bub('bot', 5.3, 'Entregamos sim, de segunda a sábado, das 9h às 18h. A Camiseta Básica sai por R$ 59,90. Posso registrar o pedido?', 46) +
          bub('me', 9.6, 'Pode sim!', 20) + typing(10.2, 11) + bub('bot', 11, 'Pedido registrado! ✓', 30) +
          bub('me', 14.4, 'Consegue um desconto para 10 peças?', 30) + typing(15.4, 16.2) +
          bub('bot', 16.2, 'Essa condição eu combino com o responsável e já te retorno.', 40)
        ) + '<div class="vside"><div class="vcard" data-s="5.3"><h5>O que a IA fez</h5>' +
          step(5.4, 'Respondeu na hora, com os dados da loja') + step(11.2, 'Registrou o pedido') + step(17, 'Passou para uma pessoa') +
          '</div><div class="valert" data-s="17" data-e="20"><b>Repassado ao dono</b><span>Resumo: pedido especial · 10 peças · pediu desconto</span></div></div></div>' +
          endcard(20, 'VML', 'Pronto em até 5 dias úteis', 'Contados do envio das informações e da liberação da Meta.');
      }
    },
    {
      id: 'recebimentos', n: '02', short: 'Painel de recebimentos', sub: 'comprovante → planilha', ic: 'panel', dur: 22, plan: 'Projeto de automação', sim: 2,
      file: 'videos/produto-02-painel-recebimentos.mp4',
      cover: 'Do comprovante no WhatsApp direto para a planilha, sem digitar nada',
      cta: 'Quero automatizar meus recebimentos',
      msg: 'Olá! Vi o vídeo do painel de recebimentos da VML Sinapse Digital e quero automatizar meus recebimentos.',
      caps: [[0, 4, 'Chega de conferir comprovante por comprovante na mão.'], [4, 15, 'Leitura automática → organizado na planilha e no painel.'], [15, 22, 'Visão clara do que entrou e do que está pendente.']],
      steps: [
        { t: [0, 4], h: 'O comprovante chega', p: 'O cliente envia o comprovante de Pix pela conversa do WhatsApp.' },
        { t: [4, 15], h: 'Leitura automática', p: 'O comprovante é lido, o valor é identificado, uma linha é preenchida na planilha e os cartões do painel são atualizados.' },
        { t: [15, 22], h: 'Resumo claro', p: 'Você vê o que já foi recebido e o que ainda precisa ser conferido, sem digitar nada.' }
      ],
      stage: function () {
        return tag() + '<div class="vgrid">' + phone('Cliente', '● WhatsApp',
          fileb(0.5, 'R$ 59,90', 'comprovante-pix.jpg', 4.2, 7.2) +
          bub('bot', 7.6, 'Recebi o comprovante de R$ 59,90 e já registrei na planilha.', 44) +
          fileb(9.4, 'R$ 120,00', 'comprovante-2.jpg', 10.2, 12.6) +
          bub('bot', 12.8, 'Segundo comprovante recebido. Marquei para conferir.', 44)
        ) + '<div class="vside"><div class="vcard" data-s="7"><h5>Planilha de recebimentos (exemplo)</h5><table class="vtab"><thead><tr><th>Tipo</th><th>Valor</th><th>Situação</th></tr></thead><tbody>' +
          '<tr data-s="7.4" style="--d:table-row"><td>Pix</td><td>R$ 59,90</td><td><span class="vchip ok">recebido</span></td></tr>' +
          '<tr data-s="13" style="--d:table-row"><td>Pix</td><td>R$ 120,00</td><td><span class="vchip warn">conferir</span></td></tr>' +
          '</tbody></table></div>' +
          '<div class="vcard vstats vgridc" data-s="7.4" style="--d:grid"><div class="vstat"><span>Recebido</span><b><i data-s="7.4" data-num="0,59.9,0.9,2,R$ " style="font-style:normal">R$ 0,00</i></b></div><div class="vstat"><span>Pendentes</span><b><i data-s="13" data-num="0,1,0.5,0," style="font-style:normal">0</i></b></div></div></div></div>' +
          endcard(15, '✓', 'Recebido: R$ 59,90 · Pendente: 1 comprovante', 'Visão clara do que entrou e do que está pendente. Valores de exemplo.');
      }
    },
    {
      id: 'catalogo', n: '03', short: 'Catálogo → planilha', sub: 'pedido pronto', ic: 'store', dur: 22, plan: 'Intermediário e Avançado', sim: 1,
      file: 'videos/produto-03-catalogo-planilha.mp4',
      cover: 'O cliente escolhe no catálogo e o pedido cai pronto na planilha',
      cta: 'Quero catálogo integrado à planilha',
      msg: 'Olá! Vi o vídeo do catálogo integrado à planilha da VML Sinapse Digital e quero o catálogo no meu negócio.',
      caps: [[0, 7, 'Chega de anotar pedido picado em conversa longa.'], [7, 16, 'Pedido lançado na planilha sem digitar nada.'], [16, 22, 'Catálogo, planilha e atendimento conversando sozinhos.']],
      steps: [
        { t: [0, 7], h: 'O cliente escolhe no catálogo', p: 'No catálogo digital, o cliente vê cada item com descrição e preço, toca no + para adicionar, confere o carrinho e envia o pedido.' },
        { t: [7, 16], h: 'O pedido cai na planilha', p: 'Ao enviar, o pedido é lançado na planilha sem digitação: número, hora, cliente, itens e total calculado. Os indicadores do topo se atualizam e o status começa em Novo.' },
        { t: [16, 22], h: 'O cliente recebe o aviso no WhatsApp', p: 'Uma mensagem automática confirma que o pedido foi recebido. Catálogo, planilha e atendimento conversam entre si. Está nos planos Intermediário e Avançado.' }
      ],
      stage: function () {
        function prod(ic, nm, desc, price, sTap, sOk) {
          return '<div class="vpr"><span class="vpr-i">' + IC[ic] + '</span><div class="vpr-t"><b>' + nm + '</b><small>' + desc + '</small></div><div class="vpr-p"><strong>' + price + '</strong>' +
            '<span class="vpr-add">+<i class="vpr-ok" data-s="' + sOk + '" style="--d:grid">✓</i><span class="vtp" data-s="' + sTap + '" data-e="' + (sTap + 1) + '" style="--d:block"></span></span></div></div>';
        }
        function row(s, ped, cli, itens, tot, st, cls) {
          return '<tr class="' + (cls || '') + '" data-s="' + s + '" style="--d:table-row"><td><b>' + ped + '</b></td><td>' + cli + '</td><td class="vit">' + itens + '</td><td class="vtt">' + tot + '</td><td>' + st + '</td></tr>';
        }
        var ok = function (t, s) { return '<span class="vbdg ok">' + t + '</span>'; };
        return tag() + '<div class="vcw">' +
          /* cena 1: vitrine */
          '<div class="vshop" data-s="0" style="--d:flex"><div class="vshop-h"><span class="vshop-d"></span><b>Catálogo Digital · Loja Exemplo</b></div>' +
          '<div class="vshop-l">' +
          prod('chat', 'Plano Intermediário IA', 'Atendimento com IA e pedidos na planilha', 'R$ 439', 1, 1.8) +
          prod('nfc', 'Kit Tag NFC Balcão', 'Avaliação no Google com 1 toque', 'R$ 150', 2.8, 3.5) + '</div>' +
          '<div class="vcart" data-s="2" style="--d:flex"><div class="vcart-t"><span data-s="2" data-e="3.8" style="--d:inline"><b>Carrinho</b> · 1 item · R$ 439,00</span><span data-s="3.8" style="--d:inline"><b>Carrinho</b> · 2 itens · Total: R$ 589,00</span>' +
          '<small data-s="4.4" style="--d:block">Cliente: Carlos M.</small></div>' +
          '<div class="vcart-b"><span class="vbtn" data-s="4.4" data-e="6.4" style="--d:inline-block">Enviar Pedido</span><span class="vbtn sent" data-s="6.4" style="--d:inline-block">✓ Pedido enviado</span><span class="vtp" data-s="5.3" data-e="6.4" style="--d:block"></span></div></div></div>' +
          /* pulso entre as duas telas */
          '<div class="vbeam" data-s="6.5" data-e="8.6" data-prog="1.6" style="--d:block"><i></i></div>' +
          /* cena 2: planilha */
          '<div class="vsheet" data-s="7" style="--d:flex"><div class="vsheet-h"><span class="vsheet-tab">Pedidos</span><span class="vsheet-d">Loja Exemplo</span><span class="vauto" data-s="7.4" style="--d:inline-flex">Automação VML · Lançado sem digitação</span></div>' +
          '<div class="vkp"><div><small>Pedidos hoje</small><b><span data-s="7" data-e="8.7" style="--d:inline">11</span><span data-s="8.7" data-num="11,12,.7,0," style="--d:inline"></span></b></div>' +
          '<div><small>Total do dia</small><b><span data-s="7" data-e="8.7" style="--d:inline">R$ 4.231,00</span><span data-s="8.7" data-num="4231,4820,1,2,R$ " style="--d:inline"></span></b></div></div>' +
          '<table class="vsh"><thead><tr><th>Pedido / Hora</th><th>Cliente</th><th class="vit">Itens</th><th>Total <i>ƒx</i></th><th>Status</th></tr></thead><tbody>' +
          row(7.2, '#101 · 09:12', 'Marina S.', '1x Plano Básico IA', 'R$ 285,00', ok('Concluído'), 'vold') +
          row(7.4, '#102 · 11:48', 'Rafael P.', '1x Plano Intermediário IA', 'R$ 439,00', ok('Concluído'), 'vold') +
          row(7.6, '#103 · 13:05', 'Ana L.', '2x Kit Tag NFC Balcão', 'R$ 300,00', '<span class="vbdg at">Em atendimento</span>', 'vold vkeep') +
          row(8.7, '#104 · 14:32', 'Carlos M.', '1x Plano Interm. IA + 1x Kit Tag NFC', 'R$ 589,00', '<span class="vbdg nw" data-s="8.7" data-e="13" style="--d:inline-block">Novo</span><span class="vbdg at" data-s="13" style="--d:inline-block">Em atendimento</span>', 'vnew') +
          '</tbody></table></div>' +
          /* cena 3: aviso no WhatsApp */
          '<div class="vwab" data-s="16.2" style="--d:flex"><span class="vwab-i">' + IC.waicon + '</span><div><small>WhatsApp automático</small><b>Pedido #104 recebido! Já estamos cuidando dele.</b></div></div>' +
          '</div>' +
          endcard(19.5, '✓', 'Mais agilidade para vender', 'Catálogo, planilha e atendimento conversando sozinhos. Disponível nos planos Intermediário e Avançado.');
      }
    },
    {
      id: 'site-ads', n: '04', short: 'Site, Google Ads e redes', sub: 'caso real Moema Rack', ic: 'globe', dur: 23, plan: 'Serviço à parte', sim: -1,
      file: 'videos/produto-04-site-ads-redes.mp4',
      cover: 'Como colocamos sua empresa na frente de quem já está procurando',
      cta: 'Quero estruturar meu site e anúncios',
      msg: 'Olá! Vi o vídeo sobre site, Google Ads e redes sociais da VML Sinapse Digital (caso Moema Rack) e quero estruturar meu site e anúncios.',
      caps: [[0, 5, 'Seu cliente busca no Google todos os dias. Ele encontra você?'], [5, 16, 'Pesquisa de concorrentes + campanha + site + redes conectados.'], [16, 23, 'Verba de anúncio paga direto ao Google. Caso real: Moema Rack.']],
      steps: [
        { t: [0, 5], h: 'O cliente busca no Google', p: 'Quem procura o seu produto ou serviço começa por uma busca. Aparecer ali faz diferença.' },
        { t: [5, 16], h: 'Tudo conectado', p: 'Pesquisamos os concorrentes do segmento e montamos a campanha no Google Ads, o site e as redes sociais, ligados ao seu WhatsApp.' },
        { t: [16, 23], h: 'Caso real e transparência', p: 'Moema Rack é um caso real. A verba de anúncio é paga por você direto ao Google; a VML não recebe nem repassa esse valor.' }
      ],
      stage: function () {
        function node(s, ic, nm) { return '<div class="vnode" data-s="' + s + '" style="--d:flex">' + IC[ic] + '<span>' + nm + '</span></div>'; }
        function arr(s) { return '<div class="varr" data-s="' + s + '" style="--d:flex"><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>'; }
        return tag() +
          '<div class="vscene" data-s="0" data-e="5.2" style="--d:flex"><div class="vsearch"><div class="vq" data-s="0.2" style="--d:block">Busca de um cliente no Google</div><div class="vsbar">' + IC.search + '<span data-s="0.4" data-type="bagageiro para carro instalação são paulo" data-rate="24" style="--d:inline"></span></div>' +
          '<div class="vres" data-s="3.4" style="--d:block"><small>concorrente-a.com.br</small><b>Bagageiro para carro em SP, instalação no mesmo dia</b></div>' +
          '<div class="vres" data-s="4" style="--d:block"><small>concorrente-b.com.br</small><b>Bagageiros originais, loja física e online</b></div></div></div>' +
          '<div class="vscene" data-s="5" data-e="16" style="--d:flex"><div class="vflow">' +
          node(5.4, 'users', 'Concorrentes pesquisados') + arr(6.6) + node(7.2, 'megaphone', 'Campanha no Google Ads') + arr(8.6) + node(9.2, 'globe', 'Site') + arr(10.6) + node(11.2, 'chat', 'Redes sociais') + arr(12.6) + node(13.2, 'waicon', 'Seu WhatsApp') +
          '</div></div>' +
          '<div class="vscene" data-s="16" style="--d:flex"><div class="vmoema"><span class="vchip pk">CASO REAL</span><h4>Moema Rack</h4><p>Site em WordPress com hospedagem, campanha no Google Ads e presença no Instagram, TikTok e Facebook.</p><div class="vwarn">A verba de anúncio é paga por você direto ao Google. A VML não recebe nem repassa esse valor.</div></div></div>';
      }
    },
    {
      id: 'nfc', n: '05', short: 'Tag NFC no Google', sub: 'avaliação com 1 toque', ic: 'nfc', dur: 22, plan: 'Plano Avançado', sim: -1,
      file: 'videos/produto-05-tag-nfc-google.mp4',
      cover: '1 toque na Tag NFC leva o cliente direto para avaliar sua empresa no Google',
      cta: 'Quero Tag NFC para meu negócio',
      msg: 'Olá! Vi o vídeo da Tag NFC para avaliação no Google da VML Sinapse Digital e quero a Tag NFC para o meu negócio.',
      caps: [[0, 3.4, 'Pedir avaliação depois que o cliente sai quase nunca funciona.'], [3.4, 15, 'Encostou o celular, abriu direto no Google. Sem app.'], [15, 22, 'Simples para o cliente, forte para a reputação da sua empresa.']],
      steps: [
        { t: [0, 4], h: 'O cliente encosta o celular', p: 'A tag NFC fica no balcão. É só aproximar o celular dela.' },
        { t: [4, 15], h: 'Abre a avaliação do Google', p: 'A tela de avaliação abre direto, sem aplicativo e sem digitar nada. O cliente escolhe as estrelas e publica.' },
        { t: [15, 22], h: 'Avaliação publicada', p: 'O cliente avalia na hora, no momento em que está satisfeito. Exige o Perfil da Empresa no Google ativo e faz parte do plano Avançado.' }
      ],
      stage: function () {
        var st = '', i;
        for (i = 0; i < 5; i++) st += '<i data-s="' + (9.2 + i * 0.32).toFixed(2) + '" style="--d:block"></i>';
        var arcs = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M16 17a10 10 0 0 1 0 14"/><path d="M23 12a17 17 0 0 1 0 24"/><path d="M30 7a24 24 0 0 1 0 34"/><circle cx="9" cy="24" r="2.4" fill="currentColor" stroke="none"/></svg>';
        var rings = '';
        for (i = 0; i < 3; i++) rings += '<span class="vring" data-s="3.4" data-e="6.3" style="animation-delay:' + (i * 0.5) + 's"></span>';
        return tag() + '<div class="vnfc">' +
          /* plaquinha de balcão */
          '<div class="vplq" data-s="0" style="--d:flex"><div class="vplq-sym">' + arcs + '</div><b>Encoste o celular aqui</b><em>· Avalie no Google</em><i class="vplq-v" data-s="5.4" data-prog="1.4"></i></div>' +
          rings +
          '<span class="vseal2" data-s="3.6" data-e="7" style="--d:inline-flex">✓ Tag NFC lida</span>' +
          /* celular: B = vai ao centro com zoom, A = desliza até a plaquinha */
          '<div class="vmv vcen" data-s="0" data-p0="5.4" data-prog="1.4"><div class="vmv vsl" data-s="0" data-prog="3.4"><div class="vph2"><i class="vis-isl"></i><div class="vph2-s">' +
          '<div class="vlock" data-s="0" data-e="5" style="--d:flex"><span class="vlk-t">9:41</span><span class="vlk-d">sexta-feira</span>' +
          '<div class="vbnr" data-s="3.9" style="--d:block"><small>Tag NFC</small><b>Avaliar Loja Bom Retiro no Google</b></div></div>' +
          '<div class="vgp" data-s="5" style="--d:flex"><div class="vgp-h">Avaliar no Google</div>' +
          '<div class="vgp-st"><span class="vgp-av"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg></span><div><b>Loja Bom Retiro</b><small>Moda · São Paulo</small></div></div>' +
          '<div class="vgp-q">Como foi sua experiência?</div>' +
          '<div class="vstars vgp-stars">' + st + '<span class="vtap" data-s="8.4" data-e="10.9" style="--d:block"></span></div>' +
          '<div class="vgp-cm"><span data-s="11.2" style="--d:inline" data-type="Atendimento ótimo e roupas lindas! Recomendo." data-rate="16"></span></div>' +
          '<div class="vgp-bt"><span class="vbtn2" data-s="5.4" data-e="15" style="--d:block">Publicar</span><span class="vtap" data-s="14.1" data-e="15" style="--d:block;left:50%;top:50%"></span>' +
          '<span class="vok2" data-s="15" style="--d:block">✓ Avaliação publicada<br>★ 5,0 no Google</span></div>' +
          '</div></div></div></div></div>' +
          '<div class="vnfc-chips">' + chip('', 7.2, 'Sem aplicativo') + chip('', 8.4, 'Sem digitar nada') + chip('', 9.6, 'Abre direto no Google') + '</div>' +
          '</div>' +
          endcard(18, '★', 'Avaliação publicada', 'Simples para o cliente, forte para a reputação da sua empresa.', stars(true));
      }
    },
    {
      id: 'audio', n: '06', short: 'Áudio com IA', sub: 'recurso do plano Avançado', ic: 'mic', dur: 22, plan: 'Plano Avançado', sim: -1,
      file: 'videos/produto-06-audio-com-ia.mp4',
      cover: 'Cliente mandou áudio? A IA entende e responde na hora',
      cta: 'Conhecer o plano Avançado',
      msg: 'Olá! Vi o vídeo da compreensão de áudio com IA e quero conhecer o plano Avançado da VML Sinapse Digital.',
      caps: [[0, 5, 'Áudio longo no meio da correria trava o atendimento.'], [5, 16, 'A IA interpreta o áudio e responde com precisão.'], [16, 22, 'Disponível no plano Avançado da VML Sinapse Digital.']],
      steps: [
        { t: [0, 5], h: 'O cliente manda um áudio', p: 'Muita gente prefere falar a escrever. O áudio chega na conversa do WhatsApp da empresa.' },
        { t: [5, 16], h: 'A IA entende e responde', p: 'A IA interpreta o que foi dito e responde em texto claro, com preço e disponibilidade conforme o que você cadastrou.' },
        { t: [16, 22], h: 'Recurso do Avançado', p: 'A compreensão de áudio faz parte do plano Avançado, junto com a tag NFC, a reunião mensal e o suporte prioritário.' }
      ],
      stage: function () {
        var bars = '';
        for (var i = 0; i < 18; i++) bars += '<i style="animation-duration:' + (0.7 + (i % 5) * 0.12).toFixed(2) + 's"></i>';
        var eqb = '';
        for (var j = 0; j < 30; j++) eqb += '<i style="animation-duration:' + (0.55 + (j % 7) * 0.11).toFixed(2) + 's;animation-delay:-' + ((j * 0.137) % 1).toFixed(2) + 's"></i>';
        return tag() + '<div class="vgrid">' + phone('Loja Exemplo', '● WhatsApp oficial',
          '<div class="vb me vaudio" data-s="0.6" style="--d:flex;align-items:center;gap:.8em;padding:.7em .9em"><span class="pl"></span><div class="vwv">' + bars + '</div><small style="font-size:.8em;color:#C9D7FF">0:07</small></div>' +
          typing(10.4, 11.4) + bub('bot', 11.4, 'Temos sim! Camiseta Básica Preta, tam. M, por R$ 59,90. Posso reservar para você?', 44)
        ) + '<div class="vside">' + '<div class="vcard veqc" data-s="0.8" data-e="11.4"><h5><span data-s="0.8" data-e="5.2" style="--d:inline">● Áudio recebido</span><span data-s="5.2" data-e="11.4" style="--d:inline">● IA processando o áudio…</span></h5><div class="veq" aria-hidden="true">' + eqb + '</div></div>' + '<div class="vtr" data-s="5.4" style="--d:block"><small>IA transcrevendo o áudio</small><span data-s="5.6" data-type="Oi, vocês têm a camiseta preta no tamanho M? Quanto fica?" data-rate="30" style="--d:inline"></span></div>' +
          '<div style="display:flex;gap:.6em;flex-wrap:wrap">' + chip('pk', 5.4, 'áudio → texto') + chip('ok', 11.4, 'resposta enviada') + '</div></div></div>' +
          endcard(16, 'AV', 'Disponível no plano Avançado', 'Compreensão de áudio com IA, tag NFC, reunião mensal e suporte prioritário.');
      }
    }
  ];

  /* ---------- motor da linha do tempo ---------- */
  function Engine(stage) {
    this.stage = stage;
    this.items = [].map.call(stage.querySelectorAll('[data-s]'), function (el) {
      return { el: el, s: +el.getAttribute('data-s'), e: el.hasAttribute('data-e') ? +el.getAttribute('data-e') : 1e9, v: null };
    });
    this.types = [].map.call(stage.querySelectorAll('[data-type]'), function (el) {
      var h = el.closest('[data-s]'); return { el: el, s: +h.getAttribute('data-s'), txt: el.getAttribute('data-type'), rate: +el.getAttribute('data-rate') || 30, n: -1 };
    });
    this.nums = [].map.call(stage.querySelectorAll('[data-num]'), function (el) {
      var p = el.getAttribute('data-num').split(','); var h = el.closest('[data-s]');
      return { el: el, s: +h.getAttribute('data-s'), from: +p[0], to: +p[1], dur: +p[2] || 1, dec: +p[3] || 0, pre: p[4] || '' };
    });
    this.progs = [].map.call(stage.querySelectorAll('[data-prog]'), function (el) {
      /* data-p0 = segundo em que o progresso começa (se faltar, usa data-s) */
      return { el: el, s: +(el.hasAttribute('data-p0') ? el.getAttribute('data-p0') : el.getAttribute('data-s')), dur: +el.getAttribute('data-prog') || 1 };
    });
  }
  Engine.prototype.apply = function (t) {
    var i, o;
    for (i = 0; i < this.items.length; i++) {
      o = this.items[i]; var vis = t >= o.s && t < o.e;
      if (vis !== o.v) { o.v = vis; o.el.classList.toggle('vis', vis); }
    }
    for (i = 0; i < this.types.length; i++) {
      o = this.types[i]; var n = t < o.s ? 0 : Math.min(o.txt.length, Math.floor((t - o.s) * o.rate));
      if (n !== o.n) { o.n = n; o.el.textContent = o.txt.slice(0, n); }
    }
    for (i = 0; i < this.nums.length; i++) {
      o = this.nums[i]; var val = o.from + (o.to - o.from) * clamp((t - o.s) / o.dur);
      o.el.textContent = o.pre + val.toLocaleString('pt-BR', { minimumFractionDigits: o.dec, maximumFractionDigits: o.dec });
    }
    for (i = 0; i < this.progs.length; i++) {
      o = this.progs[i]; o.el.style.setProperty('--p', clamp((t - o.s) / o.dur).toFixed(3));
    }
  };

  /* ---------- player ---------- */
  var P = {
    v: null, eng: null, t: 0, playing: false, last: 0, raf: 0, started: false, mp4: null, vid: null, mp4Cache: {}, cap: true
  };
  var el = {};

  function build() {
    var h = '';
    h += '<div class="head rv" style="margin-bottom:26px"></div>';
    root.innerHTML =
      '<div class="vsel" role="tablist" aria-label="Escolha um serviço"></div>' +
      '<div class="vmain"><div class="vleft">' +
      '<div class="vtabs" role="tablist" aria-label="Formato"><button type="button" role="tab" id="vtabV" aria-selected="true" data-tab="video">Ver em vídeo (20s)</button><button type="button" role="tab" id="vtabS" aria-selected="false" data-tab="steps">Passo a passo</button></div>' +
      '<div id="vpanelV" role="tabpanel" aria-labelledby="vtabV">' +
      '<div class="vplayer" id="vplayer" aria-label="Player do vídeo explicativo">' +
      '<div class="vscreen" id="vscreen"><div class="vstage" id="vstage"></div><div class="vcap" aria-live="off"><p id="vcap"></p></div>' +
      '<button type="button" class="vcover" id="vcover" aria-label="Assistir ao vídeo"><span class="vc-k" id="vck"></span><span class="vc-t" id="vct"></span><span class="vc-p" aria-hidden="true"></span><span class="vc-d" id="vcd"></span></button>' +
      '<div class="vend" id="vend"><b>Quer isso no seu negócio?</b><div class="vrow"><a id="vendcta" href="#" target="_blank" rel="noopener"></a><button type="button" id="vendre">Assistir de novo</button><button type="button" id="vendnext">Próximo serviço</button></div></div>' +
      '</div>' +
      '<div class="vctl"><button type="button" class="vp-btn" id="vpp" aria-label="Assistir"></button>' +
      '<input class="vp-range" id="vrange" type="range" min="0" max="240" step="1" value="0" aria-label="Posição do vídeo">' +
      '<span class="vp-time" id="vtime" aria-live="off">00:00 / 00:22</span>' +
      '<button type="button" class="vp-btn st cc" id="vcc" aria-pressed="true" aria-label="Legendas">' + '<span style="font:800 12px var(--bold);letter-spacing:.04em">CC</span>' + '</button>' +
      '<button type="button" class="vp-btn st" id="vre" aria-label="Reiniciar"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg></button></div></div></div>' +
      '<ol class="vsteps" id="vpanelS" role="tabpanel" aria-labelledby="vtabS" hidden></ol>' +
      '<a class="vcta" id="vcta" href="#" target="_blank" rel="noopener"></a></div>' +
      '<aside class="vright v20-card" id="vright"></aside></div>';
    ['vplayer', 'vscreen', 'vstage', 'vcap', 'vcover', 'vck', 'vct', 'vcd', 'vend', 'vendcta', 'vendre', 'vendnext', 'vpp', 'vrange', 'vtime', 'vcc', 'vre', 'vpanelV', 'vpanelS', 'vcta', 'vright', 'vtabV', 'vtabS'].forEach(function (k) { el[k] = document.getElementById(k); });
    el.sel = root.querySelector('.vsel');
    el.sel.innerHTML = V.map(function (v, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="false"><span class="vic">' + IC[v.ic] + '</span><span><span class="vn">PRODUTO ' + v.n + '</span>' + esc(v.short) + '<small>' + esc(v.sub) + '</small></span></button>';
    }).join('');
  }

  var PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  function layout() {
    var w = el.vscreen.clientWidth || 600;
    var narrow = w < 560;
    el.vplayer.classList.toggle('narrow', narrow);
    el.vstage.style.fontSize = (narrow ? w / 36 : w / 62).toFixed(2) + 'px';
  }

  function setTime(t) {
    var d = P.v.dur;
    el.vtime.textContent = mmss(t) + ' / ' + mmss(d);
    el.vrange.value = Math.round(t * 10);
    el.vrange.style.setProperty('--v', (t / d * 100).toFixed(1) + '%');
    el.vrange.setAttribute('aria-valuetext', mmss(t) + ' de ' + mmss(d));
  }
  function setCaption(t) {
    var c = '', cs = P.v.caps;
    for (var i = 0; i < cs.length; i++) if (t >= cs[i][0] && t < cs[i][1]) { c = cs[i][2]; break; }
    if (el.vcap.textContent !== c) el.vcap.textContent = c;
  }
  function render() {
    var t = P.mp4 && P.vid ? P.vid.currentTime : P.t;
    if (!P.mp4) P.eng.apply(t);
    setTime(t); setCaption(t);
  }
  function setPlayIcon() {
    el.vpp.innerHTML = P.playing ? PAUSE : PLAY;
    el.vpp.setAttribute('aria-label', P.playing ? 'Pausar' : 'Assistir');
    el.vstage.classList.toggle('vplaying', P.playing);
  }
  function tick(ts) {
    if (!P.playing) return;
    if (P.mp4) { render(); P.raf = requestAnimationFrame(tick); return; }
    var dt = Math.min(0.1, (ts - P.last) / 1000); P.last = ts;
    P.t = Math.min(P.v.dur, P.t + dt);
    render();
    if (P.t >= P.v.dur) { finish(); return; }
    P.raf = requestAnimationFrame(tick);
  }
  function finish() {
    P.playing = false; setPlayIcon(); cancelAnimationFrame(P.raf);
    el.vend.classList.add('show');
  }
  function hideEnd() { el.vend.classList.remove('show'); }
  function play() {
    if (P.playing) return;
    el.vcover.classList.add('hide'); P.started = true; hideEnd();
    var dur = P.v.dur;
    if (P.mp4) {
      if (P.vid.ended || P.vid.currentTime >= dur - 0.05) P.vid.currentTime = 0;
      var pr = P.vid.play(); if (pr && pr.catch) pr.catch(function () { });
      P.playing = true; setPlayIcon(); cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(tick); return;
    }
    if (P.t >= dur - 0.05) P.t = 0;
    P.playing = true; setPlayIcon(); P.last = performance.now(); cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(tick);
  }
  function pause() {
    if (!P.playing) return;
    P.playing = false; setPlayIcon(); cancelAnimationFrame(P.raf);
    if (P.mp4) P.vid.pause();
  }
  function seek(t) {
    t = Math.max(0, Math.min(P.v.dur, t));
    hideEnd();
    if (P.mp4) { P.vid.currentTime = t; } else { P.t = t; }
    if (t > 0) { el.vcover.classList.add('hide'); P.started = true; }
    render();
  }
  function restart() { seek(0); play(); }

  /* Lê videos/manifest.json uma vez: lista dos .mp4 que existem. Sem .mp4, o site usa a animação em código. */
  var manifest = null;
  function getManifest(cb) {
    if (manifest) return cb(manifest);
    if (location.protocol === 'file:') { manifest = []; return cb(manifest); }
    var done = false;
    function fin(list) { if (done) return; done = true; manifest = list; cb(list); }
    try {
      fetch('videos/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { files: [] }; })
        .then(function (j) { fin(Array.isArray(j.files) ? j.files : []); }).catch(function () { fin([]); });
    } catch (e) { fin([]); }
    setTimeout(function () { fin([]); }, 2500);
  }
  function loadMp4(v, cb) {
    getManifest(function (list) {
      var name = v.file.split('/').pop();
      cb(list.indexOf(name) >= 0);
    });
  }

  function renderSide(v, i) {
    var sum = v.steps.map(function (s, k) { return '<li><b>' + (k + 1) + '</b><span>' + esc(s.h) + '</span></li>'; }).join('');
    el.vright.innerHTML =
      '<div class="vk"><span class="vtag">Produto ' + v.n + '</span><span class="vtag pl">' + esc(v.plan) + '</span></div>' +
      '<h3>' + esc(v.short) + '</h3>' +
      '<ol class="vsum">' + sum + '</ol>' +
      '<div class="vbtns">' + (v.sim >= 0 ? '<button type="button" id="vsim">Testar no simulador de chat</button>' : '') +
      '<button type="button" id="vgosteps">Ver o passo a passo</button></div>' +
      '<p class="vnote">As demonstrações usam dados fictícios e respostas de exemplo. No negócio do cliente, tudo usa os dados dele, com acesso exclusivo dele. Não prometemos vendas nem resultados.</p>';
    var b = document.getElementById('vsim');
    if (b) b.addEventListener('click', function () {
      var s = document.getElementById('simulador');
      if (s) { s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); setTimeout(function () { var c = document.querySelector('[data-sc="' + v.sim + '"]'); if (c) c.click(); }, RM ? 50 : 650); }
    });
    document.getElementById('vgosteps').addEventListener('click', function () { tab('steps'); });
  }
  function renderSteps(v) {
    el.vpanelS.innerHTML = v.steps.map(function (s, k) {
      return '<li><span class="tm">' + mmss(s.t[0]) + '–' + mmss(s.t[1]) + '</span><div><h4>' + (k + 1) + '. ' + esc(s.h) + '</h4><p>' + esc(s.p) + '</p><button type="button" data-seek="' + s.t[0] + '">Ver este trecho em vídeo</button></div></li>';
    }).join('');
    [].forEach.call(el.vpanelS.querySelectorAll('[data-seek]'), function (b) {
      b.addEventListener('click', function () { tab('video'); seek(+b.getAttribute('data-seek')); play(); });
    });
  }
  function tab(name) {
    var vid = name === 'video';
    el.vtabV.setAttribute('aria-selected', vid); el.vtabS.setAttribute('aria-selected', !vid);
    el.vpanelV.hidden = !vid; el.vpanelS.hidden = vid;
    if (!vid) pause(); else layout();
  }

  function select(id, opts) {
    opts = opts || {};
    var i = typeof id === 'number' ? id : V.findIndex(function (v) { return v.id === id; });
    if (i < 0) i = 0;
    var v = V[i];
    pause(); cancelAnimationFrame(P.raf);
    [].forEach.call(document.querySelectorAll('video'), function (m) { try { m.pause(); } catch (e) { } });
    P.v = v; P.idx = i; P.t = 0; P.started = false; P.mp4 = false; P.vid = null;
    [].forEach.call(el.sel.children, function (b, k) { b.setAttribute('aria-selected', k === i); });
    el.vstage.innerHTML = v.stage();
    P.eng = new Engine(el.vstage);
    el.vscreen.querySelectorAll('video').forEach(function (n) { n.remove(); });
    el.vstage.style.display = '';
    layout();
    el.vck.textContent = 'Produto ' + v.n + ' · vídeo explicativo';
    el.vct.textContent = v.cover;
    el.vcd.textContent = 'Assistir · ' + mmss(v.dur);
    el.vcover.classList.remove('hide'); hideEnd();
    el.vcta.href = wa(v.msg); el.vcta.innerHTML = IC.waicon + '<span>' + esc(v.cta) + '</span>';
    el.vendcta.href = wa(v.msg); el.vendcta.textContent = v.cta;
    el.vrange.max = Math.round(v.dur * 10);
    renderSide(v, i); renderSteps(v);
    try { document.dispatchEvent(new CustomEvent('vml:video', { detail: { id: v.id, msg: v.msg } })); } catch (e) { }
    setPlayIcon(); render();
    tab('video');
    loadMp4(v, function (ok) {
      if (P.v !== v || !ok) return;
      var vd = document.createElement('video');
      vd.src = v.file; vd.preload = 'metadata'; vd.playsInline = true; vd.setAttribute('playsinline', '');
      vd.addEventListener('ended', function () { if (P.v === v) finish(); });
      el.vscreen.insertBefore(vd, el.vscreen.firstChild);
      el.vstage.style.display = 'none';
      P.mp4 = true; P.vid = vd; P.playing = false; render();
    });
    if (opts.autoplay && !RM) play();
  }

  function init() {
    build();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { layout(); }) : null;
    if (ro) ro.observe(el.vscreen); else window.addEventListener('resize', layout);
    el.sel.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) select(+b.getAttribute('data-i')); });
    el.vcover.addEventListener('click', play);
    el.vpp.addEventListener('click', function () { P.playing ? pause() : play(); });
    el.vre.addEventListener('click', restart);
    el.vendre.addEventListener('click', restart);
    el.vendnext.addEventListener('click', function () { select((P.idx + 1) % V.length, { autoplay: true }); });
    el.vcc.addEventListener('click', function () { P.cap = !P.cap; el.vcc.setAttribute('aria-pressed', P.cap); el.vplayer.classList.toggle('nocap', !P.cap); });
    el.vrange.addEventListener('input', function () { seek(+el.vrange.value / 10); });
    [el.vtabV, el.vtabS].forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); }); });
    /* pausa sozinho quando sai da tela (economiza bateria) */
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting && P.playing) pause(); }, { threshold: 0.05 }).observe(el.vplayer);
    document.addEventListener('visibilitychange', function () { if (document.hidden && P.playing) pause(); });
    select(0);
  }

  /* carregamento sob demanda: o player só é montado quando está perto da tela */
  var ready = false;
  function ensure() { if (!ready) { ready = true; init(); } }
  window.VMLVideos = {
    ids: V.map(function (v) { return v.id; }),
    select: function (id, opts) { ensure(); select(id, opts); var s = document.getElementById('videos'); if (s && !(opts && opts.noScroll)) s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); },
    data: V
  };
  if ('IntersectionObserver' in window) {
    var lazy = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { lazy.disconnect(); ensure(); } }, { rootMargin: '900px 0px' });
    lazy.observe(root);
  } else { ensure(); }
})();
