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
  const VER = { vinheta: 2, compilado: 6, futevolei: 3, futebol: 3, tenis: 7, 'tenis-mesa': 7, 'volei-areia': 7, voleibol: 7,
    xadrez: 8, fut7: 7, 'fut7-feminino': 7, 'fut7-35': 7, corrida: 8, cartola: 11 };
  const V = n => 'video/' + n + '.mp4?v=' + (VER[n] || 6);
  const P = n => 'video/poster/' + n + '.jpg'; // capa do vídeo (aparece enquanto carrega e no PDF)
  // versão leve para celular (pasta video/m: 1280x720, formato aceito por qualquer celular)
  const VM = n => 'video/m/' + n + '.mp4?v=' + (VER[n] || 6); // mesma versão do vídeo do computador

  // premiados: box 3D com a modalidade no lugar da foto
  window.O2_SPORTBOX = true;

  // 1) capa = Arte 8
  const ci = D.findIndex(s => s.type === 'cover');
  // (montada ao vivo: fundo na tela toda, brilhos caindo e logo no rodapé)
  // capa = vinheta animada (toca ao abrir e fica repetindo até mudar de slide)
  if (ci >= 0) D[ci] = { type: 'vfile', src: V('vinheta'), poster: P('vinheta'), title: 'Melhores do Ano 2026', hold: true };
  // 1b) logo depois da vinheta: vídeo do Centro de Eventos AV (orientações de segurança) e a vinheta de novo,
  //     antes de "O ano em números"
  if (ci >= 0) D.splice(ci + 1, 0,
    { type: 'vfile', src: V('centro-eventos'), poster: P('centro-eventos'), title: 'Centro de Eventos AV' },
    { type: 'vfile', src: V('vinheta'), poster: P('vinheta'), title: 'Melhores do Ano 2026', hold: true });

  // 2) vídeo do slide 4 = compilado das modalidades
  const vi = D.findIndex(s => s.type === 'video');
  if (vi >= 0) D[vi] = { type: 'vfile', src: V('compilado'), poster: P('compilado'), title: 'O esporte movimentou a AV em 2026' };

  // 2b) "O ano em números": texto das modalidades
  const nb = D.find(s => s.type === 'numbers');
  // (15 modalidades: a lista de Modalidades já inclui o Cartola By AV)
  if (nb) nb.items = nb.items.map(it => it.n === 15
    ? Object.assign({}, it, { label: 'modalidades esportivas disputadas', sub: 'com a participação de mais de 1000 atletas' }) : it);

  // 2c) "Atividades" vira "Atividades em destaque" (só as realizadas);
  //     as novidades vão para o slide seguinte, "Novidades", que substitui "Melhorias"
  const ai = D.findIndex(s => s.type === 'list' && s.title === 'Atividades');
  const mi = D.findIndex(s => s.type === 'list' && s.title === 'Melhorias');
  if (ai >= 0) {
    // "Atividades" vira uma NUVEM DE PALAVRAS com as atividades realizadas em 2026
    // (fonte: planilha "Kanban calendário" / projeto calendar — 98 atividades realizadas até 30/11/2026).
    // [nome, peso 1–5]: o peso dá o tamanho da palavra (quantas vezes aconteceu / tamanho do evento)
    D[ai] = { type: 'cloud', title: 'Atividades 2026', big: 'mais de 95', line: 'atividades pela AV em 2026',
      words: [
        ['Torneio de Poker', 5], ['Torneio de Truco', 5], ['Arraiá da AV', 5], ['Festa das Crianças', 5], ['Colônia de Férias', 5],
        ['Cozinha Fácil', 4], ['Circuito das Estações', 4], ['Corrida AV', 4], ['Jogos do Brasil na Copa', 4], ['Copa AV de Fut 7', 4],
        ['Halloween Kids', 4], ['Noite do Horror', 4], ['Baile Flashback', 4], ['Campeonato de Futebol', 4],
        ['Degustação de Vinhos', 3], ['Circuito de Tênis', 3], ['Tênis de Mesa', 3], ['Vôlei de Areia', 3], ['Torneio de Xadrez', 3],
        ['Basquete 3x3', 3], ['Encontro de Carros Antigos', 3], ['Copa Volvo de Vôlei', 3], ['Dia das Mães', 3], ['Dia dos Pais', 3],
        ['Dia das Mulheres', 3], ['Evento de Páscoa', 3], ['Carnaval Infantil', 3], ['Excursão Beto Carrero', 3],
        ['Futevôlei', 2], ['Night Run', 2], ['Maratona de Curitiba', 2], ['Meia Maratona', 2], ['The Hardest Run', 2],
        ['Passeio Ilha do Mel', 2], ['Caminhada ao Anhangava', 2], ['Passeio Ecológico', 2], ['Cozinha Kids', 2], ['Curso de Drinks', 2],
        ['Corridas de Rua', 2]
      ] };
    // Novidades: cada uma com uma frase curta explicando por que ela é especial
    const novSlide = { type: 'list', variant: 'dense', title: 'Novidades', items: [
      ['', 'Halloween Kids', '110 participantes'],
      ['', 'Ginástica Rítmica', 'Novidade em 2026', 'Uma tendência: a procura apareceu nas aulas de ballet e virou atividade própria'],
      ['', 'Fut-7 Feminino', 'Novidade em 2026', 'Depois de muito tempo, a AV voltou a ter uma competição própria de futebol feminino'],
      ['', 'Tênis de Mesa adulto e infanto‑juvenil', 'Novidade em 2026', 'Uma demanda que veio da Oliviking virou modalidade da AV em 2026 e vai continuar em 2027']
    ] };
    if (mi >= 0) D[mi] = novSlide; else D.splice(ai + 1, 0, novSlide);
  }

  // 2d) "Próximos passos" vira "O que vem por aí"
  const pi = D.findIndex(s => s.type === 'list' && s.title === 'Próximos passos');
  // (Réveillon primeiro, na mesma ordem do roteiro)
  if (pi >= 0) D[pi] = Object.assign({}, D[pi], { title: 'O que vem por aí', items: [
    ['img/proximos/reveillon-av.jpg', 'Réveillon AV', 'Novidade · pela primeira vez!'],
    ['img/proximos/academia-1.jpg', 'Nova Academia'],
    ['img/proximos/escritorio-1.jpg', 'Novo Escritório AV'],
    ['img/proximos/cosplay.jpg', 'Evento Cosplay'],
    ['img/proximos/excursoes.jpg', 'Excursões Internacionais', 'Machu Picchu e Bariloche']
  ], credit: 'Fotos ilustrativas (Wikimedia Commons): Rose Abrams, CC BY 4.0 · Diego Delso, CC BY-SA 4.0 · BeluLombari, CC BY-SA 4.0 · Fernando, CC BY-SA 4.0 · Justraveling.com, CC BY-SA 4.0',
    // destaques: a cada "próximo" (seta, clique ou botão), um item vem para a frente com a foto; "anterior" volta.
    // Sem foto: aparece "Em breve". Academia e escritório: imagens do projeto (2 fotos largas, uma em cima da outra)
    spot: [
      { t: 'Réveillon AV', s: 'Novidade · pela primeira vez!', fotos: [{ src: 'img/proximos/reveillon-av.jpg', pos: '30% 50%' }] },
      { t: 'Nova Academia', fotos: [{ src: 'img/proximos/academia-1.jpg' }, { src: 'img/proximos/academia-2.jpg' }] },
      { t: 'Novo Escritório AV', fotos: [{ src: 'img/proximos/escritorio-1.jpg' }, { src: 'img/proximos/escritorio-2.jpg' }] },
      { t: 'Evento Cosplay', fotos: [{ src: 'img/proximos/cosplay.jpg' }] },
      // excursões: um destaque para cada destino, com 3 fotos (a primeira grande à esquerda)
      { t: 'Excursão Machu Picchu', s: 'Peru', fotos: [
        { src: 'img/proximos/machu-picchu-1.jpg', pos: '45% 50%' },
        { src: 'img/proximos/machu-picchu-2.jpg' },
        { src: 'img/proximos/machu-picchu-3.jpg' } ] },
      // Bariloche: a grande é a pista de esqui com neve (Cerro Catedral)
      { t: 'Excursão Bariloche', s: 'Argentina', fotos: [
        { src: 'img/proximos/bariloche-neve.jpg', pos: '35% 60%' },
        { src: 'img/proximos/bariloche-1.jpg' },
        { src: 'img/proximos/bariloche-catedral.jpg' } ] }
    ] });

  // 2e) slide de ligação entre "Nosso time" e a premiação
  const ti = D.findIndex(s => s.type === 'photo');
  if (ti >= 0) D.splice(ti + 1, 0, { type: 'bridge', kicker: 'Agora chegou', title: 'O momento mais esperado', sub: 'A premiação dos atletas!' });
  // 2f) logo depois: nuvem de fotos dos atletas de 2026 (lista em js/atletas.js, fotos em img/atletas/)
  const FA = window.O2_FOTOS_ATLETAS || [];
  if (ti >= 0 && FA.length) D.splice(ti + 2, 0, { type: 'pcloud', kicker: 'Temporada 2026', title: 'Nossos atletas', fotos: FA,
    line: 'Obrigado a todos que fizeram o esporte da AV acontecer em 2026!' });

  // 3) vídeo de cada modalidade antes dos premiados
  //    chave = nome do esporte no data.js (campo sport)
  const VIDEOS = {
    'Cartola By AV': 'cartola',               // feito com os cartões das rodadas (pasta cARTOLA)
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
  // Copa do Mundo Futebol (futebol de campo): vídeo + slide da equipe campeã (Alemanha), logo depois do Fut-7 35+
  const FUTEBOL = { type: 'team', sport: 'Copa do Mundo Futebol', team: 'Alemanha',
    img: 'img/videos/futebol.jpg',
    members: ['André Luis Teixeira', 'Adriano Ribeiro', 'Aguinaldo Andrioli Júnior', 'Ander Correia', 'Kaue Teixeira', 'Clemilson Macedo de Assis',
      'Eduardo Oliveira Xavier', 'Fernando Cirilo da Silva', 'Guilherme Sostak', 'Guilherme Vieira Leal', 'Jhonatas Rinaldi de Moraes',
      'José Fernando Santos', 'Juari Lourenço Coelho', 'Junerson dos Santos', 'Luiz Augusto Pinheiro Filho', 'Nilton Ribeiro Júnior',
      'Rodrigo de Lima Santos', 'Rubenigue Soares', 'Thiago Oliveira da Cruz', 'Vander Augusto', 'Wellington Reis Vieira'] };
  // (o vídeo da Interempresas Fut-7 saiu da apresentação)
  // "Vôlei de Quadra Masculino" passa a se chamar "Voleibol Masculino"
  const VOLEI = 'Voleibol Masculino';
  // equipe Brasil (campeã): nomes completos da ficha de inscrição (Torneio de Vôlei de Quadra 2026);
  // na tela aparecem só o primeiro e o último sobrenome
  const BRASIL = ['Alexsandro Vargas', 'Bruno Bastos', 'Eber Tanamati Handa', 'Jadson Demétrio Vidal', 'Joanson Almeida Amaro',
    'Kauan Felipe Silva dos Santos', 'Lucas Zgoda Cordeiro Afonso', 'Luiz Augusto Pinheiro Filho', 'Mateus Knapik',
    'Muryllo Oliveira de Paula', 'Pedro Henrique Gomes Wrublewski'];
  D.forEach((s, i) => { if (s.sport === 'Vôlei de Quadra Masculino') D[i] = Object.assign({}, s, { sport: VOLEI, members: BRASIL }); });
  const cdi = D.findIndex(s => s.type === 'divider' && s.sub === 'Coletivas');
  if (cdi >= 0) D[cdi] = Object.assign({}, D[cdi], { list: D[cdi].list.flatMap(x => x === 'Fut-7 35+' ? [x, 'Futebol de Campo'] : x === 'Vôlei de Quadra Masculino' ? [VOLEI] : [x]) });
  const f35 = D.findIndex(s => s.type === 'team' && s.sport === 'Fut-7 35+');
  if (f35 >= 0) D.splice(f35 + 1, 0, FUTEBOL);
  // Cartola By AV (liga de Cartola da AV 2026): entra nas modalidades individuais; embaixo do nome, o time de cada um
  const idi = D.findIndex(s => s.type === 'divider' && /individ/i.test(s.sub || ''));
  if (idi >= 0) {
    D.splice(idi + 1, 0, { type: 'champs', group: 'Individuais', sport: 'Cartola By AV', people: [
      { name: 'Giovane da Rosa', detail: 'Club Inazuma Eleven', place: 1 },
      { name: 'Adriano Cecilio', detail: 'Tamandayorque F C', place: 2 },
      { name: 'Everton Luiz dos Santos', detail: 'Coxa 83', place: 3 } ] });
    D[idi] = Object.assign({}, D[idi], { list: D[idi].list.concat('Cartola By AV') });
  }

  // 3a) ORDEM ALFABÉTICA das modalidades (para não privilegiar ninguém):
  //     nos premiados (dentro de cada grupo: individuais/duplas e coletivas) e nas listas de modalidades
  const ABC = (a, b) => a.localeCompare(b, 'pt', { sensitivity: 'base' });
  const nomeOrdem = s => s.sport === 'Copa do Mundo Futebol' ? 'Futebol de Campo' : s.sport;
  const divs = D.map((s, i) => s.type === 'divider' ? i : -1).filter(i => i >= 0);
  divs.forEach((di, k) => {
    const ini = di + 1, fim = k + 1 < divs.length ? divs[k + 1] : D.findIndex(s => s.type === 'final');
    const bloco = D.slice(ini, fim).filter(s => s.sport);
    if (bloco.length === fim - ini) D.splice(ini, bloco.length, ...bloco.slice().sort((a, b) => ABC(nomeOrdem(a), nomeOrdem(b))));
    D[di] = Object.assign({}, D[di], { list: D[di].list.slice().sort(ABC) });
  });
  const ml = D.find(s => s.type === 'list' && s.variant === 'sports');
  if (ml) ml.items = ml.items.map(it => it[1] === 'Cartola' ? [it[0], 'Cartola By AV'].concat(it.slice(2)) : it) // nome oficial
    .sort((a, b) => ABC(a[1], b[1]))
    .map(it => it[0] === 'ic:fut7' ? ['ic:fut7b'].concat(it.slice(1)) : it); // Fut 7: ícone da bola com o 7
  if (ml) delete ml.cta; // sem o botão "Assistir ao vídeo" no slide de Modalidades

  // 3b) premiados: sem "Campeã / Vice-campeã / 3º lugar" embaixo do nome — só a medalha 1º, 2º, 3º ao lado
  //     (categorias como "Categoria Ouro" ou "Dupla Mista" continuam)
  const RESULT = /campe|vice|lugar/i;
  D.forEach((s, i) => {
    if (s.cols) D[i] = s = Object.assign({}, s, { cols: s.cols.map(c => Object.assign({}, c, { rows: c.rows.map(r => [r[0], RESULT.test(r[1] || '') ? '' : r[1], r[2]]) })) });
    if (s.people) D[i] = Object.assign({}, s, { people: s.people.map(p => Object.assign({}, p, { detail: RESULT.test(p.detail || '') ? '' : p.detail })) });
  });
  // 3c) Basquete 3x3: um único ícone de 1º e os três nomes do trio ao lado (feminino e masculino)
  const bq = D.findIndex(s => s.sport === 'Basquete 3x3');
  if (bq >= 0) D[bq] = Object.assign({}, D[bq], { cols: D[bq].cols.map(c => Object.assign({}, c, { rows: [[c.rows.map(r => r[0]).join('\n'), '', 1]] })) });

  // 3d) cada modalidade: os campeões, DEPOIS o vídeo daquela modalidade e, no fim, os campeões DE NOVO
  //     (a tela repetida fica na tela enquanto os campeões sobem ao palco)
  const out = [];
  D.forEach(s => {
    const k = s.sport && VIDEOS[s.sport];
    if (k) {
      // foto dos premiados = um quadro do próprio vídeo (pasta img/videos), no lugar da foto antiga
      s = Object.assign({}, s);
      if (s.type === 'champs') s.photo = 'img/videos/' + k + '.jpg'; else s.img = 'img/videos/' + k + '.jpg';
    }
    // Corrida: 5 km e 10 km num slide só (feminino e masculino de cada distância, 1º ao 3º)
    if (s.type === 'race' && /corrida/i.test(s.sport))
      s = Object.assign({}, s, { stage: '5 e 10 km', cols: s.cols.flatMap(c => ['Feminino', 'Masculino'].map(g => (
        { title: c.title + ' · ' + g, rows: c.rows.filter(r => r[1] === g).map(r => [r[0], '', r[2]]) }))) });
    out.push(s);
    if (k) out.push({ type: 'vfile', src: V(k), poster: P(k), title: s.sport }, Object.assign({}, s));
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

