const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// Footer Year
$('#year').textContent = new Date().getFullYear();

// Topbar Scroll Effect
const topbar = $('#topbar');
window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', scrollY > 20), { passive: true });

// Mobile Menu Toggle
$('#menuBtn').addEventListener('click', () => $('#mobileMenu').classList.toggle('hidden'));
$$('#mobileMenu a').forEach(a => a.addEventListener('click', () => $('#mobileMenu').classList.add('hidden')));

// Reveal on Scroll Observer
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('show');
    observer.unobserve(e.target);
  }
}), { threshold: 0.12 });
$$('.reveal:not(.show)').forEach(el => observer.observe(el));

// Active Nav Link on Scroll
const navLinks = $$('.nav-link'), sections = $$('main section[id]');
const navObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) {
    navLinks.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }
}), { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));

// Typewriter Effect
const words = ['Be Nice Be Professional', 'Programmer', 'Event & Organization', 'I’m an alumni of SMAN 2 Binjai'];
let wi = 0, ci = words[0].length, del = true;
function type() {
  const el = $('#typewriter');
  if (!el) return;
  const word = words[wi];
  if (del) {
    ci--;
    el.textContent = word.slice(0, ci);
    if (ci <= 0) {
      del = false;
      wi = (wi + 1) % words.length;
      setTimeout(type, 350);
      return;
    }
  } else {
    ci++;
    el.textContent = word.slice(0, ci);
    if (ci >= word.length) {
      del = true;
      setTimeout(type, 1900);
      return;
    }
  }
  setTimeout(type, del ? 38 : 72);
}
setTimeout(type, 2400);

// Portfolio Filtering
$$('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
  $$('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
  const f = btn.dataset.filter;
  $$('.project').forEach(card => card.classList.toggle('hidden', f !== 'all' && card.dataset.category !== f));
}));

// Modal Detail Popup (Klik kartu di bagian mana saja untuk membuka detail)
const modal = $('#detailModal');
function openProjectModal(card) {
  $('#modalTitle').textContent = card.dataset.title;
  $('#modalPeriod').textContent = card.dataset.period;
  $('#modalDesc').textContent = card.dataset.desc;
  $('#modalHighlights').innerHTML = '';
  card.dataset.highlights.split('|').forEach(t => {
    const li = document.createElement('li');
    li.innerHTML = '<i class="fa-solid fa-check text-sky-400 mr-2"></i>';
    li.append(document.createTextNode(t));
    $('#modalHighlights').append(li);
  });
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

$$('.project').forEach(card => {
  card.addEventListener('click', () => openProjectModal(card));
});

function closeModal() {
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}
$('#closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// Toast & Contact Form Handler
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('opacity-0', 'translate-y-4');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('opacity-0', 'translate-y-4'), 2600);
}

$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(), email = $('#email').value.trim(), message = $('#message').value.trim();
  const subject = encodeURIComponent('Pesan Portfolio dari ' + name);
  const body = encodeURIComponent('Nama: ' + name + '\nEmail: ' + email + '\n\n' + message);
  window.location.href = 'mailto:aldrinztobing@gmail.com?subject=' + subject + '&body=' + body;
  toast('Membuka aplikasi email...');
});

// =========================================================================
// CURSOR TRAIL EFFECT (SEPERTI DI VIDEO + RETINA HD + INTERACTIVE FEEDBACK)
// =========================================================================
(function initCursorTrail() {
  const canvas = document.getElementById('cursorCanvas');
  if (!canvas || !window.matchMedia('(pointer: fine)').matches) return;

  const ctx = canvas.getContext('2d');
  let lines = [];
  let ripples = [];
  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let isVisible = false;
  let isHovering = false;
  let ringRadius = 10;

  const E = {
    friction: 0.5,
    trails: 26,
    size: 46,
    dampening: 0.25,
    tension: 0.98
  };

  function Wave(e) {
    this.phase = e.phase || 0;
    this.offset = e.offset || 0;
    this.frequency = e.frequency || 0.001;
    this.amplitude = e.amplitude || 1;
  }
  Wave.prototype.update = function () {
    this.phase += this.frequency;
    return this.offset + Math.sin(this.phase) * this.amplitude;
  };

  function Node() {
    this.x = pos.x;
    this.y = pos.y;
    this.vx = 0;
    this.vy = 0;
  }

  function Line(e) {
    this.spring = e.spring + 0.1 * Math.random() - 0.05;
    this.friction = E.friction + 0.01 * Math.random() - 0.005;
    this.nodes = [];
    for (let n = 0; n < E.size; n++) {
      const t = new Node();
      t.x = pos.x;
      t.y = pos.y;
      this.nodes.push(t);
    }
  }

  Line.prototype.update = function () {
    let e = this.spring;
    let t = this.nodes[0];
    t.vx += (pos.x - t.x) * e;
    t.vy += (pos.y - t.y) * e;

    for (let i = 0, a = this.nodes.length; i < a; i++) {
      t = this.nodes[i];
      if (i > 0) {
        const n = this.nodes[i - 1];
        t.vx += (n.x - t.x) * e;
        t.vy += (n.y - t.y) * e;
        t.vx += n.vx * E.dampening;
        t.vy += n.vy * E.dampening;
      }
      t.vx *= this.friction;
      t.vy *= this.friction;
      t.x += t.vx;
      t.y += t.vy;
      e *= E.tension;
    }
  };

  Line.prototype.draw = function () {
    let e, t;
    let n = this.nodes[0].x;
    let i = this.nodes[0].y;
    ctx.beginPath();
    ctx.moveTo(n, i);

    for (var a = 1, o = this.nodes.length - 2; a < o; a++) {
      e = this.nodes[a];
      t = this.nodes[a + 1];
      n = 0.5 * (e.x + t.x);
      i = 0.5 * (e.y + t.y);
      ctx.quadraticCurveTo(e.x, e.y, n, i);
    }
    e = this.nodes[a];
    t = this.nodes[a + 1];
    ctx.quadraticCurveTo(e.x, e.y, t.x, t.y);
    ctx.stroke();
    ctx.closePath();
  };

  // Osilasi warna biru cyan (195) ke ungu-magenta (295) persis seperti di video
  const waveColor = new Wave({
    phase: Math.random() * 2 * Math.PI,
    amplitude: 52,
    frequency: 0.004,
    offset: 245
  });

  function createLines() {
    lines = [];
    for (let e = 0; e < E.trails; e++) {
      lines.push(new Line({ spring: 0.45 + (e / E.trails) * 0.025 }));
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onMouseMove(e) {
    pos.x = e.clientX;
    pos.y = e.clientY;
    if (!isVisible) {
      isVisible = true;
      lines.forEach(line => {
        line.nodes.forEach(node => {
          node.x = pos.x;
          node.y = pos.y;
          node.vx = 0;
          node.vy = 0;
        });
      });
    }
  }

  function onMouseDown(e) {
    ripples.push({
      x: e.clientX,
      y: e.clientY,
      radius: 4,
      alpha: 0.85,
      hue: Math.round(waveColor.update())
    });
  }

  function render() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (isVisible) {
      // 1. Gambar jejak pita cahaya berlapis (additive lighter blend)
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const hue = Math.round(waveColor.update());
      ctx.strokeStyle = `hsla(${hue}, 82%, 34%, 0.16)`;
      ctx.lineWidth = 2.6;

      for (let e = 0; e < E.trails; e++) {
        const line = lines[e];
        line.update();
        line.draw();
      }

      // 2. Gambar efek riak (ripple) saat klik
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rip = ripples[r];
        rip.radius += 2.2;
        rip.alpha -= 0.035;
        if (rip.alpha <= 0) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${rip.hue}, 90%, 65%, ${rip.alpha})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // 3. Gambar titik kursor presisi & cincin hover (menggantikan kursor bawaan laptop)
      ctx.globalCompositeOperation = 'source-over';
      const targetRing = isHovering ? 18 : 8;
      ringRadius += (targetRing - ringRadius) * 0.22;

      // Cincin luar halus
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = isHovering ? 'rgba(56, 189, 248, 0.75)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Titik inti putih terang
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isHovering ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    window.requestAnimationFrame(render);
  }

  // Deteksi hover pada semua elemen interaktif
  const interactiveSelector = 'a, button, input, textarea, .pill, .tab-btn, .card, .skill, #heroPortraitBox';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) isHovering = true;
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) isHovering = false;
  });

  document.addEventListener('mouseleave', () => { isVisible = false; });
  document.addEventListener('mouseenter', () => { isVisible = true; });
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('mousedown', onMouseDown, { passive: true });

  resizeCanvas();
  createLines();
  render();
})();


// =========================================================================
// INTERACTIVE PORTRAIT REVEAL (HOVER FLUID LENS + CLICK TO SWITCH)
// =========================================================================
(function initPortraitReveal() {
  const box = document.getElementById('heroPortraitBox');
  const baseImg = document.getElementById('basePortrait');
  const cyberImg = document.getElementById('cyberPortrait');
  const canvas = document.getElementById('portraitRevealCanvas');
  if (!box || !baseImg || !cyberImg || !canvas) return;

  const ctx = canvas.getContext('2d');
  let isCyberPrimary = false;
  let isInside = false;
  let idleTimer = null;

  const pointer = { x: 0, y: 0, prevX: 0, prevY: 0 };
  let currentRadius = 0;
  let targetRadius = 0;

  const TRAIL_COUNT = 12;
  const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: 0, y: 0, r: 0 }));

  function resizePortraitCanvas() {
    const w = box.offsetWidth || 460;
    const h = box.offsetHeight || 560;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawCoverImage(img, cw, ch) {
    if (!img.complete || !img.naturalWidth) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const imgRatio = iw / ih;
    const boxRatio = cw / ch;

    let drawW, drawH, offsetX, offsetY;
    if (imgRatio > boxRatio) {
      drawH = ch;
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
      offsetY = 0;
    } else {
      drawW = cw;
      drawH = cw / imgRatio;
      offsetX = 0;
      offsetY = (ch - drawH) * 0.2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  function buildLiquidPath(time) {
    const active = trail.filter(p => p.r > 1.5);
    if (active.length === 0) return false;

    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i < active.length; i++) {
      const curr = active[i];
      const next = active[Math.min(i + 1, active.length - 1)];
      const prev = active[Math.max(i - 1, 0)];

      let dx = prev.x - next.x;
      let dy = prev.y - next.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;

      const nx = -dy;
      const ny = dx;

      const wobble = Math.sin(time * 0.005 + i * 0.7) * (curr.r * 0.06);
      const radius = curr.r + wobble;

      if (i === 0) {
        leftPts.push({ x: curr.x + dx * radius, y: curr.y + dy * radius });
      }

      leftPts.push({ x: curr.x + nx * radius, y: curr.y + ny * radius });
      rightPts.unshift({ x: curr.x - nx * radius, y: curr.y - ny * radius });

      if (i === active.length - 1) {
        rightPts.unshift({ x: curr.x - dx * radius, y: curr.y - dy * radius });
      }
    }

    const pts = leftPts.concat(rightPts);
    if (pts.length < 3) return false;

    ctx.beginPath();
    const startMidX = (pts[pts.length - 1].x + pts[0].x) * 0.5;
    const startMidY = (pts[pts.length - 1].y + pts[0].y) * 0.5;
    ctx.moveTo(startMidX, startMidY);

    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const midX = (p1.x + p2.x) * 0.5;
      const midY = (p1.y + p2.y) * 0.5;
      ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
    }
    ctx.closePath();
    return true;
  }

  function updatePointer(clientX, clientY) {
    const rect = box.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (!isInside) {
      isInside = true;
      pointer.x = pointer.prevX = x;
      pointer.y = pointer.prevY = y;
      trail.forEach(p => { p.x = x; p.y = y; p.r = 0; });
    } else {
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = x;
      pointer.y = y;
    }

    const speed = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY);
    targetRadius = Math.min(125, 70 + speed * 0.75);

    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      targetRadius = 0;
    }, 220);
  }

  // Gunakan mousemove & touchmove agar kompatibel di semua browser
  box.addEventListener('mousemove', (e) => {
    updatePointer(e.clientX, e.clientY);
  }, { passive: true });

  box.addEventListener('touchmove', (e) => {
    if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  box.addEventListener('mouseleave', () => {
    isInside = false;
    targetRadius = 0;
    clearTimeout(idleTimer);
  });

  // Klik untuk menukar foto utama (Normal <-> Cyber Armor)
  box.addEventListener('click', () => {
    isCyberPrimary = !isCyberPrimary;
    baseImg.style.opacity = isCyberPrimary ? '0' : '1';
    cyberImg.style.opacity = isCyberPrimary ? '1' : '0';

    targetRadius = 100;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      targetRadius = 0;
    }, 280);
  });

  function renderPortrait(time) {
    const w = box.offsetWidth || 460;
    const h = box.offsetHeight || 560;
    ctx.clearRect(0, 0, w, h);

    currentRadius += (targetRadius - currentRadius) * 0.16;

    trail[0].x += (pointer.x - trail[0].x) * 0.35;
    trail[0].y += (pointer.y - trail[0].y) * 0.35;
    trail[0].r = currentRadius;

    for (let i = 1; i < TRAIL_COUNT; i++) {
      const prev = trail[i - 1];
      const curr = trail[i];
      curr.x += (prev.x - curr.x) * 0.36;
      curr.y += (prev.y - curr.y) * 0.36;
      const taper = 1 - (i / TRAIL_COUNT) * 0.65;
      curr.r = prev.r * taper;
    }

    if (currentRadius > 1.5 && buildLiquidPath(time)) {
      ctx.save();
      ctx.clip();
      const revealImg = isCyberPrimary ? baseImg : cyberImg;
      drawCoverImage(revealImg, w, h);
      ctx.restore();

      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.95)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(renderPortrait);
  }

  window.addEventListener('resize', resizePortraitCanvas);
  resizePortraitCanvas();
  requestAnimationFrame(renderPortrait);
})();