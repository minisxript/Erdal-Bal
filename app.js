const pageLoader = document.getElementById('pageLoader');
function hidePageLoader() {
  if (!pageLoader || pageLoader.classList.contains('hidden')) return;
  pageLoader.classList.add('hidden');
  pageLoader.setAttribute('aria-hidden', 'true');
}

window.addEventListener('load', () => {
  setTimeout(hidePageLoader, 200);
});
setTimeout(hidePageLoader, 1000);

const siteHeader = document.getElementById('siteHeader');
function updateHeader() {
  siteHeader.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const animatedBlocks = document.querySelectorAll('.story-row, .cert-card');
animatedBlocks.forEach((el) => el.classList.add('reveal-item'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
animatedBlocks.forEach((el) => observer.observe(el));

const lightbox = document.getElementById('lightbox');
const lightboxDialog = document.getElementById('lightboxDialog');
const lightboxAurora = document.getElementById('lightboxAurora');
const auroraRibbons = lightboxAurora ? Array.from(lightboxAurora.querySelectorAll('.aurora-ribbon')) : [];
const lightboxImg = document.getElementById('lightboxImg');
const beeLoader = document.getElementById('beeLoader');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDesc = document.getElementById('lightboxDesc');

let activeLoadToken = 0;
let auroraAnimations = [];

const imageCache = new Map();
document.querySelectorAll('.media-trigger').forEach((btn) => {
  const highResUrl = btn.dataset.img;
  if (highResUrl && !imageCache.has(highResUrl)) {
    const img = new Image();
    img.src = highResUrl;
    imageCache.set(highResUrl, img);
  }
});

function lockPageScroll() {
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');
}

function unlockPageScroll() {
  document.documentElement.classList.remove('modal-open');
  document.body.classList.remove('modal-open');
}

function stopAurora() {
  auroraAnimations.forEach((anim) => {
    try {
      anim.cancel();
    } catch (_) {}
  });
  auroraAnimations = [];
  if (lightboxAurora) {
    lightboxAurora.style.opacity = '0';
  }
}

function randRange(min, max) {
  return Math.random() * (max - min) + min;
}

function playRandomFluidAurora() {
  if (!lightboxAurora) return;
  stopAurora();

  const duration = 2300;
  const masterAngle = randRange(0, 360);
  const spinDelta = randRange(22, 42) * (Math.random() > 0.5 ? 1 : -1);

  const masterKeyframes = [];
  const masterSteps = 20;
  for (let i = 0; i <= masterSteps; i++) {
    const t = i / masterSteps;
    const smoothOpacity = Math.pow(Math.sin(t * Math.PI), 1.35) * 0.72;
    const angle = masterAngle + t * spinDelta;
    const scale = 0.96 + Math.sin(t * Math.PI) * 0.1;
    masterKeyframes.push({
      opacity: smoothOpacity.toFixed(4),
      transform: `rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
      offset: t
    });
  }

  const masterAnim = lightboxAurora.animate(masterKeyframes, {
    duration,
    easing: 'linear',
    fill: 'forwards'
  });
  auroraAnimations.push(masterAnim);

  auroraRibbons.forEach((ribbon, idx) => {
    const baseAngle = (idx * Math.PI) / 2 + randRange(-0.4, 0.4);
    const rx = randRange(24, 38);
    const ry = randRange(24, 38);
    const dir = idx % 2 === 0 ? 1 : -1;
    const baseRot = randRange(-25, 25);
    const rotSweep = randRange(40, 75) * dir;
    const sx = randRange(0.96, 1.08);
    const sy = randRange(1.04, 1.18);

    const keyframes = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = baseAngle + dir * t * Math.PI * 1.5;
      const x = Math.cos(theta) * rx;
      const y = Math.sin(theta) * ry;
      const rot = baseRot + t * rotSweep;
      const wave = Math.sin(t * Math.PI);
      const scaleX = sx + wave * 0.08;
      const scaleY = sy - wave * 0.05;
      keyframes.push({
        transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`,
        offset: t
      });
    }

    const anim = ribbon.animate(keyframes, {
      duration,
      easing: 'linear',
      fill: 'forwards'
    });
    auroraAnimations.push(anim);
  });
}

lightbox.addEventListener(
  'touchmove',
  (e) => {
    if (lightbox.classList.contains('open')) {
      e.preventDefault();
    }
  },
  { passive: false }
);

function openLightbox(src, title, desc, fallbackThumbSrc) {
  activeLoadToken += 1;
  const currentToken = activeLoadToken;

  lockPageScroll();

  lightboxTitle.textContent = title;
  lightboxDesc.textContent = desc;

  const cached = imageCache.get(src);
  const isReady = cached && cached.complete && cached.naturalWidth > 0;

  if (isReady) {
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxImg.classList.add('loaded');
    beeLoader.classList.add('hidden');
  } else if (fallbackThumbSrc) {
    lightboxImg.src = fallbackThumbSrc;
    lightboxImg.alt = title;
    lightboxImg.classList.add('loaded');
    beeLoader.classList.add('hidden');

    const preloader = new Image();
    preloader.onload = () => {
      if (currentToken !== activeLoadToken) return;
      imageCache.set(src, preloader);
      lightboxImg.src = src;
    };
    preloader.src = src;
  } else {
    lightboxImg.classList.remove('loaded');
    lightboxImg.removeAttribute('src');
    beeLoader.classList.remove('hidden');

    const preloader = new Image();
    preloader.onload = () => {
      if (currentToken !== activeLoadToken) return;
      imageCache.set(src, preloader);
      lightboxImg.src = src;
      lightboxImg.alt = title;
      lightboxImg.classList.add('loaded');
      beeLoader.classList.add('hidden');
    };
    preloader.onerror = () => {
      if (currentToken !== activeLoadToken) return;
      beeLoader.classList.add('hidden');
    };
    preloader.src = src;
  }

  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  playRandomFluidAurora();
}

function closeLightbox() {
  activeLoadToken += 1;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  stopAurora();
  unlockPageScroll();

  setTimeout(() => {
    if (!lightbox.classList.contains('open')) {
      lightboxImg.classList.remove('loaded');
      lightboxImg.removeAttribute('src');
    }
  }, 180);
}

document.querySelectorAll('.media-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const thumb = btn.querySelector('img');
    openLightbox(
      btn.dataset.img,
      btn.dataset.title,
      btn.dataset.desc,
      thumb ? thumb.currentSrc || thumb.src : ''
    );
  });
});

lightbox.addEventListener('click', closeLightbox);
lightboxDialog.addEventListener('click', closeLightbox);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});
