  // pdf.js and page-flip together are a heavy download and are only used by
  // the Publications flipbook, so they are no longer loaded up front for
  // every visitor — they're fetched here, on demand, the first time
  // initPubFlipbook() runs (see the showPage() hook below).
  let _pubFlipbookDepsPromise = null;
  function loadPubFlipbookDeps() {
    if (_pubFlipbookDepsPromise) return _pubFlipbookDepsPromise;
    function loadScript(src) {
      return new Promise(function (resolve, reject) {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = function () { reject(new Error('Failed to load ' + src)); };
        document.head.appendChild(s);
      });
    }
    _pubFlipbookDepsPromise = loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js')
      .then(function () { return loadScript('https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js'); });
    return _pubFlipbookDepsPromise;
  }
