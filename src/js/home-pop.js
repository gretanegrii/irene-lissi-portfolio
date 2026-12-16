// Home: pictures of the works appear by themselves around the name, one at a time, in random places
// (like the home of affinity.studio, that Irene likes). Each one stays a few seconds, drifts slowly
// and fades away, while a new one appears somewhere else: on the screen there are always 3 or 4.
// The name stays over the pictures. A picture opens its case study: with the mouse over it, it stops
// (it does not fade away) and the name of the work appears next to the cursor.
// The pictures are the square thumbnails chosen by Irene (assets/img/home-sphere/), one per work.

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

  const EVERY = 1300; // ms between one new picture and the next
  const LIFE = 5000; // ms a picture stays on the screen (appearing and fading away included)
  const DRIFT = 40; // px: how far a picture slides while it is on the screen
  const TRIES = 40; // places tried for a new picture, to find one that does not cover the others
  const STATIC = 4; // with "reduce motion": this many pictures, still

  const box = document.querySelector(".home__pop");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (box) {
    // The name of the work under the mouse: a pill that follows the cursor
    const label = document.createElement("span");
    label.className = "home__label";
    box.append(label);

    box.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = box.getBoundingClientRect();
      label.style.translate = `${e.clientX - rect.left}px ${e.clientY - rect.top}px`;
    });

    // The works in a shuffled order; when all have been shown, a new shuffle
    // (never the one that is already on the screen)
    let queue = [];
    function nextThumb() {
      if (!queue.length) queue = [...THUMBS].sort(() => Math.random() - 0.5);
      const onScreen = [...box.querySelectorAll(".home__pic")].map((a) => a.dataset.file);
      const i = queue.findIndex(([file]) => !onScreen.includes(file));
      return queue.splice(i < 0 ? 0 : i, 1)[0];
    }

    // How much two boxes overlap, compared to the smaller one (0 = not at all, 1 = one covers the other)
    function overlap(a, b) {
      const w = Math.min(a.x + a.size, b.x + b.size) - Math.max(a.x, b.x);
      const h = Math.min(a.y + a.size, b.y + b.size) - Math.max(a.y, b.y);
      if (w <= 0 || h <= 0) return 0;
      return (w * h) / (Math.min(a.size, b.size) ** 2);
    }

    // A place for a new picture: anywhere on the screen (also half behind the name),
    // the one that covers the pictures already there the least
    function findPlace(size) {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const top = 70; // under the navbar
      const others = [...box.querySelectorAll(".home__pic")].map((a) => ({
        x: a.offsetLeft,
        y: a.offsetTop,
        size: a.offsetWidth,
      }));
      let best = null;
      for (let i = 0; i < TRIES; i++) {
        const place = {
          x: Math.random() * (w - size),
          y: top + Math.random() * (h - top - size),
          size,
        };
        const worst = Math.max(0, ...others.map((o) => overlap(place, o)));
        if (!best || worst < best.worst) best = { ...place, worst };
        if (worst === 0) break;
      }
      return best;
    }

    function addPicture(still) {
      const [file, name, page] = nextThumb();
      // The size: about a third of the width on a phone, a bit less on a big screen
      const w = box.clientWidth;
      const h = box.clientHeight;
      const base = Math.min(w * (w < 768 ? 0.36 : 0.22), h * 0.36);
      const size = Math.round(base * (0.75 + Math.random() * 0.25));
      const { x, y } = findPlace(size);

      const a = document.createElement("a");
      a.className = "home__pic";
      a.href = `projects/${page}.html`;
      a.dataset.file = file;
      a.setAttribute("aria-label", name);
      a.style.left = `${x}px`;
      a.style.top = `${y}px`;
      a.style.width = `${size}px`;

      // It slides in a random direction
      const angle = Math.random() * Math.PI * 2;
      a.style.setProperty("--dx", `${Math.cos(angle) * DRIFT}px`);
      a.style.setProperty("--dy", `${Math.sin(angle) * DRIFT}px`);
      a.style.setProperty("--life", `${LIFE}ms`);
      if (still) a.classList.add("is-still");

      const img = document.createElement("img");
      img.src = DIR + file;
      img.width = 600;
      img.height = 600;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      a.append(img);

      // With the mouse over it: the picture waits (see .home__pic:hover in home.css) and its name appears
      a.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        label.textContent = name;
        label.classList.add("is-visible");
      });
      a.addEventListener("pointerleave", () => label.classList.remove("is-visible"));
      a.addEventListener("animationend", () => a.remove());

      box.append(a);
    }

    if (reducedMotion) {
      for (let i = 0; i < STATIC; i++) addPicture(true);
    } else {
      // The first two right away, a little apart, then one every EVERY ms
      addPicture();
      setTimeout(addPicture, EVERY / 2);
      setInterval(() => {
        // when the tab is hidden the timers slow down but the pictures still pile up: not more than 5
        if (document.hidden || box.querySelectorAll(".home__pic").length >= 5) return;
        addPicture();
      }, EVERY);
    }
  }
}
