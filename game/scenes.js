// scenes.js — procedural Canvas 2D painting of the four paper-season scenes.
// drawScene paints one panel (600 x 540 scene space). The right panel passes
// side "R" and the scene quietly applies each difference at its coordinates,
// so the two panels differ exactly where differences.js says they do.

import { SCENE_W, SCENE_H } from "./differences.js";

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function blob(ctx, x, y, r, colour) {
  disc(ctx, x, y, r, colour);
  disc(ctx, x + r * 0.7, y + r * 0.15, r * 0.72, colour);
  disc(ctx, x - r * 0.7, y + r * 0.15, r * 0.72, colour);
}

function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function petals(ctx, colour, spots) {
  ctx.fillStyle = colour;
  for (const [x, y, r] of spots) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function crane(ctx, x, y, s, colour) {
  // A folded paper crane: two wing triangles and a body crease.
  tri(ctx, x, y, x - 16 * s, y - 9 * s, x - 4 * s, y + 3 * s, colour);
  tri(ctx, x, y, x + 16 * s, y - 9 * s, x + 4 * s, y + 3 * s, colour);
  tri(ctx, x - 4 * s, y + 3 * s, x + 4 * s, y + 3 * s, x, y + 8 * s, colour);
  line(ctx, x + 4 * s, y, x + 11 * s, y - 6 * s, colour, 1.6 * s);
}

/* ---------------- Level 1: Sakura Garden ---------------- */

function drawSakuraGarden(ctx, side) {
  const right = side === "R";
  sky(ctx, "#ffe3ec", "#fff6e8");
  disc(ctx, 96, 84, 34, "#ffb347");
  disc(ctx, 96, 84, 46, "rgba(255,179,71,0.25)");
  blob(ctx, 250, 70, 22, "#ffffff");
  blob(ctx, 520, 56, 18, "#ffffff");
  crane(ctx, 330, 92, 1.1, "#ffffff");
  crane(ctx, 392, 120, 0.8, "#ffd7e6");

  // Distant hills and pagoda silhouette.
  ctx.fillStyle = "#cfe8c8";
  ctx.beginPath();
  ctx.ellipse(120, 330, 230, 90, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b9dcb0";
  ctx.beginPath();
  ctx.ellipse(500, 340, 240, 100, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  rect(ctx, 38, 196, 44, 92, "#8a5a44");
  tri(ctx, 24, 198, 96, 198, 60, 168, "#5d3b2e");
  tri(ctx, 32, 232, 88, 232, 60, 210, "#5d3b2e");
  rect(ctx, 54, 252, 12, 20, "#ffd98a");

  // Ground, pond and bridge.
  rect(ctx, 0, 330, SCENE_W, 210, "#a8d89a");
  ctx.fillStyle = "#8fd0e8";
  ctx.beginPath();
  ctx.ellipse(300, 468, 270, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b7e3f2";
  ctx.beginPath();
  ctx.ellipse(300, 458, 250, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bridge arc over the pond.
  ctx.strokeStyle = "#b03a3a";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(300, 440, 150, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(300, 440, 168, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.2 + i * 0.1);
    line(ctx, 300 + Math.cos(a) * 150, 440 + Math.sin(a) * 150, 300 + Math.cos(a) * 168, 440 + Math.sin(a) * 168, "#8f2f2f", 3);
  }
  // Bridge flag (difference: bridge-flag).
  line(ctx, 300, 300, 300, 352, "#6b4a2f", 3);
  if (!right) tri(ctx, 300, 300, 326, 310, 300, 320, "#e94f6a");

  // Cherry trees.
  for (const [tx, ty, s] of [[150, 300, 1], [470, 290, 1.15], [560, 330, 0.8]]) {
    line(ctx, tx, ty + 60 * s, tx - 6 * s, ty - 30 * s, "#6b4a2f", 9 * s);
    line(ctx, tx - 4 * s, ty - 10 * s, tx - 34 * s, ty - 44 * s, "#6b4a2f", 5 * s);
    line(ctx, tx - 4 * s, ty - 14 * s, tx + 30 * s, ty - 48 * s, "#6b4a2f", 5 * s);
    blob(ctx, tx - 30 * s, ty - 58 * s, 30 * s, "#ffb7cd");
    blob(ctx, tx + 28 * s, ty - 62 * s, 32 * s, "#ffc7d8");
    blob(ctx, tx, ty - 84 * s, 34 * s, "#ffd7e6");
  }
  // Blossom cluster on the right tree (difference: blossom-gap).
  if (!right) blob(ctx, 478, 200, 24, "#ff9ebb");
  else blob(ctx, 478, 200, 24, "#ffd7e6");

  // Stone lantern (difference: lantern-glow).
  rect(ctx, 84, 322, 16, 34, "#9a9a92");
  rect(ctx, 78, 300, 28, 22, right ? "#2fbfae" : "#ff7d9c");
  tri(ctx, 72, 300, 112, 300, 92, 284, "#7c7c74");
  disc(ctx, 92, 311, 6, "#fff3b0");

  // Koi in the pond (difference: extra-koi).
  const koi = (x, y, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    tri(ctx, x - 18, y, x - 30, y - 8, x - 30, y + 8, colour);
    disc(ctx, x + 12, y - 2, 2.4, "#333333");
  };
  koi(250, 486, "#ff8c42");
  koi(360, 500, "#ffffff");
  if (right) koi(430, 448, "#e94f6a");

  // Paper boat (difference: petal-boat).
  tri(ctx, 150, 478, 202, 478, 176, 452, right ? "#f5b921" : "#ffffff");
  tri(ctx, 150, 478, 176, 452, 176, 478, right ? "#d99a06" : "#e8e8e8");
  petals(ctx, "#ffb7cd", [[120, 180, 7], [210, 240, 6], [420, 210, 7], [520, 260, 6], [80, 420, 6], [540, 430, 7], [300, 150, 5], [380, 380, 6]]);
  petals(ctx, "#ff9ebb", [[170, 130, 5], [460, 330, 5], [240, 420, 5]]);
  // Bushes, flower beds and grass tufts fill the garden foreground.
  blob(ctx, 52, 402, 20, "#7bc96f");
  blob(ctx, 560, 404, 22, "#7bc96f");
  blob(ctx, 210, 392, 16, "#8fd07e");
  for (const [fx, fy, fc] of [[40, 522, "#ff7d9c"], [90, 528, "#ffd93b"], [150, 520, "#ff7d9c"], [470, 524, "#ffd93b"], [530, 518, "#ff7d9c"], [570, 528, "#ffffff"]]) {
    disc(ctx, fx, fy, 5, fc);
    disc(ctx, fx, fy, 2, "#fff3b0");
  }
  ctx.strokeStyle = "#5da854";
  ctx.lineWidth = 2;
  for (const gx of [30, 250, 330, 420, 580]) {
    ctx.beginPath();
    ctx.moveTo(gx, 400);
    ctx.lineTo(gx - 4, 386);
    ctx.moveTo(gx + 5, 400);
    ctx.lineTo(gx + 9, 388);
    ctx.stroke();
  }
}

/* ---------------- Level 2: Summer Beach Market ---------------- */

function drawBeachMarket(ctx, side) {
  const right = side === "R";
  sky(ctx, "#aee7ff", "#e8fbff");
  disc(ctx, 528, 70, 32, "#ffd93b");
  disc(ctx, 528, 70, 46, "rgba(255,217,59,0.3)");
  blob(ctx, 120, 66, 20, "#ffffff");
  blob(ctx, 330, 48, 16, "#ffffff");
  crane(ctx, 210, 110, 1, "#ffffff");

  // Sea and boat.
  rect(ctx, 0, 190, SCENE_W, 120, "#37b6d9");
  ctx.fillStyle = "#7fd8ef";
  for (let i = 0; i < 6; i++) ctx.fillRect(20 + i * 100, 216 + (i % 2) * 22, 52, 6);
  tri(ctx, 420, 250, 486, 250, 452, 268, "#8a5a44");
  line(ctx, 452, 250, 452, 176, "#6b4a2f", 4);
  tri(ctx, 452, 180, 452, 246, 492, 246, "#ffffff");
  // Sail band (difference: sail-band).
  rect(ctx, 452, 196, 26, 14, right ? "#2fbfae" : "#e94f6a");
  tri(ctx, 452, 186, 452, 246, 424, 246, "#ffe9a8");

  // Sand.
  rect(ctx, 0, 310, SCENE_W, 230, "#ffe9b0");
  ctx.fillStyle = "#ffdf8a";
  for (let i = 0; i < 5; i++) ctx.fillRect(30 + i * 120, 340 + (i % 2) * 60, 70, 8);

  // Market stall with bunting.
  rect(ctx, 260, 330, 120, 80, "#fff4d6");
  rect(ctx, 252, 316, 136, 16, "#e94f6a");
  for (let i = 0; i < 6; i++) rect(ctx, 258 + i * 22, 316, 10, 16, "#ffffff");
  rect(ctx, 282, 356, 76, 34, "#ffb347");
  disc(ctx, 300, 366, 8, "#e94f6a");
  disc(ctx, 322, 366, 8, "#ffd93b");
  disc(ctx, 344, 366, 8, "#7bc96f");
  line(ctx, 240, 262, 400, 262, "#6b4a2f", 2);
  const flagColours = ["#e94f6a", "#ffd93b", "#37b6d9", "#7bc96f", "#ff8c42"];
  for (let i = 0; i < 5; i++) {
    // Bunting flag (difference: stall-flag at index 2).
    if (right && i === 2) continue;
    tri(ctx, 252 + i * 30, 262, 276 + i * 30, 262, 264 + i * 30, 282, flagColours[i]);
  }
  line(ctx, 318, 262, 318, 268, "#6b4a2f", 1);

  // Umbrella (difference: umbrella-stripe).
  line(ctx, 128, 300, 140, 420, "#6b4a2f", 5);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(128, 300, 62, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#37b6d9";
  ctx.beginPath();
  ctx.moveTo(128, 300);
  ctx.arc(128, 300, 62, Math.PI * 1.3, Math.PI * 1.55);
  ctx.fill();
  ctx.fillStyle = right ? "#ffffff" : "#e94f6a";
  ctx.beginPath();
  ctx.moveTo(128, 300);
  ctx.arc(128, 300, 62, Math.PI * 1.55, Math.PI * 1.8);
  ctx.fill();

  // Ice-cream sign (difference: sign-scoop).
  rect(ctx, 208, 380, 36, 44, "#fff4d6");
  tri(ctx, 216, 392, 236, 392, 226, 416, "#d99a06");
  disc(ctx, 226, 384, 12, right ? "#5fd68b" : "#ff9ebb");
  disc(ctx, 226, 356, 4, "#e94f6a");

  // Towel and bucket (difference: lost-bucket).
  rect(ctx, 40, 470, 110, 44, "#37b6d9");
  rect(ctx, 40, 482, 110, 8, "#ffffff");
  if (!right) {
    rect(ctx, 54, 440, 24, 22, "#e94f6a");
    ctx.strokeStyle = "#b03a3a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(66, 442, 12, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Shells and crabs (difference: extra-crab).
  const crab = (x, y) => {
    disc(ctx, x, y, 12, "#ff6b4a");
    disc(ctx, x - 16, y - 6, 6, "#ff6b4a");
    disc(ctx, x + 16, y - 6, 6, "#ff6b4a");
    disc(ctx, x - 4, y - 8, 2, "#333333");
    disc(ctx, x + 4, y - 8, 2, "#333333");
  };
  crab(430, 492);
  if (right) crab(512, 466);
  disc(ctx, 470, 470, 7, "#ffb7cd");
  disc(ctx, 540, 500, 6, "#ffffff");
  disc(ctx, 180, 500, 6, "#ffb7cd");
  // Sandcastle.
  rect(ctx, 480, 380, 52, 40, "#f5cf7a");
  rect(ctx, 496, 362, 20, 20, "#f5cf7a");
  tri(ctx, 506, 340, 528, 348, 506, 356, "#e94f6a");
  // Beach ball, starfish, shells and footprints fill the sand.
  disc(ctx, 382, 472, 17, "#ffffff");
  ctx.fillStyle = "#e94f6a";
  ctx.beginPath();
  ctx.moveTo(382, 472);
  ctx.arc(382, 472, 17, -0.4, 0.9);
  ctx.fill();
  ctx.fillStyle = "#37b6d9";
  ctx.beginPath();
  ctx.moveTo(382, 472);
  ctx.arc(382, 472, 17, 2.2, 3.4);
  ctx.fill();
  ctx.fillStyle = "#ff8c42";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(302 + Math.cos(a) * 15, 502 + Math.sin(a) * 15);
    ctx.lineTo(302 + Math.cos(a2) * 7, 502 + Math.sin(a2) * 7);
  }
  ctx.closePath();
  ctx.fill();
  disc(ctx, 172, 442, 7, "#ffb7cd");
  disc(ctx, 196, 452, 5, "#ffffff");
  disc(ctx, 240, 472, 5, "#e8c88a");
  disc(ctx, 262, 484, 5, "#e8c88a");
  disc(ctx, 240, 496, 5, "#e8c88a");
}

/* ---------------- Level 3: Maple Tea House ---------------- */

function drawMapleTeaHouse(ctx, side) {
  const right = side === "R";
  sky(ctx, "#ffd9a0", "#fff1d6");
  disc(ctx, 84, 76, 30, "#ff9e4f");
  blob(ctx, 470, 64, 20, "#fff6e8");
  crane(ctx, 240, 84, 1, "#fff6e8");
  crane(ctx, 520, 130, 0.8, "#ffd9a0");

  rect(ctx, 0, 360, SCENE_W, 180, "#d9a05b");
  ctx.fillStyle = "#c98d45";
  for (let i = 0; i < 4; i++) ctx.fillRect(0, 380 + i * 40, SCENE_W, 6);

  // Tea house.
  rect(ctx, 240, 210, 220, 150, "#f7ead2");
  // Roof with tile patch (difference: roof-tile).
  tri(ctx, 220, 212, 480, 212, 350, 140, "#7a4a35");
  rect(ctx, 286, 156, 28, 20, right ? "#a06a4a" : "#5d3b2e");
  rect(ctx, 330, 150, 28, 20, "#5d3b2e");
  rect(ctx, 374, 156, 28, 20, "#5d3b2e");
  // Windows (difference: window-light).
  rect(ctx, 262, 240, 44, 48, "#ffd98a");
  rect(ctx, 346, 230, 44, 48, right ? "#4a3b2e" : "#ffd98a");
  rect(ctx, 404, 240, 40, 48, "#ffd98a");
  line(ctx, 368, 230, 368, 278, "#7a4a35", 3);
  line(ctx, 346, 254, 390, 254, "#7a4a35", 3);
  rect(ctx, 300, 300, 40, 60, "#8a5a44");
  disc(ctx, 332, 332, 3, "#ffd98a");
  // Sign board.
  rect(ctx, 470, 226, 30, 64, "#7a4a35");
  disc(ctx, 485, 246, 7, "#ffd98a");
  disc(ctx, 485, 270, 7, "#ffd98a");

  // Maple trees.
  const maple = (tx, ty, s, mainColour) => {
    line(ctx, tx, ty + 70 * s, tx, ty - 20 * s, "#6b4a2f", 8 * s);
    blob(ctx, tx - 28 * s, ty - 40 * s, 28 * s, mainColour);
    blob(ctx, tx + 28 * s, ty - 44 * s, 30 * s, mainColour);
    blob(ctx, tx, ty - 68 * s, 32 * s, mainColour);
  };
  maple(108, 220, 1, "#e94f3d");
  // Maple cluster (difference: maple-cluster).
  blob(ctx, 108, 150, 24, right ? "#f5b921" : "#e94f3d");
  maple(540, 250, 0.85, "#d95f2e");

  // Hanging lantern (difference: paper-lantern).
  line(ctx, 528, 252, 528, 286, "#6b4a2f", 2);
  if (!right) {
    ctx.fillStyle = "#ffb347";
    ctx.beginPath();
    ctx.ellipse(528, 304, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, 528, 304, 5, "#fff3b0");
  }

  // Low table, kettle and cups.
  rect(ctx, 410, 404, 110, 10, "#7a4a35");
  rect(ctx, 424, 414, 8, 22, "#7a4a35");
  rect(ctx, 498, 414, 8, 22, "#7a4a35");
  disc(ctx, 412, 392, 14, "#4a4a52");
  rect(ctx, 404, 376, 16, 6, "#4a4a52");
  // Kettle steam (difference: kettle-steam).
  if (!right) {
    ctx.strokeStyle = "rgba(122,90,60,0.65)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(412, 368);
    ctx.bezierCurveTo(404, 352, 420, 344, 412, 328);
    ctx.stroke();
  }
  // Teacups (difference: missing-cup at 452,392).
  const teacup = (x, y) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a2e";
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 12, y, 4, -1.2, 1.2);
    ctx.stroke();
  };
  teacup(482, 392);
  if (!right) teacup(452, 392);

  // Stepping stones (difference: stepping-stone).
  const stone = (x, y) => {
    ctx.fillStyle = "#b8a88f";
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  stone(120, 500);
  stone(right ? 232 : 196, 472);
  stone(280, 502);
  // Fence, bushes, bench and leaf piles fill the tea-house yard.
  for (let i = 0; i < 5; i++) rect(ctx, 24 + i * 30, 420, 9, 30, "#8a5a44");
  rect(ctx, 18, 430, 150, 6, "#8a5a44");
  blob(ctx, 66, 402, 18, "#c96f3d");
  blob(ctx, 562, 444, 20, "#c96f3d");
  blob(ctx, 520, 486, 16, "#d98a4a");
  rect(ctx, 52, 466, 74, 8, "#7a4a35");
  rect(ctx, 60, 474, 7, 16, "#7a4a35");
  rect(ctx, 112, 474, 7, 16, "#7a4a35");
  ctx.fillStyle = "#e94f3d";
  ctx.beginPath();
  ctx.ellipse(348, 490, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f5b921";
  ctx.beginPath();
  ctx.ellipse(160, 410, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  petals(ctx, "#e94f3d", [[60, 320, 6], [180, 300, 5], [520, 360, 6], [90, 440, 5], [560, 470, 6], [330, 470, 5]]);
  petals(ctx, "#f5b921", [[150, 380, 5], [470, 330, 5], [240, 440, 5]]);
}

/* ---------------- Level 4: Snow-Lit Town ---------------- */

function drawSnowTown(ctx, side) {
  const right = side === "R";
  sky(ctx, "#1d2a52", "#3a4a7a");
  // Stars.
  ctx.fillStyle = "#ffffff";
  const stars = [[40, 40], [120, 90], [200, 36], [300, 70], [380, 30], [440, 110], [560, 160], [80, 150], [260, 130], [520, 40]];
  for (const [x, y] of stars) disc(ctx, x, y, 2, "#ffffff");
  // Moon (difference: moon-phase).
  disc(ctx, 500, 86, 30, "#f7ead2");
  if (right) disc(ctx, 514, 78, 26, "#232f5c");
  crane(ctx, 180, 100, 1, "#dfe8ff");

  rect(ctx, 0, 380, SCENE_W, 160, "#eef3ff");
  ctx.fillStyle = "#dfe8ff";
  for (let i = 0; i < 4; i++) ctx.fillRect(20 + i * 150, 420 + (i % 2) * 40, 90, 8);

  // Cottages.
  const cottage = (x, w, wall, roof, doorColour) => {
    rect(ctx, x, 300, w, 90, wall);
    tri(ctx, x - 10, 302, x + w + 10, 302, x + w / 2, 252, roof);
    rect(ctx, x + w / 2 - 13, 340, 26, 50, doorColour);
    disc(ctx, x + w / 2 + 7, 366, 3, "#ffd98a");
  };
  cottage(110, 110, "#8a6a52", "#5d3b2e", "#b03a3a");
  cottage(270, 120, "#7a5c46", "#4a3b2e", "#3d7a52");
  cottage(470, 110, "#8a6a52", "#5d3b2e", right ? "#3d7a52" : "#b03a3a");
  // Windows (difference: warm-window).
  rect(ctx, 132, 320, 26, 26, right ? "#7fd8ef" : "#ffd98a");
  rect(ctx, 176, 320, 26, 26, "#ffd98a");
  rect(ctx, 296, 320, 26, 26, "#ffd98a");
  rect(ctx, 344, 320, 26, 26, "#ffd98a");
  rect(ctx, 492, 320, 26, 26, "#ffd98a");
  // Chimney smoke (difference: chimney-smoke).
  rect(ctx, 238, 256, 16, 30, "#6b4a2f");
  if (!right) {
    blob(ctx, 246, 238, 12, "rgba(255,255,255,0.85)");
    blob(ctx, 252, 216, 9, "rgba(255,255,255,0.7)");
  }

  // Pine tree with star (difference: pine-star).
  tri(ctx, 40, 300, 112, 300, 76, 220, "#2e6b4f");
  tri(ctx, 48, 252, 104, 252, 76, 188, "#357a59");
  tri(ctx, 56, 212, 96, 212, 76, 164, "#2e6b4f");
  rect(ctx, 70, 300, 12, 20, "#6b4a2f");
  if (!right) disc(ctx, 76, 168, 9, "#ffd93b");
  disc(ctx, 66, 240, 4, "#e94f6a");
  disc(ctx, 88, 266, 4, "#ffd93b");
  disc(ctx, 76, 284, 4, "#7fd8ef");

  // Street lamps (difference: lamp-out).
  const lamp = (x, lit) => {
    line(ctx, x, 392, x, 326, "#2b2b33", 5);
    disc(ctx, x, 318, 10, lit ? "#ffd98a" : "#4a4a52");
    if (lit) disc(ctx, x, 318, 20, "rgba(255,217,138,0.25)");
  };
  lamp(452, !right);
  lamp(230, true);
  lamp(560, true);

  // Snowman (difference: snowman-scarf).
  disc(ctx, 330, 462, 30, "#ffffff");
  disc(ctx, 330, 418, 20, "#ffffff");
  rect(ctx, 312, 428, 36, 10, right ? "#37b6d9" : "#e94f6a");
  disc(ctx, 324, 414, 2.4, "#333333");
  disc(ctx, 336, 414, 2.4, "#333333");
  tri(ctx, 330, 418, 346, 422, 330, 424, "#ff8c42");
  line(ctx, 312, 440, 288, 424, "#6b4a2f", 3);
  line(ctx, 348, 440, 372, 424, "#6b4a2f", 3);

  // Fence and snowballs (difference: extra-snowball).
  for (let i = 0; i < 5; i++) rect(ctx, 30 + i * 26, 452, 8, 34, "#8a6a52");
  rect(ctx, 24, 464, 140, 6, "#8a6a52");
  disc(ctx, 180, 486, 10, "#ffffff");
  if (right) { disc(ctx, 104, 478, 14, "#bcd2f5"); disc(ctx, 104, 478, 11, "#ffffff"); }
  disc(ctx, 520, 490, 10, "#ffffff");
  // Sled, footprints, snow piles and a small pine fill the snowfield.
  rect(ctx, 414, 482, 64, 7, "#b03a3a");
  line(ctx, 420, 489, 414, 500, "#8a5a44", 3);
  line(ctx, 470, 489, 476, 500, "#8a5a44", 3);
  rect(ctx, 434, 466, 26, 16, "#e94f6a");
  disc(ctx, 222, 500, 5, "#c9d8f5");
  disc(ctx, 244, 512, 5, "#c9d8f5");
  disc(ctx, 222, 524, 5, "#c9d8f5");
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(70, 526, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(512, 526, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  tri(ctx, 556, 452, 596, 452, 576, 404, "#2e6b4f");
  tri(ctx, 562, 424, 590, 424, 576, 388, "#357a59");
  disc(ctx, 570, 432, 3.5, "#ffd93b");
  disc(ctx, 582, 442, 3.5, "#e94f6a");
  petals(ctx, "#ffffff", [[140, 200, 4], [400, 180, 4], [90, 360, 4], [480, 420, 4], [300, 140, 3]]);
}

const PAINTERS = [drawSakuraGarden, drawBeachMarket, drawMapleTeaHouse, drawSnowTown];

export function drawScene(ctx, levelIndex, side) {
  PAINTERS[levelIndex](ctx, side);
}

export function renderSceneToCanvas(levelIndex, side) {
  const canvas = document.createElement("canvas");
  canvas.width = SCENE_W;
  canvas.height = SCENE_H;
  drawScene(canvas.getContext("2d"), levelIndex, side);
  return canvas;
}
