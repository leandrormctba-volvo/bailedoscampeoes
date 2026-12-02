/* =========================================================
   AJUSTES SÓ DA OPÇÃO 2 (opcao2.html) — carregado depois de js/data.js.
   A apresentação principal (index.html) não usa este arquivo.
   - Capa: Arte 8 (emblema dourado).
   - Slide de vídeo: compilado dos vídeos das modalidades, em tela cheia.
   - Antes dos premiados de cada modalidade: o vídeo daquela modalidade, em tela cheia.
     Clique ou seta → vai para os premiados.
   Vídeos: pasta video/ (feitos a partir de "Videos Esportes 2026/Novo estilo v2").
   ========================================================= */
(function () {
  const D = window.DECK;
  const V = n => 'video/' + n + '.mp4?v=' + (n === 'corrida' ? 5 : n === 'futevolei' ? 3 : 2); // ?v=2: força baixar a versão nova dos vídeos
  const P = n => 'video/poster/' + n + '.jpg'; // capa do vídeo (aparece enquanto carrega e no PDF)

  // premiados: box 3D com a modalidade no lugar da foto
  window.O2_SPORTBOX = true;

  // 1) capa = Arte 8
  const ci = D.findIndex(s => s.type === 'cover');
  // (montada ao vivo: fundo na tela toda, brilhos caindo e logo no rodapé)
  // capa = vinheta animada (toca ao abrir e fica parada no último quadro, que é a própria capa)
  if (ci >= 0) D[ci] = { type: 'vfile', src: V('vinheta'), poster: P('vinheta'), title: 'Melhores do Ano 2026', hold: true };

  // 2) vídeo do slide 4 = compilado das modalidades
  const vi = D.findIndex(s => s.type === 'video');
  if (vi >= 0) D[vi] = { type: 'vfile', src: V('compilado').replace('v=2','v=4'), poster: P('compilado'), title: 'O esporte movimentou a AV em 2026' };

  // 2b) "O ano em números": texto das modalidades
  const nb = D.find(s => s.type === 'numbers');
  if (nb) nb.items = nb.items.map(it => it.n === 15
    ? Object.assign({}, it, { label: 'modalidades esportivas disputadas', sub: 'com a participação de mais de 100 atletas' }) : it);

  // 2c) "Atividades" vira "Atividades em destaque" (só as realizadas);
  //     as novidades vão para o slide seguinte, "Novidades", que substitui "Melhorias"
  const ai = D.findIndex(s => s.type === 'list' && s.title === 'Atividades');
  const mi = D.findIndex(s => s.type === 'list' && s.title === 'Melhorias');
  if (ai >= 0) {
    const nov = D[ai].items.filter(it => /novidade/i.test(it[2] || ''));
    D[ai] = Object.assign({}, D[ai], { title: 'Atividades em destaque', items: D[ai].items.filter(it => !/novidade/i.test(it[2] || ''))
      // Cozinha Fácil: nome com dois pontos e, embaixo (sem negrito, letra menor), as edições realizadas
      .map(it => /cozinha f/i.test(it[1]) ? [it[0], 'Cozinha Fácil:', it[2], 'Sushi, Pizza, Cozinha Kids e Panetone'] : it) });
    const novSlide = { type: 'list', variant: 'dense', title: 'Novidades',
      items: nov.map(it => [it[0], it[1], (it[2] || '').replace(/novidade\s*·?\s*/i, '') || 'Novidade em 2026']) };
    if (mi >= 0) D[mi] = novSlide; else D.splice(ai + 1, 0, novSlide);
  }

  // 2d) "Próximos passos" vira "O que vem por aí"
  const pi = D.findIndex(s => s.type === 'list' && s.title === 'Próximos passos');
  if (pi >= 0) D[pi] = Object.assign({}, D[pi], { title: 'O que vem por aí', items: [
    ['?', 'Nova Academia'],
    ['?', 'Novo Escritório AV'],
    ['img/proximos/cosplay.jpg', 'Evento Cosplay'],
    ['img/proximos/reveillon.jpg', 'Réveillon AV', 'Novidade · pela primeira vez!'],
    ['img/proximos/excursoes.jpg', 'Excursões Internacionais', 'Machu Picchu e Bariloche']
  ], credit: 'Fotos ilustrativas (Wikimedia Commons): Christopher Brown, CC BY 2.0 · Leandro Neumann Ciuffo, CC BY 2.0 · Diego Delso, CC BY-SA 4.0 · Fernando, CC BY-SA 4.0' });

  // 2e) slide de ligação entre "Nosso time" e a premiação
  const ti = D.findIndex(s => s.type === 'photo');
  if (ti >= 0) D.splice(ti + 1, 0, { type: 'bridge', kicker: 'Agora chegou', title: 'O momento mais esperado', sub: 'A premiação dos atletas!' });

  // 3) vídeo de cada modalidade antes dos premiados
  //    chave = nome do esporte no data.js (campo sport)
  const VIDEOS = {
    'Corrida Associação Volvo': 'corrida',
    // Poker: sem vídeo por enquanto
    'Futevôlei': 'futevolei',
    'Truco': 'truco',
    'Xadrez': 'xadrez',
    'Basquete 3x3': 'basquete',
    'Fut-7 Feminino': 'fut7-feminino',
    'Fut-7 35+': 'fut7'
  };
  // vídeos que ainda não têm slide de premiados: entram logo depois do Fut-7 35+
  const EXTRAS_DEPOIS_DO_FUT7 = [
    ['fut7-master', 'Copa do Mundo Fut-7 Master'],
    ['fut7-interempresas', 'Interempresas Fut-7']
  ];
  const out = [];
  D.forEach(s => {
    const k = s.sport && VIDEOS[s.sport];
    if (k) {
      out.push({ type: 'vfile', src: V(k), poster: P(k), title: s.sport });
      // foto dos premiados = um quadro do próprio vídeo (pasta img/videos), no lugar da foto antiga
      s = Object.assign({}, s);
      if (s.type === 'champs') s.photo = 'img/videos/' + k + '.jpg'; else s.img = 'img/videos/' + k + '.jpg';
    }
    // Corrida: um slide para os 5 km e outro para os 10 km (masculino e feminino lado a lado, 1º ao 3º)
    if (s.type === 'race' && /corrida/i.test(s.sport)) {
      const tit = (r, f) => r[2] === 1 ? (f ? 'Campeã' : 'Campeão') : r[2] === 2 ? (f ? 'Vice-campeã' : 'Vice-campeão') : '3º lugar';
      s.cols.forEach(c => out.push(Object.assign({}, s, { stage: c.title, cols: [
        { title: 'Feminino', rows: c.rows.filter(r => r[1] === 'Feminino').map(r => [r[0], tit(r, true), r[2]]) },
        { title: 'Masculino', rows: c.rows.filter(r => r[1] === 'Masculino').map(r => [r[0], tit(r, false), r[2]]) }
      ] })));
    } else out.push(s);
    if (s.type === 'team' && s.sport === 'Fut-7 35+')
      EXTRAS_DEPOIS_DO_FUT7.forEach(([f, t]) => out.push({ type: 'vfile', src: V(f), poster: P(f), title: t }));
  });
  window.DECK = out;
})();

