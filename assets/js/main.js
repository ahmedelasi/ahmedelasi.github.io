/* PortfolioDIY export — main.js
   Vanilla JS only. Zero framework dependencies.
   Every feature degrades gracefully without JS.
*/

(function () {
  'use strict';

  /* ── Navbar: scroll shadow + mobile toggle ── */
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('navbar--scrolled', window.scrollY > 8);
    }, { passive: true });

    var toggle = navbar.querySelector('.navbar__toggle');
    var navLinks = navbar.querySelector('.navbar__links');
    if (toggle && navLinks) {
      toggle.addEventListener('click', function () {
        var isOpen = navLinks.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      /* Close on outside click */
      document.addEventListener('click', function (e) {
        if (!navbar.contains(e.target)) {
          navLinks.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ── Contact form: async submit + validation ── */
  var form = document.querySelector('.contact-form');
  if (form) {
    var statusEl = form.querySelector('.contact-form__status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;

      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

      var data = new FormData(form);

      fetch(form.action, { method: 'POST', body: data })
        .then(function (res) { return res.json(); })
        .then(function (json) {
          if (json.ok) {
            showStatus('success', 'Thanks — I’ll be in touch!');
            form.reset();
          } else {
            showStatus('error', json.message || 'Something went wrong. Please try again.');
          }
        })
        .catch(function () {
          showStatus('error', 'Could not send. Please email me directly.');
        })
        .finally(function () {
          if (btn) { btn.disabled = false; btn.textContent = 'Send message'; }
        });
    });

    function validateForm(f) {
      var valid = true;
      f.querySelectorAll('[required]').forEach(function (field) {
        var empty = !field.value.trim();
        field.classList.toggle('is-invalid', empty);
        if (empty) valid = false;
      });
      return valid;
    }

    function showStatus(type, msg) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'contact-form__status is-' + type;
    }

    /* Clear invalid state on input */
    form.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        field.classList.remove('is-invalid');
      });
    });
  }

  /* ── Custom cursor (opt-in — present only when theme.effects.cursor) ── */
  var cursorDot = document.querySelector('.cursor-dot');
  var cursorOutline = document.querySelector('.cursor-outline');
  if (cursorDot && cursorOutline && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.documentElement.classList.add('cursor-active');
    window.addEventListener('mousemove', function (e) {
      var pos = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
      cursorDot.style.transform = pos;
      cursorOutline.style.transform = pos;
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest && e.target.closest('a, button')) cursorOutline.classList.add('is-hovering');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest && e.target.closest('a, button')) cursorOutline.classList.remove('is-hovering');
    });
  }

  /* ── Scroll reveal (opt-in — present only when theme.effects.reveal) ── */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
      }
    });
  });

})();


(function () {
  var d = document;
  var ID = 'pdiy-credit';
  var CSS = "position:fixed;right:16px;bottom:16px;z-index:2147483647;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:rgba(13,15,20,0.92);color:#fff;font:600 13.5px/1 system-ui,-apple-system,'Segoe UI',sans-serif;text-decoration:none;border:1px solid rgba(255,255,255,0.22);box-shadow:0 6px 24px rgba(0,0,0,0.4);letter-spacing:0.01em";
  var INNER = '<svg width="18" height="18" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pdyg-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient><linearGradient id="pdyg-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M32 32 L32 3 L50 16.5 Z" fill="url(#pdyg-a)"/><path d="M32 32 L61 32 L47.5 50 Z" fill="url(#pdyg-b)"/><path d="M32 32 L32 61 L14 47.5 Z" fill="#6366f1"/><path d="M32 32 L3 32 L16.5 14 Z" fill="#4338ca"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg><span>Made with PortfolioDIY</span>';
  function make() {
    var a = d.createElement('a');
    a.id = ID;
    a.href = 'https://portfoliodiy.com';
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'Made with PortfolioDIY');
    a.style.cssText = CSS;
    a.innerHTML = INNER;
    return a;
  }
  function ensure() {
    if (!d.body) return;
    var a = d.getElementById(ID);
    if (a && a.tagName === 'A' && d.body.contains(a)) {
      var s = window.getComputedStyle(a);
      if (s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.5) {
        a.style.cssText = CSS;
        return;
      }
      a.parentNode.removeChild(a);
    }
    d.body.appendChild(make());
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ensure);
  else ensure();
  try {
    new MutationObserver(function () {
      var a = d.getElementById(ID);
      if (!a || !d.body || !d.body.contains(a)) ensure();
    }).observe(d.documentElement, { childList: true, subtree: true });
  } catch (e) { /* very old browsers: interval below still covers it */ }
  setInterval(ensure, 2500);
})();
