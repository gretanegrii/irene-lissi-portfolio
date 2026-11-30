// Zoom on the pictures of the case study pages.
// - a click (or a tap) on a picture opens it large, over the page; a click on the big picture zooms in (and you move it by
//   dragging or scrolling), another click zooms out. On a phone you can also pinch.
// - the pictures in a slider already use the click to go to the next one: they get a small button with a magnifier instead.
// - when it was opened from a slider it has arrows (and the arrow keys, and the swipe) to go to the other pictures of the slider,
//   without closing it; the slider behind follows, so when you close it you are on the same picture.
// - it closes with the X, with a click on the dark area, or with Esc.

const photos = [...document.querySelectorAll("img.case__photo")].filter(
  (img) => !img.closest(".case__slider")
);
const sliders = [...document.querySelectorAll("[data-slider]")];

if (photos.length || sliders.length) {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Immagine ingrandita");
  box.innerHTML =
    '<button class="lightbox__close" type="button" aria-label="Chiudi">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
    '<button class="lightbox__arrow lightbox__arrow--prev" type="button" aria-label="Immagine precedente">' +
    '<svg viewBox="0 0 20 16" width="22" height="18"><path d="M19 8H2M8 1.5 1.5 8 8 14.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
    '<button class="lightbox__arrow lightbox__arrow--next" type="button" aria-label="Immagine successiva">' +
    '<svg viewBox="0 0 20 16" width="22" height="18"><path d="M1 8H18M12 1.5 18.5 8 12 14.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
    '<div class="lightbox__stage"><img class="lightbox__img" alt=""></div>';
  document.body.appendChild(box);

  const stage = box.querySelector(".lightbox__stage");
  const big = box.querySelector(".lightbox__img");
  const closeButton = box.querySelector(".lightbox__close");
  const arrows = box.querySelectorAll(".lightbox__arrow");
  let opener = null;
  let group = []; // the pictures of the slider it was opened from (empty for a single picture)
  let index = 0;
  let track = null;
  let drag = null;

  function show(img) {
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    big.classList.remove("is-zoomed");
    stage.scrollTo(0, 0);
  }

  function open(img, sliderTrack) {
    opener = document.activeElement;
    track = sliderTrack || null;
    group = track ? [...track.querySelectorAll("img")] : [];
    index = Math.max(0, group.indexOf(img));
    arrows.forEach((a) => (a.hidden = group.length < 2));
    show(img);
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    closeButton.focus();
  }

  function step(direction) {
    if (group.length < 2) return;
    index = (index + direction + group.length) % group.length;
    show(group[index]);
    // the slider behind follows (without animation: nobody sees it)
    const slide = group[index].closest(".case__slide");
    if (track && slide) track.scrollTo({ left: [...track.children].indexOf(slide) * track.clientWidth, behavior: "auto" });
  }

  function close() {
    box.hidden = true;
    big.removeAttribute("src");
    document.documentElement.classList.remove("lightbox-open");
    if (opener && opener.focus) opener.focus();
  }

  function toggleZoom(event) {
    const zoomed = big.classList.toggle("is-zoomed");
    if (zoomed) {
      // the point you clicked stays under the finger
      const rect = big.getBoundingClientRect();
      const fx = (event.clientX - rect.left) / rect.width;
      const fy = (event.clientY - rect.top) / rect.height;
      requestAnimationFrame(() => {
        stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2;
        stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2;
      });
    }
  }

  photos.forEach((img) => {
    img.classList.add("is-zoomable");
    img.addEventListener("click", () => open(img));
  });

  // Slider: one button for each slider, it opens the picture that is shown
  sliders.forEach((slider) => {
    const track = slider.querySelector(".case__slides");
    const button = document.createElement("button");
    button.className = "case__zoom";
    button.type = "button";
    button.setAttribute("aria-label", "Ingrandisci l’immagine");
    button.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 8v5M8 10.5h5"/></svg>';
    slider.appendChild(button);
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const index = Math.round(track.scrollLeft / track.clientWidth);
      const img = track.children[index] && track.children[index].querySelector("img");
      if (img) open(img, track);
    });
    // Hide it when the picture shown is a video
    const update = () => {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      const slide = track.children[index];
      button.hidden = !(slide && slide.querySelector("img"));
    };
    track.addEventListener("scroll", update, { passive: true });
    update();
  });

  closeButton.addEventListener("click", close);
  box.addEventListener("click", (event) => {
    if (event.target === box || event.target === stage) close();
  });
  arrows[0].addEventListener("click", () => step(-1));
  arrows[1].addEventListener("click", () => step(1));
  document.addEventListener("keydown", (event) => {
    if (box.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });

  // Swipe left/right on the picture (when it is not zoomed) goes to the next/previous one
  let swipeX = null;
  stage.addEventListener("touchstart", (event) => {
    swipeX = event.touches.length === 1 && !big.classList.contains("is-zoomed") ? event.touches[0].clientX : null;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (swipeX === null) return;
    const dx = event.changedTouches[0].clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  // Click = zoom in/out (not when the click ends a drag)
  big.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerType !== "mouse" || !big.classList.contains("is-zoomed")) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    stage.scrollLeft = drag.left - dx;
    stage.scrollTop = drag.top - dy;
  });
  window.addEventListener("pointerup", () => {
    setTimeout(() => (drag = null), 0);
  });
  big.addEventListener("click", (event) => {
    if (drag && drag.moved) return;
    toggleZoom(event);
  });
}
