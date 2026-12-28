// The URL hash decides which container is open: #work opens the "work" dialog.
// So every link is a normal <a href="#work">, and the phone's Back button closes it.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));

const crane = document.querySelector(".crane");
const boxes = document.querySelectorAll(".box");
const crates = document.querySelectorAll(".crate");

const MOVE_TIME = 400; // same as the crane transitions in _crane.scss
const DOOR_TIME = 450; // same as the closing doors in _crate.scss
let currentRun = 0; // goes up on every hash change, so an old animation knows to stop

// Tells CSS that JavaScript is running (without it, crates open with :target)
document.documentElement.classList.add("js");

const moveCraneTo = (box) => {
  const craneArea = crane.getBoundingClientRect();
  const boxArea = box.getBoundingClientRect();
  crane.style.setProperty("--crane-x", `${boxArea.left + boxArea.width / 2 - craneArea.left}px`);
  return boxArea.top - craneArea.top;
};

const resetCrane = () => {
  crane.style.removeProperty("--cable");
  boxes.forEach((box) => box.classList.remove("is-lifted"));
};

const liftBox = async (box, run) => {
  const distance = moveCraneTo(box);
  await wait(MOVE_TIME);
  if (run !== currentRun) return;

  crane.style.setProperty("--cable", `${distance - 66}px`); // 66px = trolley + claw height
  await wait(MOVE_TIME);
  if (run !== currentRun) return;

  crane.style.setProperty("--cable", `${distance - 106}px`); // up 40px, like .is-lifted
  box.classList.add("is-lifted");
  await wait(MOVE_TIME);
};

const closeCrate = async (crate) => {
  crate.classList.remove("is-open");
  await wait(DOOR_TIME);
  if (!crate.classList.contains("is-open")) crate.close();
};

const showFromHash = async ({ animate }) => {
  const run = (currentRun += 1);
  const slug = window.location.hash.slice(1);
  const nextCrate = [...crates].find((crate) => crate.id === slug);
  const openCrate = document.querySelector(".crate[open]");

  resetCrane();
  if (openCrate && openCrate !== nextCrate) await closeCrate(openCrate);
  if (!nextCrate || run !== currentRun) return;

  if (animate && !nextCrate.open) {
    const box = document.querySelector(`.box[href="#${slug}"]`);
    await liftBox(box, run);
    if (run !== currentRun) return;
  }

  if (!nextCrate.open) nextCrate.showModal();
  nextCrate.getBoundingClientRect(); // draw the closed doors first, so they can swing open
  nextCrate.classList.add("is-open");
};

// Remove the hash without adding a history step or jumping to the top
const clearHash = () => {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  showFromHash({ animate: false });
};

crates.forEach((crate) => {
  crate.querySelector(".crate-close").addEventListener("click", (event) => {
    event.preventDefault();
    clearHash();
  });

  // A click on the dark area outside the panel
  crate.addEventListener("click", (event) => {
    if (event.target === crate) clearHash();
  });

  // Escape key: play the closing doors instead of closing at once
  crate.addEventListener("cancel", (event) => {
    event.preventDefault();
    clearHash();
  });

  // Safety net: the browser can still force a dialog to close
  crate.addEventListener("close", () => {
    crate.classList.remove("is-open");
    if (window.location.hash === `#${crate.id}`) clearHash();
  });
});

boxes.forEach((box) => {
  box.addEventListener("pointerenter", () => {
    if (!document.querySelector(".is-lifted, .crate[open]") && !window.location.hash) moveCraneTo(box);
  });
});

window.addEventListener("hashchange", () => showFromHash({ animate: true }));
showFromHash({ animate: false });
