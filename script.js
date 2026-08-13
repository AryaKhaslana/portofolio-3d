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
// SCROLL-TRIGGERED NAVBAR (MUNCULIN NAV)
// ════════════════════════════════════════
const navbarElement = document.querySelector('.floating-nav-wrapper');

if (navbarElement) {
  window.addEventListener('scroll', () => {
    // Kalau user scroll ngelewatin 50% layar awal, Navbar turun!
    if (window.scrollY > window.innerHeight * 0.5) {
      navbarElement.classList.add('nav-visible');
    } else {
      navbarElement.classList.remove('nav-visible');
    }
  });
}

// ════════════════════════════════════════
// X-RAY SPOTLIGHT EFFECT (HERO SECTION)
// ════════════════════════════════════════
const xrayCont = document.getElementById('xray-container');
const imgSpidey = document.getElementById('img-spidey');

if (xrayCont && imgSpidey) {
  xrayCont.addEventListener('mousemove', (e) => {
    // Ngitung koordinat mouse relatif terhadap fotonya
    const rect = xrayCont.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Masukin koordinatnya ke CSS
    imgSpidey.style.setProperty('--x', `${x}px`);
    imgSpidey.style.setProperty('--y', `${y}px`);
    // Buka senternya selebar 150px
    imgSpidey.style.setProperty('--spotlight-size', '300px'); 
  });

  // Pas mouse keluar dari foto, senternya mengecil sampai hilang (0px)
  xrayCont.addEventListener('mouseleave', () => {
    imgSpidey.style.setProperty('--spotlight-size', '0px'); 
  });
}

// ════════════════════════════════════════
// HORIZONTAL SCROLL LOGIC (ABOUT SECTION)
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
  
  const scrollDistance = wrapper.offsetHeight - window.innerHeight;
  let scrollProgress = -rect.top / scrollDistance;

  if (scrollProgress < 0) scrollProgress = 0;
  if (scrollProgress > 1) scrollProgress = 1;

  const maxScroll = track.scrollWidth - window.innerWidth;
  
  if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
      track.style.transform = `translateX(-${scrollProgress * maxScroll}px)`;
  } 
  else if (rect.top > 0) {
      track.style.transform = `translateX(0px)`;
  } 
  else {
      track.style.transform = `translateX(-${maxScroll}px)`;
  }
}

// ════════════════════════════════════════
// SCROLL REVEAL ANIMATION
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
// DEPLOY MICRO-INTERACTION LOGIC
// ════════════════════════════════════════
const deployBtn = document.getElementById('deploy-btn');
const deployStatus = document.getElementById('deploy-status');

if(deployBtn && deployStatus) {
  deployBtn.addEventListener('click', () => {
    deployBtn.style.display = 'none';
    deployStatus.classList.remove('hidden');
    deployStatus.style.color = '#F59E0B'; 
    deployStatus.innerHTML = '[...] Executing deployment scripts...';

    setTimeout(() => {
      deployStatus.innerHTML = '[...] Provisioning database instances...';
    }, 800);

    setTimeout(() => {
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
    
    const radiusValue = Math.max(0, 40 - (scrollProgress * 80)); 
    portalDoor.style.borderRadius = `${radiusValue}px`;

    const opacityValue = Math.max(0, 1 - (scrollProgress * 3));
    portalDoor.style.setProperty('--portal-glow', opacityValue);
    portalDoor.style.borderColor = `rgba(167, 224, 211, ${opacityValue})`;

  } else {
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

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    cursorFollower.style.left = `${followerX}px`;
    cursorFollower.style.top = `${followerY}px`;
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  projectRows.forEach(row => {
    row.addEventListener('mouseenter', (e) => {
      const imgUrl = row.getAttribute('data-image');
      
      if (followerInner.style.backgroundImage !== `url("${imgUrl}")`) {
        followerInner.classList.add('glitching');
        
        setTimeout(() => {
          followerInner.style.backgroundImage = `url("${imgUrl}")`;
        }, 150);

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

  graphNodes.forEach(node => {
    node.addEventListener('click', (e) => {
      graphNodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      popDate.innerText = node.getAttribute('data-date');
      popTitle.innerText = node.getAttribute('data-title');
      popDesc.innerText = node.getAttribute('data-desc');
      
      const tags = node.getAttribute('data-tags').split(',');
      popTags.innerHTML = tags.map(tag => `<span class="dark-tag">${tag}</span>`).join('');

      graphPopup.classList.add('show');
      e.stopPropagation(); 
    });
  });

  popupCloseBtn.addEventListener('click', () => {
    graphPopup.classList.remove('show');
    graphNodes.forEach(n => n.classList.remove('active'));
  });

  graphContainer.addEventListener('click', (e) => {
    if (!e.target.closest('.graph-node') && !e.target.closest('.graph-popup')) {
      graphPopup.classList.remove('show');
      graphNodes.forEach(n => n.classList.remove('active'));
    }
  });
}

// ════════════════════════════════════════
// EXIT PORTAL TRIGGER LOGIC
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
    if (scrollProgress > 0.25) {
      portalLens.classList.add('opened');
    } else {
      portalLens.classList.remove('opened');
    }
  } else {
    portalLens.classList.remove('opened');
  }
});

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Pesan berhasil dikirim, broskie! 🚀');
    contactForm.reset();
  });
}

// ════════════════════════════════════════
// LENIS SMOOTH SCROLL INIT
// ════════════════════════════════════════
const lenis = new Lenis({
  duration: 1.2,       // Kecepatan scroll (makin gede makin pelan)
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Gaya rem inersia
  smooth: true,
  mouseMultiplier: 1,  // Sensitivitas mouse
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// ════════════════════════════════════════
// STICKY REVEAL GALLERY LOGIC (AUTO-SCROLL & HOVER)
// ════════════════════════════════════════
const certRows = document.querySelectorAll('.cert-row-item');
const certPreview = document.getElementById('cert-preview-img');

if (certRows.length > 0 && certPreview) {
  
  // Fungsi utama buat ganti foto dan status active
  const updateCertificate = (row) => {
    // Matiin semua list yang lagi nyala
    certRows.forEach(r => r.classList.remove('active'));
    // Nyalain list yang dituju
    row.classList.add('active');

    const newImg = row.getAttribute('data-img');
    const currentImg = certPreview.style.backgroundImage;

    // Kalau fotonya beda, lakuin animasi transisi
    if (`url("${newImg}")` !== currentImg && `url('${newImg}')` !== currentImg) {
      certPreview.classList.add('updating');
      setTimeout(() => {
        certPreview.style.backgroundImage = `url('${newImg}')`;
        certPreview.classList.remove('updating');
      }, 200); 
    }
  };

  // 1. TETEP BISA DI-HOVER (Kalau user sengaja nge-klik/geser mouse)
  certRows.forEach(row => {
    row.addEventListener('mouseenter', () => updateCertificate(row));
  });

  // 2. MAGIC SCROLL DETECTOR (Otomatis ganti pas di-scroll)
  const observerOptions = {
    root: null,
    // Sensor aktif pas teks berada di tengah-tengah layar (40% dari atas, 40% dari bawah)
    rootMargin: "-40% 0px -40% 0px", 
    threshold: 0
  };

  const certObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      // Kalau teksnya masuk ke area tengah layar, langsung ganti fotonya!
      if (entry.isIntersecting) {
        updateCertificate(entry.target);
      }
    });
  }, observerOptions);

  // Pasang sensor ke semua baris sertifikat
  certRows.forEach(row => certObserver.observe(row));
}

// ════════════════════════════════════════
// HIDE FLOATING IMAGE PAS KENA TOMBOL PROJEK
// ════════════════════════════════════════
const projectButtons = document.querySelectorAll('.proj-btn');

if (projectButtons.length > 0) {
  projectButtons.forEach(btn => {
    // Pas kursor nyentuh tombol, cari follower-nya dan tambahin class ngilang
    btn.addEventListener('mouseenter', () => {
      const followerElement = document.getElementById('cursor-image-follower');
      if (followerElement) followerElement.classList.add('hide-follower');
    });
    
    // Pas kursor keluar dari tombol, lepas class ngilangnya
    btn.addEventListener('mouseleave', () => {
      const followerElement = document.getElementById('cursor-image-follower');
      if (followerElement) followerElement.classList.remove('hide-follower');
    });
  });
}

// ════════════════════════════════════════
// PLASMA LASER SCROLL LOGIC
// ════════════════════════════════════════
window.addEventListener('scroll', () => {
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  
  const plasmaTrail = document.getElementById('plasma-trail');
  if (plasmaTrail) {
    plasmaTrail.style.width = scrolled + '%';
  }
});

// ════════════════════════════════════════
// CYBER DECRYPTOR LOGIC (Ide 6)
// ════════════════════════════════════════
const cyberText = document.getElementById("cyber-text");
const decryptPanel = document.querySelector(".decryptor-panel");

// Ini kode hasil decrypt-nya (API Endpoint Login Otentikasi)
const finalCode = `router.post('/api/v1/auth/login', async (req, res) => {
  const { user, token } = await sys.verify(req.body);
  if (!token) return res.status(401).send('DENIED');
  
  console.log('[OK] Security Cleared');
  return res.json({ access: 'GRANTED', user });
});`;

// Karakter acak buat efek hackernya
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>";
let interval = null;

if (decryptPanel && cyberText) {
  decryptPanel.addEventListener("mouseenter", () => {
    let iteration = 0;
    clearInterval(interval);
    
    // Bunyiin mesin acaknya
    interval = setInterval(() => {
      cyberText.innerText = finalCode
        .split("")
        .map((letter, index) => {
          // Kalo urutannya udah pas, tampilin huruf aslinya
          if (index < iteration) {
            return finalCode[index]; 
          }
          // Biarin spasi dan enter tetep utuh biar formatnya rapi
          if (letter === " " || letter === "\n") return letter; 
          
          // Sisanya acak terus
          return letters[Math.floor(Math.random() * letters.length)];
        })
        .join("");
      
      // Stop kalo kodenya udah ke-decrypt semua
      if (iteration >= finalCode.length) {
        clearInterval(interval);
      }
      
      // Angka 2 di bawah ini kecepatan decrypt-nya, bisa lo ubah!
      iteration += 2; 
    }, 30); // Kecepatan pergantian frame (ms)
  });
}

// ════════════════════════════════════════
// CHAMELEON SCROLLBAR SENSOR (ULTIMATE FIX)
// ════════════════════════════════════════
const darkSection = document.querySelector('.dark-world'); 

// Kita bikin elemen <style> baru khusus buat nge-hack Chrome
const scrollStyle = document.createElement('style');
document.head.appendChild(scrollStyle);

if (darkSection) {
  window.addEventListener('scroll', () => {
    const rect = darkSection.getBoundingClientRect();
    
    // Kalau udah masuk area gelap
    if (rect.top <= 150) {
      // Tulis ulang CSS scrollbar-nya secara paksa dari JS!
      scrollStyle.innerHTML = `
        ::-webkit-scrollbar-thumb { background-color: #334155 !important; }
        ::-webkit-scrollbar-thumb:hover { background-color: #A7E0D3 !important; }
        html { scrollbar-color: #334155 transparent !important; }
      `;
    } 
    // Kalau balik lagi ke atas (area terang)
    else {
      // Balikin lagi warnanya jadi Mint
      scrollStyle.innerHTML = `
        ::-webkit-scrollbar-thumb { background-color: #A7E0D3 !important; }
        ::-webkit-scrollbar-thumb:hover { background-color: #0F766E !important; }
        html { scrollbar-color: #A7E0D3 transparent !important; }
      `;
    }
  });
}