// Home: a sphere of square pictures of the works that turns slowly around the name
// (like the Tidal Rewind page Irene likes). The pictures always face the screen:
// the ones in front are bigger, the ones at the back smaller, so the sphere has depth.
// The interaction is the one of Tidal: the sphere turns towards the mouse (mouse on the right = it turns to the right),
// it can be dragged (mouse or finger) and when you let go it slows down; the pictures are not links.
// The pictures are the square thumbnails chosen by Irene (assets/img/home-sphere/), one per work, each one once.

// (All in a block: home.js has names of its own, like reducedMotion, at the top level)
{
  const DIR = "../assets/img/home-sphere/";

  // [file, work] (the work is only a reminder: the pictures are not links, like on Tidal)
  const THUMBS = [
    ["01-reblend.jpg", "Reblend"],
    ["02-logopedista.jpg", "Logopedista"],
    ["03-studio.jpg", "Studio linguistico al 7"],
    ["04-nca.jpg", "NCA"],
    ["05-staedtler.jpg", "Staedtler"],
    ["06-cmdz.jpg", "CMD Z"],
    ["07-vibe.jpg", "Vibe"],
    ["08-anti-violence.jpg", "Anti-Violence Campaign"],
    ["09-interview.jpg", "Interview"],
    ["10-quieta-distanza.jpg", "Quieta Distanza"],
    ["11-karibujua.jpg", "Karibujua"],
    ["12-dualita.jpg", "Dualità"],
    ["13-life-leaf.jpg", "Life/Leaf"],
  ];

  const AUTO_SPEED = 0.0006; // radians per frame when the mouse is not on the page (phone, tablet): a full turn in about 3 minutes
  const STEER_SPEED = 0.002; // radians per frame with the mouse at the edge of the page (in the middle: still)
  const EASE = 0.04; // how quickly the speed follows the mouse (0-1: smaller = softer)
  const FRICTION = 0.95; // how quickly a throw slows down (closer to 1 = longer)
  const DRAG_SPEED = 0.005; // radians per pixel of drag

  // The entrance (like Tidal): the sphere starts turning fast and slows down to its own turn,
  // while the pictures appear one by one, in a random order
  const START_SPEED = 0.04; // radians per frame at the start
  const APPEAR_IN = 1800; // ms: all the pictures have started to appear within this time
  const APPEAR_FOR = 600; // ms: how long one picture takes to appear (it fades in and grows from 60%)
  const START_FRICTION = 0.985; // the slowing down of the entrance is longer than the one of a throw (about 3 seconds)

  const box = document.querySelector(".home__sphere");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (box) {
    // The points on the sphere: a "Fibonacci" spiral, so they are spread evenly, with no holes and no clumps
    const golden = Math.PI * (3 - Math.sqrt(5));
    const tiles = THUMBS.map(([file], i) => {
      const y = 1 - (i / (THUMBS.length - 1)) * 2; // from 1 (top) to -1 (bottom)
      const r = Math.sqrt(1 - y * y);
      const a = golden * i;
      const point = { x: Math.cos(a) * r, y, z: Math.sin(a) * r };

      const img = document.createElement("img");
      img.className = "home__tile";
      img.src = DIR + file;
      img.width = 600;
      img.height = 600;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      box.append(img);

      // when it starts to appear (with "reduce motion" it is there from the start)
      return { el: img, ...point, delay: reducedMotion ? -APPEAR_FOR : Math.random() * APPEAR_IN };
    });

    // The turn of the sphere: around the vertical axis (rotY) and around the horizontal one (rotX)
    let rotY = 0;
    let rotX = -0.25;
    let velY = reducedMotion ? 0 : START_SPEED;
    let velX = 0;
    let friction = START_FRICTION;
    let size = { radius: 0, tile: 0, cx: 0, cy: 0 };

    function measure() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const radius = Math.min(w, h) * 0.36; // for the size of the pictures and the depth
      // The sphere is stretched to the shape of the screen, so the pictures fill its width (and its height on a phone)
      const radiusX = w * 0.4;
      const radiusY = h * 0.34;
      size = { radius, radiusX, radiusY, w, h, tile: Math.max(radius * 0.5, 90), cx: w / 2, cy: h / 2 };
    }

    const start = performance.now();

    function draw(now) {
      const { radius, radiusX, radiusY, tile, cx, cy } = size;
      const focal = radius * 2; // distance of the eye: smaller = stronger perspective (as strong as Tidal's)
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      for (const t of tiles) {
        // turn the point around Y, then around X
        const x1 = t.x * cosY + t.z * sinY;
        const z1 = -t.x * sinY + t.z * cosY;
        const y2 = t.y * cosX - z1 * sinX;
        const z2 = t.y * sinX + z1 * cosX;

        // perspective: z2 = 1 is the point nearest to us; the pictures at the back are smaller and a little faded
        const scale = focal / (focal - z2 * radius);
        const px = cx + x1 * radiusX * scale - tile / 2;
        const py = cy + y2 * radiusY * scale - tile / 2;

        // the entrance: from 0 (not there yet) to 1 (there), with a soft end
        const p = Math.min(Math.max((now - start - t.delay) / APPEAR_FOR, 0), 1);
        const appear = 1 - (1 - p) ** 3;

        t.el.style.width = `${tile}px`;
        t.el.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${scale * 0.63 * (0.6 + 0.4 * appear)})`;
        t.el.style.opacity = (0.85 + 0.15 * ((z2 + 1) / 2)) * appear;
        t.el.style.zIndex = Math.round((z2 + 1) * 100);
      }
    }

    // --- The mouse steers the sphere -----------------------------------------------
    // Where the mouse is, from -1 to 1 (0, 0 = the middle of the page); null = no mouse on the page
    let mouse = null;
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mouse = { x: (e.clientX / size.w) * 2 - 1, y: (e.clientY / size.h) * 2 - 1 };
    });
    document.documentElement.addEventListener("mouseleave", () => {
      mouse = null;
    });

    // --- Drag -------------------------------------------------------------------
    let dragging = false;
    let last = { x: 0, y: 0 };

    box.addEventListener("pointerdown", (e) => {
      dragging = true;
      friction = FRICTION; // after the first touch, the entrance is over
      last = { x: e.clientX, y: e.clientY };
      box.setPointerCapture(e.pointerId);
      box.classList.add("is-dragging");
    });

    box.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      velY = dx * DRAG_SPEED;
      velX = -dy * DRAG_SPEED;
      rotY += velY;
      rotX += velX;
    });

    function release() {
      dragging = false;
      box.classList.remove("is-dragging");
    }
    box.addEventListener("pointerup", release);
    box.addEventListener("pointercancel", release);

    // --- Loop -------------------------------------------------------------------
    function frame(now) {
      if (!dragging) {
        if (reducedMotion) {
          velY *= FRICTION;
          velX *= FRICTION;
        } else if (friction === START_FRICTION || !mouse) {
          // the entrance, a throw, or no mouse: the speed goes back slowly to the turn of its own
          velY = velY * friction + AUTO_SPEED * (1 - friction);
          velX *= friction;
          if (friction === START_FRICTION && Math.abs(velY - AUTO_SPEED) < 0.0005) friction = FRICTION; // entrance over
        } else {
          // the mouse steers: towards the right = it turns to the right, towards the top = it turns upwards
          velY += (-mouse.x * STEER_SPEED - velY) * EASE;
          velX += (-mouse.y * STEER_SPEED - velX) * EASE;
        }
        rotY += velY;
        rotX += velX;
      }
      draw(now);
      requestAnimationFrame(frame);
    }

    measure();
    window.addEventListener("resize", measure);
    requestAnimationFrame(frame);
  }
}
