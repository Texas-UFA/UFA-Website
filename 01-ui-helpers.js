/* ════════════════════════════════════════════════════════════════
   SHARED UI HELPERS (batch 1)
   ufaIcon()    line icons in the same style as the portal sidebar
   ufaSkel()    skeleton placeholder shown while a list loads
   ufaNotice()  toast message (replaces the browser's alert box)
   ufaConfirm() yes / no dialog, returns a Promise of true or false
   ufaPrompt()  one-field dialog, returns a Promise of text or null
   Defined before every other portal script so any of them can call these.
   ════════════════════════════════════════════════════════════════ */
(function () {
  var PATHS = {
    clock:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    horn:   '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    file:   '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    clip:   '<path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/>',
    mail:   '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    phone:  '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    check:  '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    eye:    '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 5.4-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    alert:  '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
    x:      '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  window.ufaIcon = function (name, size) {
    var s = size || 16;
    return '<svg class="ufa-ico" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (PATHS[name] || '') + '</svg>';
  };

  window.ufaSkel = function () {
    return '<div class="ufa-skel-list" role="status" aria-label="Loading"><i></i><i></i><i></i></div>';
  };

  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lines(t) { return esc(t).replace(/\n/g, '<br>'); }

  /* ── Toast ─────────────────────────────────────────────────────── */
  window.ufaNotice = function (msg, kind) {
    var text = String(msg == null ? '' : msg);
    if (!kind) kind = /error|could not|couldn't|failed|please enter|invalid/i.test(text) ? 'err' : 'info';
    var wrap = document.getElementById('ufa-toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'ufa-toasts';
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    var t = document.createElement('div');
    t.className = 'ufa-toast ufa-toast-' + kind;
    t.setAttribute('role', kind === 'err' ? 'alert' : 'status');
    t.innerHTML = '<span class="ufa-toast-ic">' + ufaIcon(kind === 'ok' ? 'check' : 'alert', 18) + '</span><span class="ufa-toast-t">' + lines(text) +
      '</span><button type="button" class="ufa-toast-x" aria-label="Dismiss">' + ufaIcon('x', 16) + '</button>';
    function close() { if (t.parentNode) t.parentNode.removeChild(t); }
    t.querySelector('.ufa-toast-x').addEventListener('click', close);
    wrap.appendChild(t);
    setTimeout(close, kind === 'err' ? 9000 : 6000);
  };

  /* ── Dialogs ───────────────────────────────────────────────────── */
  var VERBS = [
    [/^delete/i, 'Delete', true], [/^remove/i, 'Remove', true], [/^deny/i, 'Deny and remove', true],
    [/^cancel/i, 'Cancel meeting', true], [/^reset/i, 'Reset', true], [/^take the points back/i, 'Take points back', true],
    [/^import/i, 'Import', false], [/^publish/i, 'Publish', false], [/send anyway\?\s*$/i, 'Send anyway', false]
  ];

  function dialog(opts) {
    return new Promise(function (resolve) {
      var prevFocus = document.activeElement;
      var prevOverflow = document.body.style.overflow;
      var back = document.createElement('div');
      back.className = 'ufa-dlg-back';
      var hasInput = opts.input !== undefined;
      back.innerHTML =
        '<div class="ufa-dlg" role="' + (hasInput ? 'dialog' : 'alertdialog') + '" aria-modal="true" aria-labelledby="ufa-dlg-msg">' +
          '<div class="ufa-dlg-msg" id="ufa-dlg-msg">' + lines(opts.message) + '</div>' +
          (hasInput ? '<input class="ufa-dlg-input" type="text" autocomplete="off" aria-labelledby="ufa-dlg-msg">' : '') +
          '<div class="ufa-dlg-foot">' +
            '<button type="button" class="ufa-dlg-no">' + esc(opts.noLabel) + '</button>' +
            '<button type="button" class="ufa-dlg-ok' + (opts.danger ? ' is-danger' : '') + '">' + esc(opts.okLabel) + '</button>' +
          '</div>' +
        '</div>';
      var input = back.querySelector('.ufa-dlg-input');
      var ok = back.querySelector('.ufa-dlg-ok');
      var no = back.querySelector('.ufa-dlg-no');
      if (input) input.value = opts.input == null ? '' : String(opts.input);

      function done(value) {
        document.removeEventListener('keydown', onKey, true);
        if (back.parentNode) back.parentNode.removeChild(back);
        document.body.style.overflow = prevOverflow;
        try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) {}
        resolve(value);
      }
      function accept() { done(hasInput ? input.value : true); }
      function reject() { done(hasInput ? null : false); }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); reject(); return; }
        if (e.key === 'Enter' && hasInput && document.activeElement === input) { e.preventDefault(); accept(); return; }
        if (e.key === 'Tab') {   // keep focus inside the dialog
          var f = [input, no, ok].filter(Boolean);
          var i = f.indexOf(document.activeElement);
          e.preventDefault();
          f[(i + (e.shiftKey ? f.length - 1 : 1) + f.length) % f.length].focus();
        }
      }
      ok.addEventListener('click', accept);
      no.addEventListener('click', reject);
      back.addEventListener('mousedown', function (e) { if (e.target === back) reject(); });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(back);
      document.body.style.overflow = 'hidden';
      if (input) { input.focus(); input.select(); } else { (opts.danger ? no : ok).focus(); }
    });
  }

  window.ufaConfirm = function (message, okLabel) {
    var text = String(message == null ? '' : message), label = okLabel || 'Confirm', danger = false;
    if (!okLabel) {
      for (var i = 0; i < VERBS.length; i++) {
        if (VERBS[i][0].test(text.trim())) { label = VERBS[i][1]; danger = VERBS[i][2]; break; }
      }
    }
    return dialog({ message: text, okLabel: label, noLabel: 'Go back', danger: danger });
  };

  window.ufaPrompt = function (message, value) {
    return dialog({ message: String(message == null ? '' : message), okLabel: 'Save', noLabel: 'Cancel', input: value == null ? '' : value });
  };
})();
