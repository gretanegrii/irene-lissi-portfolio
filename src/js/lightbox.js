// Zoom on the pictures of the case study pages.
// - a click (or a tap) on a picture opens it large, over the page; a click on the big picture zooms in (and you move it by
//   dragging or scrolling), another click zooms out. On a phone you can also pinch.
// - the pictures in a slider already use the click to go to the next one: they get a small button with a magnifier instead.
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
    '<div class="lightbox__stage"><img class="lightbox__img" alt=""></div>';
  document.body.appendChild(box);

  const stage = box.querySelector(".lightbox__stage");
  const big = box.querySelector(".lightbox__img");
  const closeButton = box.querySelector(".lightbox__close");
  let opener = null;
  let drag = null;

  function open(img) {
    opener = document.activeElement;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    big.classList.remove("is-zoomed");
    stage.scrollTo(0, 0);
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    closeButton.focus();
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
      if (img) open(img);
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
  document.addEventListener("keydown", (event) => {
    if (!box.hidden && event.key === "Escape") close();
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
