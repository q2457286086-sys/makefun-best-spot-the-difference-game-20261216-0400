// game.js — Paper Cranes state machine, input, scoring and rendering.
// One 1280x720 canvas: a header with the remaining counter and timer, the
// two scene panels side by side, and a footer with Hint / Pause / Restart.
// Screens: title, playing, paused, levelComplete, timeUp, gameComplete.

import { LEVELS, SCENE_W, SCENE_H, findDifferenceAt } from "./differences.js";
import { drawScene, renderSceneToCanvas } from "./scenes.js";
import * as sound from "./audio.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;

const PANEL_Y = 92;
const LEFT_X = 24;
const RIGHT_X = 656;
const FOOTER_Y = 648;

const SCORE_FIND = 100;
const SCORE_WRONG = -20;
const SCORE_HINT = -40;
const WRONG_TIME_PENALTY = 5;
const HINT_COOLDOWN = 12;

export function createGame(canvas) {
  const ctx = canvas.getContext("2d");
  const state = {
    screen: "title",
    levelIndex: 0,
    found: new Set(),
    score: 0,
    levelScore: 0,
    timeLeft: 0,
    elapsed: 0,
    totalElapsed: 0,
    hintId: null,
    hintUntil: 0,
    hintReadyAt: 0,
    wrongFlash: null,
    particles: [],
    crosshair: { x: 300, y: 270, side: "L", visible: false },
    lastFoundAt: {},
    message: "",
    unlocked: 1,
    bestScore: 0,
  };
  let lastTick = performance.now();

  const level = () => LEVELS[state.levelIndex];
  const remaining = () => level().differences.length - state.found.size;

  function startLevel(index) {
    state.levelIndex = index;
    state.found = new Set();
    state.levelScore = 0;
    state.timeLeft = level().timeLimit;
    state.elapsed = 0;
    state.hintId = null;
    state.hintReadyAt = 0;
    state.wrongFlash = null;
    state.particles = [];
    state.lastFoundAt = {};
    state.crosshair = { x: 300, y: 270, side: "L", visible: false };
    state.screen = "playing";
    state.message = level().name + " — find " + level().differences.length + " differences";
  }

  function restartLevel() {
    // Anti-farm: restarting hands back every point this level earned.
    state.score -= state.levelScore;
    startLevel(state.levelIndex);
    sound.playClick();
  }

  function completeLevel() {
    const bonus = Math.ceil(state.timeLeft) * 2;
    state.score += bonus;
    state.levelScore += bonus;
    state.unlocked = Math.max(state.unlocked, state.levelIndex + 2);
    if (state.levelIndex === LEVELS.length - 1) {
      state.screen = "gameComplete";
      state.bestScore = Math.max(state.bestScore, state.score);
      sound.playGameWin();
    } else {
      state.screen = "levelComplete";
      sound.playLevelWin();
    }
  }

  function spawnParticles(x, y, side) {
    const px = (side === "L" ? LEFT_X : RIGHT_X) + x;
    const py = PANEL_Y + y;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      state.particles.push({
        x: px, y: py,
        vx: Math.cos(a) * (40 + (i % 3) * 22),
        vy: Math.sin(a) * (40 + (i % 3) * 22) - 18,
        life: 0.55, maxLife: 0.55,
        colour: i % 2 ? "#ffd93b" : "#ff7d9c",
      });
    }
  }

  function trySpot(x, y, side) {
    if (state.screen !== "playing") return "ignored";
    const diff = findDifferenceAt(level(), x, y);
    if (diff && !state.found.has(diff.id)) {
      state.found.add(diff.id);
      state.lastFoundAt[diff.id] = performance.now();
      state.score += SCORE_FIND;
      state.levelScore += SCORE_FIND;
      if (state.hintId === diff.id) state.hintId = null;
      spawnParticles(diff.x, diff.y, "L");
      spawnParticles(diff.x, diff.y, "R");
      state.message = "Found: " + diff.label;
      sound.playFind();
      if (remaining() === 0) completeLevel();
      return "found";
    }
    if (diff) {
      state.message = "Already found that one.";
      return "already";
    }
    state.score += SCORE_WRONG;
    state.levelScore += SCORE_WRONG;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.wrongFlash = { x, y, side, until: performance.now() + 450 };
    state.message = "Not there — " + WRONG_TIME_PENALTY + " seconds lost.";
    sound.playWrong();
    if (state.timeLeft <= 0) timeUp();
    return "wrong";
  }

  function timeUp() {
    state.screen = "timeUp";
    sound.playTimeUp();
  }

  function useHint() {
    if (state.screen !== "playing") return false;
    const now = performance.now() / 1000;
    if (now < state.hintReadyAt) return false;
    const unfound = level().differences.filter((d) => !state.found.has(d.id));
    if (!unfound.length) return false;
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    state.hintId = pick.id;
    state.hintUntil = performance.now() + 2400;
    state.hintReadyAt = now + HINT_COOLDOWN;
    state.score += SCORE_HINT;
    state.levelScore += SCORE_HINT;
    state.message = "Hint: look near the glowing ring (" + SCORE_HINT + " pts).";
    sound.playHint();
    return true;
  }

  function togglePause() {
    if (state.screen === "playing") {
      state.screen = "paused";
      sound.playClick();
    } else if (state.screen === "paused") {
      state.screen = "playing";
      sound.playClick();
    }
  }

  function panelAt(px, py) {
    if (py < PANEL_Y || py > PANEL_Y + SCENE_H) return null;
    if (px >= LEFT_X && px < LEFT_X + SCENE_W) return { side: "L", x: px - LEFT_X, y: py - PANEL_Y };
    if (px >= RIGHT_X && px < RIGHT_X + SCENE_W) return { side: "R", x: px - RIGHT_X, y: py - PANEL_Y };
    return null;
  }

  const buttons = [
    { id: "hint", x: 24, y: FOOTER_Y, w: 170, h: 44, label: "Hint (H)" },
    { id: "pause", x: 210, y: FOOTER_Y, w: 170, h: 44, label: "Pause (P)" },
    { id: "restart", x: 396, y: FOOTER_Y, w: 190, h: 44, label: "Restart (R)" },
    { id: "menu", x: 602, y: FOOTER_Y, w: 170, h: 44, label: "Menu" },
    { id: "mute", x: 1090, y: FOOTER_Y, w: 166, h: 44, label: "Sound: On" },
  ];

  function pressButton(id) {
    if (id === "hint") useHint();
    else if (id === "pause") togglePause();
    else if (id === "restart") restartLevel();
    else if (id === "menu") {
      // Leaving mid-level refunds this level's points, like restartLevel,
      // so re-entering cannot farm the same finds twice.
      if (state.screen === "playing" || state.screen === "paused") {
        state.score -= state.levelScore;
        state.levelScore = 0;
      }
      state.screen = "title";
      sound.playClick();
    }
    else if (id === "mute") {
      sound.setMuted(!sound.isMuted());
      buttons.find((b) => b.id === "mute").label = sound.isMuted() ? "Sound: Off" : "Sound: On";
    }
  }

  function handlePointer(px, py) {
    if (state.screen === "title") {
      // Level select rows on the title screen.
      for (let i = 0; i < LEVELS.length; i++) {
        const y = 330 + i * 62;
        if (px >= 360 && px <= 920 && py >= y && py <= y + 50 && i < state.unlocked) {
          startLevel(i);
          sound.playClick();
          return;
        }
      }
      if (px >= 490 && px <= 790 && py >= 600 && py <= 650) startLevel(0);
      return;
    }
    if (state.screen === "levelComplete") {
      if (px >= 490 && px <= 790 && py >= 420 && py <= 472) startLevel(state.levelIndex + 1);
      return;
    }
    if (state.screen === "timeUp") {
      if (px >= 490 && px <= 790 && py >= 420 && py <= 472) restartLevel();
      return;
    }
    if (state.screen === "gameComplete") {
      if (px >= 490 && px <= 790 && py >= 460 && py <= 512) { state.score = 0; startLevel(0); }
      return;
    }
    if (state.screen === "paused") {
      if (px >= 490 && px <= 790 && py >= 340 && py <= 392) togglePause();
      return;
    }
    for (const b of buttons) {
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        pressButton(b.id);
        return;
      }
    }
    const hit = panelAt(px, py);
    if (hit) {
      state.crosshair = { x: hit.x, y: hit.y, side: hit.side, visible: false };
      trySpot(hit.x, hit.y, hit.side);
    }
  }

  function handleKey(key) {
    const ch = state.crosshair;
    const step = 14;
    if (state.screen === "title" && (key === "Enter" || key === " ")) { startLevel(0); return; }
    if (state.screen === "levelComplete" && key === "Enter") { startLevel(state.levelIndex + 1); return; }
    if (state.screen === "timeUp" && key === "Enter") { restartLevel(); return; }
    if (state.screen === "gameComplete" && key === "Enter") { state.score = 0; startLevel(0); return; }
    if (key === "p" || key === "P") { togglePause(); return; }
    if (state.screen !== "playing") return;
    if (key === "h" || key === "H") { useHint(); return; }
    if (key === "r" || key === "R") { restartLevel(); return; }
    if (key === "Tab") {
      ch.side = ch.side === "L" ? "R" : "L";
      ch.visible = true;
      return;
    }
    if (key === "ArrowLeft") { ch.x = Math.max(8, ch.x - step); ch.visible = true; }
    else if (key === "ArrowRight") { ch.x = Math.min(SCENE_W - 8, ch.x + step); ch.visible = true; }
    else if (key === "ArrowUp") { ch.y = Math.max(8, ch.y - step); ch.visible = true; }
    else if (key === "ArrowDown") { ch.y = Math.min(SCENE_H - 8, ch.y + step); ch.visible = true; }
    else if (key === "Enter" || key === " ") trySpot(ch.x, ch.y, ch.side);
  }

  function update(now) {
    const dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    if (state.screen === "playing") {
      state.timeLeft -= dt;
      state.elapsed += dt;
      state.totalElapsed += dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
    }
    state.particles = state.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 130 * dt;
      return p.life > 0;
    });
    if (state.hintId && now > state.hintUntil) state.hintId = null;
  }

  function drawMarkerRing(cx, cy, r, now, foundAt) {
    const pulse = 1 + Math.sin(now / 160) * 0.07;
    const age = foundAt ? Math.min(1, (now - foundAt) / 350) : 1;
    const rr = r * pulse * (0.6 + 0.4 * age);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#e94f6a";
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffd93b";
    ctx.beginPath();
    ctx.arc(cx, cy, rr + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy);
    ctx.lineTo(cx - 2, cy + 6);
    ctx.lineTo(cx + 8, cy - 6);
    ctx.stroke();
  }

  function drawPanel(side, now) {
    const x0 = side === "L" ? LEFT_X : RIGHT_X;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, PANEL_Y, SCENE_W, SCENE_H);
    ctx.clip();
    ctx.translate(x0, PANEL_Y);
    drawScene(ctx, state.levelIndex, side);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, PANEL_Y, SCENE_W, SCENE_H);
    ctx.fillStyle = "rgba(20,16,40,0.75)";
    ctx.fillRect(x0 + 10, PANEL_Y + 10, side === "L" ? 92 : 132, 26);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(side === "L" ? "Original" : "Find changes", x0 + 18, PANEL_Y + 28);
    for (const diff of level().differences) {
      if (state.found.has(diff.id)) {
        drawMarkerRing(x0 + diff.x, PANEL_Y + diff.y, diff.r, now, state.lastFoundAt[diff.id]);
      }
    }
    if (state.hintId) {
      const d = level().differences.find((v) => v.id === state.hintId);
      if (d) {
        const pulse = 1 + Math.sin(now / 110) * 0.18;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#ffd93b";
        ctx.beginPath();
        ctx.arc(x0 + d.x, PANEL_Y + d.y, d.r * 1.5 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x0 + d.x, PANEL_Y + d.y, d.r * 1.5 * pulse + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (state.wrongFlash && state.wrongFlash.side === side && now < state.wrongFlash.until) {
      const w = state.wrongFlash;
      ctx.strokeStyle = "#ff3b30";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0 + w.x - 11, PANEL_Y + w.y - 11);
      ctx.lineTo(x0 + w.x + 11, PANEL_Y + w.y + 11);
      ctx.moveTo(x0 + w.x + 11, PANEL_Y + w.y - 11);
      ctx.lineTo(x0 + w.x - 11, PANEL_Y + w.y + 11);
      ctx.stroke();
    }
    if (state.crosshair.visible && state.crosshair.side === side && state.screen === "playing") {
      const cx = x0 + state.crosshair.x;
      const cy = PANEL_Y + state.crosshair.y;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 24, cy);
      ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 24);
      ctx.stroke();
    }
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function drawHud(now) {
    ctx.fillStyle = "#241b3f";
    ctx.fillRect(0, 0, VIEW_W, 80);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffd7e6";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("Paper Cranes: Spot the Difference", 24, 34);
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillStyle = "#cdbcf5";
    ctx.fillText(level().name + " · " + level().season, 24, 60);
    // Big remaining counter.
    ctx.fillStyle = "#ffd93b";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(remaining() + " to find", 640, 38);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillStyle = "#cdbcf5";
    ctx.fillText(state.found.size + " of " + level().differences.length + " found", 640, 62);
    // Timer with urgency colour.
    ctx.textAlign = "right";
    ctx.fillStyle = state.timeLeft <= 20 && state.screen === "playing" ? "#ff6b6b" : "#ffffff";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText(fmtTime(state.timeLeft), 1256, 38);
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillStyle = "#cdbcf5";
    ctx.fillText("Score " + state.score, 1256, 62);
    // Time bar.
    const frac = Math.max(0, state.timeLeft / level().timeLimit);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(24, 70, 1232, 6);
    ctx.fillStyle = frac < 0.15 ? "#ff6b6b" : "#7bc96f";
    ctx.fillRect(24, 70, 1232 * frac, 6);
  }

  function drawFooter() {
    ctx.fillStyle = "#241b3f";
    ctx.fillRect(0, 640, VIEW_W, 80);
    for (const b of buttons) {
      ctx.fillStyle = "#3a2d63";
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 28);
    }
    ctx.fillStyle = "#e8defc";
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "left";
    const msg = state.message.length > 42 ? state.message.slice(0, 42) + "…" : state.message;
    ctx.fillText(msg, 788, 668);
    ctx.fillStyle = "#a794d6";
    ctx.fillText("Click either picture · Arrows + Enter", 788, 688);
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawTitle(now) {
    ctx.fillStyle = "#241b3f";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Preview strip: level 1 scene behind the title art.
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(340, 96, 600, 228, 16);
    ctx.clip();
    ctx.globalAlpha = 0.55;
    ctx.translate(340, 96);
    ctx.scale(1, 0.42);
    drawScene(ctx, 0, "L");
    ctx.restore();
    ctx.fillStyle = "rgba(36,27,63,0.55)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd7e6";
    ctx.font = "bold 54px system-ui, sans-serif";
    ctx.fillText("Paper Cranes", 640, 150);
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillStyle = "#ffd93b";
    ctx.fillText("Spot the Difference", 640, 196);
    ctx.font = "17px system-ui, sans-serif";
    ctx.fillStyle = "#e8defc";
    ctx.fillText("Four paper seasons. Two pictures. Find every change before the clock runs out.", 640, 232);
    ctx.fillText("Wrong taps cost 5 seconds · Hints cost points · Restart refunds the level score", 640, 258);
    for (let i = 0; i < LEVELS.length; i++) {
      const y = 330 + i * 62;
      const locked = i >= state.unlocked;
      ctx.fillStyle = locked ? "#2e2650" : "#3a2d63";
      ctx.beginPath();
      ctx.roundRect(360, y, 560, 50, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.stroke();
      ctx.fillStyle = locked ? "#8f84b8" : "#ffffff";
      ctx.font = "bold 17px system-ui, sans-serif";
      ctx.fillText(LEVELS[i].name + " — " + LEVELS[i].differences.length + " differences" + (locked ? " (locked)" : ""), 640, y + 32);
    }
    ctx.fillStyle = "#e94f6a";
    ctx.beginPath();
    ctx.roundRect(490, 600, 300, 50, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.fillText("Start · Level 1", 640, 633);
  }

  function drawOverlayPanel(title, lines, buttonLabel, buttonY) {
    ctx.fillStyle = "rgba(20,14,40,0.82)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#3a2d63";
    ctx.beginPath();
    ctx.roundRect(390, 220, 500, 300, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd93b";
    ctx.font = "bold 34px system-ui, sans-serif";
    ctx.fillText(title, 640, 280);
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px system-ui, sans-serif";
    lines.forEach((line, i) => ctx.fillText(line, 640, 322 + i * 30));
    ctx.fillStyle = "#e94f6a";
    ctx.beginPath();
    ctx.roundRect(490, buttonY, 300, 52, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText(buttonLabel, 640, buttonY + 34);
  }

  function render(now) {
    ctx.fillStyle = "#1b1630";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (state.screen === "title") {
      drawTitle(now);
      return;
    }
    drawHud(now);
    drawPanel("L", now);
    drawPanel("R", now);
    drawParticles();
    drawFooter();
    if (state.screen === "paused") {
      // Opaque cover so pausing cannot be used to study the panels.
      ctx.fillStyle = "rgba(20,14,40,1)";
      ctx.fillRect(LEFT_X, PANEL_Y, SCENE_W, SCENE_H);
      ctx.fillRect(RIGHT_X, PANEL_Y, SCENE_W, SCENE_H);
      drawOverlayPanel("Paused", ["The clock is frozen and the pictures are covered.", "Score " + state.score + " · " + remaining() + " differences left"], "Resume (P)", 340);
    } else if (state.screen === "levelComplete") {
      drawOverlayPanel("Level Complete!", [
        level().name + " cleared with " + fmtTime(state.timeLeft) + " to spare.",
        "Time bonus +" + Math.ceil(state.timeLeft) * 2 + " · Score " + state.score,
      ], "Next Level", 420);
    } else if (state.screen === "timeUp") {
      drawOverlayPanel("Time Up", [
        remaining() + " differences were still hiding in " + level().name + ".",
        "Restarting refunds this level's points.",
      ], "Try Again", 420);
    } else if (state.screen === "gameComplete") {
      drawOverlayPanel("All Seasons Found!", [
        "You spotted all 26 differences across the four paper seasons.",
        "Final score " + state.score + " · Total time " + fmtTime(state.totalElapsed),
      ], "Play Again", 460);
    }
  }

  function frame(now) {
    update(now);
    render(now);
    requestAnimationFrame(frame);
  }

  return {
    state,
    start: () => requestAnimationFrame(frame),
    startLevel,
    restartLevel,
    trySpot,
    useHint,
    togglePause,
    handlePointer,
    handleKey,
    snapshot: () => ({
      screen: state.screen,
      levelIndex: state.levelIndex,
      found: [...state.found],
      remaining: remaining(),
      score: state.score,
      levelScore: state.levelScore,
      timeLeft: state.timeLeft,
      hintId: state.hintId,
      crosshair: { ...state.crosshair },
      unlocked: state.unlocked,
    }),
    diffs: () => level().differences.map((d) => ({ ...d })),
    setTimeLeft: (sec) => { state.timeLeft = sec; },
    setCrosshair: (x, y, side) => { state.crosshair = { x, y, side, visible: true }; },
    panelOrigin: (side) => ({ x: side === "L" ? LEFT_X : RIGHT_X, y: PANEL_Y }),
    renderSceneToCanvas,
  };
}
