/* ── THEME TOGGLE ── */
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle?.querySelector('.theme-toggle-icon');

const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);

function updateIcon() {
  if (!themeIcon) return;
  themeIcon.textContent = root.getAttribute('data-theme') === 'dark' ? '☀' : '☾';
}
updateIcon();

themeToggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateIcon();
});

/* ── YEAR ── */
const yearNow = document.getElementById('yearNow');
if (yearNow) yearNow.textContent = new Date().getFullYear();

/* ── SCROLL PROGRESS BAR ── */
const progressBar = document.getElementById('progressBar');
function setProgress() {
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const scrollHeight = doc.scrollHeight - doc.clientHeight;
  const p = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  if (progressBar) progressBar.style.width = `${p}%`;
}
window.addEventListener('scroll', setProgress, { passive: true });
setProgress();

/* ── REVEAL ON SCROLL ── */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
}, { threshold: 0.08 });
reveals.forEach((el) => revealObserver.observe(el));

/* ── PUBLICATION FILTER ── */
const filterButtons = document.querySelectorAll('.filter-btn');
const publicationCards = document.querySelectorAll('.publication-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    publicationCards.forEach((card) => {
      const tags = card.dataset.tags || '';
      card.classList.toggle('is-hidden', filter !== 'all' && !tags.includes(filter));
    });
  });
});

/* ── BACKGROUND NETWORK CANVAS ── */
const canvas = document.getElementById('networkCanvas');
const ctx = canvas?.getContext('2d');
let points = [], rafId;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width  = window.innerWidth  * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width  = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = window.innerWidth < 760 ? 22 : 46;
  points = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.15,
    vy: (Math.random() - 0.5) * 0.15,
    r: Math.random() * 1.5 + 0.8
  }));
}

function animateCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const theme = root.getAttribute('data-theme');
  const dot  = theme === 'dark' ? 'rgba(126,200,255,0.44)'  : 'rgba(0,105,120,0.32)';
  const line = theme === 'dark' ? 'rgba(43,201,188,0.12)'   : 'rgba(0,105,120,0.08)';

  points.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < -20) p.x = window.innerWidth + 20;
    if (p.x > window.innerWidth + 20) p.x = -20;
    if (p.y < -20) p.y = window.innerHeight + 20;
    if (p.y > window.innerHeight + 20) p.y = -20;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = dot;
    ctx.fill();

    for (let j = i + 1; j < points.length; j++) {
      const q = points[j];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 138) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = line;
        ctx.lineWidth = (1 - d / 138) * 0.85;
        ctx.stroke();
      }
    }
  });
  rafId = requestAnimationFrame(animateCanvas);
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && canvas && ctx) {
  resizeCanvas();
  animateCanvas();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rafId);
    resizeCanvas();
    animateCanvas();
  }, { passive: true });
}
