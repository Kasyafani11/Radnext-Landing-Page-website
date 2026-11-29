/* Wilayah Pantau: peta gambar Surabaya + titik router (zoom, geser, pilih sensor) */
(function () {
  'use strict';

  var IMG_W = 2576, IMG_H = 1405;
  var MAX_ZOOM = 4;

  /* Posisi titik pada gambar (piksel gambar asli). offmap = lokasi di luar Surabaya,
     ditaruh di tepi peta sebagai penanda arah. */
  var NODES = [
    { x: 1185, y: 800,  type: '' },                       // 0 Banyu Urip
    { x: 1640, y: 775,  type: '' },                       // 1 Karang Menur
    { x: 1420, y: 560,  type: 'amber' },                  // 2 Panglima Sudirman
    { x: 1500, y: 690,  type: 'red' },                    // 3 Japfa RADNET Server Point
    { x: 1290, y: 470,  type: '' },                       // 4 Zona Khusus Pemerintahan
    { x: 1420, y: 250,  type: '' },                       // 5 KTI Central Node
    { x: 1800, y: 430,  type: '' },                       // 6 Palapa Timur Endpoint
    { x: 2400, y: 930,  type: '', offmap: true },         // 7 Denpasar (arah timur-tenggara)
    { x: 150,  y: 640,  type: '', offmap: true }          // 8 Pontianak (arah barat laut)
  ];

  var holder  = document.getElementById('mapStage');
  var img     = document.getElementById('mapImage');
  var layer   = document.getElementById('markerLayer');
  var list    = document.getElementById('sensorList');
  var ttName  = document.getElementById('ttName');
  var ttCoord = document.getElementById('ttCoord');
  if (!holder || !img || !layer || !list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('.sensor-item'));
  var markers = [];
  var vw = 0, vh = 0, minScale = 1, scale = 1, tx = 0, ty = 0, selected = 0;

  /* ---------- marker ---------- */
  items.forEach(function (item, i) {
    var n = NODES[i]; if (!n) return;
    var name = item.querySelector('.sensor-name').textContent.trim();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'node-marker ' + n.type + (n.offmap ? ' offmap' : '');
    b.style.setProperty('--d', (i * 0.35 % 2.6).toFixed(2) + 's');
    b.setAttribute('aria-label', 'Sensor ' + name);
    b.innerHTML = '<span class="ring"></span><span class="ring r2"></span><span class="core"></span>' +
                  '<span class="label">' + name + '</span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); select(i, true); });
    layer.appendChild(b);
    markers[i] = b;
  });

  /* ---------- transformasi ---------- */
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function constrain() {
    var w = IMG_W * scale, h = IMG_H * scale;
    tx = w > vw ? clamp(tx, vw - w, 0) : (vw - w) / 2;
    ty = h > vh ? clamp(ty, vh - h, 0) : (vh - h) / 2;
  }

  function render() {
    constrain();
    img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    markers.forEach(function (m, i) {
      m.style.transform = 'translate(' + (tx + NODES[i].x * scale) + 'px,' + (ty + NODES[i].y * scale) + 'px)';
    });
  }

  function measure() {
    vw = holder.clientWidth; vh = holder.clientHeight;
    /* minimum = seluruh gambar terlihat; awal = menutupi viewport, fokus ke pusat kota */
    minScale = Math.min(vw / IMG_W, vh / IMG_H);
  }

  function resetView() {
    measure();
    scale = Math.max(vw / IMG_W, vh / IMG_H);
    tx = vw / 2 - 1300 * scale;      /* pusat kota ± x=1300 */
    ty = vh / 2 - 700 * scale;
    render();
  }

  function zoomAt(factor, cx, cy) {
    var ns = clamp(scale * factor, minScale, minScale * MAX_ZOOM);
    var k = ns / scale;
    tx = cx - (cx - tx) * k;
    ty = cy - (cy - ty) * k;
    scale = ns;
    render();
  }

  function panTo(i) {
    var n = NODES[i];
    var from = { x: tx, y: ty }, startT = null;
    var wantX = vw / 2 - n.x * scale, wantY = vh / 2 - n.y * scale;
    var w = IMG_W * scale, h = IMG_H * scale;
    wantX = w > vw ? clamp(wantX, vw - w, 0) : (vw - w) / 2;
    wantY = h > vh ? clamp(wantY, vh - h, 0) : (vh - h) / 2;
    function step(t) {
      if (!startT) startT = t;
      var p = Math.min(1, (t - startT) / 450), e = 1 - Math.pow(1 - p, 3);
      tx = from.x + (wantX - from.x) * e; ty = from.y + (wantY - from.y) * e;
      render();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- pilih sensor ---------- */
  function select(i, scrollList, noPan) {
    selected = i;
    items.forEach(function (el, k) {
      var on = k === i;
      el.classList.toggle('active', on);
      if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    markers.forEach(function (m, k) { m.classList.toggle('active', k === i); });
    var it = items[i];
    var name = it.querySelector('.sensor-name').textContent.trim();
    ttName.textContent = name + (NODES[i].offmap ? ' (di luar cakupan peta)' : '');
    ttCoord.textContent = it.getAttribute('data-coord');
    if (scrollList) it.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (!noPan) panTo(i);
  }

  items.forEach(function (it, i) {
    it.addEventListener('click', function () { select(i, false); });
  });

  /* ---------- interaksi peta ---------- */
  document.getElementById('zoomInBtn').addEventListener('click', function () { zoomAt(1.3, vw / 2, vh / 2); });
  document.getElementById('zoomOutBtn').addEventListener('click', function () { zoomAt(1 / 1.3, vw / 2, vh / 2); });
  document.getElementById('resetViewBtn').addEventListener('click', resetView);

  holder.addEventListener('wheel', function (e) {
    e.preventDefault();
    var r = holder.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  var drag = null, pointers = {}, pinch = null;
  holder.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.node-marker')) return;
    holder.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null;
    } else {
      drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
      holder.classList.add('dragging');
    }
  });
  holder.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 2 && pinch) {
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      var r = holder.getBoundingClientRect();
      zoomAt(d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      pinch = d;
    } else if (drag) {
      tx = drag.tx + (e.clientX - drag.x);
      ty = drag.ty + (e.clientY - drag.y);
      render();
    }
  });
  function endPointer(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinch = null;
    if (!Object.keys(pointers).length) { drag = null; holder.classList.remove('dragging'); }
  }
  holder.addEventListener('pointerup', endPointer);
  holder.addEventListener('pointercancel', endPointer);

  window.addEventListener('resize', function () { measure(); render(); });

  /* ---------- init ---------- */
  function init() {
    resetView();
    select(0, false, true);
  }
  if (img.complete) init(); else img.addEventListener('load', init);
  /* fallback: ukuran sudah diketahui dari atribut width/height */
  resetView();
})();
