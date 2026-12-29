// Mini allenamento in cima alla pagina: 6 esercizi da 20 secondi, 5 secondi per prepararsi.
const LAVORO = 20, PRONTI = 5, E = window.ESERCIZI, T = window.TESTI;
const $ = s => document.querySelector(s);
const video = $('.scena video'), nome = $('#nome'), testo = $('#testo'), numero = $('.scena .numero'),
      via = $('#via'), salta = $('#salta'), tacche = [...document.querySelectorAll('.tacche i')];
let i = 0, fase = 'fermo', inizio = 0, resta = 0, giro = 0;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mostra(k) {
  i = k;
  video.poster = T.base + 'img/' + E[k].id + '.jpg';
  video.src = T.base + 'video/' + E[k].id + '.mp4';
  if (!calmo || fase !== 'fermo') video.play().catch(() => {});
  nome.textContent = E[k].nome; testo.textContent = E[k].testo;
}
const durata = () => fase === 'pronti' ? PRONTI : LAVORO;
function disegna(s) {
  numero.textContent = Math.max(0, Math.ceil(s));
  numero.classList.toggle('fine', fase === 'lavoro' && s <= 5);
  tacche.forEach((t, k) => {
    t.classList.toggle('ora', k === i && fase !== 'fermo');
    t.style.setProperty('--p', k < i ? '100%' : k === i && fase === 'lavoro' ? (1 - s / LAVORO) * 100 + '%' : '0%');
  });
}
function passa(f, k = i) {
  fase = f; if (k !== i) mostra(k);
  inizio = performance.now();
  if (f === 'pronti') testo.textContent = T.pronti; else testo.textContent = E[i].testo;
}
function avanti() {
  if (i + 1 < E.length) return passa('pronti', i + 1);
  clearInterval(giro); fase = 'fermo'; giro = 0;
  tacche.forEach(t => { t.classList.remove('ora'); t.style.setProperty('--p', '100%'); });
  nome.textContent = T.finito; testo.textContent = T.finito2; numero.textContent = '0'; numero.classList.remove('fine');
  via.textContent = T.ancora; salta.hidden = true;
}
function tic() {
  resta = durata() - (performance.now() - inizio) / 1000;
  if (resta > 0) return disegna(resta);
  fase === 'pronti' ? passa('lavoro') : avanti();
}
via.addEventListener('click', () => {
  if (giro) {                       // pausa
    clearInterval(giro); giro = 0; video.pause(); via.textContent = T.riprendi; return;
  }
  if (fase === 'fermo') {
    fase = 'pronti'; mostra(0); passa('pronti', 0);
    if (numero.getBoundingClientRect().bottom > innerHeight)   // sul telefono il timer è più in basso
      via.scrollIntoView({block: 'start', behavior: calmo ? 'auto' : 'smooth'});
  }
  else inizio = performance.now() - (durata() - resta) * 1000;
  video.play().catch(() => {});
  giro = setInterval(tic, 100); via.textContent = T.pausa; salta.hidden = false;
});
salta.addEventListener('click', () => { if (!giro) via.click(); fase === 'pronti' ? passa('lavoro') : avanti(); });
if (!calmo) video.play().catch(() => {});

// Catalogo: una zona alla volta (senza JavaScript si vedono tutte, una sotto l'altra)
document.documentElement.classList.add('js');
const schede = [...document.querySelectorAll('.schede button')], zone = [...document.querySelectorAll('.zona')];
$('.schede').hidden = false;
function zona(k, fuoco) {
  schede.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; });
  zone.forEach((z, j) => z.hidden = j !== k);
  if (fuoco) schede[k].focus();
}
schede.forEach((b, k) => {
  b.addEventListener('click', () => zona(k));
  b.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); zona((k + d + schede.length) % schede.length, true); }
  });
});
zona(0);
