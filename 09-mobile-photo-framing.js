/* ──────────────────────────────────────────────────────────────────
   Mobile photo framing. Two dials per photo, doing different jobs:

     keep — fraction of the photo's HEIGHT kept. Trims top and bottom
            only, so nobody is lost left-to-right.
            Frame ratio = (naturalW / naturalH) / keep.

     zoom — a real scale(). Enlarges BOTH axes, so it DOES eat side
            margin — it is the only dial that makes people bigger, and
            it is set per photo against how much empty space that photo
            actually has beside the group.

   Deriving the frame from naturalWidth/naturalHeight is what makes the
   result identical on every handset.
   ────────────────────────────────────────────────────────────────── */
(function () {
  var FRAMES = [
    // [ selector, keep, object-position Y, frame IS the <img>, zoom ]
    ['.mission-band-img',                         .90, '62%', false, 1.22],
    ['.team-photo-tall.analyst-comp-photo',       0.78, '98%', false, 1.02],
    ['.team-photo-tall:not(.analyst-comp-photo)', 0.82, '45%', false, 1.00],
    ['.consult-split-photo',                      0.80, '60%', false, 1.15],
    ['.team-card-img:not(.analyst-card-img):not(.consulting-card-img)', 0.90, '45%', false, 1.00],
    ['.team-card-img.consulting-card-img',        0.86, '100%', false, 1.00],
    ['.team-card-img.analyst-card-img',           0.62, '100%', false, 1.00],
    ['.why-photo',                                .80, '48%', false, 1.85],
    ['.iv-social-photo-frame',                    0.83, '60%', false, 1.30],
    ['.invest-header-photo',                      0.84, '40%', true,  1.00],
    ['.about-dinner-photo',                       0.84, '88%', true,  1.18]
  ];

  function apply() {
    var mobile = window.matchMedia('(max-width: 768px)').matches;
    FRAMES.forEach(function (cfg) {
      var sel = cfg[0], keep = cfg[1], y = cfg[2], bare = cfg[3], zoom = cfg[4];
      document.querySelectorAll(sel).forEach(function (el) {
        var img = bare ? el : el.querySelector('img');
        if (!img) return;
        if (!mobile) {
          el.style.removeProperty('aspect-ratio');
          img.style.removeProperty('aspect-ratio');
          img.style.removeProperty('object-position');
          img.style.removeProperty('transform');
          img.style.removeProperty('transform-origin');
          return;
        }
        // Framing that does NOT depend on the image having decoded, so it is
        // already correct while the CSS fallback ratio is in force.
        img.style.setProperty('object-position', 'center ' + y, 'important');
        img.style.setProperty('transform', 'scale(' + zoom + ')', 'important');
        img.style.setProperty('transform-origin', 'center ' + y, 'important');

// Animate the FRAME, not the image. The image is scaled inside an
        // overflow:hidden frame, so translating it 24px moves content that is
        // already outside the clip — fade only, no slide. Moving .reveal up to
        // the frame makes the whole framed block move, matching desktop.
        if (!bare) {
          img.classList.remove('reveal');
          img.classList.remove('visible');
          if (!el.classList.contains('reveal')) {
            el.classList.add('reveal');
            if (typeof observer !== 'undefined') observer.observe(el);
          }
        }
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) {                 // still loading — keep the fallback ratio
          img.addEventListener('load', apply, { once: true });
          return;
        }
        // Ratio goes on the IMAGE, not the container — see the CSS note above.
        img.style.setProperty('aspect-ratio', String((w / h) / keep), 'important');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else { apply(); }
  window.addEventListener('load', apply);
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
})();
