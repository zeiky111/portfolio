// Global ambient cursor glow
(function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow || !window.matchMedia('(hover:hover)').matches) return;
  let raf = null;
  document.addEventListener('mousemove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      glow.style.setProperty('--cursor-x', `${e.clientX}px`);
      glow.style.setProperty('--cursor-y', `${e.clientY}px`);
      glow.classList.add('active');
      raf = null;
    });
  });
  document.addEventListener('mouseleave', () => glow.classList.remove('active'));
})();

// Render projects dynamically from projects.js
let activeFilter = 'all';

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid || typeof projects === 'undefined') return;

  grid.innerHTML = '';
  const visible = projects.filter(p => activeFilter === 'all' || p.category === activeFilter);

  visible.forEach((project, i) => {
    const card = document.createElement('article');
    card.className = 'project-card tilt-card';
    card.setAttribute('data-id', project.id);
    card.style.setProperty('--delay', `${Math.min(i, 6) * 0.06}s`);

    const isImageFile = /\.(svg|png|jpe?g|webp|gif)$/i.test(project.thumbnail);
    const thumbHTML = isImageFile
      ? `<div class="thumb"><img src="${project.thumbnail}" alt="${project.title} thumbnail" loading="lazy" onerror="this.parentElement.innerHTML='${project.title.replace(/'/g, "\\'")}'"></div>`
      : `<div class="thumb thumb-emoji">${project.thumbnail}</div>`;

    const tagsHTML = project.tags
      ? `<div class="tag-row">${project.tags.map(t => `<span class="tag-pill">${t}</span>`).join('')}</div>`
      : '';

    card.innerHTML = `
      <div class="tilt-inner">
        ${thumbHTML}
        <div class="meta">
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          ${tagsHTML}
          <div class="project-actions">
            <button class="btn btn-sm btn-primary" data-open="${project.id}">Details</button>
            ${project.externalLink ? `<a class="btn btn-sm btn-outline" href="${project.externalLink}" target="_blank">Visit</a>` : ''}
            ${project.demoLink ? `<a class="btn btn-sm btn-outline" href="${project.demoLink}" target="_blank">Demo</a>` : ''}
            ${project.repoLink && project.repoLink !== '#' ? `<a class="btn btn-sm btn-outline" href="${project.repoLink}" target="_blank">Repo</a>` : ''}
          </div>
        </div>
      </div>
    `;

    grid.appendChild(card);
    requestAnimationFrame(() => card.classList.add('card-in'));
  });

  attachModalHandlers();
  attachTiltHandlers();
}

// Project filter chips
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.getAttribute('data-filter');
    renderProjects();
  });
});

// Tilt + cursor-glow effect on cards (3D pointer-driven)
function make3DTilt(el, { maxTilt = 10, lift = -8, glow = true } = {}) {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = ((y - cy) / cy) * -maxTilt;
    const rotateY = ((x - cx) / cx) * maxTilt;
    el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(${lift}px)`;
    if (glow) {
      el.style.setProperty('--glow-x', `${x}px`);
      el.style.setProperty('--glow-y', `${y}px`);
    }
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
}

function attachTiltHandlers() {
  document.querySelectorAll('.tilt-card').forEach(card => make3DTilt(card, { maxTilt: 6, lift: -6 }));
}

document.querySelectorAll('.tilt-card-3d').forEach(card => make3DTilt(card, { maxTilt: 8, lift: -4 }));

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
themeToggle?.addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
  themeToggle.textContent = document.documentElement.classList.contains('light') ? '☀️' : '🌙';
});

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('nav-open', isOpen);
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    });
  });
}

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach(r => io.observe(r));

// Modal project details
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');
const modalContent = document.getElementById('modalContent');

function attachModalHandlers() {
  document.querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-open'));
      const project = projects.find(p => p.id === id);
      if (project) {
        const tagsHTML = project.tags
          ? `<div class="tag-row">${project.tags.map(t => `<span class="tag-pill">${t}</span>`).join('')}</div>`
          : '';
        modalContent.innerHTML = `<h3>${project.title}</h3>${tagsHTML}<p>${project.caseStudy}</p>`;
        modal.setAttribute('aria-hidden', 'false');
      }
    });
  });
}

modalClose?.addEventListener('click', () => modal.setAttribute('aria-hidden', 'true'));
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.setAttribute('aria-hidden', 'true'); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal?.setAttribute('aria-hidden', 'true'); });

// Smooth scrolling for anchors
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href.length > 1) { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// Scroll progress bar
const scrollProgress = document.getElementById('scrollProgress');
function updateScrollProgress() {
  if (!scrollProgress) return;
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgress.style.width = pct + '%';
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

// Typing effect for hero role
const roles = ['Web Developer', 'Django Backend Builder', 'UI/UX-Focused Coder', 'Full-Stack Learner'];
const typedEl = document.getElementById('typedText');
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  if (!typedEl) return;
  const current = roles[roleIndex];
  if (!deleting) {
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    charIndex--;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 40 : 80);
}
typeLoop();

// Count-up stats
const statNums = document.querySelectorAll('.stat-num');
const statIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      statIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
statNums.forEach(el => statIO.observe(el));

function animateCount(el) {
  const target = parseInt(el.getAttribute('data-count'), 10) || 0;
  const suffix = el.getAttribute('data-suffix') || '';
  const duration = 1200;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Magnetic buttons
document.querySelectorAll('.btn-magnetic').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

// Hero mouse-parallax on the 3D floating card
const heroParallax = document.getElementById('heroParallax');
const heroCard = document.getElementById('heroCard');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (heroParallax && heroCard && !prefersReducedMotion && window.matchMedia('(hover:hover)').matches) {
  heroParallax.addEventListener('mousemove', (e) => {
    const rect = heroParallax.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    heroCard.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 14}deg)`;
  });
  heroParallax.addEventListener('mouseleave', () => {
    heroCard.style.transform = '';
  });
}

// Particle network canvas in the hero
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.hero');
  let width, height, particles, animationId;
  const isLight = () => document.documentElement.classList.contains('light');

  function resize() {
    width = canvas.width = hero.offsetWidth * devicePixelRatio;
    height = canvas.height = hero.offsetHeight * devicePixelRatio;
    canvas.style.width = hero.offsetWidth + 'px';
    canvas.style.height = hero.offsetHeight + 'px';
  }

  function createParticles() {
    const count = Math.min(70, Math.floor((hero.offsetWidth * hero.offsetHeight) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.4 * devicePixelRatio,
      r: (Math.random() * 1.5 + 0.8) * devicePixelRatio
    }));
  }

  const mouse = { x: null, y: null };
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mouse.x = (e.clientX - rect.left) * devicePixelRatio;
    mouse.y = (e.clientY - rect.top) * devicePixelRatio;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const dotColor = isLight() ? '14,165,233' : '125,211,252';
    const lineColor = isLight() ? '14,165,233' : '14,165,233';

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      if (mouse.x !== null) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 * devicePixelRatio) {
          const force = (120 * devicePixelRatio - dist) / (120 * devicePixelRatio);
          p.x += (dx / dist) * force * 1.2;
          p.y += (dy / dist) * force * 1.2;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${dotColor},0.5)`;
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 140 * devicePixelRatio;
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${lineColor},${0.15 * (1 - dist / maxDist)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animationId = requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(animationId);
      resize();
      createParticles();
      draw();
    }, 200);
  });
})();

// Initialize projects on load
renderProjects();
