// Home: the color of the page changes every few seconds, going through the colors of the work strips
// (same colors, same order as in work.html). The change is smooth (see the transition in home.css).
// A new color every 4.5 seconds (madeinhaus.com does it about every 7).

const COLORS = [
  "#f089ba", // Reblend
  "#f0df89", // Logopedista
  "#89e6f0", // Studio
  "#e789f0", // NCA
  "#8bb6ee", // Staedtler
  "#f0a489", // CMD Z
  "#c189f0", // Vibe
  "#5b84ee", // Anti-Violence Campaign
  "#8dede8", // Interview
  "#f0dd89", // Quieta Distanza
  "#f0bf89", // Karibujua
  "#bd92e8", // Dualita
  "#d9e594", // Life/Leaf
];
const INTERVAL = 4500; // ms between one color and the next

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedMotion.matches) {
  let index = 0; // the page starts with the first color (set in home.css)

  setInterval(() => {
    index = (index + 1) % COLORS.length;
    document.body.style.setProperty("--page-bg", COLORS[index]);
  }, INTERVAL);
}
