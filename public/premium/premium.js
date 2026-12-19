(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const semMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;
if (!semMov) raiz.classList.add('js');

/* contagem regressiva até 30/12/2026 (pré-venda do site oficial) */
const FIM = new Date('2026-12-30T23:59:59-03:00').getTime();
const tempo = $('#tempo');
function tique() {
  const s = Math.max(0, Math.floor((FIM - Date.now()) / 1000));
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, seg = s % 60;
  const p = n => String(n).padStart(2, '0');
  tempo.textContent = s ? `${d} d : ${p(h)} h : ${p(m)} min : ${p(seg)} s` : 'Pré-venda encerrada';
}
tique(); setInterval(tique, 1000);

/* revelar ao entrar na tela */
const alvos = $$('[data-r]');
if (semMov || !('IntersectionObserver' in window)) alvos.forEach(e => e.classList.add('in'));
else {
  const io = new IntersectionObserver(l => l.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('in'); io.unobserve(i.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  alvos.forEach(e => io.observe(e));
}

/* frase que acende palavra por palavra */
const frase = $('#fraseTexto');
const DEST = ['prática', 'renda'];
frase.innerHTML = frase.textContent.split(' ').map(p => `<span class="pal${DEST.some(d => p.toLowerCase().startsWith(d)) ? ' dest' : ''}">${p}</span>`).join(' ');
const pals = $$('.pal', frase);

/* contadores */
const contar = $$('[data-conta]');
function rodarConta(el) {
  const fim = +el.dataset.conta, pre = el.dataset.pre || '';
  if (semMov) { el.textContent = pre + fim; return; }
  const t0 = performance.now();
  const passo = t => {
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = pre + Math.round(fim * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
if ('IntersectionObserver' in window) {
  const io2 = new IntersectionObserver(l => l.forEach(i => { if (i.isIntersecting) { rodarConta(i.target); io2.unobserve(i.target); } }), { threshold: .6 });
  contar.forEach(e => io2.observe(e));
}

/* rolagem: barra, topo preso, parallax do hero, frase */
const hero = $('.hero'), lido = $('#lido'), topo = $('#topo');
let agenda = false;
function rolar() {
  agenda = false;
  const max = raiz.scrollHeight - innerHeight;
  lido.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  topo.classList.toggle('preso', scrollY > 40);
  if (!semMov && scrollY < innerHeight * 1.3) hero.style.setProperty('--p', Math.min(scrollY / innerHeight, 1).toFixed(3));
  const r = frase.getBoundingClientRect();
  const prog = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / (r.height + innerHeight * .25)));
  const n = Math.round(prog * pals.length * 1.08);
  pals.forEach((p, i) => p.classList.toggle('on', semMov || i < n));
}
addEventListener('scroll', () => { if (!agenda) { agenda = true; requestAnimationFrame(rolar); } }, { passive: true });
addEventListener('resize', rolar);
rolar();

/* depoimentos */
const DEP = [['Leticia Kelly', 1, 299, 298], ['Ana Paula', 2, 296, 335], ['Roberio Santiago', 3, 307, 276], ['Sarah Bernardo', 4, 308, 243], ['Jaqueline Oliveira', 5, 301, 259], ['Anara Lima', 6, 287, 219], ['Pedro Olavo', 7, 302, 175]];
const trilho = $('#trilho');
DEP.forEach(([nome, n, w, h]) => {
  const f = document.createElement('figure');
  f.className = 'dep';
  f.innerHTML = `<figcaption><img src="../assets/depoimentos/${n}.webp" width="46" height="46" loading="lazy" alt=""><span><span class="nm"></span><small>Aluno(a)</small></span></figcaption><img class="print" src="../assets/depoimentos/${n}.png" width="${w}" height="${h}" loading="lazy" draggable="false">`;
  $('.nm', f).textContent = nome;
  $('.print', f).alt = `Mensagem de WhatsApp enviada por ${nome} sobre os cursos do professor`;
  trilho.append(f);
});
$$('[data-rolar]').forEach(b => b.addEventListener('click', () => trilho.scrollBy({ left: +b.dataset.rolar * ($('.dep', trilho).offsetWidth + 20) })));
let arrasta = false, x0 = 0, s0 = 0;
trilho.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; arrasta = true; x0 = e.clientX; s0 = trilho.scrollLeft; trilho.classList.add('arrasta'); });
addEventListener('pointermove', e => { if (arrasta) trilho.scrollLeft = s0 - (e.clientX - x0); });
addEventListener('pointerup', () => { if (!arrasta) return; arrasta = false; trilho.classList.remove('arrasta'); });

/* cursor e botões magnéticos (só com mouse) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !semMov) {
  const c = $('.cursor');
  document.body.classList.add('com-cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; c.style.opacity = 1; }, { passive: true });
  (function anda() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(anda); })();
  document.addEventListener('pointerover', e => c.classList.toggle('sobre', !!e.target.closest('a,button,summary,.dep')));
  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('[data-mag]');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', e.clientX - r.left + 'px');
    b.style.setProperty('--y', e.clientY - r.top + 'px');
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .15}px ${(e.clientY - r.top - r.height / 2) * .25}px`;
  }, { passive: true });
  document.addEventListener('pointerout', e => { const b = e.target.closest?.('[data-mag]'); if (b && !b.contains(e.relatedTarget)) b.style.translate = ''; });
}

/* capas: a que recebe o mouse cresce um pouco */
if (matchMedia('(min-width:981px) and (hover:hover)').matches) {
  $$('.capa').forEach(c => {
    c.addEventListener('pointerenter', () => c.style.flexGrow = 1.25);
    c.addEventListener('pointerleave', () => c.style.flexGrow = '');
  });
}
})();
