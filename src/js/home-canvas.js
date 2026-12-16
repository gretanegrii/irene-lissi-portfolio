// Home: the pictures of the works lie on an endless canvas behind the name, like on affinity.studio
// (the site Irene likes). Moving the mouse moves the canvas the other way: with the mouse still, the canvas is still.
// Over a picture, the name of the work appears in a pill next to the cursor. A click opens its case study.
// On a phone (no mouse) the canvas slides slowly by itself, and it can be dragged with a finger.
// The pictures are the square thumbnails chosen by Irene (assets/img/home-sphere/), each one once on the canvas;
// the canvas repeats itself in every direction, so it never ends.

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

  const MOUSE_SPEED = 0.45; // px the canvas moves for each px of the mouse (the other way); Irene: slower, it made her dizzy
  const EASE = 0.045; // how quickly the canvas reaches where it has to be (0-1: smaller = softer): a long glide, like Figma's smart animate
  const AUTO_SPEED = 0.18; // px per frame the canvas slides by itself when there is no mouse (phone)
  const CANVAS_SIZE = 1.7; // the canvas (before it repeats) is this many screens wide and tall
  const TRIES = 300; // places tried for each picture, to spread them without overlaps

  const box = document.querySelector(".home__canvas");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (box) {
    // The name of the work under the mouse: a pill that follows the cursor
    const label = document.createElement("span");
    label.className = "home__label";
    box.append(label);

    const pics = THUMBS.map(([file, name, page]) => {
      const a = document.createElement("a");
      a.className = "home__pic";
      a.href = `projects/${page}.html`;
      a.setAttribute("aria-label", name);
      a.draggable = false;

      const img = document.createElement("img");
      img.src = DIR + file;
      img.width = 600;
      img.height = 600;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      a.append(img);

      a.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        label.textContent = name;
        label.classList.add("is-visible");
      });
      a.addEventListener("pointerleave", () => {
        label.classList.remove("is-visible");
      });

      box.append(a);
      // x, y, size: where the picture is on the canvas (set by layout)
      return { el: a, x: 0, y: 0, size: 0, scale: 0.75 + Math.random() * 0.25 };
    });

    // --- The canvas: the pictures spread on it without overlapping --------------------------
    let world = { w: 0, h: 0 };

    function layout() {
      const w = box.clientWidth;
      const h = box.clientHeight;
      // The size of a picture: about a third of the width on a phone, about a sixth on a big screen
      const base = Math.min(w * (w < 768 ? 0.36 : 0.17), h * 0.34);
      const biggest = base;
      // The canvas must be bigger than the screen plus a picture, or a picture would be seen twice
      world = {
        w: Math.max(w * CANVAS_SIZE, w + biggest * 2),
        h: Math.max(h * CANVAS_SIZE, h + biggest * 2),
      };

      // Each picture in the free place furthest from the others (a gap of half a picture at least)
      const placed = [];
      for (const p of pics) {
        p.size = Math.round(base * p.scale);
        p.el.style.width = `${p.size}px`;
        let best = null;
        for (let i = 0; i < TRIES; i++) {
          const x = Math.random() * world.w;
          const y = Math.random() * world.h;
          // the distance to the nearest picture, counting that the canvas repeats
          let nearest = Infinity;
          for (const o of placed) {
            let dx = Math.abs(x - o.x);
            let dy = Math.abs(y - o.y);
            dx = Math.min(dx, world.w - dx);
            dy = Math.min(dy, world.h - dy);
            // the gap between the two squares (negative = they overlap)
            const gap = Math.max(dx - (p.size + o.size) / 2, dy - (p.size + o.size) / 2);
            nearest = Math.min(nearest, gap);
          }
          if (!best || nearest > best.nearest) best = { x, y, nearest };
          if (nearest > base * 0.8) break; // far enough: no need to look further
        }
        p.x = best.x;
        p.y = best.y;
        placed.push(p);
      }
    }

    // --- Moving the canvas ---------------------------------------------------------------
    // target = where the canvas has to go, offset = where it is now (it follows softly)
    const target = { x: 0, y: 0 };
    const offset = { x: 0, y: 0 };
    let lastMouse = null; // the last position of the mouse, null = no mouse (yet)
    let hasMouse = false;
    let dragging = null; // a finger dragging the canvas: its last position

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        hasMouse = true;
        if (lastMouse && !reducedMotion) {
          target.x -= (e.clientX - lastMouse.x) * MOUSE_SPEED;
          target.y -= (e.clientY - lastMouse.y) * MOUSE_SPEED;
        }
        lastMouse = { x: e.clientX, y: e.clientY };
        // the pill follows the cursor
        const rect = box.getBoundingClientRect();
        label.style.translate = `${e.clientX - rect.left}px ${e.clientY - rect.top}px`;
      } else if (dragging) {
        // a finger moves the canvas with it
        target.x += e.clientX - dragging.x;
        target.y += e.clientY - dragging.y;
        dragging = { x: e.clientX, y: e.clientY };
      }
    });
    document.documentElement.addEventListener("mouseleave", () => {
      lastMouse = null; // when it comes back in, the canvas does not jump
    });

    box.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") dragging = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("pointerup", () => (dragging = null));
    window.addEventListener("pointercancel", () => (dragging = null));

    // A number between 0 and m, also for negative numbers
    const wrap = (n, m) => ((n % m) + m) % m;

    function draw() {
      for (const p of pics) {
        // where the picture is on the screen: the canvas repeats, so the picture is always
        // in the copy of the canvas that starts one picture before the edge of the screen
        const x = wrap(p.x + offset.x + p.size, world.w) - p.size;
        const y = wrap(p.y + offset.y + p.size, world.h) - p.size;
        p.el.style.transform = `translate3d(${x - p.size / 2}px, ${y - p.size / 2}px, 0)`;
      }
    }

    function frame() {
      if (!reducedMotion && !hasMouse && !dragging) {
        // no mouse: the canvas slides slowly by itself, diagonally
        target.x -= AUTO_SPEED;
        target.y -= AUTO_SPEED * 0.6;
      }
      offset.x += (target.x - offset.x) * EASE;
      offset.y += (target.y - offset.y) * EASE;
      draw();
      requestAnimationFrame(frame);
    }

    layout();
    draw();
    box.classList.add("is-ready"); // the pictures fade in (see home.css)
    window.addEventListener("resize", () => {
      layout();
      draw();
    });
    requestAnimationFrame(frame);
  }
}
