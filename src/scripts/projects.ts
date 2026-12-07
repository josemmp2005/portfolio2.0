import type { Project } from '../data/projects';

/** En el cliente la imagen llega ya resuelta como URL optimizada. */
type ClientProject = Omit<Project, 'image'> & { image: string };

/* ------------------------------------------------------------------
   Skeletons: cada contenedor [data-skeleton] muestra el brillo washi
   hasta que su imagen termina de cargar (o falla).
   ------------------------------------------------------------------ */

function markLoaded(container: Element, ok: boolean) {
  container.classList.remove('is-loading');
  container.classList.toggle('is-loaded', ok);
  container.classList.toggle('is-error', !ok);
}

export function watchSkeleton(container: Element) {
  const img = container.querySelector('img');
  if (!img) return;
  if (!img.getAttribute('src')) return;
  if (img.complete) {
    markLoaded(container, img.naturalWidth > 0);
    return;
  }
  container.classList.add('is-loading');
  container.classList.remove('is-loaded', 'is-error');
  img.addEventListener('load', () => markLoaded(container, true), { once: true });
  img.addEventListener('error', () => markLoaded(container, false), { once: true });
}

document.querySelectorAll('[data-skeleton]').forEach(watchSkeleton);

/* ------------------------------------------------------------------
   Pop-up de proyecto
   ------------------------------------------------------------------ */

const dataEl = document.getElementById('projectsData');
const modal = document.getElementById('projectModal') as HTMLDialogElement | null;

if (dataEl && modal) {
  const projects: ClientProject[] = JSON.parse(dataEl.textContent || '[]');
  const tiles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-project-index]'));

  const el = {
    media: modal.querySelector('.modal-media') as HTMLElement,
    image: document.getElementById('projectModalImage') as HTMLImageElement,
    body: document.getElementById('projectModalBody') as HTMLElement,
    counter: document.getElementById('projectModalCounter') as HTMLElement,
    tag: document.getElementById('projectModalTag') as HTMLElement,
    title: document.getElementById('projectModalTitle') as HTMLElement,
    desc: document.getElementById('projectModalDesc') as HTMLElement,
    tech: document.getElementById('projectModalTech') as HTMLUListElement,
    web: document.getElementById('projectModalWeb') as HTMLAnchorElement,
    code: document.getElementById('projectModalCode') as HTMLAnchorElement,
  };

  const HERO = 'project-hero';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canTransition = () => 'startViewTransition' in document && !reduceMotion.matches;

  let current = 0;
  let lastTrigger: HTMLElement | null = null;
  let closing = false;

  const pad = (n: number) => String(n).padStart(2, '0');

  function tileImage(index: number) {
    return tiles[index]?.querySelector<HTMLImageElement>('.project-image') ?? null;
  }

  function isInViewport(node: Element | null) {
    if (!node) return false;
    const r = node.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
  }

  function render(index: number) {
    const project = projects[index];
    if (!project) return;
    current = index;

    el.counter.textContent = `${pad(index + 1)} / ${pad(projects.length)}`;
    el.tag.hidden = !project.featured;
    el.title.textContent = project.title;
    el.desc.textContent = project.description;
    el.image.alt = project.alt;

    el.tech.replaceChildren(
      ...project.tech.map((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        return li;
      })
    );

    el.web.hidden = !project.web;
    if (project.web) el.web.href = project.web;
    el.code.hidden = !project.github;
    if (project.github) el.code.href = project.github;

    if (el.image.getAttribute('src') !== project.image) {
      el.image.src = project.image;
    }
    watchSkeleton(el.media);
  }

  function lockScroll(lock: boolean) {
    const root = document.documentElement;
    if (lock) {
      const scrollbar = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      document.body.style.paddingRight = scrollbar > 0 ? `${scrollbar}px` : '';
    } else {
      root.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }

  function open(index: number, trigger: HTMLElement) {
    if (modal!.open) return;
    lastTrigger = trigger;
    const source = tileImage(index);

    const show = () => {
      render(index);
      lockScroll(true);
      modal!.showModal();
    };

    if (!canTransition() || !source) {
      show();
      return;
    }

    // La imagen de la tarjeta se convierte en la del pop-up (elemento compartido).
    modal!.classList.add('is-morphing');
    source.style.viewTransitionName = HERO;
    const transition = document.startViewTransition(() => {
      source.style.viewTransitionName = '';
      el.image.style.viewTransitionName = HERO;
      show();
    });
    // Si el navegador omite la animación (pestaña oculta, etc.) el DOM ya está actualizado.
    transition.ready.catch(() => {});
    transition.finished.finally(() => {
      el.image.style.viewTransitionName = '';
      modal!.classList.remove('is-morphing');
    });
  }

  function finishClose() {
    modal!.classList.remove('is-closing');
    modal!.close();
    closing = false;
  }

  function close() {
    if (!modal!.open || closing) return;
    closing = true;
    const target = tileImage(current);

    if (canTransition() && target && isInViewport(target)) {
      modal!.classList.add('is-morphing');
      el.image.style.viewTransitionName = HERO;
      const transition = document.startViewTransition(() => {
        el.image.style.viewTransitionName = '';
        target.style.viewTransitionName = HERO;
        finishClose();
      });
      transition.ready.catch(() => {});
      transition.finished.finally(() => {
        target.style.viewTransitionName = '';
        modal!.classList.remove('is-morphing');
      });
      return;
    }

    if (reduceMotion.matches) {
      finishClose();
      return;
    }
    modal!.classList.add('is-closing');
    window.setTimeout(finishClose, 200);
  }

  function step(delta: number) {
    const next = (current + delta + projects.length) % projects.length;
    if (reduceMotion.matches || !el.body.animate) {
      render(next);
      return;
    }
    // El contenido cambia al instante; la animación solo acompaña la entrada,
    // así nunca bloquea la navegación aunque el navegador pause las animaciones.
    render(next);
    const offset = delta > 0 ? 14 : -14;
    el.body.animate(
      [{ opacity: 0, transform: `translateX(${offset}px)` }, { opacity: 1, transform: 'translateX(0)' }],
      { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
    el.media.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
  }

  tiles.forEach((tile) => {
    tile.addEventListener('click', () => open(Number(tile.dataset.projectIndex), tile));
  });

  modal.querySelector('[data-modal-close]')?.addEventListener('click', close);
  modal.querySelector('[data-modal-prev]')?.addEventListener('click', () => step(-1));
  modal.querySelector('[data-modal-next]')?.addEventListener('click', () => step(1));

  // Clic fuera de la hoja de papel = cerrar.
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  // Esc: cerramos con la misma animación en lugar del cierre seco del navegador.
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });

  modal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  modal.addEventListener('close', () => {
    lockScroll(false);
    lastTrigger?.focus({ preventScroll: true });
    lastTrigger = tiles[current] ?? lastTrigger;
  });

}
