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
}), { threshold: .12 });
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

// Modal Detail Popup
const modal = $('#detailModal');
$$('.detail-btn').forEach(btn => btn.addEventListener('click', () => {
  const c = btn.closest('.project');
  $('#modalTitle').textContent = c.dataset.title;
  $('#modalPeriod').textContent = c.dataset.period;
  $('#modalDesc').textContent = c.dataset.desc;
  $('#modalHighlights').innerHTML = '';
  c.dataset.highlights.split('|').forEach(t => {
    const li = document.createElement('li');
    li.innerHTML = '<i class="fa-solid fa-check text-zinc-200 mr-2"></i>';
    li.append(document.createTextNode(t));
    $('#modalHighlights').append(li);
  });
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}));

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