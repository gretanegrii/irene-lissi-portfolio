// VIBE case study: the construction of the logo, drawn in the page (SVG), like a time lapse.
// On the purple panel some sound waves are drawn; the V (that is a sound wave) is drawn as an outline and fills in white; then the
// letters I, B, E. It plays when the logo comes into view and goes round and round.
// Without JavaScript, or with "reduce motion", it just shows the finished logo.

(() => {
  const svg = document.querySelector("[data-vibe-logo]");
  if (!svg) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const NS = "http://www.w3.org/2000/svg";
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const prog = (t, start, dur) => clamp01((t - start) / dur);
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  const drawn = (el) => {
    const length = el.getTotalLength();
    el.style.strokeDasharray = length + " " + length;
    el.dataset.len = length;
    return el;
  };
  const draw = (el, p) => {
    el.style.strokeDashoffset = Number(el.dataset.len) * (1 - p);
  };

  const waves = [...svg.querySelectorAll(".vv-wave")].map(drawn);
  const wavesGroup = svg.querySelector(".vv-waves");
  // For each letter: an outline that draws itself, under the white one
  const layers = [...svg.querySelectorAll(".vv-letter")].map((path) => {
    const outline = document.createElementNS(NS, "path");
    outline.setAttribute("d", path.getAttribute("d"));
    outline.setAttribute("fill-rule", "evenodd");
    outline.setAttribute("class", "vv-outline");
    path.parentNode.insertBefore(outline, path);
    return { path, outline: drawn(outline) };
  });

  const CYCLE = 9.8;
  const END = 8.4;

  function render(time) {
    const t = time % CYCLE;
    // the sound waves
    waves.forEach((w, i) => {
      draw(w, inOut(prog(t, 0.1 + i * 0.25, 1.4)));
      w.style.opacity = 0.7 * (1 - inOut(prog(t, 2.0 + i * 0.1, 0.8)));
    });
    // the V (the first letter), then I, B and E
    layers.forEach(({ path, outline }, k) => {
      const start = k === 0 ? 1.2 : 3.0 + (k - 1) * 0.35;
      const dur = k === 0 ? 1.6 : 1.0;
      draw(outline, inOut(prog(t, start, dur)));
      outline.style.opacity = 1 - inOut(prog(t, start + dur * 0.9, 0.5));
      path.style.opacity = inOut(prog(t, start + dur * 0.7, 0.7));
    });
    svg.style.opacity = 1 - inOut(prog(t, END, 0.7));
  }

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
