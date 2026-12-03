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
  // ?v=: força baixar a versão nova dos vídeos (aumentar quando um vídeo for refeito)
  const VER = { vinheta: 2, compilado: 4, futevolei: 3, futebol: 3, tenis: 7, 'tenis-mesa': 7, 'volei-areia': 7, voleibol: 7 };
  const V = n => 'video/' + n + '.mp4?v=' + (VER[n] || 6);
  const P = n => 'video/poster/' + n + '.jpg'; // capa do vídeo (aparece enquanto carrega e no PDF)
  // versão leve para celular (pasta video/m: 1280x720, formato aceito por qualquer celular)
  const VM = n => 'video/m/' + n + '.mp4?v=1';

  // premiados: box 3D com a modalidade no lugar da foto
  window.O2_SPORTBOX = true;

  // 1) capa = Arte 8
  const ci = D.findIndex(s => s.type === 'cover');
  // (montada ao vivo: fundo na tela toda, brilhos caindo e logo no rodapé)
  // capa = vinheta animada (toca ao abrir e fica repetindo até mudar de slide)
  if (ci >= 0) D[ci] = { type: 'vfile', src: V('vinheta'), poster: P('vinheta'), title: 'Melhores do Ano 2026', hold: true };

  // 2) vídeo do slide 4 = compilado das modalidades
  const vi = D.findIndex(s => s.type === 'video');
  if (vi >= 0) D[vi] = { type: 'vfile', src: V('compilado'), poster: P('compilado'), title: 'O esporte movimentou a AV em 2026' };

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
    'Tênis de Campo': 'tenis',
    'Tênis de Mesa': 'tenis-mesa',
    'Poker': 'poker',                   // fotos da pasta POKER
    'Vôlei de Areia': 'volei-areia',
    'Voleibol Masculino': 'voleibol',
    'Futevôlei': 'futevolei',
    'Truco': 'truco',
    'Xadrez': 'xadrez',
    'Basquete 3x3': 'basquete',
    'Fut-7 Feminino': 'fut7-feminino',
    'Fut-7 Livre': 'fut7',              // Copa do Mundo Fut 7 (masculino)
    'Fut-7 35+': 'fut7-35',             // antigo "Master", com os textos trocados para 35+
    'Copa do Mundo Futebol': 'futebol'  // futebol de campo (fotos do Drive)
  };
  // Copa do Mundo Futebol (futebol de campo): vídeo + slide com os participantes, logo depois do Fut-7 35+
  const FUTEBOL = { type: 'team', sport: 'Copa do Mundo Futebol', team: '', label: 'Participantes', boxk: 'Temporada 2026',
    img: 'img/videos/futebol.jpg',
    members: ['André Luis Teixeira', 'Adriano Ribeiro', 'Aguinaldo Andrioli Júnior', 'Ander Correia', 'Clemilson Macedo de Assis',
      'Eduardo Oliveira Xavier', 'Fernando Cirilo da Silva', 'Guilherme Sostak', 'Guilherme Vieira Leal', 'Jhonatas Rinaldi de Moraes',
      'José Fernando Santos', 'Juari Lourenço Coelho', 'Junerson dos Santos', 'Luiz Augusto Pinheiro Filho', 'Nilton Ribeiro Júnior',
      'Rodrigo de Lima Santos', 'Rubenigue Soares', 'Thiago Oliveira da Cruz', 'Vander Augusto', 'Wellington Reis Vieira'] };
  // (o vídeo da Interempresas Fut-7 saiu da apresentação)
  // "Vôlei de Quadra Masculino" passa a se chamar "Voleibol Masculino"
  const VOLEI = 'Voleibol Masculino';
  D.forEach((s, i) => { if (s.sport === 'Vôlei de Quadra Masculino') D[i] = Object.assign({}, s, { sport: VOLEI }); });
  const cdi = D.findIndex(s => s.type === 'divider' && s.sub === 'Coletivas');
  if (cdi >= 0) D[cdi] = Object.assign({}, D[cdi], { list: D[cdi].list.flatMap(x => x === 'Fut-7 35+' ? [x, 'Futebol de Campo'] : x === 'Vôlei de Quadra Masculino' ? [VOLEI] : [x]) });
  const f35 = D.findIndex(s => s.type === 'team' && s.sport === 'Fut-7 35+');
  if (f35 >= 0) D.splice(f35 + 1, 0, FUTEBOL);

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
  });

  // 4) nomes: só o primeiro e o último nome em toda a apresentação
  //    "da/de/do/dos/das" antes do último nome continua (ex.: Junerson dos Santos);
  //    Júnior/Filho/Neto ficam junto com o sobrenome (ex.: Nilton Ribeiro Júnior)
  const PART = /^(da|de|do|das|dos|e)$/i, SUF = /^(j[uú]nior|jr\.?|filho|neto|sobrinho)$/i;
  const cap = w => PART.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1);
  const curto = nome => nome.split('\n').map(linha => {
    const m = linha.match(/^(.*?)(\s*\(.*\))?$/); // mantém "(goleiro)"
    const p = m[1].trim().split(/\s+/).map(cap);
    if (p.length <= 2) return p.join(' ') + (m[2] || '');
    let fim = p.length - 1;
    if (SUF.test(p[fim]) && fim > 1) fim--;               // sobrenome antes do Júnior/Filho
    const ini = fim > 1 && PART.test(p[fim - 1]) ? fim - 1 : fim;
    return [p[0]].concat(p.slice(ini)).join(' ') + (m[2] || '');
  }).join('\n');
  out.forEach(s => {
    if (s.cols) s.cols = s.cols.map(c => Object.assign({}, c, { rows: c.rows.map(r => [curto(r[0])].concat(r.slice(1))) }));
    if (s.people) s.people = s.people.map(p => Object.assign({}, p, { name: curto(p.name) }));
    if (s.members) s.members = s.members.map(curto);
  });
  // todo vídeo ganha a versão leve para celular
  out.forEach(s => { const m = s.type === 'vfile' && s.src.match(/^video\/([\w-]+)\.mp4/); if (m) s.srcm = VM(m[1]); });
  window.DECK = out;
})();

