(function () {
  var d = document, WA = '5513997226542';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: órbita dos Drops ----------
     O círculo da logo vira órbita: as peças giram em volta do DA/Cal e param uma a uma na frente.
     Passo de 45° a cada 5 s (giro de 1,1 s); a peça da frente fica nítida e parada. Só transform/opacity. */
  var orb = d.getElementById('orbita'), cards = [].slice.call(orb.querySelectorAll('.o-card')), leg = d.getElementById('oLeg');
  var N = cards.length, PASSO = 2 * Math.PI / N, CICLO = 5000, GIRO = 1100;
  var ang = 0, de = 0, para = 0, tg = 0, t0 = 0, frente = 0, pausa = false, visivel = true, RX = 300, RY = 60, entrada = 0, cel = false;
  function medir() {
    var oh = orb.clientHeight, cw = cards[0].offsetWidth;
    cel = innerWidth < 700;
    RY = oh * (cel ? .12 : .17);
    RX = Math.max(60, Math.min(oh * .98, innerWidth / 2 - cw * (cel ? .62 : .75) / 2 - 12));
  }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function desenhar() {
    var e = ease(Math.min(1, entrada));
    cards.forEach(function (c, i) {
      var th = i * PASSO - ang, z = Math.cos(th), x = Math.sin(th) * RX * e, y = z * RY * e;
      var s = (cel ? .42 + .58 * (z + 1) / 2 : .5 + .5 * (z + 1) / 2) * (.6 + .4 * e);
      var v = Math.max(0, Math.min(1, (z - (cel ? -.35 : -1.1)) / (cel ? .75 : 1.2)));
      c.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
      c.style.zIndex = 100 + Math.round(z * 50);
      c.style.setProperty('--sombra', ((1 - z) / 2 * .72).toFixed(3));
      c.style.opacity = (Math.min(1, entrada * 1.6) * v).toFixed(3);
      c.classList.toggle('frente', z > .98);
    });
  }
  function legenda(i) {
    var c = cards[i]; leg.classList.add('troca');
    setTimeout(function () { leg.innerHTML = '<b>' + c.dataset.t + '</b><span>' + c.dataset.s + '</span>'; leg.classList.remove('troca'); }, 260);
  }
  function quadro(t) {
    if (entrada < 1) entrada = Math.min(1, (t - t0) / 900);
    if (para !== de) {
      var k = Math.min(1, (t - tg) / GIRO); ang = de + (para - de) * ease(k);
      if (k >= 1) de = para;
    }
    if (visivel) desenhar();
    requestAnimationFrame(quadro);
  }
  function proximo() {
    if (pausa || !visivel || d.hidden || para !== de) return;
    de = ang; para = ang + PASSO; tg = performance.now(); frente = (frente + 1) % N; legenda(frente);
  }
  medir(); addEventListener('resize', function () { medir(); desenhar(); });
  if (reduz) { entrada = 1; desenhar(); }
  else {
    t0 = performance.now(); requestAnimationFrame(quadro);
    setInterval(proximo, CICLO);
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(orb);
    orb.addEventListener('mouseenter', function () { pausa = true; });
    orb.addEventListener('mouseleave', function () { pausa = false; });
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
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis):not(.sai)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Thalison da Cal" width="720" height="900"></div>';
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
