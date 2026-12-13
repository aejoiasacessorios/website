 /* Thesporta.m | main.js */
(function () {
  'use strict';
  window.__ok = true;
  var PHONE = '244900000000'; // TROQUE pelo WhatsApp real da loja (244 + número, sem + nem espaços)
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var PRODUCTS = [
    { n: 'Sneaker Court Azul', c: 'sneakers', img: 'card-1', d: 'Azul, laranja e branco para quem joga com ritmo.' },
    { n: 'Sneaker Branco Indoor', c: 'sneakers', img: 'card-2', d: 'Branco limpo com sola clara, leve e versátil.' },
    { n: 'Sneaker Gelo', c: 'sneakers', img: 'card-3', d: 'Tons claros com detalhes em vermelho.' },
    { n: 'Conjunto Treino Preto', c: 'conjuntos', img: 'card-4', d: 'T-shirt e calções pretos, simples e confortáveis.' },
    { n: 'Conjunto Preto e Amarelo', c: 'conjuntos', img: 'card-5', d: 'Preto com detalhes amarelos que chamam a atenção.' },
    { n: 'Jersey Azul', c: 'jerseys', img: 'card-6', d: 'Jersey azul com padrão marcante, pronto para a bancada.' }
  ];
  var LABEL = { sneakers: 'Sneakers', conjuntos: 'Conjunto', jerseys: 'Jersey' };
  function wa(msg) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg); }

  /* Palavras e letras */
  $$('[data-words]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span> '; }).join('');
  });
  $$('[data-chars]').forEach(function (el) {
    el.innerHTML = el.textContent.trim().split('').map(function (c, i) { return '<span class="ch" aria-hidden="true"><span style="--i:' + i + '">' + c + '</span></span>'; }).join('');
  });

  /* Entrada */
  var loader = $('#loader'), started = false, hd = $('#hd'), burger = $('#burger'), menu = $('#menu');
  function start() {
    if (started) return; started = true;
    loader.classList.add('done');
    if (!menu.classList.contains('open')) document.body.classList.remove('lock');
    initReveal();
    setTimeout(function () { loader.style.display = 'none'; }, 1300);
    slider.play();
  }
  document.body.classList.add('lock');
  window.addEventListener('load', function () { setTimeout(start, 1500); });
  setTimeout(start, 3500);

  function count(el) {
    var to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = null;
    function f(t) {
      t0 = t0 || t; var p = Math.min(1, (t - t0) / 1600), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec).replace('.', ','); if (p < 1) requestAnimationFrame(f);
    }
    if (reduce) el.textContent = String(to).replace('.', ','); else requestAnimationFrame(f);
  }
  function initReveal() {
    var els = $$('.rv, [data-words], [data-chars]');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); $$('[data-count]').forEach(count); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('in'); $$('[data-count]', x.target).forEach(count); io.unobserve(x.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e, i) { if (e.classList.contains('rv')) e.style.setProperty('--d', (i % 4) * 0.08 + 's'); io.observe(e); });
  }

  /* Cabeçalho e menu (hambúrguer só abaixo de 1024px) */
  var desk = window.matchMedia('(min-width: 1024px)');
  function onScroll() { hd.classList.toggle('sc', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (started) document.body.classList.toggle('lock', open);
    menu.inert = !open && !desk.matches;
  }
  function syncMenu() { if (desk.matches) setMenu(false); else menu.inert = !menu.classList.contains('open'); }
  if (desk.addEventListener) desk.addEventListener('change', syncMenu); else if (desk.addListener) desk.addListener(syncMenu);
  syncMenu();
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Slider do topo */
  var slider = (function () {
    var hero = $('.hero'), slides = $$('.slide', hero), total = slides.length, dots = $('#dots'), cur = 0, timer, DUR = 6000, x0 = null;
    hero.style.setProperty('--dur', DUR + 'ms');
    $('.cnt', hero).innerHTML = '<b id="cur">01</b> / ' + pad(total);
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Slide ' + (i + 1) + ' de ' + total + ': ' + s.dataset.title);
      b.innerHTML = '<i>' + pad(i + 1) + '</i><span>' + s.dataset.title + '</span>';
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    var btns = $$('button', dots), h1 = $('.hero h1'), hIdx = 0, hT;
    function headline(i) {
      if (i === hIdx) return; hIdx = i;
      var t = slides[i].dataset.h; clearTimeout(hT); h1.classList.add('out');
      hT = setTimeout(function () {
        h1.classList.remove('in'); h1.classList.add('swap'); h1.setAttribute('aria-label', t);
        h1.innerHTML = t.split(' ').map(function (w, k) { return '<span class="w" aria-hidden="true"><span style="--i:' + k + '">' + w + '</span></span> '; }).join('');
        void h1.offsetWidth; h1.classList.remove('out'); h1.classList.add('in');
      }, reduce ? 0 : 260);
    }
    function go(i) {
      cur = (i + total) % total;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === cur); });
      btns.forEach(function (b, k) {
        b.classList.remove('on'); b.removeAttribute('aria-current');
        if (k === cur) { void b.offsetWidth; b.classList.add('on'); b.setAttribute('aria-current', 'true'); }
      });
      headline(cur);
      $('#capT').textContent = slides[cur].dataset.title; $('#capX').textContent = slides[cur].dataset.text;
      $('#capN').textContent = 'Slide ' + pad(cur + 1) + ' de ' + pad(total); $('#cur').textContent = pad(cur + 1);
      play();
    }
    function play() { clearTimeout(timer); if (reduce || document.hidden) return; timer = setTimeout(function () { go(cur + 1); }, DUR); }
    $('#prev').addEventListener('click', function () { go(cur - 1); });
    $('#next').addEventListener('click', function () { go(cur + 1); });
    hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { document.hidden ? clearTimeout(timer) : go(cur); });
    btns[0].classList.add('on');
    return { play: function () { go(0); } };
  })();

  /* Palavra que gira */
  var rot = $$('#rot span'), ri = 0;
  if (rot.length && !reduce) setInterval(function () {
    var c = rot[ri]; ri = (ri + 1) % rot.length; c.className = 'off'; rot[ri].className = 'on';
    setTimeout(function () { c.className = ''; }, 650);
  }, 2400);

  /* Coleção: carrossel com setas e numeração */
  var track = $('#track'), prog = $('#prog');
  track.innerHTML = PRODUCTS.map(function (p, i) {
    return '<article class="card" data-c="' + p.c + '" style="--i:' + i + '">' +
      '<div class="card__img"><img src="img/' + p.img + '.webp" loading="lazy" alt="' + p.n + '"></div>' +
      '<div class="card__body"><span class="card__cat">' + LABEL[p.c] + '</span><h3>' + p.n + '</h3><p class="card__desc">' + p.d + '</p>' +
      '<a class="btn" target="_blank" rel="noopener" href="' + wa('Olá! Gostaria de pedir: ' + p.n + '.') + '">Pedir no WhatsApp</a></div></article>';
  }).join('');
  function vis() { return $$('.card:not(.hide)', track); }
  function step() { var c = vis()[0]; return c ? c.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 16) : 300; }
  function updRail() {
    var n = vis().length, i = Math.min(n - 1, Math.max(0, Math.round(track.scrollLeft / step())));
    var max = track.scrollWidth - track.clientWidth;
    $('#cCur').textContent = pad(n ? i + 1 : 0); $('#cTot').textContent = pad(n);
    prog.style.transform = 'scaleX(' + (max > 2 ? Math.max(.12, track.scrollLeft / max) : 1) + ')';
    $('#cPrev').disabled = track.scrollLeft < 4; $('#cNext').disabled = track.scrollLeft > max - 4;
    $('#cPrev').style.opacity = $('#cPrev').disabled ? .35 : 1; $('#cNext').style.opacity = $('#cNext').disabled ? .35 : 1;
  }
  track.addEventListener('scroll', function () { requestAnimationFrame(updRail); }, { passive: true });
  window.addEventListener('resize', updRail);
  $('#cPrev').addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
  $('#cNext').addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#cNext').click(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); $('#cPrev').click(); }
  });
  function filter(f) {
    $$('#chips button').forEach(function (x) { x.classList.toggle('on', x.dataset.f === f); });
    var n = 0;
    $$('.card', track).forEach(function (c) {
      var show = f === 'todos' || c.dataset.c === f; c.classList.toggle('hide', !show);
      if (show) { c.style.setProperty('--i', n++); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
    });
    track.scrollLeft = 0; updRail();
  }
  $('#chips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filter(b.dataset.f); });
  $$('[data-go]').forEach(function (a) { a.addEventListener('click', function () { filter(a.dataset.go); }); });
  updRail();

  /* Perguntas: só uma aberta */
  $$('#faq details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) $$('#faq details').forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* Formulário e WhatsApp */
  var sel = $('#fProd');
  sel.innerHTML = '<option value="">Ainda não sei</option>' + PRODUCTS.map(function (p) { return '<option>' + p.n + '</option>'; }).join('');
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = $('#fNome').value.trim();
    if (!nome) { $('#fNome').focus(); return; }
    var msg = 'Olá! Sou ' + nome + '.' + (sel.value ? ' Tenho interesse em: ' + sel.value + '.' : '') + ($('#fMsg').value.trim() ? ' ' + $('#fMsg').value.trim() : '');
    window.open(wa(msg), '_blank', 'noopener');
  });
  $('#wa').href = wa('Olá! Gostaria de saber mais sobre os produtos.');
  $('#yr').textContent = new Date().getFullYear();

  /* Progresso de leitura + secção atual */
  var sp = $('#sp');
  window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    sp.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) $$('.menu li a').forEach(function (a) { a.classList.toggle('cur', a.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { nio.observe(s); });
  }
})();