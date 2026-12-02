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
    { src: "../assets/img/works/9-interview/spread-1.webp", x: 64, y: 40, w: 20, r: -2, p1: true },
    { src: "../assets/img/works/1-reblend/book-cover.png", x: 18, y: 26, w: 14, r: -3, p1: true },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup.png", x: 86, y: 78, w: 14, r: -3, p1: true },
    { src: "../assets/img/works/10-quieta-distanza/cover-artwork.jpg", x: 84, y: 26, w: 11, r: 2, p1: true },
    { src: "../assets/img/works/13-life-leaf/spread-red-leaf.png", x: 26, y: 72, w: 11, r: -2 },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup-back.png", x: 10, y: 50, w: 11, r: -2 },
    { src: "../assets/img/works/4-nca/mockup-led.jpg", x: 60, y: 84, w: 9, r: 2 },
    { src: "../assets/img/works/12-dualita/adults-spread.png", x: 44, y: 30, w: 8, r: 1 },
    { src: "../assets/img/works/4-nca/shot-7.jpg", x: 30, y: 14, w: 8, r: -2 },
    { src: "../assets/img/works/13-life-leaf/leaf-cover.png", x: 90, y: 12, w: 6, r: 3 },
    { src: "../assets/img/home-trail/trail-7.png", x: 52, y: 8, w: 5, r: -2 },
    { src: "../assets/img/works/1-reblend/bottle-4.png", x: 94, y: 50, w: 5, r: 3 },
    { src: "../assets/img/works/1-reblend/bottle-1.png", x: 6, y: 82, w: 5, r: -3 },
    { src: "../assets/img/works/2-logopedista/card-front.png", x: 22, y: 88, w: 8, r: -2, glow: true },
  ];

  const PIECES_MOBILE = [
    { src: "../assets/img/works/9-interview/spread-1.webp", x: 50, y: 44, w: 46, r: -2, p1: true },
    { src: "../assets/img/works/1-reblend/book-cover.png", x: 24, y: 16, w: 30, r: -3, p1: true },
    { src: "../assets/img/works/10-quieta-distanza/vinyl-mockup.png", x: 22, y: 76, w: 36, r: -3, p1: true },
    { src: "../assets/img/works/10-quieta-distanza/cover-artwork.jpg", x: 76, y: 36, w: 26, r: 2, p1: true },
    { src: "../assets/img/works/13-life-leaf/spread-red-leaf.png", x: 76, y: 64, w: 22, r: -2 },
    { src: "../assets/img/works/4-nca/shot-7.jpg", x: 18, y: 44, w: 16, r: -2 },
    { src: "../assets/img/works/12-dualita/adults-spread.png", x: 80, y: 94, w: 16, r: 1 },
    { src: "../assets/img/works/13-life-leaf/leaf-cover.png", x: 86, y: 14, w: 12, r: 3 },
    { src: "../assets/img/works/1-reblend/bottle-4.png", x: 88, y: 54, w: 9, r: 3 },
    { src: "../assets/img/works/1-reblend/bottle-1.png", x: 12, y: 94, w: 9, r: -3 },
  ];

  const pieces = window.matchMedia("(max-width: 767px)").matches ? PIECES_MOBILE : PIECES_DESKTOP;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FIRST_VISIT_KEY = "irene-home-archive-seen";
  let firstVisit = false;
  try {
    firstVisit = !localStorage.getItem(FIRST_VISIT_KEY);
    if (firstVisit) localStorage.setItem(FIRST_VISIT_KEY, "1");
  } catch (e) {
    firstVisit = false; // no storage (private mode): they are simply there
  }
  const animate = firstVisit && !reducedMotion;

  // Three moments: 1) the most characteristic pieces come in, 2) the rest of the collage completes,
  // 3) the name emerges and the composition settles. The name is the focus, never competing with the pictures.
  const FIRST_AT = 0; // ms: the first four start at once, one after the other
  const FIRST_EVERY = 160;
  const FIRST_TIME = 800;
  const REST_AT = 700; // ms: the rest of the collage starts after the first moment
  const REST_EVERY = 45;
  const REST_TIME = 700;
  const NAME_GAP = 120; // ms after the last piece, then the name appears

  const revealName = () => html.classList.remove("archive-wait");

  if (!animate) {
    revealName();
  }

  // The sides the pieces come in from, in turn (they do not all come from the same place)
  let firstCount = 0;
  let restCount = 0;
  let end = 0;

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

    // which moment it belongs to, and when it starts
    let delay;
    let time;
    if (p.p1) {
      delay = FIRST_AT + firstCount * FIRST_EVERY;
      time = FIRST_TIME;
      firstCount += 1;
    } else {
      delay = REST_AT + restCount * REST_EVERY;
      time = REST_TIME;
      restCount += 1;
    }
    end = Math.max(end, delay + time);

    // it starts gathered toward the centre (a quarter of the way to the centre, smaller) and opens out to its place
    const toCentreX = ((50 - p.x) / 100) * window.innerWidth * 0.25;
    const toCentreY = ((50 - p.y) / 100) * window.innerHeight * 0.25;
    el.animate(
      [
        { transform: `translate(-50%, -50%) translate(${toCentreX.toFixed(1)}px, ${toCentreY.toFixed(1)}px) rotate(${p.r}deg) scale(0.85)`, opacity: 0 },
        { transform: rest, opacity: 1 },
      ],
      { duration: time, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
    );
  });

  // the name comes last, when the collage has settled
  if (animate) setTimeout(revealName, end + NAME_GAP);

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
