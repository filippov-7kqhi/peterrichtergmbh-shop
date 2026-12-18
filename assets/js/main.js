/* Peter Richter GmbH – mobile menu, smooth scroll, legal dialogs */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function isMenuOpen() {
    return toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 768px)');
    var onBreakpoint = function (event) {
      if (event.matches) setMenu(false);
    };
    if (desktop.addEventListener) {
      desktop.addEventListener('change', onBreakpoint);
    } else if (desktop.addListener) {
      desktop.addListener(onBreakpoint);
    }
  }

  /* ---------- Legal dialogs ---------- */
  var dialogs = Array.prototype.slice.call(document.querySelectorAll('dialog.legal-dialog'));

  function anyDialogOpen() {
    return dialogs.some(function (d) { return d.open; });
  }

  function openDialog(id) {
    var dialog = document.getElementById(id);
    if (!dialog || dialog.tagName !== 'DIALOG' || typeof dialog.showModal !== 'function') return false;
    dialogs.forEach(function (d) {
      if (d.open && d !== dialog) d.close();
    });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    root.classList.add('dialog-open');
    return true;
  }

  dialogs.forEach(function (dialog) {
    dialog.addEventListener('close', function () {
      if (!anyDialogOpen()) root.classList.remove('dialog-open');
      if (window.location.hash === '#' + dialog.id && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });

    // Click on the backdrop closes the dialog
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.querySelectorAll('[data-dialog-close]').forEach(function (button) {
      button.addEventListener('click', function () {
        dialog.close();
      });
    });
  });

  document.querySelectorAll('[data-dialog-open]').forEach(function (button) {
    button.addEventListener('click', function () {
      openDialog(button.getAttribute('data-dialog-open'));
    });
  });

  function openFromHash() {
    var id = window.location.hash.slice(1);
    if (id === 'impressum' || id === 'datenschutz') openDialog(id);
  }

  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  /* ---------- Smooth scroll for in-page links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();

      if (target.tagName === 'DIALOG') {
        openDialog(id);
        return;
      }

      target.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });

      if (window.history.pushState) {
        window.history.pushState(null, '', '#' + id);
      }

      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- Current year ---------- */
  var year = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach(function (el) {
    if (year >= 2026) el.textContent = String(year);
  });
})();
