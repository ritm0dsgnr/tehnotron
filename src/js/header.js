import { getLenis } from "./smooth.js";

export function initHeader() {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  const megaItems = [...header.querySelectorAll("[data-nav-mega]")];
  const drawer = document.querySelector("[data-nav-drawer]");
  const openBtn = header.querySelector("[data-menu-open]");
  const closeBtns = drawer ? [...drawer.querySelectorAll("[data-menu-close]")] : [];
  const drawerLinks = drawer ? [...drawer.querySelectorAll("a")] : [];
  const mq = window.matchMedia("(max-width: 1440px)");
  const isOver = header.classList.contains("header--over");
  // Over hero: solid only after leaving the dark first screen.
  // Other pages: earlier solid threshold.
  const solidOn = () =>
    isOver ? window.innerHeight * 0.9 : Math.min(window.innerHeight * 0.35, 280);
  const solidOff = () => (isOver ? 120 : Math.max(120, solidOn() - 80));
  let lastY = 0;
  let closeTimer = 0;
  let allowHide = false;
  let menuOpen = false;
  let solid = false;
  let hidden = false;
  let dir = 0;
  let dirTravel = 0;

  const closeAll = () => {
    megaItems.forEach((item) => item.classList.remove("is-open"));
    header.classList.remove("is-mega");
  };

  const openItem = (item) => {
    if (menuOpen || mq.matches) return;
    window.clearTimeout(closeTimer);
    megaItems.forEach((el) => el.classList.toggle("is-open", el === item));
    header.classList.add("is-mega");
  };

  const scheduleClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, 180);
  };

  const syncSolidClass = () => {
    // Don't retint while hidden — whole bar must slide as one painted block.
    if (hidden) return;
    header.classList.toggle("is-scrolled", solid);
  };

  const setMenu = (open) => {
    if (!drawer || !openBtn) return;
    menuOpen = open;
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.classList.toggle("is-menu-open", open);
    header.classList.toggle("is-menu-open", open);
    hidden = false;
    header.classList.remove("is-hidden");
    syncSolidClass();

    if (open) {
      closeAll();
      drawer.hidden = false;
      requestAnimationFrame(() => {
        drawer.classList.add("is-open");
      });
      drawer.querySelector(".nav-drawer__close")?.focus();
      return;
    }

    drawer.classList.remove("is-open");
    window.setTimeout(() => {
      if (!menuOpen) drawer.hidden = true;
    }, 300);
    openBtn.focus();
  };

  const applySolid = (y) => {
    if (solid) {
      if (y < solidOff()) solid = false;
    } else if (y > solidOn()) {
      solid = true;
    }
    syncSolidClass();
  };

  const reveal = () => {
    if (!hidden) return;
    hidden = false;
    // Same frame: slide in + tint — all props share var(--t).
    header.classList.toggle("is-scrolled", solid);
    header.classList.remove("is-hidden");
  };

  const conceal = () => {
    if (hidden) return;
    hidden = true;
    // Keep paint; only transform runs while .is-hidden.
    header.classList.add("is-hidden");
    closeAll();
  };

  const show = (y) => {
    reveal();
    applySolid(y);
    lastY = y;
    dir = 0;
    dirTravel = 0;
  };

  const onScroll = (y) => {
    if (menuOpen) {
      show(y);
      return;
    }

    if (!allowHide) {
      show(y);
      return;
    }

    const delta = y - lastY;
    lastY = y;
    applySolid(y);

    if (header.classList.contains("is-mega")) {
      reveal();
      dir = 0;
      dirTravel = 0;
      return;
    }

    if (y <= 40) {
      reveal();
      dir = 0;
      dirTravel = 0;
      return;
    }

    if (Math.abs(delta) < 1) return;

    const nextDir = delta > 0 ? 1 : -1;
    if (nextDir !== dir) {
      dir = nextDir;
      dirTravel = Math.abs(delta);
    } else {
      dirTravel += Math.abs(delta);
    }

    if (dirTravel < 24) return;

    if (dir === 1 && y > 80) conceal();
    else if (dir === -1) reveal();
  };

  const lenis = getLenis();
  if (lenis) {
    lenis.on("scroll", ({ scroll }) => {
      onScroll(scroll);
    });
  } else {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          onScroll(window.scrollY);
          ticking = false;
        });
      },
      { passive: true },
    );
  }

  const armHide = () => {
    if (allowHide) return;
    allowHide = true;
    lastY = lenis ? lenis.scroll : window.scrollY;
    header.classList.add("is-ready");
  };

  window.addEventListener("wheel", armHide, { passive: true, once: true });
  window.addEventListener("touchstart", armHide, { passive: true, once: true });
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        armHide();
      }
    },
    { passive: true },
  );

  megaItems.forEach((item) => {
    item.addEventListener("mouseenter", () => openItem(item));
    item.addEventListener("mouseleave", scheduleClose);
    item.addEventListener("focusin", () => openItem(item));
    item.addEventListener("focusout", () => {
      requestAnimationFrame(() => {
        if (!item.contains(document.activeElement)) scheduleClose();
      });
    });
  });

  header.addEventListener("mouseleave", scheduleClose);

  openBtn?.addEventListener("click", () => setMenu(true));
  closeBtns.forEach((btn) => btn.addEventListener("click", () => setMenu(false)));
  drawerLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuOpen) setMenu(false);
  });

  const onMq = () => {
    if (!mq.matches && menuOpen) setMenu(false);
  };
  mq.addEventListener("change", onMq);

  show(0);

  window.addEventListener(
    "load",
    () => {
      requestAnimationFrame(() => {
        show(lenis ? lenis.scroll : window.scrollY);
      });
    },
    { once: true },
  );
}
