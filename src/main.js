import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

let smoother = null;
if (!prefersReducedMotion) {
  smoother = ScrollSmoother.create({
    wrapper: "#smooth-wrapper",
    content: "#smooth-content",
    smooth: 1.1,
    effects: false,
    normalizeScroll: true,
  });
}

function runPreloader() {
  return new Promise((resolve) => {
    const preloader = document.getElementById("preloader");
    if (prefersReducedMotion) {
      preloader.remove();
      resolve();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        preloader.remove();
        resolve();
      },
    });

    tl.from(".preloader__label span", {
      opacity: 0,
      y: 20,
      duration: 0.7,
      ease: "power3.out",
    })
      .to(".preloader__label span", {
        opacity: 0,
        y: -20,
        duration: 0.5,
        ease: "power2.in",
        delay: 0.3,
      })
      .to(
        preloader,
        {
          yPercent: -100,
          duration: 0.9,
          ease: "power4.inOut",
        },
        "-=0.15"
      );
  });
}

function heroIntro() {
  const tl = gsap.timeline({ delay: 0.1 });

  if (prefersReducedMotion) {
    gsap.set(
      [".hero__title .split-line", ".hero__eyebrow", ".hero__role", ".hero__stack", ".hero__scroll", ".nav"],
      { opacity: 1, y: 0 }
    );
    return;
  }

  const split = new SplitText(".hero__title .split-line", {
    type: "lines,chars",
    linesClass: "line",
  });

  tl.from(split.chars, {
    yPercent: 110,
    opacity: 0,
    duration: 0.9,
    ease: "power4.out",
    stagger: 0.018,
  })
    .from(
      ".nav",
      { opacity: 0, y: -16, duration: 0.6, ease: "power2.out" },
      "-=0.6"
    )
    .to(".hero__eyebrow", { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.5")
    .to(".hero__role", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.4")
    .to(".hero__stack", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.55")
    .to(".hero__scroll", { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.3");
}

function scrollReveals() {
  const items = gsap.utils.toArray("[data-reveal]").filter((el) => {
    return !el.closest(".hero") && !el.closest(".nav");
  });

  items.forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        once: true,
      },
    });
  });

  if (prefersReducedMotion) {
    gsap.set(items, { opacity: 1, y: 0 });
  }
}

function timelineDraw() {
  const line = document.querySelector(".timeline__line");
  if (!line) return;

  gsap.set(line, { scaleY: 0 });
  gsap.to(line, {
    scaleY: 1,
    ease: "none",
    scrollTrigger: {
      trigger: ".timeline",
      start: "top 75%",
      end: "bottom 80%",
      scrub: 0.6,
    },
  });
}

function projectHovers() {
  document.querySelectorAll(".project__visual").forEach((visual) => {
    visual.addEventListener("mouseenter", () => {
      gsap.to(visual, { scale: 1.02, duration: 0.6, ease: "power3.out" });
    });
    visual.addEventListener("mouseleave", () => {
      gsap.to(visual, { scale: 1, duration: 0.6, ease: "power3.out" });
    });
  });
}

async function scenePreview() {
  const canvas = document.querySelector("[data-scene-canvas]");
  if (!canvas) return;

  const { initScene } = await import("./scene3d.js");
  initScene(canvas, { reducedMotion: prefersReducedMotion });
}

function dashboardMockup() {
  const dash = document.querySelector("[data-dash]");
  if (!dash) return;

  const chart = dash.querySelector("[data-dash-chart]");
  const spark = dash.querySelector(".dash__spark polyline");
  const bars = chart ? chart.querySelectorAll("span") : [];

  if (prefersReducedMotion) {
    gsap.set(bars, { scaleY: 1 });
    if (spark) gsap.set(spark, { strokeDashoffset: 0 });
    return;
  }

  gsap.timeline({
    scrollTrigger: { trigger: dash, start: "top 85%", once: true },
  })
    .to(bars, { scaleY: 1, duration: 0.7, ease: "power3.out", stagger: 0.06 })
    .to(spark, { strokeDashoffset: 0, duration: 1, ease: "power2.out" }, "-=0.3");

  const cursor = dash.querySelector("[data-dash-cursor]");
  const tooltip = dash.querySelector("[data-dash-tooltip]");
  const stats = dash.querySelectorAll("[data-dash-stats] .dash__stat");
  const rows = dash.querySelectorAll("[data-dash-rows] .dash__row");
  const sequence = [
    { el: stats[1], note: "+134 this week" },
    { el: bars[3], note: "Thu · 82 sessions" },
    { el: rows[0], note: "Active now" },
    { el: stats[2], note: "+0.2% vs last mo." },
    { el: rows[2], note: "Active now" },
  ].filter((step) => step.el);
  if (!cursor || !sequence.length) return;

  function centerOf(el) {
    const dashBox = dash.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return {
      x: box.left - dashBox.left + box.width * 0.32,
      y: box.top - dashBox.top + box.height * 0.4,
    };
  }

  function hoverIn(step) {
    const { el, note } = step;
    el.classList.add("dash__target-hit");

    if (!tooltip) return;
    const pos = centerOf(el);
    tooltip.textContent = note;
    gsap.killTweensOf(tooltip);
    gsap.fromTo(
      tooltip,
      { opacity: 0, x: pos.x, y: pos.y - 6, xPercent: -50, yPercent: -100 },
      {
        opacity: 1,
        x: pos.x,
        y: pos.y - 14,
        xPercent: -50,
        yPercent: -100,
        duration: 0.3,
        ease: "power2.out",
      }
    );
  }

  function hoverOut(el) {
    el.classList.remove("dash__target-hit");
    if (tooltip) gsap.to(tooltip, { opacity: 0, duration: 0.25, ease: "power2.in" });
  }

  const demo = gsap.timeline({ repeat: -1, paused: true, delay: 0.6 });

  sequence.forEach((step, i) => {
    demo
      .to(cursor, {
        opacity: 1,
        x: () => centerOf(step.el).x,
        y: () => centerOf(step.el).y,
        duration: i === 0 ? 0.9 : 0.65,
        ease: "power2.inOut",
      })
      .call(() => hoverIn(step))
      .to({}, { duration: 0.9 })
      .call(() => hoverOut(step.el));
  });

  ScrollTrigger.create({
    trigger: dash,
    start: "top 85%",
    end: "bottom top",
    onEnter: () => demo.play(),
    onEnterBack: () => demo.play(),
    onLeave: () => demo.pause(),
    onLeaveBack: () => demo.pause(),
  });
}

function phoneMockup() {
  const phone = document.querySelector("[data-float]");
  const ring = document.querySelector(".ring-fg");
  if (!phone || !ring) return;

  if (prefersReducedMotion) {
    gsap.set(ring, { strokeDashoffset: 92 });
    return;
  }

  gsap.to(ring, {
    strokeDashoffset: 92,
    duration: 1.4,
    ease: "power3.out",
    scrollTrigger: {
      trigger: phone,
      start: "top 80%",
      once: true,
    },
  });

  gsap.to(phone, {
    y: -8,
    duration: 2.6,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });
}

function magneticButtons() {
  if (prefersReducedMotion) return;

  document.querySelectorAll(".btn-magnetic").forEach((btn) => {
    const strength = 0.35;

    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      gsap.to(btn, {
        x: x * strength,
        y: y * strength,
        duration: 0.4,
        ease: "power3.out",
      });
    });

    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    });
  });
}

function marquee() {
  const track = document.querySelector(".marquee__track");
  if (!track) return;

  gsap.to(track, {
    xPercent: -50,
    duration: 26,
    ease: "none",
    repeat: -1,
  });
}

function mobileMenu() {
  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  if (!burger || !menu) return;

  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("is-open");
      burger.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });
}

function anchorScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (smoother) {
        smoother.scrollTo(target, true, "top 80px");
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

(async function init() {
  document.body.classList.add("is-loading");

  scrollReveals();
  timelineDraw();
  projectHovers();
  scenePreview();
  dashboardMockup();
  phoneMockup();
  magneticButtons();
  marquee();
  mobileMenu();
  anchorScroll();

  await runPreloader();
  document.body.classList.remove("is-loading");
  heroIntro();

  ScrollTrigger.refresh();
})();
