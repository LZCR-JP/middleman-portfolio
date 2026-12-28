// The URL hash decides which cut is open: #projects opens the "projects" dialog.
// So every link is a normal <a href="#projects">, and the phone's Back button closes it.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));

const PAPER_TIME = 400; // same as the transitions in _case.scss and _paper.scss
const papers = document.querySelectorAll(".paper");
let currentRun = 0; // goes up on every hash change, so an old animation knows to stop

// Tells CSS that JavaScript is running (without it, papers open with :target)
document.documentElement.classList.add("js");

const closePaper = async (paper) => {
  paper.classList.remove("is-open");
  await wait(PAPER_TIME);
  if (!paper.classList.contains("is-open")) paper.close();
};

const showFromHash = async ({ animate }) => {
  const run = (currentRun += 1);
  const slug = window.location.hash.slice(1);
  const next = [...papers].find((paper) => paper.id === slug);
  const current = document.querySelector(".paper[open]");

  document.querySelectorAll(".cut.is-open").forEach((cut) => cut.classList.remove("is-open"));
  if (current && current !== next) await closePaper(current);
  if (!next || run !== currentRun) return;

  // Lift the cut out of the case first
  document.querySelector(`.cut[href="#${slug}"]`).classList.add("is-open");
  if (animate && !next.open) await wait(PAPER_TIME);
  if (run !== currentRun) return;

  if (!next.open) next.showModal();
  next.getBoundingClientRect(); // draw the folded paper first, so it can unfold
  next.classList.add("is-open");
};

// Remove the hash without adding a history step or jumping to the top
const clearHash = () => {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  showFromHash({ animate: false });
};

papers.forEach((paper) => {
  paper.querySelector(".paper-close").addEventListener("click", (event) => {
    event.preventDefault();
    clearHash();
  });

  // A click on the dark area outside the paper
  paper.addEventListener("click", (event) => {
    if (event.target === paper) clearHash();
  });

  // Escape key: fold the paper instead of closing at once
  paper.addEventListener("cancel", (event) => {
    event.preventDefault();
    clearHash();
  });

  // Safety net: the browser can still force a dialog to close
  paper.addEventListener("close", () => {
    paper.classList.remove("is-open");
    if (window.location.hash === `#${paper.id}`) clearHash();
  });
});

window.addEventListener("hashchange", () => showFromHash({ animate: true }));
showFromHash({ animate: false });
