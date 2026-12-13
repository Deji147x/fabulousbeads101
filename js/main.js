(function () {
  'use strict';

  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // CTAs with data-interest preselect the form's interest field
  var interest = document.getElementById('interest');
  document.querySelectorAll('[data-interest]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (!interest) return;
      var want = el.getAttribute('data-interest');
      Array.prototype.forEach.call(interest.options, function (o) {
        if (o.text.indexOf(want) === 0) interest.value = o.value;
      });
    });
  });

  // CTA click tracking (works with GA4 / gtag or Meta Pixel if added later)
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-cta]');
    if (!el) return;
    var label = el.getAttribute('data-cta');
    if (typeof window.gtag === 'function') window.gtag('event', 'cta_click', { cta: label });
    if (typeof window.fbq === 'function') window.fbq('trackCustom', 'CTAClick', { cta: label });
  });

  // Order form: composes an email or text message (no backend needed)
  var form = document.getElementById('order-form');
  var note = document.getElementById('form-note');
  function buildMessage() {
    var d = new FormData(form);
    return [
      'Hi Christina! I found you on fabulousbeads101.com.',
      'Interested in: ' + d.get('interest'),
      'Name: ' + d.get('name'),
      'Phone: ' + d.get('phone'),
      d.get('email') ? 'Email: ' + d.get('email') : '',
      d.get('date') ? 'Needed by: ' + d.get('date') : '',
      d.get('qty') ? 'Quantity / guests: ' + d.get('qty') : '',
      'Idea: ' + d.get('idea'),
      'Please apply my website offer.'
    ].filter(Boolean).join('\n');
  }
  function valid() {
    var ok = form.name.value.trim() && form.phone.value.trim() && form.idea.value.trim();
    note.textContent = ok ? 'Opening your message app...' : 'Please add your name, phone and idea so Christina can reply.';
    note.classList.toggle('error', !ok);
    return ok;
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid()) return;
      var subject = 'Custom order request: ' + form.interest.value;
      window.location.href = 'mailto:fabulousbeads101@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildMessage());
    });
    document.getElementById('send-sms').addEventListener('click', function () {
      if (!valid()) return;
      window.location.href = 'sms:+14432736694?&body=' + encodeURIComponent(buildMessage());
    });
  }

  // Shop filters
  var chips = document.querySelectorAll('.chip');
  var products = document.querySelectorAll('.product');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
      products.forEach(function (p) {
        p.hidden = !(f === 'all' || (' ' + p.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') > -1);
      });
    });
  });

  // "Request This" / "Customize" on a product pre-fills the idea field
  document.querySelectorAll('[data-product]').forEach(function (el) {
    el.addEventListener('click', function () {
      var idea = form && form.idea;
      if (idea && !idea.value) idea.value = 'I would like this item (or a custom version): ' + el.getAttribute('data-product') + '\n';
    });
  });

  // Social links not yet configured (href="#") don't jump the page
  document.querySelectorAll('[data-social]').forEach(function (a) {
    if (a.getAttribute('href') === '#') {
      a.removeAttribute('target');
      a.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
