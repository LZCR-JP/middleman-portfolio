// The URL hash decides which shop is open: #projects opens the "projects" dialog.
// So every link is a normal <a href="#projects">, and the phone's Back button closes it.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));

const SHUTTER_TIME = 400; // same as the shutter transitions in _shop.scss and _interior.scss
const interiors = document.querySelectorAll(".interior");
let currentRun = 0; // goes up on every hash change, so an old animation knows to stop

// Tells CSS that JavaScript is running (without it, interiors open with :target)
document.documentElement.classList.add("js");

const closeInterior = async (interior) => {
  interior.classList.remove("is-open");
  await wait(SHUTTER_TIME);
  if (!interior.classList.contains("is-open")) interior.close();
};

const showFromHash = async ({ animate }) => {
  const run = (currentRun += 1);
  const slug = window.location.hash.slice(1);
  const next = [...interiors].find((interior) => interior.id === slug);
  const current = document.querySelector(".interior[open]");

  document.querySelectorAll(".shop.is-open").forEach((shop) => shop.classList.remove("is-open"));
  if (current && current !== next) await closeInterior(current);
  if (!next || run !== currentRun) return;

  // Roll up the small shutter on the street first
  document.querySelector(`.shop[href="#${slug}"]`).classList.add("is-open");
  if (animate && !next.open) await wait(SHUTTER_TIME);
  if (run !== currentRun) return;

  if (!next.open) next.showModal();
  next.getBoundingClientRect(); // draw the closed shutter first, so it can roll up
  next.classList.add("is-open");
};

// Remove the hash without adding a history step or jumping to the top
const clearHash = () => {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  showFromHash({ animate: false });
};

interiors.forEach((interior) => {
  interior.querySelector(".interior-close").addEventListener("click", (event) => {
    event.preventDefault();
    clearHash();
  });

  // A click on the dark area outside the shop
  interior.addEventListener("click", (event) => {
    if (event.target === interior) clearHash();
  });

  // Escape key: roll the shutter down instead of closing at once
  interior.addEventListener("cancel", (event) => {
    event.preventDefault();
    clearHash();
  });

  // Safety net: the browser can still force a dialog to close
  interior.addEventListener("close", () => {
    interior.classList.remove("is-open");
    if (window.location.hash === `#${interior.id}`) clearHash();
  });
});

window.addEventListener("hashchange", () => showFromHash({ animate: true }));
showFromHash({ animate: false });
