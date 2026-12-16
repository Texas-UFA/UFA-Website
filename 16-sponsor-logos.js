/* Sponsor logos: trim empty (transparent or white) margins so a padded logo file
   renders at its true size. If the image host blocks canvas access (no CORS),
   this quietly does nothing and the logo shows as uploaded. */
(function () {
  document.querySelectorAll('.sponsor-logo-link img').forEach(function (img) {
    var probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.onload = function () {
      try {
        var w = probe.naturalWidth, h = probe.naturalHeight;
        var scale = Math.min(1, 800 / Math.max(w, h));
        var cw = Math.round(w * scale), ch = Math.round(h * scale);
        var c = document.createElement('canvas'); c.width = cw; c.height = ch;
        var ctx = c.getContext('2d'); ctx.drawImage(probe, 0, 0, cw, ch);
        var d = ctx.getImageData(0, 0, cw, ch).data;
        var x0 = cw, y0 = ch, x1 = -1, y1 = -1;
        for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) {
          var i = (y * cw + x) * 4;
          var ink = d[i + 3] > 24 && (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245);
          if (ink) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 < 0) return;
        var m = 4;
        x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(cw - 1, x1 + m); y1 = Math.min(ch - 1, y1 + m);
        if ((x1 - x0 + 1) > cw * 0.92 && (y1 - y0 + 1) > ch * 0.92) return;   // already tight
        var out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
        out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
        img.src = out.toDataURL('image/png');
        img.classList.add('is-trimmed');
      } catch (e) { /* canvas blocked: keep the original */ }
    };
    probe.src = img.currentSrc || img.src;
  });
})();
