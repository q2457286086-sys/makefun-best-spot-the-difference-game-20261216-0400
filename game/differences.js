// differences.js — the four paper-season levels and every hidden difference.
// Each difference is a circle in scene space (600 x 540): a click inside the
// radius on either panel counts as a find. `kind` names how the right panel
// changes the left panel's drawing at that spot; scenes.js renders both.

export const SCENE_W = 600;
export const SCENE_H = 540;

export const LEVELS = [
  {
    id: "sakura-garden",
    name: "Level 1 · Sakura Garden",
    season: "Spring",
    timeLimit: 150,
    differences: [
      { id: "lantern-glow", x: 92, y: 318, r: 30, kind: "recolour", label: "Stone lantern glows teal instead of rose" },
      { id: "extra-koi", x: 430, y: 448, r: 32, kind: "added", label: "A third koi swims in the pond" },
      { id: "blossom-gap", x: 478, y: 200, r: 34, kind: "recolour", label: "A blossom cluster turned pale on the right tree" },
      { id: "bridge-flag", x: 310, y: 310, r: 28, kind: "missing", label: "The small flag on the bridge rail is missing" },
      { id: "petal-boat", x: 176, y: 470, r: 30, kind: "recolour", label: "The paper boat on the pond turned gold" },
    ],
  },
  {
    id: "beach-market",
    name: "Level 2 · Summer Beach Market",
    season: "Summer",
    timeLimit: 170,
    differences: [
      { id: "umbrella-stripe", x: 136, y: 284, r: 50, kind: "recolour", label: "The beach umbrella lost its red stripe" },
      { id: "sail-band", x: 464, y: 203, r: 30, kind: "recolour", label: "The boat sail band changed colour" },
      { id: "stall-flag", x: 324, y: 270, r: 28, kind: "missing", label: "A bunting flag over the stall is missing" },
      { id: "extra-crab", x: 512, y: 466, r: 30, kind: "added", label: "An extra crab sits by the shells" },
      { id: "sign-scoop", x: 226, y: 384, r: 28, kind: "recolour", label: "The ice-cream sign scoop turned mint" },
      { id: "lost-bucket", x: 66, y: 452, r: 28, kind: "missing", label: "The sand bucket by the towel is gone" },
    ],
  },
  {
    id: "maple-teahouse",
    name: "Level 3 · Maple Tea House",
    season: "Autumn",
    timeLimit: 190,
    differences: [
      { id: "window-light", x: 368, y: 252, r: 30, kind: "recolour", label: "One tea-house window went dark" },
      { id: "maple-cluster", x: 108, y: 150, r: 34, kind: "recolour", label: "A maple cluster turned gold instead of red" },
      { id: "missing-cup", x: 452, y: 392, r: 28, kind: "missing", label: "A teacup vanished from the low table" },
      { id: "roof-tile", x: 300, y: 168, r: 30, kind: "recolour", label: "A patch of roof tiles changed shade" },
      { id: "paper-lantern", x: 528, y: 300, r: 30, kind: "missing", label: "The hanging paper lantern is missing" },
      { id: "stepping-stone", x: 214, y: 472, r: 36, kind: "moved", label: "A stepping stone slid sideways" },
      { id: "kettle-steam", x: 412, y: 338, r: 26, kind: "missing", label: "Steam stopped rising from the kettle" },
    ],
  },
  {
    id: "snow-town",
    name: "Level 4 · Snow-Lit Town",
    season: "Winter",
    timeLimit: 210,
    differences: [
      { id: "moon-phase", x: 500, y: 86, r: 32, kind: "recolour", label: "The moon is a crescent instead of full" },
      { id: "warm-window", x: 145, y: 333, r: 28, kind: "recolour", label: "A cottage window glows blue instead of warm" },
      { id: "snowman-scarf", x: 330, y: 433, r: 30, kind: "recolour", label: "The snowman's scarf changed colour" },
      { id: "pine-star", x: 76, y: 168, r: 28, kind: "missing", label: "The star on the pine tree is gone" },
      { id: "lamp-out", x: 452, y: 318, r: 30, kind: "missing", label: "One street lamp went out" },
      { id: "chimney-smoke", x: 246, y: 232, r: 28, kind: "missing", label: "Chimney smoke stopped drifting" },
      { id: "red-door", x: 525, y: 365, r: 28, kind: "recolour", label: "The far cottage door turned green" },
      { id: "extra-snowball", x: 104, y: 478, r: 28, kind: "added", label: "An extra snowball rests by the fence" },
    ],
  },
];

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}

export function findDifferenceAt(level, x, y) {
  for (const diff of level.differences) {
    const dx = x - diff.x;
    const dy = y - diff.y;
    if (dx * dx + dy * dy <= diff.r * diff.r) return diff;
  }
  return null;
}
