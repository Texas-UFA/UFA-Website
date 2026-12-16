  /* ════════════════════════════════════════════════════════════════
     CONTACT FORM SUBMISSION (EmailJS)
       sendContactForm()  — validates + sends the Contact page form
     ════════════════════════════════════════════════════════════════ */
  emailjs.init('PxUtA58RXrKxmyCGh');

  /**
   * sendContactForm()
   * ------------------
   * Handles submission of the contact form on the Contact page.
   * Reads name, email, and message from the form inputs.
   * Sends the data to the configured email endpoint.
   * Shows a success or error message after submission.
   */
  function sendContactForm() {
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value.trim();
    const status = document.getElementById('contact-status');
    const btn = document.getElementById('contact-submit');

    // Lock button immediately to prevent double-clicks
    btn.disabled = true;
    btn.textContent = 'Sending...';

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !email || !message) {
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Please fill in all fields.';
      btn.disabled = false;
      btn.textContent = 'Send message';
      return;
    }
    if (!emailValid) {
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Please enter a valid email address.';
      btn.disabled = false;
      btn.textContent = 'Send message';
      return;
    }

    if (typeof emailjs === 'undefined' || !emailjs.send) {
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Our message service failed to load (an ad blocker or privacy extension may be blocking it). Please email us directly at financeassociationtx@gmail.com.';
      btn.disabled = false;
      btn.textContent = 'Send message';
      return;
    }

    emailjs.send('service_ljdm2zl', 'template_48yta8e', {
      name: name,
      email: email,
      subject: subject,
      message: message,
      // Aliases: EmailJS templates commonly reference these names in their
      // To/Reply-To fields. Sending all of them means the template works
      // whether it uses {{name}}/{{email}} or {{from_name}}/{{reply_to}}.
      from_name: name,
      from_email: email,
      reply_to: email,
      user_name: name,
      user_email: email,
      title: subject
    }).then(() => {
      status.style.display = 'block';
      status.style.color = 'green';
      status.textContent = 'Message sent! We\'ll get back to you as soon as possible.';
      btn.textContent = 'Sent!';
      document.getElementById('contact-name').value = '';
      document.getElementById('contact-email').value = '';
      document.getElementById('contact-message').value = '';
    }).catch((err) => {
      // Surface the real reason instead of hiding it — EmailJS returns
      // { status, text } describing exactly what went wrong.
      console.error('EmailJS send failed:', err);
      const detail = (err && (err.text || err.message)) ? ' (' + (err.text || err.message) + ')' : '';
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Something went wrong' + detail + '. Please email us directly at financeassociationtx@gmail.com.';
      btn.disabled = false;
      btn.textContent = 'Send message';
    });
  }

  // ── Load correct page on initial visit from direct URL ──
  // (Also handles the 404.html → index.html redirect: see 404.html for
  // why that file exists. It stashes the originally-requested path in
  // sessionStorage before bouncing here; we consume it once below and
  // restore the real-looking URL with history.replaceState so the
  // address bar still reads e.g. /publications, not /index.html.)
  (function() {
    const validPages = ['home','about','teams','join','publications','why-ufa','contact','portal','privacy'];
    const redirected = sessionStorage.getItem('ufa-redirect-path');
    let current;
    if (redirected) {
      sessionStorage.removeItem('ufa-redirect-path');
      current = redirected.replace(/^\/|\/$/g, '').split(/[?#]/)[0];
      if (!current) current = 'home';
      if (validPages.includes(current)) {
        history.replaceState({}, '', '/' + (current === 'home' ? '' : current));
      }
    } else {
      current = window.location.pathname.replace(/^\/|\/$/g, '');
    }
    if (!current) current = 'home';
    if (!validPages.includes(current)) {
      // Back-compat: honor old #hash links from before this site used real paths
      const hash = window.location.hash.replace('#', '');
      if (validPages.includes(hash)) current = hash;
    }
    if (current !== 'home' && document.getElementById('page-' + current)) {
      showPage(current, false);
    }
  })();

  // ── Browser back/forward button support ──
  window.addEventListener('popstate', function() {
    const validPages = ['home','about','teams','join','publications','why-ufa','contact','portal','privacy'];
    let current = window.location.pathname.replace(/^\/|\/$/g, '');
    if (!current) current = 'home';
    if (validPages.includes(current)) showPage(current, false);
  });
