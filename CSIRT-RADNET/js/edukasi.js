document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('incidentModal');
  const form = document.getElementById('incidentForm');
  const toast = document.getElementById('toastNotif');
  const toastMsg = document.getElementById('toastMessage');
  const closeBtn = document.getElementById('closeModalBtn');

  function showToast(msg) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 5000);
  }

  let lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.querySelectorAll('.open-incident-modal').forEach((b) => {
    b.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusable = modal.querySelectorAll('button, input, select, textarea, a[href]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('show')) closeModal();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Formulir belum terhubung ke sistem tiket. Hubungi 150-CSIRT atau cert@csirt.id untuk laporan insiden.');
    });
  }

  // ---------- Filter kategori + pencarian ----------
  const chips = document.querySelectorAll('#eduChips .edu-chip');
  const cards = Array.from(document.querySelectorAll('.edu-card'));
  const search = document.getElementById('eduSearch');
  const count = document.getElementById('eduCount');
  const empty = document.getElementById('eduEmpty');
  let filter = 'all';

  function apply() {
    const q = search ? search.value.trim().toLowerCase() : '';
    let shown = 0;
    cards.forEach((c) => {
      const okCat = filter === 'all' || c.dataset.cat === filter;
      const okQ = !q || c.dataset.search.includes(q);
      const show = okCat && okQ;
      c.hidden = !show;
      if (show) shown++;
    });
    count.textContent = `Menampilkan ${shown} dari ${cards.length} artikel`;
    empty.hidden = shown !== 0;
  }
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      filter = chip.dataset.filter;
      apply();
    })
  );
  if (search) search.addEventListener('input', apply);
  apply();

  // ---------- Kamus: hanya satu istilah terbuka ----------
  const items = document.querySelectorAll('#eduFaq details');
  items.forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
    })
  );
});
