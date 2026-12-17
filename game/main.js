// main.js — bootstrap: size the canvas, wire pointer and keyboard input,
// expose a small test hook, and apply ?shot= presets for screenshots.

import { createGame, VIEW_W, VIEW_H } from "./game.js";

const canvas = document.getElementById("game");
const game = createGame(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + "px";
  canvas.style.height = Math.floor(VIEW_H * scale) + "px";
}

function toViewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = toViewCoords(event);
  game.handlePointer(p.x, p.y);
});

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Tab"].includes(event.key)) {
    event.preventDefault();
  }
  game.handleKey(event.key);
});

window.addEventListener("resize", fitCanvas);
fitCanvas();
game.start();

// Test and screenshot hook: lets automated play click real differences and
// read back state, and lets ?shot= presets stage the dossier screenshots.
window.__paperCranes = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot === "cover") {
  // Mid-hunt on the richest scene: three found, four still hiding.
  game.startLevel(2);
  for (const id of ["window-light", "maple-cluster", "roof-tile"]) {
    const d = game.diffs().find((v) => v.id === id);
    game.trySpot(d.x, d.y, "R");
  }
  game.setTimeLeft(132);
} else if (shot === "hint") {
  game.startLevel(1);
  const first = game.diffs()[0];
  game.trySpot(first.x, first.y, "L");
  game.useHint();
  game.setTimeLeft(148);
} else if (shot === "winter") {
  game.startLevel(3);
  for (const id of ["moon-phase", "snowman-scarf"]) {
    const d = game.diffs().find((v) => v.id === id);
    game.trySpot(d.x, d.y, "L");
  }
  game.setTimeLeft(176);
} else if (shot === "win") {
  game.startLevel(0);
  for (const d of game.diffs()) game.trySpot(d.x, d.y, "R");
} else if (shot === "title") {
  // Stay on the title screen.
} else if (shot === "play") {
  game.startLevel(0);
}
