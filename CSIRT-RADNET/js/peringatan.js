document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('incidentModal');
  const closeBtn = document.getElementById('closeModalBtn');
  const incidentForm = document.getElementById('incidentForm');
  const subscribeForm = document.getElementById('subscribeForm');
  const toast = document.getElementById('toastNotif');
  const toastMessage = document.getElementById('toastMessage');

  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 5000);
  }

  let lastFocused = null;

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.querySelectorAll('.open-incident-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!modal) return;
      lastFocused = document.activeElement;
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    });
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

  if (incidentForm) {
    incidentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();
      showToast('Formulir belum terhubung ke sistem tiket. Hubungi 150-CSIRT untuk laporan darurat.');
    });
  }

  if (subscribeForm) {
    subscribeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Formulir belum terhubung ke layanan buletin. Kirim permintaan ke csirt@rad.net.id.');
    });
  }
});
