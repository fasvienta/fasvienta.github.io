/* =========================================================
   Ferry — Storage Infrastructure
   Small, dependency-free interactions. All motion is
   gated on prefers-reduced-motion.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- sticky nav shadow ---- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- scroll reveal ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Auto-tag every section head + body block as reveal targets
     without editing markup by hand. */
  document.querySelectorAll('.section__head, .spec__row, .log__entry, .tags, .contact')
    .forEach(function (el) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      if (reduceMotion || !('IntersectionObserver' in window)) {
        el.classList.add('is-in');
      } else {
        var io2 = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        io2.observe(el);
      }
    });

  /* ---- count-up for telemetry stats ---- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }

    var dur = 1100;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!('IntersectionObserver' in window)) {
    counters.forEach(countUp);
  } else {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); cObs.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cObs.observe(el); });
  }

  /* ---- node health grid ---- */
  var nodes = document.getElementById('nodes');
  if (nodes) {
    var TOTAL = 48;
    for (var i = 0; i < TOTAL; i++) {
      var n = document.createElement('span');
      n.className = 'node';
      // almost all up; one warns, for realism
      if (i === 37) n.classList.add('node--warn');
      else n.classList.add('node--up');
      nodes.appendChild(n);
    }

    // Occasional subtle blink so it feels alive (motion-gated)
    if (!reduceMotion) {
      var cells = nodes.querySelectorAll('.node--up');
      setInterval(function () {
        var idx = Math.floor(Math.random() * cells.length);
        var cell = cells[idx];
        var prev = cell.style.opacity;
        cell.style.transition = 'opacity .25s ease';
        cell.style.opacity = '0.45';
        setTimeout(function () { cell.style.opacity = prev || '1'; }, 260);
      }, 1800);
    }
  }

  /* ---- telemetry ticker (throughput + p99 latency) ---- */
  var tp = document.getElementById('throughput');
  var lat = document.getElementById('latency');
  function jitter(base, spread, decimals) {
    var v = base + (Math.random() * 2 - 1) * spread;
    return v.toFixed(decimals);
  }
  function tick() {
    if (tp) tp.textContent = jitter(12.4, 1.6, 1) + ' GB/s';
    if (lat) lat.textContent = jitter(4.2, 0.9, 1) + ' ms';
  }
  tick();
  if (!reduceMotion) setInterval(tick, 2000);
})();
