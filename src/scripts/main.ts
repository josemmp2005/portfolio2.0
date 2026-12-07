import { translations, type Lang } from '../data/translations';
import './projects';

// localStorage puede no estar disponible (modo privado, cookies bloqueadas): nunca debe romper la página.
function storageGet(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* sin almacenamiento: la preferencia dura solo esta visita */
  }
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = (): ScrollBehavior => (reducedMotion.matches ? 'auto' : 'smooth');

const videoLoader = document.getElementById('videoLoader');
const bgVideo = document.getElementById('bgVideo') as HTMLVideoElement | null;

function hideVideoLoader() {
  videoLoader?.classList.add('is-loaded');
}

// El loader nunca retiene la página más de 1,8 s: con conexiones lentas el póster
// del vídeo ya muestra el paisaje mientras el vídeo termina de descargarse.
const LOADER_MAX_MS = 1800;

if (bgVideo) {
  if (bgVideo.readyState >= 2) {
    hideVideoLoader();
  } else {
    bgVideo.addEventListener('loadeddata', hideVideoLoader, { once: true });
    bgVideo.addEventListener('error', hideVideoLoader, { once: true });
    window.setTimeout(hideVideoLoader, LOADER_MAX_MS);
  }
} else {
  hideVideoLoader();
}

const navbar = document.getElementById('navbar');

function handleScroll() {
  if (window.scrollY > 50) {
    navbar?.classList.add('scrolled');
  } else {
    navbar?.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleScroll);
handleScroll();

const hScrollWrapper = document.getElementById('hScrollWrapper');
const hScrollTrack = document.getElementById('hScrollTrack');

const SECTION_IDS = ['skills', 'proyectos', 'sobre-mi', 'formacion'];
const PANEL_COUNT = SECTION_IDS.length;
const MAX_SHIFT = ((PANEL_COUNT - 1) / PANEL_COUNT) * 100;

const mobileQuery = window.matchMedia('(max-width: 1024px)');
const isMobileScroll = () => mobileQuery.matches;

function updateHorizontalScroll() {
  if (!hScrollWrapper || !hScrollTrack || isMobileScroll()) return;
  const rect = hScrollWrapper.getBoundingClientRect();
  const scrollableDistance = hScrollWrapper.offsetHeight - window.innerHeight;
  const progress = scrollableDistance > 0 ? Math.min(Math.max(-rect.top / scrollableDistance, 0), 1) : 0;
  hScrollTrack.style.transform = `translateX(-${progress * MAX_SHIFT}%)`;
}

window.addEventListener('scroll', updateHorizontalScroll, { passive: true });
window.addEventListener('resize', updateHorizontalScroll);
updateHorizontalScroll();

/** Posición vertical de la página en la que el panel `index` queda centrado en pantalla. */
function panelScrollTop(index: number) {
  if (!hScrollWrapper) return 0;
  const wrapperTop = window.scrollY + hScrollWrapper.getBoundingClientRect().top;
  const scrollableDistance = hScrollWrapper.offsetHeight - window.innerHeight;
  return wrapperTop + (index / (PANEL_COUNT - 1)) * scrollableDistance;
}

// Navegación con teclado: si el foco entra en un panel que no está a la vista,
// la página se desplaza hasta él en lugar de dejar los paneles descolocados.
const hScrollSticky = hScrollWrapper?.querySelector<HTMLElement>('.h-scroll-sticky') ?? null;
hScrollTrack?.addEventListener('focusin', (e) => {
  if (isMobileScroll()) return;
  if (hScrollSticky) hScrollSticky.scrollLeft = 0;
  const panel = (e.target as HTMLElement).closest<HTMLElement>('.h-panel');
  const index = panel ? SECTION_IDS.indexOf(panel.id) : -1;
  if (index === -1) return;
  const rect = panel!.getBoundingClientRect();
  const fullyVisible = rect.left >= -1 && rect.right <= window.innerWidth + 1;
  if (!fullyVisible) window.scrollTo({ top: panelScrollTop(index), behavior: 'instant' });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href')?.slice(1);
    if (!targetId) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      return;
    }
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    const panelIndex = SECTION_IDS.indexOf(targetId);

    if (isMobileScroll() || panelIndex === -1 || !hScrollWrapper) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      // El enlace "Saltar al contenido" también lleva el foco del teclado al destino.
      if (targetEl.hasAttribute('tabindex')) targetEl.focus({ preventScroll: true });
      return;
    }

    e.preventDefault();
    window.scrollTo({ top: panelScrollTop(panelIndex), behavior: scrollBehavior() });
  });
});

const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    });
  },
  { threshold: 0.15 }
);
revealElements.forEach((el) => revealObserver.observe(el));

const navSectionLinks = new Map<string, HTMLAnchorElement>();
SECTION_IDS.concat('contacto').forEach((id) => {
  const link = document.querySelector<HTMLAnchorElement>(`.nav-links a[href="#${id}"]`);
  if (link) navSectionLinks.set(id, link);
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = navSectionLinks.get(entry.target.id);
      if (link) link.classList.toggle('active', entry.isIntersecting);
    });
  },
  { threshold: 0.5 }
);
navSectionLinks.forEach((_link, id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

// El idioma ya no se cambia en el navegador: cada versión (/ y /en/) se genera en el build
// y el selector ES/EN es un enlace entre ambas.

// Menú móvil: Esc lo cierra, el foco entra al abrirlo y vuelve al botón al cerrarlo,
// y el resto de la página queda inerte para que Tab no se escape detrás del menú.
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector<HTMLElement>('.nav-links');
const navLinksItems = document.querySelectorAll<HTMLAnchorElement>('.nav-links a');
const inertWhileMenuOpen = ['.hero', 'main', '.motion-toggle'];
const desktopNavQuery = window.matchMedia('(min-width: 769px)');

function currentLang(): Lang {
  return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'es';
}

// Al cerrar, la barra mantiene su aspecto de "menú abierto" hasta que el panel termina
// de desvanecerse (0,5 s); si no, el panel saltaría dentro de la píldora durante el cierre.
const MENU_FADE_MS = 500;
let menuCloseTimer = 0;

function setMenu(open: boolean, { returnFocus = false } = {}) {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.toggle('is-open', open);
  menuToggle.classList.toggle('is-open', open);
  window.clearTimeout(menuCloseTimer);
  if (open) navbar?.classList.add('menu-open');
  else menuCloseTimer = window.setTimeout(() => navbar?.classList.remove('menu-open'), MENU_FADE_MS);
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  menuToggle.setAttribute('aria-label', translations[currentLang()][open ? 'navMenuClose' : 'navMenuOpen']);
  inertWhileMenuOpen.forEach((selector) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => (el.inert = open));
  });
  if (open) navLinksItems[0]?.focus();
  else if (returnFocus) menuToggle.focus();
}

menuToggle?.addEventListener('click', () => {
  setMenu(!navLinks?.classList.contains('is-open'), { returnFocus: true });
});

navLinksItems.forEach((link) => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks?.classList.contains('is-open')) setMenu(false, { returnFocus: true });
});

desktopNavQuery.addEventListener('change', (e) => {
  if (e.matches) setMenu(false);
});


// Pausa del vídeo de fondo: se recuerda entre visitas y arranca en pausa
// si el sistema pide reducir el movimiento.
const motionToggle = document.getElementById('motionToggle');

function setMotionPaused(paused: boolean, persist = false) {
  if (!bgVideo || !motionToggle) return;
  if (paused) bgVideo.pause();
  else bgVideo.play().catch(() => {});
  motionToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
  motionToggle.setAttribute('aria-label', translations[currentLang()][paused ? 'motionPlay' : 'motionPause']);
  if (persist) storageSet('motion', paused ? 'paused' : 'playing');
}

const savedMotion = storageGet('motion');
setMotionPaused(savedMotion ? savedMotion === 'paused' : reducedMotion.matches);

motionToggle?.addEventListener('click', () => {
  setMotionPaused(motionToggle.getAttribute('aria-pressed') !== 'true', true);
});

