document.addEventListener('DOMContentLoaded', () => {
  const incidentModal = document.getElementById('incidentModal');
  const openModalBtns = document.querySelectorAll('.open-incident-modal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const incidentForm = document.getElementById('incidentForm');
  const toastNotif = document.getElementById('toastNotif');
  const toastMessage = document.getElementById('toastMessage');

  let toastTimer;
  let lastTrigger = null;

  function showToast(message) {
    if (!toastNotif || !toastMessage) return;
    toastNotif.classList.add('show');
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => { toastMessage.textContent = message; });
    } else {
      toastMessage.textContent = message;
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNotif.classList.remove('show'), 4500);
  }

  function closeModal() {
    if (!incidentModal) return;
    incidentModal.classList.remove('show');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  function openModal(trigger) {
    if (!incidentModal) return;
    lastTrigger = trigger || null;
    incidentModal.classList.add('show');
    document.body.style.overflow = 'hidden';
    const firstField = incidentForm && incidentForm.querySelector('input, select, textarea');
    if (firstField) firstField.focus();
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  if (incidentModal) {
    incidentModal.addEventListener('click', (e) => {
      if (e.target === incidentModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!incidentModal || !incidentModal.classList.contains('show')) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = Array.from(incidentModal.querySelectorAll('button, input, select, textarea, a[href]'));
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

  if (incidentForm) {
    incidentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const instansi = document.getElementById('instansi');
      const tlp = document.getElementById('tlp');
      const jenis = document.getElementById('jenis');
      const kritikalitas = document.getElementById('kritikalitas');
      const kronologi = document.getElementById('kronologi');

      const subject = `Lapor insiden ${tlp ? tlp.value : ''} ${jenis ? jenis.value : ''}`.trim();
      const body = [
        instansi ? `Nama instansi: ${instansi.value.trim()}` : '',
        tlp ? `Klasifikasi TLP: ${tlp.value}` : '',
        kritikalitas ? `Tingkat kritikalitas: ${kritikalitas.value}` : '',
        jenis ? `Jenis insiden: ${jenis.value}` : '',
        kronologi ? `Kronologi: ${kronologi.value.trim()}` : ''
      ].filter(Boolean).join('\n');

      window.location.href = `mailto:csirt@rad.net.id?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast('Aplikasi email dibuka untuk mengirim laporan ke csirt@rad.net.id.');
      closeModal();
    });
  }
});