/* Monta os slides a partir de js/data.js e controla a navegação. */
(function () {
  // espera a fonte carregar (para os textos das camisas nas ilustrações) — no máximo 2,5 s
  const fontsReady = document.fonts ? Promise.race([
    Promise.all(['900 20px Montserrat', '800 20px Montserrat', '700 20px Montserrat'].map(f => document.fonts.load(f))),
    new Promise(r => setTimeout(r, 2500))
  ]).catch(() => {}) : Promise.resolve();
  fontsReady.then(init);

  function init() {
  // ?still=1 (para o PDF): cada slide aparece já completo, sem animação, sem confete e sem tocar vídeo
  const STILL = new URLSearchParams(location.search).has('still');
  if (STILL) document.documentElement.classList.add('still');
  // MODO LEVE (celular/tablet, ou ?lite=1): o iPhone fecha a página se ela usar memória demais.
  // Então só ficam montados o slide atual, o anterior e o próximo; cada vídeo só carrega
  // quando o slide dele abre e é apagado da memória ao sair.
  const LITE = !STILL && (matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('lite'));
  const D = window.DECK;
  const host = document.getElementById('slides');
  // imagem do slide: ilustração gerada (art) ou arquivo (img)
  const pic = (o, ratio, w = 900) => o.art && window.AVArt && window.AVArt.make
    ? window.AVArt.make({ seed: o.name || o.team || o.sport || 'x', ...o.art }, ratio, w) : o.img;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const d = i => `style="--d:${(0.15 + i * 0.09).toFixed(2)}s"`;
  // texto pequeno amarelo acima do título (só aparece se existir no data.js)
  const K = t => t ? `<div class="kicker rv" ${d(0)}>${esc(t)}</div>` : '';
  // destaques de um slide (s.spot): a cada "próximo", um item vem para a frente com foto(s); "anterior" volta
  const SPOTS = s => s.spot ? s.spot.map((p, i) => `
      <div class="spot" data-i="${i}"><div class="spotcard${p.fotos && p.fotos.length ? '' : ' semfoto'}">
        <div class="spotph${p.fotos && p.fotos.length === 3 ? ' n3' : p.fotos && p.fotos.length === 2 ? ' n2' : ''}">${p.fotos && p.fotos.length ? p.fotos.map(f => `<div style="background-image:url('${f.src}');background-position:${f.pos || 'center'}">${f.label ? `<b>${esc(f.label)}</b>` : ''}</div>`).join('')
          : `<div class="vazio">${p.icon ? `<span>${p.icon}</span>` : ''}<em>Em breve</em></div>`}</div>
        <div class="spottx"><small>O que vem por aí</small><h3>${esc(p.t)}</h3>${p.s ? `<p>${esc(p.s)}</p>` : ''}</div>
      </div></div>`).join('') : '';

  // ícones dos esportes (desenho de linha, na cor dourada)
  const ICONS = {
    volei: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-1.5 4-.5 8.5 3 11.5M3.4 9.6c4.2.9 8.6-.3 11.6-3.4M6.6 19.2c2-3.6 6.2-5.6 11.4-5.4"/>',
    futsal: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.4 2.4-1.3 4H9.9l-1.3-4zM12 3v4.5M15.4 9.9l4.2-1.4M14.1 13.9l2.6 3.7M9.9 13.9l-2.6 3.7M8.6 9.9L4.4 8.5"/>',
    fut7: '<path d="M2.5 19V6.5h19V19"/><path d="M2.5 10.5h19M2.5 14.5h19M7.25 6.5V19M12 6.5V19M16.75 6.5V19" opacity=".45"/><circle cx="17.5" cy="18.5" r="2.6" fill="currentColor" stroke="none"/>',
    // Fut 7 (Opção 2): bola com o número 7 ao lado
    fut7b: '<circle cx="9.5" cy="10" r="7"/><path d="M9.5 6.6l2.6 1.9-1 3.1H7.9l-1-3.1zM9.5 3v3.6M12.1 8.5l3.3-1.1M11.1 11.6l2 2.9M7.9 11.6l-2 2.9M6.9 8.5L3.6 7.4"/><path d="M15.6 14.6h5.4l-3.3 7" stroke-width="2"/>',
    basquete: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.2 3.2 3.2 9.6 0 12.8M18.4 5.6c-3.2 3.2-3.2 9.6 0 12.8"/>',
    xadrez: '<path d="M7 20.5h10.5M8.5 20.5c0-3 1.2-5.2 3.6-7.4-2.6.4-4.6-.6-4.6-2.6L11 5l1.4 1.2C16 7 17.5 10.5 17 14.5l-.6 6"/><circle cx="11.2" cy="8.6" r=".9" fill="currentColor"/>',
    tenis: '<ellipse cx="9.5" cy="9" rx="5.6" ry="6.8" transform="rotate(-38 9.5 9)"/><path d="M13.6 13.3l6.6 6.6M6 6.5l7 5.2M7.3 12.6l5.2-6.8" opacity=".55"/><circle cx="19" cy="5" r="2.2"/>',
    truco: '<rect x="3.5" y="5" width="10" height="14" rx="2" transform="rotate(-12 8.5 12)"/><rect x="10" y="4" width="10" height="14" rx="2" transform="rotate(10 15 11)"/><path d="M15.2 9.2l1 2 -1 2-1-2z" fill="currentColor"/>',
    poker: '<path d="M12 3.2c2.6 3.6 7 5.8 7 9.6a3.9 3.9 0 0 1-6.3 3.1l1.1 4.6H10.2l1.1-4.6A3.9 3.9 0 0 1 5 12.8c0-3.8 4.4-6 7-9.6z"/>',
    futevolei: '<circle cx="12" cy="7.5" r="4"/><path d="M2 20c3-2 5.5-2 8 0s5 2 8 0c1.4-.9 2.6-1.2 4-1"/><path d="M3 15.5h18" stroke-dasharray="2 2"/>',
    corrida: '<circle cx="14.5" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4h3M11 15l-1-5"/>',
    pingpong: '<circle cx="9.5" cy="9.5" r="6"/><path d="M13.7 13.7l5.8 5.8"/><circle cx="19" cy="6" r="1.8" fill="currentColor" stroke="none"/>',
    cartola: '<path d="M7 17V6.5c0-1 2.2-1.8 5-1.8s5 .8 5 1.8V17"/><path d="M3 17.5c0 1.4 4 2.5 9 2.5s9-1.1 9-2.5-4-2.5-9-2.5-9 1.1-9 2.5z"/><path d="M7 13.5c1.5.8 3 1 5 1s3.5-.2 5-1"/>',
    bola8: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="11" r="4.2"/><path d="M12 9.1a.95.95 0 1 1 0 1.9.95.95 0 1 1 0-1.9zM12 11a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 1 1 0-2.2z"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ''}</svg>`;

  // box 3D com o nome da modalidade (Opção 2: usado no lugar da foto nos slides de premiados)
  const sportIcon = n => /corrida/i.test(n) ? 'corrida' : /mesa/i.test(n) ? 'pingpong' : /tênis/i.test(n) ? 'tenis' : /poker/i.test(n) ? 'poker'
    : /futev/i.test(n) ? 'futevolei' : /vôlei/i.test(n) ? 'volei' : /truco/i.test(n) ? 'truco' : /xadrez/i.test(n) ? 'xadrez'
    : /basquete/i.test(n) ? 'basquete' : /futsal/i.test(n) ? 'futsal' : /fut/i.test(n) ? 'fut7' : '';
  // lista de campeões (Opção 2): medalha + nome grande + detalhe; 1 ou 2 colunas
  const CLIST = cols => `
    <div class="racecols c${cols.length}${cols.some(c => c.rows.length > 4) ? ' many' : ''}">${cols.map((c, ci) => `
      <div class="racecol">${c.title ? `<h3 class="rv" ${d(3 + ci)}>${esc(c.title)}</h3>` : ''}
        ${c.rows.map((r, ri) => `<div class="runner rv" ${d(4 + ri + ci * 4)}><span class="md p${r[2] || 1}">${r[2] || 1}º</span><span><b>${esc(r[0]).replace(/\n/g, '<br>')}</b><span>${esc(r[1])}</span></span></div>`).join('')}
      </div>`).join('')}</div>`;
  const SBOX = s => `
    <div class="sbox zoomIn" ${d(1)}><div class="sbox-face">
      <div class="sbox-t${s.sport.length > 14 ? ' long' : ''}">${esc(s.sport)}</div>
      ${s.stage && !/^\d{4}$/.test(s.stage) ? `<div class="sbox-s">${esc(s.stage)}</div>` : ''}
      <div class="sbox-k">${esc(s.boxk || 'Campeões 2026')}</div>
    </div></div>`;

  // estrela dourada facetada (efeito metálico 3D, luz vindo do alto à esquerda)
  // versão "luxo": cada face com degradê de ouro polido, aresta dupla chanfrada, quinas vivas,
  // brilhante no centro e cintilações nas pontas
  const STAR = (() => {
    const C = 300, R = 276, r = 116, L = [-0.55, -0.83];
    const P = (a, rad) => [C + rad * Math.cos(a * Math.PI / 180), C + rad * Math.sin(a * Math.PI / 180)];
    // paleta do ouro: sombra profunda → ouro → ouro claro → reflexo quase branco
    const pal = [[58, 30, 2], [150, 92, 12], [224, 162, 42], [255, 224, 140], [255, 250, 228]];
    const col = t => { t = Math.max(0, Math.min(1, t)) * (pal.length - 1); const i = Math.min(pal.length - 2, Math.floor(t)), f = t - i;
      return `rgb(${pal[i].map((v, k) => Math.round(v + (pal[i + 1][k] - v) * f)).join(',')})`; };
    const f1 = v => v.toFixed(1);
    let defs = '', facets = '', ridges = '', outline = [];
    for (let k = 0; k < 5; k++) {
      const a = -90 + 72 * k, O = P(a, R), Ia = P(a - 36, r), Ib = P(a + 36, r);
      outline.push(Ia, O);
      [Ia, Ib].forEach((I, j) => {
        let nx = -(O[1] - I[1]), ny = O[0] - I[0];
        const mx = (O[0] + I[0]) / 2 - C, my = (O[1] + I[1]) / 2 - C;
        if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
        const n = Math.hypot(nx, ny), t = .5 + .6 * ((nx / n) * L[0] + (ny / n) * L[1]);
        // degradê do centro para a ponta (metal polido): escuro no miolo, claro na borda
        const id = `sf${k}${j}`;
        defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${C}" y1="${C}" x2="${f1((O[0] + I[0]) / 2)}" y2="${f1((O[1] + I[1]) / 2)}">
          <stop offset="0" stop-color="${col(t - .28)}"/><stop offset=".55" stop-color="${col(t)}"/><stop offset=".9" stop-color="${col(t + .22)}"/><stop offset="1" stop-color="${col(t - .05)}"/></linearGradient>`;
        facets += `<path d="M${C} ${C}L${I.map(f1)}L${O.map(f1)}Z" fill="url(#${id})"/>`;
      });
      // quinas: do centro às pontas (claras) e aos vales (escuras)
      ridges += `<path d="M${C} ${C}L${O.map(f1)}" stroke="#fff6d8" stroke-opacity=".75" stroke-width="2.2"/>`;
      ridges += `<path d="M${C} ${C}L${Ia.map(f1)}" stroke="#3a1e02" stroke-opacity=".55" stroke-width="1.6"/>`;
    }
    const pts = outline.map(p => p.map(f1).join(' ')).join(' L');
    // cintilações (estrelinhas de 4 pontas) em 3 pontas da estrela
    const glint = (x, y, s, d) => `<path class="glint" style="animation-delay:${d}s" transform="translate(${f1(x)} ${f1(y)}) scale(${s})"
      d="M0 -30 C2 -6 6 -2 30 0 C6 2 2 6 0 30 C-2 6 -6 2 -30 0 C-6 -2 -2 -6 0 -30Z" fill="#fffdf2"/>`;
    const T = P(-90, R), TR = P(-18, R), BL = P(126, R);
    return `
    <svg class="star-svg lux" viewBox="0 0 600 600" aria-label="Estrela dourada">
      <defs>${defs}
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#c98a1c"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#7a4a08"/></linearGradient>
        <radialGradient id="sg" cx=".4" cy=".34" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="gem" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
        <linearGradient id="shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="starclip"><path d="M${pts}Z"/></clipPath>
      </defs>
      <path d="M${pts}Z" fill="none" stroke="#2a1500" stroke-opacity=".55" stroke-width="16" stroke-linejoin="round"/>
      <g class="starfaces">${facets}</g>
      <g fill="none" stroke-linecap="round">${ridges}</g>
      <path d="M${pts}Z" fill="url(#sg)"/>
      <g clip-path="url(#starclip)"><rect class="shinebar" x="-200" y="-40" width="120" height="700" fill="url(#shine)" transform="skewX(-18)"/></g>
      <path d="M${pts}Z" fill="none" stroke="url(#rim)" stroke-width="7" stroke-linejoin="round"/>
      <path d="M${pts}Z" fill="none" stroke="#fffbe8" stroke-opacity=".7" stroke-width="1.4" stroke-linejoin="round" transform="translate(${C} ${C}) scale(.955) translate(-${C} -${C})"/>
      <circle cx="${C}" cy="${C}" r="34" fill="url(#gem)"/>
      <path d="M${C} ${C - 16}L${C + 6} ${C}L${C} ${C + 16}L${C - 6} ${C}Z" fill="#fff"/>
      ${glint(T[0], T[1] + 6, 1.1, 0)}${glint(TR[0] - 4, TR[1] + 3, .8, 1.3)}${glint(BL[0] + 6, BL[1] - 6, .7, 2.4)}
    </svg>`;
  })();

  const R = {
    cover: s => `
      <div class="cover">
        <div>
          ${K(s.kicker)}
          <div class="h1 rv" ${d(1)}>${s.title.map(esc).join('<br>')}</div>
          <div class="tag rv" ${d(3)}>${esc(s.tag)}</div>
        </div>
        <div class="trophy-wrap star-wrap zoomIn" ${d(2)}>
          <div class="trophy-rays"></div><div class="trophy-glow"></div>
          <div class="flare h"></div><div class="flare v"></div>
          ${STAR}
          <div class="star-core"></div>
          <i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><i class="spark s4"></i><i class="spark s5"></i>
        </div>
      </div>`,

    numbers: s => `
      ${K(s.kicker)}
      <div class="h2 rv" ${d(1)}>${esc(s.title)}</div>
      <div class="numgrid">${s.items.map((it, i) => `
        <div class="stat rv" ${d(i + 2)}><b class="goldtext" data-count="${it.n}"${it.pre ? ` data-pre="${esc(it.pre)}"` : ''}>0</b>
          <span class="l">${esc(it.label)}</span><span class="s">${esc(it.sub)}</span></div>`).join('')}
      </div>`,

    list: s => {
      const items = s.items.map((it, i) => `
        <div class="item rv${it[0] ? '' : ' plain'}" ${d(i + 2)}>${it[0] && it[0].startsWith('ic:')
          ? `<span class="ic sport">${icon(it[0].slice(3))}</span>`
          : it[0] && it[0].startsWith('img/') ? `<img class="thumb" src="${it[0]}" alt="">`
          : it[0] === '?' ? '<span class="thumb ph">?</span>' : ''}
          <span><span class="t">${esc(it[1])}</span>${it[3] ? `<span class="d">${esc(it[3])}</span>` : ''}${it[2] ? `<br><span class="n">${esc(it[2])}</span>` : ''}</span></div>`).join('');
      const head = `${K(s.kicker)}<div class="h2 rv" ${d(1)}>${esc(s.title)}</div>`;
      if (s.variant === 'sports') return `
        <div class="listhead">${`<div>${head}</div>`}${s.cta ? `<button class="cta rv" ${d(4)} data-next><i>▶</i>${esc(s.cta)}</button>` : ''}</div>
        <div class="items sportsgrid${s.items.length > 10 ? ' g3' : ''}">${items}</div>`;
      return `${head}<div class="items ${s.variant === 'grid' ? 'g3' : s.variant === 'dense' ? 'g3 dense n' + s.items.length + (s.items.length === 10 ? ' c5' : '') : s.variant === 'photos' ? 'g3 photos' : ''}">${items}</div>`
        + (s.credit ? `<div class="lcredit">${esc(s.credit)}</div>` : '') + SPOTS(s);
    },

    // nuvem de palavras (as palavras são posicionadas por layoutCloud quando o slide abre)
    cloud: s => `
      <div class="cloudslide">
        ${K(s.kicker)}<div class="h2 rv" ${d(1)}>${esc(s.title)}</div>
        <div class="cloud" data-words="${esc(JSON.stringify(s.words))}"></div>
        <div class="cloudfoot rv" ${d(6)}><span>Foram realizadas</span> <b class="goldtext">${esc(s.big)}</b> <span>${esc(s.line)}</span></div>
      </div>`,

    // nuvem de fotos dos atletas (as fotos são espalhadas por layoutFotos quando o slide abre)
    pcloud: s => `
      <div class="cloudslide">
        ${K(s.kicker)}<div class="h2 rv" ${d(1)}>${esc(s.title)}</div>
        <div class="pcloud" data-fotos="${esc(JSON.stringify(s.fotos))}"></div>
        ${s.line ? `<div class="cloudfoot rv" ${d(6)}><span>${esc(s.line)}</span></div>` : ''}
      </div>`,

    video: s => `
      <div class="videoslide big">
        <div class="vmain big rv" ${d(1)} data-yt="${(s.youtube && s.youtube[0] && s.youtube[0].id) || 'anim'}"><div class="ytbox"><div id="ytplayer"></div></div><div class="player paused" id="player" hidden></div></div>
      </div>`,

    // capa "gala" (Opção 2): estrela + MELHORES DO ANO dourado; fundo e brilhos caindo ficam na tela toda (js/gala.js)
    gala: s => `
      <div class="gala">
        <div class="g-star zoomIn"><div class="g-glow"></div><div class="g-flare"></div>${STAR}</div>
        <div class="g-word rv" ${d(2)}>Melhores</div>
        <div class="g-word rv" ${d(3)}>do ano</div>
        <div class="g-rule rv" ${d(5)}><i></i><b></b><span>2026</span><b></b><i></i></div>
      </div>`,

    // slide de ligação (ex.: entre "Nosso time" e a premiação): texto centralizado com a estrela
    bridge: s => `
      <div class="bridge">
        <div class="b-star zoomIn" ${d(0)}><div class="g-glow"></div>${STAR}</div>
        ${s.kicker ? `<div class="b-k rv" ${d(2)}>${esc(s.kicker)}</div>` : ''}
        <div class="b-t rv" ${d(3)}>${esc(s.title)}</div>
        ${s.sub ? `<div class="b-s rv" ${d(5)}>${esc(s.sub)}</div>` : ''}
      </div>`,

    // imagem ocupando a tela toda
    image: s => `<img class="fullimg" src="${s.img}" alt="${esc(s.alt || '')}">`,

    // vídeo (arquivo) ocupando a tela toda; toca sozinho ao entrar no slide
    // celular (modo leve): usa a versão leve do vídeo (srcm, 1280x720), se existir
    // vbg / vtit: só aparecem no celular em pé (fundo desfocado em volta do vídeo deitado + título grande acima)
    vfile: s => `${s.poster ? `<div class="vbg" style="background-image:url('${s.poster}')"></div>` : ''}
      ${s.hold ? '' : `<div class="vtit"><small>Vídeo</small>${esc(s.title || '')}</div>`}
      <video class="vfull" ${LITE ? 'data-src' : 'src'}="${LITE && s.srcm ? s.srcm : s.src}"${s.poster ? ` poster="${s.poster}"` : ''} preload="none" playsinline${s.hold ? ' loop' : ''} title="${esc(s.title || '')}"></video>
      ${s.hold ? '' : `<div class="vlabel"><i>▶</i>Vídeo · ${esc(s.title || '')}</div>`}
      ${s.hold ? '<div class="vhold"></div>' : '<button class="vpause" data-vpause type="button" title="Pausar / continuar o vídeo (tecla K)"><i>❚❚</i><span>Pausar</span></button>'}`,

    photo: s => `
      <div class="photoslide top">
        <div class="h2 rv" ${d(1)}>${esc(s.title)}</div>
        <div class="bigframe zoomIn" ${d(2)}><img src="${pic(s, 1.28)}" alt="${esc(s.title)}"></div>
      </div>`,

    divider: s => `
      <div class="bgimg" style="background-image:url('${s.img}')"></div>
      <div class="txt">
        ${K(s.kicker)}
        <div class="h1 rv" ${d(1)}>${esc(s.title)}</div>
        <div class="sub rv" ${d(2)}>${esc(s.sub)}</div>
        ${s.list ? `<div class="mlist">${s.list.map((x, i) => `<span class="rv" ${d(i + 4)}>${esc(x)}</span>`).join('')}</div>` : ''}
      </div>`,

    champs: s => s.photo ? R.champsPhoto(s) : R.champsArt(s),

    champsArt: s => {
      const n = s.people.length;
      const [ar1, ar2] = (s.aspect || '3/4').split('/').map(Number);
      const ratio = ar1 / ar2;
      // altura disponível ~ 560px p/ foto; largura conforme quantidade
      const maxH = n === 1 ? 480 : n <= 3 ? 430 : 360;
      const maxW = n === 1 ? 1100 : n === 2 ? 540 : n === 3 ? 470 : 300;
      const w = Math.min(maxW, maxH * ratio);
      const nf = n >= 5 ? 24 : n >= 3 ? 30 : 36;
      const cards = s.people.map((p, i) => {
        const silver = p.place === 2;
        return `
        <div class="champ ${silver ? 'silver' : 'gold'}${n === 1 ? ' solo' : ''}" style="--w:${w}px;--ar:${s.aspect || '3/4'};--d:${(0.35 + i * 0.15).toFixed(2)}s;--nf:${nf}px;--sh:${silver ? 34 : 56}px">
          <span class="badge">${p.place}º<small>LUGAR</small></span><div class="frame"><div class="ring"></div><img src="${pic(p, ratio)}" alt="${esc(p.name)}"></div>
          <div class="plate rv" style="--d:${(0.7 + i * 0.15).toFixed(2)}s"><div class="nm">${esc(p.name)}</div><div class="dt">${esc(p.detail)}</div></div>
          <div class="step rv" style="--d:${(0.8 + i * 0.15).toFixed(2)}s">${silver ? 'VICE' : 'CAMPEÃO'}</div>
        </div>`;
      }).join('');
      return `
      <div class="champs">
        <div class="top"><div><div class="h2 rv" ${d(1)}>${esc(s.sport)}</div></div>
          ${s.stage ? `<div class="stagepill rv" ${d(2)}>${esc(s.stage)}</div>` : ''}</div>
        <div class="podium"><div class="rays"></div>${cards}</div>
      </div>`;
    },

    // campeões: foto real da modalidade (Família AV) + placas com medalha e nome
    champsPhoto: s => {
      const n = s.people.length;
      const plates = s.people.map((p, i) => {
        const silver = p.place === 2, bronze = p.place === 3;
        return `
          <div class="plate2 ${bronze ? 'bronze' : silver ? 'silver' : 'gold'} rv" style="--d:${(0.45 + i * 0.12).toFixed(2)}s">
            <div class="medal"><b>${p.place}º</b><small>LUGAR</small></div>
            <div class="pt"><div class="nm${p.name.includes('\n') ? ' two' : ''}">${esc(p.name).replace(/\n/g, '<br>')}</div><div class="dt">${esc(p.detail)}</div></div>
            <div class="lbl">${bronze ? '3º LUGAR' : silver ? 'VICE' : 'CAMPEÃO'}</div>
          </div>`;
      }).join('');
      // Opção 2: mesmo formato da lista da Corrida (medalha + nome grande), uma coluna
      if (window.O2_SPORTBOX) return `
      <div class="race sb sbl">${SBOX(s)}${CLIST([{ title: '', rows: s.people.map(p => [p.name, p.detail, p.place]) }])}</div>`;
      return `
      <div class="champs cp">
        <div class="top"><div><div class="h2 rv" ${d(1)}>${esc(s.sport)}</div></div>
          ${s.stage ? `<div class="stagepill rv" ${d(2)}>${esc(s.stage)}</div>` : ''}</div>
        <div class="cpbody">
          <div class="cpphoto zoomIn" ${d(2)}><div class="ring"></div><img src="${s.photo}" alt="${esc(s.sport)}">${String(s.photo).includes('img/videos/') ? '' : '<span class="credit">Foto ilustrativa · Família AV</span>'}</div>
          <div class="plates n${n}">${plates}</div>
        </div>
      </div>`;
    },

    race: s => window.O2_SPORTBOX ? `
      <div class="race sb sbl">${SBOX(s)}${CLIST(s.cols)}</div>` : `
      <div class="race">
        <div><div class="h2 rv" ${d(1)}>${esc(s.sport)}</div>
          <div class="bigframe zoomIn" ${d(2)} style="height:600px"><img src="${pic(s, 1.28)}" alt=""></div></div>
        <div style="padding-top:40px"><div class="stagepill rv" ${d(2)} style="display:inline-block">${esc(s.stage)}</div>
          <div class="racecols">${s.cols.map((c, ci) => `
            <div class="racecol"><h3 class="rv" ${d(3 + ci)}>${esc(c.title)}</h3>
              ${c.rows.map((r, ri) => `<div class="runner rv" ${d(4 + ri + ci * 5)}><span class="md p${r[2] || 1}">${r[2] || 1}º</span><span><b>${esc(r[0])}</b><span>${esc(r[1])}</span></span></div>`).join('')}
            </div>`).join('')}</div></div>
      </div>`,

    team: s => window.O2_SPORTBOX ? `
      <div class="teamslide sb">${SBOX(s)}
        <div class="sbteam">
          <div class="teamlbl rv" ${d(3)}>${esc(s.label || 'Equipe campeã')}</div>
          ${s.team ? `<div class="teamname goldtext rv ${s.team.length > 12 ? 'sm' : ''}" ${d(4)}>${esc(s.team)}</div>` : ''}
          ${s.members ? `<div class="members rv${s.members.length > 16 ? ' many' : ''}" ${d(5)}>${s.members.map(m => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
        </div>
      </div>` : `
      <div class="teamslide">
        <div><div class="h2 rv" ${d(1)}>${esc(s.sport)}</div>
          <div class="teamname goldtext rv ${s.team.length > 12 ? 'sm' : ''}" ${d(3)}>${esc(s.team)}</div>
          ${s.members ? '' : `<div class="teamlbl rv" ${d(4)}>Equipe campeã</div>`}
          ${s.members ? `<div class="members rv" ${d(5)}>${s.members.map(m => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="teamframe zoomIn" ${d(2)}><div class="ring"></div><img src="${pic(s, 1.15, 1200)}" alt="${esc(s.sport)}">${String(s.img).includes('img/videos/') ? '' : '<span class="credit">Foto ilustrativa · Família AV</span>'}</div>
      </div>`,

    final: s => `
      <div class="bgimg" style="background-image:url('${s.img}')"></div>
      <div class="txt">
        <div class="h1 goldtext zoomIn" ${d(0)}>${esc(s.title)}</div>
        <div class="sub rv" ${d(2)}>${esc(s.sub)}</div>
        <div class="tag rv" ${d(3)}>MELHORES DO ANO AV 2026</div>
      </div>`
  };

  const HTML = D.map(s => R[s.type](s));
  host.innerHTML = D.map((s, i) =>
    `<section class="slide t-${s.type}" data-i="${i}" data-type="${s.type}">${LITE ? '' : HTML[i]}</section>`).join('');
  const slides = [...host.children];

  // apaga um vídeo da memória (no iPhone, pausar não basta: o vídeo continua ocupando memória)
  function release(v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
  // modo leve: monta o slide i e os vizinhos; desmonta o resto
  function mount(i) {
    slides.forEach((sl, j) => {
      const near = Math.abs(j - i) <= 1, filled = sl.dataset.m === '1';
      if (near && !filled) { sl.innerHTML = HTML[j]; sl.dataset.m = '1'; }
      if (!near && filled) { sl.querySelectorAll('video').forEach(release); sl.innerHTML = ''; sl.dataset.m = ''; }
    });
  }

  // vídeo
  const playerEl = document.getElementById('player');
  const video = playerEl && window.ModalidadesVideo ? window.ModalidadesVideo.mount(playerEl) : null;

  // escala do palco
  const stage = document.getElementById('stage');
  // celular em pé: palco vertical (1080 de largura, altura conforme a tela) com layout empilhado
  let SW = 1920, SH = 1080;
  function fit() {
    const portrait = innerHeight > innerWidth * 1.1;
    document.documentElement.classList.toggle('portrait', portrait);
    if (portrait) { SW = 1080; SH = Math.round(Math.min(2400, Math.max(1600, 1080 * innerHeight / innerWidth))); }
    else { SW = 1920; SH = 1080; }
    stage.style.width = SW + 'px'; stage.style.height = SH + 'px';
    const k = Math.min(innerWidth / SW, innerHeight / SH);
    if (LITE && 'zoom' in stage.style) {
      // celular: "zoom" em vez de "scale". Com scale, o iPhone desenha o palco no tamanho cheio
      // (1080 x 2340, vezes 3 da tela) e a memória estoura — a página fecha e recomeça.
      // Com zoom, ele desenha já no tamanho da tela. O #viewport (grade) centraliza o palco.
      stage.style.position = 'relative'; stage.style.left = stage.style.top = '0';
      stage.style.transform = 'none'; stage.style.zoom = k;
    } else {
      stage.style.transform = `translate(-50%, -50%) scale(${k})`;
      stage.style.transformOrigin = 'center center';
    }
    document.documentElement.style.setProperty('--k', k); // tamanho do logo do rodapé acompanha a tela
  }
  addEventListener('resize', fit); fit();

  // contagem animada
  function countUp(el) {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (el.dataset.pre || '') + Math.round(to * e).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  // confete dourado nos slides de campeões
  const cf = document.getElementById('confetti'), cx = cf.getContext('2d');
  let bits = [], cfRun = false;
  function confetti() {
    if (cf.width !== SW || cf.height !== SH) { cf.width = SW; cf.height = SH; }
    const cols = ['#f2b632', '#ffe08a', '#ffffff', '#2f8fe8', '#c98b1c'];
    for (let i = 0; i < 160; i++) bits.push({
      x: SW / 2 + (Math.random() - .5) * 400, y: SH * .35, vx: (Math.random() - .5) * 26, vy: -10 - Math.random() * 18,
      w: 8 + Math.random() * 10, h: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: cols[i % cols.length], life: 0
    });
    if (!cfRun) { cfRun = true; requestAnimationFrame(cfStep); }
  }
  function cfStep() {
    cx.clearRect(0, 0, cf.width, cf.height);
    bits = bits.filter(b => b.y < SH + 70 && b.life < 260);
    for (const b of bits) {
      b.life++; b.vy += .45; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c;
      cx.globalAlpha = Math.max(0, 1 - b.life / 260);
      cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.life / 8))); cx.restore();
    }
    if (bits.length) requestAnimationFrame(cfStep); else { cfRun = false; cx.clearRect(0, 0, cf.width, cf.height); }
  }

  // nome da modalidade no box: diminui a letra até a palavra mais longa caber inteira (nunca quebra no meio)
  function fitText(el) {
    el.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && fs > 28) { fs -= 2; el.style.fontSize = fs + 'px'; }
  }
  if (document.fonts) document.fonts.ready.then(() => { if (cur >= 0) slides[cur].querySelectorAll('.sbox-t').forEach(fitText); });

  // nuvem de palavras: coloca as palavras em espiral a partir do centro, sem nenhuma encostar em outra.
  // Começa com letras grandes e vai diminuindo até todas caberem na área. Refaz se o tamanho da área mudar.
  const cloudReady = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  function layoutCloud(el) {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H || el.dataset.k === W + 'x' + H) return;
    el.dataset.k = W + 'x' + H;
    const words = JSON.parse(el.dataset.words);
    // mede cada palavra já com a fonte que o navegador está usando de verdade (a 100 px; o resto é proporcional)
    const m = document.createElement('span'); m.style.visibility = 'hidden'; m.style.fontSize = '100px';
    el.innerHTML = ''; el.appendChild(m);
    const med = words.map(([t]) => { m.textContent = t; return [m.offsetWidth / 100, m.offsetHeight / 100]; });
    m.remove();
    const COR = { 5: '#f2b632', 4: '#ffffff', 3: '#8fd8e0', 2: 'rgba(255,255,255,.82)', 1: 'rgba(143,216,224,.75)' };
    const PAD = 10, cx = W / 2, cy = H / 2, ar = W / H;
    const tam = w => 30 + (w - 1) * 11;
    // tamanho inicial: as palavras ocupando ~50% da área (depois vai diminuindo até caber)
    // ordem de chegada misturada (grandes e pequenas alternando); todas chegam em até ~18 s
    const ordem = words.map((_, i) => i).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101));
    const vez = []; ordem.forEach((i, j) => { vez[i] = j; });
    const atraso = i => (0.6 + vez[i] * 15.5 / Math.max(1, words.length - 1)).toFixed(2);
    let area1 = 0;
    words.forEach(([, w], i) => { area1 += (med[i][0] * tam(w) + PAD) * (med[i][1] * tam(w) + PAD); });
    for (let scale = Math.sqrt(W * H * 0.5 / area1); scale > 0.2; scale *= 0.95) {
      const boxes = [], out = [];
      let ok = true;
      for (let i = 0; i < words.length && ok; i++) {
        const [t, w] = words[i];
        const fs = Math.round(tam(w) * scale);
        const tw = med[i][0] * fs, th = med[i][1] * fs;
        let placed = null;
        for (let a = 0; a < 900 && !placed; a += 0.35) {   // espiral de Arquimedes, achatada no formato da área
          const r = 4 * a;
          const x = cx + r * Math.cos(a) * Math.sqrt(ar) - tw / 2, y = cy + r * Math.sin(a) / Math.sqrt(ar) - th / 2;
          if (x < 0 || y < 0 || x + tw > W || y + th > H) { if (r > Math.max(W, H)) break; continue; }
          if (boxes.every(b => x + tw + PAD < b.x || b.x + b.w + PAD < x || y + th + PAD < b.y || b.y + b.h + PAD < y)) placed = { x, y, w: tw, h: th };
        }
        if (!placed) ok = false;
        else { boxes.push(placed); out.push(`<span style="left:${placed.x.toFixed(0)}px;top:${placed.y.toFixed(0)}px;font-size:${fs}px;color:${COR[w]};--dl:${atraso(i)}s">${esc(t)}</span>`); }
      }
      if (ok) { el.innerHTML = out.join(''); return; }
    }
  }
  // nuvem de fotos: espalha as fotos numa grade com sobra (umas por cima das outras), cada uma um pouco girada;
  // uma de cada vez vem do fundo para a frente e fica; em ~18 s todas estão na tela
  function layoutFotos(el) {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H || el.dataset.k === W + 'x' + H) return;
    el.dataset.k = W + 'x' + H;
    const fotos = JSON.parse(el.dataset.fotos), n = fotos.length;
    const AR = 3 / 4;   // quadros em pé (3:4): quase todas as fotos dos atletas são verticais
    const cols = Math.max(1, Math.round(Math.sqrt(n * W / H / AR))), rows = Math.ceil(n / cols);
    const cw = W / cols, ch = H / rows, cel = cols * rows;
    const fw = Math.min(cw * 1.3, ch * 1.3 * AR), fh = fw / AR;   // maiores que a célula (umas sobre as outras)
    const rnd = k => { const x = Math.sin(k * 99.13 + 7.7) * 43758.5453; return x - Math.floor(x); };
    const ordem = fotos.map((_, i) => i).sort((a, b) => rnd(a + 500) - rnd(b + 500));
    const vez = []; ordem.forEach((i, j) => { vez[i] = j; });
    el.innerHTML = fotos.map((f, i) => {
      const k = Math.floor(i * cel / n), c = k % cols, r = Math.floor(k / cols);   // espalha também quando sobram células
      const x = Math.max(0, Math.min(W - fw, (c + 0.5) * cw - fw / 2 + (rnd(i) - 0.5) * cw * 0.35));
      const y = Math.max(0, Math.min(H - fh, (r + 0.5) * ch - fh / 2 + (rnd(i + 99) - 0.5) * ch * 0.35));
      const rot = ((rnd(i + 199) - 0.5) * 14).toFixed(1);
      const dl = (0.4 + vez[i] * 16 / Math.max(1, n - 1)).toFixed(2);
      return `<span style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${fw.toFixed(0)}px;height:${fh.toFixed(0)}px;transform:rotate(${rot}deg);z-index:${vez[i] + 1}"><i style="--dl:${dl}s;background-image:url('${f}')"></i></span>`;
    }).join('');
  }
  const cloudsNow = () => { if (cur >= 0) { slides[cur].querySelectorAll('.cloud').forEach(c => cloudReady.then(() => layoutCloud(c))); slides[cur].querySelectorAll('.pcloud').forEach(layoutFotos); } };
  addEventListener('resize', () => setTimeout(cloudsNow, 50));
  // se uma fonte terminar de carregar depois, refaz a nuvem com as medidas certas
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { document.querySelectorAll('.cloud').forEach(c => { c.dataset.k = ''; }); cloudsNow(); });

  // navegação
  let cur = -1, auto = false, autoT = null;
  const prog = document.getElementById('progress'), counter = document.getElementById('counter');
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (LITE) {
      if (cur >= 0) slides[cur].querySelectorAll('video').forEach(release); // saiu do vídeo: libera a memória
      mount(i);
    }
    if (cur >= 0) slides[cur].classList.remove('active');
    cur = i;
    const s = slides[cur];
    // ao entrar num slide, ele sempre começa sem nenhum destaque aberto
    s.dataset.spot = ''; s.classList.remove('spoton'); s.querySelectorAll('.spot.on').forEach(e => e.classList.remove('on'));
    s.classList.add('active');
    // reinicia animações
    s.querySelectorAll('.rv,.zoomIn,.frame,.bgimg').forEach(el => { el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; });
    s.querySelectorAll('.sbox-t').forEach(fitText);
    cloudsNow();
    s.querySelectorAll('[data-count]').forEach(el => STILL ? (el.textContent = (el.dataset.pre || '') + (+el.dataset.count).toLocaleString('pt-BR')) : countUp(el));
    const type = s.dataset.type;
    // confete: na Opção 2 só no slide final (nos premiados foi retirado, para ficar mais limpo)
    if (!STILL && (type === 'final' || (!window.O2_SPORTBOX && (type === 'champs' || type === 'team' || type === 'race')))) setTimeout(confetti, 500);
    if (type === 'video') playCurrent(); else stopVideos();
    if (!STILL) playFile(s);
    prog.style.width = ((cur + 1) / slides.length * 100) + '%';
    counter.textContent = `${cur + 1} / ${slides.length}`;
    history.replaceState(null, '', '#' + (cur + 1));
    schedule();
  }
  // destaques (O que vem por aí): "próximo" abre o próximo destaque; depois do último, vai para o slide seguinte.
  // "anterior" volta um destaque; sem destaque aberto, o slide fica como antes e o próximo "anterior" volta de slide.
  function spotStep(dir) {
    const s = slides[cur]; if (!s || STILL) return false;
    const sp = [...s.querySelectorAll('.spot')]; if (!sp.length) return false;
    const k = s.dataset.spot ? +s.dataset.spot : -1, nk = k + dir;
    if (nk < -1 || nk >= sp.length) return false;
    s.dataset.spot = nk;
    sp.forEach((e, i) => e.classList.toggle('on', i === nk));
    s.classList.toggle('spoton', nk >= 0);
    if (nk >= 0) sp[nk].querySelectorAll('h3').forEach(fitText); // título comprido diminui até caber no cartão
    return true;
  }
  const next = () => { if (!spotStep(1)) go(cur + 1); }, prev = () => { if (!spotStep(-1)) go(cur - 1); };

  function schedule() {
    clearTimeout(autoT);
    if (!auto) return;
    const type = slides[cur].dataset.type;
    if (type === 'video' || type === 'vfile') return; // avança quando o vídeo terminar
    const ms = { cover: 7000, numbers: 9000, list: 10000, champs: 9000, race: 12000, team: 8000, divider: 5000, photo: 7000, cloud: 24000, pcloud: 24000, final: 0 }[type] ?? 8000;
    if (ms && cur < slides.length - 1) autoT = setTimeout(next, ms);
  }
  if (video) video.onEnd = () => { if (auto) next(); };

  /* ---------- vídeos em arquivo (slides "vfile") ---------- */
  // ao entrar: começa do início e toca (com som; se o navegador bloquear, toca sem som);
  // ao sair: pausa. O próximo vídeo já vai sendo carregado.
  const files = [...document.querySelectorAll('video.vfull')];
  // vídeo terminou (modo automático) → próximo slide; vale também para vídeos montados depois (modo leve)
  // vídeo terminou → passa sozinho para o próximo slide (sempre, mesmo sem o modo "Auto")
  host.addEventListener('ended', e => { if (e.target.matches('video.vfull') && slides[cur].contains(e.target)) next(); }, true);
  // baixa todos os vídeos em segundo plano, um por vez e na ordem da apresentação,
  // para que estejam inteiros no computador quando chegar a vez de cada um (sem travar)
  let baixando = null; // download em segundo plano em andamento (para poder interromper)
  (async function baixarVideos() {
    if (new URLSearchParams(location.search).has('nofetch')) return; // capturas/PDF: não baixa os vídeos
    // celular/tablet: NÃO baixa tudo antes (guardar ~125 MB de vídeo na memória faz o navegador do celular travar);
    // lá cada vídeo carrega só quando chega a vez dele
    const pouco = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 900 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
    if (pouco) return;
    // ordem: sempre o próximo vídeo a partir do slide atual (se você pular slides, a fila acompanha).
    // O vídeo do slide que está na tela não entra na fila: ele já carrega sozinho, e baixar ele de novo
    // ao mesmo tempo dividiria a internet e faria ele travar.
    const pos = v => slides.findIndex(s => s.contains(v));
    const naTela = v => cur >= 0 && slides[cur].contains(v);
    const dist = v => (pos(v) - Math.max(cur, 0) + slides.length) % slides.length;
    const falta = new Set(files);
    await new Promise(r => setTimeout(r, 1500)); // espera o primeiro slide abrir
    while (falta.size) {
      const fila = [...falta].filter(v => !naTela(v)).sort((a, b) => dist(a) - dist(b));
      if (!fila.length) { await new Promise(r => setTimeout(r, 2000)); continue; }
      const v = fila[0]; falta.delete(v);
      const ctrl = new AbortController(); baixando = { v, ctrl };
      try {
        const blob = await (await fetch(v.getAttribute('src'), { signal: ctrl.signal })).blob();
        const url = URL.createObjectURL(blob);
        // troca para a cópia baixada só se o vídeo não estiver na tela; se estiver, troca quando sair do slide
        if (naTela(v)) v.dataset.blob = url; else v.src = url;
        v.dataset.pronto = '1';
      } catch (e) {
        // interrompido porque um vídeo que ainda não estava pronto entrou na tela: volta para a fila
        // e só continua quando o vídeo da tela já carregou o bastante para tocar até o fim (no máximo 20 s)
        if (ctrl.signal.aborted) {
          falta.add(v);
          for (let k = 0; k < 40; k++) {
            const at = slides[cur] && slides[cur].querySelector('video.vfull');
            if (!at || at.readyState >= 4) break;
            await new Promise(r => setTimeout(r, 500));
          }
        }
        /* sem internet: o vídeo carrega normalmente quando o slide abrir */
      }
      baixando = null;
    }
  })();
  function playFile(s) {
    host.querySelectorAll('video.vfull').forEach(v => {
      if (s.contains(v)) return;
      v.pause();
      if (v.dataset.blob) { v.src = v.dataset.blob; delete v.dataset.blob; } // cópia baixada enquanto ele estava na tela
    });
    const v = s.querySelector('video.vfull');
    // computador: o próximo vídeo já vai carregando. Celular: não (economiza memória)
    const nxt = !LITE && slides[cur + 1] && slides[cur + 1].querySelector('video.vfull');
    if (nxt) nxt.preload = 'auto';
    if (!v) return;
    // vídeo da tela ainda não baixado: para o download de fundo, para ele ter a internet toda
    if (!v.dataset.pronto && baixando && baixando.v !== v) baixando.ctrl.abort();
    if (LITE && !v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; // só agora carrega o vídeo
    // tela cheia de verdade (quando a troca de slide veio de um clique ou tecla)
    if (!document.fullscreenElement && document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => {});
    v.preload = 'auto'; v.muted = false;
    try { v.currentTime = 0; } catch (e) {}
    const p = v.play();
    // só tenta de novo sem som se o navegador bloqueou o som (e o slide ainda está na tela)
    if (p && p.catch) p.catch(err => { if (err && err.name === 'NotAllowedError' && s.classList.contains('active')) { v.muted = true; v.play().catch(() => {}); } });
  }

  /* ---------- vídeos do YouTube (Família AV) ---------- */
  const firstItem = document.querySelector('.vitem.on') || document.querySelector('.vmain[data-yt]');
  let currentVid = firstItem ? firstItem.dataset.yt : 'anim';
  let yt = null, ytLoading = false;
  const ytbox = document.querySelector('.ytbox');
  function loadYT() {
    if (yt || ytLoading) return;
    ytLoading = true;
    const create = () => {
      yt = new YT.Player('ytplayer', {
        host: 'https://www.youtube-nocookie.com', videoId: currentVid,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 },
        events: {
          onReady: e => { if (slides[cur].dataset.type === 'video' && currentVid !== 'anim') e.target.playVideo(); },
          onStateChange: e => { if (e.data === 0 && auto) next(); }
        }
      });
    };
    if (window.YT && YT.Player) return create();
    window.onYouTubeIframeAPIReady = create;
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  }
  function showAnim(on) {
    if (playerEl) playerEl.hidden = !on;
    if (ytbox) ytbox.hidden = on;
  }
  function playCurrent() {
    if (currentVid === 'anim') { showAnim(true); if (yt && yt.pauseVideo) yt.pauseVideo(); if (video) video.play(true); return; }
    showAnim(false); if (video) video.pause();
    if (!yt) loadYT();
    else if (yt.getVideoData && yt.getVideoData().video_id !== currentVid) yt.loadVideoById(currentVid);
    else if (yt.playVideo) yt.playVideo();
  }
  function stopVideos() {
    if (video) video.pause();
    if (yt && yt.pauseVideo) yt.pauseVideo();
  }
  document.querySelectorAll('.vitem').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    document.querySelectorAll('.vitem').forEach(x => x.classList.toggle('on', x === b));
    currentVid = b.dataset.yt;
    playCurrent();
  }));

  const bPlay = document.getElementById('bPlay');
  function toggleAuto() { auto = !auto; bPlay.classList.toggle('on', auto); bPlay.textContent = auto ? '❚❚ Auto' : '▶ Auto'; schedule(); }

  document.getElementById('bNext').onclick = next;
  document.getElementById('bPrev').onclick = prev;
  bPlay.onclick = toggleAuto;
  const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  document.getElementById('bFull').onclick = full;
  // clique no botão "próximo" de um slide, ou em qualquer lugar de um vídeo em tela cheia → próximo slide
  // botão pausar/continuar do vídeo (não passa de slide)
  function togglePause() {
    const v = slides[cur].querySelector('video.vfull'); if (!v) return;
    if (v.paused || v.ended) { v.muted = false; const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }
  const syncPause = e => {
    const v = e.target; if (!v.matches || !v.matches('video.vfull')) return;
    const b = v.parentElement.querySelector('.vpause'); if (!b) return;
    const parado = v.paused || v.ended;
    b.classList.toggle('paused', parado);
    b.innerHTML = parado ? '<i>▶</i><span>Continuar</span>' : '<i>❚❚</i><span>Pausar</span>';
  };
  ['play', 'pause', 'ended'].forEach(ev => host.addEventListener(ev, syncPause, true));
  host.addEventListener('click', e => {
    if (e.target.closest('[data-vpause]')) { e.stopPropagation(); togglePause(); return; }
    if (e.target.closest('[data-next]')) { e.stopPropagation(); next(); return; }
    if (!window.O2_SPORTBOX && e.target.closest('.t-vfile')) next();
  });
  // Opção 2: clique em qualquer lugar da tela vira a página — lado direito avança, lado esquerdo volta
  // celular: tocar no ícone abre/fecha os controles
  document.getElementById('hud').addEventListener('click', e => { if (e.target.id === 'hud') e.currentTarget.classList.toggle('open'); });
  // Opção 2: os botões só aparecem pelos 3 pontinhos; clicar fora (ou deixar o mouse parado) fecha de novo
  if (window.O2_SPORTBOX) addEventListener('click', e => { if (!e.target.closest('#hud')) document.getElementById('hud').classList.remove('open'); }, true);
  if (window.O2_SPORTBOX) addEventListener('click', e => {
    if (e.button !== 0 || e.target.closest('#hud, a, button, input, iframe, .vitem, [data-vpause], [data-next]')) return;
    if (e.clientX >= innerWidth / 2) next(); else prev();
  });

  addEventListener('keydown', e => {
    if (e.key === 'k' || e.key === 'K') { togglePause(); return; } // pausar/continuar o vídeo
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') full();
    else if (e.key === 'p' || e.key === 'P') toggleAuto();
  });

  // toque (celular/tablet)
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) dx < 0 ? next() : prev(); tx = null; });

  // esconde os controles quando o mouse fica parado
  const hud = document.getElementById('hud'); let hT;
  // controles (e o botão de pausar do vídeo) só aparecem quando o mouse se mexe ou a tela é tocada
  function wake() { hud.classList.remove('hide'); document.documentElement.classList.remove('idle'); document.body.style.cursor = ''; clearTimeout(hT); hT = setTimeout(() => { hud.classList.add('hide'); if (window.O2_SPORTBOX && !hud.matches(':hover')) hud.classList.remove('open'); document.documentElement.classList.add('idle'); document.body.style.cursor = 'none'; }, 2500); }
  addEventListener('mousemove', wake); addEventListener('touchstart', wake, { passive: true }); wake(); // no celular: aparece ao tocar

  window.__go = n => go(n - 1);
  // window.START_AT_BEGINNING (definido no HTML): ao atualizar a página, sempre volta ao slide 1
  // ?s=N no endereço abre direto no slide N (útil para testar)
  const sQ = parseInt(new URLSearchParams(location.search).get('s'), 10);
  go(sQ ? sQ - 1 : window.START_AT_BEGINNING ? 0 : (parseInt(location.hash.slice(1), 10) || 1) - 1);
  }
})();
