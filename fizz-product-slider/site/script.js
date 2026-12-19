/* ---------- Flavor data ----------
   Add a flavor = add one object here.
   pieces: x / y = center in % of the slider, size = width in vmax,
           layer "back" = behind the can, "blur" = out-of-focus foreground.
*/
const flavors = [
  {
    word: "Mango",
    name: "Mango Rush",
    tagline: "A little wild. A lot of flavor.",
    can: "assets/mango-can.png",
    colors: { background: "#f8b62e", glow: "#ffd866", dot: "#f2731d" },
    pieces: [
      { image: "assets/mango-drops.png", x: 38, y: 46, size: 26, rotate: -50, layer: "back" },
      { image: "assets/mango-drops.png", x: 63, y: 52, size: 24, rotate: 140, layer: "back" },
      { image: "assets/mango-slice.png", x: 29, y: 18, size: 17, rotate: 212 },
      { image: "assets/mango-leaf.png", x: 73, y: 14, size: 12, rotate: -22 },
      { image: "assets/mango-cube.png", x: 80, y: 21, size: 9, rotate: 12 },
      { image: "assets/mango-cube.png", x: 24.5, y: 52, size: 8, rotate: -14 },
      { image: "assets/mango-slice.png", x: 70, y: 70, size: 19, rotate: -28 },
      { image: "assets/mango-cube.png", x: 80, y: 81, size: 7, rotate: 18 },
      { image: "assets/mango-cube.png", x: 9, y: 86, size: 26, rotate: -6, layer: "blur" },
      { image: "assets/mango-leaf.png", x: 1, y: 56, size: 12, rotate: 28, layer: "blur" },
      { image: "assets/mango-leaf.png", x: 98, y: 78, size: 14, rotate: -34, layer: "blur" },
    ],
  },
  {
    word: "Lime",
    name: "Lime Splash",
    tagline: "Zesty. Crisp. Full of sparkle.",
    can: "assets/lime-can.png",
    colors: { background: "#a6d93a", glow: "#d6f27c", dot: "#7cc23b" },
    pieces: [
      { image: "assets/mango-drops.png", x: 38, y: 46, size: 26, rotate: -50, layer: "back" },
      { image: "assets/mango-drops.png", x: 63, y: 52, size: 24, rotate: 140, layer: "back" },
      { image: "assets/lime-slice.png", x: 29, y: 18, size: 15, rotate: 95 },
      { image: "assets/mint-leaf.png", x: 73, y: 14, size: 10, rotate: 0 },
      { image: "assets/lime-wheel.png", x: 80, y: 22, size: 8, rotate: 12 },
      { image: "assets/mint-leaf.png", x: 22, y: 54, size: 9, rotate: 110 },
      { image: "assets/lime-slice.png", x: 70, y: 70, size: 18, rotate: -95 },
      { image: "assets/mint-leaf.png", x: 79, y: 84, size: 7, rotate: -40 },
      { image: "assets/lime-wheel.png", x: 9, y: 86, size: 24, rotate: -6, layer: "blur" },
      { image: "assets/mint-leaf.png", x: 1, y: 56, size: 11, rotate: 28, layer: "blur" },
      { image: "assets/mint-leaf.png", x: 98, y: 78, size: 12, rotate: -34, layer: "blur" },
    ],
  },
];

const slidesContainer = document.querySelector(".slides");
const dotsContainer = document.querySelector(".dots");
const prevButton = document.querySelector(".arrow-prev");
const nextButton = document.querySelector(".arrow-next");

let activeIndex = 0;

/* ---------- Build slides and dots from the data ---------- */
function createPieceMarkup(piece, index) {
  const layerClass = piece.layer ? `piece-${piece.layer}` : "";

  return `
    <img
      class="piece ${layerClass}"
      src="${piece.image}"
      alt=""
      style="--x: ${piece.x}; --y: ${piece.y}; --size: ${piece.size}; --rotate: ${piece.rotate}deg; --index: ${index};"
    />`;
}

function createSlideMarkup(flavor, index) {
  const number = String(index + 1).padStart(2, "0");

  return `
    <article class="slide">
      <svg class="word" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <text x="0" y="300" textLength="1000" lengthAdjust="spacingAndGlyphs">${flavor.word.toUpperCase()}</text>
      </svg>

      <img class="can" src="${flavor.can}" alt="FIZZ. ${flavor.name} sparkling fruit soda can" />
      ${flavor.pieces.map(createPieceMarkup).join("")}

      <div class="caption">
        <h2 class="caption-title">${number} — ${flavor.name}</h2>
        <p class="caption-tagline">${flavor.tagline}</p>
      </div>
    </article>`;
}

function createDotMarkup(flavor) {
  return `
    <button
      class="dot"
      type="button"
      style="--dot-color: ${flavor.colors.dot}"
      aria-label="Show ${flavor.name}"
    ></button>`;
}

slidesContainer.innerHTML = flavors.map(createSlideMarkup).join("");
dotsContainer.innerHTML = flavors.map(createDotMarkup).join("");

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

/* ---------- Switch flavor ----------
   JavaScript only moves two classes and swaps two colors.
   Every movement lives in style.css. */
function showFlavor(index) {
  const previousIndex = activeIndex;

  // Wrap around: after the last flavor comes the first one again
  activeIndex = (index + flavors.length) % flavors.length;

  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeIndex;

    slide.classList.toggle("is-active", isActive);
    slide.classList.toggle("is-leaving", slideIndex === previousIndex && !isActive);
    slide.inert = !isActive; // hidden slides: no Tab, no screen reader
  });

  dots.forEach((dot, dotIndex) => {
    dot.setAttribute("aria-pressed", dotIndex === activeIndex);
  });

  const { colors } = flavors[activeIndex];

  document.documentElement.style.setProperty("--theme-background", colors.background);
  document.documentElement.style.setProperty("--theme-glow", colors.glow);
}

showFlavor(activeIndex);

/* ---------- Controls ---------- */
prevButton.addEventListener("click", () => showFlavor(activeIndex - 1));
nextButton.addEventListener("click", () => showFlavor(activeIndex + 1));

dots.forEach((dot, dotIndex) => {
  dot.addEventListener("click", () => showFlavor(dotIndex));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showFlavor(activeIndex - 1);
  if (event.key === "ArrowRight") showFlavor(activeIndex + 1);
});

/* Touch fallback: swipe left / right */
const slider = document.querySelector(".slider");
const SWIPE_DISTANCE = 50; // px
let touchStartX = 0;

slider.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

slider.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;

  if (distance < -SWIPE_DISTANCE) showFlavor(activeIndex + 1);
  if (distance > SWIPE_DISTANCE) showFlavor(activeIndex - 1);
});
