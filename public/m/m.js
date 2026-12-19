(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const semMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!semMov) document.documentElement.classList.add('js');

/* contagem regressiva até 30/12/2026 */
const FIM = new Date('2026-12-30T23:59:59-03:00').getTime();
const tempo = $('#tempo');
function tique() {
  const s = Math.max(0, Math.floor((FIM - Date.now()) / 1000));
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
  tempo.textContent = s ? `${d} d ${String(h).padStart(2, '0')} h ${String(m).padStart(2, '0')} min` : 'encerrada';
}
tique(); setInterval(tique, 30000);

/* revelar ao entrar na tela */
$$('h2,.intro,.dores li,.passos li,.creden li,.faq details,.num li,.prof-foto,.final>*').forEach(e => e.classList.add('rev'));
if (semMov || !('IntersectionObserver' in window)) $$('.rev').forEach(e => e.classList.add('in'));
else {
  const io = new IntersectionObserver(l => l.forEach(i => { if (i.isIntersecting) { i.target.classList.add('in'); io.unobserve(i.target); } }), { threshold: .1 });
  $$('.rev').forEach(e => io.observe(e));
}

/* contadores */
function rodar(el) {
  const fim = +el.dataset.conta, pre = el.dataset.pre || '';
  if (semMov) { el.textContent = pre + fim; return; }
  const t0 = performance.now();
  const passo = t => { const p = Math.min((t - t0) / 1400, 1); el.textContent = pre + Math.round(fim * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
if ('IntersectionObserver' in window) {
  const io2 = new IntersectionObserver(l => l.forEach(i => { if (i.isIntersecting) { rodar(i.target); io2.unobserve(i.target); } }), { threshold: .6 });
  $$('[data-conta]').forEach(e => io2.observe(e));
}

/* capas: pontos do carrossel */
const capas = $('#capas'), pontos = $$('.pontos i');
capas.addEventListener('scroll', () => {
  const i = capas.scrollLeft > capas.scrollWidth / 4 ? 1 : 0;
  pontos.forEach((p, k) => p.classList.toggle('on', k === i));
}, { passive: true });

/* barra fixa some quando os cursos ou o final estão na tela */
const barra = $('#barra');
if ('IntersectionObserver' in window) {
  const vis = new Set();
  const io3 = new IntersectionObserver(l => {
    l.forEach(i => i.isIntersecting ? vis.add(i.target) : vis.delete(i.target));
    barra.classList.toggle('fora', vis.size > 0);
  }, { threshold: .35 });
  [$('#capas'), $('#oferta')].forEach(e => io3.observe(e));
}

/* depoimentos */
const DEP = [['Leticia Kelly', 1, 299, 298], ['Ana Paula', 2, 296, 335], ['Roberio Santiago', 3, 307, 276], ['Sarah Bernardo', 4, 308, 243], ['Jaqueline Oliveira', 5, 301, 259], ['Anara Lima', 6, 287, 219], ['Pedro Olavo', 7, 302, 175]];
const trilho = $('#trilho');
DEP.forEach(([nome, n, w, h]) => {
  const f = document.createElement('figure');
  f.className = 'dep';
  f.innerHTML = `<figcaption><img src="../assets/depoimentos/${n}.webp" width="40" height="40" loading="lazy" alt=""><span><span class="nm"></span><small>Aluno(a)</small></span></figcaption><img class="print" src="../assets/depoimentos/${n}.png" width="${w}" height="${h}" loading="lazy">`;
  $('.nm', f).textContent = nome;
  $('.print', f).alt = `Mensagem de WhatsApp enviada por ${nome} sobre os cursos do professor`;
  trilho.append(f);
});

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
  const passo = t => { const p = Math.min((t - t0) / 600, 1); el.textContent = f(de + (v - de) * (1 - Math.pow(1 - p, 3))); if (p < 1) quadros.set(el, requestAnimationFrame(passo)); };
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
  $('#fcomp').textContent = rbt > 4800000 ? 'Receita acima de R$ 4,8 milhões: acima do limite do Simples Nacional.'
    : dif > 0 ? `Pelo Anexo ${outro} seria ${brl(mes * efo)}: ${brl(dif)} a mais.`
    : dif < 0 ? `Pelo Anexo ${outro} seria ${brl(mes * efo)}: ${brl(-dif)} a menos, mas o Fator R define o anexo.` : '';
}
const LIMITE_MEI_MES = 6750; // R$ 81.000 por ano
function calcMei() {
  const fat = val('mf'), meses = val('mn'), limite = LIMITE_MEI_MES * meses, tolerancia = limite * 1.2;
  rotulo('mn', meses);
  $('#msit').textContent = fat <= limite ? 'Dentro do limite' : fat <= tolerancia ? 'Acima, até 20%' : 'Acima de 20%';
  $('#mdet').textContent = fat <= limite
    ? `Ainda cabem ${brl(limite - fat)} no ano. Média mensal permitida: ${brl(LIMITE_MEI_MES)}.`
    : fat <= tolerancia
      ? `Excesso de ${brl(fat - limite)}. Em regra, segue neste ano com recolhimento sobre o excedente e muda de regime no ano seguinte.`
      : `Excesso de ${brl(fat - limite)}, mais de 20% acima. Em regra, o desenquadramento vale desde o início do ano.`;
  $('#mmed').style.width = Math.min(fat / (limite * 1.2 || 1), 1) * 100 + '%';
  $('#mfor').textContent = `Limite = ${brl(LIMITE_MEI_MES)} × ${meses} ${meses === 1 ? 'mês' : 'meses'} = ${brl(limite)}`;
}
function calcPlano() {
  const horas = val('ec'), min = val('em'), dias = val('ed');
  const diasDeEstudo = Math.ceil(horas * 60 / min), semanas = Math.ceil(diasDeEstudo / dias);
  rotulo('em', min + ' min'); rotulo('ed', dias);
  mostra('es', semanas, v => `${Math.round(v)} ${Math.round(v) === 1 ? 'semana' : 'semanas'}`);
  const fim = new Date(); fim.setDate(fim.getDate() + semanas * 7);
  $('#edt').textContent = fim.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#ehs').textContent = (min * dias / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' h';
  $('#epf').textContent = `${horas} h × 60 ÷ (${min} min × ${dias} dias)`;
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
abas.forEach(a => a.addEventListener('click', () => ativarAba(a)));
})();
