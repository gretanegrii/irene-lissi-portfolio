// Home, collage: cut-out pictures from the works lie around the name, like a digital scrapbook.
// They never sit on the name: the layout keeps a clear space in the middle.
// Every picture can be grabbed and moved. Now and then one of them drifts a little on its own,
// to show that it can be moved.
//
// To change the collage: edit the lists below. x and y = centre in % of the screen, w = width
// (in vw on a computer, in % of the screen on a phone), r = rotation in degrees.
// The pictures are the ones already on the site (from the works), nothing new.

(() => {
  const layer = document.querySelector(".home__collage");
  if (!layer) return;

  const W = "../assets/img/works/";

  // The computer: the strongest pictures of the works, around the name. A few big ones leave the
  // screen at the edges, some pieces lie on top of each other in small groups, the turns change a lot.
  // The order is the order of the layers: the later ones lie on top.
  const DESKTOP = [
    { src: W + "1-reblend/book-3d.png", x: 9, y: 26, w: 27, r: -7 },
    { src: W + "4-nca/shot-2.jpg", x: 21, y: 40, w: 10, r: 4 },
    { src: W + "12-dualita/title-scan.png", x: 29, y: 10, w: 11, r: -4 },
    { src: W + "9-interview/magazine-cover.png", x: 42, y: 14, w: 8, r: 5 },
    { src: W + "12-dualita/twins-spread.png", x: 70, y: 22, w: 14, r: 3 },
    { src: W + "13-life-leaf/leaf-cover.png", x: 81, y: 28, w: 8, r: -8 },
    { src: W + "10-quieta-distanza/vinyl-mockup.png", x: 95, y: 56, w: 24, r: 6 },
    { src: W + "13-life-leaf/life-cover.png", x: 16, y: 78, w: 11, r: 7 },
    { src: W + "1-reblend/bottle-2.png", x: 9, y: 68, w: 5, r: -14 },
    { src: W + "3-studio/cat-logo.png", x: 27, y: 90, w: 3.5, r: -8 },
    { src: W + "2-logopedista/card-front.png", x: 41, y: 84, w: 12, r: -5 },
    { src: W + "6-cmdz/key-cutout.png", x: 48, y: 87, w: 8, r: 10 },
    { src: W + "1-reblend/manual-pink.png", x: 84, y: 90, w: 20, r: -4 },
    { src: W + "7-vibe/cover-cutout.png", x: 72, y: 82, w: 15, r: 8 },
  ];

  // The phone: fewer pictures, above and below the name (the name is in the middle)
  const PHONE = [
    { src: W + "1-reblend/book-cover.png", x: 32, y: 18, w: 38, r: -3 },
    { src: W + "10-quieta-distanza/cover-artwork.jpg", x: 72, y: 18, w: 20, r: 2 },
    { src: W + "13-life-leaf/leaf-cover.png", x: 50, y: 30, w: 12, r: 3 },
    { src: W + "10-quieta-distanza/vinyl-mockup.png", x: 22, y: 78, w: 34, r: -3 },
    { src: W + "2-logopedista/card-front.png", x: 78, y: 70, w: 24, r: -2 },
    { src: W + "1-reblend/bottle-4.png", x: 52, y: 82, w: 9, r: 3 },
  ];

  const phone = window.matchMedia("(max-width: 767px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pieces = [];

  // Draw the pictures of the current layout (computer or phone)
  function draw() {
    const mobile = phone.matches;
    const list = mobile ? PHONE : DESKTOP;
    layer.replaceChildren();
    pieces = list.map((p) => {
      const img = document.createElement("img");
      img.className = "collage__piece";
      img.alt = "";
      img.draggable = false;
      img.src = p.src;
      img.style.left = `${p.x}%`;
      img.style.top = `${p.y}%`;
      img.style.width = mobile ? `${p.w}%` : `${p.w}vw`;
      img.style.transform = `translate(-50%, -50%) rotate(${p.r}deg)`;
      makeDraggable(img);
      layer.append(img);
      return img;
    });
  }

  // --- Dragging: with the mouse or the finger. A picture stays where you leave it (in % of the screen) ---
  function makeDraggable(el) {
    let grab = null; // the distance between the pointer and the centre of the picture

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.getAnimations().forEach((a) => a.cancel()); // a drift in progress stops
      const r = el.getBoundingClientRect();
      grab = { id: e.pointerId, dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      layer.classList.add("is-dragging"); // the layer goes over the name while a picture is held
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
      layer.classList.remove("is-dragging");
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  }

  // --- A hint: every few seconds one or two pictures drift a little on their own and come back ---
  function drift(el) {
    const base = el.style.transform; // the place and the turn of the picture
    el.animate(
      [
        { transform: base },
        { transform: `${base} translate(${10 + Math.random() * 8}px, ${-8 - Math.random() * 8}px) rotate(${Math.random() > 0.5 ? 4 : -4}deg)` },
        { transform: base },
      ],
      { duration: 1600, easing: "ease-in-out" },
    );
  }

  if (!reducedMotion.matches) {
    setInterval(() => {
      if (layer.classList.contains("is-dragging")) return; // not while someone holds one
      const free = pieces.filter((el) => !el.classList.contains("is-dragging"));
      if (!free.length) return;
      drift(free[Math.floor(Math.random() * free.length)]);
      if (Math.random() > 0.5) drift(free[Math.floor(Math.random() * free.length)]);
    }, 3800);
  }

  draw();
  phone.addEventListener("change", draw);
})();
