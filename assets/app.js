/* Detailing Pros of Peoria, v1 Obsidian. Progressive enhancement only:
   without JS every section, image and link is still visible and usable. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktop = window.matchMedia('(min-width: 960px)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function showAllReveals() {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  try {
    /* Header state */
    var header = document.querySelector('.site-header');
    var onScrollHeader = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    /* Mobile menu */
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      }
    });

    /* Scroll reveal, with a hard fallback: no IntersectionObserver means everything shows at once */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      showAllReveals();
    }

    /* Process: the sticky photo follows whichever step is in the reading band */
    var story = document.getElementById('process');
    var stages = story.querySelectorAll('.stage');
    var steps = story.querySelectorAll('.step');
    var counter = story.querySelector('[data-count]');
    var setStage = function (i) {
      stages.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      steps.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
    };
    if ('IntersectionObserver' in window) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) setStage(Number(en.target.getAttribute('data-step')));
        });
      }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
      steps.forEach(function (s) { sio.observe(s); });
    }

    /* Gallery: pinned horizontal track on desktop, native swipe scroller elsewhere */
    var gallery = document.getElementById('gallery');
    var track = gallery.querySelector('.gallery-track');
    var ticking = false;
    var pinGallery = function () {
      var on = desktop.matches && !reduce.matches;
      gallery.classList.toggle('hpin', on);
      if (!on) track.style.transform = '';
      moveGallery();
    };
    var moveGallery = function () {
      ticking = false;
      if (!gallery.classList.contains('hpin')) return;
      var rect = gallery.getBoundingClientRect();
      var total = gallery.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -rect.top / total));
      var max = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
    };
    var requestMove = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(moveGallery); }
    };
    window.addEventListener('scroll', requestMove, { passive: true });
    window.addEventListener('resize', pinGallery);
    desktop.addEventListener('change', pinGallery);
    reduce.addEventListener('change', pinGallery);
    pinGallery();

    /* Cursor-reactive gold glow (fine pointers with motion allowed only) */
    var glow = document.querySelector('.glow');
    if (finePointer.matches && !reduce.matches) {
      var tx = -999, ty = -999, x = -999, y = -999, raf = null;
      var loop = function () {
        x += (tx - x) * 0.14;
        y += (ty - y) * 0.14;
        glow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) {
          raf = window.requestAnimationFrame(loop);
        } else {
          raf = null;
        }
      };
      window.addEventListener('pointermove', function (e) {
        tx = e.clientX;
        ty = e.clientY;
        glow.classList.add('on');
        if (!raf) raf = window.requestAnimationFrame(loop);
      }, { passive: true });
      document.addEventListener('mouseout', function (e) {
        if (!e.relatedTarget) glow.classList.remove('on');
      });
    }

    /* Quote form: front-end only. It opens a text to the shop with the details filled in; nothing is stored or sent by this page. */
    var form = document.getElementById('quote-form');
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var line = function (label, key) { return label + ': ' + (String(f.get(key) || '').trim() || '-'); };
      var msg = 'Quote request from the website\n' +
        line('Name', 'name') + '\n' +
        line('Phone', 'phone') + '\n' +
        line('Email', 'email') + '\n' +
        line('Vehicle', 'vehicle') + '\n' +
        line('Service', 'service') + '\n' +
        line('Where', 'where') + '\n' +
        line('Notes', 'notes');
      status.textContent = 'Your messages app should open with the request filled in. This page sends nothing by itself. If it does not open, call (309) 231-1743 to confirm your appointment.';
      window.location.href = 'sms:+13093231743?&body=' + encodeURIComponent(msg);
    });
  } catch (err) {
    /* Never leave content hidden because a script failed */
    showAllReveals();
    if (window.console && console.error) console.error('Site script error:', err);
  }
})();
