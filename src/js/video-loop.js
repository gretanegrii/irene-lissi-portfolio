// A short video that plays by itself, without sound, while it is on the screen (and stops when it goes away).
// Used for the carousel of Staedtler: a phone without a background (the shape of the phone is a mask in the CSS), so there
// are no controls: it is like an animated picture. With "reduce motion" it does not move: the controls come back and so does
// the normal picture.

document.querySelectorAll("video[data-video-loop]").forEach((video) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.controls = true;
    video.loop = false;
    video.classList.remove("case__video--cutout");
    return;
  }
  // No controls: a click stops it and starts it again (and the cursor tells it)
  video.style.cursor = "pointer";
  video.addEventListener("click", () => (video.paused ? video.play().catch(() => {}) : video.pause()));
  new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
    },
    { threshold: 0.4 }
  ).observe(video);
});
