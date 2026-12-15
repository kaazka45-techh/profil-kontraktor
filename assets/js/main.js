(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');

  const setMenu = (open) => {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      setMenu(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !toggle.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 860) setMenu(false);
    });
  }

  if (header) {
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const status = document.getElementById('contact-status');
    const submitButton = contactForm.querySelector('button[type="submit"]');

    const showStatus = (message, type) => {
      if (!status) return;
      status.textContent = message;
      status.className = `form-status is-visible is-${type}`;
    };

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        showStatus('Mohon lengkapi kolom yang wajib diisi dengan benar.', 'error');
        return;
      }

      const name = String(new FormData(contactForm).get('nama') || '').trim();
      const service = String(new FormData(contactForm).get('layanan') || '').trim();
      showStatus(
        `Terima kasih, ${name || 'Bapak/Ibu'}! Permintaan konsultasi untuk layanan ${service || 'yang dipilih'} berhasil disimulasikan. Formulir ini adalah demo dan tidak mengirim data ke server.`,
        'success'
      );

      if (submitButton) {
        submitButton.textContent = 'Terkirim (demo)';
        submitButton.disabled = true;
        window.setTimeout(() => {
          submitButton.textContent = 'Kirim Permintaan';
          submitButton.disabled = false;
        }, 2500);
      }

      contactForm.reset();
    });
  }
})();
