/* ═══════════════════════════════════════════════════
   PORTFOLIO — main.js
   Three.js Hero, Animations, Interactions
   ═══════════════════════════════════════════════════ */

'use strict';

// ═══════════ LOADER ═══════════
(function initLoader() {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  const text = document.getElementById('loader-text');
  const messages = ['Initializing...', 'Loading assets...', 'Preparing 3D...', 'Almost ready...', 'Welcome ✦'];
  let val = 0;
  let msgIndex = 0;

  const interval = setInterval(() => {
    val += Math.random() * 22 + 8;
    if (val > 100) val = 100;
    progress.style.width = val + '%';
    const mi = Math.floor((val / 100) * (messages.length - 1));
    if (mi !== msgIndex) {
      msgIndex = mi;
      text.textContent = messages[msgIndex];
    }
    if (val >= 100) {
      clearInterval(interval);
      text.textContent = messages[messages.length - 1];
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        initRevealAnimations();
        triggerSkillBars();
      }, 400);
    }
  }, 80);
  document.body.style.overflow = 'hidden';
})();

// ═══════════ CUSTOM CURSOR ═══════════
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let fx = 0, fy = 0, mx = 0, my = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function animFollower() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(animFollower);
  }
  animFollower();

  document.querySelectorAll('a, button, .tilt-card, .service-card, .blog-card, .trait, .edu-card, .process-step .step-content').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); follower.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); follower.classList.remove('hover'); });
  });
})();

// ═══════════ NAVBAR SCROLL ═══════════
(function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();

// ═══════════ THREE.JS HERO PARTICLES ═══════════
(function initHeroCanvas() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 3;

  // Particles
  const particleCount = 3000;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors    = new Float32Array(particleCount * 3);
  const sizes     = new Float32Array(particleCount);

  const colA = new THREE.Color('#00D4FF');
  const colB = new THREE.Color('#7B2FFF');
  const colC = new THREE.Color('#FFB800');

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3]     = (Math.random() - 0.5) * 20;
    positions[i3 + 1] = (Math.random() - 0.5) * 20;
    positions[i3 + 2] = (Math.random() - 0.5) * 10;

    const r = Math.random();
    let col = r < 0.6 ? colA : r < 0.85 ? colB : colC;
    colors[i3]     = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;

    sizes[i] = Math.random() * 0.03 + 0.005;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.025, vertexColors: true, transparent: true,
    opacity: 0.7, sizeAttenuation: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // Floating wireframe objects
  const geometries = [
    new THREE.OctahedronGeometry(0.4, 0),
    new THREE.IcosahedronGeometry(0.3, 0),
    new THREE.TorusGeometry(0.35, 0.08, 8, 16),
  ];

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00D4FF, wireframe: true, transparent: true, opacity: 0.15,
  });

  const floaters = geometries.map((g, i) => {
    const mesh = new THREE.Mesh(g, wireMat.clone());
    const angle = (i / geometries.length) * Math.PI * 2;
    mesh.position.set(
      Math.cos(angle) * 2.5,
      Math.sin(angle) * 1.2 - 0.5,
      -1
    );
    scene.add(mesh);
    return mesh;
  });

  // Grid plane
  const gridGeo = new THREE.PlaneGeometry(20, 20, 20, 20);
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x00D4FF, wireframe: true, transparent: true, opacity: 0.04,
  });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 4;
  grid.position.y = -3;
  grid.position.z = -2;
  scene.add(grid);

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.005;

    particles.rotation.y = t * 0.05 + mouseX * 0.1;
    particles.rotation.x = mouseY * 0.05;

    floaters.forEach((f, i) => {
      f.rotation.x += 0.007 + i * 0.002;
      f.rotation.y += 0.009 + i * 0.003;
      f.position.y += Math.sin(t + i * 2) * 0.002;
      f.material.opacity = 0.1 + Math.sin(t + i) * 0.05;
    });

    camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.2 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ═══════════ HERO 3D CARD TILT ═══════════
(function initHeroCardTilt() {
  const card = document.getElementById('hero-3d-card');
  if (!card) return;
  const parent = card.parentElement;

  parent.addEventListener('mousemove', e => {
    const rect = parent.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 25}deg) rotateX(${-y * 15}deg)`;
  });

  parent.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateY(0deg) rotateX(0deg)';
    card.style.transition = 'transform 0.6s ease';
  });
  parent.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease';
  });
})();

// ═══════════ SCROLL REVEAL ═══════════
function initRevealAnimations() {
  const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        setTimeout(() => {
          el.classList.add('visible');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, observerOptions);

  // Add reveal classes to elements
  const revealSelectors = [
    '.section-header',
    '.about-visual',
    '.about-content',
    '.trait',
    '.service-card',
    '.project-card',
    '.blog-card',
    '.edu-card',
    '.stat-item',
    '.testimonial-card',
    '.exp-card',
    '.process-step',
    '.contact-info',
    '.contact-form-wrapper',
  ];

  revealSelectors.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      if (!el.classList.contains('reveal') && !el.classList.contains('reveal-left')) {
        el.classList.add('reveal');
        el.dataset.delay = (i % 4) * 80;
      }
      observer.observe(el);
    });
  });

  // Exp cards
  document.querySelectorAll('.exp-card').forEach((card, i) => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          setTimeout(() => card.classList.add('visible'), i * 120);
          io.unobserve(card);
        }
      });
    }, observerOptions);
    io.observe(card);
  });
}

// ═══════════ SKILL BARS ANIMATION ═══════════
function triggerSkillBars() {
  const skillObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(fill => {
          const level = fill.style.getPropertyValue('--level');
          fill.style.width = level;
        });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skills-panel').forEach(panel => skillObserver.observe(panel));
}

// ═══════════ SKILL TABS ═══════════
(function initSkillTabs() {
  const tabs   = document.querySelectorAll('.skill-tab');
  const panels = document.querySelectorAll('.skills-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => { p.classList.remove('active'); });
      tab.classList.add('active');
      const panel = document.getElementById('tab-' + tab.dataset.tab);
      if (panel) {
        panel.classList.add('active');
        // Re-trigger bars
        panel.querySelectorAll('.skill-fill').forEach(fill => {
          fill.style.width = '0%';
          setTimeout(() => { fill.style.width = fill.style.getPropertyValue('--level'); }, 50);
        });
      }
    });
  });
})();

// ═══════════ PROJECT FILTER ═══════════
(function initProjectFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards   = document.querySelectorAll('.project-card');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden');
          card.style.animationDelay = (i % 3 * 60) + 'ms';
          card.style.animation = 'none';
          card.offsetHeight;
          card.style.animation = 'fadeInUp 0.4s both';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();

// ═══════════ 3D TILT CARDS ═══════════
(function initTiltCards() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const cx    = rect.left + rect.width  / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width  / 2);
      const dy    = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(800px) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
})();

// ═══════════ STATS COUNTER ═══════════
(function initCounters() {
  const counters = document.querySelectorAll('.count-up');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const stat  = el.closest('.stat-item');
      const end   = parseInt(stat.dataset.count);
      const dur   = 1800;
      const step  = dur / 60;
      let current = 0;
      const inc   = end / 60;
      const timer = setInterval(() => {
        current += inc;
        if (current >= end) { current = end; clearInterval(timer); }
        el.textContent = Math.floor(current);
      }, step);
      observer.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(c => observer.observe(c));
})();

// ═══════════ TESTIMONIALS SLIDER ═══════════
(function initTestimonials() {
  const track  = document.getElementById('testimonials-track');
  const dots   = document.querySelectorAll('.testi-dot');
  const prevBtn = document.getElementById('testi-prev');
  const nextBtn = document.getElementById('testi-next');
  if (!track) return;

  const cards  = track.querySelectorAll('.testimonial-card');
  let current  = 0;
  let autoPlay;

  function getPerSlide() {
    return window.innerWidth <= 768 ? 1 : 2;
  }
  function totalSlides() {
    return Math.ceil(cards.length / getPerSlide());
  }

  function goTo(idx) {
    const per = getPerSlide();
    current = ((idx % totalSlides()) + totalSlides()) % totalSlides();
    const cardW = cards[0].offsetWidth;
    const gap   = 24;
    track.style.transform = `translateX(-${current * per * (cardW + gap)}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn && prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); resetAuto(); }));

  function startAuto() { autoPlay = setInterval(() => goTo(current + 1), 4000); }
  function resetAuto() { clearInterval(autoPlay); startAuto(); }
  startAuto();
})();

// ═══════════ HAMBURGER MENU ═══════════
(function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.querySelector('.nav-links');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const isOpen = links.style.display === 'flex';
    if (isOpen) {
      links.style.display = 'none';
      links.style.animation = '';
    } else {
      links.style.display = 'flex';
      links.style.flexDirection = 'column';
      links.style.position = 'fixed';
      links.style.top = '70px';
      links.style.left = '0';
      links.style.right = '0';
      links.style.background = 'rgba(6,10,18,0.98)';
      links.style.backdropFilter = 'blur(20px)';
      links.style.padding = '24px 40px 40px';
      links.style.gap = '8px';
      links.style.borderBottom = '1px solid rgba(0,212,255,0.12)';
      links.style.zIndex = '99';
    }
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        links.style.display = 'none';
      }
    });
  });
})();

// ═══════════ CONTACT FORM ═══════════
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.btn-primary');
    btn.innerHTML = '<span>Sending...</span>';
    btn.style.opacity = '0.7';
    setTimeout(() => {
      btn.innerHTML = '<span>Message Sent! ✓</span>';
      btn.style.background = '#00C896';
      btn.style.opacity = '1';
      setTimeout(() => {
        btn.innerHTML = '<span>Send Message</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8l10-5-2 5 2 5-10-5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
        btn.style.background = '';
        form.reset();
      }, 3000);
    }, 1800);
  });
})();

// ═══════════ SMOOTH ACTIVE NAV ═══════════
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === '#' + id
            ? 'var(--cyan)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

// ═══════════ PAGE TRANSITION ON NAV CLICK ═══════════
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ═══════════ PARALLAX HERO ═══════════
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const hero = document.querySelector('.hero-content');
  if (hero) {
    hero.style.transform = `translateY(${y * 0.25}px)`;
    hero.style.opacity = 1 - (y / window.innerHeight) * 1.5;
  }
}, { passive: true });

// ═══════════ CURSOR TRAIL EFFECT ═══════════
(function initCursorTrail() {
  const trail = [];
  const trailCount = 6;

  for (let i = 0; i < trailCount; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position: fixed; width: ${4 + i * 1.5}px; height: ${4 + i * 1.5}px;
      border-radius: 50%; pointer-events: none; z-index: 9997;
      background: rgba(0, 212, 255, ${0.4 - i * 0.06});
      transform: translate(-50%, -50%);
      transition: opacity 0.1s;
      mix-blend-mode: screen;
    `;
    document.body.appendChild(dot);
    trail.push({ el: dot, x: 0, y: 0 });
  }

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  function animTrail() {
    let prevX = mouseX, prevY = mouseY;
    trail.forEach((t, i) => {
      t.x += (prevX - t.x) * (0.35 - i * 0.04);
      t.y += (prevY - t.y) * (0.35 - i * 0.04);
      t.el.style.left = t.x + 'px';
      t.el.style.top  = t.y + 'px';
      prevX = t.x; prevY = t.y;
    });
    requestAnimationFrame(animTrail);
  }
  animTrail();
})();

console.log('%c YourName Portfolio ', 'background: #00D4FF; color: #060A12; font-weight: bold; font-size: 16px; padding: 8px 16px;');
console.log('%c Built with ♥ using pure HTML, CSS & JS + Three.js ', 'color: #7B2FFF; font-size: 12px;');