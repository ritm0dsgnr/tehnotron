import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function initCareerWork() {
  const root = document.querySelector("[data-career-work]");
  if (!root) return;

  const slides = gsap.utils.toArray(root.querySelectorAll("[data-career-work-slide]"));
  if (slides.length < 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("is-static");
    slides.forEach((slide) => slide.classList.add("is-active"));
    return;
  }

  root.classList.add("is-scroll-driven");

  const steps = slides.length - 1;
  const rise = () => Math.min(120, window.innerHeight * 0.1);

  slides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === 0);
    gsap.set(slide, {
      autoAlpha: i === 0 ? 1 : 0,
      y: i === 0 ? 0 : rise(),
      zIndex: i + 1,
    });
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: () => `+=${steps * window.innerHeight}`,
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const index = Math.min(steps, Math.round(self.progress * steps));
        slides.forEach((slide, i) => {
          slide.classList.toggle("is-active", i === index);
        });
      },
    },
  });

  slides.forEach((slide, i) => {
    if (i === 0) return;
    tl.to(
      slides[i - 1],
      { autoAlpha: 0, y: () => -rise() * 0.4, duration: 1, ease: "none" },
      i - 1,
    );
    tl.fromTo(
      slide,
      { autoAlpha: 0, y: () => rise() },
      { autoAlpha: 1, y: 0, duration: 1, ease: "none", immediateRender: false },
      i - 1,
    );
  });

  const spacer = root.parentElement;
  if (spacer?.classList.contains("pin-spacer") && root.id) {
    spacer.id = root.id;
    root.removeAttribute("id");
  }

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
}

function initCareerMedia() {
  const root = document.querySelector("[data-career-media]");
  if (!root) return;

  const video = root.querySelector("[data-career-media-video]");
  const play = root.querySelector("[data-career-media-play]");
  if (!video || !play) return;

  const setPlaying = (on) => {
    root.classList.toggle("is-playing", on);
  };

  const showIdle = () => {
    video.controls = false;
    setPlaying(false);
  };

  const showPlayer = () => {
    video.controls = true;
    setPlaying(true);
  };

  play.addEventListener("click", async () => {
    video.muted = false;
    try {
      await video.play();
      showPlayer();
    } catch {
      showIdle();
    }
  });

  video.addEventListener("play", showPlayer);
  video.addEventListener("pause", showIdle);
  video.addEventListener("ended", showIdle);
}

export function initCareer() {
  initCareerWork();
  initCareerMedia();

  const root = document.querySelector("[data-career-events]");
  if (!root) return;

  const photos = gsap.utils.toArray(root.querySelectorAll("[data-career-events-photo]"));
  const slides = gsap.utils.toArray(root.querySelectorAll("[data-career-events-slide]"));
  const prev = root.querySelector("[data-career-events-prev]");
  const next = root.querySelector("[data-career-events-next]");
  const total = slides.length;
  if (!total) return;

  const pad = (n) => String(n).padStart(2, "0");
  const totalLabel = pad(total);

  slides.forEach((slide, n) => {
    const count = slide.querySelector("[data-career-events-count]");
    if (!count) return;
    count.innerHTML = `<span class="career-events__count-current">${pad(n + 1)}</span><span class="career-events__count-rest"> / ${totalLabel}</span>`;
  });

  let index = 0;
  let busy = false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const applyActive = (i) => {
    slides.forEach((slide, n) => {
      slide.classList.toggle("is-active", n === i);
    });
    photos.forEach((photo, n) => {
      photo.classList.toggle("is-active", n === i);
      gsap.set(photo, { opacity: n === i ? 1 : 0 });
    });
    index = i;
  };

  const showSlide = (i) => {
    if (busy || i === index || !slides[i]) return;

    if (reduce) {
      applyActive(i);
      return;
    }

    busy = true;
    const photoOut = photos[index];
    const photoIn = photos[i];

    slides.forEach((slide, n) => {
      slide.classList.toggle("is-active", n === i);
    });

    if (photoIn) gsap.set(photoIn, { opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        if (photoOut) photoOut.classList.remove("is-active");
        if (photoIn) photoIn.classList.add("is-active");
        index = i;
        busy = false;
      },
    });

    if (photoOut) {
      tl.to(photoOut, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 0);
    }
    if (photoIn) {
      tl.to(photoIn, { opacity: 1, duration: 0.55, ease: "power2.inOut" }, 0.05);
    }
  };

  applyActive(0);

  prev?.addEventListener("click", () => {
    showSlide((index - 1 + total) % total);
  });

  next?.addEventListener("click", () => {
    showSlide((index + 1) % total);
  });
}
