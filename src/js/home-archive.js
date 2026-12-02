// Home, archive: pictures of her work lie on the page, under the name and the sentence, and can be dragged anywhere.
// The first time you open the site, they come in one at a time from the edges of the screen. After that they are already there.
//
// To change the pictures: edit the lists below (src = the path of a file, x and y = center in % of the screen,
// w = width in vw, r = rotation in degrees). The first visit is remembered on this device (localStorage).

(() => {
  const html = document.documentElement;
  const layer = document.querySelector(".home__archive");
  if (!layer) return;

  // src is the path from src/index.html. Reblend: the cover of the book. The others are placeholders (the cutouts of the trail).
  const PIECES_DESKTOP = [
    { src: "../assets/img/works/1-reblend/book-cover.png", x: 16, y: 20, w: 12, r: -6 },
    { src: "../assets/img/works/13-life-leaf/leaf-cover.png", x: 84, y: 16, w: 7, r: 6 },
    { src: "../assets/img/home-trail/trail-7.png", x: 50, y: 10, w: 6, r: 2 },
    { src: "../assets/img/works/4-nca/shot-7.jpg", x: 34, y: 18, w: 12, r: -2 },
    { src: "../assets/img/works/10-quieta-distanza/cover-artwork.jpg", x: 76, y: 30, w: 13, r: 2 },
    { src: "../assets/img/works/1-reblend/bottle-4.png", x: 90, y: 52, w: 6, r: 4 },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup-back.png", x: 10, y: 48, w: 13, r: -3 },
    { src: "../assets/img/works/13-life-leaf/spread-red-leaf.png", x: 26, y: 70, w: 15, r: -4 },
    { src: "../assets/img/works/9-interview/spread-1.webp", x: 58, y: 76, w: 18, r: -3 },
    { src: "../assets/img/works/4-nca/mockup-led.jpg", x: 74, y: 64, w: 14, r: 2 },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup.png", x: 88, y: 84, w: 14, r: -4 },
    { src: "../assets/img/works/12-dualita/adults-spread.png", x: 40, y: 90, w: 12, r: 2 },
    { src: "../assets/img/works/1-reblend/bottle-1.png", x: 8, y: 80, w: 6, r: -4 },
    { src: "../assets/img/works/2-logopedista/card-front.png", x: 20, y: 88, w: 10, r: -4, glow: true },
  ];

  const PIECES_MOBILE = [
    { src: "../assets/img/works/1-reblend/book-cover.png", x: 26, y: 16, w: 36, r: -6 },
    { src: "../assets/img/works/10-quieta-distanza/cover-artwork.jpg", x: 66, y: 34, w: 44, r: 2 },
    { src: "../assets/img/works/9-interview/spread-1.webp", x: 30, y: 52, w: 40, r: -3 },
    { src: "../assets/img/works/4-nca/shot-7.jpg", x: 14, y: 36, w: 22, r: -2 },
    { src: "../assets/img/works/13-life-leaf/leaf-cover.png", x: 88, y: 14, w: 18, r: 6 },
    { src: "../assets/img/works/1-reblend/bottle-4.png", x: 90, y: 46, w: 14, r: 5 },
    { src: "../assets/img/works/1-reblend/bottle-1.png", x: 14, y: 76, w: 16, r: -4 },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup-back.png", x: 30, y: 74, w: 34, r: -3 },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup.png", x: 50, y: 92, w: 40, r: -4 },
    { src: "../assets/img/works/4-nca/mockup-led.jpg", x: 80, y: 28, w: 20, r: 2 },
    { src: "../assets/img/works/12-dualita/adults-spread.png", x: 70, y: 64, w: 26, r: 2 },
    { src: "../assets/img/works/13-life-leaf/spread-red-leaf.png", x: 22, y: 96, w: 28, r: -4 },
  ];

  const pieces = window.matchMedia("(max-width: 767px)").matches ? PIECES_MOBILE : PIECES_DESKTOP;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FIRST_VISIT_KEY = "irene-home-archive-seen";
  const SIDE = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
  const ENTRY_EVERY = 520; // ms between two pieces on the first visit
  const ENTRY_TIME = 1000; // ms one piece takes to come in

  let firstVisit = false;
  try {
    firstVisit = !localStorage.getItem(FIRST_VISIT_KEY);
    if (firstVisit) localStorage.setItem(FIRST_VISIT_KEY, "1");
  } catch (e) {
    firstVisit = false; // no storage (private mode): they are simply there
  }
  const animate = firstVisit && !reducedMotion;

  // The sides the pieces come in from, in turn (they do not all come from the same place)
  const sides = ["l", "t", "r", "b"];

  pieces.forEach((p, i) => {
    const el = document.createElement("img");
    el.src = p.src;
    el.alt = "";
    el.draggable = false;
    el.className = p.round ? "archive__piece is-round" : "archive__piece";
    if (p.glow) el.style.filter = "brightness(1.25)"; // brighter
    el.style.left = `${p.x}%`;
    el.style.top = `${p.y}%`;
    el.style.width = `${p.w}vw`;
    const rest = `translate(-50%, -50%) rotate(${p.r}deg)`;
    el.style.transform = rest;
    layer.append(el);
    makeDraggable(el);

    if (!animate) return;

    // The first visit: it comes in from the edge, one after the other
    const [dx, dy] = SIDE[sides[i % sides.length]];
    const d = Math.max(window.innerWidth, window.innerHeight) * 0.8;
    el.animate(
      [
        { transform: `translate(-50%, -50%) translate(${dx * d}px, ${dy * d}px) rotate(${p.r + 20}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: rest, opacity: 1 },
      ],
      { duration: ENTRY_TIME, delay: i * ENTRY_EVERY, easing: "cubic-bezier(0.16, 0.84, 0.24, 1)", fill: "backwards" },
    );
  });

  // --- Dragging: with the mouse or the finger. It stays where you leave it (in % of the screen) ---
  function makeDraggable(el) {
    let grab = null; // the distance between the pointer and the center of the picture

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.getAnimations().forEach((a) => a.finish()); // still coming in: it stops where it is going
      const r = el.getBoundingClientRect();
      grab = { id: e.pointerId, dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    });

    el.addEventListener("pointermove", (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      el.style.left = `${((e.clientX - grab.dx) / window.innerWidth) * 100}%`;
      el.style.top = `${((e.clientY - grab.dy) / window.innerHeight) * 100}%`;
    });

    const release = (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      grab = null;
      el.classList.remove("is-dragging");
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  }
})();
