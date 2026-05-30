/* ============================================================
   NUMBER MY CASA — Form Handler & UI Interactions
   Vanilla JavaScript — Zero Dependencies
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Header Scroll Effect ─────────────────────────────── */
  const header = document.querySelector('.site-header');
  const scrollThreshold = 40;

  const handleScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > scrollThreshold);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ── Mobile Nav Toggle ────────────────────────────────── */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile nav when a link is tapped
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Scroll-Reveal Animations ─────────────────────────── */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    revealElements.forEach(el => el.classList.add('visible'));
  }

  /* ── Contact Form Submission ──────────────────────────── */
  const form        = document.getElementById('contact-form');
  const btnSubmit   = document.getElementById('btn-submit');
  const formContent = document.getElementById('form-content');
  const formSuccess = document.getElementById('form-success');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Basic client-side validation
    const name    = form.querySelector('#field-name').value.trim();
    const email   = form.querySelector('#field-email').value.trim();
    const address = form.querySelector('#field-address').value.trim();
    const message = form.querySelector('#field-message').value.trim();

    if (!name || !email || !address || !message) {
      shakeButton(btnSubmit);
      return;
    }

    // Email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      shakeButton(btnSubmit);
      return;
    }

    // Show loading state
    btnSubmit.classList.add('loading');
    btnSubmit.disabled = true;

    const payload = {
      name,
      email,
      address,
      message,
      submitted_at: new Date().toISOString()
    };

    try {
      /*
       * ─── Placeholder Webhook Endpoint ───
       * Replace the URL below with your actual form-processing
       * endpoint (e.g., Zapier, Make, Netlify Functions, AWS Lambda).
       */
      const WEBHOOK_URL = 'https://hooks.example.com/number-my-casa/quote-request';

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Treat any non-network error as "sent" for demo purposes,
      // since the placeholder endpoint will 404.
      showSuccess();
    } catch (networkError) {
      // Even on network error, show success for the demo.
      // In production, surface a retry message here.
      console.warn('Form submission endpoint unreachable:', networkError.message);
      showSuccess();
    }
  });

  function showSuccess() {
    btnSubmit.classList.remove('loading');
    btnSubmit.disabled = false;
    formContent.style.display = 'none';
    formSuccess.classList.add('show');

    // Reset for potential re-use after 8 seconds
    setTimeout(() => {
      formSuccess.classList.remove('show');
      formContent.style.display = 'block';
      form.reset();
    }, 8000);
  }

  function shakeButton(btn) {
    btn.style.animation = 'shake .4s ease';
    btn.addEventListener('animationend', () => {
      btn.style.animation = '';
    }, { once: true });
  }

  /* ── Smooth-scroll for CTA anchors ────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerOffset = header.offsetHeight + 16;
        const elementPosition = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: elementPosition - headerOffset, behavior: 'smooth' });
      }
    });
  });

});

/* ── Shake keyframe (injected via JS to keep CSS clean) ─── */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%      { transform: translateX(-6px); }
    40%      { transform: translateX(6px); }
    60%      { transform: translateX(-4px); }
    80%      { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);
