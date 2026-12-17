import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initSuppliers() {
  const root = document.querySelector("[data-suppliers-intro]");
  if (!root) return;

  const media = root.querySelector(".suppliers-intro__sticky");
  if (!media) return;

  const dock = () => {
    // Park media at the bottom of intro so partners aren't covered
    const top = Math.max(root.offsetHeight - window.innerHeight, 0);
    root.classList.remove("is-fixed-media");
    root.classList.add("is-docked-media");
    media.style.top = `${top}px`;
  };

  const undock = () => {
    root.classList.add("is-fixed-media");
    root.classList.remove("is-docked-media");
    media.style.top = "";
  };

  // Keep photo fixed for the whole intro: release only when
  // the section bottom reaches the top of the viewport
  // (all benefit texts have scrolled past the standing photo).
  ScrollTrigger.create({
    trigger: root,
    start: "top top",
    end: "bottom top",
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (self.progress >= 1) dock();
      else undock();
    },
    onLeave: dock,
    onEnter: undock,
    onEnterBack: undock,
    onLeaveBack: undock,
  });

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  requestAnimationFrame(refresh);
}
