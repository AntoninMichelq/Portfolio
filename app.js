// La page est complète sans ce fichier : il ajoute la galerie animée, les fenêtres, les données à jour et le bouton « Copier ».
'use strict';
const $ = (id) => document.getElementById(id);
const ANIME = document.documentElement.classList.contains('anime');

// ---------- Fenêtres : détails du code et bande-annonce ----------
const code = $('code'), cinema = $('cinema'), film = $('film');
document.querySelectorAll('.projet summary').forEach((s) => s.addEventListener('click', (e) => {
  e.preventDefault();
  $('code-titre').textContent = s.closest('.projet').querySelector('h2').textContent;
  const liens = [...s.closest('.boutons').querySelectorAll('.second')].map((l) => l.cloneNode(true));
  $('code-corps').replaceChildren(s.nextElementSibling.cloneNode(true), ...liens);
  code.showModal();
}));
$('bande').addEventListener('click', (e) => { e.preventDefault(); if (!film.src) film.src = e.currentTarget.href; cinema.showModal(); film.play().catch(() => {}); });
cinema.addEventListener('close', () => film.pause());
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fermer]')) d.close(); }));

// ---------- Copier l'adresse ----------
$('copier').hidden = false;
$('copier').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('mail').textContent); $('etat').textContent = 'Adresse copiée'; }
  catch { getSelection().selectAllChildren($('mail')); $('etat').textContent = 'Adresse sélectionnée'; }
});

// ---------- GitHub : date de la dernière mise à jour (API publique), gardée une heure ----------
(async () => {
  const CLE = 'gh-repos'; let dates;
  try { const v = JSON.parse(localStorage.getItem(CLE)); if (v && Date.now() - v.at < 36e5) dates = v.dates; } catch {}
  if (!dates) {
    const r = await fetch('https://api.github.com/users/AntoninMichelq/repos?per_page=100');
    if (!r.ok) return;
    dates = Object.fromEntries((await r.json()).map((p) => [p.name, p.pushed_at]));
    try { localStorage.setItem(CLE, JSON.stringify({ at: Date.now(), dates })); } catch {}
  }
  const f = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  document.querySelectorAll('[data-repo]').forEach((el) => { const d = dates[el.dataset.repo]; if (d) el.textContent = 'Mis à jour le ' + f.format(new Date(d)); });
})().catch(() => {});

// ---------- osu! : classement du jour, si api/osu.js a ses identifiants (voir README) ----------
fetch('/api/osu').then((r) => (r.ok ? r.json() : null)).then((o) => {
  if (!o || !o.world || !o.country) return;
  const n = new Intl.NumberFormat('fr-FR');
  $('osu-world').textContent = n.format(o.world); $('osu-country').textContent = n.format(o.country); $('osu-date').textContent = '(classement du jour)';
}).catch(() => {});

// ---------- Galerie ----------
if (ANIME) {
// Particules de chaque arrêt : forme (0 patte, 1 curseur, 2 os, 3 bille, 4 cercle, 5 cube avec des yeux) et teintes.
const MONDES = [[4, '#a9cb8a', '#e9f3dd'], [0, '#d9822b', '#ffc583'], [1, '#dcebc8', '#4f7a43'], [2, '#f7efe2', '#3f958d'], [3, '#ff5268', '#46c4ff', '#ffd24a', '#54dd8c'], [4, '#ffc1d6', '#ffffff'], [5, '#ff6f61', '#22b45c', '#8b5cf6', '#ff9a3d']];
const voyage = $('voyage'), scene = $('scene'), panneaux = [...document.querySelectorAll('.arret')], N = panneaux.length;
MONDES.forEach((m, i) => { m.forme = m[0]; m.teintes = m.slice(1); m.fond = panneaux[i].style.getPropertyValue('--fond').trim(); m.encre = panneaux[i].style.getPropertyValue('--encre').trim(); });
// Les adresses comme /#saccage visent un repère dans le défilement, pas le panneau lui-même.
panneaux.forEach((el, i) => { const h = document.createElement('span'); h.className = 'halte'; h.id = el.id; h.style.top = `calc(${i} * ${CSS.supports('height: 100lvh') ? '100lvh' : '100vh'})`; el.removeAttribute('id'); el.dataset.i = i; voyage.append(h); });
const pas = panneaux.map((el, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', i ? el.querySelector('h2').textContent : 'Accueil'); b.addEventListener('click', () => aller(i)); $('pas').append(b); return b; });
$('commandes').hidden = false;
const aller = (i) => scrollTo({ top: voyage.offsetTop + Math.max(0, Math.min(N - 1, i)) * scene.offsetHeight, behavior: 'smooth' });
document.addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]') || scrollY > voyage.offsetHeight - scene.offsetHeight + 10) return; if (e.key === 'ArrowRight') aller(Math.round(p) + 1); if (e.key === 'ArrowLeft') aller(Math.round(p) - 1); });
let fige = false;
$('pause').addEventListener('click', () => { fige = !fige; $('pause').textContent = fige ? 'Animer' : 'Pause'; });

// Le nom : chaque lettre s'élargit quand le pointeur s'approche.
const lettres = [];
document.querySelectorAll('.accueil h1 span').forEach((s) => { s.replaceChildren(...[...s.textContent].map((c) => { const i = document.createElement('i'); i.textContent = c; lettres.push(i); return i; })); });
document.querySelector('.accueil h1').setAttribute('aria-label', 'Antonin Michel');

// ---------- WebGL ----------
const toile = $('gl'), gl2 = toile.getContext('webgl2', { antialias: true, alpha: false }), gl = gl2 || toile.getContext('webgl', { antialias: true, alpha: false });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a + (b - a) * t, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); };
const debout = () => W < 760 || W < H; // téléphone, ou tablette tenue droite
let p = 0, cible = 0, vite = 0, W = 1, H = 1, D = 1, sx = 0, sy = 0, pointe = { x: -9e3, y: -9e3 };
let dessiner = () => {};
if (gl) {
  scene.classList.add('gl');
  toile.addEventListener('webglcontextlost', () => { scene.classList.remove('gl'); toile.style.display = 'none'; dessiner = () => {}; });
  const prog = (v, f) => { const q = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, 'precision highp float;' + f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(q, o); } gl.bindAttribLocation(q, 0, 'a'); gl.linkProgram(q); if (!gl.getProgramParameter(q, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(q)); const u = {}; for (let i = 0; i < gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(q, i).name; u[n] = gl.getUniformLocation(q, n); } return { q, u }; };
  // Fond : le monde suivant arrive avec un bord liquide.
  const fond = prog('attribute vec2 a; varying vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }',
    `varying vec2 v; uniform vec3 c0,c1; uniform float f,t,vit,asp; uniform vec2 m;
     void main(){ float y=v.y; float onde=(sin(y*5.+t*.7)*.022+sin(y*11.-t*1.1)*.010)*(1.+abs(vit)*3.); float d=v.y-m.y; onde-=exp(-d*d*26.)*.05*exp(-pow(abs(1.-f-m.x)*3.,2.)); float bord=1.12-f*1.24+onde+vit*.12*sin(y*3.14159); float k=smoothstep(bord,bord+.0022,v.x); vec3 c=mix(c0,c1,k); float g=length((v-vec2(.72,.55))*vec2(asp,1.)); c+=(1.-smoothstep(.0,.9,g))*.05; gl_FragColor=vec4(c,1.); }`);
  // Image : plan souple, courbé par le défilement, avec une onde sous le pointeur.
  const plan = prog(`attribute vec2 a; uniform vec2 pos,taille,ecran; uniform float rot,z,courbe,t; uniform vec2 m; uniform float on; varying vec2 v; varying float ombre;
     void main(){ v=a+.5; vec3 q=vec3(a*taille,0.); float r=length(a*taille-(m-pos)); float o=on*exp(-r*r/(taille.y*taille.y*.05))*sin(r*.03-t*5.); q.z+=o*26.; q.z+=courbe*(cos(a.x*3.14159)-.4); ombre=o*.10+courbe*a.x*.0012; float c=cos(rot),s=sin(rot); q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); q.xy+=pos; q.z+=z; float w=1.-q.z/1500.; gl_Position=vec4(q.x/(ecran.x*.5),q.y/(ecran.y*.5),0.,w); }`,
    `varying vec2 v; varying float ombre; uniform sampler2D im; uniform vec2 taille,cov,dec; uniform float r,voile,fl; uniform vec3 fondc;
     void main(){ vec2 q=abs((v-.5)*taille)-taille*.5+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float al=1.-smoothstep(-fl,fl*.5,d); vec3 c=texture2D(im,((v-.5)*cov+.5+dec)*vec2(1.,-1.)+vec2(0.,1.)).rgb; c=mix(c,fondc,voile); c+=ombre; gl_FragColor=vec4(c,1.)*al; }`);
  const om = prog(`attribute vec2 a; uniform vec2 pos,taille,ecran; uniform float rot,z; varying vec2 v; void main(){ v=a*1.4; vec3 q=vec3(a*taille*1.4,0.); float c=cos(rot),s=sin(rot); q=vec3(q.x*c,q.y,-q.x*s); q.xy+=pos+vec2(0.,-taille.y*.07); q.z+=z-20.; float w=1.-q.z/1500.; gl_Position=vec4(q.x/(ecran.x*.5),q.y/(ecran.y*.5),0.,w); }`,
    'varying vec2 v; uniform float f; void main(){ vec2 q=max(abs(v)-.40,0.)/.28; float d=clamp(1.-length(q),0.,1.); gl_FragColor=vec4(0.,.03,.02,1.)*d*d*f; }');
  // Particules : une forme dessinée par monde.
  const grains = prog(`attribute vec4 a; attribute vec3 c; uniform vec2 ecran; uniform float dx,t,dpr; uniform vec2 m; varying vec3 vc; varying float ang; varying float fr;
     void main(){ float pr=a.z; vec2 q=vec2(a.x*ecran.x*.62-dx*ecran.x*(.7+pr*.9), a.y*ecran.y*.62); q.y-=mod(t*(10.+pr*26.)+a.w*400.,ecran.y*1.3); q.y+=step(q.y,-ecran.y*.65)*ecran.y*1.3; q.x+=sin(t*.6+a.w*6.283)*16.*pr; vec2 d=q-m; q+=normalize(d+.01)*exp(-dot(d,d)/26000.)*70.; vc=c; ang=a.w*6.283+t*(a.w-.5)*1.1; fr=pr; gl_Position=vec4(q/(ecran*.5),0.,1.); gl_PointSize=(12.+pr*pr*52.)*dpr; }`,
    `varying vec3 vc; varying float ang; varying float fr; uniform float forme,al;
     float cercle(vec2 q,float r){return length(q)-r;} float ell(vec2 q,vec2 r){return (length(q/r)-1.)*min(r.x,r.y);}
     void main(){ vec2 q=(gl_PointCoord-.5)*2.; q.y=-q.y; float A=forme>4.5?sin(ang)*.4:ang,c=cos(A),s=sin(A); if(forme!=3.) q=mat2(c,s,-s,c)*q; float d; vec3 k=vc;
      if(forme<.5){ d=ell(q-vec2(0.,-.28),vec2(.42,.34)); d=min(d,ell(q-vec2(-.55,.14),vec2(.15,.21))); d=min(d,ell(q-vec2(-.2,.44),vec2(.15,.22))); d=min(d,ell(q-vec2(.2,.44),vec2(.15,.22))); d=min(d,ell(q-vec2(.55,.14),vec2(.15,.21))); }
      else if(forme<1.5){ vec2 e=abs(q)-vec2(.09,.62); d=max(e.x,e.y); }
      else if(forme<2.5){ vec2 e=abs(q); d=max(e.x-.52,e.y-.15); d=min(d,length(e-vec2(.58,.19))-.25); }
      else if(forme<3.5){ d=cercle(q,.86); float l=max(0.,1.-length(q-vec2(-.28,.34))*1.05); k=vc*(.55+.6*l)+pow(l,7.)*.8; }
      else if(forme<4.5) d=abs(cercle(q,.7))-.075;
      else { d=length(max(abs(q)-.42,0.))-.2; vec2 e=vec2(abs(q.x)-.25,q.y-.1); k=mix(vec3(1.),k,smoothstep(.17,.2,length(e))); k=mix(vec3(.16,.06,.27),k,smoothstep(.08,.11,length(e+vec2(0.,.02)))); }
      float f=1.-smoothstep(-.05,.03,d); f*=al*mix(.55,1.,fr); gl_FragColor=vec4(k,1.)*f; }`);
  const tampon = (d, idx) => { const b = gl.createBuffer(), t = idx ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER; gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const plein = tampon(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const n = 28, som = [], ind = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) som.push(x / n - .5, y / n - .5); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; ind.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); }
  const grille = tampon(new Float32Array(som)), indices = tampon(new Uint16Array(ind), true);
  let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const nuees = MONDES.map((m) => { const d = [], q = m.forme === 3 ? 34 : 40; for (let i = 0; i < q; i++) { const c = rgb(m.teintes[i % m.teintes.length]); d.push(alea() * 2 - 1, alea() * 2 - 1, alea(), alea(), ...c); } return { b: tampon(new Float32Array(d)), q }; });
  const texture = (src, film) => { const o = { t: gl.createTexture(), r: 1.6, pret: false }; gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([40, 60, 50])); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); if (gl2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } o.r = im.width / im.height; o.pret = true; }; im.src = src;
    if (film) { const v = document.createElement('video'); v.src = film; v.muted = v.loop = v.playsInline = true; v.preload = 'none'; o.film = v; } return o; };
  // Les plans : ancrés sur le cadre de leur projet, en largeurs de cadre.
  const net = innerWidth > 900 && devicePixelRatio > 1.2, IMAGES = [['img/wonder-zoo.webp', 'img/wonder-nuit.webp', 'img/wonder-aquarium.webp'], [innerWidth < 760 ? 'img/scode-debogueur-mobile.webp' : net ? 'img/scode-debogueur.webp' : 'img/scode-debogueur-1120.webp', 'img/scode-1120.webp'], ['img/saccage.webp'], ['img/suite-de-six.webp'], ['img/osu-trainer.webp'], ['img/tippy-tribe.webp', 'img/tippy-tribu.webp']], FILMS = { 2: 'video/saccage-jeu.mp4', 5: 'video/tippy-tribe.mp4' };
  const plans = IMAGES.flatMap((l, i) => l.map((s, k) => ({ i: i + 1, k, tex: texture(s, !k && FILMS[i]), haut: i === 0 })));
  const cadres = [...document.querySelectorAll('.cadre')]; let boites = [], libre = { y: 0, h: 1 };
  const mesurer = () => { const r = scene.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2); toile.width = W * D; toile.height = H * D; gl.viewport(0, 0, toile.width, toile.height); boites = cadres.map((c) => { let x = c.offsetLeft, y = c.offsetTop; const m = new DOMMatrix(getComputedStyle(c).transform); return { x: x + m.e + c.offsetWidth / 2 - W / 2, y: H / 2 - (y + m.f + c.offsetHeight / 2), w: c.offsetWidth, h: c.offsetHeight }; });
    // Sur téléphone, l'image occupe la place réellement libre au-dessus du titre, et l'éventail celle entre le nom et le texte.
    panneaux.forEach((e) => e.style.setProperty('--w', 118));
    if (debout()) { const haut = document.querySelector('.accueil h1'), bas = document.querySelector('.bas'), y0 = haut.offsetTop + haut.offsetHeight + 14, y1 = bas.offsetTop - 14; libre = { y: H / 2 - (y0 + y1) / 2, h: y1 - y0 };
      cadres.forEach((c, i) => { const t = c.parentElement.querySelector('h2').offsetTop - 16, d = t - 62, b = boites[i], r = i ? 1.6 : 9 / 16; b.h = Math.min(d * .94, i ? (Math.min(W, 900) - 40) / r : H * .46); b.w = b.h * r; b.x = 0; b.y = H / 2 - (62 + d / 2); }); } };
  addEventListener('resize', mesurer); mesurer(); document.fonts?.ready.then(mesurer);
  const attr = (b, q) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, q, gl.FLOAT, false, 0, 0); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  dessiner = (t) => {
    const i0 = Math.min(N - 2, Math.floor(p)), f = borne(p - i0), mx = pointe.x - W / 2, my = H / 2 - pointe.y;
    gl.useProgram(fond.q); attr(plein, 2); gl.uniform3fv(fond.u.c0, rgb(MONDES[i0].fond)); gl.uniform3fv(fond.u.c1, rgb(MONDES[i0 + 1].fond)); gl.uniform1f(fond.u.f, f); gl.uniform1f(fond.u.t, t); gl.uniform1f(fond.u.vit, borne(vite * 9, -1, 1)); gl.uniform1f(fond.u.asp, W / H); gl.uniform2f(fond.u.m, pointe.x / W, 1 - pointe.y / H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const semis = (avant) => { gl.useProgram(grains.q); const c = gl.getAttribLocation(grains.q, 'c'); MONDES.forEach((m, i) => { const e = i - p; if (Math.abs(e) > 1.05) return; gl.bindBuffer(gl.ARRAY_BUFFER, nuees[i].b); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(c); const moitie = Math.floor(nuees[i].q * .7), de = avant ? moitie : 0; gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(c, 3, gl.FLOAT, false, 28, 16); gl.uniform2f(grains.u.ecran, W, H); gl.uniform1f(grains.u.dx, -e); gl.uniform1f(grains.u.t, t); gl.uniform1f(grains.u.dpr, D * (W < 760 ? .62 : 1)); gl.uniform2f(grains.u.m, mx, my); gl.uniform1f(grains.u.forme, m.forme); gl.uniform1f(grains.u.al, borne(1.2 - Math.abs(e))); gl.drawArrays(gl.POINTS, de, avant ? nuees[i].q - moitie : moitie); }); gl.disableVertexAttribArray(c); };
    semis(false);
    const u = doux(p), petit = debout();
    const ordre = plans.map((q) => { const b = boites[q.i - 1], e = q.i - p; let w = b.w, h = q.haut ? b.h : b.w / q.tex.r, x = b.x, y = b.y, z = 0, r = 0;
      if (q.haut) { const c = q.k - 1, ec = petit ? .78 : .92; x += (q.k === 0 ? 0 : q.k === 1 ? 1 : -1) * w * ec; if (q.k) { z = -230; r = q.k === 1 ? -.34 : .34; y += q.k === 1 ? -h * .05 : h * .04; } }
      else if (q.k === 1) { x += w * .2; y += h * .3; z = -240; w *= .9; h *= .9; }
      // Position dans la file, puis position dans l'éventail de l'accueil.
      const X = x + e * W * (e < 0 ? 1.3 : 1), R = r - borne(e, -1.4, 1.4) * .62, Z = z - Math.abs(borne(e, -1.6, 1.6)) * 330;
      if (u >= 1) return { q, w, h, x: X, y, z: Z, r: R, voile: 0 };
      const rang = q.i - 1, seul = q.k === 0, hh = petit ? Math.min(W * .56, libre.h * .92) : Math.min(W * .235, H * .44) * 1.36, hw = hh / (petit ? 1.2 : 1.36), hx = (petit ? -W * .2 : W * .07) + rang * (petit ? W * .108 : W * .076), hy = (petit ? libre.y : -H * .005) + (rang - (petit ? 1 : 2)) * (petit ? hh * .05 : H * .022), hz = 60 - rang * 60;
      const g = rang === 0 ? u : doux(borne(p * 1.25));
      return { q, w: mix(hw, w, g), h: mix(hh, h, g), x: mix(hx, X, g), y: mix(hy, y, g), z: mix(hz, Z, g), r: mix(-.74 + rang * .05, R, g) - (1 - g) * sx * .12, voile: 0, cache: !seul && g < .15, al: seul ? 1 : g };
    }).filter((o) => !o.cache && Math.abs(o.x) - o.w < W * .8).sort((a, b) => a.z - b.z);
    for (const o of ordre) {
      const { q } = o, F = q.tex.film, e = q.i - p;
      if (F) { const voir = Math.abs(e) < .8 && !fige && !cinema.open; if (voir && F.paused) F.play().catch(() => {}); if (!voir && !F.paused) F.pause(); if (voir && F.readyState > 2) { gl.bindTexture(gl.TEXTURE_2D, q.tex.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, F); q.tex.r = F.videoWidth / F.videoHeight; } }
      const x = o.x + sx * (14 + o.z * .03), y = o.y + sy * (10 + o.z * .02), r = o.r + sx * .05;
      gl.useProgram(om.q); attr(grille, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.uniform2f(om.u.pos, x, y); gl.uniform2f(om.u.taille, o.w, o.h); gl.uniform2f(om.u.ecran, W, H); gl.uniform1f(om.u.rot, r); gl.uniform1f(om.u.z, o.z); gl.uniform1f(om.u.f, .42); gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0);
      gl.useProgram(plan.q); gl.uniform2f(plan.u.pos, x, y); gl.uniform2f(plan.u.taille, o.w, o.h); gl.uniform2f(plan.u.ecran, W, H); gl.uniform1f(plan.u.rot, r); gl.uniform1f(plan.u.z, o.z); gl.uniform1f(plan.u.courbe, borne(e, -1, 1) * -90 + borne(vite * 2600, -120, 120)); gl.uniform1f(plan.u.t, t); gl.uniform2f(plan.u.m, mx, my); gl.uniform1f(plan.u.on, 1); gl.uniform1f(plan.u.r, Math.min(o.w, o.h) * .035); gl.uniform1f(plan.u.fl, 1.2 * (1 - o.z / 1500)); gl.uniform1f(plan.u.voile, borne(-o.z / 1500, 0, .3) * .7); gl.uniform3fv(plan.u.fondc, rgb(MONDES[Math.round(p)].fond));
      const a = o.w / o.h, R = q.tex.r, zoom = 1; gl.uniform2f(plan.u.cov, (a > R ? 1 : a / R) * zoom, (a > R ? R / a : 1) * zoom); gl.uniform2f(plan.u.dec, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.tex.t); gl.uniform1i(plan.u.im, 0); gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0);
    }
    semis(true);
  };
} else { const f = () => { W = scene.offsetWidth; H = scene.offsetHeight; }; addEventListener('resize', f); f(); }

// ---------- Boucle ----------
let ici = -1;
const placer = () => {
  const i = Math.round(p);
  panneaux.forEach((el) => { const e = +el.dataset.i - p, loin = Math.abs(e) > 1; el.style.visibility = loin ? 'hidden' : ''; if (loin) return; el.style.transform = `translate3d(${e * W * 1.08}px,0,0)`; el.style.setProperty('--w', mix(118, 58, borne(Math.abs(e) * 1.3))); });
  if (i !== ici) { ici = i; const m = MONDES[i]; scene.style.setProperty('--fond', m.fond); scene.style.setProperty('--encre', m.encre); voyage.style.setProperty('--fond', m.fond); panneaux.forEach((el) => { el.inert = +el.dataset.i !== i; }); pas.forEach((b, k) => b.setAttribute('aria-current', k === i)); }
  const bas = scrollY > voyage.offsetHeight - 60, vert = bas && fin.getBoundingClientRect().top < 30; tete.style.color = vert ? '#eef6e6' : bas ? '#12291d' : MONDES[i].encre; tete.style.background = vert ? '#1f4a36' : bas ? '#f7faf2' : '';
};
const fin = $('contact'), tete = document.querySelector('.tete'); let avant = 0, temps = 3, tx = 0, ty = 0;
const nom = () => { if (p > .9) return; for (const l of lettres) { const r = l.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - pointe.x, (r.top + r.height / 2 - pointe.y) * .8), k = Math.exp(-d * d / 42000); l._w = mix(l._w ?? 92, 92 + k * 52, .14); l._g = mix(l._g ?? 800, 800 + k * 100, .14); l.style.setProperty('--w', l._w.toFixed(1)); l.style.setProperty('--g', l._g.toFixed(0)); } };
const lire = () => { cible = borne((scrollY - voyage.offsetTop) / Math.max(1, scene.offsetHeight), 0, N - 1); };
const pasDeTemps = (ms) => { const dt = Math.min(50, ms - avant || 16); avant = ms; lire(); const v = mix(p, cible, 1 - Math.exp(-dt / 95)); vite = mix(vite, (v - p) / dt * 16, .3); p = Math.abs(cible - v) < .0004 ? cible : v; sx = mix(sx, tx, .07); sy = mix(sy, ty, .07); placer(); if (!fige) temps += dt / 1000; if (scrollY < voyage.offsetHeight) { nom(); dessiner(temps); } };
const boucle = (ms) => { pasDeTemps(ms); if (!window.ARRET) requestAnimationFrame(boucle); };
window.IMAGE = (q, ms = 3000) => { p = cible = q; placer(); dessiner(ms / 1000); };
addEventListener('pointermove', (e) => { pointe = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { pointe = { x: -9e3, y: -9e3 }; });
// Glisser à la souris ou au doigt pour passer au projet suivant.
let prise = null; toile.addEventListener('pointerdown', (e) => { prise = e.clientX; }); addEventListener('pointerup', (e) => { if (prise === null) return; const d = e.clientX - prise; prise = null; if (Math.abs(d) > 50) aller(Math.round(cible) + (d < 0 ? 1 : -1)); });
requestAnimationFrame(boucle);
if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
