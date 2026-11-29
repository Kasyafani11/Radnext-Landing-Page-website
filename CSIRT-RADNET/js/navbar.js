/* Navbar interaktif: dipakai semua halaman */
(function () {
  const navbar = document.querySelector('.navbar');
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('navLinks');
  if (!navbar || !btn || !menu) return;
  const icon = btn.querySelector('i');

  function setOpen(open) {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  }

  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!menu.classList.contains('open'));
  });

  // Tutup saat link diklik, klik di luar, tekan Esc, atau layar melebar
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1100) setOpen(false);
  });

  // Bayangan navbar saat halaman di-scroll
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Scrollspy: tandai menu aktif sesuai section yang sedang dilihat
  const hashLinks = Array.from(menu.querySelectorAll('a[href*="#"]'))
    .filter((a) => {
      const u = new URL(a.getAttribute('href'), location.href);
      return u.hash.length > 1 && u.pathname === location.pathname && document.querySelector(u.hash);
    });
  if (hashLinks.length && 'IntersectionObserver' in window) {
    const pageLink = menu.querySelector('a.active');
    const map = new Map(hashLinks.map((a) => [new URL(a.href).hash, a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const link = map.get('#' + en.target.id);
        if (!link) return;
        menu.querySelectorAll('a.active').forEach((a) => a.classList.remove('active'));
        link.classList.add('active');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    map.forEach((_, hash) => io.observe(document.querySelector(hash)));
    window.addEventListener('scroll', () => {
      if (window.scrollY < 80 && pageLink) {
        menu.querySelectorAll('a.active').forEach((a) => a.classList.remove('active'));
        pageLink.classList.add('active');
      }
    }, { passive: true });
  }
})();
