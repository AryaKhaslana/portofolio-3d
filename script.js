// ════════════════════════════════════════
// INIT & LOADER
// ════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  let val = 0;

  document.body.style.overflow = 'hidden';

  const interval = setInterval(() => {
    val += Math.random() * 15 + 5;
    if (val >= 100) val = 100;
    if (progress) progress.style.width = val + '%';
    
    if (val === 100) {
      clearInterval(interval);
      setTimeout(() => {
        if (loader) loader.classList.add('hidden');
        document.body.style.overflow = 'auto'; 
        document.body.classList.add('loaded');
      }, 600);
    }
  }, 100); 
});

// ════════════════════════════════════════
// NAV HOVER SLIDE EFFECT
// ════════════════════════════════════════
const navLinksContainer = document.getElementById('nav-links');
const hoverBlock = document.getElementById('nav-hover-block');

if (navLinksContainer && hoverBlock) {
  const navItems = navLinksContainer.querySelectorAll('li a');
  navItems.forEach(item => {
    item.addEventListener('mouseenter', (e) => {
      const { offsetLeft, offsetWidth } = e.target;
      hoverBlock.style.transform = `translateX(${offsetLeft}px)`;
      hoverBlock.style.width = `${offsetWidth}px`;
      hoverBlock.style.opacity = '1'; 
    });
  });

  navLinksContainer.addEventListener('mouseleave', () => {
    hoverBlock.style.opacity = '0'; 
  });
}

// ════════════════════════════════════════
// PARALLAX HERO TEXT SCROLL
// ════════════════════════════════════════
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const heroContent = document.querySelector('.hero-content');
  
  if (heroContent) {
    heroContent.style.transform = `translateY(${scrollY * 0.45}px)`;
    heroContent.style.opacity = 1 - (scrollY / 500); 
  }
});

// ════════════════════════════════════════
// SCROLL REVEAL ANIMATION (CUKUP SEKALI DEKLARASI)
// ════════════════════════════════════════
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

revealElements.forEach(el => revealObserver.observe(el));

// ════════════════════════════════════════
// MICRO-INTERACTION: RPG LUNCHBOX
// ════════════════════════════════════════
const eatBtn = document.getElementById('eat-btn');
const hpPopup = document.getElementById('hp-popup');

if (eatBtn && hpPopup) {
  eatBtn.addEventListener('click', () => {
    hpPopup.classList.remove('float-up');
    void hpPopup.offsetWidth; 
    hpPopup.classList.add('float-up');
  });
}

// ════════════════════════════════════════
// DEPLOY MICRO-INTERACTION LOGIC
// ════════════════════════════════════════
const deployBtn = document.getElementById('deploy-btn');
const deployStatus = document.getElementById('deploy-status');

if(deployBtn && deployStatus) {
  deployBtn.addEventListener('click', () => {
    // Ilangin tombolnya
    deployBtn.style.display = 'none';
    
    // Munculin teks loading
    deployStatus.classList.remove('hidden');
    deployStatus.style.color = '#F59E0B'; // Warna kuning proses
    deployStatus.innerHTML = '[...] Executing deployment scripts...';

    // Simulasi proses backend
    setTimeout(() => {
      deployStatus.innerHTML = '[...] Provisioning database instances...';
    }, 800);

    setTimeout(() => {
      // Hijau sukses!
      deployStatus.style.color = '#10B981'; 
      deployStatus.innerHTML = '✅ DEPLOYMENT SUCCESSFUL. System is LIVE.';
    }, 2000);
  });
}

// ════════════════════════════════════════
// ZOOM PORTAL (EFEK SHADER/TUNNEL)
// ════════════════════════════════════════
let isTicking = false;

window.addEventListener('scroll', () => {
  if (!isTicking) {
    window.requestAnimationFrame(() => {
      updatePortalZoom();
      isTicking = false;
    });
    isTicking = true;
  }
});

function updatePortalZoom() {
  const portalWrapper = document.getElementById('zoom-section');
  const portalDoor = document.getElementById('portal-door');
  if (!portalWrapper || !portalDoor) return;

  const rect = portalWrapper.getBoundingClientRect();
  let scrollProgress = -rect.top / (rect.height - window.innerHeight);

  if (scrollProgress < 0) scrollProgress = 0;
  if (scrollProgress > 1) scrollProgress = 1;

  if (rect.top <= 0) {
    const easeProgress = Math.pow(scrollProgress, 3);
    const scaleValue = 1 + (easeProgress * 150); 
    
    portalDoor.style.transform = `scale(${scaleValue})`;
    
    // Ngilangin lengkungan pas di-zoom biar layarnya ketutup rapat
    const radiusValue = Math.max(0, 40 - (scrollProgress * 80)); 
    portalDoor.style.borderRadius = `${radiusValue}px`;

    // Atur intensitas cahaya neon-nya pakai CSS Variable
    const opacityValue = Math.max(0, 1 - (scrollProgress * 3));
    portalDoor.style.setProperty('--portal-glow', opacityValue);
    
    // Garis border luarnya dipudarkan
    portalDoor.style.borderColor = `rgba(167, 224, 211, ${opacityValue})`;

  } else {
    // Reset kalau scroll ke atas portal
    portalDoor.style.transform = `scale(1)`;
    portalDoor.style.borderRadius = `40px`; 
    portalDoor.style.setProperty('--portal-glow', '1');
    portalDoor.style.borderColor = `rgba(167, 224, 211, 1)`;
  }
}
// ════════════════════════════════════════
// ANIMASI ANGKA STATISTIK (COUNT UP DARI 0)
// ════════════════════════════════════════
const counters = document.querySelectorAll('.counter');

const statsObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counter = entry.target;
      const target = +counter.getAttribute('data-target');
      const duration = 2000; 
      const increment = target / (duration / 16); 

      let current = 0;
      const updateCounter = () => {
        current += increment;
        if (current < target) {
          counter.innerText = Math.ceil(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.innerText = target; 
        }
      };
      
      updateCounter();
      observer.unobserve(counter); 
    }
  });
}, { threshold: 0.5 }); 

counters.forEach(counter => statsObserver.observe(counter));

// ════════════════════════════════════════
// PROJECT HOVER IMAGE (CURSOR FOLLOWER)
// ════════════════════════════════════════
const cursorFollower = document.getElementById('cursor-image-follower');
const followerInner = cursorFollower ? cursorFollower.querySelector('.follower-img-inner') : null;
const projectRows = document.querySelectorAll('.project-row');

if (cursorFollower && followerInner) {
  let mouseX = 0;
  let mouseY = 0;
  let followerX = 0;
  let followerY = 0;

  // Lacak posisi kursor murni
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Animasi smooth follower (Lerp)
  function animateFollower() {
    // Rumus lerp biar gambar telat dikit ngikutin kursor (efek melayang/smooth)
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;

    cursorFollower.style.left = `${followerX}px`;
    cursorFollower.style.top = `${followerY}px`;

    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Logika Hover per Project
  projectRows.forEach(row => {
    row.addEventListener('mouseenter', (e) => {
      const imgUrl = row.getAttribute('data-image');
      
      // Cek kalau gambarnya beda, trigger efek glitch transisi
      if (followerInner.style.backgroundImage !== `url("${imgUrl}")`) {
        followerInner.classList.add('glitching');
        
        // Ganti gambar di tengah-tengah animasi glitch
        setTimeout(() => {
          followerInner.style.backgroundImage = `url("${imgUrl}")`;
        }, 150);

        // Hapus efek glitch
        setTimeout(() => {
          followerInner.classList.remove('glitching');
        }, 400);
      }
      
      cursorFollower.classList.add('visible');
    });

    row.addEventListener('mouseleave', () => {
      cursorFollower.classList.remove('visible');
    });
  });
}

// ════════════════════════════════════════
// INTERACTIVE NODE MAP LOGIC
// ════════════════════════════════════════
const graphNodes = document.querySelectorAll('.graph-node');
const graphPopup = document.getElementById('graph-popup');
const popupCloseBtn = document.getElementById('popup-close');
const graphContainer = document.querySelector('.graph-container');

if (graphNodes.length > 0 && graphPopup) {
  const popDate = document.getElementById('pop-date');
  const popTitle = document.getElementById('pop-title');
  const popDesc = document.getElementById('pop-desc');
  const popTags = document.getElementById('pop-tags');

  // Event pas titik dipencet
  graphNodes.forEach(node => {
    node.addEventListener('click', (e) => {
      // Matiin warna nyala di semua titik, trus nyalain yg diklik aja
      graphNodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      // Ambil data dari atribut HTML-nya
      popDate.innerText = node.getAttribute('data-date');
      popTitle.innerText = node.getAttribute('data-title');
      popDesc.innerText = node.getAttribute('data-desc');
      
      // Pecah tag jadi HTML kotak-kotak
      const tags = node.getAttribute('data-tags').split(',');
      popTags.innerHTML = tags.map(tag => `<span class="dark-tag">${tag}</span>`).join('');

      // Munculin Pop-upnya
      graphPopup.classList.add('show');
      
      // Stop event biar ga langsung nutup
      e.stopPropagation(); 
    });
  });

  // Tombol X ditekan
  popupCloseBtn.addEventListener('click', () => {
    graphPopup.classList.remove('show');
    graphNodes.forEach(n => n.classList.remove('active'));
  });

  // Kalau klik sembarang tempat di dalam layar dashboard, pop-upnya nutup
  graphContainer.addEventListener('click', (e) => {
    if (!e.target.closest('.graph-node') && !e.target.closest('.graph-popup')) {
      graphPopup.classList.remove('show');
      graphNodes.forEach(n => n.classList.remove('active'));
    }
  });
}

// ════════════════════════════════════════
// TESTIMONIAL AVATAR SPOTLIGHT LOGIC
// ════════════════════════════════════════
const testiAvatars = document.querySelectorAll('.testi-avatar');
const testiContents = document.querySelectorAll('.testi-content');

if (testiAvatars.length > 0) {
  testiAvatars.forEach(avatar => {
    avatar.addEventListener('click', () => {
      // Matiin semua avatar dan konten dulu
      testiAvatars.forEach(a => a.classList.remove('active'));
      testiContents.forEach(c => c.classList.remove('active'));
      
      // Nyalain avatar yang dipencet
      avatar.classList.add('active');
      
      // Nyalain teks testimoninya
      const targetId = avatar.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
    });
  });
}

// ════════════════════════════════════════
// EXIT PORTAL TRIGGER LOGIC (FIXED)
// ════════════════════════════════════════
window.addEventListener('scroll', () => {
  const portalWrapper = document.querySelector('.exit-portal-wrapper');
  const portalLens = document.getElementById('exit-lens');
  if (!portalWrapper || !portalLens) return;

  const rect = portalWrapper.getBoundingClientRect();
  const totalScroll = portalWrapper.offsetHeight - window.innerHeight;
  let scrollProgress = -rect.top / totalScroll;

  if (scrollProgress < 0) scrollProgress = 0;
  if (scrollProgress > 1) scrollProgress = 1;

  if (rect.top <= 0) {
    // Begitu user mulai scroll ke area wrapper, buka portalnya
    if (scrollProgress > 0.25) {
      portalLens.classList.add('opened');
    } else {
      portalLens.classList.remove('opened');
    }
  } else {
    portalLens.classList.remove('opened');
  }
});

// Simulasi submit form interaktif
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Pesan berhasil dikirim, broskie! 🚀');
    contactForm.reset();
  });
}

// ════════════════════════════════════════
// HORIZONTAL SCROLL LOGIC
// ════════════════════════════════════════
let isHorizontalTicking = false;

window.addEventListener('scroll', () => {
  if (!isHorizontalTicking) {
    window.requestAnimationFrame(() => {
      updateHorizontalScroll();
      isHorizontalTicking = false;
    });
    isHorizontalTicking = true;
  }
});

function updateHorizontalScroll() {
  const wrapper = document.querySelector('.about-horizontal-wrapper');
  const track = document.getElementById('horizontal-track');
  if (!wrapper || !track) return;

  const rect = wrapper.getBoundingClientRect();
  
  // Total jarak scroll yang tersedia di wrapper ini
  const scrollDistance = wrapper.offsetHeight - window.innerHeight;
  
  // Hitung progress (0 sampe 1)
  let scrollProgress = -rect.top / scrollDistance;

  // Kunci biar angkanya ga bablas
  if (scrollProgress < 0) scrollProgress = 0;
  if (scrollProgress > 1) scrollProgress = 1;

  // Total jarak geser ke kiri (Lebar seluruh track dikurangi 1 layar)
  const maxScroll = track.scrollWidth - window.innerWidth;
  
  // Kalau posisi layar lagi di dalam wrapper
  if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
      // Geser track ke kiri sehalus sutra
      track.style.transform = `translateX(-${scrollProgress * maxScroll}px)`;
  } 
  // Kalau lagi di atasnya
  else if (rect.top > 0) {
      track.style.transform = `translateX(0px)`;
  } 
  // Kalau udah lewat ke bawah
  else {
      track.style.transform = `translateX(-${maxScroll}px)`;
  }
}