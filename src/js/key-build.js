// CMD Z case study: the 3D key built like in a 3D program, drawn in the page (SVG, no background), like a time lapse.
// First the lines of the shapes with their corner points, then the surfaces in flat gray, then the black material (wiped from left
// to right), then the white letters (outline first, then the fill) and the shadow. It plays when it comes into view, round and round.
// Without JavaScript, or with "reduce motion", it just shows the finished key.

(() => {
  const svg = document.querySelector("[data-key-build]");
  if (!svg) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const prog = (t, start, dur) => clamp01((t - start) / dur);
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const outBack = (p) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);

  // The lines that draw themselves: a dash as long as the line, moved along it
  const drawn = (el) => {
    const length = el.getTotalLength();
    el.style.strokeDasharray = length + " " + length;
    el.dataset.len = length;
    return el;
  };
  const draw = (el, p) => {
    el.style.strokeDashoffset = Number(el.dataset.len) * (1 - p);
  };
  const q = (sel) => [...svg.querySelectorAll(sel)];

  const edges = q(".kb-edge").map(drawn); // the top face, the whole shape, then the edges that join them
  const dots = q(".kb-dot");
  const letterLines = q(".kb-letter-line").map(drawn);
  const clay = svg.querySelector(".kb-clay");
  const claySide = svg.querySelector(".kb-clay-side");
  const clayTop = svg.querySelector(".kb-clay-top");
  const wire = svg.querySelector(".kb-wire");
  const body = svg.querySelector(".kb-body");
  const letters = svg.querySelector(".kb-letters");
  const shadow = svg.querySelector(".kb-shadow");
  const letterGroup = svg.querySelector(".kb-letters-lines");

  const CYCLE = 10.4;
  const END = 9.1;

  function render(time) {
    const t = time % CYCLE;
    // 1. the lines
    edges.forEach((e, i) => draw(e, inOut(prog(t, i === 0 ? 0.2 : i === 1 ? 0.8 : 1.4 + (i - 2) * 0.1, i < 2 ? 0.9 : 0.6))));
    dots.forEach((d, i) => {
      const p = outBack(prog(t, 0.4 + i * 0.1, 0.5));
      d.style.opacity = clamp01(p);
      d.style.transformBox = "fill-box";
      d.style.transformOrigin = "center";
      d.style.transform = "scale(" + Math.max(0.001, p) + ")";
    });
    // 2. the gray surfaces
    claySide.style.opacity = inOut(prog(t, 2.2, 0.6));
    clayTop.style.opacity = inOut(prog(t, 2.6, 0.6));
    // 3. the black material, wiped from left to right
    body.style.opacity = 1;
    body.style.clipPath = "inset(0 " + (1 - inOut(prog(t, 3.4, 1.4))) * 100 + "% 0 0)";
    // the lines and the gray go away
    const away = 1 - inOut(prog(t, 4.2, 0.9));
    wire.style.opacity = away;
    clay.style.opacity = away;
    // 4. the letters: outline, then fill
    letterLines.forEach((l, i) => {
      draw(l, inOut(prog(t, 4.9 + i * 0.3, 0.9)));
      l.style.opacity = 1 - inOut(prog(t, 6.0 + i * 0.15, 0.5));
    });
    letters.style.opacity = inOut(prog(t, 5.7, 0.9));
    // 5. the shadow
    shadow.style.opacity = inOut(prog(t, 6.4, 1.0));
    svg.style.opacity = 1 - inOut(prog(t, END, 0.7));
  }

  // --- Run: only while the key is on the screen ---------------------------------------------------------
  let raf = 0;
  let elapsed = 0;
  let last = 0;
  function frame(now) {
    elapsed += (now - last) / 1000;
    last = now;
    render(elapsed);
    raf = requestAnimationFrame(frame);
  }
  svg.classList.add("is-animated");
  svg.renderAt = (t) => render(t); // (to look at one moment of the animation)
  render(0);
  new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!raf) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
          }
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      });
    },
    { threshold: 0.35 }
  ).observe(svg);
})();
