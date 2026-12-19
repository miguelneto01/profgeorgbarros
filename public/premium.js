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
  f.innerHTML = `<figcaption><img src="assets/depoimentos/${n}.webp" width="46" height="46" loading="lazy" alt=""><span><span class="nm"></span><small>Aluno(a)</small></span></figcaption><img class="print" src="assets/depoimentos/${n}.png" width="${w}" height="${h}" loading="lazy" draggable="false">`;
  $('.nm', f).textContent = nome;
  $('.print', f).alt = `Mensagem de WhatsApp enviada por ${nome} sobre os cursos do professor`;
  trilho.append(f);
});
$$('[data-rolar]').forEach(b => b.addEventListener('click', () => trilho.scrollBy({ left: +b.dataset.rolar * ($('.dep', trilho).offsetWidth + 20) })));
let arrasta = false, x0 = 0, s0 = 0;
trilho.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; arrasta = true; x0 = e.clientX; s0 = trilho.scrollLeft; trilho.classList.add('arrasta'); });
addEventListener('pointermove', e => { if (arrasta) trilho.scrollLeft = s0 - (e.clientX - x0); });
addEventListener('pointerup', () => { if (!arrasta) return; arrasta = false; trilho.classList.remove('arrasta'); });

/* botões magnéticos (só com mouse) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !semMov) {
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

/* calculadoras */
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (v, c = 2) => (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: c }) + '%';
const val = id => Math.max(0, Number($('#' + id).value) || 0);
const rotulo = (id, t) => { $(`output[data-para="${id}"]`).textContent = t; };
const quadros = new WeakMap();
function mostra(id, v, f = brl) {
  const el = $('#' + id), de = Number(el.dataset.v || 0);
  el.dataset.v = v;
  cancelAnimationFrame(quadros.get(el));
  if (semMov || document.hidden) { el.textContent = f(v); return; }
  const t0 = performance.now();
  const passo = t => {
    const p = Math.min((t - t0) / 600, 1);
    el.textContent = f(de + (v - de) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) quadros.set(el, requestAnimationFrame(passo));
  };
  quadros.set(el, requestAnimationFrame(passo));
}
/* Simples Nacional, Anexos III e V (LC 123/2006): [teto da faixa, alíquota nominal, parcela a deduzir] */
const ANEXOS = {
  III: [[180000, .06, 0], [360000, .112, 9360], [720000, .135, 17640], [1800000, .16, 35640], [3600000, .21, 125640], [4800000, .33, 648000]],
  V: [[180000, .155, 0], [360000, .18, 4500], [720000, .195, 9900], [1800000, .205, 17100], [3600000, .23, 62100], [4800000, .305, 540000]]
};
const efetiva = (anexo, rbt) => {
  const f = ANEXOS[anexo].find(x => rbt <= x[0]) || ANEXOS[anexo][5];
  return rbt > 0 ? Math.max(0, (rbt * f[1] - f[2]) / rbt) : f[1];
};
function calcFator() {
  const rbt = val('fr'), folha = val('ff'), mes = val('fm');
  const fator = rbt ? folha / rbt : 0, anexo = fator >= .28 ? 'III' : 'V', outro = anexo === 'III' ? 'V' : 'III';
  const ef = efetiva(anexo, rbt), efo = efetiva(outro, rbt);
  mostra('fdas', mes * ef);
  $('#ffat').textContent = pct(fator, 1);
  $('#fanx').textContent = 'Anexo ' + anexo;
  $('#fef').textContent = pct(ef);
  $('#fmed').style.width = Math.min(fator / .4, 1) * 100 + '%';
  const dif = mes * (efo - ef);
  $('#fcomp').textContent = rbt > 4800000 ? 'Receita acima de R$ 4,8 milhões: acima do limite do Simples Nacional, esta conta não se aplica.'
    : dif > 0 ? `Pelo Anexo ${outro} a guia seria ${brl(mes * efo)}: ${brl(dif)} a mais.`
    : dif < 0 ? `Pelo Anexo ${outro} a guia seria ${brl(mes * efo)}: ${brl(-dif)} a menos, mas o Fator R define o anexo.` : '';
}
const LIMITE_MEI_MES = 6750; // R$ 81.000 por ano
function calcMei() {
  const fat = val('mf'), meses = val('mn'), limite = LIMITE_MEI_MES * meses, tolerancia = limite * 1.2;
  rotulo('mn', meses);
  $('#msit').textContent = fat <= limite ? 'Dentro do limite' : fat <= tolerancia ? 'Acima do limite (até 20%)' : 'Acima de 20% do limite';
  $('#mdet').textContent = fat <= limite
    ? `Ainda cabem ${brl(limite - fat)} de faturamento no ano. Média mensal permitida: ${brl(LIMITE_MEI_MES)}.`
    : fat <= tolerancia
      ? `Excesso de ${brl(fat - limite)}. Em regra, o MEI segue neste ano com recolhimento sobre o excedente e muda de regime no ano seguinte.`
      : `Excesso de ${brl(fat - limite)}, mais de 20% acima. Em regra, o desenquadramento vale desde o início do ano, com impacto nos tributos.`;
  $('#mmed').style.width = Math.min(fat / (limite * 1.2 || 1), 1) * 100 + '%';
  $('#mfor').textContent = `Limite do ano = ${brl(LIMITE_MEI_MES)} × ${meses} ${meses === 1 ? 'mês' : 'meses'} = ${brl(limite)}`;
}
function calcPlano() {
  const horas = val('ec'), min = val('em'), dias = val('ed');
  const diasDeEstudo = Math.ceil(horas * 60 / min), semanas = Math.ceil(diasDeEstudo / dias);
  rotulo('em', min + ' min'); rotulo('ed', dias);
  mostra('es', semanas, v => `${Math.round(v)} ${Math.round(v) === 1 ? 'semana' : 'semanas'}`);
  const fim = new Date(); fim.setDate(fim.getDate() + semanas * 7);
  $('#edt').textContent = fim.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#ehs').textContent = (min * dias / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' h';
  $('#epf').textContent = `semanas = ${horas} h × 60 ÷ (${min} min × ${dias} dias)`;
}
[['p-fator', calcFator], ['p-mei', calcMei], ['p-plano', calcPlano]].forEach(([id, fn]) => {
  const p = $('#' + id);
  p.addEventListener('input', fn);
  p.addEventListener('change', fn);
  $('form', p).addEventListener('submit', e => e.preventDefault());
  fn();
});
const abas = $$('[role="tab"]');
function ativarAba(a) {
  abas.forEach(x => {
    const on = x === a;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    $('#' + x.getAttribute('aria-controls')).hidden = !on;
  });
}
abas.forEach((a, i) => {
  a.addEventListener('click', () => ativarAba(a));
  a.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const p = abas[(i + d + abas.length) % abas.length];
    ativarAba(p); p.focus();
  });
});
})();
