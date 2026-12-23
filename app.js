import {chapters} from './historia.js';
import {ficha} from './ficha.js';
import {site} from './config.js';
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let index = 0, spinning = true, guided = false, guideTimer, voiceToken = 0, sceneApi, voice = null;
const speakable = !!window.speechSynthesis && 'SpeechSynthesisUtterance' in window;

// Ambientación libre de cada época (recreación visual y sonora, no dato histórico).
// cam/look: plano de cámara en escritorio · pad: [tónica Hz, brillo Hz] del piano · menor: tonalidad menor.
// Ambientaciones disponibles (recreación visual y sonora libre, no dato histórico).
// Cada hito de historia.js elige una con su campo «mood». cam/look: plano de cámara · pad: [tónica Hz, brillo Hz] del piano.
export const PRESETS = {
  origen: {sepia:.6, sat:.8,  bright:1.02, sky:0xffd9a8, ground:0x2b2a33, sun:0xffd2a0, sunI:2.3, fill:0x8a7a6a, fillI:.8,  win:0xffb35c, winI:.55, flicker:.05, net:0,   netColor:0xd9a36b, pulse:0,   rain:0, dust:0xe8c99a, cam:[5,3.8,7.2],    look:[0,.35,0], pad:[110,620],brick:0xc19a6b},
  red: {sepia:.45,sat:.85, bright:1.03, sky:0xffe2b5, ground:0x2b2a33, sun:0xffdcb0, sunI:2.3, fill:0x8a8aa0, fillI:1,   win:0xffc46b, winI:.95, flicker:.02, net:.7,  netColor:0xe8a060, pulse:.35, rain:0, dust:0xf0d2a6, cam:[6.6,2.3,4.2],  look:[0,.5,0],  pad:[123.47,700],brick:0xc19a6b},
  sistema: {sepia:.32,sat:.9,  bright:1.03, sky:0xfff0c8, ground:0x2a2f3a, sun:0xfff0cf, sunI:2.4, fill:0x7f9ac0, fillI:1.2, win:0xffd27a, winI:1.05,flicker:.01, net:1,   netColor:0xe8be80, pulse:.6,  rain:0, dust:0xf2dcb0, cam:[-5.6,3.1,6],   look:[0,.4,0],  pad:[130.81,820],brick:0xc19a6b},
  conflicto: {menor:1, sepia:.5, sat:.35, bright:.85,  sky:0x9a8f86, ground:0x1a1c22, sun:0xb0a090, sunI:1.1, fill:0x405070, fillI:.7,  win:0xff9a40, winI:.35, flicker:.35, net:.35, netColor:0x8a7a6a, pulse:.08, rain:0, dust:0x9a8a7a, cam:[3.2,1.3,5.2],  look:[0,.6,0],  pad:[98,380],brick:0x9c7b58},
  inundacion: {menor:1, sepia:.1, sat:.45, bright:.9,   sky:0x7f98b0, ground:0x15202c, sun:0x9fb6cc, sunI:1.3, fill:0x5f86b8, fillI:1.4, win:0xcfe0ff, winI:.25, flicker:.08, net:.4,  netColor:0x77b8c5, pulse:.1,  rain:1, dust:0xa9c4d8, cam:[.5,5.4,6.4],   look:[0,.2,0],  pad:[103.83,450],brick:0xc19a6b},
  renacimiento: {sepia:0,  sat:1,   bright:1.05, sky:0xffefdc, ground:0x263957, sun:0xfff2e0, sunI:2.6, fill:0x7bafff, fillI:1.4, win:0xfff1d6, winI:.6,  flicker:0,   net:.55, netColor:0xd5b68b, pulse:.3,  rain:0, dust:0xffe8c8, cam:[-6,2.6,5.2],   look:[0,.4,0],  pad:[146.83,1100],brick:0xc19a6b,verde:1},
  digital: {sepia:0,  sat:1.15,bright:1,    sky:0x9fb4ff, ground:0x0d1830, sun:0xc0d0ff, sunI:1.2, fill:0x5f8cff, fillI:2,   win:0x9ff0ff, winI:1.6, flicker:0,   net:1,   netColor:0xdbf266, pulse:1.2, rain:0, dust:0xdbf266, cam:[4.6,2,6.2],    look:[0,.5,0],  pad:[164.81,1500],brick:0xb8956c,verde:1},
  futuro: {sepia:0,  sat:1.25,bright:1.05, sky:0xb9c8ff, ground:0x101a3a, sun:0xd0dcff, sunI:1.4, fill:0xa3bfff, fillI:2.2, win:0xc8d8ff, winI:1.9, flicker:0,   net:1,   netColor:0xa3bfff, pulse:1.8, rain:0, dust:0xa3bfff, cam:[0,6.8,7.6],    look:[0,.3,0],  pad:[174.61,1900],brick:0xb8956c,verde:1}
};
const PRESET_ORDER = Object.keys(PRESETS);
const moodOf = i => PRESETS[chapters[i]?.mood] || PRESETS[PRESET_ORDER[Math.round(i/Math.max(1, chapters.length-1)*(PRESET_ORDER.length-1))]];

/* ---------- Música de ambiente ----------
   «musica» en config.js: ruta de una pista en bucle, 'piano' (generado aquí) o false (solo narración).
   Piano suave y espaciado, con silencios entre notas: sin tonos continuos, zumbidos ni efectos electrónicos.
*/
const ACORDES = {mayor:[[0, 7, 12, 16], [-3, 4, 9, 12], [5, 9, 12, 17], [-5, 2, 7, 11]], menor:[[0, 7, 12, 15], [-4, 3, 8, 12], [3, 7, 10, 15], [-2, 5, 10, 14]]};
const PATRON = [0, 1, 2, 3, null, 2, 1, null], PULSO = .66;
const audio = {
  ctx:null, on:true, duck:false, notas:{}, paso:0, proximo:0,
  init(){
    if (site.musica === false) return; if (this.ctx) { this.ctx.resume?.(); return; } if (!this.on) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) { this.on = false; return; }
    const ctx = this.ctx = new C();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.connect(ctx.destination);
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(comp);
    this.filter = ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 1800; this.filter.Q.value = .3; this.filter.connect(this.master);
    // Resonancia de sala
    const n = Math.round(ctx.sampleRate*2), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let k = 0; k < n; k++) { y += ((Math.random()*2-1)-y)*.25; d[k] = y*Math.exp(-3.2*k/ctx.sampleRate)*Math.min(1, k/400); } }
    const sala = ctx.createConvolver(); sala.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .3; this.filter.connect(sala); sala.connect(wet); wet.connect(this.master);
    this.proximo = ctx.currentTime+.8;
    if (typeof site.musica === 'string' && site.musica !== 'piano') this.pista(site.musica); else this.piano();
    this.mood(index); this.level();
  },
  piano(){ this.conPiano = true; setInterval(() => this.tocar(), 200); },
  // Pista grabada en bucle exacto; se recortan los graves que los altavoces de las gafas no reproducen
  async pista(url){
    try {
      const buf = await this.ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()), s = this.ctx.createBufferSource();
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
      s.buffer = buf; s.loop = true; const dur = Math.floor(buf.duration), ini = Math.min(.025, buf.duration-dur); s.loopStart = ini; s.loopEnd = ini+dur;
      s.connect(hp); hp.connect(this.master); s.start(0, ini);
    } catch { this.piano(); }
  },
  level(){ if (!this.ctx) return; this.master.gain.setTargetAtTime(!this.on ? 0 : this.duck ? .16 : .5, this.ctx.currentTime, .6); },
  setDuck(v){ this.duck = v; this.level(); },
  mood(i){ if (this.ctx) this.filter.frequency.setTargetAtTime(Math.max(1300, moodOf(i).pad[1]*1.6), this.ctx.currentTime, 1.2); },
  // Una nota de piano con sordina: armónicos que se apagan solos, los agudos antes que los graves
  nota(f, t, v){
    const ctx = this.ctx, key = Math.round(f*10), sr = 22050; let buf = this.notas[key];
    if (!buf) {
      buf = this.notas[key] = ctx.createBuffer(1, sr*3.2, sr); const d = buf.getChannelData(0), N = d.length;
      for (let h = 1; h <= 5; h++) {
        const w = 2*Math.PI*f*h*Math.sqrt(1+.0004*h*h)/sr, a = [0, 1, .38, .16, .07, .03][h], c = (1+.75*h)/sr;
        for (let k = 0; k < N; k++) d[k] += a*Math.exp(-c*k)*(Math.sin(w*k)+.6*Math.sin(w*1.0009*k));
      }
      for (let k = 0; k < N; k++) d[k] *= .5*Math.min(1, k/260)*Math.min(1, (N-k)/2600);
    }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = v; s.connect(g); g.connect(this.filter); s.start(t);
  },
  tonica(i){ return moodOf(i).pad[0]*2; },
  acorde(i, n){ const a = ACORDES[moodOf(i).menor ? 'menor' : 'mayor']; return a[n%a.length]; },
  tocar(){
    if (!this.on || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (this.proximo < now) this.proximo = now+.05;
    while (this.proximo < now+.5) {
      const k = this.paso%PATRON.length, g = PATRON[k];
      if (g !== null) this.nota(this.tonica(index)*2**(this.acorde(index, Math.floor(this.paso/PATRON.length))[g]/12), this.proximo+Math.random()*.03, (k ? .2 : .3)*(.8+Math.random()*.3));
      this.paso++; this.proximo += PULSO;
    }
  },
  // Cambio de época: acorde arpegiado en la nueva tonalidad
  whoosh(i){
    if (!this.ctx || !this.on || !this.conPiano) return; const t = this.ctx.currentTime+.05;
    this.acorde(i, 0).forEach((st, k) => this.nota(this.tonica(i)*2**(st/12), t+k*.11, .24)); this.paso = PATRON.length; this.proximo = t+2.4;
  }
};

/* ---------- Voz y subtítulos ---------- */
function pickVoice(){
  const all = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  const score = v => (/es[-_]ES/i.test(v.lang) ? 2 : 0) + (/(natural|neural|premium|enhanced|mejorad|google|m[oó]nica|elvira|dalia|luc[ií]a)/i.test(v.name) ? 3 : 0);
  return all.sort((a, b) => score(b) - score(a))[0] || null;
}
if (speakable) { voice = pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', () => { voice = pickVoice(); }); }
function showCaption(text){ const c = $('caption'); c.textContent = text; c.classList.add('on'); sceneApi?.caption(text); }
function hideCaption(){ $('caption').classList.remove('on'); sceneApi?.caption(''); }
// Narración grabada (assets/voz): se usa donde el navegador no tiene síntesis de voz (p. ej. Meta Quest)
let narrAudio = null, tiempos = {};
fetch('assets/voz/tiempos.json').then(r => r.ok ? r.json() : {}).then(j => { tiempos = j || {}; }).catch(() => {});
function unlockNarration(){
  if (narrAudio) return; narrAudio = new Audio(); narrAudio.preload = 'auto';
  narrAudio.src = 'assets/voz/silencio.mp3'; narrAudio.play().catch(() => {});
}
const useFiles = c => !!tiempos[c.year] && (!speakable || site.narracion === 'archivos');
function stopVoice(){ voiceToken++; clearTimeout(guideTimer); if (speakable) speechSynthesis.cancel();
  if (narrAudio) { narrAudio.onended = narrAudio.ontimeupdate = narrAudio.onerror = null; narrAudio.pause(); } $('voice').textContent = 'Escuchar relato'; hideCaption(); audio.setDuck(false); }
function narrate(){
  const c = epi ? PIEZA_EPI : chapters[index];
  stopVoice(); const token = voiceToken;
  // Frase a frase: permite subtítulos y evita que Chrome corte las locuciones largas
  const parts = c.voice.split(/(?<=[.!?])\s+/); let k = 0;
  const done = () => {
    if (token !== voiceToken) return; hideCaption(); audio.setDuck(false); $('voice').textContent = 'Escuchar relato';
    if (epi) { guideTimer = setTimeout(mostrarColofon, 900); return; }
    if (guided) guideTimer = setTimeout(() => { if (index < chapters.length-1) setChapter(index+1, true); else startEpilogue(); }, 1400);
  };
  const step = () => {
    if (token !== voiceToken) return; if (k >= parts.length) return done();
    const text = parts[k++]; showCaption(text);
    if (!speakable || textOnly) { guideTimer = setTimeout(step, Math.max(2600, text.length*62)); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; if (voice) u.voice = voice; u.rate = .95;
    u.onend = () => setTimeout(step, 180);
    u.onerror = e => { if (token !== voiceToken || e.error === 'interrupted' || e.error === 'canceled') return; guideTimer = setTimeout(step, text.length*62); };
    speechSynthesis.speak(u);
  };
  $('voice').textContent = 'Detener relato'; audio.setDuck(true);
  let textOnly = false;
  if (useFiles(c)) {
    unlockNarration(); const starts = tiempos[c.year]; let shown = -1;
    const fallback = () => { if (token !== voiceToken) return; textOnly = true; k = 0; step(); };
    narrAudio.onended = () => { if (token === voiceToken) done(); };
    narrAudio.onerror = fallback;
    narrAudio.ontimeupdate = () => {
      if (token !== voiceToken) return; let n = 0;
      let st = starts;
      if (!Array.isArray(st)) { // grabación propia sin tiempos: reparto proporcional a la longitud de cada frase
        const tot = parts.reduce((a, p) => a+p.length, 0), dur = narrAudio.duration || 1; let acc = 0;
        st = parts.map(p => { const v = acc/tot*dur; acc += p.length; return v; });
      }
      while (n+1 < st.length && narrAudio.currentTime >= st[n+1]) n++;
      if (n !== shown) { shown = n; showCaption(parts[n] || ''); }
    };
    narrAudio.src = 'assets/voz/'+c.year.toLowerCase()+'.mp3'; narrAudio.play().catch(fallback);
    return;
  }
  step();
}
function stopGuide(){ guided = false; stopVoice(); if (epi) mostrarColofon(); $('auto').textContent = 'Visita guiada'; $('progress').classList.remove('on'); sceneApi?.update(); }
function startGuide(){ guided = true; $('auto').textContent = 'Detener visita'; $('progress').classList.add('on'); setChapter(0, true); }

/* ---------- Epílogo: regreso al presente y colofón ---------- */
let epi = false, colofon = false;   // epi: cierre en curso · colofon: panel final a la vista
const EPI = site.epilogo || null, PIEZA_EPI = EPI && {year:'EPILOGO', voice:EPI.voz};
const HOY = Math.max(0, EPI ? chapters.findIndex(c => c.year === EPI.escena) : 0);
const escenaIdx = () => epi ? HOY : index;   // época que se ve: durante el epílogo, el presente del edificio
function startEpilogue(){
  if (!EPI) return stopGuide(); if (epi) return;
  stopVoice(); guided = false; $('auto').textContent = 'Visita guiada'; $('progress').classList.remove('on');
  epi = true; colofon = false; pintarEpoca(HOY); $('next').disabled = true;
  $('tag').textContent = 'EPÍLOGO'; animateYear(chapters[index].year, 'HOY'); $('title').textContent = 'El edificio sigue ahí'; $('body').textContent = EPI.voz; $('note').textContent = site.aviso; $('source').hidden = true;
  if (!enGafas) $('view').scrollIntoView({behavior:reduceMotion ? 'auto' : 'smooth', block:'center'});
  replay($('chapter'), 'swap'); replay($('flash'), 'go'); audio.whoosh(HOY); sceneApi?.burst(); sceneApi?.update(); sceneApi?.epilogo(1);
  const token = voiceToken; guideTimer = setTimeout(() => { if (epi && token === voiceToken) narrate(); }, reduceMotion ? 300 : 2200);   // primero vuelve la imagen, después la voz
}
function mostrarColofon(){
  if (!epi || colofon) return; colofon = true; sceneApi?.epilogo(2); if (!enGafas) abrirColofonWeb();
}
function abrirColofonWeb(){ $('epilogo').hidden = false; decodificar(site.titulo.join(' ').replace(/\.$/, ''), t => { $('epi-titulo').textContent = t; }, 1300); ($('epi-cta') || $('epi-inicio')).focus({preventScroll:true}); }
function salirEpilogo(){ if (!epi) return; epi = colofon = false; $('epilogo').hidden = true; $('source').hidden = false; sceneApi?.epilogo(0); }
// Mismo efecto de decodificación que el año «FUTURO»
function decodificar(texto, pinta, ms){
  if (reduceMotion) return pinta(texto); const g = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', t0 = performance.now();
  const tick = () => { const p = Math.min(1, (performance.now()-t0)/ms), n = Math.floor(p*texto.length); pinta(p < 1 ? [...texto].map((ch, i) => i < n || ch === ' ' ? ch : g[Math.random()*g.length|0]).join('') : texto); if (p < 1) setTimeout(tick, 45); }; tick();
}
if (EPI) {
  $('epi-titulo').textContent = site.titulo.join(' ').replace(/\.$/, ''); $('epi-rigor').textContent = EPI.rigor; $('epi-aviso').textContent = site.avisoLargo.split('. ')[0]+'.';
  for (const [rol, quien, detalle] of EPI.creditos) { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = rol; b.textContent = quien; if (detalle) { const m = document.createElement('small'); m.textContent = detalle; b.append(m); } d.append(a, b); $('epi-creditos').append(d); }
  const fuerte = document.createElement('b'); fuerte.textContent = EPI.cierre[1]; $('epi-cierre').append(EPI.cierre[0], fuerte);
  if (EPI.cta?.url) { $('epi-cta').href = EPI.cta.url; $('epi-cta').textContent = EPI.cta.texto; $('epi-qr').querySelector('img').src = 'assets/qr-contacto.svg'; $('epi-qr').querySelector('img').alt = 'Código QR para abrir '+EPI.cta.url; $('epi-qr').querySelector('figcaption').textContent = EPI.qrTexto; } else { $('epi-cta').remove(); $('epi-qr').remove(); }
  $('epi-inicio').onclick = () => { setChapter(0); $('splash').classList.remove('hide'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('epilogo').hidden) setChapter(index); });
}

/* ---------- Transiciones del panel ---------- */
let yearAnim;
function animateYear(from, to){
  cancelAnimationFrame(yearAnim); const el = $('year');
  if (reduceMotion || from === to) { el.textContent = to; return; }
  const a = parseInt(from, 10), b = parseInt(to, 10), t0 = performance.now();
  if (!isNaN(a) && !isNaN(b)) {
    const tick = now => { const p = Math.min(1, (now-t0)/800), e = 1-Math.pow(1-p, 3); el.textContent = Math.round(a+(b-a)*e); if (p < 1) yearAnim = requestAnimationFrame(tick); };
    yearAnim = requestAnimationFrame(tick);
  } else {
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const tick = now => {
      const p = Math.min(1, (now-t0)/700), fixed = Math.floor(p*to.length);
      el.textContent = to.split('').map((ch, i) => i < fixed ? ch : glyphs[Math.random()*glyphs.length|0]).join('');
      if (p < 1) yearAnim = requestAnimationFrame(tick); else el.textContent = to;
    };
    yearAnim = requestAnimationFrame(tick);
  }
}
function replay(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------- Recreaciones de época (imágenes generadas con IA, siempre etiquetadas) ---------- */
let bdFront = 'bd-a', enGafas = false;   // enGafas: sesión inmersiva activa (el vídeo lo pinta la escena 3D)
function setBackdrop(c){
  const label = $('bd-label'), v = $('bd-v'); v.classList.remove('on');
  if (!c.video || reduceMotion) v.pause();
  if (!c.imagen) { for (const id of ['bd-a', 'bd-b']) $(id).classList.remove('on'); label.hidden = true; return; }
  const next = bdFront === 'bd-a' ? 'bd-b' : 'bd-a', img = $(next);
  img.onload = () => { img.classList.add('on'); $(bdFront).classList.remove('on'); bdFront = next; };
  img.src = c.imagen; label.hidden = false;
  if (c.video && !reduceMotion && !enGafas) { v.onplaying = () => { if (chapters[index] === c) v.classList.add('on'); }; v.src = c.video; v.play().catch(() => {}); }
}
const avisoDe = c => c.imagenAviso || site.avisoIA;
function openLightbox(){
  const c = chapters[escenaIdx()]; if (!c.imagen) return;
  const lv = $('lb-v'); lv.hidden = !c.pelicula; $('lb-img').hidden = !!c.pelicula; if (c.pelicula) { lv.src = c.pelicula; lv.play().catch(() => {}); }
  $('lb-img').src = c.imagen; $('lb-img').alt = c.imagenPie; $('lb-cap').textContent = c.year+' · '+c.imagenPie; $('lb-ia').textContent = avisoDe(c);
  $('lightbox').hidden = false; $('lb-close').focus();
}
function closeLightbox(){ $('lb-v').pause(); $('lightbox').hidden = true; $('bd-label').focus(); }

// Color, filtro, fondo y música de una época
function pintarEpoca(i){
  const c = chapters[i], m = moodOf(i), root = document.documentElement.style;
  root.setProperty('--accent', c.color); root.setProperty('--sepia', m.sepia); root.setProperty('--sat', m.sat); root.setProperty('--bright', m.bright);
  setBackdrop(c); audio.mood(i);
}
function setChapter(i, read = false){
  salirEpilogo();
  const prev = index; index = Math.max(0, Math.min(chapters.length-1, i)); const c = chapters[index];
  stopVoice();
  pintarEpoca(index);
  for (const key of ['tag', 'title', 'body', 'note']) $(key).textContent = c[key];
  animateYear(chapters[prev].year, c.year);
  $('source').href = c.source; $('range').value = index; $('count').textContent = (index+1)+' / '+chapters.length;
  $('prev').disabled = index === 0; const fin = index === chapters.length-1; $('next').disabled = fin && !EPI; $('next').textContent = fin && EPI ? 'Finalizar visita' : 'Siguiente →'; $('next').classList.toggle('fin', fin && !!EPI);
  [...$('ticks').children].forEach((el, k) => el.classList.toggle('active', k === index));
  $('progress').firstElementChild.style.width = ((index+1)/chapters.length*100)+'%';
  if (prev !== index || read) { replay($('chapter'), 'swap'); replay($('flash'), 'go'); audio.whoosh(index); sceneApi?.burst(); }
  sceneApi?.update();
  if (read || guided) narrate();
}

/* ---------- Textos del edificio desde config.js ---------- */
function applySite(){
  const t = site.titulo, credits = site.creditos.map(([rol, quien]) => rol+': '+quien).join(' · ');
  const roles = site.creditos.filter(([, quien]) => quien === site.derechos.titular).map(([rol]) => rol.toLowerCase()).join(', ');
  const otros = site.creditos.filter(([, quien]) => quien !== site.derechos.titular).map(([rol, quien]) => rol+': '+quien+'. ').join('');
  const text = {lugarPeriodo:[site.lugar, site.periodo].join(' · '),
    sigla:site.marca.sigla, nombre:site.marca.nombre, kicker:(site.lugar+' · '+site.periodo).toUpperCase(),
    subtitulo:site.subtitulo, expTitulo:site.expediente.titulo, expPie:site.expediente.pie,
    presenta:site.presenta ? site.presenta+' presenta' : '', autor:site.autor ? 'una experiencia de '+site.autor : '',
    copy:'© '+site.derechos.anio+' · Todos los derechos reservados · '+site.aviso,
    derechos:'© '+site.derechos.anio+' '+site.derechos.titular+(roles ? ' ('+roles+')' : '')+'. '+otros+'Todos los derechos reservados. Queda prohibida la reproducción, distribución, comunicación pública o transformación, total o parcial, de esta experiencia, su código, textos, diseño y concepto sin autorización previa y por escrito del titular. '+site.avisoLargo+' Las marcas y fuentes citadas pertenecen a sus respectivos titulares.'};
  document.querySelectorAll('[data-s]').forEach(el => {
    const k = el.dataset.s;
    if (k === 'titulo') { el.textContent = t[0]+' '; const em = document.createElement('em'); em.textContent = t[1]; el.append(em); }
    else el.textContent = text[k] ?? '';
  });
  document.title = site.tituloPestana;
  if (!site.marca.sigla) document.querySelector('.brand b').remove();
  for (const [name, content] of [['author', site.autor], ['copyright', '© '+site.derechos.anio+' '+site.derechos.titular]]) { const m = document.createElement('meta'); m.name = name; m.content = content; document.head.append(m); }
  const notes = $('bp-notes'); const head = document.createElement('b'); head.textContent = 'PLANO CONCEPTUAL · VISTA CENITAL'; notes.append(head);
  for (const l of site.plano.lineas) { const sp = document.createElement('span'); sp.textContent = l; notes.append(sp); }
  const av = document.createElement('em'); av.textContent = site.plano.aviso; notes.append(av);
  if (site.expediente.mapa) $('map-link').href = 'https://www.openstreetmap.org/search?query='+encodeURIComponent(site.expediente.mapa); else $('map-link').remove();
  if (!ficha.length) $('dossier-section').remove();
  $('range').max = chapters.length-1;
}
applySite();

function avanzar(){ if (index === chapters.length-1 && EPI) { audio.init(); unlockNarration(); startEpilogue(); } else setChapter(index+1); }
chapters.forEach((c, i) => { const b = document.createElement('button'); b.textContent = c.year; b.onclick = () => setChapter(i); $('ticks').append(b); });
$('range').oninput = e => setChapter(+e.target.value);
$('prev').onclick = () => setChapter(index-1); $('next').onclick = avanzar;
$('voice').onclick = () => { audio.init(); unlockNarration(); if ($('voice').textContent === 'Detener relato') stopGuide(); else narrate(); };
$('auto').onclick = () => { audio.init(); unlockNarration(); if (guided) stopGuide(); else startGuide(); };
$('spin').onclick = () => { spinning = !spinning; $('spin').textContent = spinning ? 'Pausar giro' : 'Reanudar giro'; };
$('reset').onclick = () => sceneApi?.reset();
$('bd-label').onclick = openLightbox; $('lb-close').onclick = closeLightbox;
$('lightbox').onclick = e => { if (e.target.id === 'lightbox') closeLightbox(); };
$('sound').onclick = () => { audio.on = !audio.on; $('sound').textContent = 'Sonido: '+(audio.on ? 'sí' : 'no'); $('sound').setAttribute('aria-pressed', audio.on); if (audio.on) audio.init(); audio.level(); };
if (site.qr?.url) { const q = $('splash-qr'), im = q.querySelector('img'); im.src = 'assets/qr.svg'; im.alt = 'Código QR para abrir '+site.qr.url; q.querySelector('figcaption').textContent = site.qr.texto; q.hidden = false; }
function closeSplash(){ $('splash').classList.add('hide'); audio.init(); }
$('start-guided').onclick = () => { unlockNarration(); closeSplash(); startGuide(); };
$('start-free').onclick = () => { unlockNarration(); closeSplash(); setChapter(index); };
document.addEventListener('keydown', e => {
  if (!$('lightbox').hidden) { if (e.key === 'Escape') closeLightbox(); return; }
  if (!$('splash').classList.contains('hide') || !$('epilogo').hidden) return;
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight') setChapter(index+1); else if (e.key === 'ArrowLeft') setChapter(index-1);
});
// Expediente con datos públicos
for (const f of ficha) {
  const card = document.createElement('div'); card.className = 'dossier-card';
  const k = document.createElement('span'); k.textContent = f.k; const v = document.createElement('p'); v.textContent = f.v;
  const links = document.createElement('div'); links.className = 'dossier-src';
  for (const [name, url] of f.src) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name+' ↗'; links.append(a); }
  card.append(k, v, links); $('dossier').append(card);
}
let planMode = false;
$('plan').onclick = () => {
  planMode = !planMode; $('plan').textContent = planMode ? 'Volver a la maqueta' : 'Modo plano'; $('plan').setAttribute('aria-pressed', planMode);
  document.querySelector('.stage').classList.toggle('bp', planMode); replay($('flash'), 'go'); audio.whoosh(index); sceneApi?.blueprint(planMode);
};
setChapter(0);

// Gafas: la portada ofrece directamente la entrada inmersiva (la web plana queda como alternativa)
const xrMsg = t => { $('splash-msg').textContent = t; };
function modoGafas(){ document.body.classList.add('gafas'); $('splash-xr').hidden = false; $('start-free').textContent = 'Ver como página web'; }
if (/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) modoGafas();

try { const THREE = await import('./lib/three.module.min.js'); init3D(THREE); }
catch (e) { $('status').textContent = 'Visor 3D no disponible: se mantiene la línea temporal, el relato y la ilustración conceptual. '+e.message; xrMsg('No se ha podido cargar el visor 3D. Recarga la página.'); }

function init3D(T){
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8)); renderer.xr.enabled = true; renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace; $('view').append(renderer.domElement); $('view').querySelector('.fallback').style.display = 'none';
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, .05, 60); camera.position.set(5, 3.8, 7.2); camera.lookAt(0, .35, 0);
  const hemi = new T.HemisphereLight(0xffebce, 0x263957, 2.1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe6c6, 2.4); sun.position.set(4, 8, 5); scene.add(sun);
  const fill = new T.DirectionalLight(0x7bafff, 1.5); fill.position.set(-5, 3, -4); scene.add(fill);

  // Textura de brillo reutilizable (partículas, pulsos, núcleo)
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d');
  const grad = gx.createRadialGradient(32, 32, 0, 32, 32, 32); grad.addColorStop(0, '#fff'); grad.addColorStop(.25, 'rgba(255,255,255,.6)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  gx.fillStyle = grad; gx.fillRect(0, 0, 64, 64); const glowTex = new T.CanvasTexture(gc);

  const world = new T.Group(); scene.add(world); const building = new T.Group(); world.add(building); let angle = .45;
  const brick = new T.MeshStandardMaterial({color:0xc19a6b, roughness:.85});
  const trim = new T.MeshStandardMaterial({color:0xd9b48a, roughness:.78});
  const roof = new T.MeshStandardMaterial({color:0x735b55, roughness:.9});
  const glass = new T.MeshStandardMaterial({color:0x162b42, metalness:.2, roughness:.4, emissive:0xffb35c, emissiveIntensity:.5});
  const lines = new T.LineBasicMaterial({color:0xe9c99f, transparent:true, opacity:.38});
  const accent = new T.MeshBasicMaterial({color:chapters[0].color});
  function mesh(g, m, x, y, z, parent = building, edge = true){ const o = new T.Mesh(g, m); o.position.set(x, y, z); parent.add(o); if (edge) o.add(new T.LineSegments(new T.EdgesGeometry(g), lines)); return o; }
  function box(w, h, d, x, y, z, m, parent = building, edge = true){ return mesh(new T.BoxGeometry(w, h, d), m, x, y, z, parent, edge); }
  function nave(x, w, d, h){
    box(w, h, d, x, h/2, 0, brick);
    const shape = new T.Shape(); shape.moveTo(-w/2, 0); shape.lineTo(0, .72); shape.lineTo(w/2, 0); shape.closePath();
    const g = new T.ExtrudeGeometry(shape, {depth:d+.08, bevelEnabled:false}); g.translate(0, 0, -d/2-.04); mesh(g, roof, x, h, 0);
    for (const z of [-d/2-.025, d/2+.025]) {
      for (let k = 0; k < site.maqueta.ventanasFrente; k++) { const xx = x-w/2+.31+k*(w-.62)/Math.max(1, site.maqueta.ventanasFrente-1); box(.33, .86, .075, xx, h*.56, z, trim); box(.24, .74, .085, xx, h*.56, z, glass); box(.028, .72, .095, xx, h*.56, z, trim); box(.24, .025, .095, xx, h*.56, z, trim); }
      box(w, .075, .08, x, h-.12, z, trim); box(w, .08, .08, x, .13, z, trim);
    }
    for (const sx of [-1, 1]) for (let k = 0; k < site.maqueta.ventanasLado; k++) { const z = -d/2+.35+k*(d-.7)/Math.max(1, site.maqueta.ventanasLado-1); box(.07, .82, .39, x+sx*(w/2+.02), h*.56, z, trim); box(.08, .70, .29, x+sx*(w/2+.025), h*.56, z, glass); }
  }
  // Bloque: volumetría exterior (planta rectangular, plantas, pilastras, acceso central y lucernario)
  const roofTop = new T.MeshStandardMaterial({color:0x6d625c, roughness:.95}), paving = new T.MeshStandardMaterial({color:0x8a8178, roughness:.95});
  let buildingH = 1.97;
  function bloque(B){
    const W = B.largo, D = B.fondo, fh = B.alturaPlanta, h = B.plantas*fh; buildingH = h+.1;
    box(W, h, D, 0, h/2, 0, brick);
    // Zócalo, impostas entre plantas y cornisa
    box(W+.04, .07, D+.04, 0, .035, 0, trim, building, false);
    for (let f = 1; f < B.plantas; f++) box(W+.03, .035, D+.03, 0, f*fh, 0, trim, building, false);
    box(W+.06, .06, D+.06, 0, h+.02, 0, trim);
    // Pretil y cubierta plana (vegetal tras la rehabilitación)
    for (const [w, d, x, z] of [[W, .06, 0, D/2-.03], [W, .06, 0, -D/2+.03], [.06, D, W/2-.03, 0], [.06, D, -W/2+.03, 0]]) box(w, .08, d, x, h+.09, z, brick, building, false);
    box(W-.12, .025, D-.12, 0, h+.06, 0, roofTop, building, false);
    // Lucernario sobre el atrio central
    const L = B.lucernario; if (L) { const lw = W*L.largo, ld = D*L.fondo, lz = D*L.desplazamiento; box(lw+.06, .05, ld+.06, 0, h+.1, lz, trim); box(lw, .14, ld, 0, h+.19, lz, glass); }
    // Fachadas: pilastras y ventanas por vano y planta
    const front = Math.floor(B.vanosLargo/2);
    const facade = (len, bays, perBay, place) => {
      for (let i = 0; i <= bays; i++) place('pil', -len/2+i*len/bays);
      for (let i = 0; i < bays; i++) for (let f = 0; f < B.plantas; f++) for (let k = 0; k < perBay; k++) {
        const bw = len/bays, x = -len/2+i*bw+bw*(k+1)/(perBay+1); place('win', x, f*fh+fh*.52, i, Math.min(.2, bw/(perBay+1)*.7), fh*.55);
      }
    };
    for (const sz of [1, -1]) facade(W, B.vanosLargo, B.ventanasPorVanoLargo, (kind, x, y, bay, ww, wh) => {
      const z = sz*(D/2);
      if (kind === 'pil') { box(.09, h+.02, .07, x, h/2, z+sz*.02, trim); return; }
      if (sz === 1 && B.acceso && bay === front) return;
      box(ww+.05, wh+.05, .04, x, y, z+sz*.012, trim, building, false); box(ww, wh, .05, x, y, z+sz*.02, glass, building, false);
    });
    for (const sx of [1, -1]) facade(D, B.vanosFondo, B.ventanasPorVanoFondo, (kind, z, y, bay, ww, wh) => {
      const x = sx*(W/2);
      if (kind === 'pil') { box(.07, h+.02, .09, x+sx*.02, h/2, -z, trim); return; }
      box(.04, wh+.05, ww+.05, x+sx*.012, y, -z, trim, building, false); box(.05, wh, ww, x+sx*.02, y, -z, glass, building, false);
    });
    // Acceso central: vano acristalado a doble altura, marquesina y rampa
    if (B.acceso) { const bw = W/B.vanosLargo, z = D/2;
      box(bw*.78, h*.86, .06, 0, h*.45, z+.03, glass); box(bw*.95, .04, .32, 0, fh*.95, z+.16, trim); box(bw*1.1, .03, .5, 0, .015, z+.25, paving, building, false); }
    return {W, D};
  }
  // Industrial: naves paralelas a dos aguas con teja y lucernarios, fachada de ladrillo con arcos rebajados
  const tiles = new T.MeshStandardMaterial({color:0xa85a43, roughness:.9}), garden = new T.MeshStandardMaterial({color:0x7a6a55, roughness:1});
  const treeMat = new T.MeshStandardMaterial({color:0x5e8a45, roughness:.9}), trunkMat = new T.MeshStandardMaterial({color:0x6b4f3a});
  const trees = new T.Group(), rust = new T.MeshStandardMaterial({color:0x7a3b22, roughness:.7, metalness:.3}); let portico = null;
  function gableGeo(span, rise, len){
    const sh = new T.Shape(); sh.moveTo(-span/2, 0); sh.lineTo(0, rise); sh.lineTo(span/2, 0); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:len, bevelEnabled:false}); g.translate(0, 0, -len/2); return g;
  }
  function archGeo(w, h, ar, depth){
    const sh = new T.Shape(); sh.moveTo(-w/2, 0); sh.lineTo(w/2, 0); sh.lineTo(w/2, h-ar); sh.quadraticCurveTo(0, h+ar, -w/2, h-ar); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth, bevelEnabled:false}); g.translate(0, 0, -depth/2); return g;
  }
  function industrial(B){
    const W = B.largo, D = B.fondo, he = B.alturaAlero, N = B.naves, nd = D/N, rise = B.cumbrera; buildingH = he+rise;
    box(W, he, D, 0, he/2, 0, brick);
    box(W+.04, .08, D+.04, 0, .04, 0, trim, building, false);
    box(W+.06, .05, D+.06, 0, he-.02, 0, trim);
    // Cubiertas de teja: una a dos aguas por nave, cumbreras paralelas a la fachada larga
    for (let n = 0; n < N; n++) {
      const zc = -D/2+nd*(n+.5), roofG = gableGeo(nd+.04, rise, W+.12); roofG.rotateY(Math.PI/2); mesh(roofG, tiles, 0, he, zc);
      for (const sx of [1, -1]) { const g = gableGeo(nd-.02, rise-.02, .06); g.rotateY(Math.PI/2); mesh(g, brick, sx*(W/2-.02), he, zc); }
    }
    // Lucernarios acristalados a dos aguas sobre las vertientes: [nave, posición 0-1 a lo largo, longitud 0-1]
    for (const [n, fx, len] of B.lucernarios) {
      const zc = -D/2+nd*(n+.5)+nd*.2, g = gableGeo(nd*.34, .1, W*len); g.rotateY(Math.PI/2);
      mesh(g, glass, -W/2+W*fx, he+rise*.42, zc); box(W*len+.03, .035, nd*.36, -W/2+W*fx, he+rise*.42, zc, trim, building, false);
    }
    // Fachadas: pilastras y ventanas de arco rebajado
    const win = archGeo(B.ventana[0], B.ventana[1], .05, .05), frame = archGeo(B.ventana[0]+.06, B.ventana[1]+.05, .06, .03);
    const winY = he*.22, skip = B.porche ? Math.round((B.porche.x+.5)*B.vanosLargo-.5) : -1;
    for (const sz of [1, -1]) for (let i = 0; i <= B.vanosLargo; i++) {
      const x = -W/2+i*W/B.vanosLargo; box(.08, he, .06, x, he/2, sz*(D/2+.02), trim, building, false);
      if (i < B.vanosLargo && !(sz === 1 && i === skip)) { const xc = x+W/B.vanosLargo/2; mesh(frame, trim, xc, winY, sz*(D/2+.012), building, false); mesh(win, glass, xc, winY, sz*(D/2+.02), building, false); }
    }
    for (const sx of [1, -1]) for (let n = 0; n <= N; n++) {
      const z = -D/2+n*nd; box(.06, he, .08, sx*(W/2+.02), he/2, z, trim, building, false);
      if (n < N) { const zc = z+nd/2; const f = mesh(frame, trim, sx*(W/2+.012), winY, zc, building, false); f.rotation.y = Math.PI/2; const g = mesh(win, glass, sx*(W/2+.02), winY, zc, building, false); g.rotation.y = Math.PI/2; }
    }
    // Imposta superior de la fachada
    box(W+.03, .03, D+.03, 0, he*.66, 0, trim, building, false);
    // Acceso: pórtico de acero con polipasto (tras la rehabilitación) sobre un gran vano
    if (B.porche?.tipo === 'portico') { const px = W*B.porche.x, pw = .5, ph = he*.78;
      box(pw*.9, ph*.82, .03, px, ph*.41, D/2+.02, glass, building, false); box(pw*.9, .05, .035, px, ph*.85, D/2+.025, rust, building, false);
      portico = new T.Group(); building.add(portico);
      for (const sx of [-1, 1]) { box(.05, he+.04, .05, px+sx*pw*.62, (he+.04)/2, D/2+.07, rust, portico); for (let k = 1; k < 7; k++) box(.052, .008, .052, px+sx*pw*.62, k*(he/7), D/2+.07, rust, portico, false); }
      box(pw*1.36, .06, .08, px, he+.04, D/2+.07, rust, portico); box(pw*1.42, .015, .26, px, he+.085, D/2+.12, tiles, portico, false);
      box(.008, he*.55, .008, px+pw*.5, he*.7, D/2+.07, rust, portico, false);
    }
    // Porche de entrada a dos aguas
    else if (B.porche) { const px = W*B.porche.x, pw = .55, ph = he*.62, pd = .3;
      box(pw, ph, pd, px, ph/2, D/2+pd/2, brick); mesh(gableGeo(pw+.08, .16, pd+.06), tiles, px, ph, D/2+pd/2);
      box(pw*.5, ph*.75, .03, px, ph*.375, D/2+pd+.01, glass, building, false); }
    // Patio y jardín delantero (el jardín aparece con la rehabilitación)
    const pz = D/2, pd = B.patio;
    box(W, .02, pd*.55, 0, .01, pz+pd*.275, paving, building, false);
    box(W*.7, .03, pd*.45, -W*.15, .015, pz+pd*.775, garden, building, false);
    for (const [tx, tz, r] of [[-.35, .78, .22], [-.05, .7, .18], [.15, .85, .2], [-.55, .9, .16]]) {
      const t = new T.Group(); t.position.set(W*tx, 0, pz+pd*tz); trees.add(t);
      const tr = new T.Mesh(new T.CylinderGeometry(.03, .04, .3, 6), trunkMat); tr.position.y = .15; t.add(tr);
      const cr = new T.Mesh(new T.IcosahedronGeometry(r, 0), treeMat); cr.position.y = .3+r*.7; t.add(cr);
    }
    building.add(trees);
    return {W, D, extraD:pd};
  }
  function navesLegacy(M){
    const gap = .04, totalW = M.naves*M.ancho+(M.naves-1)*gap;
    for (let n = 0; n < M.naves; n++) nave(-totalW/2+M.ancho/2+n*(M.ancho+gap), M.ancho, M.fondo, M.alto);
    if (M.puertas) for (let n = 0; n < M.naves; n++) { const x = -totalW/2+M.ancho/2+n*(M.ancho+gap); box(.75, .95, .1, x+(n%2 ? -.6 : .6), .48, M.fondo/2+.045, glass); }
    return {W:totalW, D:M.fondo};
  }
  const M = site.maqueta, dims = M.tipo === 'industrial' ? industrial(M) : M.tipo === 'bloque' ? bloque(M) : navesLegacy(M), totalW = dims.W;
  const extra = dims.extraD ?? (M.tipo === 'bloque' ? .45 : 0);
  box(totalW+.46, .12, dims.D+.45+extra, 0, -.07, extra/2, new T.MeshStandardMaterial({color:0x26394a}), building);
  const fit = Math.max(1, (Math.max(totalW, dims.D+extra)+1.4)/5.6);
  const ring = mesh(new T.RingGeometry(3.12, 3.135, 96), accent, 0, -.13, 0, world, false); ring.rotation.x = -Math.PI/2;
  const waveMat = new T.MeshBasicMaterial({color:chapters[0].color, transparent:true, opacity:0, side:T.DoubleSide, depthWrite:false});
  const wave = new T.Mesh(new T.RingGeometry(3.08, 3.17, 96), waveMat); wave.rotation.x = -Math.PI/2; wave.position.y = -.12; world.add(wave);
  const grid = new T.GridHelper(6.6, 18, 0x42627b, 0x243b51); grid.position.y = -.14; world.add(grid);
  ring.scale.setScalar(fit); grid.scale.setScalar(fit);

  // Red: cableado eléctrico en las primeras épocas, red digital al final
  const network = new T.Group(); building.add(network); const hubPos = new T.Vector3(0, Math.max(1.6, buildingH+.75), 0), ends = [];
  const netLine = new T.LineBasicMaterial({color:0x9acae8, transparent:true, opacity:0});
  const netNode = new T.MeshBasicMaterial({color:0xd9a36b, transparent:true, opacity:0});
  const pulseMat = new T.SpriteMaterial({map:glowTex, color:0xffffff, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false});
  const pulses = [];
  for (let i = 0; i < 12; i++) {
    const a = i*Math.PI/6, p = new T.Vector3(2.7*Math.cos(a), .25+(i%3)*.65, 2.2*Math.sin(a)); ends.push(p);
    mesh(new T.SphereGeometry(.055, 8, 8), netNode, p.x, p.y, p.z, network, false);
    network.add(new T.Line(new T.BufferGeometry().setFromPoints([hubPos, p]), netLine));
    const s = new T.Sprite(pulseMat); s.scale.setScalar(.24); network.add(s); pulses.push(s);
  }
  const hub = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:0xffffff, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false}));
  hub.position.copy(hubPos); hub.scale.setScalar(1.3); network.add(hub);

  // Polvo en suspensión
  const DUST = 360, dustPos = new Float32Array(DUST*3);
  for (let i = 0; i < DUST; i++) { dustPos[i*3] = (Math.random()-.5)*7; dustPos[i*3+1] = Math.random()*3.3-.1; dustPos[i*3+2] = (Math.random()-.5)*6; }
  const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  const dustMat = new T.PointsMaterial({size:.05, map:glowTex, transparent:true, opacity:.55, depthWrite:false, blending:T.AdditiveBlending, color:0xe8c99a});
  const dust = new T.Points(dustGeo, dustMat); world.add(dust);
  // Lluvia (1957)
  const RAIN = 600, rainPos = new Float32Array(RAIN*6);
  for (let i = 0; i < RAIN; i++) { const x = (Math.random()-.5)*7, y = Math.random()*3.6, z = (Math.random()-.5)*6; rainPos.set([x, y, z, x-.02, y-.2, z], i*6); }
  const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
  const rainMat = new T.LineBasicMaterial({color:0xa9cbe8, transparent:true, opacity:0, depthWrite:false});
  const rain = new T.LineSegments(rainGeo, rainMat); world.add(rain);

  // Estado interpolado entre épocas
  const live = {net:0, pulse:0, rain:0, winI:.55, sunI:2.3, fillI:.8, flicker:0};
  const colorKeys = ['sky', 'ground', 'sun', 'fill', 'win', 'netColor', 'dust'];
  const liveC = Object.fromEntries(colorKeys.map(k => [k, new T.Color(moodOf(0)[k])]));
  const camTarget = new T.Vector3(5, 3.8, 7.2), lookTarget = new T.Vector3(0, .35, 0), lookNow = lookTarget.clone(), tmpC = new T.Color();
  let bump = 0, waveT = 1, flickT = 0;

  /* ---------- Ventanas XR: maqueta y ficha del tiempo flotando por separado ---------- */
  const exhibit = new T.Group(); scene.add(exhibit); exhibit.visible = false;
  const clickables = [], grabbables = [], buttons = []; let slider, xrSession = null, needLayout = false;
  const raycaster = new T.Raycaster(), rot = new T.Matrix4();
  function panel(parent, w, h, px, py, fn, draw){
    const cv = document.createElement('canvas'); cv.width = px; cv.height = py; const ctx = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map:tex, transparent:true, side:T.DoubleSide, depthWrite:false}));
    p.userData = {cv, ctx, tex, fn, draw}; p.renderOrder = draw === glassPlate ? 1 : 2; parent.add(p); if (fn) clickables.push(p); if (draw) { draw(ctx, cv); tex.needsUpdate = true; } return p;
  }
  function textWrap(ctx, str, x, y, max, line){ let row = ''; for (const word of str.split(' ')) { const test = row ? row+' '+word : word; if (ctx.measureText(test).width > max && row) { ctx.fillText(row, x, y); row = word; y += line; } else row = test; } ctx.fillText(row, x, y); return y+line; }
  function base(ctx, cv){ ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = '#101e30'; ctx.beginPath(); ctx.roundRect(2, 2, cv.width-4, cv.height-4, 22); ctx.fill(); ctx.strokeStyle = '#52627b'; ctx.lineWidth = 3; ctx.stroke(); }
  function glassPlate(ctx, cv){
    ctx.clearRect(0, 0, cv.width, cv.height); const g = ctx.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, 'rgba(40,62,92,.55)'); g.addColorStop(1, 'rgba(8,16,30,.72)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(3, 3, cv.width-6, cv.height-6, 36); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; ctx.stroke();
  }
  // Ventana: grupo flotante con placa de cristal y asa para moverla
  function makeWindow(w, h){
    const win = new T.Group(), inner = new T.Group(); win.add(inner); exhibit.add(win); win.userData.inner = inner;
    const plate = panel(inner, w, h, 1024, Math.round(1024*h/w), null, glassPlate); plate.position.z = -.01; plate.userData.win = win; grabbables.push(plate);
    const handle = panel(inner, .14, .02, 280, 40, () => {}, (ctx, cv) => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(4, 4, cv.width-8, cv.height-8, 16); ctx.fill(); });
    handle.position.set(0, -h/2-.04, 0); handle.userData.win = win; handle.userData.grab = true; grabbables.push(handle); win.userData.handle = handle;
    return win;
  }
  // Ventana 1: la maqueta girando (cristal más ligero para no tapar la escena)
  const winModel = makeWindow(1.15, .85); winModel.userData.inner.children[0].material.opacity = .45;
  const titleTab = panel(winModel.userData.inner, .62, .075, 1200, 145, null, (ctx, cv) => {
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.textAlign = 'center';
    ctx.fillStyle = '#f4f6fb'; ctx.font = 'bold 52px sans-serif'; ctx.fillText(site.titulo.join(' ').replace(/\.$/, ''), 600, 62);
    ctx.fillStyle = '#b9c9dd'; ctx.font = '30px sans-serif'; ctx.fillText(site.lugar+' · '+site.periodo+' · Maqueta conceptual', 600, 118); ctx.textAlign = 'left';
  }); titleTab.position.set(0, .35, 0);
  // Subtítulos del relato dentro de las gafas
  let subText = '';
  const subtitle = panel(winModel.userData.inner, 1.05, .1, 1500, 143, null, (ctx, cv) => {
    ctx.clearRect(0, 0, cv.width, cv.height); const t = subText; if (!t) return;
    ctx.fillStyle = 'rgba(5,11,21,.82)'; ctx.beginPath(); ctx.roundRect(4, 4, cv.width-8, cv.height-8, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '34px sans-serif'; ctx.textAlign = 'center';
    const words = t.split(' '), lines = ['']; for (const w of words) { const test = (lines[lines.length-1]+' '+w).trim(); if (ctx.measureText(test).width > 1420 && lines[lines.length-1]) lines.push(w); else lines[lines.length-1] = test; }
    const shown = lines.slice(0, 3); shown.forEach((l, n) => ctx.fillText(l, 750, 84-(shown.length-1)*21+n*42)); ctx.textAlign = 'left';
  }); subtitle.position.set(0, .24, .02);
  const modelAnchor = new T.Group(); modelAnchor.position.set(0, -.21, .12); winModel.userData.inner.add(modelAnchor);
  // Ventana 2: la ficha del tiempo con su línea temporal y controles
  const winCard = makeWindow(.68, .82); const ci = winCard.userData.inner;
  const card = panel(ci, .62, .56, 1000, 896, null, (ctx, cv) => {
    base(ctx, cv); const c = chapters[escenaIdx()]; ctx.fillStyle = c.color; ctx.font = 'bold 30px sans-serif'; ctx.fillText(c.tag, 44, 64);
    ctx.font = '100px sans-serif'; ctx.fillText(c.year, 44, 180); ctx.fillStyle = '#fff'; ctx.font = 'bold 50px sans-serif';
    let y = textWrap(ctx, c.title, 44, 252, 912, 58)+20; ctx.font = '36px sans-serif'; ctx.fillStyle = '#e2eaf5'; y = textWrap(ctx, c.body, 44, y, 912, 48)+24;
    ctx.fillStyle = '#b6c7d9'; ctx.font = '25px sans-serif'; textWrap(ctx, c.note, 44, y, 912, 34);
  }); card.position.set(0, .125, 0);
  slider = panel(ci, .62, .072, 1240, 145, uv => setChapter(Math.round(T.MathUtils.clamp((uv.x-.065)/.87, 0, 1)*(chapters.length-1))), (ctx, cv) => {
    base(ctx, cv); ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#d2ddeb'; ctx.fillText('ARRASTRA EL TIEMPO', 35, 32);
    ctx.strokeStyle = '#62738b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(80, 76); ctx.lineTo(1160, 76); ctx.stroke();
    chapters.forEach((c, i) => { const x = 80+i*1080/Math.max(1, chapters.length-1); ctx.fillStyle = i === index ? c.color : '#a5b4c9'; ctx.beginPath(); ctx.arc(x, 76, i === index ? 15 : 7, 0, Math.PI*2); ctx.fill(); ctx.font = i === index ? 'bold 23px sans-serif' : '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(c.year, x, 125); });
    ctx.textAlign = 'left';
  }); slider.position.set(0, -.205, 0);
  function button(label, i, fn){   // label: texto o función que lo devuelve
    const p = panel(ci, .114, .046, 456, 184, fn, (ctx, cv) => { base(ctx, cv); ctx.fillStyle = '#dbf266'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center'; const l = typeof label === 'function' ? label() : label; if (l.length > 9) ctx.font = 'bold 37px sans-serif'; ctx.fillText(l, 228, 108); ctx.textAlign = 'left'; });
    p.position.set(-.2535+i*.12675, -.29, 0); buttons.push(p); return p;
  }
  button('Anterior', 0, () => setChapter(index-1)); const bSig = button(() => index === chapters.length-1 && EPI ? 'Finalizar visita' : 'Siguiente', 1, avanzar);
  button('Relato', 2, () => { audio.init(); if ($('voice').textContent === 'Detener relato') stopGuide(); else narrate(); });
  button('Recolocar', 3, () => { needLayout = true; }); button('Salir', 4, () => xrSession?.end());

  // Ventana 3: cartela con el pie y el aviso de la escena que rodea a la persona
  const winPhoto = makeWindow(.6, .17);
  const photo = panel(winPhoto.userData.inner, .57, .14, 1140, 280, null, (ctx, cv) => {
    base(ctx, cv); const c = chapters[escenaIdx()]; if (!c.imagen) return;
    ctx.fillStyle = '#e2eaf5'; ctx.font = '38px sans-serif'; textWrap(ctx, c.year+' · '+c.imagenPie, 40, 74, 1060, 50);
    ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 27px sans-serif'; textWrap(ctx, avisoDe(c), 40, 196, 1060, 36);
  });

  // Película: pantalla flotante sobre la cartela (planos con cámara en movimiento, que como fondo envolvente marearían)
  const cine = new T.Mesh(new T.PlaneGeometry(.6, .3375), new T.MeshBasicMaterial({color:0xffffff, toneMapped:false})); cine.position.set(0, .275, .004); cine.renderOrder = 2; cine.visible = false;
  const marco = new T.Mesh(new T.PlaneGeometry(.624, .3615), new T.MeshBasicMaterial({color:0x0b1423})); marco.position.z = -.004; cine.add(marco); winPhoto.userData.inner.add(cine);
  const pelis = {}; let peli = null;
  function updateCine(){
    const c = env.visible ? chapters[escenaIdx()] : {}, src = c.pelicula;
    if (src && !pelis[src]) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = src; pelis[src] = {v, tex:null, t:-1}; }
    const want = src ? pelis[src] : null;
    if (want !== peli) { peli?.v.pause(); peli = want; cine.visible = false; if (peli) { peli.v.currentTime = 0; peli.v.play().catch(() => {}); } }
    if (!peli || peli.v.readyState < 2) return;
    if (!peli.tex) { peli.tex = new T.VideoTexture(peli.v); peli.tex.colorSpace = T.SRGBColorSpace; }
    if (cine.material.map !== peli.tex) { cine.material.map = peli.tex; cine.material.needsUpdate = true; }
    if (peli.v.currentTime !== peli.t) { peli.t = peli.v.currentTime; peli.tex.needsUpdate = true; } cine.visible = true;
  }

  // Ventana 4: colofón. El QR sirve a quien sigue la visita en una pantalla; quien lleva las gafas usa el botón.
  let epiFase = 0, epiT = 0, epiTitulo = '', pedirDemo = false; const epiDe = new T.Vector3(), epiA = new T.Vector3();
  const winEpi = makeWindow(.98, .84), qrImg = new Image(); winEpi.visible = false;
  const colofonP = panel(winEpi.userData.inner, .94, .66, 1504, 1056, null, (ctx, cv) => {
    base(ctx, cv); if (!EPI) return; const cx = 752; ctx.textAlign = 'center';
    ctx.fillStyle = '#f4f6fb'; ctx.font = '300 84px sans-serif'; ctx.fillText(epiTitulo.toUpperCase(), cx, 122);
    ctx.fillStyle = '#b9c9dd'; ctx.font = '32px sans-serif'; ctx.fillText(site.lugar+' · '+site.periodo, cx, 176);
    ctx.fillStyle = '#d5dfec'; ctx.font = '32px sans-serif'; textWrap(ctx, EPI.rigor, cx, 246, 1180, 44);
    ctx.strokeStyle = '#d9a36b88'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(130, 344); ctx.lineTo(1374, 344); ctx.stroke();
    const conQR = qrImg.complete && qrImg.naturalWidth, cx0 = conQR ? 130 : cx; ctx.textAlign = conQR ? 'left' : 'center'; let y = 410;
    for (const [rol, quien, det] of EPI.creditos) { ctx.fillStyle = '#d9a36b'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(rol.toUpperCase(), cx0, y); ctx.fillStyle = '#f4f6fb'; ctx.font = '40px sans-serif'; ctx.fillText(quien, cx0, y+50); if (det) { ctx.fillStyle = '#b9c9dd'; ctx.font = '30px sans-serif'; ctx.fillText(det, cx0, y+92); } y += det ? 160 : 118; }
    if (conQR) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(1080, 384, 294, 294, 18); ctx.fill(); ctx.drawImage(qrImg, 1080, 384, 294, 294); ctx.fillStyle = '#b9c9dd'; ctx.font = '23px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(EPI.qrTexto, 1227, 714); }
    ctx.textAlign = 'center'; ctx.fillStyle = '#b9c9dd'; ctx.font = '32px sans-serif'; ctx.fillText(EPI.cierre[0], cx, 812); ctx.fillStyle = '#e6d3bd'; ctx.font = 'italic 58px Georgia, serif'; ctx.fillText(EPI.cierre[1], cx, 884);
    ctx.fillStyle = '#8d9bb1'; ctx.font = '23px sans-serif'; textWrap(ctx, site.avisoLargo.split('. ')[0]+'.', cx, 966, 1240, 32); ctx.textAlign = 'left';
  }); colofonP.position.set(0, .06, 0);
  const pintaColofon = () => { const d = colofonP.userData; d.draw(d.ctx, d.cv); d.tex.needsUpdate = true; };
  if (EPI?.cta?.url) { qrImg.onload = pintaColofon; qrImg.src = 'assets/qr-contacto.png'; }
  function botonEpi(label, x, w, fuerte, fn){
    const p = panel(winEpi.userData.inner, w, .07, Math.round(w*2400), 168, () => { if (winEpi.visible) fn(); }, (ctx, cv) => { base(ctx, cv); if (fuerte) { ctx.fillStyle = '#dbf266'; ctx.beginPath(); ctx.roundRect(4, 4, cv.width-8, cv.height-8, 22); ctx.fill(); } ctx.fillStyle = fuerte ? '#10243a' : '#dbf266'; ctx.font = 'bold 46px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, cv.width/2, 100); ctx.textAlign = 'left'; });
    p.position.set(x, -.335, 0); buttons.push(p);
  }
  if (EPI?.cta?.url) botonEpi(EPI.cta.texto, -.2, .46, true, () => { pedirDemo = true; xrSession?.end(); });
  const conCta = !!EPI?.cta?.url; botonEpi('Volver al inicio', conCta ? .155 : -.1, .21, false, () => startGuide()); botonEpi('Salir', conCta ? .37 : .115, .18, false, () => xrSession?.end());
  // 0: visita · 1: regreso al presente · 2: colofón a la vista
  function epilogo(f){
    if (f === 0 && epiFase) { winCard.visible = true; winEpi.visible = false; needLayout = true; }
    if (f === 1) { winCard.visible = winEpi.visible = false; epiT = 0; epiDe.copy(winModel.position); epiA.copy(headPosBase).addScaledVector(fwdBase, 1.25); epiA.y = headPosBase.y-.36; }
    if (f === 2) { winEpi.visible = true; epiT = 0; epiDe.copy(winModel.position); const r = new T.Vector3(-fwdBase.z, 0, fwdBase.x);
      epiA.copy(headPosBase).addScaledVector(fwdBase, 1.25).addScaledVector(r, -.62); epiA.y = headPosBase.y-.36;
      winEpi.position.copy(headPosBase).addScaledVector(fwdBase, 1.2).addScaledVector(r, .36); winEpi.position.y = headPosBase.y+.02; winEpi.lookAt(headPosBase.x, winEpi.position.y, headPosBase.z);
      winPhoto.position.copy(headPosBase).addScaledVector(fwdBase, 1.15).addScaledVector(r, .62); winPhoto.position.y = headPosBase.y-.58; winPhoto.lookAt(headPosBase.x, headPosBase.y-.4, headPosBase.z);
      decodificar(site.titulo.join(' ').replace(/\.$/, ''), t => { epiTitulo = t; pintaColofon(); }, 1300); }
    epiFase = f;
  }
  function updateEpi(dt){
    const e = epiFase ? Math.min(1, (epiEsc ?? 0)+dt*.5) : Math.max(0, (epiEsc ?? 0)-dt); epiEsc = e;
    if (env.visible) modelAnchor.scale.setScalar(1+.22*e*e*(3-2*e));   // la maqueta se acerca y crece un poco
    if (!epiFase || epiT >= 1) return; epiT = Math.min(1, epiT+dt/(reduceMotion ? .1 : epiFase === 1 ? 3 : 1.6)); const k = epiT*epiT*(3-2*epiT);
    winModel.position.lerpVectors(epiDe, epiA, k); winModel.lookAt(headPosBase.x, winModel.position.y, headPosBase.z);
  }
  let epiEsc = 0; const headPosBase = new T.Vector3(), fwdBase = new T.Vector3(0, 0, -1);

  /* ---------- Entorno envolvente ----------
     RV: la escena de la época ocupa el campo de visión y su color se prolonga alrededor (cúpula y suelo).
     Realidad mixta: una ventana curva al pasado sobre la habitación real. */
  const polvo = dustMat.size;   // en las gafas la maqueta es pequeña: el polvo se reduce con ella
  const env = new T.Group(); env.visible = false; scene.add(env); let mixta = false;
  const lienzo = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d', {willReadFrequently:false}), w, h); return cv; };
  function envTex(cv){ const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; }
  const envMat = (map, o = {}) => new T.MeshBasicMaterial({map, transparent:true, depthWrite:false, toneMapped:false, ...o});
  const PANO = 2.5, PANO_MR = 1.3;
  /* Escena con relieve: cada punto de la malla se aleja o acerca sobre su propia línea de visión según el mapa de
     profundidad (blanco = cerca). De frente se ve igual que el vídeo; con los dos ojos y al mover la cabeza, hay volumen.
     Los vídeos «-3d» llevan la imagen en los dos tercios superiores y la profundidad en el tercio inferior. */
  const gris = new T.DataTexture(new Uint8Array([70, 70, 70, 255]), 1, 1); gris.needsUpdate = true;
  const U = {map:{value:gris}, prof:{value:gris}, junto:{value:0}, arco:{value:PANO}, cerca:{value:2.7}, lejos:{value:16}, k:{value:0}, brillo:{value:.92}, borde:{value:new T.Color()}, t:{value:0}};
  const pano = new T.Mesh(new T.PlaneGeometry(1, 1, 320, 180), new T.ShaderMaterial({uniforms:U, transparent:true, side:T.DoubleSide,
    vertexShader:`uniform sampler2D prof; uniform float junto, arco, cerca, lejos, k; varying vec2 vUv;
      void main(){ vUv = uv; vec2 p = mix(uv, vec2(uv.x, clamp(uv.y, .006, .994)/3.), junto);
        float d = texture2D(prof, p).r, r = 1./mix(1./lejos, 1./cerca, d); r = mix(5., r, smoothstep(.15, 1., k));
        float a = (uv.x-.5)*arco; vec3 q = vec3(sin(a), (uv.y-.5)*arco*.5625, -cos(a))*r;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(q, 1.); }`,
    fragmentShader:`uniform sampler2D map; uniform float junto, k, brillo, t; uniform vec3 borde; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1, 0)), f.x), mix(h(i+vec2(0, 1)), h(i+vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = mix(vUv, vec2(vUv.x, (1.+2.*clamp(vUv.y, .003, .997))/3.), junto);
        vec3 c = pow(texture2D(map, p).rgb, vec3(2.2))*brillo;
        vec2 e = smoothstep(vec2(0.), vec2(.15, .19), min(vUv, 1.-vUv));
        float q = length((vUv-.5)*vec2(1.5, 1.))+.13*n(vUv*vec2(16., 9.)+t*.4)+.05*n(vUv*vec2(60., 34.)), f = k*1.2-q;
        float a = e.x*e.y*smoothstep(0., .05, f); if (a < .015) discard;
        c += borde*(1.-smoothstep(0., .13, f))*2.2*step(k, .999);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`})); pano.renderOrder = -3; pano.frustumCulled = false; env.add(pano);
  const domeGeo = new T.SphereGeometry(20, 48, 32); domeGeo.scale(-1, 1, 1); domeGeo.rotateY(-Math.PI/2);
  const dome = new T.Mesh(domeGeo, envMat(null, {opacity:0})); dome.renderOrder = -4; env.add(dome);
  const suelo = new T.Mesh(new T.CircleGeometry(4.4, 64), envMat(envTex(lienzo(512, 512, (x, w) => { const g = x.createRadialGradient(w/2, w/2, 0, w/2, w/2, w/2); g.addColorStop(0, 'rgba(120,140,168,.6)'); g.addColorStop(.55, 'rgba(40,54,76,.45)'); g.addColorStop(1, 'rgba(10,18,32,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(220,232,250,.16)'; x.lineWidth = 2; for (const r of [60, 120, 180]) { x.beginPath(); x.arc(w/2, w/2, r, 0, 7); x.stroke(); } }))));
  suelo.rotation.x = -Math.PI/2; suelo.position.y = -1.55; suelo.renderOrder = -2; env.add(suelo);
  // Estrellas del último hito
  const sp = new Float32Array(900*3); for (let i = 0; i < 900; i++) { const a = Math.random()*Math.PI*2, y = Math.random()*1.7-.7, r = Math.sqrt(Math.max(0, 1-y*y)); sp.set([Math.cos(a)*r*18, y*18, Math.sin(a)*r*18], i*3); }
  const starGeo = new T.BufferGeometry(); starGeo.setAttribute('position', new T.BufferAttribute(sp, 3));
  const stars = new T.Points(starGeo, new T.PointsMaterial({map:glowTex, color:0xdfe8ff, size:.16, transparent:true, opacity:0, depthWrite:false})); stars.renderOrder = -3; env.add(stars);

  // Globo terráqueo 3D (hitos con campo «globo»): mapa, atmósfera y conexiones que parten del punto indicado
  const globe = new T.Group(), giro = new T.Group(); globe.add(giro); globe.visible = false; env.add(globe);
  const luz = new T.Vector3(.55, .5, .75).normalize(); let globeK = 0, globeReady = false; const viajes = [];
  const capGlobo = chapters.find(c => c.globo);
  const enGlobo = (u, v, r = 1) => new T.Vector3(-Math.cos(2*Math.PI*u)*Math.sin(Math.PI*v), Math.cos(Math.PI*v), Math.sin(2*Math.PI*u)*Math.sin(Math.PI*v)).multiplyScalar(r);
  function crearGlobo(){
    if (globeReady || !capGlobo) return; globeReady = true;
    const {mapa, punto} = capGlobo.globo, map = new T.TextureLoader().load(mapa); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const vs = 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';
    const tierra = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.ShaderMaterial({uniforms:{map:{value:map}, luz:{value:luz}}, vertexShader:vs,
      fragmentShader:'uniform sampler2D map; uniform vec3 luz; varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition-vW); float l = clamp(dot(n, luz)*1.1+.12, .05, 1.); float f = pow(1.-max(dot(n, v), 0.), 3.); gl_FragColor = vec4(texture2D(map, vUv).rgb*l+vec3(.12, .4, 1.)*f*.8, 1.);\n#include <colorspace_fragment>\n}'}));
    giro.add(tierra);
    const aire = new T.Mesh(new T.SphereGeometry(1.12, 64, 48), new T.ShaderMaterial({transparent:true, depthWrite:false, side:T.BackSide, vertexShader:vs,
      fragmentShader:'varying vec3 vN; varying vec3 vW; void main(){ float f = max(-dot(normalize(vN), normalize(cameraPosition-vW)), 0.); gl_FragColor = vec4(.35, .62, 1., clamp(pow(f*2., 2.2), 0., 1.)*.9); }'})); globe.add(aire);
    const [u0, v0] = punto, A = enGlobo(u0, v0, 1.005);
    const marca = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:0xdbf266, transparent:true, depthWrite:false})); marca.position.copy(A).multiplyScalar(1.01); marca.scale.setScalar(.16); giro.add(marca); globe.userData.marca = marca;
    // Destinos decorativos en coordenadas del mapa [u, v]
    for (const [u, v] of [[.263, .30], [.262, .48], [.19, .42], [.27, .69], [.53, .66], [.56, .35], [.68, .38], [.565, .22], [.46, .21], [.42, .43]]) {
      const B = enGlobo(u, v, 1.005), alto = 1+A.distanceTo(B)*.32, M = A.clone().add(B).normalize().multiplyScalar(alto*1.12);
      const curva = new T.QuadraticBezierCurve3(A, M, B);
      giro.add(new T.Line(new T.BufferGeometry().setFromPoints(curva.getPoints(48)), new T.LineBasicMaterial({color:0xdbf266, transparent:true, opacity:.55, depthWrite:false})));
      const p = new T.Sprite(new T.SpriteMaterial({map:glowTex, color:0xf4ffc0, transparent:true, depthWrite:false})); p.scale.setScalar(.07); giro.add(p); viajes.push({p, curva, f:Math.random()});
    }
    // Giro inicial: el punto de partida mira hacia la persona
    globe.userData.frente = -Math.atan2(A.x, A.z); globe.rotation.x = .45;
  }

  // Escenas: imagen fija y, cuando está listo, el vídeo en bucle (empieza en el mismo fotograma)
  const escenas = {}; let actual = null;
  const cruda = t => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; };   // el color se convierte en el sombreador
  function escena(c){
    if (!c?.imagen) return null; if (escenas[c.year]) return escenas[c.year];
    const e = escenas[c.year] = {tex:null, prof:gris, dome:null, video:null, vtex:null, junto:c.video3d ? 1 : 0, t:-1, listo:false}, im = new Image();
    const prof = c.profundidad && new Image(), fin = () => { if (im.complete && im.naturalWidth && (!prof || prof.complete)) e.listo = true; };
    if (prof) { prof.onload = () => { e.prof = cruda(new T.CanvasTexture(prof)); fin(); }; prof.onerror = fin; prof.src = c.profundidad; }
    im.onload = () => {
      e.tex = cruda(new T.CanvasTexture(im));
      // Cúpula: la propia escena reflejada y muy desenfocada hacia los lados y la espalda
      const mini = lienzo(64, 32, (x, w, h) => { const a = w*PANO/(2*Math.PI), alto = h*.42, y0 = (h-alto)/2;
        for (const k of [0, -1, 1, -2, 2]) { x.save(); x.translate(w/2+k*a, 0); if (k%2) x.scale(-1, 1); x.drawImage(im, 0, 0, im.width, im.height*.12, -a/2, 0, a+.5, y0+1); x.drawImage(im, 0, im.height*.88, im.width, im.height*.12, -a/2, h-y0-1, a+.5, y0+1); x.drawImage(im, -a/2, y0, a+.5, alto); x.restore(); } });
      e.dome = envTex(lienzo(512, 256, (x, w, h) => { x.imageSmoothingQuality = 'high'; x.filter = 'blur(14px)'; for (const dx of [-w, 0, w]) x.drawImage(mini, dx, -10, w, h+20); })); fin();
    }; im.src = c.imagen;
    const src = c.video3d || c.video;
    if (src) { const v = e.video = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = src; }
    return e;
  }
  function pararEscenas(){ for (const e of Object.values(escenas)) e.video?.pause(); }
  let panoK = 0;
  function updateEnv(dt){
    if (!env.visible) return; const c = chapters[escenaIdx()], want = c.globo ? null : escena(c), dm = dome.material;
    escena(chapters[index+1]); if (capGlobo && index >= chapters.indexOf(capGlobo)-1) crearGlobo();   // precarga de la siguiente
    U.t.value = clock; U.borde.value.set(c.color);
    if (want !== actual) {
      panoK = Math.max(0, panoK-dt*1.5);
      if (panoK === 0 && (!want || want.listo)) {
        actual?.video?.pause(); actual = want;
        if (want) { U.map.value = want.tex; U.prof.value = want.prof; U.junto.value = 0; dm.map = want.dome; dm.needsUpdate = true; if (!reduceMotion) want.video?.play().catch(() => {}); }
      }
    } else if (want) {
      panoK = Math.min(1, panoK+dt*(reduceMotion ? 2 : .55)); const v = want.video;
      if (v && !v.paused && v.readyState >= 2) {
        if (!want.vtex) want.vtex = cruda(new T.VideoTexture(v));
        if (U.map.value !== want.vtex) { U.map.value = want.vtex; U.junto.value = want.junto; if (want.junto) U.prof.value = want.vtex; }
        // En sesión inmersiva el aviso de fotograma del navegador puede no llegar: se refresca a mano
        if (v.currentTime !== want.t) { want.t = v.currentTime; want.vtex.needsUpdate = true; }
      }
    }
    U.k.value = 1-Math.pow(1-panoK, 1.7); dm.opacity = mixta ? 0 : panoK;
    dm.color.setScalar(.42); suelo.material.color.copy(liveC.sky);
    pano.visible = panoK > 0; dome.visible = dm.opacity > 0; suelo.visible = !mixta;
    globeK = T.MathUtils.clamp(globeK+(c.globo && !actual ? dt*.7 : -dt*1.4), 0, 1); globe.visible = globeK > 0 && globeReady;
    stars.material.opacity = mixta ? 0 : globeK; stars.visible = !mixta && globeK > 0;
    if (globe.visible) {
      const s = 1-Math.pow(1-globeK, 3); globe.scale.setScalar((mixta ? .62 : 3.3)*s+.001); globe.position.set(0, mixta ? .62 : 1.15, mixta ? -2.5 : -7.2);
      giro.rotation.y = globe.userData.frente+(1-s)*-2.5+(reduceMotion ? 0 : Math.sin(clock*.12)*.55); globe.userData.marca.scale.setScalar(.15+.04*Math.sin(clock*2.4));
      for (const {p, curva, f} of viajes) curva.getPoint((clock*.16+f)%1, p.position);
    }
  }
  function modoEntorno(mode){ dustMat.size = polvo*.16; mixta = mode === 'immersive-ar'; U.arco.value = mixta ? PANO_MR : PANO; U.cerca.value = mixta ? 2.5 : 2.7; U.lejos.value = mixta ? 9 : 16; pano.position.y = mixta ? .35 : .3; actual = null; panoK = 0; env.visible = true; }

  // Coloca las ventanas en arco frente a la persona, mirándola
  const headPos = new T.Vector3(), headDir = new T.Vector3(), fwd = new T.Vector3(), right = new T.Vector3();
  function placeWindow(win, ahead, side, dy){
    win.position.copy(headPos).addScaledVector(fwd, ahead).addScaledVector(right, side); win.position.y = headPos.y+dy;
    win.lookAt(headPos.x, win.position.y, headPos.z);
  }
  function layoutWindows(fixed){
    if (fixed) { headPos.set(0, 0, 0); headDir.set(0, 0, -1); } else { const xrCam = renderer.xr.getCamera(); xrCam.getWorldPosition(headPos); xrCam.getWorldDirection(headDir); }
    fwd.set(headDir.x, 0, headDir.z); if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); fwd.normalize(); right.set(-fwd.z, 0, fwd.x);
    headPosBase.copy(headPos); fwdBase.copy(fwd); env.position.copy(headPos); env.rotation.y = Math.atan2(-fwd.x, -fwd.z);
    placeWindow(winModel, 1.4, -.05, -.4); placeWindow(winCard, 1.05, .78, -.14); placeWindow(winPhoto, 1.1, -.86, -.42); if (epiFase) epilogo(epiFase);
  }
  function update(){
    const c = chapters[escenaIdx()], m = moodOf(escenaIdx());
    accent.color.set(c.color); waveMat.color.set(c.color); lines.color.set(c.color);
    brick.color.set(m.brick ?? 0xc19a6b); roofTop.color.set(m.verde ? 0x5f8f46 : 0x6d625c);
    trees.visible = !!m.verde; if (portico) portico.visible = !!m.verde; garden.color.set(m.verde ? 0x5f8f46 : 0x7a6a55); tiles.color.set(m.verde ? 0xb2614a : 0x9e5a45);
    const aspect = $('view').clientWidth/Math.max(1, $('view').clientHeight), k = renderer.xr.isPresenting ? 1 : aspect < 1.1 ? 1.6 : aspect < 1.5 ? 1.35 : 1;
    if (plan) { camTarget.set(0, 8.4, 1.6).multiplyScalar(k*fit); lookTarget.set(0, 0, 0); lines.color.set(0xe6f3ff); lines.opacity = .95; }
    else { camTarget.set(...m.cam).multiplyScalar(k*fit); lookTarget.set(...m.look); lines.opacity = .38; }
    for (const p of [card, slider, photo, bSig]) { const d = p.userData; d.draw(d.ctx, d.cv); d.tex.needsUpdate = true; }
    winPhoto.visible = !!c.imagen;
  }
  function burst(){ bump = 1; waveT = 0; }
  // Modo plano: maqueta como dibujo técnico en vista cenital
  const bpMesh = new T.MeshBasicMaterial({color:0x9fd3ff, transparent:true, opacity:.07, depthWrite:false});
  const solids = []; building.traverse(o => { if (o.isMesh && o.parent !== network) solids.push(o); });
  let plan = false, spinBefore = true;
  function blueprint(on){
    plan = on; for (const o of solids) { if (!o.userData.orig) o.userData.orig = o.material; o.material = on ? bpMesh : o.userData.orig; }
    if (on) { spinBefore = spinning; spinning = false; angle = 0; } else spinning = spinBefore;
    $('spin').textContent = spinning ? 'Pausar giro' : 'Reanudar giro'; update();
  }

  function hit(controller, list = clickables){ rot.identity().extractRotation(controller.matrixWorld); raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld); raycaster.ray.direction.set(0, 0, -1).applyMatrix4(rot); return raycaster.intersectObjects(list.filter(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }), false)[0]; }
  const controls = [];
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i); scene.add(c); controls.push(c);
    c.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 0, -4)]), new T.LineBasicMaterial({color:0xdbf266})));
    const startGrab = h => { const win = h.object.userData.win; c.userData.grab = {win, dist:h.distance, offset:win.position.clone().sub(h.point)}; };
    c.addEventListener('selectstart', () => {
      const h = hit(c, [...clickables, ...grabbables]); if (!h) return;
      if (h.object.userData.grab) return startGrab(h);
      if (h.object.userData.fn) { c.userData.drag = h.object === slider; h.object.userData.fn(h.uv); }
    });
    // Botón lateral (grip): agarrar la ventana desde cualquier punto
    c.addEventListener('squeezestart', () => { const h = hit(c, grabbables.concat(clickables)); if (!h) return; let o = h.object; while (o.parent && o.parent !== exhibit) o = o.parent; if (o.parent === exhibit) startGrab({object:{userData:{win:o}}, distance:h.distance, point:h.point}); });
    const release = () => { c.userData.drag = false; c.userData.grab = null; };
    c.addEventListener('selectend', release); c.addEventListener('squeezeend', release); c.addEventListener('disconnected', release);
  }
  function resize(){ const r = $('view').getBoundingClientRect(); if (!renderer.xr.isPresenting) { renderer.setSize(r.width, r.height); camera.aspect = r.width/r.height; camera.updateProjectionMatrix(); update(); } }
  new ResizeObserver(resize).observe($('view')); resize();
  let down = false, last = 0;
  renderer.domElement.onpointerdown = e => { down = true; last = e.clientX; renderer.domElement.setPointerCapture(e.pointerId); };
  renderer.domElement.onpointermove = e => { if (down) { angle += (e.clientX-last)*.012; last = e.clientX; } };
  renderer.domElement.onpointerup = renderer.domElement.onpointercancel = () => { down = false; };
  async function startXR(mode){
    try {
      audio.init(); unlockNarration(); renderer.xr.setFramebufferScaleFactor(1.25);
      renderer.xr.setReferenceSpaceType('local'); xrSession = await navigator.xr.requestSession(mode, {optionalFeatures:['local-floor', 'hand-tracking']}); $('splash').classList.add('hide');
      await renderer.xr.setSession(xrSession); modelAnchor.add(world); world.scale.setScalar(.155/fit); world.position.set(0, 0, 0); grid.visible = false; needLayout = true; modoEntorno(mode); enGafas = true; $('bd-v').pause();
      startGuide(); // al entrar empieza la visita guiada; «Relato» la detiene
      scene.background = mode === 'immersive-vr' ? new T.Color(0x091324) : null; renderer.setClearColor(0x091324, mode === 'immersive-vr' ? 1 : 0);
      xrSession.addEventListener('end', () => { xrSession = null; exhibit.visible = env.visible = false; enGafas = false; dustMat.size = polvo; pararEscenas(); const demo = pedirDemo; pedirDemo = false; if (!demo) { if (epi) setChapter(0); if (document.body.classList.contains('gafas')) $('splash').classList.remove('hide'); } scene.add(world); world.scale.setScalar(1); world.position.set(0, 0, 0); grid.visible = true; scene.background = null; renderer.setClearColor(0, 0); controls.forEach(c => { c.userData.drag = false; c.userData.grab = null; }); resize(); stopGuide(); if (demo) abrirColofonWeb(); }, {once:true});
    } catch (e) { $('status').textContent = 'No se pudo iniciar la sesión XR: '+e.message; xrMsg('No se ha podido entrar: '+e.message); }
  }
  Promise.all([['vr', 'immersive-vr'], ['mr', 'immersive-ar']].map(async ([id, mode]) => {
    const ok = await (navigator.xr?.isSessionSupported(mode) ?? Promise.resolve(false)).catch(() => false);
    $(id).disabled = !ok; $('splash-'+id).hidden = !ok; $(id).onclick = $('splash-'+id).onclick = () => startXR(mode); return ok;
  })).then(([vr, mr]) => {
    if (vr && !/Android.+Mobile/i.test(navigator.userAgent)) modoGafas();   // también gafas conectadas a un ordenador
    xrMsg(vr || mr ? 'Mira al frente al entrar: la maqueta aparecerá delante de ti' : 'Este navegador no permite la experiencia inmersiva. Abre la dirección en Meta Quest Browser.');
  });

  let time = 0, clock = 0; const hovered = new Set(), tmpV = new T.Vector3(), tmpD = new T.Vector3();
  renderer.setAnimationLoop(t => {
    const dt = Math.min(.05, (t-time)/1000 || 0); time = t; clock += dt; const m = moodOf(escenaIdx());
    // Interpolación suave hacia la época actual
    const kk = 1-Math.exp(-dt*1.8);
    for (const [key, target] of [['net', m.net], ['pulse', m.pulse], ['rain', m.rain], ['winI', m.winI], ['sunI', m.sunI], ['fillI', m.fillI], ['flicker', m.flicker]]) live[key] += (target-live[key])*kk;
    for (const key of colorKeys) liveC[key].lerp(tmpC.set(m[key]), kk);
    hemi.color.copy(liveC.sky); hemi.groundColor.copy(liveC.ground); sun.color.copy(liveC.sun); sun.intensity = live.sunI; fill.color.copy(liveC.fill); fill.intensity = live.fillI;
    // Ventanas con parpadeo eléctrico en épocas inestables
    if (flickT > 0) flickT -= dt; else if (Math.random() < live.flicker*dt*8) flickT = .06+Math.random()*.14;
    glass.emissive.copy(liveC.win); glass.emissiveIntensity = live.winI*(flickT > 0 ? .2 : 1-live.flicker*.15*Math.random());
    // Red y pulsos de energía / datos
    network.visible = live.net > .01 && !plan; netLine.color.copy(liveC.netColor); netLine.opacity = .55*live.net; netNode.color.copy(liveC.netColor); netNode.opacity = live.net;
    pulseMat.color.copy(liveC.netColor); pulseMat.opacity = Math.min(1, live.pulse)*live.net;
    pulses.forEach((s, i) => { const p = (clock*(.18+live.pulse*.25)+i/12*3.7)%1; s.position.lerpVectors(hubPos, ends[i], p); });
    hub.material.color.copy(liveC.netColor); hub.material.opacity = live.net*(.45+.25*Math.sin(clock*2.2))*Math.min(1, .3+live.pulse);
    // Polvo y lluvia
    dustMat.color.copy(liveC.dust); const dp = dustGeo.attributes.position.array;
    for (let i = 1; i < dp.length; i += 3) { dp[i] += dt*.05; if (dp[i] > 3.2) dp[i] = -.1; }
    dustGeo.attributes.position.needsUpdate = true;
    rainMat.opacity = .5*live.rain; rain.visible = live.rain > .01 && !plan; dust.visible = !plan;
    if (rain.visible) { const rp = rainGeo.attributes.position.array; for (let i = 0; i < rp.length; i += 6) { rp[i+1] -= dt*6; rp[i+4] -= dt*6; if (rp[i+4] < -.15) { rp[i+1] += 3.6; rp[i+4] += 3.6; } } rainGeo.attributes.position.needsUpdate = true; }
    // Impulso al cambiar de época
    if (bump > 0) bump = Math.max(0, bump-dt*1.6); building.scale.setScalar(1+.03*Math.sin(bump*Math.PI));
    if (waveT < 1) { waveT = Math.min(1, waveT+dt*.9); wave.scale.setScalar(fit*(1+waveT*.55)); waveMat.opacity = (1-waveT)*.9; }
    if (spinning && !down) angle += dt*.15; building.rotation.y = angle;
    updateEnv(dt); updateCine(); updateEpi(dt);
    if (renderer.xr.isPresenting) {
      hovered.clear();
      for (const c of controls) {
        const g = c.userData.grab;
        if (g) {
          // Mover la ventana siguiendo el rayo y girarla hacia la persona
          rot.identity().extractRotation(c.matrixWorld); const o = tmpV.setFromMatrixPosition(c.matrixWorld), d = tmpD.set(0, 0, -1).applyMatrix4(rot);
          g.win.position.copy(o).addScaledVector(d, g.dist).add(g.offset);
          renderer.xr.getCamera().getWorldPosition(headPos); g.win.lookAt(headPos.x, g.win.position.y, headPos.z);
          continue;
        }
        const h = hit(c, [...clickables, ...grabbables.filter(x => x.userData.grab)]); if (h) hovered.add(h.object);
        if (c.userData.drag && h?.object === slider) { const i = Math.round(T.MathUtils.clamp((h.uv.x-.065)/.87, 0, 1)*(chapters.length-1)); if (i !== index) setChapter(i); }
      }
      for (const b of [...buttons, slider, winModel.userData.handle, winCard.userData.handle, winPhoto.userData.handle, winEpi.userData.handle]) b.scale.setScalar(T.MathUtils.lerp(b.scale.x, hovered.has(b) ? 1.06 : 1, .3));
      // Flotación suave de cada ventana
      winModel.userData.inner.position.y = Math.sin(clock*.8)*.004; winCard.userData.inner.position.y = Math.sin(clock*.8+1.7)*.004; winPhoto.userData.inner.position.y = Math.sin(clock*.8+3.1)*.004; winEpi.userData.inner.position.y = Math.sin(clock*.8+4.4)*.004;
    } else {
      if (preview) { camera.position.set(0, 0, 0); camera.lookAt(-.1, -.12, -1.2); renderer.render(scene, camera); return; }
      // Plano de cámara por época con ligera deriva
      const kc = reduceMotion ? 1 : 1-Math.exp(-dt*1.1);
      camera.position.lerp(camTarget, kc); lookNow.lerp(lookTarget, kc);
      if (!reduceMotion) { camera.position.x += Math.sin(clock*.23)*.002; camera.position.y += Math.sin(clock*.31)*.0015; }
      camera.lookAt(lookNow);
    }
    renderer.render(scene, camera);
    if (renderer.xr.isPresenting && needLayout) { layoutWindows(); needLayout = false; exhibit.visible = true; }
  });
  // Vista previa de la composición de las gafas en escritorio (añadir ?vistaRV a la dirección)
  const preview = new URLSearchParams(location.search).has('vistaRV');
  if (preview) { modelAnchor.add(world); world.scale.setScalar(.155/fit); grid.visible = false; layoutWindows(true); exhibit.visible = true; modoEntorno(new URLSearchParams(location.search).get('vistaRV') === 'mr' ? 'immersive-ar' : 'immersive-vr'); camera.fov = 84; camera.updateProjectionMatrix(); }
  const caption = text => { subText = text; const d = subtitle.userData; d.draw(d.ctx, d.cv); d.tex.needsUpdate = true; };
  sceneApi = {update, burst, blueprint, caption, epilogo, reset:() => { angle = plan ? 0 : .45; }}; update();
  $('status').textContent = 'Visor 3D activo. Arrastra la maqueta para girarla. En Meta Quest abre esta página por HTTPS y selecciona RV o realidad mixta si está disponible.';
}
