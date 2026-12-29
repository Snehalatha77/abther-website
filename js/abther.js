/* ============================================================
   AbTher Biotech — site interactions (vanilla JS, no jQuery)
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---- Page loader ---- */
    var loader = document.querySelector('.ab-loader');
    if (loader) {
      var hideLoader = function () { loader.classList.add('is-loaded'); };
      window.addEventListener('load', hideLoader);
      setTimeout(hideLoader, 1200);
    }

    /* ---- Header: transparent overlay → solid on scroll ---- */
    var navWrap = document.querySelector('.ab-nav-wrap');
    var topbar = document.querySelector('.ab-topbar');
    var toTopBtn = document.querySelector('.scroll-top');
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      var solid = y > 60;
      if (navWrap) navWrap.classList.toggle('scrolled', solid);
      if (topbar) topbar.classList.toggle('hidden', solid);
      if (toTopBtn) toTopBtn.classList.toggle('is-visible', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---- Hero background video ---- */
    var heroVideo = document.querySelector('.hero-video');
    if (heroVideo) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        heroVideo.removeAttribute('autoplay');
        try { heroVideo.pause(); } catch (e) {}
      } else {
        var tryPlay = heroVideo.play();
        if (tryPlay && tryPlay.catch) { tryPlay.catch(function () {}); }
      }
    }

    /* ---- Scroll to top ---- */
    if (toTopBtn) {
      toTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* ---- Current year ---- */
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    /* ---- Scroll reveal ---- */
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---- Animated counters ---- */
    function animateCounter(el) {
      var target = parseFloat(el.getAttribute('data-counter'));
      var decimals = (el.getAttribute('data-counter').split('.')[1] || '').length;
      var dur = 1600, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.textContent = decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    var counters = document.querySelectorAll('[data-counter]');
    if ('IntersectionObserver' in window && counters.length) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCounter(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(animateCounter);
    }

    /* ---- Contact form: client-side validation + mailto (no fake delivery) ---- */
    var form = document.getElementById('enquiryForm');
    if (form) {
      var CONTACT_EMAIL = 'abther.biotech@gmail.com';

      function setError(field, msg) {
        var input = form.querySelector('[name="' + field + '"]');
        var err = form.querySelector('[data-error="' + field + '"]');
        if (input) input.classList.add('is-invalid');
        if (err) { err.textContent = msg; err.classList.add('show'); }
      }
      function clearError(input) {
        input.classList.remove('is-invalid');
        var err = form.querySelector('[data-error="' + input.name + '"]');
        if (err) err.classList.remove('show');
      }
      form.querySelectorAll('input, select, textarea').forEach(function (inp) {
        inp.addEventListener('input', function () { clearError(inp); });
        inp.addEventListener('change', function () { clearError(inp); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        var data = {};
        ['name', 'email', 'organisation', 'category', 'message'].forEach(function (f) {
          var el = form.querySelector('[name="' + f + '"]');
          data[f] = el ? el.value.trim() : '';
        });

        if (!data.name) { setError('name', 'Please enter your name.'); ok = false; }
        if (!data.email) { setError('email', 'Please enter your email.'); ok = false; }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { setError('email', 'Please enter a valid email address.'); ok = false; }
        if (!data.category || data.category === '') { setError('category', 'Please choose an enquiry type.'); ok = false; }
        if (!data.message || data.message.length < 10) { setError('message', 'Please add a short message (at least 10 characters).'); ok = false; }

        if (!ok) {
          var firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        // Build a real mailto draft — nothing is "sent" silently or faked.
        var subject = 'Website enquiry (' + data.category + ') — ' + data.name;
        var body =
          'Name: ' + data.name + '\n' +
          'Email: ' + data.email + '\n' +
          'Company / Institution: ' + (data.organisation || '—') + '\n' +
          'Enquiry type: ' + data.category + '\n\n' +
          'Message:\n' + data.message + '\n';
        var mailto = 'mailto:' + CONTACT_EMAIL +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);

        var success = form.querySelector('.form-success');
        if (success) {
          success.classList.add('show');
          success.innerHTML = 'Thanks, ' + escapeHtml(data.name.split(' ')[0]) +
            '. Your email app is opening with your message pre-filled to <strong>' + CONTACT_EMAIL +
            '</strong>. If it does not open, email us directly at that address.';
        }
        window.location.href = mailto;
        form.reset();
      });

      function escapeHtml(s) {
        return s.replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
      }
    }

  });
})();
