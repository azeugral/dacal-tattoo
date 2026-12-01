(function () {
  var d = document, WA = '5513997226542';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: o Método Dacal ----------
     Cada peça monta no quadro na ordem dele: estrutura (traço), luz (valores), leitura (a peça inteira em cor).
     Peça completa em ~1,6 s, ciclo de 5 s. Só opacity/transform. */
  var PECAS = [
    { n: 'drop6', t: '6º Drop Artístico', s: 'Perna, realismo colorido', alt: '6º Drop Artístico: pássaro em cor na perna' },
    { n: 'drop2', t: '2º Drop Artístico', s: 'Antebraço, sombra e cor', alt: '2º Drop Artístico: rosto feminino em sombra e cor' },
    { n: 'ano2026', t: 'Primeira sessão de 2026', s: '8h48 de sessão', alt: 'Rosto em laranja e preto, primeira sessão de 2026' },
    { n: 'drop28h', t: 'Último drop de 2024', s: '28 horas de dedicação', alt: 'Máscara de samurai com dragão dourado' }
  ];
  var CICLO = 5000, T_LUZ = 550, T_COR = 1100, FADE = 480, EASE = 'cubic-bezier(.16,.84,.32,1)';
  var jan = d.getElementById('qJanela'), passos = d.querySelectorAll('#metodo-h li'), ficha = d.getElementById('ficha');
  PECAS.forEach(function (p, i) { if (!i) return; ['e', 'l', 'c'].forEach(function (k) { var im = new Image(); im.src = 'img/h/' + p.n + '-' + k + '.webp'; }); });
  function passo(i) { passos.forEach(function (li, k) { li.classList.toggle('on', k === i); }); }
  function aparece(el, delay) {
    return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, delay: delay, easing: EASE, fill: 'both' });
  }
  var timers = [];
  function montar(pilha, primeira) {
    timers.forEach(clearTimeout); timers = [];
    var e = pilha.querySelector('.e'), l = pilha.querySelector('.l'), c = pilha.querySelector('.c');
    if (!primeira) aparece(pilha, 0);
    pilha.animate([{ transform: 'scale(1.035)' }, { transform: 'scale(1)' }], { duration: T_COR + FADE, easing: EASE, fill: 'both' });
    passo(0);
    aparece(l, T_LUZ); aparece(c, T_COR);
    timers.push(setTimeout(function () { passo(1); }, T_LUZ));
    timers.push(setTimeout(function () { passo(2); }, T_COR));
  }
  function trocar(i) {
    var p = PECAS[i], pilha = d.createElement('div');
    pilha.className = 'pilha';
    pilha.innerHTML = '<img class="e" src="img/h/' + p.n + '-e.webp" alt="" width="1000" height="1250">' +
      '<img class="l" src="img/h/' + p.n + '-l.webp" alt="" width="1000" height="1250">' +
      '<img class="c" src="img/h/' + p.n + '-c.webp" alt="' + p.alt + '" width="1000" height="1250">';
    pilha.style.opacity = 0;
    jan.appendChild(pilha);
    var velhas = [].slice.call(jan.querySelectorAll('.pilha')).slice(0, -1);
    setTimeout(function () { velhas.forEach(function (v) { v.remove(); }); }, FADE + 60);
    ficha.classList.add('troca');
    setTimeout(function () { ficha.querySelector('.f-t').textContent = p.t; ficha.querySelector('.f-s').textContent = p.s; ficha.classList.remove('troca'); }, 300);
    montar(pilha);
  }
  if (reduz) {
    jan.querySelectorAll('.pilha img').forEach(function (im) { im.style.opacity = 1; }); passo(2);
  } else {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    montar(jan.querySelector('.pilha'), true);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % PECAS.length; trocar(atual); }, CICLO);
  }

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; topo.classList.toggle('solido', a || scrollY > 30); }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis):not(.sai)').forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  d.querySelectorAll('.filtros button').forEach(function (b) {
    var n = b.dataset.f === 'todos' ? OBRAS.length : OBRAS.filter(function (p) { return p.f === b.dataset.f; }).length;
    var c = d.createElement('sup'); c.textContent = n; b.appendChild(c);
  });
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Thalison da Cal" width="720" height="900"></div><figcaption>' + p.t + '</figcaption>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar();
  d.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      filtro = b.dataset.f; limite = passoN; aplicar();
    });
  });
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Thalison da Cal'; lbCap.textContent = p.t; }
  function anda(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { anda(-1); };
  d.getElementById('lbS').onclick = function () { anda(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') anda(-1); if (e.key === 'ArrowRight') anda(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) anda(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = { cor: 'Realismo colorido', pb: 'Preto e cinza', fe: 'Religioso', bichos: 'Animal ou pet' };
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Dacal! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
