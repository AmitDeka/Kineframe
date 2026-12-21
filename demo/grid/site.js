(function () {
  // 1. Mobile navigation toggle (shared across Playground, Cheatsheet, and Docs)
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.grid-nav-links');

  if (toggle && navLinks) {
    function setOpen(open) {
      navLinks.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      const label = toggle.querySelector('.nav-toggle-label');
      if (label) label.textContent = open ? 'Close' : 'Menu';
    }

    toggle.addEventListener('click', () => {
      setOpen(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 736 && navLinks.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  // 2. Scroll-triggered reveals powered by Kineframe's own Free Core CSS animations
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(document.querySelectorAll('[data-kf-reveal]'));
  if (reduced || !targets.length || !('IntersectionObserver' in window)) return;

  targets.forEach((el) => el.classList.add('kf-reveal-hidden'));
  document.documentElement.classList.add('js');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const anim = el.dataset.kfReveal || 'kf-fade-in-up';
        const delay = el.dataset.kfDelay || '';
        el.classList.remove('kf-reveal-hidden');
        el.classList.add(anim, 'kf-fast');
        if (delay) el.classList.add(delay);
        observer.unobserve(el);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
})();
