// Home: a sphere of square pictures of the works that turns slowly around the name
// (like the Tidal Rewind page Irene likes). The pictures always face the screen:
// the ones in front are bigger, the ones at the back smaller, so the sphere has depth.
// The interaction is the one of Tidal: the sphere turns towards the mouse (mouse on the right = it turns to the right),
// it can be dragged (mouse or finger) and when you let go it slows down.
// Unlike Tidal, this is a portfolio: a picture opens its case study. With the mouse over a picture the sphere stops
// and the name of the work appears next to the cursor; a click (or a tap, without dragging) opens the work.
// The pictures are the square thumbnails chosen by Irene (assets/img/home-sphere/), one per work, each one once.

// (All in a block: home.js has names of its own, like reducedMotion, at the top level)
{
  const DIR = "../assets/img/home-sphere/";

  // [file, name of the work, its page]
  const THUMBS = [
    ["01-reblend.jpg", "Reblend", "reblend"],
    ["02-logopedista.jpg", "Logopedista", "logopedista"],
    ["03-studio.jpg", "Studio linguistico al 7", "studio"],
    ["04-nca.jpg", "NCA", "nca"],
    ["05-staedtler.jpg", "Staedtler", "staedtler"],
    ["06-cmdz.jpg", "CMD Z", "cmdz"],
    ["07-vibe.jpg", "Vibe", "vibe"],
    ["08-anti-violence.jpg", "Anti-Violence Campaign", "anti-violence-campaign"],
    ["09-interview.jpg", "Interview", "interview"],
    ["10-quieta-distanza.jpg", "Quieta Distanza", "quieta-distanza"],
    ["11-karibujua.jpg", "Karibujua", "karibujua"],
    ["12-dualita.jpg", "Dualità", "dualita"],
    ["13-life-leaf.jpg", "Life/Leaf", "life-leaf"],
  ];

  const AUTO_SPEED = 0.0006; // radians per frame when the mouse is not on the page (phone, tablet): a full turn in about 3 minutes
  const STEER_SPEED = 0.002; // radians per frame with the mouse at the edge of the page (in the middle: still)
  const EASE = 0.04; // how quickly the speed follows the mouse (0-1: smaller = softer)
  const FRICTION = 0.95; // how quickly a throw slows down (closer to 1 = longer)
  const DRAG_SPEED = 0.005; // radians per pixel of drag
  const TAP_DISTANCE = 6; // px: a press that moves less than this is a click (or a tap), not a drag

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
    const tiles = THUMBS.map(([file, name, page], i) => {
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
      const delay = reducedMotion ? -APPEAR_FOR : Math.random() * APPEAR_IN;
      // cx, cy, half, depth: where the picture is on the screen now (written by draw, read to know what is under the pointer)
      return { el: img, name, href: `projects/${page}.html`, ...point, delay, cx: 0, cy: 0, half: 0, depth: 0, shown: false };
    });

    // The name of the work under the mouse: a pill that follows the cursor
    const label = document.createElement("span");
    label.className = "home__label";
    box.append(label);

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
      // On a phone (below 768px) the pictures at the back would get tiny: a softer perspective (the eye further away)
      // and a bigger picture make them grow, while the ones in front stay about the same (about 57 to 113px at 375px)
      const small = w < 768;
      const focal = radius * (small ? 3 : 2);
      const tile = Math.max(radius * 0.5, small ? 120 : 90);
      size = { radius, radiusX, radiusY, w, h, focal, tile, cx: w / 2, cy: h / 2 };
    }

    const start = performance.now();

    function draw(now) {
      // focal = distance of the eye: smaller = stronger perspective (2 x radius = as strong as Tidal's; on a phone 3 x radius)
      const { radius, radiusX, radiusY, focal, tile, cx, cy } = size;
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
        const shown = scale * 0.63 * (0.6 + 0.4 * appear);

        t.el.style.width = `${tile}px`;
        t.el.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${shown})`;
        t.el.style.opacity = (0.85 + 0.15 * ((z2 + 1) / 2)) * appear;
        t.el.style.zIndex = Math.round((z2 + 1) * 100);

        // the picture grows from its middle: its middle and half of its side, on the screen
        t.cx = px + tile / 2;
        t.cy = py + tile / 2;
        t.half = (tile * shown) / 2;
        t.depth = z2;
        t.shown = appear > 0.5;
      }
    }

    // The picture under a point of the screen (the one most in front, if two overlap), or null
    function tileAt(clientX, clientY) {
      const rect = box.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let found = null;
      for (const t of tiles) {
        if (!t.shown || Math.abs(x - t.cx) > t.half || Math.abs(y - t.cy) > t.half) continue;
        if (!found || t.depth > found.depth) found = t;
      }
      return found;
    }

    // --- The mouse steers the sphere -----------------------------------------------
    // Where the mouse is, from -1 to 1 (0, 0 = the middle of the page); null = no mouse on the page
    let mouse = null;
    let pointer = null; // where the mouse is, in px (to know which picture is under it)
    let hovered = null; // the picture under the mouse
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mouse = { x: (e.clientX / size.w) * 2 - 1, y: (e.clientY / size.h) * 2 - 1 };
      pointer = { x: e.clientX, y: e.clientY };
    });
    document.documentElement.addEventListener("mouseleave", () => {
      mouse = null;
      pointer = null;
    });

    // --- Drag, click and tap ----------------------------------------------------------
    let dragging = false;
    let last = { x: 0, y: 0 };
    let moved = 0; // how far the pointer went while pressed: little = a click, a lot = a drag

    // The pill with the name follows the cursor; the cursor becomes a hand over a picture
    function updateHover() {
      const t = pointer && !dragging ? tileAt(pointer.x, pointer.y) : null;
      if (t !== hovered) {
        hovered = t;
        box.classList.toggle("is-over-tile", Boolean(t));
        label.classList.toggle("is-visible", Boolean(t));
        if (t) label.textContent = t.name;
      }
      if (t) {
        const rect = box.getBoundingClientRect();
        label.style.translate = `${pointer.x - rect.left}px ${pointer.y - rect.top}px`;
      }
    }

    box.addEventListener("pointerdown", (e) => {
      dragging = true;
      moved = 0;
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
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < TAP_DISTANCE) return; // still a click: the sphere does not move
      velY = dx * DRAG_SPEED;
      velX = -dy * DRAG_SPEED;
      rotY += velY;
      rotX += velX;
    });

    function release() {
      dragging = false;
      box.classList.remove("is-dragging");
    }

    box.addEventListener("pointerup", (e) => {
      const wasClick = dragging && moved < TAP_DISTANCE;
      release();
      if (!wasClick) return;
      const t = tileAt(e.clientX, e.clientY);
      if (t) window.location.href = t.href;
    });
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
          // the mouse steers: towards the right = it turns to the right, towards the top = it turns upwards;
          // over a picture the sphere stops softly, so the picture can be clicked
          const targetY = hovered ? 0 : -mouse.x * STEER_SPEED;
          const targetX = hovered ? 0 : -mouse.y * STEER_SPEED;
          const ease = hovered ? EASE * 3 : EASE;
          velY += (targetY - velY) * ease;
          velX += (targetX - velX) * ease;
        }
        rotY += velY;
        rotX += velX;
      }
      draw(now);
      updateHover();
      requestAnimationFrame(frame);
    }

    measure();
    window.addEventListener("resize", measure);
    requestAnimationFrame(frame);
  }
}
