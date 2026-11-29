document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('incidentModal');
  const closeBtn = document.getElementById('closeModalBtn');
  const incidentForm = document.getElementById('incidentForm');
  const consultationForm = document.getElementById('consultationForm');
  const toast = document.getElementById('toastNotif');
  const toastMessage = document.getElementById('toastMessage');
  const copyPgpBtn = document.getElementById('copyPgp');
  const downloadSopBtn = document.getElementById('downloadSopBtn');

  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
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

  document.querySelectorAll('.open-incident-modal').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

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
      showToast('Formulir belum terhubung ke sistem tiket. Untuk laporan darurat, hubungi 150-CSIRT atau cert@csirt.id.');
    });
  }

  if (consultationForm) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Formulir belum terhubung ke sistem permohonan. Kirim permohonan ke cert@csirt.id.');
    });
  }

  if (copyPgpBtn) {
    copyPgpBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('0x9B4F81C2');
        showToast('Key ID PGP 0x9B4F81C2 disalin.');
      } catch (err) {
        showToast('Gagal menyalin. Key ID PGP: 0x9B4F81C2.');
      }
    });
  }

  if (downloadSopBtn) {
    downloadSopBtn.addEventListener('click', () => {
      const sopContent = [
        'SOP-CSIRT-01: Ringkasan pertolongan pertama insiden siber',
        '',
        '01. Isolasi sistem dan jaringan. Cabut kabel LAN atau matikan Wi-Fi. Jangan matikan daya agar memori RAM tetap utuh.',
        '02. Kumpulkan bukti forensik: log server, rekaman .pcap, tangkapan layar, dan hash berkas anomali.',
        '03. Tentukan label TLP (RED/AMBER/GREEN). Enkripsi lampiran sensitif dengan PGP Key ID 0x9B4F81C2.',
        '04. Kirim laporan atau hubungi hotline 150-CSIRT / cert@csirt.id.'
      ].join('\n');

      const blob = new Blob([sopContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'SOP-CSIRT-01-ringkasan.txt';
      link.click();
      URL.revokeObjectURL(url);
      showToast('Ringkasan SOP diunduh.');
    });
  }
});

(function () {
  const frame = document.getElementById('videoFrame');
  const video = document.getElementById('profileVideo');
  const btn = document.getElementById('videoPlayBtn');
  if (!frame || !video || !btn) return;

  btn.addEventListener('click', () => {
    video.controls = true;
    frame.classList.add('playing');
    const playback = video.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => {
        video.controls = false;
        frame.classList.remove('playing');
      });
    }
  });

  video.addEventListener('ended', () => {
    video.controls = false;
    frame.classList.remove('playing');
    video.currentTime = 0;
    video.load();
  });
})();
