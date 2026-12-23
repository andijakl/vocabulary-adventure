// src/main.ts
import * as THREE4 from "three";

// src/vocabData.ts
var MONSTER_SPECIES = {
  slime: {
    id: "slime",
    nodeName: "Monster_Slime",
    name: "Slimy",
    emoji: "\u{1F7E2}",
    rewardCoins: 20,
    description: "A cheerful mint jelly monster who loves to giggle."
  },
  fluff: {
    id: "fluff",
    nodeName: "Monster_Fluff",
    name: "Fluffy",
    emoji: "\u{1F7E3}",
    rewardCoins: 25,
    description: "A cuddly purple puffball with tiny golden horns."
  },
  imp: {
    id: "imp",
    nodeName: "Monster_Imp",
    name: "Sparkle Imp",
    emoji: "\u{1F7E0}",
    rewardCoins: 30,
    description: "A cheeky starry imp who loves playing hide-and-seek."
  }
};
var MONSTER_SPECIES_LIST = [
  MONSTER_SPECIES.slime,
  MONSTER_SPECIES.fluff,
  MONSTER_SPECIES.imp
];
var VOCAB_SPOTS = [
  // ===== LEVEL 1: THE APARTMENT (12 words) =====
  {
    id: "sofa",
    level: 1,
    env: "home",
    modelName: "Furn_sofa",
    icon: "\u{1F6CB}\uFE0F",
    clue: "A soft living room seat for two or more people!",
    acceptedWords: ["sofa", "couch"],
    displayWord: "sofa",
    position: [-2.4, 0, -1.2],
    rotationY: 0,
    peekOffset: [0, 0, -0.75],
    colliderRadius: 1.15,
    zone: "living"
  },
  {
    id: "clock",
    level: 1,
    env: "home",
    modelName: "Furn_clock",
    icon: "\u{1F570}\uFE0F",
    clue: "It stands tall and tells you the time!",
    acceptedWords: ["clock"],
    displayWord: "clock",
    position: [-0.2, 0, -5.5],
    rotationY: 0,
    peekOffset: [0.58, 0, 0.25],
    colliderRadius: 0.55,
    zone: "living"
  },
  {
    id: "mirror",
    level: 1,
    env: "home",
    modelName: "Furn_mirror",
    icon: "\u{1FA9E}",
    clue: "Look into it to see your own reflection!",
    acceptedWords: ["mirror"],
    displayWord: "mirror",
    position: [-7, 0, -1.6],
    rotationY: Math.PI / 2,
    peekOffset: [0.55, 0, 0.55],
    colliderRadius: 0.65,
    zone: "bedroom"
  },
  {
    id: "mat",
    level: 1,
    env: "home",
    modelName: "Furn_mat",
    icon: "\u{1F9F6}",
    clue: "A soft woven cloth lying flat on the floor!",
    acceptedWords: ["mat", "rug"],
    requiredWords: ["mat", "rug"],
    displayWord: "mat / rug",
    position: [-2.4, 0, 1.3],
    rotationY: 0,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.1,
    // walkable!
    zone: "living"
  },
  {
    id: "phone",
    level: 1,
    env: "home",
    modelName: "Furn_phone",
    icon: "\u260E\uFE0F",
    clue: "You use it to call and talk to your friends!",
    acceptedWords: ["phone", "telephone"],
    displayWord: "phone",
    position: [-4.6, 0, -1.3],
    rotationY: 0.2,
    peekOffset: [0.55, 0, 0.35],
    colliderRadius: 0.55,
    zone: "living"
  },
  {
    id: "armchair",
    level: 1,
    env: "home",
    modelName: "Furn_armchair",
    icon: "\u{1FA91}",
    clue: "A comfy single seat with rests for your arms!",
    acceptedWords: ["armchair"],
    displayWord: "armchair",
    position: [0.5, 0, 0.8],
    rotationY: -0.65,
    peekOffset: [0.62, 0, -0.45],
    colliderRadius: 0.78,
    zone: "living"
  },
  {
    id: "lamp",
    level: 1,
    env: "home",
    modelName: "Furn_lamp",
    icon: "\u{1F4A1}",
    clue: "Switch it on to brighten up the room!",
    acceptedWords: ["lamp"],
    displayWord: "lamp",
    position: [1.5, 0, -1.5],
    rotationY: 0,
    peekOffset: [0.45, 0, 0.35],
    colliderRadius: 0.42,
    zone: "living"
  },
  {
    id: "bath",
    level: 1,
    env: "home",
    modelName: "Furn_bath",
    icon: "\u{1F6C1}",
    clue: "Fill it with warm water and bubbles to wash!",
    acceptedWords: ["bath", "bathtub"],
    displayWord: "bath",
    position: [5.2, 0, -4.4],
    rotationY: 0,
    peekOffset: [0, 0.48, 0],
    colliderRadius: 1.05,
    zone: "bathroom"
  },
  {
    id: "bed",
    level: 1,
    env: "home",
    modelName: "Furn_bed",
    icon: "\u{1F6CF}\uFE0F",
    clue: "A cozy place with pillows where you sleep at night!",
    acceptedWords: ["bed"],
    displayWord: "bed",
    position: [-5.6, 0, -4.6],
    rotationY: 0,
    peekOffset: [1.15, 0, 0.4],
    colliderRadius: 1.25,
    zone: "bedroom"
  },
  {
    id: "picture",
    level: 1,
    env: "home",
    modelName: "Furn_picture",
    icon: "\u{1F5BC}\uFE0F",
    clue: "A framed piece of art hanging on the wall!",
    acceptedWords: ["picture", "painting"],
    displayWord: "picture",
    position: [-2.6, 0, -5.4],
    rotationY: 0,
    peekOffset: [0.72, 0, 0.25],
    colliderRadius: 0.72,
    zone: "living"
  },
  {
    id: "table",
    level: 1,
    env: "home",
    modelName: "Furn_table",
    icon: "\u{1F37D}\uFE0F",
    clue: "You gather around it to eat meals or draw!",
    acceptedWords: ["table"],
    displayWord: "table",
    position: [4.2, 0, 2.8],
    rotationY: 0,
    peekOffset: [0, 0, 0.78],
    colliderRadius: 0.95,
    zone: "kitchen"
  },
  {
    id: "television",
    level: 1,
    env: "home",
    modelName: "Furn_television",
    icon: "\u{1F4FA}",
    clue: "A screen where you watch cartoons and movies!",
    acceptedWords: ["television", "tv"],
    requiredWords: ["television", "tv"],
    displayWord: "television / tv",
    position: [-2.4, 0, 4.4],
    rotationY: Math.PI,
    peekOffset: [0, 0, 0.62],
    colliderRadius: 0.82,
    zone: "living"
  },
  // ===== LEVEL 2: NIGHTTIME SCHOOL (12 words) =====
  {
    id: "board",
    level: 2,
    env: "school",
    modelName: "School_board",
    icon: "\u{1F4CB}",
    clue: "The big green surface where you write with chalk!",
    acceptedWords: ["board", "blackboard", "chalkboard"],
    displayWord: "board",
    position: [-0.4, 0, -5.2],
    rotationY: 0,
    peekOffset: [1.35, 0, 0.35],
    colliderRadius: 1.15,
    zone: "school"
  },
  {
    id: "teacher",
    level: 2,
    env: "school",
    modelName: "School_teacher",
    icon: "\u{1F469}\u200D\u{1F3EB}",
    clue: "The friendly grown-up who helps you learn at school!",
    acceptedWords: ["teacher"],
    displayWord: "teacher",
    position: [2.6, 0, -4.2],
    rotationY: -0.35,
    peekOffset: [0.68, 0, 0.35],
    colliderRadius: 0.58,
    zone: "school"
  },
  {
    id: "school_clock",
    level: 2,
    env: "school",
    modelName: "School_clock",
    icon: "\u{1F552}",
    clue: "It ticks on the classroom stand and tells the time!",
    acceptedWords: ["clock"],
    displayWord: "clock",
    position: [-3.8, 0, -5.2],
    rotationY: 0.15,
    peekOffset: [0.65, 0, 0.32],
    colliderRadius: 0.52,
    zone: "school"
  },
  {
    id: "desk",
    level: 2,
    env: "school",
    modelName: "School_desk",
    icon: "\u{1FA91}",
    clue: "Your wooden school table where you sit and write!",
    acceptedWords: ["desk"],
    displayWord: "desk",
    position: [-2.6, 0, -1.1],
    rotationY: 0,
    peekOffset: [0.85, 0, 0.25],
    colliderRadius: 0.88,
    zone: "school"
  },
  {
    id: "pencil",
    level: 2,
    env: "school",
    modelName: "School_pencil",
    icon: "\u270F\uFE0F",
    clue: "A yellow wooden tool you use to write and draw!",
    acceptedWords: ["pencil"],
    displayWord: "pencil",
    position: [0.6, 0, -1.2],
    rotationY: 0.25,
    peekOffset: [0.58, 0, 0.35],
    colliderRadius: 0.52,
    zone: "school"
  },
  {
    id: "ruler_rubber",
    level: 2,
    env: "school",
    modelName: "School_ruler",
    icon: "\u{1F4CF}",
    clue: "Spell BOTH tools shown here: one measures straight lines, one rubs out pencil!",
    acceptedWords: ["ruler", "rubber"],
    requiredWords: ["ruler", "rubber"],
    displayWord: "ruler / rubber",
    position: [-5.6, 0, -1.6],
    rotationY: 0.45,
    peekOffset: [0.75, 0, 0.35],
    colliderRadius: 0.72,
    zone: "school"
  },
  {
    id: "eraser",
    level: 2,
    env: "school",
    modelName: "School_eraser",
    icon: "\u{1F9FD}",
    clue: "A pink and blue block that wipes away pencil mistakes!",
    acceptedWords: ["eraser"],
    displayWord: "eraser",
    position: [-5.4, 0, 2.2],
    rotationY: 0.4,
    peekOffset: [0.68, 0, 0.3],
    colliderRadius: 0.62,
    zone: "school"
  },
  {
    id: "bookcase",
    level: 2,
    env: "school",
    modelName: "School_bookcase",
    icon: "\u{1F4DA}",
    clue: "Tall wooden shelves full of schoolbooks and a globe!",
    acceptedWords: ["bookcase", "bookshelf"],
    displayWord: "bookcase",
    position: [-7.2, 0, -4.4],
    rotationY: Math.PI / 2,
    peekOffset: [0.78, 0, 0.55],
    colliderRadius: 0.82,
    zone: "school"
  },
  {
    id: "computer",
    level: 2,
    env: "school",
    modelName: "School_computer",
    icon: "\u{1F5A5}\uFE0F",
    clue: "A bright screen and tower used for learning and games!",
    acceptedWords: ["computer"],
    displayWord: "computer",
    position: [5.4, 0, -3.4],
    rotationY: -0.45,
    peekOffset: [-0.75, 0, 0.45],
    colliderRadius: 0.82,
    zone: "school"
  },
  {
    id: "keyboard",
    level: 2,
    env: "school",
    modelName: "School_keyboard",
    icon: "\u2328\uFE0F",
    clue: "You press all its letter keys to type words!",
    acceptedWords: ["keyboard"],
    displayWord: "keyboard",
    position: [5.6, 0, 0.2],
    rotationY: -Math.PI / 2,
    peekOffset: [-0.72, 0, 0.4],
    colliderRadius: 0.72,
    zone: "school"
  },
  {
    id: "mouse",
    level: 2,
    env: "school",
    modelName: "School_mouse",
    icon: "\u{1F5B1}\uFE0F",
    clue: "A small computer tool you move and click with your hand!",
    acceptedWords: ["mouse"],
    displayWord: "mouse",
    position: [5.2, 0, 3.6],
    rotationY: -0.6,
    peekOffset: [-0.68, 0, -0.35],
    colliderRadius: 0.62,
    zone: "school"
  },
  {
    id: "classroom",
    level: 2,
    env: "school",
    modelName: "School_classroom",
    icon: "\u{1F3EB}",
    clue: "The room in a school with desks and a board where students learn!",
    acceptedWords: ["classroom"],
    displayWord: "classroom",
    position: [-1.4, 0, 3.8],
    rotationY: Math.PI,
    peekOffset: [0.85, 0, -0.45],
    colliderRadius: 0.85,
    zone: "school"
  },
  // ===== LEVEL 4 (BONUS): MAGIC GARDEN (6 garden words) =====
  {
    id: "tree",
    level: 4,
    env: "home",
    modelName: "Furn_tree",
    icon: "\u{1F333}",
    clue: "A tall green giant with branches in the garden!",
    acceptedWords: ["tree"],
    displayWord: "tree",
    position: [12.4, 0, -3.6],
    rotationY: 0,
    peekOffset: [-0.95, 0, 0.5],
    colliderRadius: 0.75,
    zone: "garden"
  },
  {
    id: "flower",
    level: 4,
    env: "home",
    modelName: "Furn_flower",
    icon: "\u{1F338}",
    clue: "A colorful blooming blossom in the garden!",
    acceptedWords: ["flower", "flowers"],
    displayWord: "flower",
    position: [10.4, 0, 3.6],
    rotationY: 0.25,
    peekOffset: [0, 0, -0.72],
    colliderRadius: 0.72,
    zone: "garden"
  },
  {
    id: "bench",
    level: 4,
    env: "home",
    modelName: "Furn_bench",
    icon: "\u{1FA91}",
    clue: "A long wooden seat for resting in the garden!",
    acceptedWords: ["bench"],
    displayWord: "bench",
    position: [12.8, 0, 0.4],
    rotationY: -Math.PI / 2,
    peekOffset: [-0.72, 0, 0],
    colliderRadius: 0.85,
    zone: "garden"
  },
  {
    id: "fountain",
    level: 4,
    env: "home",
    modelName: "Furn_fountain",
    icon: "\u26F2",
    clue: "A stone garden centerpiece that splashes water!",
    acceptedWords: ["fountain"],
    displayWord: "fountain",
    position: [10.4, 0, -0.6],
    rotationY: 0,
    peekOffset: [-0.92, 0, 0.35],
    colliderRadius: 0.92,
    zone: "garden"
  },
  {
    id: "lantern",
    level: 4,
    env: "home",
    modelName: "Furn_lantern",
    icon: "\u{1F3EE}",
    clue: "A glowing outdoor light on a tall garden post!",
    acceptedWords: ["lantern"],
    displayWord: "lantern",
    position: [9.4, 0, -4.4],
    rotationY: 0,
    peekOffset: [0.55, 0, 0.42],
    colliderRadius: 0.42,
    zone: "garden"
  },
  {
    id: "fence",
    level: 4,
    env: "home",
    modelName: "Furn_fence",
    icon: "\u{1F3E1}",
    clue: "A wooden barrier standing along the garden edge!",
    acceptedWords: ["fence"],
    displayWord: "fence",
    position: [13.8, 0, 3.8],
    rotationY: Math.PI / 2,
    peekOffset: [-0.68, 0, 0],
    colliderRadius: 0.65,
    zone: "garden"
  },
  // ===== LEVEL 3: THE GRAND CASTLE (10 Color + Object words) =====
  {
    id: "castle_gold_bath",
    level: 3,
    env: "castle",
    modelName: "Furn_bath",
    icon: "\u{1F6C1}",
    clue: "Spell the shiny COLOR and the OBJECT where royalty takes a bubble wash!",
    acceptedWords: ["gold bath", "golden bath", "gold bathtub", "golden bathtub"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["gold", "golden"], canonical: "gold" },
      { label: "Object", icon: "\u{1F6C1}", accepted: ["bath", "bathtub"], canonical: "bath" }
    ],
    colorTint: 16764723,
    colorMetallic: true,
    colorBadgeHex: "#eab308",
    displayWord: "gold bath",
    position: [-6.1, 0, -4.2],
    rotationY: 0.18,
    peekOffset: [0, 0.48, 0],
    colliderRadius: 1.05,
    zone: "castle"
  },
  {
    id: "castle_red_chair",
    level: 3,
    env: "castle",
    modelName: "Furn_armchair",
    icon: "\u{1FA91}",
    clue: "Spell the bright COLOR and the royal seat OBJECT!",
    acceptedWords: ["red chair", "red armchair", "red throne"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["red"], canonical: "red" },
      { label: "Object", icon: "\u{1FA91}", accepted: ["chair", "armchair", "throne"], canonical: "chair" }
    ],
    colorTint: 15082548,
    colorBadgeHex: "#dc2626",
    displayWord: "red chair",
    position: [-6.4, 0, -0.5],
    rotationY: 1.25,
    peekOffset: [0.65, 0, 0.35],
    colliderRadius: 0.82,
    zone: "castle"
  },
  {
    id: "castle_blue_mirror",
    level: 3,
    env: "castle",
    modelName: "Furn_mirror",
    icon: "\u{1FA9E}",
    clue: "Spell the royal COLOR and the OBJECT that shows your reflection!",
    acceptedWords: ["blue mirror"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["blue"], canonical: "blue" },
      { label: "Object", icon: "\u{1FA9E}", accepted: ["mirror"], canonical: "mirror" }
    ],
    colorTint: 1997055,
    colorBadgeHex: "#2563eb",
    displayWord: "blue mirror",
    position: [-6.7, 0, 3.1],
    rotationY: Math.PI / 2 - 0.25,
    peekOffset: [0.65, 0, 0.35],
    colliderRadius: 0.68,
    zone: "castle"
  },
  {
    id: "castle_green_sofa",
    level: 3,
    env: "castle",
    modelName: "Furn_sofa",
    icon: "\u{1F6CB}\uFE0F",
    clue: "Spell the emerald COLOR and the soft castle couch OBJECT!",
    acceptedWords: ["green sofa", "green couch"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["green"], canonical: "green" },
      { label: "Object", icon: "\u{1F6CB}\uFE0F", accepted: ["sofa", "couch"], canonical: "sofa" }
    ],
    colorTint: 2013268,
    colorBadgeHex: "#16a34a",
    displayWord: "green sofa",
    position: [-3.3, 0, 3.7],
    rotationY: Math.PI,
    peekOffset: [0, 0, -0.82],
    colliderRadius: 1.15,
    zone: "castle"
  },
  {
    id: "castle_purple_bed",
    level: 3,
    env: "castle",
    modelName: "Furn_bed",
    icon: "\u{1F6CF}\uFE0F",
    clue: "Spell the royal COLOR and the cozy sleeping OBJECT!",
    acceptedWords: ["purple bed", "violet bed"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["purple", "violet"], canonical: "purple" },
      { label: "Object", icon: "\u{1F6CF}\uFE0F", accepted: ["bed"], canonical: "bed" }
    ],
    colorTint: 9647082,
    colorBadgeHex: "#9333ea",
    displayWord: "purple bed",
    position: [6, 0, -4.1],
    rotationY: -0.2,
    peekOffset: [-1.15, 0, 0.45],
    colliderRadius: 1.25,
    zone: "castle"
  },
  {
    id: "castle_pink_clock",
    level: 3,
    env: "castle",
    modelName: "Furn_clock",
    icon: "\u{1F570}\uFE0F",
    clue: "Spell the rosy COLOR and the tall OBJECT that tells time!",
    acceptedWords: ["pink clock"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["pink"], canonical: "pink" },
      { label: "Object", icon: "\u{1F570}\uFE0F", accepted: ["clock"], canonical: "clock" }
    ],
    colorTint: 16731558,
    colorBadgeHex: "#ec4899",
    displayWord: "pink clock",
    position: [6.8, 0, -0.4],
    rotationY: -Math.PI / 2,
    peekOffset: [-0.62, 0, 0.35],
    colliderRadius: 0.58,
    zone: "castle"
  },
  {
    id: "castle_yellow_table",
    level: 3,
    env: "castle",
    modelName: "Furn_table",
    icon: "\u{1F37D}\uFE0F",
    clue: "Spell the sunny COLOR and the banquet OBJECT!",
    acceptedWords: ["yellow table"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["yellow"], canonical: "yellow" },
      { label: "Object", icon: "\u{1F37D}\uFE0F", accepted: ["table"], canonical: "table" }
    ],
    colorTint: 16767270,
    colorBadgeHex: "#facc15",
    displayWord: "yellow table",
    position: [5.9, 0, 3.2],
    rotationY: -0.25,
    peekOffset: [-0.85, 0, 0.45],
    colliderRadius: 0.95,
    zone: "castle"
  },
  {
    id: "castle_orange_lamp",
    level: 3,
    env: "castle",
    modelName: "Furn_lamp",
    icon: "\u{1F4A1}",
    clue: "Spell the warm citrus COLOR and the glowing OBJECT!",
    acceptedWords: ["orange lamp"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["orange"], canonical: "orange" },
      { label: "Object", icon: "\u{1F4A1}", accepted: ["lamp"], canonical: "lamp" }
    ],
    colorTint: 16741140,
    colorBadgeHex: "#ea580c",
    displayWord: "orange lamp",
    position: [3.3, 0, -1.5],
    rotationY: 0,
    peekOffset: [-0.55, 0, 0.38],
    colliderRadius: 0.45,
    zone: "castle"
  },
  {
    id: "castle_silver_crown",
    level: 3,
    env: "castle",
    modelName: "Castle_crown",
    icon: "\u{1F451}",
    clue: "Spell the shiny metallic COLOR and the royal headpiece OBJECT!",
    acceptedWords: ["silver crown", "grey crown", "gray crown"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["silver", "grey", "gray"], canonical: "silver" },
      { label: "Object", icon: "\u{1F451}", accepted: ["crown"], canonical: "crown" }
    ],
    colorTint: 14410992,
    colorMetallic: true,
    colorBadgeHex: "#94a3b8",
    displayWord: "silver crown",
    position: [-3.3, 0, -1.5],
    rotationY: 0.2,
    peekOffset: [0.62, 0, 0.38],
    colliderRadius: 0.65,
    zone: "castle"
  },
  {
    id: "castle_white_rug",
    level: 3,
    env: "castle",
    modelName: "Furn_mat",
    icon: "\u{1F9F6}",
    clue: "Spell the snowy COLOR and the soft floor OBJECT!",
    acceptedWords: ["white rug", "white mat"],
    wordSteps: [
      { label: "Color", icon: "\u{1F3A8}", accepted: ["white"], canonical: "white" },
      { label: "Object", icon: "\u{1F9F6}", accepted: ["rug", "mat"], canonical: "rug" }
    ],
    colorTint: 16777215,
    colorBadgeHex: "#e2e8f0",
    displayWord: "white rug",
    position: [2.9, 0, 3.6],
    rotationY: 0,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.1,
    // walkable!
    zone: "castle"
  },
  // ===== LEVEL 5: CHRISTMAS PARTY (10 Family Vocabulary words) =====
  {
    id: "xmas_mum",
    level: 5,
    env: "christmas",
    modelName: "Xmas_mum",
    icon: "\u{1F469}",
    clue: "She is your loving mother in a red holiday dress! Spell her family word to give her a present!",
    acceptedWords: ["mum", "mom"],
    displayWord: "mum",
    position: [-5.4, 0, -3.2],
    rotationY: 0.45,
    peekOffset: [0.68, 0, 0.35],
    colliderRadius: 0.56,
    zone: "christmas",
    presentColor: "red"
  },
  {
    id: "xmas_dad",
    level: 5,
    env: "christmas",
    modelName: "Xmas_dad",
    icon: "\u{1F468}",
    clue: "He is your tall friendly father in a green sweater & red scarf! Spell his family word!",
    acceptedWords: ["dad"],
    displayWord: "dad",
    position: [-3.2, 0, -4],
    rotationY: 0.25,
    peekOffset: [0.68, 0, 0.35],
    colliderRadius: 0.58,
    zone: "christmas",
    presentColor: "blue"
  },
  {
    id: "xmas_baby",
    level: 5,
    env: "christmas",
    modelName: "Xmas_baby",
    icon: "\u{1F476}",
    clue: "The tiniest little family member cozy in a wooden cradle! Spell the word!",
    acceptedWords: ["baby"],
    displayWord: "baby",
    position: [-6, 0, -0.2],
    rotationY: 1.05,
    peekOffset: [0.75, 0, 0.3],
    colliderRadius: 0.65,
    zone: "christmas",
    presentColor: "gold"
  },
  {
    id: "xmas_grandma",
    level: 5,
    env: "christmas",
    modelName: "Xmas_grandma",
    icon: "\u{1F475}",
    clue: "Sweet silver-haired grandmother with glasses & Christmas cookies! Spell her family word!",
    acceptedWords: ["grandma", "grandmother", "granny"],
    displayWord: "grandma",
    position: [3.2, 0, -4],
    rotationY: -0.25,
    peekOffset: [-0.68, 0, 0.35],
    colliderRadius: 0.56,
    zone: "christmas",
    presentColor: "red"
  },
  {
    id: "xmas_granddad",
    level: 5,
    env: "christmas",
    modelName: "Xmas_granddad",
    icon: "\u{1F474}",
    clue: "Kindly grandfather with white mustache, glasses, and a walking cane! Spell his word!",
    acceptedWords: ["granddad", "grandad", "grandfather"],
    displayWord: "granddad",
    position: [5.4, 0, -3.2],
    rotationY: -0.45,
    peekOffset: [-0.68, 0, 0.35],
    colliderRadius: 0.58,
    zone: "christmas",
    presentColor: "gold"
  },
  {
    id: "xmas_brother",
    level: 5,
    env: "christmas",
    modelName: "Xmas_brother",
    icon: "\u{1F466}",
    clue: "Your playful young boy sibling holding a red holiday ball! Spell his family word!",
    acceptedWords: ["brother"],
    displayWord: "brother",
    position: [-5.5, 0, 2.8],
    rotationY: 0.65,
    peekOffset: [0.65, 0, 0.25],
    colliderRadius: 0.54,
    zone: "christmas",
    presentColor: "blue"
  },
  {
    id: "xmas_sister",
    level: 5,
    env: "christmas",
    modelName: "Xmas_sister",
    icon: "\u{1F467}",
    clue: "Your cheerful girl sibling with twin pigtails, red bows, and a teddy bear! Spell her word!",
    acceptedWords: ["sister"],
    displayWord: "sister",
    position: [-2.8, 0, 1.4],
    rotationY: 0.38,
    peekOffset: [0.65, 0, 0.25],
    colliderRadius: 0.54,
    zone: "christmas",
    presentColor: "red"
  },
  {
    id: "xmas_cousin",
    level: 5,
    env: "christmas",
    modelName: "Xmas_cousin",
    icon: "\u{1F9D2}",
    clue: "Your aunt and uncle's fun kid in a pom-pom beanie holding a candy cane! Spell the word!",
    acceptedWords: ["cousin"],
    displayWord: "cousin",
    position: [2.8, 0, 1.4],
    rotationY: -0.38,
    peekOffset: [-0.65, 0, 0.25],
    colliderRadius: 0.54,
    zone: "christmas",
    presentColor: "gold"
  },
  {
    id: "xmas_uncle",
    level: 5,
    env: "christmas",
    modelName: "Xmas_uncle",
    icon: "\u{1F385}",
    clue: "Your parent's jolly brother wearing a red festive hat and ringing a golden bell! Spell his word!",
    acceptedWords: ["uncle"],
    displayWord: "uncle",
    position: [5.5, 0, 2.8],
    rotationY: -0.65,
    peekOffset: [-0.68, 0, 0.25],
    colliderRadius: 0.58,
    zone: "christmas",
    presentColor: "blue"
  },
  {
    id: "xmas_aunt",
    level: 5,
    env: "christmas",
    modelName: "Xmas_aunt",
    icon: "\u{1F483}",
    clue: "Your parent's stylish sister in a green party dress and cream shawl! Spell her family word!",
    acceptedWords: ["aunt", "auntie", "aunty"],
    displayWord: "aunt",
    position: [6, 0, -0.2],
    rotationY: -1.05,
    peekOffset: [-0.68, 0, 0.3],
    colliderRadius: 0.56,
    zone: "christmas",
    presentColor: "red"
  },
  // ===== LEVEL 6: WINTER WONDERLAND (10 Outdoor Nighttime Winter words) =====
  {
    id: "winter_santa",
    level: 6,
    env: "winter",
    modelName: "Winter_santa",
    icon: "\u{1F385}",
    germanHint: "Weihnachtsmann",
    clue: "The jolly bearded gift-giver in a bright red suit and hat!",
    acceptedWords: ["santa", "santa claus", "father christmas"],
    displayWord: "santa",
    position: [-4.4, 0, -2],
    rotationY: 0.65,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.65,
    zone: "winter"
  },
  {
    id: "winter_angel",
    level: 6,
    env: "winter",
    modelName: "Winter_angel",
    icon: "\u{1F47C}",
    germanHint: "Christkind",
    clue: "A radiant heavenly messenger with glowing golden wings and a halo!",
    acceptedWords: ["angel", "christkind"],
    displayWord: "angel",
    position: [4.4, 0, -2],
    rotationY: -0.65,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.62,
    zone: "winter"
  },
  {
    id: "winter_presents",
    level: 6,
    env: "winter",
    modelName: "Winter_presents",
    icon: "\u{1F381}",
    germanHint: "Geschenke",
    clue: "Colorful wrapped gift boxes tied with shiny holiday ribbons!",
    acceptedWords: ["presents", "present", "gifts", "gift"],
    displayWord: "presents",
    position: [-2.6, 0, 2.2],
    rotationY: 0.35,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.72,
    zone: "winter"
  },
  {
    id: "winter_snow",
    level: 6,
    env: "winter",
    modelName: "Winter_snow",
    icon: "\u2744\uFE0F",
    germanHint: "Schnee",
    clue: "Soft white winter flakes and sparkling frosty drifts on the ground!",
    acceptedWords: ["snow", "snowflake"],
    displayWord: "snow",
    position: [2.8, 0, 2.6],
    rotationY: -0.35,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.78,
    zone: "winter"
  },
  {
    id: "winter_snowman",
    level: 6,
    env: "winter",
    modelName: "Winter_snowman",
    icon: "\u26C4",
    germanHint: "Schneemann",
    clue: "A cheerful winter friend built from three snowballs with a carrot nose and top hat!",
    acceptedWords: ["snowman"],
    displayWord: "snowman",
    position: [-5.8, 0, 2.6],
    rotationY: 0.95,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.65,
    zone: "winter"
  },
  {
    id: "winter_sleigh",
    level: 6,
    env: "winter",
    modelName: "Winter_sleigh",
    icon: "\u{1F6F7}",
    germanHint: "Schlitten",
    clue: "An ornate red and gold winter vehicle with curved runners that glides over snow!",
    acceptedWords: ["sleigh", "sled"],
    displayWord: "sleigh",
    position: [-3.8, 0, -6.2],
    rotationY: 0.55,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.95,
    zone: "winter"
  },
  {
    id: "winter_reindeer",
    level: 6,
    env: "winter",
    modelName: "Winter_reindeer",
    icon: "\u{1F98C}",
    germanHint: "Rentier",
    clue: "A friendly brown winter deer with branched antlers and a glowing red nose!",
    acceptedWords: ["reindeer"],
    displayWord: "reindeer",
    position: [3.8, 0, -6.2],
    rotationY: -0.55,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.78,
    zone: "winter"
  },
  {
    id: "winter_tree",
    level: 6,
    env: "winter",
    modelName: "Winter_tree",
    icon: "\u{1F384}",
    germanHint: "Weihnachtsbaum",
    clue: "A tall evergreen pine decorated with glowing colorful lights and a star on top!",
    acceptedWords: ["tree", "christmas tree"],
    displayWord: "tree",
    position: [0, 0, -4.6],
    rotationY: 0,
    peekOffset: [0, 0, 0],
    colliderRadius: 1.15,
    zone: "winter"
  },
  {
    id: "winter_star",
    level: 6,
    env: "winter",
    modelName: "Winter_star",
    icon: "\u2B50",
    germanHint: "Stern",
    clue: "A gleaming golden five-pointed light shining brightly in the winter night!",
    acceptedWords: ["star"],
    displayWord: "star",
    position: [0, 0, -9.2],
    rotationY: 0,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.72,
    zone: "winter"
  },
  {
    id: "winter_bell",
    level: 6,
    env: "winter",
    modelName: "Winter_bell",
    icon: "\u{1F514}",
    germanHint: "Glocke",
    clue: "A gleaming golden instrument with a red bow that rings out festive chimes!",
    acceptedWords: ["bell"],
    displayWord: "bell",
    position: [5.8, 0, 2.4],
    rotationY: -0.95,
    peekOffset: [0, 0, 0],
    colliderRadius: 0.65,
    zone: "winter"
  }
];
var SHOP_ITEMS = [
  // Apartment furniture upgrades
  {
    id: "upg_sofa",
    category: "home",
    name: "Starlight Sofa",
    icon: "\u{1F6CB}\uFE0F",
    price: 45,
    description: "Enchants your sofa in royal velvet purple with a golden glow!",
    targetSpotId: "sofa",
    upgradeColor: 8077284
  },
  {
    id: "upg_bed",
    category: "home",
    name: "Magic Canopy Bed",
    icon: "\u{1F6CF}\uFE0F",
    price: 60,
    description: "Decorates your bed with a sparkling starry blanket!",
    targetSpotId: "bed",
    upgradeColor: 16740277
  },
  {
    id: "upg_lamp",
    category: "home",
    name: "Crystal Lamp",
    icon: "\u{1F4A1}",
    price: 40,
    description: "Makes your lamp shine like a warm magic crystal!",
    targetSpotId: "lamp",
    upgradeColor: 5629695
  },
  {
    id: "upg_mat",
    category: "home",
    name: "Rainbow Rug",
    icon: "\u{1F9F6}",
    price: 50,
    description: "A fluffy enchanted rug in bright magical colors!",
    targetSpotId: "mat",
    upgradeColor: 3724191
  },
  {
    id: "upg_armchair",
    category: "home",
    name: "Royal Armchair",
    icon: "\u{1FA91}",
    price: 55,
    description: "A super cozy armchair in glowing ruby red!",
    targetSpotId: "armchair",
    upgradeColor: 15092075
  },
  {
    id: "upg_bath",
    category: "home",
    name: "Golden Bathtub",
    icon: "\u{1F6C1}",
    price: 75,
    description: "A shiny luxury bathtub with extra magic bubbles!",
    targetSpotId: "bath",
    upgradeColor: 16765516
  },
  // Garden Decor
  {
    id: "garden_flower",
    category: "garden",
    name: "Magic Flowerbed",
    icon: "\u{1F337}",
    price: 80,
    description: "A colorful flowerbed for your sunny witch garden!",
    gardenModelName: "Furn_flower",
    gardenPosition: [10.6, 0, -3.4],
    gardenRotationY: -0.3
  },
  {
    id: "garden_bench",
    category: "garden",
    name: "Garden Bench",
    icon: "\u{1FA91}",
    price: 95,
    description: "A cozy wooden bench for resting in the garden.",
    gardenModelName: "Furn_bench",
    gardenPosition: [12.6, 0, -1.6],
    gardenRotationY: -Math.PI / 2
  },
  {
    id: "garden_lantern",
    category: "garden",
    name: "Fairy Lantern",
    icon: "\u{1F3EE}",
    price: 110,
    description: "A glowing garden lantern for magical evenings.",
    gardenModelName: "Furn_lantern",
    gardenPosition: [9.5, 0, 2.4],
    gardenRotationY: 0
  },
  {
    id: "garden_fountain",
    category: "garden",
    name: "Sparkle Fountain",
    icon: "\u26F2",
    price: 140,
    description: "A bubbling stone fountain as your garden centerpiece!",
    gardenModelName: "Furn_fountain",
    gardenPosition: [12, 0, 2.2],
    gardenRotationY: 0
  },
  {
    id: "garden_tree",
    category: "garden",
    name: "Blossom Magic Tree",
    icon: "\u{1F338}",
    price: 160,
    description: "A tall blooming tree that shades your garden!",
    gardenModelName: "Furn_tree",
    gardenPosition: [13.8, 0, -4.8],
    gardenRotationY: 0.7
  },
  // School Decor (Level 2 Nighttime School)
  {
    id: "school_plant",
    category: "school",
    name: "Classroom Plant",
    icon: "\u{1FAB4}",
    price: 45,
    description: "A cheerful leafy plant to brighten up the night classroom!",
    schoolModelName: "Decor_school_plant",
    schoolPosition: [-7.2, 0, 0.5],
    schoolRotationY: 0.4
  },
  {
    id: "school_star_garland",
    category: "school",
    name: "Starlight Garland",
    icon: "\u2B50",
    price: 55,
    description: "Glowing golden stars strung across the schoolroom!",
    schoolModelName: "Decor_star_garland",
    schoolPosition: [-0.4, 0, -3.1],
    schoolRotationY: 0
  },
  {
    id: "school_poster",
    category: "school",
    name: "Space Poster Easel",
    icon: "\u{1FA90}",
    price: 60,
    description: "A colorful glowing planets poster on a wooden easel!",
    schoolModelName: "Decor_poster_easel",
    schoolPosition: [-7, 0, 4.4],
    schoolRotationY: 0.9
  },
  {
    id: "school_beanbag",
    category: "school",
    name: "Cozy Beanbag",
    icon: "\u{1F7E3}",
    price: 65,
    description: "A squishy purple reading beanbag with a storybook!",
    schoolModelName: "Decor_beanbag",
    schoolPosition: [2.4, 0, 4.4],
    schoolRotationY: -2.4
  },
  {
    id: "school_trophy",
    category: "school",
    name: "Golden Trophy",
    icon: "\u{1F3C6}",
    price: 70,
    description: "A gleaming spelling champion trophy on a display stand!",
    schoolModelName: "Decor_trophy_case",
    schoolPosition: [7.2, 0, -5],
    schoolRotationY: -0.6
  },
  {
    id: "school_fairy_lights",
    category: "school",
    name: "Fairy Lights Arch",
    icon: "\u2728",
    price: 85,
    description: "A twinkling rainbow arch of magical fairy lights!",
    schoolModelName: "Decor_fairy_lights",
    schoolPosition: [7.2, 0, 2],
    schoolRotationY: Math.PI / 2
  },
  // Grand Castle Decor (Level 3 Grand Castle)
  {
    id: "castle_chandelier",
    category: "castle",
    name: "Crystal Chandelier",
    icon: "\u{1F48E}",
    price: 65,
    description: "A dazzling golden crystal chandelier arch over the royal carpet!",
    castleModelName: "Decor_castle_chandelier",
    castlePosition: [0, 0, -0.2],
    castleRotationY: 0
  },
  {
    id: "castle_fountain",
    category: "castle",
    name: "Royal Fountain",
    icon: "\u26F2",
    price: 80,
    description: "A sparkling turquoise and gold fountain for the Grand Castle!",
    castleModelName: "Decor_castle_fountain",
    castlePosition: [3.5, 0, -4.9],
    castleRotationY: 0
  },
  {
    id: "castle_banners",
    category: "castle",
    name: "Rainbow Banners",
    icon: "\u{1F3F3}\uFE0F\u200D\u{1F308}",
    price: 55,
    description: "Brilliant rainbow royal banner standards lining the grand hall!",
    castleModelName: "Decor_castle_banners",
    castlePosition: [-3.6, 0, -5.45],
    castleRotationY: 0
  },
  {
    id: "castle_statues",
    category: "castle",
    name: "Golden Statues",
    icon: "\u{1F981}",
    price: 95,
    description: "Gleaming golden guardian statues flanking the royal throne dais!",
    castleModelName: "Decor_castle_statues",
    castlePosition: [2.5, 0, -3.5],
    castleRotationY: -0.35
  },
  // Trophy Hall Luxury Items & Trophies (9 high-value treasures displayed on illuminated pedestals!)
  {
    id: "trophy_dragon_egg",
    category: "trophy",
    name: "Emerald Dragon Egg",
    icon: "\u{1F95A}",
    price: 95,
    description: "A faceted shimmering emerald dragon egg cradled in sculpted golden claws!",
    trophyModelName: "Trophy_dragon_egg",
    trophyPosition: [3.6, 0, 2.8],
    trophyRotationY: -0.45,
    trophyScale: 0.96
  },
  {
    id: "trophy_starlight_telescope",
    category: "trophy",
    name: "Starlight Telescope",
    icon: "\u{1F52D}",
    price: 130,
    description: "A polished brass & mahogany observatory telescope with a glowing sapphire lens!",
    trophyModelName: "Trophy_starlight_telescope",
    trophyPosition: [-3.6, 0, 2.8],
    trophyRotationY: 0.55,
    trophyScale: 0.96
  },
  {
    id: "trophy_diamond_owl",
    category: "trophy",
    name: "Diamond Owl Statue",
    icon: "\u{1F989}",
    price: 160,
    description: "A sparkling faceted crystal owl with glowing sapphire eyes and a golden crown!",
    trophyModelName: "Trophy_diamond_owl",
    trophyPosition: [-6.4, 0, 1.4],
    trophyRotationY: 0.92,
    trophyScale: 1
  },
  {
    id: "trophy_phoenix_feather",
    category: "trophy",
    name: "Phoenix Feather Jar",
    icon: "\u{1FAB6}",
    price: 180,
    description: "A radiant fiery-gold phoenix feather levitating inside a golden filigree bell jar!",
    trophyModelName: "Trophy_phoenix_feather",
    trophyPosition: [6.4, 0, 1.4],
    trophyRotationY: -0.92,
    trophyScale: 0.98
  },
  {
    id: "trophy_grand_harp",
    category: "trophy",
    name: "Enchanted Grand Harp",
    icon: "\u{1F3BB}",
    price: 200,
    description: "A tall gilded concert harp with curved mahogany soundboard and glowing strings!",
    trophyModelName: "Trophy_grand_harp",
    trophyPosition: [6.4, 0, -2.2],
    trophyRotationY: -0.68,
    trophyScale: 0.98
  },
  {
    id: "trophy_ancient_grimoire",
    category: "trophy",
    name: "Ancient Spellbook",
    icon: "\u{1F4D6}",
    price: 220,
    description: "An ornate dark-oak lectern with a floating open grimoire and orbiting arcane crystal!",
    trophyModelName: "Trophy_ancient_grimoire",
    trophyPosition: [3.8, 0, -4.1],
    trophyRotationY: -0.32,
    trophyScale: 0.96
  },
  {
    id: "trophy_crystal_orrery",
    category: "trophy",
    name: "Crystal Orrery",
    icon: "\u{1FA90}",
    price: 240,
    description: "Spinning brass celestial rings with a blazing golden sun and orbiting jewel planets!",
    trophyModelName: "Trophy_crystal_orrery",
    trophyPosition: [-3.8, 0, -4.1],
    trophyRotationY: 0.32,
    trophyScale: 0.96
  },
  {
    id: "trophy_royal_crown",
    category: "trophy",
    name: "Royal Crown Display",
    icon: "\u{1F451}",
    price: 260,
    description: "A jeweled imperial gold crown resting on a crimson velvet cushion under golden arches!",
    trophyModelName: "Trophy_royal_crown",
    trophyPosition: [-6.4, 0, -2.2],
    trophyRotationY: 0.68,
    trophyScale: 1.04
  },
  {
    id: "trophy_golden_witch",
    category: "trophy",
    name: "Golden Witch Trophy",
    icon: "\u{1F3C6}",
    price: 300,
    description: "The ultimate grand champion chalice crowned with a golden witch hat and starlight gem!",
    trophyModelName: "Trophy_golden_witch",
    trophyPosition: [0, 0, -2.8],
    trophyRotationY: 0,
    trophyScale: 1.15,
    trophyElevated: true
  }
];
var MARKET_STALLS = [
  {
    id: "monsters",
    modelName: "Market_stall_monsters",
    title: "Monster Stall",
    signText: "SELL MONSTERS",
    icon: "\u{1F47E}",
    subtitle: "Trade your caught monsters for shiny gold coins!",
    position: [-6.8, 0, -0.8],
    rotationY: 0.78,
    interactOffset: [1.15, 0, 1.15],
    colliderRadius: 1.42,
    accentColor: 3724191
  },
  {
    id: "home",
    modelName: "Market_stall_home",
    title: "Home Furniture",
    signText: "HOME FURNITURE",
    icon: "\u{1F6CB}\uFE0F",
    subtitle: "Enchant and upgrade the cozy furniture in your witch home!",
    position: [-4.9, 0, -3.7],
    rotationY: 0.42,
    interactOffset: [0.65, 0, 1.48],
    colliderRadius: 1.42,
    accentColor: 10312959
  },
  {
    id: "garden",
    modelName: "Market_stall_garden",
    title: "Garden Furniture",
    signText: "GARDEN FURNITURE",
    icon: "\u{1F33B}",
    subtitle: "Outdoor blooms, benches, lanterns & fountains for your terrace!",
    position: [-1.75, 0, -4.85],
    rotationY: 0.14,
    interactOffset: [0.22, 0, 1.62],
    colliderRadius: 1.42,
    accentColor: 16742473
  },
  {
    id: "school",
    modelName: "Market_stall_school",
    title: "School Decor",
    signText: "SCHOOL DECOR",
    icon: "\u{1F3EB}",
    subtitle: "Magical classroom plants, garlands, posters & trophies!",
    position: [1.75, 0, -4.85],
    rotationY: -0.14,
    interactOffset: [-0.22, 0, 1.62],
    colliderRadius: 1.42,
    accentColor: 5089023
  },
  {
    id: "castle",
    modelName: "Market_stall_castle",
    title: "Castle Upgrades",
    signText: "CASTLE UPGRADES",
    icon: "\u{1F3F0}",
    subtitle: "Crystal chandeliers, royal fountains, rainbow banners & golden statues!",
    position: [4.9, 0, -3.7],
    rotationY: -0.42,
    interactOffset: [-0.65, 0, 1.48],
    colliderRadius: 1.42,
    accentColor: 16173401
  },
  {
    id: "trophy",
    modelName: "Market_stall_trophy",
    title: "Trophy & Luxury",
    signText: "TROPHY HALL",
    icon: "\u{1F3C6}",
    subtitle: "Precious trophies & magical treasures displayed in your illuminated Trophy Hall!",
    position: [6.8, 0, -0.8],
    rotationY: -0.78,
    interactOffset: [-1.15, 0, 1.15],
    colliderRadius: 1.42,
    accentColor: 16766794
  }
];

// src/platform.ts
var STORAGE_KEY = "hexen_vokabel_save_v1";
var memoryFallback = /* @__PURE__ */ new Map();
var DEFAULT_SAVE = {
  schemaVersion: 1,
  coins: 0,
  currentLevel: 1,
  caughtMonsters: [],
  masteredWords: [],
  winterLearnedWords: [],
  ownedShopItems: [],
  royalReportsClaimed: [],
  totalCaught: 0,
  muted: false
};
function sanitizeSave(raw) {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw;
  return {
    schemaVersion: 1,
    coins: typeof r.coins === "number" && Number.isFinite(r.coins) && r.coins >= 0 ? Math.floor(r.coins) : 0,
    currentLevel: typeof r.currentLevel === "number" && Number.isFinite(r.currentLevel) && r.currentLevel >= 1 ? Math.min(6, Math.floor(r.currentLevel)) : 1,
    caughtMonsters: Array.isArray(r.caughtMonsters) ? r.caughtMonsters : [],
    masteredWords: Array.isArray(r.masteredWords) ? r.masteredWords : [],
    winterLearnedWords: Array.isArray(r.winterLearnedWords) ? r.winterLearnedWords.filter((x) => typeof x === "string") : [],
    ownedShopItems: Array.isArray(r.ownedShopItems) ? r.ownedShopItems : [],
    royalReportsClaimed: Array.isArray(r.royalReportsClaimed) ? r.royalReportsClaimed.filter((x) => typeof x === "string") : [],
    totalCaught: typeof r.totalCaught === "number" && Number.isFinite(r.totalCaught) && r.totalCaught >= 0 ? Math.floor(r.totalCaught) : 0,
    muted: Boolean(r.muted)
  };
}
async function loadSave() {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const raw = await Promise.race([
        pf.get(STORAGE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 1200))
      ]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const str = window.localStorage.getItem(STORAGE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return structuredClone(DEFAULT_SAVE);
}
function saveNow(data) {
  const pf = window.pillowfort?.storage;
  if (pf) {
    pf.set(STORAGE_KEY, data).catch(() => {
    });
    return;
  }
  memoryFallback.set(STORAGE_KEY, structuredClone(data));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
  }
}
function registerAutoSave(getSave) {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(() => ({ [STORAGE_KEY]: getSave() }), { intervalMs: 12e3 });
  }
  const onHide = () => saveNow(getSave());
  window.addEventListener("pagehide", onHide);
  return () => window.removeEventListener("pagehide", onHide);
}

// src/saveCode.ts
var CODE_PREFIX = "WVA1";
var B32_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var SPECIES_ORDER = ["slime", "fluff", "imp"];
var ROYAL_REPORT_KEYS = [
  "home_progress",
  "home_complete",
  "school_progress",
  "school_complete",
  "castle_progress",
  "castle_complete",
  "garden_progress",
  "garden_complete"
];
function writeVarUint(out, value) {
  let v = Math.max(0, Math.floor(value)) >>> 0;
  while (v >= 128) {
    out.push(v & 127 | 128);
    v >>>= 7;
  }
  out.push(v & 127);
}
function readVarUint(bytes, offset) {
  let result = 0;
  let shift = 0;
  while (offset.i < bytes.length) {
    const b = bytes[offset.i++];
    result |= (b & 127) << shift;
    if ((b & 128) === 0) return result >>> 0;
    shift += 7;
    if (shift > 35) return null;
  }
  return null;
}
function computeChecksum(bytes, length) {
  let hash = 90;
  for (let i = 0; i < length; i++) {
    hash = (hash * 31 ^ bytes[i]) & 255;
  }
  return hash;
}
function bytesToBase32(bytes) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    value = value << 8 | bytes[i];
    bits += 8;
    while (bits >= 5) {
      out += B32_ALPHABET[value >>> bits - 5 & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += B32_ALPHABET[value << 5 - bits & 31];
  }
  return out;
}
function base32ToBytes(str) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let ch = str[i];
    if (ch === "O") ch = "0";
    else if (ch === "I" || ch === "L") ch = "1";
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx < 0) return null;
    value = value << 5 | idx;
    bits += 5;
    if (bits >= 8) {
      out.push(value >>> bits - 8 & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}
function findSpotIndexForCaughtWord(caughtFromWord) {
  const lower = caughtFromWord.toLowerCase();
  for (let i = 0; i < VOCAB_SPOTS.length; i++) {
    const s = VOCAB_SPOTS[i];
    if (lower.includes(s.displayWord.toLowerCase()) || s.acceptedWords.some((w) => lower.includes(w.toLowerCase()))) {
      return i;
    }
  }
  return 63;
}
function encodeSaveCode(save) {
  const bytes = [];
  bytes.push(4);
  const levelClamped = Math.max(1, Math.min(6, Math.floor(save.currentLevel || 1)));
  bytes.push(levelClamped & 7 | (save.muted ? 8 : 0));
  writeVarUint(bytes, save.coins || 0);
  writeVarUint(bytes, save.totalCaught || 0);
  const masteredSet = new Set(save.masteredWords);
  const masteredBytes = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < Math.min(64, VOCAB_SPOTS.length); i++) {
    if (masteredSet.has(VOCAB_SPOTS[i].id)) {
      masteredBytes[i >> 3] |= 1 << (i & 7);
    }
  }
  bytes.push(...masteredBytes);
  let shopMask = 0;
  const shopSet = new Set(save.ownedShopItems);
  for (let i = 0; i < Math.min(32, SHOP_ITEMS.length); i++) {
    if (shopSet.has(SHOP_ITEMS[i].id)) {
      shopMask = (shopMask | 1 << i) >>> 0;
    }
  }
  bytes.push(
    shopMask & 255,
    shopMask >>> 8 & 255,
    shopMask >>> 16 & 255,
    shopMask >>> 24 & 255
  );
  let royalMask = 0;
  const royalSet = new Set(save.royalReportsClaimed ?? []);
  for (let i = 0; i < ROYAL_REPORT_KEYS.length; i++) {
    if (royalSet.has(ROYAL_REPORT_KEYS[i])) {
      royalMask |= 1 << i;
    }
  }
  bytes.push(royalMask & 255);
  const monsters = save.caughtMonsters.slice(0, 60);
  bytes.push(monsters.length);
  for (const m of monsters) {
    const spIdx = Math.max(0, SPECIES_ORDER.indexOf(m.speciesId)) & 3;
    const spotIdx = findSpotIndexForCaughtWord(m.caughtFromWord) & 63;
    bytes.push(spIdx << 6 | spotIdx);
  }
  bytes.push(computeChecksum(bytes, bytes.length));
  const raw = bytesToBase32(new Uint8Array(bytes));
  const grouped = raw.match(/.{1,4}/g)?.join("-") ?? raw;
  return `${CODE_PREFIX}-${grouped}`;
}
function decodeSaveCode(rawInput) {
  const cleaned = rawInput.trim().toUpperCase().replace(/[\s-]+/g, "");
  if (!cleaned.startsWith(CODE_PREFIX)) return null;
  const body = cleaned.slice(CODE_PREFIX.length);
  if (body.length < 8) return null;
  const bytes = base32ToBytes(body);
  if (!bytes || bytes.length < 10) return null;
  const expected = computeChecksum(bytes, bytes.length - 1);
  if (bytes[bytes.length - 1] !== expected) return null;
  const payloadLen = bytes.length - 1;
  const offset = { i: 0 };
  const version = bytes[offset.i++];
  if (version !== 1 && version !== 2 && version !== 3 && version !== 4) return null;
  const flags = bytes[offset.i++];
  const currentLevel = Math.max(1, Math.min(6, flags & 7));
  const muted = (flags & 8) !== 0;
  const coins = readVarUint(bytes, offset);
  const totalCaught = readVarUint(bytes, offset);
  if (coins === null || totalCaught === null) return null;
  const masteredWords = [];
  const ownedShopItems = [];
  const royalReportsClaimed = [];
  if (version === 1) {
    if (offset.i + 6 > payloadLen) return null;
    const masteredMask = (bytes[offset.i] | bytes[offset.i + 1] << 8 | bytes[offset.i + 2] << 16) >>> 0;
    offset.i += 3;
    const shopMask = (bytes[offset.i] | bytes[offset.i + 1] << 8) >>> 0;
    offset.i += 2;
    for (let i = 0; i < Math.min(24, VOCAB_SPOTS.length); i++) {
      if ((masteredMask >>> i & 1) !== 0) masteredWords.push(VOCAB_SPOTS[i].id);
    }
    for (let i = 0; i < Math.min(16, SHOP_ITEMS.length); i++) {
      if ((shopMask >>> i & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
  } else if (version === 2) {
    if (offset.i + 8 > payloadLen) return null;
    const masteredMask = (bytes[offset.i] | bytes[offset.i + 1] << 8 | bytes[offset.i + 2] << 16 | bytes[offset.i + 3] << 24) >>> 0;
    offset.i += 4;
    const shopMask = (bytes[offset.i] | bytes[offset.i + 1] << 8 | bytes[offset.i + 2] << 16) >>> 0;
    offset.i += 3;
    for (let i = 0; i < Math.min(32, VOCAB_SPOTS.length); i++) {
      if ((masteredMask >>> i & 1) !== 0) masteredWords.push(VOCAB_SPOTS[i].id);
    }
    for (let i = 0; i < Math.min(24, SHOP_ITEMS.length); i++) {
      if ((shopMask >>> i & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
  } else {
    const masteredByteLen = version === 4 ? 8 : 6;
    const masteredBitCount = masteredByteLen * 8;
    if (offset.i + masteredByteLen + 6 > payloadLen) return null;
    for (let i = 0; i < Math.min(masteredBitCount, VOCAB_SPOTS.length); i++) {
      const byteVal = bytes[offset.i + (i >> 3)];
      if ((byteVal >>> (i & 7) & 1) !== 0) {
        masteredWords.push(VOCAB_SPOTS[i].id);
      }
    }
    offset.i += masteredByteLen;
    const shopMask = (bytes[offset.i] | bytes[offset.i + 1] << 8 | bytes[offset.i + 2] << 16 | bytes[offset.i + 3] << 24) >>> 0;
    offset.i += 4;
    for (let i = 0; i < Math.min(32, SHOP_ITEMS.length); i++) {
      if ((shopMask >>> i & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
    const royalMask = bytes[offset.i++];
    for (let i = 0; i < ROYAL_REPORT_KEYS.length; i++) {
      if ((royalMask >>> i & 1) !== 0) royalReportsClaimed.push(ROYAL_REPORT_KEYS[i]);
    }
  }
  const monsterCount = bytes[offset.i++];
  if (monsterCount > 60 || offset.i + monsterCount > payloadLen) return null;
  const caughtMonsters = [];
  const now = Date.now();
  for (let i = 0; i < monsterCount; i++) {
    const packed = bytes[offset.i++];
    const spIdx = packed >>> 6 & 3;
    const spotIdx = packed & 63;
    const speciesId = SPECIES_ORDER[spIdx] ?? "slime";
    const spot = spotIdx < VOCAB_SPOTS.length ? VOCAB_SPOTS[spotIdx] : null;
    caughtMonsters.push({
      uid: `m_${now}_${i}`,
      speciesId,
      caughtFromWord: spot ? `${spot.icon} ${spot.displayWord}` : "\u2728 Magic Spell"
    });
  }
  return {
    schemaVersion: 1,
    coins,
    currentLevel,
    caughtMonsters,
    masteredWords,
    winterLearnedWords: masteredWords.filter((id) => id.startsWith("winter_")),
    ownedShopItems,
    royalReportsClaimed,
    totalCaught: Math.max(totalCaught, caughtMonsters.length),
    muted
  };
}

// src/audio.ts
var WAV_SFX = ["coin", "error", "click", "shop_buy", "level_up"];
var BGM_BARS = [
  // Bar 1: Dm9
  { bass: 38, fifth: 45, pad: [50, 57, 64, 65], arp: [50, 57, 62, 64, 65, 64, 62, 57] },
  // Bar 2: Dm9 (upper color)
  { bass: 38, fifth: 45, pad: [50, 57, 60, 64], arp: [50, 57, 60, 64, 69, 64, 60, 57] },
  // Bar 3: Bbmaj7#11 (Lydian mystery)
  { bass: 34, fifth: 41, pad: [46, 53, 57, 64], arp: [46, 53, 57, 62, 64, 62, 57, 53] },
  // Bar 4: Bbmaj7
  { bass: 34, fifth: 41, pad: [46, 53, 57, 62], arp: [46, 53, 58, 62, 65, 62, 58, 53] },
  // Bar 5: Gm9
  { bass: 43, fifth: 38, pad: [43, 50, 58, 62], arp: [43, 50, 55, 58, 65, 58, 55, 50] },
  // Bar 6: Gm7 -> C9 color
  { bass: 43, fifth: 48, pad: [43, 52, 58, 62], arp: [43, 50, 55, 60, 64, 60, 55, 50] },
  // Bar 7: Asus4
  { bass: 45, fifth: 40, pad: [45, 52, 57, 62], arp: [45, 52, 57, 62, 64, 62, 57, 52] },
  // Bar 8: A7 (mysterious harmonic minor pull back to Dm)
  { bass: 45, fifth: 40, pad: [45, 52, 55, 61], arp: [45, 52, 55, 61, 64, 61, 55, 52] }
];
var BGM_MELODY = [
  // Bar 1 (Dm9)
  74,
  null,
  76,
  77,
  81,
  null,
  76,
  null,
  // Bar 2 (Dm9)
  77,
  null,
  76,
  74,
  72,
  null,
  69,
  null,
  // Bar 3 (Bbmaj7#11)
  74,
  null,
  76,
  81,
  79,
  null,
  76,
  null,
  // Bar 4 (Bbmaj7)
  77,
  null,
  74,
  null,
  72,
  74,
  76,
  null,
  // Bar 5 (Gm9)
  79,
  null,
  77,
  74,
  77,
  null,
  74,
  70,
  // Bar 6 (Gm7/C)
  72,
  null,
  74,
  76,
  79,
  null,
  76,
  null,
  // Bar 7 (Asus4)
  74,
  null,
  76,
  77,
  76,
  null,
  74,
  null,
  // Bar 8 (A7 -> resolution)
  73,
  null,
  76,
  null,
  81,
  null,
  79,
  null
];
var BGM_CHIMES = [
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  86,
  null,
  null,
  null,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  89,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  null,
  86,
  null,
  null,
  null,
  null,
  null,
  85,
  null,
  null,
  88,
  null
];
var CHRISTMAS_BGM_BARS = [
  // Bar 1: F major
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [53, 57, 60, 65, 69, 65, 60, 57] },
  // Bar 2: C/E
  { bass: 40, fifth: 48, pad: [52, 55, 60, 64], arp: [55, 60, 64, 67, 72, 67, 64, 60] },
  // Bar 3: Dm7
  { bass: 38, fifth: 45, pad: [50, 53, 57, 60], arp: [53, 57, 60, 65, 69, 65, 60, 57] },
  // Bar 4: Bbmaj7
  { bass: 34, fifth: 41, pad: [46, 53, 57, 62], arp: [53, 58, 62, 65, 69, 65, 62, 58] },
  // Bar 5: F major
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [57, 60, 65, 69, 72, 69, 65, 60] },
  // Bar 6: Gm7
  { bass: 43, fifth: 38, pad: [50, 55, 58, 62], arp: [55, 58, 62, 65, 70, 65, 62, 58] },
  // Bar 7: C7
  { bass: 36, fifth: 43, pad: [48, 52, 55, 58], arp: [52, 55, 58, 64, 67, 64, 58, 55] },
  // Bar 8: F major (merry cadence)
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [53, 57, 60, 65, 69, 72, 69, 65] }
];
var CHRISTMAS_BGM_MELODY = [
  // Bar 1 (F)
  72,
  null,
  77,
  79,
  81,
  null,
  77,
  null,
  // Bar 2 (C/E)
  79,
  null,
  76,
  72,
  74,
  null,
  72,
  null,
  // Bar 3 (Dm7)
  74,
  null,
  77,
  81,
  84,
  null,
  81,
  77,
  // Bar 4 (Bbmaj7)
  79,
  null,
  77,
  74,
  70,
  null,
  74,
  null,
  // Bar 5 (F)
  72,
  null,
  77,
  81,
  84,
  null,
  81,
  null,
  // Bar 6 (Gm7)
  82,
  null,
  79,
  77,
  74,
  null,
  79,
  null,
  // Bar 7 (C7)
  76,
  null,
  79,
  82,
  81,
  null,
  79,
  76,
  // Bar 8 (F)
  77,
  null,
  81,
  null,
  77,
  null,
  null,
  null
];
var CHRISTMAS_BGM_BELLS = [
  null,
  null,
  89,
  null,
  null,
  null,
  84,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  89,
  null,
  null,
  null,
  86,
  null,
  null,
  null,
  82,
  null,
  null,
  null,
  96,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  94,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  89,
  null,
  93,
  null,
  96,
  null
];
var CASTLE_BGM_BARS = [
  // Bar 1: D major (stately opening)
  { bass: 38, fifth: 45, pad: [50, 57, 62, 66], arp: [62, 66, 69, 74, 69, 66, 69, 74] },
  // Bar 2: A/C# (regal step down in bass)
  { bass: 37, fifth: 45, pad: [49, 57, 61, 64], arp: [61, 64, 69, 73, 69, 64, 69, 73] },
  // Bar 3: Bm7 (noble warmth)
  { bass: 35, fifth: 42, pad: [47, 54, 59, 62], arp: [59, 62, 66, 71, 66, 62, 66, 71] },
  // Bar 4: F#m (courtly elegance)
  { bass: 42, fifth: 37, pad: [54, 57, 61, 66], arp: [57, 61, 66, 69, 66, 61, 66, 69] },
  // Bar 5: G major (grand royal lift)
  { bass: 43, fifth: 38, pad: [55, 59, 62, 67], arp: [59, 62, 67, 71, 74, 71, 67, 62] },
  // Bar 6: D/F# (triumphant return)
  { bass: 42, fifth: 38, pad: [54, 57, 62, 66], arp: [57, 62, 66, 69, 74, 69, 66, 62] },
  // Bar 7: Em7 (baroque pre-cadence)
  { bass: 40, fifth: 47, pad: [52, 55, 59, 64], arp: [59, 64, 67, 71, 67, 64, 67, 71] },
  // Bar 8: A7 (royal dominant fanfare turnaround)
  { bass: 45, fifth: 40, pad: [52, 55, 61, 64], arp: [57, 61, 64, 69, 73, 76, 73, 69] }
];
var CASTLE_BGM_MELODY = [
  // Bar 1 (D): royal trumpet-like fanfare opening
  74,
  null,
  74,
  78,
  81,
  null,
  78,
  74,
  // Bar 2 (A/C#): graceful baroque descent
  73,
  null,
  76,
  73,
  69,
  null,
  73,
  null,
  // Bar 3 (Bm): noble arch
  71,
  null,
  74,
  78,
  83,
  null,
  78,
  74,
  // Bar 4 (F#m): stately turn
  73,
  null,
  74,
  73,
  69,
  null,
  null,
  null,
  // Bar 5 (G): soaring royal hall phrase
  79,
  null,
  78,
  79,
  83,
  null,
  79,
  74,
  // Bar 6 (D/F#): shining answer
  78,
  null,
  76,
  74,
  81,
  null,
  78,
  null,
  // Bar 7 (Em7): courtly ornament
  76,
  null,
  79,
  78,
  76,
  null,
  74,
  71,
  // Bar 8 (A7 -> D): grand royal flourish
  73,
  null,
  76,
  79,
  81,
  null,
  85,
  null
];
var CASTLE_BGM_HORN = [
  // Bar 1: D5 noble horn call
  [50, 57, 62],
  null,
  null,
  null,
  [57, 62],
  null,
  null,
  null,
  // Bar 2: A major horn answer
  [49, 57, 61],
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  // Bar 3: Bm horn swell
  [47, 54, 59],
  null,
  null,
  null,
  [54, 59],
  null,
  null,
  null,
  // Bar 4: F#m horn cadence
  [54, 57, 61],
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  // Bar 5: G major grand horn swell
  [55, 59, 62],
  null,
  null,
  null,
  [59, 67],
  null,
  null,
  null,
  // Bar 6: D/F# warm horn chord
  [54, 57, 62],
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  // Bar 7: Em7 horn build
  [52, 59, 64],
  null,
  null,
  null,
  [55, 59],
  null,
  null,
  null,
  // Bar 8: A7 royal fanfare cadence
  [52, 57, 61],
  null,
  null,
  null,
  [57, 61, 64],
  null,
  [55, 61],
  null
];
var CASTLE_BGM_BELLS = [
  null,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  95,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  90,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  95,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  93,
  null,
  97,
  null
];
var MARKET_BGM_BARS = [
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 71, 67, 62, 59] },
  { bass: 42, fifth: 50, pad: [54, 57, 62, 66], arp: [54, 57, 62, 66, 69, 66, 62, 57] },
  { bass: 40, fifth: 47, pad: [52, 55, 59, 62], arp: [52, 55, 59, 64, 67, 64, 59, 55] },
  { bass: 36, fifth: 43, pad: [48, 52, 55, 59], arp: [48, 52, 55, 60, 64, 60, 55, 52] },
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 71, 67, 62, 59] },
  { bass: 45, fifth: 52, pad: [57, 60, 64, 67], arp: [57, 60, 64, 67, 72, 67, 64, 60] },
  { bass: 38, fifth: 45, pad: [50, 54, 57, 60], arp: [50, 54, 57, 62, 66, 62, 57, 54] },
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 74, 71, 67, 62] }
];
var MARKET_BGM_MELODY = [
  // Bar 1 (G)
  74,
  null,
  79,
  78,
  79,
  null,
  74,
  null,
  // Bar 2 (D/F#)
  76,
  null,
  74,
  71,
  69,
  null,
  74,
  null,
  // Bar 3 (Em7)
  71,
  null,
  74,
  76,
  79,
  null,
  76,
  null,
  // Bar 4 (Cmaj7)
  74,
  76,
  74,
  72,
  71,
  null,
  67,
  null,
  // Bar 5 (G)
  74,
  null,
  79,
  81,
  83,
  null,
  79,
  null,
  // Bar 6 (Am7)
  81,
  null,
  79,
  76,
  72,
  null,
  76,
  null,
  // Bar 7 (D7)
  74,
  null,
  78,
  81,
  79,
  null,
  78,
  null,
  // Bar 8 (G)
  79,
  null,
  74,
  null,
  79,
  null,
  null,
  null
];
var MARKET_BGM_BELLS = [
  null,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  86,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  84,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  95,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  93,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  90,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  91,
  null,
  null,
  null
];
var SCHOOL_BGM_BARS = [
  // Bar 1: Em
  { bass: 40, fifth: 47, pad: [52, 55, 59, 64], arp: [64, 67, 71, 76, 71, 67, 64, 59] },
  // Bar 2: Cmaj7
  { bass: 36, fifth: 43, pad: [48, 55, 59, 64], arp: [60, 64, 67, 71, 76, 71, 67, 64] },
  // Bar 3: Am9
  { bass: 45, fifth: 40, pad: [45, 52, 55, 59], arp: [57, 60, 64, 67, 71, 67, 64, 60] },
  // Bar 4: B7 (cheeky harmonic minor pull)
  { bass: 47, fifth: 42, pad: [47, 54, 57, 63], arp: [59, 63, 66, 69, 71, 69, 66, 63] },
  // Bar 5: Em9
  { bass: 40, fifth: 47, pad: [52, 55, 59, 66], arp: [64, 67, 71, 74, 78, 74, 71, 67] },
  // Bar 6: Gmaj7
  { bass: 43, fifth: 38, pad: [50, 55, 59, 66], arp: [62, 67, 71, 74, 78, 74, 71, 67] },
  // Bar 7: Cmaj7#11
  { bass: 36, fifth: 43, pad: [48, 55, 59, 66], arp: [60, 64, 67, 71, 78, 71, 67, 64] },
  // Bar 8: B7 -> Em resolution
  { bass: 47, fifth: 42, pad: [47, 54, 57, 63], arp: [59, 63, 66, 71, 75, 71, 66, 63] }
];
var SCHOOL_BGM_MELODY = [
  // Bar 1 (Em)
  76,
  null,
  79,
  null,
  83,
  81,
  79,
  null,
  // Bar 2 (Cmaj7)
  76,
  null,
  72,
  74,
  76,
  null,
  71,
  null,
  // Bar 3 (Am9)
  72,
  null,
  76,
  null,
  79,
  76,
  72,
  null,
  // Bar 4 (B7)
  71,
  null,
  75,
  null,
  78,
  null,
  75,
  null,
  // Bar 5 (Em9)
  76,
  78,
  79,
  null,
  83,
  null,
  81,
  79,
  // Bar 6 (Gmaj7)
  78,
  null,
  74,
  78,
  83,
  null,
  79,
  null,
  // Bar 7 (Cmaj7#11)
  76,
  null,
  78,
  79,
  83,
  null,
  78,
  null,
  // Bar 8 (B7)
  75,
  null,
  71,
  75,
  78,
  null,
  83,
  null
];
var SCHOOL_BGM_BOX = [
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  91,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  84,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  null,
  null,
  87,
  null,
  null,
  null,
  null,
  null,
  90,
  null,
  null,
  null,
  95,
  null,
  null,
  null,
  null,
  null,
  90,
  null,
  null,
  null,
  null,
  null,
  88,
  null,
  null,
  null,
  90,
  null,
  null,
  null,
  null,
  null,
  87,
  null,
  91
];
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
var AudioManager = class {
  ctx = null;
  masterGain = null;
  bgmGain = null;
  sfxGain = null;
  fxSend = null;
  noiseBuffer = null;
  sfxBuffers = /* @__PURE__ */ new Map();
  unlocked = false;
  muted = false;
  loadingStarted = false;
  lastMonsterAppearTime = -1;
  lastMonsterVariant = /* @__PURE__ */ new Map();
  lastMonsterSfx = null;
  snowStepLeft = false;
  winterSfxCounts = {
    snow_footstep: 0,
    winter_sparkle: 0,
    winter_glow: 0
  };
  lastWinterSfx = null;
  bgmDuckTimer = null;
  bgmBaseGain = 0.72;
  // Multi-instrument procedural WebAudio BGM scheduler
  synthBgmTimer = null;
  synthBgmStep = 0;
  musicTheme = "home";
  // Festive orchestral Christmas Party BGM track (assets/audio/bgm_christmas.mp3)
  christmasBgmBuffer = null;
  christmasBgmLoading = false;
  christmasBgmSource = null;
  christmasBgmGain = null;
  christmasBgmVolume = 0.46;
  // Atmospheric nighttime Winter Wonderland BGM track (assets/audio/bgm_winter.mp3)
  winterBgmBuffer = null;
  winterBgmLoading = false;
  winterBgmSource = null;
  winterBgmGain = null;
  winterBgmVolume = 0.48;
  // Regal sparkling Trophy Hall BGM track (assets/audio/bgm_trophy.mp3)
  trophyBgmBuffer = null;
  trophyBgmLoading = false;
  trophyBgmSource = null;
  trophyBgmGain = null;
  trophyBgmVolume = 0.5;
  // English TTS voice cache
  ttsVoice = null;
  constructor(initialMuted = false) {
    this.muted = initialMuted;
    this.initSpeechVoices();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.stopBgm();
        this.stopSpeech();
      } else if (this.unlocked && !this.muted) {
        this.startBgm();
      }
    });
  }
  isUnlocked() {
    return this.unlocked && this.ctx !== null && this.ctx.state === "running";
  }
  getLastMonsterSfx() {
    return this.lastMonsterSfx ? { ...this.lastMonsterSfx } : null;
  }
  getWinterSfxDebug() {
    return {
      last: this.lastWinterSfx ? { ...this.lastWinterSfx } : null,
      counts: { ...this.winterSfxCounts }
    };
  }
  initSpeechVoices() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const pickVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        this.ttsVoice = voices.find((v) => /^en-US$/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name)) ?? voices.find((v) => /^en-GB$/i.test(v.lang) && /natural|google|daniel|serena|libby/i.test(v.name)) ?? voices.find((v) => /^en-US$/i.test(v.lang)) ?? voices.find((v) => /^en-GB$/i.test(v.lang)) ?? voices.find((v) => v.lang.toLowerCase().startsWith("en")) ?? null;
      } catch {
      }
    };
    pickVoice();
    try {
      window.speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
    } catch {
    }
  }
  speakWord(text, allowWhenMuted = false) {
    const cleaned = text.trim();
    if (!cleaned) return;
    if (this.muted && !allowWhenMuted) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleaned);
      if (this.ttsVoice) {
        utter.voice = this.ttsVoice;
        utter.lang = this.ttsVoice.lang;
      } else {
        utter.lang = "en-US";
      }
      utter.rate = 0.86;
      utter.pitch = 1.04;
      utter.volume = 1;
      window.speechSynthesis.speak(utter);
    } catch {
    }
  }
  stopSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
    }
  }
  isMuted() {
    return this.muted;
  }
  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopBgm();
      this.stopSpeech();
    } else if (this.unlocked) {
      this.startBgm();
    }
  }
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupAudioGraph();
      }
    }
    if (this.ctx && this.ctx.state !== "running") {
      this.ctx.resume().then(() => {
        if (!this.muted && this.unlocked) {
          this.startBgm();
        }
      }).catch(() => {
      });
    }
    this.unlocked = true;
    if (!this.muted) {
      this.startBgm();
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
      void this.preloadChristmasBgm();
      void this.preloadWinterBgm();
      void this.preloadTrophyBgm();
    }
  }
  duckBgm(durationSec, duckLevel = 0.42) {
    if (!this.ctx || !this.bgmGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(duckLevel, now, 0.025);
    if (this.bgmDuckTimer !== null) {
      window.clearTimeout(this.bgmDuckTimer);
    }
    this.bgmDuckTimer = window.setTimeout(() => {
      this.bgmDuckTimer = null;
      if (this.ctx && this.bgmGain) {
        this.bgmGain.gain.setTargetAtTime(this.bgmBaseGain, this.ctx.currentTime, 0.14);
      }
    }, Math.max(120, Math.round(durationSec * 1e3)));
  }
  setupAudioGraph() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 1;
    if (typeof ctx.createDynamicsCompressor === "function") {
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.knee.value = 10;
      limiter.ratio.value = 6;
      limiter.attack.value = 5e-3;
      limiter.release.value = 0.12;
      this.masterGain.connect(limiter);
      limiter.connect(ctx.destination);
    } else {
      this.masterGain.connect(ctx.destination);
    }
    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.value = 0.72;
    this.bgmGain.connect(this.masterGain);
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 1;
    this.sfxGain.connect(this.masterGain);
    this.fxSend = ctx.createGain();
    this.fxSend.gain.value = 1;
    const delay1 = ctx.createDelay(1);
    delay1.delayTime.value = 0.27;
    const delay2 = ctx.createDelay(1);
    delay2.delayTime.value = 0.43;
    const fxFilter = ctx.createBiquadFilter();
    fxFilter.type = "lowpass";
    fxFilter.frequency.value = 2800;
    const fb1 = ctx.createGain();
    fb1.gain.value = 0.34;
    const fb2 = ctx.createGain();
    fb2.gain.value = 0.28;
    const wetOut = ctx.createGain();
    wetOut.gain.value = 0.44;
    this.fxSend.connect(fxFilter);
    fxFilter.connect(delay1);
    fxFilter.connect(delay2);
    delay1.connect(fb1);
    fb1.connect(delay2);
    delay2.connect(fb2);
    fb2.connect(fxFilter);
    delay1.connect(wetOut);
    delay2.connect(wetOut);
    wetOut.connect(this.masterGain);
    const length = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }
  setMusicTheme(theme) {
    if (this.musicTheme === theme) {
      if (this.unlocked && !this.muted && this.synthBgmTimer === null && this.christmasBgmSource === null && this.winterBgmSource === null && this.trophyBgmSource === null) {
        this.startBgm();
      }
      return;
    }
    this.musicTheme = theme;
    this.synthBgmStep = 0;
    this.stopBgm();
    if (theme === "christmas" && this.ctx && !this.christmasBgmBuffer) {
      void this.preloadChristmasBgm();
    }
    if (theme === "winter" && this.ctx && !this.winterBgmBuffer) {
      void this.preloadWinterBgm();
    }
    if (theme === "trophy" && this.ctx && !this.trophyBgmBuffer) {
      void this.preloadTrophyBgm();
    }
    if (this.unlocked && !this.muted) {
      this.startBgm();
    }
  }
  getMusicTheme() {
    return this.musicTheme;
  }
  getBgmState() {
    const mode = this.christmasBgmSource !== null ? "christmas_track" : this.winterBgmSource !== null ? "winter_track" : this.trophyBgmSource !== null ? "trophy_track" : this.synthBgmTimer !== null ? "synth" : "stopped";
    return {
      theme: this.musicTheme,
      unlocked: this.isUnlocked(),
      muted: this.muted,
      playing: mode !== "stopped" && !this.muted && this.isUnlocked(),
      mode,
      christmasLoaded: this.christmasBgmBuffer !== null,
      winterLoaded: this.winterBgmBuffer !== null,
      trophyLoaded: this.trophyBgmBuffer !== null
    };
  }
  async preloadChristmasBgm() {
    if (!this.ctx || this.christmasBgmBuffer || this.christmasBgmLoading) return;
    this.christmasBgmLoading = true;
    try {
      const res = await fetch("assets/audio/bgm_christmas.mp3");
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.christmasBgmBuffer = decoded;
      if (this.musicTheme === "christmas" && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
    } finally {
      this.christmasBgmLoading = false;
    }
  }
  async preloadWinterBgm() {
    if (!this.ctx || this.winterBgmBuffer || this.winterBgmLoading) return;
    this.winterBgmLoading = true;
    try {
      const res = await fetch("assets/audio/bgm_winter.mp3");
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.winterBgmBuffer = decoded;
      if (this.musicTheme === "winter" && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
    } finally {
      this.winterBgmLoading = false;
    }
  }
  async preloadTrophyBgm() {
    if (!this.ctx || this.trophyBgmBuffer || this.trophyBgmLoading) return;
    this.trophyBgmLoading = true;
    try {
      const res = await fetch("assets/audio/bgm_trophy.mp3");
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.trophyBgmBuffer = decoded;
      if (this.musicTheme === "trophy" && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
    } finally {
      this.trophyBgmLoading = false;
    }
  }
  startBgm() {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    if (this.musicTheme === "trophy") {
      if (this.trophyBgmBuffer) {
        if (this.trophyBgmSource !== null) return;
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.trophyBgmBuffer;
        src.loop = true;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(this.trophyBgmVolume, now + 0.5);
        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);
        this.trophyBgmSource = src;
        this.trophyBgmGain = gain;
        return;
      }
      void this.preloadTrophyBgm();
    }
    if (this.musicTheme === "winter") {
      if (this.winterBgmBuffer) {
        if (this.winterBgmSource !== null) return;
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.winterBgmBuffer;
        src.loop = true;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(this.winterBgmVolume, now + 0.55);
        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);
        this.winterBgmSource = src;
        this.winterBgmGain = gain;
        return;
      }
      void this.preloadWinterBgm();
    }
    if (this.musicTheme === "christmas") {
      if (this.christmasBgmBuffer) {
        if (this.christmasBgmSource !== null) return;
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.christmasBgmBuffer;
        src.loop = true;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(this.christmasBgmVolume, now + 0.45);
        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);
        this.christmasBgmSource = src;
        this.christmasBgmGain = gain;
        return;
      }
      void this.preloadChristmasBgm();
    }
    if (this.synthBgmTimer !== null) return;
    const isSchool = this.musicTheme === "school";
    const isMarket = this.musicTheme === "market";
    const isCastle = this.musicTheme === "castle" || this.musicTheme === "trophy";
    const isChristmas = this.musicTheme === "christmas";
    const isWinter = this.musicTheme === "winter";
    const stepMs = isWinter ? 340 : isSchool ? 258 : isMarket ? 268 : isChristmas ? 272 : isCastle ? 288 : 315;
    const stepSec = stepMs / 1e3;
    const tick = () => {
      if (this.muted || !this.ctx || !this.bgmGain || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime + 0.03;
      const step = this.synthBgmStep % 64;
      const barIndex = Math.floor(step / 8);
      const stepInBar = step % 8;
      this.synthBgmStep = (this.synthBgmStep + 1) % 64;
      if (this.musicTheme === "christmas" || this.musicTheme === "winter") {
        const bar2 = CHRISTMAS_BGM_BARS[barIndex];
        const isNightWinter = this.musicTheme === "winter";
        if (stepInBar === 0) {
          this.playPadChord(bar2.pad, now, stepSec * 8.4, isNightWinter ? 0.048 : 0.042);
        }
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar2.bass), now, stepSec * 2.4, isNightWinter ? 0.072 : 0.088);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar2.fifth), now, stepSec * 2.2, isNightWinter ? 0.06 : 0.074);
        }
        const arpMidi2 = bar2.arp[stepInBar];
        if (arpMidi2 !== void 0) {
          const accent = stepInBar === 0 || stepInBar === 4 ? 1.15 : 0.85;
          this.playHarpPluck(midiToFreq(arpMidi2), now, stepSec * 2.1, (isNightWinter ? 0.038 : 0.045) * accent);
        }
        const mel2 = CHRISTMAS_BGM_MELODY[step];
        if (mel2 !== null) {
          this.playCelestaNote(midiToFreq(mel2), now, stepSec * 3, isNightWinter ? 0.088 : 0.095, isNightWinter ? 3 : 2);
        }
        const bell = CHRISTMAS_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 3.2, isNightWinter ? 0.056 : 0.046, 3);
        }
        if (stepInBar === 2 || stepInBar === 6) {
          this.playSleighBellShimmer(now, isNightWinter ? 0.038 : 0.052);
        }
        return;
      }
      if (this.musicTheme === "castle" || this.musicTheme === "trophy") {
        const bar2 = CASTLE_BGM_BARS[barIndex];
        if (stepInBar === 0) {
          this.playPadChord(bar2.pad, now, stepSec * 8.4, 0.036);
        }
        const hornChord = CASTLE_BGM_HORN[step];
        if (hornChord !== null) {
          const hornDur = stepInBar === 0 ? stepSec * 3.8 : stepSec * 2.4;
          this.playRoyalHornChord(hornChord, now, hornDur, 0.034);
        }
        if (stepInBar === 0) {
          this.playBassNote(midiToFreq(bar2.bass), now, stepSec * 3.7, 0.084);
          this.playRoyalTimpani(midiToFreq(bar2.bass), now, stepSec * 2.2, 0.085);
        } else if (stepInBar === 4) {
          this.playBassNote(midiToFreq(bar2.fifth), now, stepSec * 3.2, 0.068);
          if (barIndex % 2 === 1) {
            this.playRoyalTimpani(midiToFreq(bar2.fifth), now, stepSec * 1.6, 0.052);
          }
        }
        const arpMidi2 = bar2.arp[stepInBar];
        if (arpMidi2 !== void 0) {
          const accent = stepInBar === 0 || stepInBar === 4 ? 1.18 : 0.84;
          this.playHarpsichordNote(midiToFreq(arpMidi2), now, stepSec * 1.55, 0.044 * accent);
        }
        const mel2 = CASTLE_BGM_MELODY[step];
        if (mel2 !== null) {
          this.playCelestaNote(midiToFreq(mel2), now, stepSec * 2.7, 0.068, 2);
          this.playHarpsichordNote(midiToFreq(mel2), now, stepSec * 1.8, 0.038);
        }
        const bell = CASTLE_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 3.2, 0.032, 3);
        }
        return;
      }
      if (this.musicTheme === "market") {
        const bar2 = MARKET_BGM_BARS[barIndex];
        if (stepInBar === 0) {
          this.playPadChord(bar2.pad, now, stepSec * 8.2, 0.028);
        }
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar2.bass), now, stepSec * 1.5, 0.088);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar2.fifth), now, stepSec * 1.5, 0.075);
        }
        const arpMidi2 = bar2.arp[stepInBar];
        if (arpMidi2 !== void 0) {
          this.playHarpPluck(midiToFreq(arpMidi2), now, stepSec * 1.7, stepInBar % 2 === 0 ? 0.036 : 0.024);
        }
        const mel2 = MARKET_BGM_MELODY[step];
        if (mel2 !== null) {
          this.playMarimbaNote(midiToFreq(mel2), now, stepSec * 2.2, 0.082);
        }
        const bell = MARKET_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 2.6, 0.036, 3);
        }
        return;
      }
      if (this.musicTheme === "school") {
        const bar2 = SCHOOL_BGM_BARS[barIndex];
        if (stepInBar === 0) {
          this.playPadChord(bar2.pad, now, stepSec * 8.2, 0.026);
        }
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar2.bass), now, stepSec * 1.4, 0.095);
        } else if (stepInBar === 2) {
          this.playPizzicatoBass(midiToFreq(bar2.bass + 12), now, stepSec * 0.9, 0.055);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar2.fifth), now, stepSec * 1.3, 0.082);
        } else if (stepInBar === 6) {
          this.playPizzicatoBass(midiToFreq(bar2.bass + 7), now, stepSec * 0.95, 0.058);
        }
        if (stepInBar % 2 === 0) {
          this.playClockTick(now, stepInBar % 4 === 0 ? 1180 : 920, 0.024);
        }
        const arpMidi2 = bar2.arp[stepInBar];
        if (arpMidi2 !== void 0 && stepInBar % 2 === 1) {
          this.playHarpPluck(midiToFreq(arpMidi2), now, stepSec * 1.6, 0.032);
        }
        const mel2 = SCHOOL_BGM_MELODY[step];
        if (mel2 !== null) {
          this.playMarimbaNote(midiToFreq(mel2), now, stepSec * 2.1, 0.088);
        }
        const box = SCHOOL_BGM_BOX[step];
        if (box !== null) {
          this.playCelestaNote(midiToFreq(box), now + 0.02, stepSec * 2.8, 0.032, 3.5);
        }
        return;
      }
      const bar = BGM_BARS[barIndex];
      if (stepInBar === 0) {
        this.playPadChord(bar.pad, now, stepSec * 8.4, 0.036);
      }
      if (stepInBar === 0) {
        this.playBassNote(midiToFreq(bar.bass), now, stepSec * 3.8, 0.075);
      } else if (stepInBar === 4) {
        this.playBassNote(midiToFreq(bar.fifth), now, stepSec * 3.4, 0.058);
      }
      const arpMidi = bar.arp[stepInBar];
      if (arpMidi !== void 0) {
        const accent = stepInBar === 0 || stepInBar === 4 ? 1.12 : 0.85;
        this.playHarpPluck(midiToFreq(arpMidi), now, stepSec * 2.2, 0.044 * accent);
      }
      const mel = BGM_MELODY[step];
      if (mel !== null) {
        this.playCelestaNote(midiToFreq(mel), now, stepSec * 3, 0.068);
      }
      const chime = BGM_CHIMES[step];
      if (chime !== null) {
        this.playCelestaNote(midiToFreq(chime), now + 0.04, stepSec * 3.8, 0.026, 3.02);
      }
    };
    tick();
    this.synthBgmTimer = window.setInterval(tick, stepMs);
  }
  playMarimbaNote(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const fund = ctx.createOscillator();
    const harm = ctx.createOscillator();
    fund.type = "sine";
    harm.type = "triangle";
    fund.frequency.setValueAtTime(freq, startTime);
    harm.frequency.setValueAtTime(freq * 4, startTime);
    const harmEnv = ctx.createGain();
    harmEnv.gain.setValueAtTime(peakGain * 0.28, startTime);
    harmEnv.gain.exponentialRampToValueAtTime(1e-4, startTime + 0.055);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 5e-3);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.25, startTime + Math.min(0.16, duration * 0.45));
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    fund.connect(env);
    harm.connect(harmEnv);
    harmEnv.connect(this.bgmGain);
    env.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.36;
      env.connect(send);
      send.connect(this.fxSend);
    }
    fund.start(startTime);
    harm.start(startTime);
    fund.stop(startTime + duration + 0.03);
    harm.stop(startTime + 0.08);
  }
  playPizzicatoBass(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq * 1.01, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.03);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(680, startTime);
    filter.frequency.exponentialRampToValueAtTime(190, startTime + Math.min(0.22, duration));
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 8e-3);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
  playClockTick(startTime, freq, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, startTime + 0.025);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 2e-3);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + 0.035);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + 0.04);
  }
  stopBgm() {
    if (this.synthBgmTimer !== null) {
      window.clearInterval(this.synthBgmTimer);
      this.synthBgmTimer = null;
    }
    const fadeOutSource = (src, gain) => {
      if (!src) return;
      try {
        if (this.ctx && gain && this.ctx.state === "running") {
          const now = this.ctx.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(1e-4, gain.gain.value), now);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
          src.stop(now + 0.24);
        } else {
          src.stop();
        }
      } catch {
      }
      src.onended = () => {
        try {
          src.disconnect();
          gain?.disconnect();
        } catch {
        }
      };
    };
    if (this.christmasBgmSource !== null) {
      const src = this.christmasBgmSource;
      const gain = this.christmasBgmGain;
      this.christmasBgmSource = null;
      this.christmasBgmGain = null;
      fadeOutSource(src, gain);
    }
    if (this.winterBgmSource !== null) {
      const src = this.winterBgmSource;
      const gain = this.winterBgmGain;
      this.winterBgmSource = null;
      this.winterBgmGain = null;
      fadeOutSource(src, gain);
    }
    if (this.trophyBgmSource !== null) {
      const src = this.trophyBgmSource;
      const gain = this.trophyBgmGain;
      this.trophyBgmSource = null;
      this.trophyBgmGain = null;
      fadeOutSource(src, gain);
    }
  }
  // --- Multi-Instrument BGM Synthesizers ---
  playPadChord(midiNotes, startTime, duration, peakPerVoice) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(520, startTime);
    filter.frequency.linearRampToValueAtTime(1080, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(560, startTime + duration);
    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(1e-4, startTime);
    chordGain.gain.linearRampToValueAtTime(1, startTime + Math.min(0.65, duration * 0.25));
    chordGain.gain.setValueAtTime(0.95, startTime + duration * 0.7);
    chordGain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    filter.connect(chordGain);
    chordGain.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.28;
      chordGain.connect(send);
      send.connect(this.fxSend);
    }
    for (const midi of midiNotes) {
      const freq = midiToFreq(midi);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const vGain = ctx.createGain();
      oscA.type = "triangle";
      oscB.type = "sine";
      oscA.frequency.setValueAtTime(freq * 0.997, startTime);
      oscB.frequency.setValueAtTime(freq * 1.003, startTime);
      vGain.gain.value = peakPerVoice;
      oscA.connect(vGain);
      oscB.connect(vGain);
      vGain.connect(filter);
      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.05);
      oscB.stop(startTime + duration + 0.05);
    }
  }
  playHarpPluck(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sawtooth";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.14;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(Math.min(3400, freq * 6.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.3), startTime + 0.24);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 8e-3);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.32;
      env.connect(send);
      send.connect(this.fxSend);
    }
    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }
  playCelestaNote(freq, startTime, duration, peakGain, harmonicRatio = 2.756) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(freq, startTime);
    mod.type = "sine";
    mod.frequency.setValueAtTime(freq * harmonicRatio, startTime);
    modGain.gain.setValueAtTime(freq * 0.9, startTime);
    modGain.gain.exponentialRampToValueAtTime(0.5, startTime + Math.min(0.28, duration * 0.45));
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.setValueAtTime(peakGain * 0.35, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration * 0.55);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 9e-3);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.32, startTime + duration * 0.35);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(this.bgmGain);
    env.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.52;
      env.connect(send);
      send.connect(this.fxSend);
    }
    carrier.start(startTime);
    mod.start(startTime);
    overtone.start(startTime);
    carrier.stop(startTime + duration + 0.04);
    mod.stop(startTime + duration + 0.04);
    overtone.stop(startTime + duration + 0.04);
  }
  playBassNote(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(freq * 0.5, startTime);
    const subGain = ctx.createGain();
    subGain.gain.value = 0.45;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(320, startTime);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.09);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);
    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.04);
    sub.stop(startTime + duration + 0.04);
  }
  playHarpsichordNote(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.26;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.25;
    filter.frequency.setValueAtTime(Math.min(5400, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.1), startTime + Math.min(0.28, duration));
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 4e-3);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + Math.min(0.14, duration * 0.45));
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.28;
      env.connect(send);
      send.connect(this.fxSend);
    }
    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }
  playRoyalHornChord(midiNotes, startTime, duration, peakPerVoice) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(420, startTime);
    filter.frequency.linearRampToValueAtTime(1450, startTime + Math.min(0.28, duration * 0.35));
    filter.frequency.exponentialRampToValueAtTime(620, startTime + duration);
    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(1e-4, startTime);
    chordGain.gain.linearRampToValueAtTime(1, startTime + Math.min(0.16, duration * 0.22));
    chordGain.gain.setValueAtTime(0.88, startTime + duration * 0.68);
    chordGain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    filter.connect(chordGain);
    chordGain.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.38;
      chordGain.connect(send);
      send.connect(this.fxSend);
    }
    for (const midi of midiNotes) {
      const freq = midiToFreq(midi);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = "sawtooth";
      oscB.type = "triangle";
      oscA.frequency.setValueAtTime(freq * 0.998, startTime);
      oscB.frequency.setValueAtTime(freq * 1.002, startTime);
      const vGain = ctx.createGain();
      vGain.gain.value = peakPerVoice;
      oscA.connect(vGain);
      oscB.connect(vGain);
      vGain.connect(filter);
      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.05);
      oscB.stop(startTime + duration + 0.05);
    }
  }
  playRoyalTimpani(freq, startTime, duration, peakGain) {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.18, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.055);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 8e-3);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }
  // --- SFX Preloading & Playback ---
  async preloadSfx() {
    if (!this.ctx) return;
    await Promise.all(
      WAV_SFX.map(async (name) => {
        try {
          const res = await fetch(`assets/audio/sfx_${name}.wav`);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const buf = await this.ctx.decodeAudioData(arr);
          this.sfxBuffers.set(name, buf);
        } catch {
        }
      })
    );
  }
  playSfx(name, volume = 0.65) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
      });
    }
    if (name === "spell_cast") {
      this.playMagicalSpellCast(volume);
      return;
    }
    if (name === "monster_caught") {
      this.playMagicalBanish(volume);
      return;
    }
    if (name === "monster_appear") {
      this.playMonsterAppear(void 0, volume);
      return;
    }
    if (name === "monster_banish") {
      this.playMonsterBanish(void 0, volume);
      return;
    }
    if (name === "snow_footstep") {
      this.playSnowFootstep(volume);
      return;
    }
    if (name === "winter_sparkle") {
      this.playWinterSparkle(volume);
      return;
    }
    if (name === "winter_glow") {
      this.playWinterGlow(volume);
      return;
    }
    const buf = this.sfxBuffers.get(name);
    if (buf && name !== "key_tap" && name !== "footstep") {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.sfxGain);
      src.start(0);
      return;
    }
    this.playSynthSfx(name, volume);
  }
  getMonsterPitchScale(speciesId) {
    const jitter = (Math.random() - 0.5) * 0.16;
    if (speciesId === "slime") return 0.92 + jitter;
    if (speciesId === "fluff") return 1.18 + jitter;
    if (speciesId === "imp") return 1.05 + jitter;
    return 1 + (Math.random() - 0.45) * 0.22;
  }
  pickMonsterVariant(key, count) {
    const prev = this.lastMonsterVariant.get(key) ?? -1;
    let next = Math.floor(Math.random() * count);
    if (count > 1 && next === prev) {
      next = (next + 1 + Math.floor(Math.random() * (count - 1))) % count;
    }
    this.lastMonsterVariant.set(key, next);
    return next;
  }
  scheduleVocalVoice(params) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const {
      startTime,
      duration,
      type,
      freqPoints,
      peakGain,
      attack = 0.01,
      filterType = "lowpass",
      filterFreqStart = 3200,
      filterFreqEnd,
      filterQ = 1.6,
      formantFreq,
      formantGainDb = 8,
      overtoneRatio = 0,
      overtoneGain = 0,
      vibratoHz = 0,
      vibratoDepth = 0,
      echoSend = 0.2
    } = params;
    const osc = ctx.createOscillator();
    osc.type = type;
    const firstFreq = Math.max(40, freqPoints[0]?.freq ?? 440);
    osc.frequency.setValueAtTime(firstFreq, startTime);
    for (let i = 1; i < freqPoints.length; i++) {
      const pt = freqPoints[i];
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, pt.freq),
        startTime + Math.max(5e-3, pt.dt)
      );
    }
    let overtoneOsc = null;
    let overtoneGainNode = null;
    if (overtoneRatio > 0 && overtoneGain > 0) {
      overtoneOsc = ctx.createOscillator();
      overtoneOsc.type = "sine";
      overtoneOsc.frequency.setValueAtTime(firstFreq * overtoneRatio, startTime);
      for (let i = 1; i < freqPoints.length; i++) {
        const pt = freqPoints[i];
        overtoneOsc.frequency.exponentialRampToValueAtTime(
          Math.max(60, pt.freq * overtoneRatio),
          startTime + Math.max(5e-3, pt.dt)
        );
      }
      overtoneGainNode = ctx.createGain();
      overtoneGainNode.gain.value = overtoneGain;
    }
    let lfo = null;
    if (vibratoHz > 0 && vibratoDepth > 0) {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(vibratoHz, startTime);
      lfoGain.gain.setValueAtTime(vibratoDepth, startTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      if (overtoneOsc) {
        lfoGain.connect(overtoneOsc.frequency);
      }
    }
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = filterQ;
    filter.frequency.setValueAtTime(Math.max(120, filterFreqStart), startTime);
    if (filterFreqEnd !== void 0) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(120, filterFreqEnd),
        startTime + duration
      );
    }
    let tailFilter = filter;
    if (formantFreq && formantFreq > 150) {
      const formant = ctx.createBiquadFilter();
      formant.type = "peaking";
      formant.frequency.setValueAtTime(formantFreq, startTime);
      formant.Q.value = 3.2;
      formant.gain.value = formantGainDb;
      filter.connect(formant);
      tailFilter = formant;
    }
    const env = ctx.createGain();
    const atk = Math.min(attack, duration * 0.35);
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(Math.max(2e-4, peakGain), startTime + atk);
    env.gain.setValueAtTime(Math.max(2e-4, peakGain * 0.86), startTime + Math.max(atk + 5e-3, duration * 0.62));
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc.connect(filter);
    if (overtoneOsc && overtoneGainNode) {
      overtoneOsc.connect(overtoneGainNode);
      overtoneGainNode.connect(filter);
    }
    tailFilter.connect(env);
    env.connect(this.sfxGain);
    if (this.fxSend && echoSend > 0) {
      const send = ctx.createGain();
      send.gain.value = echoSend;
      env.connect(send);
      send.connect(this.fxSend);
    }
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
    if (overtoneOsc) {
      overtoneOsc.start(startTime);
      overtoneOsc.stop(startTime + duration + 0.03);
    }
    if (lfo) {
      lfo.start(startTime);
      lfo.stop(startTime + duration + 0.03);
    }
  }
  /**
   * Comical rubber-toy squeak ("SQUEEK!"): bright sawtooth/triangle pitch bend through
   * a resonant formant boost with a sharp harmonic whistle overtone.
   */
  scheduleRubberSqueak(startTime, duration, fStart, fPeak, fEnd, volume, vibratoHz = 0, vibratoDepth = 0) {
    const v = Math.max(0.08, Math.min(1, volume));
    this.scheduleVocalVoice({
      startTime,
      duration,
      type: "sawtooth",
      freqPoints: [
        { dt: 0, freq: fStart },
        { dt: duration * 0.45, freq: fPeak },
        { dt: duration, freq: fEnd }
      ],
      peakGain: 0.28 * v,
      attack: 7e-3,
      filterType: "lowpass",
      filterFreqStart: Math.min(4800, fStart * 3.1),
      filterFreqEnd: Math.min(5400, fPeak * 2.9),
      filterQ: 2.8,
      formantFreq: Math.min(4200, fPeak * 1.45),
      formantGainDb: 9.5,
      overtoneRatio: 2,
      overtoneGain: 0.34,
      vibratoHz,
      vibratoDepth,
      echoSend: 0.22
    });
  }
  scheduleCutePoofPop(startTime, pitchScale, volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const v = Math.max(0.08, Math.min(1, volume));
    this.scheduleVocalVoice({
      startTime,
      duration: 0.11,
      type: "sine",
      freqPoints: [
        { dt: 0, freq: 380 * pitchScale },
        { dt: 0.04, freq: 1420 * pitchScale },
        { dt: 0.11, freq: 720 * pitchScale }
      ],
      peakGain: 0.36 * v,
      attack: 5e-3,
      filterType: "lowpass",
      filterFreqStart: 4200,
      filterQ: 1.8,
      overtoneRatio: 2,
      overtoneGain: 0.28,
      echoSend: 0.28
    });
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.7;
      bp.frequency.setValueAtTime(1700, startTime);
      bp.frequency.exponentialRampToValueAtTime(3800, startTime + 0.11);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(1e-4, startTime);
      nEnv.gain.linearRampToValueAtTime(0.16 * v, startTime + 0.012);
      nEnv.gain.exponentialRampToValueAtTime(1e-4, startTime + 0.14);
      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      noise.start(startTime);
      noise.stop(startTime + 0.16);
    }
  }
  /**
   * Clearly audible, funny, squeaky monster pop-out noises when a monster appears,
   * peeks out, is revealed by the flashlight, or is encountered.
   * Features 3 distinct comical vocal variants per species + random pitch jitter.
   */
  playMonsterAppear(speciesId, volume = 0.88) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {
      });
    }
    const t = this.ctx.currentTime;
    if (this.lastMonsterAppearTime >= 0 && t - this.lastMonsterAppearTime < 0.1) {
      return;
    }
    this.lastMonsterAppearTime = t;
    const v = Math.max(0.12, Math.min(1, volume));
    const species = speciesId ?? ["slime", "fluff", "imp"][Math.floor(Math.random() * 3)];
    const p = this.getMonsterPitchScale(species);
    const variant = this.pickMonsterVariant(`appear_${species}`, 3);
    this.lastMonsterSfx = { type: "appear", species, variant, time: performance.now() };
    this.duckBgm(0.38, 0.44);
    if (species === "slime") {
      if (variant === 0) {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.15,
          type: "triangle",
          freqPoints: [
            { dt: 0, freq: 240 * p },
            { dt: 0.075, freq: 760 * p },
            { dt: 0.15, freq: 540 * p }
          ],
          peakGain: 0.36 * v,
          attack: 8e-3,
          filterType: "lowpass",
          filterFreqStart: 1200 * p,
          filterFreqEnd: 2800 * p,
          filterQ: 3.4,
          formantFreq: 950 * p,
          formantGainDb: 8,
          overtoneRatio: 2,
          overtoneGain: 0.26,
          vibratoHz: 24,
          vibratoDepth: 34,
          echoSend: 0.22
        });
        this.scheduleRubberSqueak(t + 0.115, 0.15, 720 * p, 1380 * p, 980 * p, v * 0.95, 28, 42);
      } else if (variant === 1) {
        const syllables = [
          { dt: 0, dur: 0.085, f0: 320, f1: 680, f2: 490 },
          { dt: 0.08, dur: 0.085, f0: 420, f1: 860, f2: 640 },
          { dt: 0.16, dur: 0.145, f0: 620, f1: 1260, f2: 960 }
        ];
        for (const s of syllables) {
          this.scheduleVocalVoice({
            startTime: t + s.dt,
            duration: s.dur,
            type: "triangle",
            freqPoints: [
              { dt: 0, freq: s.f0 * p },
              { dt: s.dur * 0.52, freq: s.f1 * p },
              { dt: s.dur, freq: s.f2 * p }
            ],
            peakGain: 0.34 * v,
            attack: 7e-3,
            filterType: "lowpass",
            filterFreqStart: 2200 * p,
            filterFreqEnd: 3400 * p,
            filterQ: 2.8,
            formantFreq: s.f1 * p * 1.15,
            formantGainDb: 7.5,
            overtoneRatio: 2,
            overtoneGain: 0.25,
            vibratoHz: 28,
            vibratoDepth: 36,
            echoSend: 0.2
          });
        }
      } else {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.21,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 210 * p },
            { dt: 0.08, freq: 620 * p },
            { dt: 0.14, freq: 410 * p },
            { dt: 0.21, freq: 720 * p }
          ],
          peakGain: 0.29 * v,
          attack: 6e-3,
          filterType: "lowpass",
          filterFreqStart: 1100 * p,
          filterFreqEnd: 2600 * p,
          filterQ: 3.6,
          vibratoHz: 20,
          vibratoDepth: 48,
          echoSend: 0.2
        });
        this.scheduleRubberSqueak(t + 0.17, 0.11, 880 * p, 1460 * p, 1180 * p, v * 0.9, 0, 0);
      }
    } else if (species === "fluff") {
      if (variant === 0) {
        this.scheduleRubberSqueak(t, 0.115, 760 * p, 1480 * p, 1020 * p, v, 0, 0);
        this.scheduleRubberSqueak(t + 0.11, 0.15, 920 * p, 1740 * p, 1240 * p, v * 0.95, 32, 46);
      } else if (variant === 1) {
        this.scheduleRubberSqueak(t, 0.08, 720 * p, 1220 * p, 960 * p, v * 0.88);
        this.scheduleRubberSqueak(t + 0.085, 0.08, 860 * p, 1420 * p, 1120 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.17, 0.14, 980 * p, 1820 * p, 1420 * p, v, 30, 52);
      } else {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.12,
          type: "sine",
          freqPoints: [
            { dt: 0, freq: 540 * p },
            { dt: 0.12, freq: 1080 * p }
          ],
          peakGain: 0.34 * v,
          attack: 8e-3,
          filterType: "lowpass",
          filterFreqStart: 3200,
          overtoneRatio: 2,
          overtoneGain: 0.32,
          echoSend: 0.22
        });
        this.scheduleRubberSqueak(t + 0.1, 0.18, 980 * p, 1780 * p, 1340 * p, v, 28, 54);
      }
    } else {
      if (variant === 0) {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.09,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 440 * p },
            { dt: 0.05, freq: 880 * p },
            { dt: 0.09, freq: 680 * p }
          ],
          peakGain: 0.28 * v,
          attack: 6e-3,
          filterType: "lowpass",
          filterFreqStart: 1800 * p,
          filterFreqEnd: 3200 * p,
          filterQ: 3.4,
          formantFreq: 1450 * p,
          formantGainDb: 9,
          echoSend: 0.2
        });
        this.scheduleRubberSqueak(t + 0.085, 0.08, 690 * p, 1140 * p, 890 * p, v * 0.85);
        this.scheduleRubberSqueak(t + 0.165, 0.125, 820 * p, 1520 * p, 1180 * p, v * 0.96, 26, 42);
      } else if (variant === 1) {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.135,
          type: "triangle",
          freqPoints: [
            { dt: 0, freq: 330 * p },
            { dt: 0.07, freq: 980 * p },
            { dt: 0.135, freq: 740 * p }
          ],
          peakGain: 0.36 * v,
          attack: 7e-3,
          filterType: "lowpass",
          filterFreqStart: 2200,
          filterFreqEnd: 3600,
          filterQ: 2.6,
          formantFreq: 1250 * p,
          formantGainDb: 8.5,
          overtoneRatio: 2,
          overtoneGain: 0.28,
          echoSend: 0.22
        });
        this.scheduleRubberSqueak(t + 0.125, 0.13, 940 * p, 1640 * p, 1160 * p, v, 30, 44);
      } else {
        this.scheduleRubberSqueak(t, 0.075, 760 * p, 1220 * p, 920 * p, v * 0.86);
        this.scheduleRubberSqueak(t + 0.08, 0.075, 860 * p, 1340 * p, 1040 * p, v * 0.9);
        this.scheduleRubberSqueak(t + 0.16, 0.15, 680 * p, 1580 * p, 1280 * p, v, 24, 48);
      }
    }
  }
  /**
   * Hilarious, clearly audible monster banishment vocalizations timed with the 3D spin-out
   * & starburst vanish: startled squeak/yelp -> comical spinning/helium/slide-whistle squeal -> cartoon pop!
   */
  playMonsterBanish(speciesId, volume = 0.95) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {
      });
    }
    const t = this.ctx.currentTime;
    const v = Math.max(0.15, Math.min(1, volume));
    const species = speciesId ?? ["slime", "fluff", "imp"][Math.floor(Math.random() * 3)];
    const p = this.getMonsterPitchScale(species);
    const variant = this.pickMonsterVariant(`banish_${species}`, 3);
    this.lastMonsterSfx = { type: "banish", species, variant, time: performance.now() };
    this.duckBgm(0.75, 0.36);
    if (species === "slime") {
      if (variant === 0) {
        this.scheduleRubberSqueak(t, 0.12, 340 * p, 940 * p, 680 * p, v * 0.95);
        this.scheduleVocalVoice({
          startTime: t + 0.11,
          duration: 0.46,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 620 * p },
            { dt: 0.15, freq: 1320 * p },
            { dt: 0.3, freq: 520 * p },
            { dt: 0.46, freq: 1580 * p }
          ],
          peakGain: 0.31 * v,
          attack: 0.012,
          filterType: "lowpass",
          filterFreqStart: 2800,
          filterFreqEnd: 4200,
          filterQ: 2.6,
          formantFreq: 1350 * p,
          formantGainDb: 8.5,
          overtoneRatio: 2,
          overtoneGain: 0.3,
          vibratoHz: 18,
          vibratoDepth: 62,
          echoSend: 0.28
        });
        this.scheduleCutePoofPop(t + 0.56, p * 1.08, v);
      } else if (variant === 1) {
        this.scheduleRubberSqueak(t, 0.16, 980 * p, 1620 * p, 1180 * p, v, 32, 55);
        this.scheduleVocalVoice({
          startTime: t + 0.15,
          duration: 0.42,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 1240 * p },
            { dt: 0.12, freq: 860 * p },
            { dt: 0.26, freq: 1480 * p },
            { dt: 0.42, freq: 1860 * p }
          ],
          peakGain: 0.29 * v,
          attack: 0.01,
          filterType: "lowpass",
          filterFreqStart: 3200,
          filterFreqEnd: 4800,
          filterQ: 3.1,
          formantFreq: 1650 * p,
          formantGainDb: 9,
          vibratoHz: 24,
          vibratoDepth: 70,
          echoSend: 0.26
        });
        this.scheduleCutePoofPop(t + 0.55, p * 1.16, v);
      } else {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.52,
          type: "triangle",
          freqPoints: [
            { dt: 0, freq: 380 * p },
            { dt: 0.1, freq: 980 * p },
            { dt: 0.22, freq: 440 * p },
            { dt: 0.36, freq: 1180 * p },
            { dt: 0.52, freq: 1680 * p }
          ],
          peakGain: 0.36 * v,
          attack: 0.01,
          filterType: "lowpass",
          filterFreqStart: 2400,
          filterFreqEnd: 4200,
          filterQ: 2.8,
          formantFreq: 1200 * p,
          formantGainDb: 8,
          overtoneRatio: 2,
          overtoneGain: 0.34,
          vibratoHz: 16,
          vibratoDepth: 58,
          echoSend: 0.28
        });
        this.scheduleCutePoofPop(t + 0.53, p * 1.12, v);
      }
    } else if (species === "fluff") {
      if (variant === 0) {
        this.scheduleRubberSqueak(t, 0.11, 820 * p, 1620 * p, 1180 * p, v);
        this.scheduleVocalVoice({
          startTime: t + 0.1,
          duration: 0.45,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 880 * p },
            { dt: 0.16, freq: 1740 * p },
            { dt: 0.3, freq: 1120 * p },
            { dt: 0.45, freq: 2050 * p }
          ],
          peakGain: 0.28 * v,
          attack: 0.01,
          filterType: "lowpass",
          filterFreqStart: 3600,
          filterFreqEnd: 5200,
          filterQ: 2.6,
          formantFreq: 1900 * p,
          formantGainDb: 9,
          overtoneRatio: 1.5,
          overtoneGain: 0.26,
          vibratoHz: 24,
          vibratoDepth: 68,
          echoSend: 0.28
        });
        this.scheduleCutePoofPop(t + 0.54, p * 1.18, v);
      } else if (variant === 1) {
        const squeaks = [
          { dt: 0, dur: 0.11, f0: 760, f1: 1320, f2: 980 },
          { dt: 0.125, dur: 0.1, f0: 920, f1: 1560, f2: 1180 },
          { dt: 0.235, dur: 0.09, f0: 1100, f1: 1840, f2: 1420 },
          { dt: 0.335, dur: 0.14, f0: 1260, f1: 2200, f2: 1760 }
        ];
        for (const sq of squeaks) {
          this.scheduleRubberSqueak(t + sq.dt, sq.dur, sq.f0 * p, sq.f1 * p, sq.f2 * p, v * 0.96, 26, 40);
        }
        this.scheduleCutePoofPop(t + 0.49, p * 1.24, v);
      } else {
        this.scheduleRubberSqueak(t, 0.075, 860 * p, 1460 * p, 1080 * p, v * 0.9);
        this.scheduleRubberSqueak(t + 0.085, 0.075, 980 * p, 1620 * p, 1220 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.17, 0.075, 1120 * p, 1780 * p, 1380 * p, v * 0.95);
        this.scheduleRubberSqueak(t + 0.255, 0.26, 1040 * p, 2120 * p, 1860 * p, v, 28, 65);
        this.scheduleCutePoofPop(t + 0.52, p * 1.2, v);
      }
    } else {
      if (variant === 0) {
        this.scheduleRubberSqueak(t, 0.11, 520 * p, 1280 * p, 920 * p, v);
        this.scheduleVocalVoice({
          startTime: t + 0.105,
          duration: 0.45,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 1120 * p },
            { dt: 0.18, freq: 480 * p },
            { dt: 0.34, freq: 1460 * p },
            { dt: 0.45, freq: 1840 * p }
          ],
          peakGain: 0.3 * v,
          attack: 0.01,
          filterType: "lowpass",
          filterFreqStart: 3200,
          filterFreqEnd: 4600,
          filterQ: 2.7,
          formantFreq: 1550 * p,
          formantGainDb: 9,
          overtoneRatio: 2,
          overtoneGain: 0.28,
          vibratoHz: 21,
          vibratoDepth: 60,
          echoSend: 0.28
        });
        this.scheduleCutePoofPop(t + 0.55, p * 1.14, v);
      } else if (variant === 1) {
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.18,
          type: "sawtooth",
          freqPoints: [
            { dt: 0, freq: 920 * p },
            { dt: 0.09, freq: 560 * p },
            { dt: 0.18, freq: 1080 * p }
          ],
          peakGain: 0.29 * v,
          attack: 8e-3,
          filterType: "lowpass",
          filterFreqStart: 2600,
          filterFreqEnd: 3800,
          filterQ: 3,
          formantFreq: 1300 * p,
          formantGainDb: 8.5,
          vibratoHz: 22,
          vibratoDepth: 54,
          echoSend: 0.22
        });
        this.scheduleRubberSqueak(t + 0.18, 0.09, 840 * p, 1380 * p, 1020 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.275, 0.24, 960 * p, 1880 * p, 1520 * p, v, 26, 62);
        this.scheduleCutePoofPop(t + 0.52, p * 1.15, v);
      } else {
        this.scheduleRubberSqueak(t, 0.1, 760 * p, 1460 * p, 1080 * p, v * 0.96);
        this.scheduleVocalVoice({
          startTime: t + 0.11,
          duration: 0.39,
          type: "sine",
          freqPoints: [
            { dt: 0, freq: 440 * p },
            { dt: 0.14, freq: 720 * p },
            { dt: 0.39, freq: 2250 * p }
          ],
          peakGain: 0.36 * v,
          attack: 0.01,
          filterType: "lowpass",
          filterFreqStart: 4800,
          overtoneRatio: 2,
          overtoneGain: 0.34,
          vibratoHz: 19,
          vibratoDepth: 48,
          echoSend: 0.3
        });
        this.scheduleCutePoofPop(t + 0.5, p * 1.2, v);
      }
    }
  }
  /**
   * Rich magical spell-casting sound:
   * - Soft swirling bandpass noise whoosh
   * - Rising resonant magic sweep with shimmer vibrato
   * - Sparkling FM/additive celesta-bell arpeggio cascading upward into echo
   */
  playMagicalSpellCast(volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.1, Math.min(1, volume));
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(380, t);
      bp.frequency.exponentialRampToValueAtTime(3200, t + 0.24);
      bp.frequency.exponentialRampToValueAtTime(950, t + 0.58);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(1e-4, t);
      nEnv.gain.linearRampToValueAtTime(0.18 * v, t + 0.12);
      nEnv.gain.exponentialRampToValueAtTime(1e-4, t + 0.58);
      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.45;
        nEnv.connect(send);
        send.connect(this.fxSend);
      }
      noise.start(t);
      noise.stop(t + 0.62);
    }
    const sweep1 = ctx.createOscillator();
    const sweep2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    sweep1.type = "sine";
    sweep2.type = "triangle";
    sweep1.frequency.setValueAtTime(440, t);
    sweep1.frequency.exponentialRampToValueAtTime(1174.66, t + 0.34);
    sweep2.frequency.setValueAtTime(659.25, t);
    sweep2.frequency.exponentialRampToValueAtTime(1760, t + 0.34);
    lfo.frequency.value = 9.5;
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(sweep1.frequency);
    lfoGain.connect(sweep2.frequency);
    const sweepFilter = ctx.createBiquadFilter();
    sweepFilter.type = "lowpass";
    sweepFilter.frequency.setValueAtTime(900, t);
    sweepFilter.frequency.exponentialRampToValueAtTime(4200, t + 0.28);
    const sEnv = ctx.createGain();
    sEnv.gain.setValueAtTime(1e-4, t);
    sEnv.gain.linearRampToValueAtTime(0.12 * v, t + 0.08);
    sEnv.gain.exponentialRampToValueAtTime(1e-4, t + 0.48);
    sweep1.connect(sweepFilter);
    sweep2.connect(sweepFilter);
    sweepFilter.connect(sEnv);
    sEnv.connect(this.sfxGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.55;
      sEnv.connect(send);
      send.connect(this.fxSend);
    }
    lfo.start(t);
    sweep1.start(t);
    sweep2.start(t);
    lfo.stop(t + 0.5);
    sweep1.stop(t + 0.5);
    sweep2.stop(t + 0.5);
    const sparkleMidi = [74, 78, 81, 85, 88, 90, 93, 98];
    sparkleMidi.forEach((midi, idx) => {
      const noteTime = t + idx * 0.044;
      const dur = 0.38 + idx * 0.045;
      this.playMagicBellTone(midiToFreq(midi), noteTime, dur, 0.145 * v, 2.756, 0.62);
    });
  }
  /**
   * Sparkling monster-banishment finale sound:
   * - High twinkling crystal star chimes
   * - Warm luminous major-9th magical resolution chord
   * - Soft ascending stardust poof
   */
  playMagicalBanish(volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.1, Math.min(1, volume));
    const twinkles = [
      { midi: 86, dt: 0, g: 0.13 },
      { midi: 90, dt: 0.055, g: 0.12 },
      { midi: 93, dt: 0.11, g: 0.13 },
      { midi: 97, dt: 0.16, g: 0.11 },
      { midi: 98, dt: 0.22, g: 0.14 },
      { midi: 102, dt: 0.29, g: 0.095 },
      { midi: 105, dt: 0.37, g: 0.08 }
    ];
    for (const tw of twinkles) {
      this.playMagicBellTone(midiToFreq(tw.midi), t + tw.dt, 0.58, tw.g * v, 3.01, 0.72);
    }
    const chord = [62, 69, 73, 76, 78];
    chord.forEach((midi, i) => {
      const start = t + 0.03 + i * 0.025;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(midiToFreq(midi), start);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, start);
      filter.frequency.exponentialRampToValueAtTime(850, start + 0.85);
      const env = ctx.createGain();
      env.gain.setValueAtTime(1e-4, start);
      env.gain.linearRampToValueAtTime(0.065 * v, start + 0.06);
      env.gain.exponentialRampToValueAtTime(1e-4, start + 0.92);
      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.55;
        env.connect(send);
        send.connect(this.fxSend);
      }
      osc.start(start);
      osc.stop(start + 0.96);
    });
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.Q.value = 2;
      hp.frequency.setValueAtTime(2400, t + 0.02);
      hp.frequency.exponentialRampToValueAtTime(5200, t + 0.32);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(1e-4, t + 0.02);
      nEnv.gain.linearRampToValueAtTime(0.09 * v, t + 0.08);
      nEnv.gain.exponentialRampToValueAtTime(1e-4, t + 0.42);
      noise.connect(hp);
      hp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      noise.start(t + 0.02);
      noise.stop(t + 0.45);
    }
  }
  playMagicBellTone(freq, startTime, duration, peakGain, modRatio, echoAmount) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(freq, startTime);
    mod.type = "sine";
    mod.frequency.setValueAtTime(freq * modRatio, startTime);
    modGain.gain.setValueAtTime(freq * 1.15, startTime);
    modGain.gain.exponentialRampToValueAtTime(1, startTime + Math.min(0.22, duration * 0.45));
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(freq * 2, startTime);
    shimmerGain.gain.setValueAtTime(peakGain * 0.42, startTime);
    shimmerGain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration * 0.55);
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 6e-3);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + duration * 0.32);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.sfxGain);
    env.connect(this.sfxGain);
    if (this.fxSend && echoAmount > 0) {
      const send = ctx.createGain();
      send.gain.value = echoAmount;
      env.connect(send);
      send.connect(this.fxSend);
    }
    carrier.start(startTime);
    mod.start(startTime);
    shimmer.start(startTime);
    carrier.stop(startTime + duration + 0.03);
    mod.stop(startTime + duration + 0.03);
    shimmer.stop(startTime + duration + 0.03);
  }
  playSynthTone(freq, startTime, duration, type, peakGain, endFreq) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== void 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(1e-4, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
  playSynthSfx(name, volume) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const v = Math.max(0.05, Math.min(1, volume));
    switch (name) {
      case "key_tap": {
        const pitch = 520 + Math.random() * 90;
        this.playSynthTone(pitch, t, 0.055, "triangle", 0.16 * v, pitch * 0.72);
        break;
      }
      case "footstep": {
        const pitch = 155 + Math.random() * 35;
        this.playSynthTone(pitch, t, 0.05, "sine", 0.09 * v, 85);
        break;
      }
      case "click": {
        this.playSynthTone(640, t, 0.07, "triangle", 0.2 * v, 880);
        break;
      }
      case "error": {
        this.playSynthTone(240, t, 0.14, "sawtooth", 0.14 * v, 175);
        this.playSynthTone(185, t + 0.11, 0.16, "sawtooth", 0.12 * v, 140);
        break;
      }
      case "coin": {
        this.playSynthTone(988, t, 0.09, "sine", 0.22 * v);
        this.playSynthTone(1319, t + 0.08, 0.22, "sine", 0.24 * v);
        break;
      }
      case "shop_buy": {
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => {
          this.playSynthTone(f, t + i * 0.06, 0.2, "triangle", 0.2 * v);
        });
        break;
      }
      case "level_up": {
        const notes = [523, 659, 784, 1047, 1319, 1568];
        notes.forEach((f, i) => {
          this.playMagicBellTone(f, t + i * 0.085, 0.45, 0.16 * v, 2.756, 0.5);
        });
        break;
      }
      case "gift_deliver": {
        const notes = [698.46, 880, 1046.5, 1396.91, 1760];
        notes.forEach((f, i) => {
          this.playMagicBellTone(f, t + i * 0.065, 0.52, 0.17 * v, 2.5, 0.58);
        });
        this.playSleighBellShimmer(t + 0.03, 0.085 * v, true);
        this.playSleighBellShimmer(t + 0.22, 0.07 * v, true);
        break;
      }
    }
  }
  playSleighBellShimmer(startTime, peakGain, toSfx = false) {
    if (!this.ctx || !this.noiseBuffer) return;
    const dest = toSfx ? this.sfxGain : this.bgmGain;
    if (!dest) return;
    const ctx = this.ctx;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(6800, startTime);
    bp.Q.value = 2.8;
    const env = ctx.createGain();
    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + 0.17);
    noise.connect(bp);
    bp.connect(env);
    env.connect(dest);
    noise.start(startTime);
    noise.stop(startTime + 0.19);
    const bellFreqs = [3520, 4435, 5274];
    for (let i = 0; i < bellFreqs.length; i++) {
      const osc = ctx.createOscillator();
      const bEnv = ctx.createGain();
      const t0 = startTime + i * 8e-3;
      osc.type = "sine";
      osc.frequency.setValueAtTime(bellFreqs[i], t0);
      bEnv.gain.setValueAtTime(1e-4, t0);
      bEnv.gain.linearRampToValueAtTime(peakGain * 0.28, t0 + 4e-3);
      bEnv.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.14);
      osc.connect(bEnv);
      bEnv.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    }
  }
  recordWinterSfx(name) {
    this.winterSfxCounts[name] += 1;
    this.lastWinterSfx = {
      name,
      count: this.winterSfxCounts[name],
      time: this.ctx ? this.ctx.currentTime : performance.now() * 1e-3
    };
  }
  playSnowFootstep(volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.snowStepLeft = !this.snowStepLeft;
    const sideBias = this.snowStepLeft ? 0.94 : 1.06;
    const jitter = 0.94 + Math.random() * 0.12;
    this.recordWinterSfx("snow_footstep");
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = "triangle";
    thumpOsc.frequency.setValueAtTime(132 * sideBias * jitter, t);
    thumpOsc.frequency.exponentialRampToValueAtTime(58, t + 0.07);
    thumpGain.gain.setValueAtTime(1e-4, t);
    thumpGain.gain.linearRampToValueAtTime(0.11 * v, t + 8e-3);
    thumpGain.gain.exponentialRampToValueAtTime(1e-4, t + 0.075);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thumpOsc.start(t);
    thumpOsc.stop(t + 0.085);
    if (!this.noiseBuffer) return;
    const maxOffset = Math.max(0.05, this.noiseBuffer.duration - 0.25);
    const crunchSrc = ctx.createBufferSource();
    crunchSrc.buffer = this.noiseBuffer;
    const crunchBp = ctx.createBiquadFilter();
    crunchBp.type = "bandpass";
    crunchBp.frequency.setValueAtTime(1850 * sideBias * jitter, t);
    crunchBp.frequency.linearRampToValueAtTime(2650 * sideBias * jitter, t + 0.065);
    crunchBp.frequency.exponentialRampToValueAtTime(1400, t + 0.16);
    crunchBp.Q.value = 1.45;
    const crunchEnv = ctx.createGain();
    crunchEnv.gain.setValueAtTime(1e-4, t);
    crunchEnv.gain.linearRampToValueAtTime(0.24 * v, t + 0.014);
    crunchEnv.gain.linearRampToValueAtTime(0.13 * v, t + 0.042);
    crunchEnv.gain.linearRampToValueAtTime(0.28 * v, t + 0.064);
    crunchEnv.gain.exponentialRampToValueAtTime(1e-4, t + 0.165);
    crunchSrc.connect(crunchBp);
    crunchBp.connect(crunchEnv);
    crunchEnv.connect(this.sfxGain);
    crunchSrc.start(t, Math.random() * maxOffset, 0.18);
    const grainSrc = ctx.createBufferSource();
    grainSrc.buffer = this.noiseBuffer;
    const grainBp = ctx.createBiquadFilter();
    grainBp.type = "bandpass";
    grainBp.frequency.setValueAtTime(5100 * sideBias * jitter, t + 0.012);
    grainBp.frequency.linearRampToValueAtTime(6400 * jitter, t + 0.085);
    grainBp.Q.value = 2.3;
    const grainEnv = ctx.createGain();
    grainEnv.gain.setValueAtTime(1e-4, t + 0.01);
    grainEnv.gain.linearRampToValueAtTime(0.15 * v, t + 0.025);
    grainEnv.gain.linearRampToValueAtTime(0.06 * v, t + 0.052);
    grainEnv.gain.linearRampToValueAtTime(0.17 * v, t + 0.072);
    grainEnv.gain.exponentialRampToValueAtTime(1e-4, t + 0.15);
    grainSrc.connect(grainBp);
    grainBp.connect(grainEnv);
    grainEnv.connect(this.sfxGain);
    grainSrc.start(t + 0.01, Math.random() * maxOffset, 0.16);
  }
  playWinterSparkle(volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.recordWinterSfx("winter_sparkle");
    const pitchJitter = 0.992 + Math.random() * 0.016;
    const notes = [1318.51, 1975.53, 2637.02];
    notes.forEach((freq, i) => {
      this.playMagicBellTone(
        freq * pitchJitter,
        t + i * 0.052,
        0.48,
        (0.115 - i * 0.012) * v,
        3,
        0.55
      );
    });
    if (this.noiseBuffer) {
      const shimmer = ctx.createBufferSource();
      shimmer.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(5400, t);
      bp.frequency.exponentialRampToValueAtTime(8400, t + 0.24);
      bp.Q.value = 3.2;
      const env = ctx.createGain();
      env.gain.setValueAtTime(1e-4, t);
      env.gain.linearRampToValueAtTime(0.055 * v, t + 0.045);
      env.gain.exponentialRampToValueAtTime(1e-4, t + 0.28);
      shimmer.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      shimmer.start(t, Math.random() * 0.8, 0.3);
    }
  }
  playWinterGlow(volume) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.recordWinterSfx("winter_glow");
    const arp = [880, 1108.73, 1318.51, 1661.22, 1975.53, 2637.02];
    arp.forEach((freq, i) => {
      this.playMagicBellTone(
        freq,
        t + i * 0.052,
        0.64,
        (0.135 - i * 8e-3) * v,
        3,
        0.62
      );
    });
    const glints = [3135.96, 3951.07, 4698.63, 5274.04];
    glints.forEach((freq, i) => {
      const start = t + 0.14 + i * 0.048;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(1e-4, start);
      env.gain.linearRampToValueAtTime(0.042 * v, start + 8e-3);
      env.gain.exponentialRampToValueAtTime(1e-4, start + 0.24);
      osc.connect(env);
      env.connect(this.sfxGain);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.5;
        env.connect(send);
        send.connect(this.fxSend);
      }
      osc.start(start);
      osc.stop(start + 0.26);
    });
    if (this.noiseBuffer) {
      const swell = ctx.createBufferSource();
      swell.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(4200, t);
      bp.frequency.exponentialRampToValueAtTime(7800, t + 0.42);
      bp.Q.value = 2.6;
      const env = ctx.createGain();
      env.gain.setValueAtTime(1e-4, t);
      env.gain.linearRampToValueAtTime(0.07 * v, t + 0.08);
      env.gain.exponentialRampToValueAtTime(1e-4, t + 0.48);
      swell.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      swell.start(t, Math.random() * 0.7, 0.52);
    }
  }
};

// src/world.ts
import * as THREE3 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
  }
}

// src/previewRenderer.ts
import * as THREE2 from "three";
var ModelPreviewRenderer = class {
  renderer = null;
  scene;
  camera;
  stageGroup = new THREE2.Group();
  cache = /* @__PURE__ */ new Map();
  size = 192;
  constructor() {
    this.scene = new THREE2.Scene();
    this.camera = new THREE2.PerspectiveCamera(36, 1, 0.05, 50);
    const hemi = new THREE2.HemisphereLight(16775920, 13285096, 1.75);
    this.scene.add(hemi);
    const key = new THREE2.DirectionalLight(16774624, 2.35);
    key.position.set(3.5, 5.5, 4.5);
    this.scene.add(key);
    const rim = new THREE2.DirectionalLight(12113151, 0.95);
    rim.position.set(-4, 3, -3.5);
    this.scene.add(rim);
    this.scene.add(this.stageGroup);
    try {
      const canvas2 = document.createElement("canvas");
      canvas2.width = this.size;
      canvas2.height = this.size;
      this.renderer = new THREE2.WebGLRenderer({
        canvas: canvas2,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true
      });
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(this.size, this.size, false);
      this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
      this.renderer.toneMapping = THREE2.AgXToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.renderer.setClearColor(0, 0);
    } catch {
      this.renderer = null;
    }
  }
  getCached(cacheKey) {
    return this.cache.get(cacheKey) ?? null;
  }
  renderPreview(template, cacheKey, options = {}) {
    const existing = this.cache.get(cacheKey);
    if (existing) return existing;
    if (!this.renderer) return null;
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    const clone = template.clone(true);
    if (options.colorTint !== void 0) {
      const tint = new THREE2.Color(options.colorTint);
      const tintMat = (src) => {
        if (!(src instanceof THREE2.MeshStandardMaterial)) return src;
        const mat = src.clone();
        mat.map = null;
        mat.color.copy(tint);
        if (options.colorMetallic) {
          mat.metalness = 0.32;
          mat.roughness = 0.26;
          mat.emissive.copy(tint);
          mat.emissiveIntensity = 0.22;
        } else {
          mat.roughness = Math.min(mat.roughness, 0.55);
          mat.emissive.copy(tint);
          mat.emissiveIntensity = options.colorTint === 16777215 ? 0.14 : 0.08;
        }
        mat.needsUpdate = true;
        return mat;
      };
      clone.traverse((obj) => {
        if (obj instanceof THREE2.Mesh) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map(tintMat);
          } else {
            obj.material = tintMat(obj.material);
          }
        }
      });
    }
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, 0, 0);
    clone.scale.set(1, 1, 1);
    clone.updateMatrixWorld(true);
    const box = new THREE2.Box3().setFromObject(clone);
    if (box.isEmpty()) return null;
    const size = box.getSize(new THREE2.Vector3());
    const center = box.getCenter(new THREE2.Vector3());
    clone.position.sub(center);
    this.stageGroup.add(clone);
    clone.updateMatrixWorld(true);
    const maxHoriz = Math.max(size.x, size.z, 0.01);
    const isFlat = !options.isMonster && size.y < maxHoriz * 0.28;
    const elevRad = options.isMonster ? THREE2.MathUtils.degToRad(15) : isFlat ? THREE2.MathUtils.degToRad(48) : THREE2.MathUtils.degToRad(24);
    const yawRad = options.isMonster ? THREE2.MathUtils.degToRad(18) : isFlat ? THREE2.MathUtils.degToRad(26) : THREE2.MathUtils.degToRad(32);
    const sphere = new THREE2.Sphere();
    box.getBoundingSphere(sphere);
    const radius = Math.max(sphere.radius, 0.15);
    const halfFov = THREE2.MathUtils.degToRad(this.camera.fov * 0.5);
    const padding = options.isMonster ? 1.06 : isFlat ? 1.12 : 1.08;
    const dist = radius / Math.sin(halfFov) * padding;
    const cosElev = Math.cos(elevRad);
    this.camera.position.set(
      dist * Math.sin(yawRad) * cosElev,
      dist * Math.sin(elevRad),
      dist * Math.cos(yawRad) * cosElev
    );
    this.camera.lookAt(0, 0, 0);
    this.camera.near = Math.max(0.02, dist - radius * 3);
    this.camera.far = dist + radius * 4;
    this.camera.updateProjectionMatrix();
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL("image/png");
    this.stageGroup.remove(clone);
    this.cache.set(cacheKey, dataUrl);
    return dataUrl;
  }
};

// src/world.ts
var GameWorld = class {
  constructor(canvas2) {
    this.canvas = canvas2;
    this.scene = new THREE3.Scene();
    this.scene.fog = new THREE3.Fog(14348543, 26, 62);
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera = new THREE3.PerspectiveCamera(44, w / h, 0.1, 120);
    this.camera.position.set(-1.5, 11.2, 11.5);
    this.camera.lookAt(-1.5, 0.5, 0);
    this.renderer = new THREE3.WebGLRenderer({ canvas: canvas2, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.sparkleTex = this.createSparkleTexture();
    this.glowTex = this.createGlowTexture();
    this.ringTex = this.createMagicRingTexture();
    this.snowflakeTex = this.createSnowflakeTexture();
    this.texturesToWarm.push(this.sparkleTex, this.glowTex, this.ringTex, this.snowflakeTex);
    for (let i = 0; i < this.magicColors.length; i++) {
      const c = this.magicColors[i];
      this.crystalMaterials.push(
        new THREE3.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.94,
          blending: i % 2 === 0 ? THREE3.NormalBlending : THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      this.starSpriteMaterials.push(
        new THREE3.SpriteMaterial({
          map: this.sparkleTex,
          color: c,
          transparent: true,
          opacity: 0.94,
          blending: i % 2 === 0 ? THREE3.NormalBlending : THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      this.glowSpriteMaterials.push(
        new THREE3.SpriteMaterial({
          map: this.glowTex,
          color: c,
          transparent: true,
          opacity: 0.68,
          blending: THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
    }
    this.wandGlowLight = new THREE3.PointLight(16769126, 0, 6.5, 2);
    this.scene.add(this.wandGlowLight);
    this.spellBurstLight = new THREE3.PointLight(13798655, 0, 10, 2);
    this.scene.add(this.spellBurstLight);
    this.wandAuraMat = new THREE3.SpriteMaterial({
      map: this.sparkleTex,
      color: 16771200,
      transparent: true,
      opacity: 0,
      blending: THREE3.AdditiveBlending,
      depthWrite: false
    });
    this.wandAuraSprite = new THREE3.Sprite(this.wandAuraMat);
    this.wandAuraSprite.visible = false;
    this.scene.add(this.wandAuraSprite);
    this.initVfxPools();
    this.homeEnvGroup.name = "HomeEnvGroup";
    this.schoolEnvGroup.name = "SchoolEnvGroup";
    this.castleEnvGroup.name = "CastleEnvGroup";
    this.marketEnvGroup.name = "MarketEnvGroup";
    this.christmasEnvGroup.name = "ChristmasEnvGroup";
    this.winterEnvGroup.name = "WinterEnvGroup";
    this.trophyEnvGroup.name = "TrophyEnvGroup";
    this.schoolEnvGroup.visible = false;
    this.castleEnvGroup.visible = false;
    this.marketEnvGroup.visible = false;
    this.christmasEnvGroup.visible = false;
    this.winterEnvGroup.visible = false;
    this.trophyEnvGroup.visible = false;
    this.scene.add(this.homeEnvGroup);
    this.scene.add(this.schoolEnvGroup);
    this.scene.add(this.castleEnvGroup);
    this.scene.add(this.marketEnvGroup);
    this.scene.add(this.christmasEnvGroup);
    this.scene.add(this.winterEnvGroup);
    this.scene.add(this.trophyEnvGroup);
    this.xmasHearthLight = new THREE3.PointLight(16751682, 0, 14, 1.8);
    this.xmasHearthLight.position.set(0, 1.35, -4.7);
    this.scene.add(this.xmasHearthLight);
    this.setupSkyAndLights();
    this.setupEnvironmentShell();
    this.setupSchoolEnvironmentShell();
    this.setupCastleEnvironmentShell();
    this.setupMarketEnvironmentShell();
    this.setupChristmasEnvironmentShell();
    this.setupWinterEnvironmentShell();
    this.setupTrophyEnvironmentShell();
    this.witchRoot.position.set(-1.2, 0, 2.2);
    this.scene.add(this.witchRoot);
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  canvas;
  scene;
  camera;
  renderer;
  currentEnv = "home";
  homeEnvGroup = new THREE3.Group();
  schoolEnvGroup = new THREE3.Group();
  castleEnvGroup = new THREE3.Group();
  marketEnvGroup = new THREE3.Group();
  christmasEnvGroup = new THREE3.Group();
  winterEnvGroup = new THREE3.Group();
  trophyEnvGroup = new THREE3.Group();
  skyMat;
  hemiLight;
  sunLight;
  rimLight;
  // Witch's Level 2 Nighttime School flashlight (always in scene, intensity modulated to avoid shader recompiles)
  flashlightGroup = new THREE3.Group();
  flashlightSpotLight;
  flashlightTarget = new THREE3.Object3D();
  flashlightNozzle = new THREE3.Object3D();
  // Christmas Party snowfall, fireplace hearth glow, & flying presents
  snowPoints = null;
  snowSpeeds = null;
  xmasHearthLight;
  xmasTreeMesh = null;
  flyingPresents = [];
  // Winter Wonderland nighttime outdoor atmosphere & 1st-person camera state
  winterSnowPoints = null;
  winterSnowSpeeds = null;
  winterFrostMotes = null;
  winterFrostSpeeds = null;
  winterCrystalSparkles = null;
  winterIceCrystals = [];
  snowflakeTex;
  auroraMat = null;
  fpYaw = 0;
  fpPitch = -0.04;
  fpEyeHeight = 1.62;
  fpMoving = false;
  xmasWinterDoorPos = new THREE3.Vector3(7.55, 0, 0);
  winterCabinDoorPos = new THREE3.Vector3(0, 0, 10.25);
  witchRoot = new THREE3.Group();
  witchModel = null;
  wandArmPivot = null;
  wandTipNode = null;
  hatPivot = null;
  witchFacingAngle = 0;
  castAnimTimer = 0;
  castAnimDuration = 1.25;
  castWandSparkleAccum = 0;
  walkAnimTime = 0;
  floorPlane = null;
  furnitureTemplates = /* @__PURE__ */ new Map();
  monsterTemplates = /* @__PURE__ */ new Map();
  previewRenderer = new ModelPreviewRenderer();
  spots = /* @__PURE__ */ new Map();
  marketStalls = /* @__PURE__ */ new Map();
  highlightedStallId = null;
  gardenShopMeshes = /* @__PURE__ */ new Map();
  schoolShopMeshes = /* @__PURE__ */ new Map();
  castleShopMeshes = /* @__PURE__ */ new Map();
  trophyPedestals = /* @__PURE__ */ new Map();
  trophyDustPoints = null;
  trophyDustSpeeds = null;
  // Castle King & Queen NPC runtime
  kingMesh = null;
  queenMesh = null;
  royaltyRingMesh = null;
  royaltyRingMat = null;
  royaltyBeaconOrb = null;
  royaltyHighlighted = false;
  royaltyHighlightAlpha = 0;
  royaltyInteractPos = new THREE3.Vector3(0, 0, -2.55);
  // Rich sparkling 3D magic VFX pools & shared assets
  burstParticles = [];
  maxParticles = 180;
  burstGeo = new THREE3.OctahedronGeometry(0.11, 0);
  magicColors = [16769126, 13666559, 6484680, 16742331, 7136767, 16777215];
  crystalMaterials = [];
  starSpriteMaterials = [];
  glowSpriteMaterials = [];
  sparkleTex;
  glowTex;
  ringTex;
  expandingRings = [];
  flashHalos = [];
  spellBolts = [];
  banishingMonsters = [];
  wandAuraSprite;
  wandAuraMat;
  wandGlowLight;
  spellBurstLight;
  spellBurstLightTimer = 0;
  tmpVec = new THREE3.Vector3();
  tmpFlashPos = new THREE3.Vector3();
  raycaster = new THREE3.Raycaster();
  pointerNdc = new THREE3.Vector2();
  clickableObjects = [];
  time = 0;
  cameraTarget = new THREE3.Vector3(-1, 0.8, 0.5);
  texturesToWarm = [];
  onMonsterReveal = null;
  setMonsterRevealCallback(cb) {
    this.onMonsterReveal = cb;
  }
  // Playable bounds: home, school, castle, market, christmas, winter
  bounds = { minX: -7.3, maxX: 14.1, minZ: -5.6, maxZ: 5.5 };
  schoolBounds = { minX: -7.7, maxX: 7.7, minZ: -5.5, maxZ: 5.4 };
  castleBounds = { minX: -7.8, maxX: 7.8, minZ: -5.5, maxZ: 5.4 };
  marketBounds = { minX: -8.4, maxX: 8.4, minZ: -5.3, maxZ: 5.3 };
  christmasBounds = { minX: -7.6, maxX: 7.6, minZ: -5, maxZ: 5.2 };
  winterBounds = { minX: -9.2, maxX: 9.2, minZ: -10.8, maxZ: 10 };
  trophyBounds = { minX: -8, maxX: 8, minZ: -5.4, maxZ: 5.4 };
  createSparkleTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, cx);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.22, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.22)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    const outer = size * 0.48;
    const inner = size * 0.09;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = i * Math.PI / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    const outer2 = size * 0.28;
    const inner2 = size * 0.06;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer2 : inner2;
      const a = i * Math.PI / 4 + Math.PI / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    return tex;
  }
  createSnowflakeTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, cx * 0.92);
    grad.addColorStop(0, "rgba(255,255,255,0.96)");
    grad.addColorStop(0.32, "rgba(225,244,255,0.72)");
    grad.addColorStop(0.68, "rgba(185,228,255,0.22)");
    grad.addColorStop(1, "rgba(185,228,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineCap = "round";
    ctx.lineWidth = 2;
    const armLen = size * 0.36;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * armLen, cy + dy * armLen);
      ctx.stroke();
      const bx = cx + dx * (armLen * 0.58);
      const by = cy + dy * (armLen * 0.58);
      const branchLen = armLen * 0.32;
      for (const side of [-1, 1]) {
        const ba = a + side * 0.62;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ba) * branchLen, by + Math.sin(ba) * branchLen);
        ctx.stroke();
      }
    }
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    return tex;
  }
  createGlowTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.28, "rgba(255,255,255,0.75)");
    grad.addColorStop(0.65, "rgba(255,255,255,0.18)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    return tex;
  }
  createMagicRingTexture() {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, cx * 0.56, cx, cx, cx * 0.98);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
    grad.addColorStop(0.62, "rgba(255,255,255,1)");
    grad.addColorStop(0.78, "rgba(255,255,255,0.65)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const sx = cx + Math.cos(a) * (cx * 0.8);
      const sy = cx + Math.sin(a) * (cx * 0.8);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    return tex;
  }
  initVfxPools() {
    const ringPlaneGeo = new THREE3.PlaneGeometry(2.2, 2.2);
    ringPlaneGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE3.MeshBasicMaterial({
        map: this.ringTex,
        color: this.magicColors[i % this.magicColors.length],
        transparent: true,
        opacity: 0,
        blending: THREE3.AdditiveBlending,
        depthWrite: false,
        side: THREE3.DoubleSide
      });
      const mesh = new THREE3.Mesh(ringPlaneGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.expandingRings.push({
        mesh,
        mat,
        active: false,
        life: 0,
        maxLife: 0.7,
        startScale: 0.3,
        endScale: 2.6,
        riseSpeed: 0,
        spinSpeed: 2.5
      });
    }
    for (let i = 0; i < 6; i++) {
      const mat = new THREE3.SpriteMaterial({
        map: this.glowTex,
        color: 16771228,
        transparent: true,
        opacity: 0,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE3.Sprite(mat);
      sprite.visible = false;
      this.scene.add(sprite);
      this.flashHalos.push({
        sprite,
        mat,
        active: false,
        life: 0,
        maxLife: 0.45,
        startScale: 0.4,
        endScale: 3.2
      });
    }
  }
  setupSkyAndLights() {
    const skyGeo = new THREE3.SphereGeometry(55, 24, 16);
    this.skyMat = new THREE3.ShaderMaterial({
      side: THREE3.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE3.Color("#6ec6ff") },
        uHorizon: { value: new THREE3.Color("#fff1d6") },
        uGround: { value: new THREE3.Color("#a6d99c") }
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(mat3(modelMatrix) * position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, -1.0, 1.0);
          vec3 col = h >= 0.0
            ? mix(uHorizon, uZenith, pow(max(h, 1e-4), 0.58))
            : mix(uHorizon, uGround, pow(max(-h, 1e-4), 0.45));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    this.scene.add(new THREE3.Mesh(skyGeo, this.skyMat));
    this.hemiLight = new THREE3.HemisphereLight(16774885, 9414870, 1.45);
    this.scene.add(this.hemiLight);
    this.sunLight = new THREE3.DirectionalLight(16774365, 2.25);
    this.sunLight.position.set(9, 16, 10);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 42;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 14;
    this.sunLight.shadow.camera.bottom = -14;
    this.sunLight.shadow.bias = -5e-4;
    this.scene.add(this.sunLight);
    this.rimLight = new THREE3.DirectionalLight(12769535, 0.65);
    this.rimLight.position.set(-10, 8, -9);
    this.scene.add(this.rimLight);
    this.flashlightSpotLight = new THREE3.SpotLight(16773304, 0, 18, Math.PI / 4.6, 0.58, 1.45);
    this.flashlightSpotLight.position.set(0, 1.1, 2.2);
    this.flashlightTarget.position.set(0, 0.35, -3.5);
    this.flashlightSpotLight.target = this.flashlightTarget;
    this.scene.add(this.flashlightSpotLight);
    this.scene.add(this.flashlightTarget);
  }
  loadRepeatingTexture(url, rx, ry) {
    const loader = new THREE3.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(rx, ry);
    this.texturesToWarm.push(tex);
    return tex;
  }
  createSchoolTileTexture() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const half = size / 2;
    ctx.fillStyle = "#c8bda8";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#9aa8ba";
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
    ctx.strokeStyle = "rgba(42, 48, 66, 0.25)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, 2, half - 4, half - 4);
    ctx.strokeRect(2, half + 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, half + 2, half - 4, half - 4);
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(6, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }
  createContactShadow(radius) {
    const geo = new THREE3.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE3.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { uOpacity: { value: 0.36 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float alpha = (1.0 - smoothstep(0.15, 1.0, d)) * uOpacity;
          gl_FragColor = vec4(0.08, 0.04, 0.16, alpha);
        }
      `
    });
    const m = new THREE3.Mesh(geo, mat);
    m.position.y = 0.025;
    return m;
  }
  setupEnvironmentShell() {
    const woodTex = this.loadRepeatingTexture("assets/textures/wood_floor.jpg", 6, 5);
    const wallTex = this.loadRepeatingTexture("assets/textures/wall_plaster.jpg", 5, 1.4);
    const grassTex = this.loadRepeatingTexture("assets/textures/garden_grass.jpg", 4, 5);
    const walkPlaneGeo = new THREE3.PlaneGeometry(28, 16);
    walkPlaneGeo.rotateX(-Math.PI / 2);
    const walkPlaneMat = new THREE3.MeshBasicMaterial({ visible: false });
    this.floorPlane = new THREE3.Mesh(walkPlaneGeo, walkPlaneMat);
    this.floorPlane.position.set(2.5, 0.01, 0);
    this.scene.add(this.floorPlane);
    const aptFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(16, 0.24, 12.4),
      new THREE3.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
    );
    aptFloor.position.set(0, -0.12, 0);
    aptFloor.receiveShadow = true;
    this.homeEnvGroup.add(aptFloor);
    const bathTile = new THREE3.Mesh(
      new THREE3.BoxGeometry(4.8, 0.02, 3.4),
      new THREE3.MeshStandardMaterial({ color: 14677503, roughness: 0.35 })
    );
    bathTile.position.set(5.45, 0.01, -4.3);
    bathTile.receiveShadow = true;
    this.homeEnvGroup.add(bathTile);
    const gardenFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(7.4, 0.24, 12.4),
      new THREE3.MeshStandardMaterial({ map: grassTex, roughness: 0.85 })
    );
    gardenFloor.position.set(11.6, -0.12, 0);
    gardenFloor.receiveShadow = true;
    this.homeEnvGroup.add(gardenFloor);
    const stoneMat = new THREE3.MeshStandardMaterial({ color: 15129800, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const step = new THREE3.Mesh(new THREE3.CylinderGeometry(0.42, 0.45, 0.05, 12), stoneMat);
      step.position.set(8.2 + i * 1.15, 0.02, 0.5 + (i % 2 === 0 ? -0.25 : 0.25));
      step.receiveShadow = true;
      this.homeEnvGroup.add(step);
    }
    const wallMat = new THREE3.MeshStandardMaterial({ map: wallTex, roughness: 0.82 });
    const trimMat = new THREE3.MeshStandardMaterial({ color: 9394996, roughness: 0.55 });
    const addWall = (w, h, d, x, z) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.homeEnvGroup.add(m);
      const baseboard = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
      baseboard.position.set(x, 0.08, z);
      this.homeEnvGroup.add(baseboard);
    };
    addWall(16.2, 2.8, 0.28, 0, -6.2);
    addWall(0.28, 2.8, 12.6, -8, 0);
    addWall(16.2, 0.28, 0.22, 0, 6.2);
    addWall(0.28, 2.8, 4.4, 8, -4);
    addWall(0.28, 2.8, 3.6, 8, 4.4);
    const lintel = new THREE3.Mesh(new THREE3.BoxGeometry(0.36, 0.34, 4.7), trimMat);
    lintel.position.set(8, 2.63, 0.4);
    lintel.castShadow = true;
    this.homeEnvGroup.add(lintel);
    addWall(0.22, 1.15, 2.8, -3.9, -4.7);
    addWall(0.22, 1.25, 2.8, 3, -4.7);
    const railMat = new THREE3.MeshStandardMaterial({ color: 16249057, roughness: 0.65 });
    const addBorder = (w, d, x, z) => {
      const b = new THREE3.Mesh(new THREE3.BoxGeometry(w, 0.52, d), railMat);
      b.position.set(x, 0.26, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.homeEnvGroup.add(b);
    };
    addBorder(7.4, 0.18, 11.6, -6.15);
    addBorder(7.4, 0.18, 11.6, 6.15);
    addBorder(0.18, 12.4, 15.2, 0);
    const outerGrass = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 32),
      new THREE3.MeshStandardMaterial({ color: 9226616, roughness: 0.95 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.26;
    outerGrass.receiveShadow = true;
    this.homeEnvGroup.add(outerGrass);
  }
  setupSchoolEnvironmentShell() {
    const woodTex = this.loadRepeatingTexture("assets/textures/wood_floor.jpg", 5, 5);
    const tileTex = this.createSchoolTileTexture();
    const classroomFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(12, 0.24, 12.4),
      new THREE3.MeshStandardMaterial({ map: woodTex, color: 14075826, roughness: 0.68 })
    );
    classroomFloor.position.set(-2.4, -0.12, 0);
    classroomFloor.receiveShadow = true;
    this.schoolEnvGroup.add(classroomFloor);
    const hallwayFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(4.8, 0.24, 12.4),
      new THREE3.MeshStandardMaterial({ map: tileTex, roughness: 0.45 })
    );
    hallwayFloor.position.set(6, -0.12, 0);
    hallwayFloor.receiveShadow = true;
    this.schoolEnvGroup.add(hallwayFloor);
    const runner = new THREE3.Mesh(
      new THREE3.BoxGeometry(4.2, 0.02, 2.2),
      new THREE3.MeshStandardMaterial({ color: 4535667, roughness: 0.9 })
    );
    runner.position.set(-1, 0.01, 1.2);
    runner.receiveShadow = true;
    this.schoolEnvGroup.add(runner);
    const upperWallMat = new THREE3.MeshStandardMaterial({ color: 3885680, roughness: 0.82 });
    const wainscotMat = new THREE3.MeshStandardMaterial({ color: 7029800, roughness: 0.58 });
    const trimMat = new THREE3.MeshStandardMaterial({ color: 4860952, roughness: 0.5 });
    const addSchoolWall = (w, h, d, x, z, withWainscot = true) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), upperWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.schoolEnvGroup.add(m);
      if (withWainscot && h > 1.2) {
        const panel = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.525, z);
        panel.receiveShadow = true;
        this.schoolEnvGroup.add(panel);
        const rail = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.08, 0.09, d + 0.08), trimMat);
        rail.position.set(x, 1.06, z);
        this.schoolEnvGroup.add(rail);
      } else {
        const baseboard = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
        baseboard.position.set(x, 0.08, z);
        this.schoolEnvGroup.add(baseboard);
      }
    };
    addSchoolWall(17, 3.1, 0.28, 0, -6.2, true);
    addSchoolWall(0.28, 3.1, 12.6, -8.4, 0, true);
    addSchoolWall(0.28, 3.1, 12.6, 8.4, 0, true);
    addSchoolWall(17, 0.26, 0.22, 0, 6.2, false);
    addSchoolWall(0.24, 1.2, 2.2, 3.6, -5, false);
    const frameMat = new THREE3.MeshStandardMaterial({ color: 15129284, roughness: 0.55 });
    const glassMat = new THREE3.MeshStandardMaterial({
      color: 1452380,
      emissive: 2508956,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    const moonMat = new THREE3.MeshBasicMaterial({ color: 16774072 });
    const starMat = new THREE3.MeshBasicMaterial({ color: 15398143 });
    const moonPoolMat = new THREE3.MeshBasicMaterial({
      color: 8235263,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });
    const addNightWindow = (x, z, rotY, hasMoon) => {
      const win = new THREE3.Group();
      win.position.set(x, 1.98, z);
      win.rotation.y = rotY;
      const outer = new THREE3.Mesh(new THREE3.BoxGeometry(2.15, 1.52, 0.14), frameMat);
      win.add(outer);
      const pane = new THREE3.Mesh(new THREE3.BoxGeometry(1.92, 1.3, 0.16), glassMat);
      win.add(pane);
      const barV = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 1.34, 0.18), frameMat);
      const barH = new THREE3.Mesh(new THREE3.BoxGeometry(1.96, 0.08, 0.18), frameMat);
      win.add(barV, barH);
      const starOffsets = [
        [-0.55, 0.35],
        [-0.25, -0.28],
        [0.45, 0.38],
        [0.62, -0.18],
        [-0.65, -0.35]
      ];
      for (const [sx, sy] of starOffsets) {
        const st = new THREE3.Mesh(new THREE3.SphereGeometry(0.032, 6, 6), starMat);
        st.position.set(sx, sy, 0.09);
        win.add(st);
      }
      if (hasMoon) {
        const moon = new THREE3.Mesh(new THREE3.CircleGeometry(0.22, 18), moonMat);
        moon.position.set(0.38, 0.26, 0.092);
        win.add(moon);
      }
      this.schoolEnvGroup.add(win);
      const pool = new THREE3.Mesh(new THREE3.PlaneGeometry(2.1, 2.6), moonPoolMat);
      pool.rotation.x = -Math.PI / 2;
      if (Math.abs(rotY) < 0.1) {
        pool.position.set(x, 0.02, z + 1.55);
      } else {
        pool.rotation.z = rotY;
        pool.position.set(x + 1.55, 0.02, z);
      }
      this.schoolEnvGroup.add(pool);
    };
    addNightWindow(-5.8, -6.04, 0, false);
    addNightWindow(5.6, -6.04, 0, true);
    addNightWindow(-8.24, -2, Math.PI / 2, true);
    addNightWindow(-8.24, 2.4, Math.PI / 2, false);
    const outerNightGround = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 32),
      new THREE3.MeshStandardMaterial({ color: 1450552, roughness: 0.95 })
    );
    outerNightGround.rotation.x = -Math.PI / 2;
    outerNightGround.position.y = -0.26;
    outerNightGround.receiveShadow = true;
    this.schoolEnvGroup.add(outerNightGround);
  }
  createCobblestoneTexture() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#8b7e6d";
    ctx.fillRect(0, 0, size, size);
    const stonePalette = ["#d8ccb8", "#cfc1aa", "#dfd5c3", "#c6b79f", "#d4c7b2", "#cbbba3"];
    const rows = 6;
    const cols = 4;
    const rowH = size / rows;
    const colW = size / cols;
    for (let r = 0; r < rows; r++) {
      const offsetX = r % 2 === 1 ? colW * 0.5 : 0;
      for (let col = -1; col <= cols; col++) {
        const x = col * colW + offsetX + 3;
        const y = r * rowH + 3;
        const w = colW - 6;
        const h = rowH - 6;
        const colorIdx = Math.abs(r * 7 + col * 13) % stonePalette.length;
        ctx.fillStyle = stonePalette[colorIdx];
        const rad = 8;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, rad);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 250, 238, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(7, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }
  createStallSignTexture(signText, icon, accentHex) {
    const w = 512;
    const h = 128;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const accent = `#${accentHex.toString(16).padStart(6, "0")}`;
    ctx.fillStyle = "#3c2112";
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 20);
    ctx.fill();
    ctx.fillStyle = "#fff9ec";
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, h - 28, 14);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(18, 18, w - 36, h - 36, 12);
    ctx.stroke();
    ctx.fillStyle = "#2c1847";
    ctx.font = 'bold 42px "LilitaOne", "Trebuchet MS", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${icon} ${signText}`, w / 2, h / 2 + 2);
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    this.texturesToWarm.push(tex);
    return tex;
  }
  setupMarketEnvironmentShell() {
    const cobbleTex = this.createCobblestoneTexture();
    const grassTex = this.loadRepeatingTexture("assets/textures/garden_grass.jpg", 9, 9);
    const outerGrass = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 36),
      new THREE3.MeshStandardMaterial({ map: grassTex, color: 10671753, roughness: 0.92 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.18;
    outerGrass.receiveShadow = true;
    this.marketEnvGroup.add(outerGrass);
    const plazaFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(18.8, 0.24, 12.8),
      new THREE3.MeshStandardMaterial({ map: cobbleTex, roughness: 0.78 })
    );
    plazaFloor.position.set(0, -0.12, 0);
    plazaFloor.receiveShadow = true;
    this.marketEnvGroup.add(plazaFloor);
    const medallionOuter = new THREE3.Mesh(
      new THREE3.CylinderGeometry(2.65, 2.72, 0.03, 32),
      new THREE3.MeshStandardMaterial({ color: 15129284, roughness: 0.72 })
    );
    medallionOuter.position.set(0, 0.012, -0.35);
    medallionOuter.receiveShadow = true;
    this.marketEnvGroup.add(medallionOuter);
    const medallionInner = new THREE3.Mesh(
      new THREE3.CylinderGeometry(2.15, 2.15, 0.035, 32),
      new THREE3.MeshStandardMaterial({ color: 14009510, roughness: 0.75 })
    );
    medallionInner.position.set(0, 0.016, -0.35);
    medallionInner.receiveShadow = true;
    this.marketEnvGroup.add(medallionInner);
    const curbMat = new THREE3.MeshStandardMaterial({ color: 12298639, roughness: 0.78 });
    const addCurb = (w, h, d, x, z) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), curbMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.marketEnvGroup.add(m);
    };
    addCurb(19.2, 0.34, 0.38, 0, -6.4);
    addCurb(0.38, 0.34, 13, -9.4, 0);
    addCurb(0.38, 0.34, 13, 9.4, 0);
    addCurb(6.2, 0.3, 0.34, -6.3, 6.35);
    addCurb(6.2, 0.3, 0.34, 6.3, 6.35);
    const flagColors = [16764744, 16739179, 3724191, 10312959, 5617919];
    const flagMats = flagColors.map(
      (hex) => new THREE3.MeshStandardMaterial({ color: hex, roughness: 0.55, side: THREE3.DoubleSide })
    );
    const ropeMat = new THREE3.MeshBasicMaterial({ color: 6044193 });
    const addBuntingSpan = (p1, p2, sag = 0.55, flags = 9) => {
      const curvePts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const pt = new THREE3.Vector3().lerpVectors(p1, p2, t);
        pt.y -= Math.sin(t * Math.PI) * sag;
        curvePts.push(pt);
      }
      const curve = new THREE3.CatmullRomCurve3(curvePts);
      const ropeGeo = new THREE3.TubeGeometry(curve, 16, 0.02, 5, false);
      this.marketEnvGroup.add(new THREE3.Mesh(ropeGeo, ropeMat));
      const flagGeo = new THREE3.ConeGeometry(0.16, 0.28, 3);
      flagGeo.rotateX(Math.PI);
      for (let i = 1; i <= flags; i++) {
        const t = i / (flags + 1);
        const pos = curve.getPoint(t);
        const f = new THREE3.Mesh(flagGeo, flagMats[i % flagMats.length]);
        f.position.set(pos.x, pos.y - 0.14, pos.z);
        this.marketEnvGroup.add(f);
      }
    };
    addBuntingSpan(new THREE3.Vector3(-8.4, 2.72, -5.4), new THREE3.Vector3(0, 2.9, -5.8), 0.42, 9);
    addBuntingSpan(new THREE3.Vector3(0, 2.9, -5.8), new THREE3.Vector3(8.4, 2.72, -5.4), 0.42, 9);
    addBuntingSpan(new THREE3.Vector3(-8.4, 2.72, -5.4), new THREE3.Vector3(-8.4, 2.72, 4.6), 0.52, 8);
    addBuntingSpan(new THREE3.Vector3(8.4, 2.72, -5.4), new THREE3.Vector3(8.4, 2.72, 4.6), 0.52, 8);
  }
  createCastleMarbleTexture() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const half = size / 2;
    ctx.fillStyle = "#efe0be";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#3b264a";
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
    ctx.strokeStyle = "rgba(138, 102, 54, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(half + 10, 22);
    ctx.quadraticCurveTo(half + 64, 54, size - 8, 18);
    ctx.moveTo(14, half + 40);
    ctx.quadraticCurveTo(64, half + 92, half - 10, size - 24);
    ctx.stroke();
    ctx.strokeStyle = "rgba(228, 184, 72, 0.24)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(12, 28);
    ctx.quadraticCurveTo(58, 66, half - 14, 24);
    ctx.moveTo(half + 18, half + 32);
    ctx.quadraticCurveTo(half + 76, half + 84, size - 12, size - 28);
    ctx.stroke();
    ctx.strokeStyle = "#d4a12c";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(2, 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, 2, half - 4, half - 4);
    ctx.strokeRect(2, half + 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, half + 2, half - 4, half - 4);
    ctx.fillStyle = "#f2c144";
    const drawDiamond = (cx, cy, r) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamond(half, half, 11);
    drawDiamond(0, 0, 9);
    drawDiamond(size, 0, 9);
    drawDiamond(0, size, 9);
    drawDiamond(size, size, 9);
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(7, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }
  setupCastleEnvironmentShell() {
    const marbleTex = this.createCastleMarbleTexture();
    const castleFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(17.2, 0.24, 12.6),
      new THREE3.MeshStandardMaterial({ map: marbleTex, roughness: 0.26, metalness: 0.14 })
    );
    castleFloor.position.set(0, -0.12, 0);
    castleFloor.receiveShadow = true;
    this.castleEnvGroup.add(castleFloor);
    const goldMat = new THREE3.MeshStandardMaterial({
      color: 15644722,
      roughness: 0.24,
      metalness: 0.72
    });
    const deepGoldMat = new THREE3.MeshStandardMaterial({
      color: 13209374,
      roughness: 0.3,
      metalness: 0.65
    });
    const crimsonVelvetMat = new THREE3.MeshStandardMaterial({
      color: 9375010,
      roughness: 0.82
    });
    const royalBurgundyMat = new THREE3.MeshStandardMaterial({
      color: 6032416,
      roughness: 0.75
    });
    const royalPurpleVelvetMat = new THREE3.MeshStandardMaterial({
      color: 4133483,
      roughness: 0.74
    });
    const royalNavyMat = new THREE3.MeshStandardMaterial({
      color: 1452907,
      roughness: 0.68
    });
    const creamMarbleMat = new THREE3.MeshStandardMaterial({
      color: 15523001,
      roughness: 0.3,
      metalness: 0.08
    });
    const darkMarbleMat = new THREE3.MeshStandardMaterial({
      color: 3482178,
      roughness: 0.3,
      metalness: 0.12
    });
    const flameGlowMat = new THREE3.MeshStandardMaterial({
      color: 16770180,
      emissive: 16754724,
      emissiveIntensity: 1.9,
      roughness: 0.2
    });
    const crystalGlowMat = new THREE3.MeshStandardMaterial({
      color: 16774614,
      emissive: 16766840,
      emissiveIntensity: 1.45,
      roughness: 0.12,
      metalness: 0.2
    });
    const candleWaxMat = new THREE3.MeshStandardMaterial({
      color: 16774880,
      roughness: 0.65
    });
    const rubyGemMat = new THREE3.MeshStandardMaterial({
      color: 14226488,
      emissive: 12061996,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.25
    });
    const sapphireGemMat = new THREE3.MeshStandardMaterial({
      color: 1595097,
      emissive: 1329336,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.25
    });
    const carpetOuterGold = new THREE3.Mesh(new THREE3.BoxGeometry(2.85, 0.022, 10.7), goldMat);
    carpetOuterGold.position.set(0, 0.011, 0.2);
    carpetOuterGold.receiveShadow = true;
    this.castleEnvGroup.add(carpetOuterGold);
    const carpetCore = new THREE3.Mesh(new THREE3.BoxGeometry(2.44, 0.028, 10.5), crimsonVelvetMat);
    carpetCore.position.set(0, 0.014, 0.2);
    carpetCore.receiveShadow = true;
    this.castleEnvGroup.add(carpetCore);
    for (const sx of [-1.02, 1.02]) {
      const innerStripe = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.032, 10.35), goldMat);
      innerStripe.position.set(sx, 0.016, 0.2);
      this.castleEnvGroup.add(innerStripe);
    }
    for (let mz = -2.2; mz <= 4.6; mz += 1.7) {
      const med = new THREE3.Mesh(new THREE3.CylinderGeometry(0.32, 0.32, 0.033, 4), goldMat);
      med.position.set(0, 0.017, mz);
      this.castleEnvGroup.add(med);
      const medInner = new THREE3.Mesh(new THREE3.CylinderGeometry(0.2, 0.2, 0.035, 4), royalBurgundyMat);
      medInner.position.set(0, 0.018, mz);
      this.castleEnvGroup.add(medInner);
    }
    const daisStep1 = new THREE3.Mesh(new THREE3.BoxGeometry(4.9, 0.12, 2.75), darkMarbleMat);
    daisStep1.position.set(0, 0.06, -4.68);
    daisStep1.receiveShadow = true;
    daisStep1.castShadow = true;
    this.castleEnvGroup.add(daisStep1);
    const step1Trim = new THREE3.Mesh(new THREE3.BoxGeometry(4.98, 0.035, 2.81), goldMat);
    step1Trim.position.set(0, 0.12, -4.68);
    this.castleEnvGroup.add(step1Trim);
    const daisStep2 = new THREE3.Mesh(new THREE3.BoxGeometry(4.4, 0.11, 2.38), creamMarbleMat);
    daisStep2.position.set(0, 0.175, -4.84);
    daisStep2.receiveShadow = true;
    daisStep2.castShadow = true;
    this.castleEnvGroup.add(daisStep2);
    const step2Trim = new THREE3.Mesh(new THREE3.BoxGeometry(4.48, 0.035, 2.44), goldMat);
    step2Trim.position.set(0, 0.23, -4.84);
    this.castleEnvGroup.add(step2Trim);
    const daisStep3 = new THREE3.Mesh(new THREE3.BoxGeometry(3.96, 0.1, 2.02), darkMarbleMat);
    daisStep3.position.set(0, 0.28, -4.96);
    daisStep3.receiveShadow = true;
    daisStep3.castShadow = true;
    this.castleEnvGroup.add(daisStep3);
    const daisGoldEdge = new THREE3.Mesh(new THREE3.BoxGeometry(3.84, 0.024, 1.92), goldMat);
    daisGoldEdge.position.set(0, 0.332, -4.96);
    this.castleEnvGroup.add(daisGoldEdge);
    const daisCarpet = new THREE3.Mesh(new THREE3.BoxGeometry(3.58, 0.03, 1.72), crimsonVelvetMat);
    daisCarpet.position.set(0, 0.336, -4.96);
    daisCarpet.receiveShadow = true;
    this.castleEnvGroup.add(daisCarpet);
    const stairCarpet1 = new THREE3.Mesh(new THREE3.BoxGeometry(2.1, 0.032, 0.42), crimsonVelvetMat);
    stairCarpet1.position.set(0, 0.135, -3.5);
    this.castleEnvGroup.add(stairCarpet1);
    const stairCarpet2 = new THREE3.Mesh(new THREE3.BoxGeometry(2.1, 0.032, 0.38), crimsonVelvetMat);
    stairCarpet2.position.set(0, 0.245, -3.82);
    this.castleEnvGroup.add(stairCarpet2);
    const castleWallMat = new THREE3.MeshStandardMaterial({ color: 13283460, roughness: 0.56 });
    const wainscotMat = new THREE3.MeshStandardMaterial({ color: 4985896, roughness: 0.52 });
    const addCastleWall = (w, h, d, x, z, ornate = true) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), castleWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.castleEnvGroup.add(m);
      const base = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.06, 0.2, d + 0.06), goldMat);
      base.position.set(x, 0.1, z);
      this.castleEnvGroup.add(base);
      if (ornate && h > 1.2) {
        const panel = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.62, z);
        panel.receiveShadow = true;
        this.castleEnvGroup.add(panel);
        const chairRail = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.09, 0.11, d + 0.09), goldMat);
        chairRail.position.set(x, 1.16, z);
        this.castleEnvGroup.add(chairRail);
        const crownMold = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.12, 0.2, d + 0.12), goldMat);
        crownMold.position.set(x, h - 0.1, z);
        this.castleEnvGroup.add(crownMold);
        const frieze = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.06, 0.16, d + 0.06), royalPurpleVelvetMat);
        frieze.position.set(x, h - 0.28, z);
        this.castleEnvGroup.add(frieze);
      }
    };
    addCastleWall(17.4, 3.6, 0.32, 0, -6.3, true);
    addCastleWall(0.32, 3.6, 12.8, -8.6, 0, true);
    addCastleWall(0.32, 3.6, 12.8, 8.6, 0, true);
    addCastleWall(17.4, 0.28, 0.24, 0, 6.3, false);
    const canopyBack = new THREE3.Mesh(new THREE3.BoxGeometry(4.1, 3.2, 0.18), royalPurpleVelvetMat);
    canopyBack.position.set(0, 1.9, -6.08);
    this.castleEnvGroup.add(canopyBack);
    const canopyCenterStripe = new THREE3.Mesh(new THREE3.BoxGeometry(1.75, 3.05, 0.22), crimsonVelvetMat);
    canopyCenterStripe.position.set(0, 1.88, -6.06);
    this.castleEnvGroup.add(canopyCenterStripe);
    for (const side of [-1, 1]) {
      const drape = new THREE3.Mesh(new THREE3.CylinderGeometry(0.24, 0.3, 3.15, 10), crimsonVelvetMat);
      drape.position.set(side * 1.98, 1.85, -5.92);
      this.castleEnvGroup.add(drape);
      const tieBack = new THREE3.Mesh(new THREE3.TorusGeometry(0.27, 0.045, 8, 16), goldMat);
      tieBack.rotation.x = Math.PI / 2;
      tieBack.position.set(side * 1.98, 1.45, -5.92);
      this.castleEnvGroup.add(tieBack);
      const cPillar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.14, 0.16, 3.3, 12), goldMat);
      cPillar.position.set(side * 2.22, 1.8, -5.85);
      cPillar.castShadow = true;
      this.castleEnvGroup.add(cPillar);
      const cCap = new THREE3.Mesh(new THREE3.CylinderGeometry(0.26, 0.16, 0.24, 12), deepGoldMat);
      cCap.position.set(side * 2.22, 3.45, -5.85);
      this.castleEnvGroup.add(cCap);
    }
    const canopyHeader = new THREE3.Mesh(new THREE3.BoxGeometry(4.75, 0.28, 0.55), goldMat);
    canopyHeader.position.set(0, 3.55, -5.86);
    this.castleEnvGroup.add(canopyHeader);
    const canopyArch = new THREE3.Mesh(
      new THREE3.TorusGeometry(1.35, 0.14, 10, 24, Math.PI),
      goldMat
    );
    canopyArch.position.set(0, 3.55, -5.72);
    this.castleEnvGroup.add(canopyArch);
    const crestDisc = new THREE3.Mesh(new THREE3.CylinderGeometry(0.42, 0.42, 0.08, 18), goldMat);
    crestDisc.rotation.x = Math.PI / 2;
    crestDisc.position.set(0, 2.82, -5.92);
    this.castleEnvGroup.add(crestDisc);
    const crestInner = new THREE3.Mesh(new THREE3.CylinderGeometry(0.3, 0.3, 0.1, 18), royalNavyMat);
    crestInner.rotation.x = Math.PI / 2;
    crestInner.position.set(0, 2.82, -5.91);
    this.castleEnvGroup.add(crestInner);
    const crestRuby = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.16, 0), rubyGemMat);
    crestRuby.position.set(0, 2.82, -5.84);
    this.castleEnvGroup.add(crestRuby);
    const topCrownOrb = new THREE3.Mesh(new THREE3.SphereGeometry(0.22, 14, 12), goldMat);
    topCrownOrb.position.set(0, 4.92, -5.72);
    this.castleEnvGroup.add(topCrownOrb);
    const topCrownGem = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.14, 0), sapphireGemMat);
    topCrownGem.position.set(0, 4.92, -5.52);
    this.castleEnvGroup.add(topCrownGem);
    const addOrnatePillar = (cx, cz, torchDir) => {
      const plinth = new THREE3.Mesh(new THREE3.BoxGeometry(0.62, 0.24, 0.62), darkMarbleMat);
      plinth.position.set(cx, 0.12, cz);
      this.castleEnvGroup.add(plinth);
      const base = new THREE3.Mesh(new THREE3.CylinderGeometry(0.28, 0.34, 0.22, 14), goldMat);
      base.position.set(cx, 0.34, cz);
      this.castleEnvGroup.add(base);
      const shaft = new THREE3.Mesh(new THREE3.CylinderGeometry(0.22, 0.24, 2.75, 16), creamMarbleMat);
      shaft.position.set(cx, 1.82, cz);
      shaft.castShadow = true;
      this.castleEnvGroup.add(shaft);
      for (const ry of [0.85, 2.78]) {
        const ring = new THREE3.Mesh(new THREE3.TorusGeometry(0.245, 0.04, 8, 16), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, ry, cz);
        this.castleEnvGroup.add(ring);
      }
      const cap1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.34, 0.23, 0.26, 14), goldMat);
      cap1.position.set(cx, 3.3, cz);
      this.castleEnvGroup.add(cap1);
      const abacus = new THREE3.Mesh(new THREE3.BoxGeometry(0.68, 0.14, 0.68), deepGoldMat);
      abacus.position.set(cx, 3.49, cz);
      this.castleEnvGroup.add(abacus);
      if (torchDir) {
        const tx = cx + torchDir[0] * 0.36;
        const tz = cz + torchDir[1] * 0.36;
        const bracket = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.08, 0.24), goldMat);
        bracket.position.set(cx + torchDir[0] * 0.24, 2.15, cz + torchDir[1] * 0.24);
        this.castleEnvGroup.add(bracket);
        const sconceCup = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.05, 0.22, 10), goldMat);
        sconceCup.position.set(tx, 2.26, tz);
        this.castleEnvGroup.add(sconceCup);
        const flame = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.11, 0), flameGlowMat);
        flame.scale.set(0.85, 1.45, 0.85);
        flame.position.set(tx, 2.46, tz);
        this.castleEnvGroup.add(flame);
      }
    };
    const colSpecs = [
      [-8.25, -5.85, [0.7, 0.7]],
      [-4.25, -5.95, [0, 1]],
      [4.25, -5.95, [0, 1]],
      [8.25, -5.85, [-0.7, 0.7]],
      [-8.25, -1.5, [1, 0]],
      [-8.25, 2.8, [1, 0]],
      [8.25, -1.5, [-1, 0]],
      [8.25, 2.8, [-1, 0]]
    ];
    for (const [cx, cz, dir] of colSpecs) {
      addOrnatePillar(cx, cz, dir);
    }
    const addStandingCandelabra = (x, z) => {
      const g = new THREE3.Group();
      g.position.set(x, 0, z);
      const foot = new THREE3.Mesh(new THREE3.CylinderGeometry(0.18, 0.3, 0.16, 12), goldMat);
      foot.position.y = 0.08;
      g.add(foot);
      const stem = new THREE3.Mesh(new THREE3.CylinderGeometry(0.05, 0.075, 1.72, 10), goldMat);
      stem.position.y = 1;
      stem.castShadow = true;
      g.add(stem);
      const knop = new THREE3.Mesh(new THREE3.SphereGeometry(0.11, 10, 8), deepGoldMat);
      knop.position.y = 1.05;
      g.add(knop);
      const offsets = [
        [0, 1.98, 0],
        [-0.24, 1.88, 0],
        [0.24, 1.88, 0],
        [0, 1.88, -0.24],
        [0, 1.88, 0.24]
      ];
      const armX = new THREE3.Mesh(new THREE3.BoxGeometry(0.52, 0.045, 0.045), goldMat);
      armX.position.y = 1.76;
      g.add(armX);
      const armZ = new THREE3.Mesh(new THREE3.BoxGeometry(0.045, 0.045, 0.52), goldMat);
      armZ.position.y = 1.76;
      g.add(armZ);
      for (const [ox, oy, oz] of offsets) {
        const cup = new THREE3.Mesh(new THREE3.CylinderGeometry(0.065, 0.045, 0.05, 8), goldMat);
        cup.position.set(ox, oy - 0.1, oz);
        g.add(cup);
        const wax = new THREE3.Mesh(new THREE3.CylinderGeometry(0.032, 0.035, 0.18, 8), candleWaxMat);
        wax.position.set(ox, oy, oz);
        g.add(wax);
        const flame = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.06, 0), flameGlowMat);
        flame.scale.set(0.8, 1.45, 0.8);
        flame.position.set(ox, oy + 0.14, oz);
        g.add(flame);
      }
      this.castleEnvGroup.add(g);
    };
    addStandingCandelabra(-2.75, -3.55);
    addStandingCandelabra(2.75, -3.55);
    addStandingCandelabra(-1.85, 5.25);
    addStandingCandelabra(1.85, 5.25);
    const addHangingChandelier = (x, y, z) => {
      const ch = new THREE3.Group();
      ch.position.set(x, y, z);
      const chain = new THREE3.Mesh(new THREE3.CylinderGeometry(0.035, 0.035, 1.1, 8), goldMat);
      chain.position.y = 0.65;
      ch.add(chain);
      const mainRing = new THREE3.Mesh(new THREE3.TorusGeometry(0.72, 0.055, 8, 22), goldMat);
      mainRing.rotation.x = Math.PI / 2;
      ch.add(mainRing);
      const innerRing = new THREE3.Mesh(new THREE3.TorusGeometry(0.38, 0.04, 8, 18), deepGoldMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.24;
      ch.add(innerRing);
      const centerCrystal = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.22, 0), crystalGlowMat);
      centerCrystal.scale.set(1, 1.4, 1);
      centerCrystal.position.y = -0.15;
      ch.add(centerCrystal);
      for (let i = 0; i < 8; i++) {
        const ang = i / 8 * Math.PI * 2;
        const cx = Math.cos(ang) * 0.72;
        const cz = Math.sin(ang) * 0.72;
        const wax = new THREE3.Mesh(new THREE3.CylinderGeometry(0.03, 0.03, 0.16, 6), candleWaxMat);
        wax.position.set(cx, 0.1, cz);
        ch.add(wax);
        const flame = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.055, 0), flameGlowMat);
        flame.scale.set(0.8, 1.4, 0.8);
        flame.position.set(cx, 0.23, cz);
        ch.add(flame);
        const drop = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.055, 0), crystalGlowMat);
        drop.scale.set(0.7, 1.5, 0.7);
        drop.position.set(cx * 0.88, -0.14, cz * 0.88);
        ch.add(drop);
      }
      this.castleEnvGroup.add(ch);
    };
    addHangingChandelier(-4.35, 3.25, -2.55);
    addHangingChandelier(4.35, 3.25, -2.55);
    const stainedColors = [14227002, 1463001, 957524, 8266446, 15381256];
    const leadMat = new THREE3.MeshStandardMaterial({ color: 2497070, roughness: 0.45, metalness: 0.5 });
    const addStainedWindow = (x, z, rotY, colorOffset) => {
      const win = new THREE3.Group();
      win.position.set(x, 2.1, z);
      win.rotation.y = rotY;
      const frame = new THREE3.Mesh(new THREE3.BoxGeometry(1.85, 2.08, 0.16), goldMat);
      win.add(frame);
      const archTop = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.86, 0.09, 8, 18, Math.PI),
        goldMat
      );
      archTop.position.set(0, 1, 0.02);
      win.add(archTop);
      const roseHex = stainedColors[(colorOffset + 2) % stainedColors.length];
      const rosePane = new THREE3.Mesh(
        new THREE3.CircleGeometry(0.32, 14),
        new THREE3.MeshStandardMaterial({
          color: roseHex,
          emissive: roseHex,
          emissiveIntensity: 1.25,
          roughness: 0.15
        })
      );
      rosePane.position.set(0, 1.28, 0.09);
      win.add(rosePane);
      for (let i = 0; i < 3; i++) {
        const hex = stainedColors[(colorOffset + i) % stainedColors.length];
        const paneMat = new THREE3.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.15,
          roughness: 0.18
        });
        const pane = new THREE3.Mesh(new THREE3.BoxGeometry(0.48, 1.82, 0.19), paneMat);
        pane.position.set((i - 1) * 0.54, 0, 0);
        win.add(pane);
      }
      for (const ty of [-0.4, 0.35]) {
        const mullion = new THREE3.Mesh(new THREE3.BoxGeometry(1.68, 0.055, 0.21), leadMat);
        mullion.position.set(0, ty, 0);
        win.add(mullion);
      }
      this.castleEnvGroup.add(win);
      const poolHex = stainedColors[colorOffset % stainedColors.length];
      const poolMat = new THREE3.MeshBasicMaterial({
        color: poolHex,
        transparent: true,
        opacity: 0.14,
        depthWrite: false
      });
      const pool = new THREE3.Mesh(new THREE3.PlaneGeometry(1.85, 2.3), poolMat);
      pool.rotation.x = -Math.PI / 2;
      if (Math.abs(rotY) < 0.1) {
        pool.position.set(x, 0.025, z + 1.45);
      } else if (rotY > 0) {
        pool.rotation.z = rotY;
        pool.position.set(x + 1.45, 0.025, z);
      } else {
        pool.rotation.z = rotY;
        pool.position.set(x - 1.45, 0.025, z);
      }
      this.castleEnvGroup.add(pool);
    };
    addStainedWindow(-6.2, -6.12, 0, 0);
    addStainedWindow(6.2, -6.12, 0, 2);
    addStainedWindow(-8.42, -3.5, Math.PI / 2, 1);
    addStainedWindow(-8.42, 0.8, Math.PI / 2, 3);
    addStainedWindow(8.42, -3.5, -Math.PI / 2, 4);
    addStainedWindow(8.42, 0.8, -Math.PI / 2, 0);
    const bannerColors = [9179433, 1520258, 945726, 5117068, 9179433, 1520258];
    const addWallBanner = (x, z, rotY, hex) => {
      const b = new THREE3.Group();
      b.position.set(x, 2.38, z);
      b.rotation.y = rotY;
      const bar = new THREE3.Mesh(new THREE3.BoxGeometry(1.06, 0.08, 0.08), goldMat);
      bar.position.y = 0.78;
      b.add(bar);
      for (const fx of [-0.55, 0.55]) {
        const finial = new THREE3.Mesh(new THREE3.SphereGeometry(0.08, 10, 8), goldMat);
        finial.position.set(fx, 0.78, 0);
        b.add(finial);
      }
      const goldBacking = new THREE3.Mesh(new THREE3.BoxGeometry(0.9, 1.56, 0.04), goldMat);
      b.add(goldBacking);
      const cloth = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.76, 1.44, 0.06),
        new THREE3.MeshStandardMaterial({ color: hex, roughness: 0.58 })
      );
      b.add(cloth);
      const tip = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.38, 0.34, 4),
        new THREE3.MeshStandardMaterial({ color: hex, roughness: 0.58 })
      );
      tip.rotation.z = Math.PI;
      tip.rotation.y = Math.PI / 4;
      tip.scale.set(1, 1, 0.14);
      tip.position.set(0, -0.88, 0);
      b.add(tip);
      const shield = new THREE3.Mesh(new THREE3.CylinderGeometry(0.22, 0.14, 0.06, 6), goldMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0, 0.12, 0.04);
      b.add(shield);
      const star = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.12, 0), rubyGemMat);
      star.position.set(0, 0.12, 0.08);
      b.add(star);
      this.castleEnvGroup.add(b);
    };
    addWallBanner(-3.05, -6.08, 0, bannerColors[0]);
    addWallBanner(3.05, -6.08, 0, bannerColors[1]);
    addWallBanner(-8.4, 4.4, Math.PI / 2, bannerColors[2]);
    addWallBanner(8.4, 4.4, -Math.PI / 2, bannerColors[3]);
    addWallBanner(-8.4, -5, Math.PI / 2, bannerColors[4]);
    addWallBanner(8.4, -5, -Math.PI / 2, bannerColors[5]);
    const outerCourtyard = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 36),
      new THREE3.MeshStandardMaterial({ color: 3897926, roughness: 0.9 })
    );
    outerCourtyard.rotation.x = -Math.PI / 2;
    outerCourtyard.position.y = -0.26;
    outerCourtyard.receiveShadow = true;
    this.castleEnvGroup.add(outerCourtyard);
  }
  setupChristmasEnvironmentShell() {
    const woodTex = this.loadRepeatingTexture("assets/textures/wood_floor.jpg", 6, 5);
    const parlorFloor = new THREE3.Mesh(
      new THREE3.BoxGeometry(16.8, 0.24, 12.4),
      new THREE3.MeshStandardMaterial({ map: woodTex, color: 15123356, roughness: 0.62 })
    );
    parlorFloor.position.set(0, -0.12, 0);
    parlorFloor.receiveShadow = true;
    this.christmasEnvGroup.add(parlorFloor);
    const goldMat = new THREE3.MeshStandardMaterial({
      color: 15777348,
      metalness: 0.55,
      roughness: 0.32
    });
    const rugOuter = new THREE3.Mesh(
      new THREE3.CylinderGeometry(3.25, 3.25, 0.024, 36),
      goldMat
    );
    rugOuter.position.set(0, 0.012, -1.25);
    rugOuter.receiveShadow = true;
    this.christmasEnvGroup.add(rugOuter);
    const rugInner = new THREE3.Mesh(
      new THREE3.CylinderGeometry(3.05, 3.05, 0.028, 36),
      new THREE3.MeshStandardMaterial({ color: 10361640, roughness: 0.88 })
    );
    rugInner.position.set(0, 0.014, -1.25);
    rugInner.receiveShadow = true;
    this.christmasEnvGroup.add(rugInner);
    const hearthRug = new THREE3.Mesh(
      new THREE3.BoxGeometry(3.4, 0.025, 1.55),
      new THREE3.MeshStandardMaterial({ color: 1727542, roughness: 0.88 })
    );
    hearthRug.position.set(0, 0.013, -4.45);
    hearthRug.receiveShadow = true;
    this.christmasEnvGroup.add(hearthRug);
    const upperWallMat = new THREE3.MeshStandardMaterial({ color: 16248024, roughness: 0.78 });
    const wainscotMat = new THREE3.MeshStandardMaterial({ color: 1920306, roughness: 0.68 });
    const trimMat = new THREE3.MeshStandardMaterial({ color: 6042650, roughness: 0.52 });
    const addXmasWall = (w, h, d, x, z, tall = true) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), upperWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.christmasEnvGroup.add(m);
      if (tall) {
        const panel = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.525, z);
        panel.receiveShadow = true;
        this.christmasEnvGroup.add(panel);
        const rail = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.08, 0.1, d + 0.08), trimMat);
        rail.position.set(x, 1.06, z);
        this.christmasEnvGroup.add(rail);
        const crown = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.1, 0.12, d + 0.1), trimMat);
        crown.position.set(x, h - 0.06, z);
        this.christmasEnvGroup.add(crown);
      } else {
        const baseboard = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
        baseboard.position.set(x, 0.08, z);
        this.christmasEnvGroup.add(baseboard);
      }
    };
    addXmasWall(17, 3.2, 0.28, 0, -6.2, true);
    addXmasWall(0.28, 3.2, 12.6, -8.4, 0, true);
    addXmasWall(0.28, 3.2, 12.6, 8.4, 0, true);
    addXmasWall(17, 0.26, 0.22, 0, 6.2, false);
    const winFrameMat = new THREE3.MeshStandardMaterial({ color: 16249576, roughness: 0.5 });
    const winGlassMat = new THREE3.MeshStandardMaterial({
      color: 1848680,
      emissive: 2773398,
      emissiveIntensity: 0.72,
      roughness: 0.18
    });
    const snowSillMat = new THREE3.MeshStandardMaterial({ color: 15792127, roughness: 0.45 });
    const addWinterWindow = (x, z, rotY) => {
      const wg = new THREE3.Group();
      wg.position.set(x, 2.02, z);
      wg.rotation.y = rotY;
      const frame = new THREE3.Mesh(new THREE3.BoxGeometry(2.05, 1.65, 0.16), winFrameMat);
      wg.add(frame);
      const glass = new THREE3.Mesh(new THREE3.BoxGeometry(1.82, 1.42, 0.19), winGlassMat);
      wg.add(glass);
      wg.add(new THREE3.Mesh(new THREE3.BoxGeometry(1.85, 0.07, 0.22), winFrameMat));
      wg.add(new THREE3.Mesh(new THREE3.BoxGeometry(0.07, 1.45, 0.22), winFrameMat));
      const sill = new THREE3.Mesh(new THREE3.BoxGeometry(2.15, 0.14, 0.28), snowSillMat);
      sill.position.set(0, -0.82, 0.06);
      wg.add(sill);
      this.christmasEnvGroup.add(wg);
    };
    addWinterWindow(-4.8, -6.08, 0);
    addWinterWindow(4.8, -6.08, 0);
    addWinterWindow(-8.28, -2.2, Math.PI / 2);
    addWinterWindow(-8.28, 2.2, Math.PI / 2);
    addWinterWindow(8.28, -2.2, -Math.PI / 2);
    addWinterWindow(8.28, 2.2, -Math.PI / 2);
    const garlandMat = new THREE3.MeshStandardMaterial({ color: 1465901, roughness: 0.72 });
    const bulbMats = [
      new THREE3.MeshStandardMaterial({ color: 16769126, emissive: 16762931, emissiveIntensity: 1.8, roughness: 0.2 }),
      new THREE3.MeshStandardMaterial({ color: 16729173, emissive: 16720435, emissiveIntensity: 1.6, roughness: 0.2 }),
      new THREE3.MeshStandardMaterial({ color: 5038335, emissive: 2276351, emissiveIntensity: 1.5, roughness: 0.2 }),
      new THREE3.MeshStandardMaterial({ color: 5632136, emissive: 2281574, emissiveIntensity: 1.5, roughness: 0.2 })
    ];
    const bulbGeo = new THREE3.SphereGeometry(0.075, 8, 6);
    const addGarlandSpan = (x1, z1, x2, z2, segments = 12) => {
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const gx = x1 + (x2 - x1) * t;
        const gz = z1 + (z2 - z1) * t;
        const droop = Math.sin(t * Math.PI) * 0.26;
        const gy = 3.04 - droop;
        const puff = new THREE3.Mesh(new THREE3.SphereGeometry(0.14, 8, 6), garlandMat);
        puff.position.set(gx, gy, gz);
        this.christmasEnvGroup.add(puff);
        if (i % 2 === 1) {
          const bulb = new THREE3.Mesh(bulbGeo, bulbMats[i % bulbMats.length]);
          bulb.position.set(gx, gy - 0.12, gz + (Math.abs(z1 - z2) < 0.1 ? 0.1 : 0));
          this.christmasEnvGroup.add(bulb);
        }
      }
    };
    addGarlandSpan(-8.1, -6, -1.6, -6, 12);
    addGarlandSpan(1.6, -6, 8.1, -6, 12);
    addGarlandSpan(-8.2, -5.8, -8.2, 5.4, 16);
    addGarlandSpan(8.2, -5.8, 8.2, 5.4, 16);
    const outerSnow = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 36),
      new THREE3.MeshStandardMaterial({ color: 14478074, roughness: 0.85 })
    );
    outerSnow.rotation.x = -Math.PI / 2;
    outerSnow.position.y = -0.26;
    outerSnow.receiveShadow = true;
    this.christmasEnvGroup.add(outerSnow);
    const snowCount = 220;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 4.5 + Math.random() * 14.5;
      snowPositions[i * 3] = Math.cos(angle) * rad;
      snowPositions[i * 3 + 1] = 0.5 + Math.random() * 11;
      snowPositions[i * 3 + 2] = Math.sin(angle) * rad;
      snowSpeeds[i] = 0.65 + Math.random() * 0.85;
    }
    const snowGeo = new THREE3.BufferGeometry();
    snowGeo.setAttribute("position", new THREE3.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE3.PointsMaterial({
      map: this.glowTex,
      color: 16777215,
      size: 0.28,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.snowPoints = new THREE3.Points(snowGeo, snowMat);
    this.snowSpeeds = snowSpeeds;
    this.christmasEnvGroup.add(this.snowPoints);
    const doorGroup = new THREE3.Group();
    doorGroup.position.set(8.22, 0, 0);
    doorGroup.rotation.y = -Math.PI / 2;
    const doorFrame = new THREE3.Mesh(
      new THREE3.BoxGeometry(1.52, 2.38, 0.22),
      new THREE3.MeshStandardMaterial({ color: 16054527, roughness: 0.45 })
    );
    doorFrame.position.set(0, 1.19, 0);
    doorGroup.add(doorFrame);
    const doorPortal = new THREE3.Mesh(
      new THREE3.BoxGeometry(1.22, 2.12, 0.26),
      new THREE3.MeshStandardMaterial({
        color: 3897560,
        emissive: 5023999,
        emissiveIntensity: 0.95,
        roughness: 0.2
      })
    );
    doorPortal.position.set(0, 1.12, 0);
    doorGroup.add(doorPortal);
    const doorSign = new THREE3.Mesh(
      new THREE3.BoxGeometry(1.36, 0.22, 0.28),
      new THREE3.MeshStandardMaterial({ color: 15777348, emissive: 14261030, emissiveIntensity: 0.45, roughness: 0.3 })
    );
    doorSign.position.set(0, 2.42, 0.04);
    doorGroup.add(doorSign);
    doorGroup.userData.winterDoor = "to_winter";
    doorGroup.traverse((o) => {
      o.userData.winterDoor = "to_winter";
    });
    this.christmasEnvGroup.add(doorGroup);
    this.clickableObjects.push(doorGroup);
  }
  createSnowGroundTexture() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#dceaff";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 48; i++) {
      const x = i * 53 % size;
      const y = i * 97 % size;
      const r = 18 + i % 5 * 9;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? "rgba(255,255,255,0.48)" : "rgba(182,208,245,0.34)");
      g.addColorStop(1, "rgba(220,234,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let i = 0; i < 120; i++) {
      const sx = (i * 71 + 19) % size;
      const sy = (i * 113 + 37) % size;
      ctx.fillRect(sx, sy, 2, 2);
    }
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(14, 14);
    this.texturesToWarm.push(tex);
    return tex;
  }
  setupWinterEnvironmentShell() {
    const snowTex = this.createSnowGroundTexture();
    const ground = new THREE3.Mesh(
      new THREE3.CircleGeometry(46, 48),
      new THREE3.MeshStandardMaterial({
        map: snowTex,
        color: 15135487,
        roughness: 0.72,
        metalness: 0.04
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    this.winterEnvGroup.add(ground);
    const stoneMat = new THREE3.MeshStandardMaterial({ color: 9149112, roughness: 0.78 });
    const stonePathCoords = [
      [0, 9.2, 0.72],
      [0.25, 7.7, 0.65],
      [-0.22, 6.2, 0.68],
      [0.18, 4.7, 0.66],
      [-0.18, 3.2, 0.64],
      [0.12, 1.7, 0.68],
      [-0.1, 0.2, 0.68],
      [0, -1.4, 0.74],
      [-2.2, -1.8, 0.56],
      [2.2, -1.8, 0.56],
      [-2.2, -5.8, 0.54],
      [2.2, -5.8, 0.54],
      [0, -7.2, 0.66]
    ];
    for (const [sx, sz, sr] of stonePathCoords) {
      const stone = new THREE3.Mesh(new THREE3.CylinderGeometry(sr, sr * 1.06, 0.06, 12), stoneMat);
      stone.position.set(sx, 0.02, sz);
      stone.receiveShadow = true;
      this.winterEnvGroup.add(stone);
    }
    const bankMat = new THREE3.MeshStandardMaterial({ color: 14676223, roughness: 0.62 });
    const bankCoords = [
      [-11.5, -6, 3.4, 1.2],
      [-11.8, 1.5, 3.2, 1.1],
      [-10.2, 8.2, 3, 1],
      [11.5, -6, 3.4, 1.2],
      [11.8, 1.5, 3.2, 1.1],
      [10.2, 8.2, 3, 1],
      [-5.5, -13.2, 3.8, 1.35],
      [5.5, -13.2, 3.8, 1.35],
      [0, -14, 4.2, 1.5]
    ];
    for (const [bx, bz, br, bh] of bankCoords) {
      const bank = new THREE3.Mesh(new THREE3.SphereGeometry(br, 16, 10), bankMat);
      bank.scale.set(1.2, bh / br, 1);
      bank.position.set(bx, -0.2, bz);
      bank.receiveShadow = true;
      this.winterEnvGroup.add(bank);
    }
    const woodMat = new THREE3.MeshStandardMaterial({ color: 6044194, roughness: 0.72 });
    const postGeo = new THREE3.BoxGeometry(0.18, 0.92, 0.18);
    const addFenceSegment = (x1, z1, x2, z2) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      const midX = (x1 + x2) * 0.5;
      const midZ = (z1 + z2) * 0.5;
      for (const ry of [0.34, 0.68]) {
        const rail = new THREE3.Mesh(new THREE3.BoxGeometry(0.09, 0.1, len), woodMat);
        rail.position.set(midX, ry, midZ);
        rail.rotation.y = ang;
        this.winterEnvGroup.add(rail);
      }
      const post = new THREE3.Mesh(postGeo, woodMat);
      post.position.set(x1, 0.46, z1);
      this.winterEnvGroup.add(post);
    };
    const fencePts = [
      [-9.8, 10.6],
      [-9.8, 4],
      [-9.8, -3.5],
      [-9.8, -11.4],
      [-4, -11.4],
      [4, -11.4],
      [9.8, -11.4],
      [9.8, -3.5],
      [9.8, 4],
      [9.8, 10.6]
    ];
    for (let i = 0; i < fencePts.length - 1; i++) {
      addFenceSegment(fencePts[i][0], fencePts[i][1], fencePts[i + 1][0], fencePts[i + 1][1]);
    }
    const starCount = 340;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.18 + Math.random() * 0.82);
      const rad = 42 + Math.random() * 6;
      starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = rad * Math.cos(phi);
      starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE3.BufferGeometry();
    starGeo.setAttribute("position", new THREE3.BufferAttribute(starPos, 3));
    const starMat = new THREE3.PointsMaterial({
      map: this.sparkleTex,
      color: 16774614,
      size: 0.72,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.winterEnvGroup.add(new THREE3.Points(starGeo, starMat));
    const moonPos = new THREE3.Vector3(-14, 18, -30);
    const moonMesh = new THREE3.Mesh(
      new THREE3.SphereGeometry(2.4, 24, 18),
      new THREE3.MeshBasicMaterial({ color: 16774868 })
    );
    moonMesh.position.copy(moonPos);
    this.winterEnvGroup.add(moonMesh);
    const moonHalo = new THREE3.Sprite(
      new THREE3.SpriteMaterial({
        map: this.glowTex,
        color: 13362431,
        transparent: true,
        opacity: 0.65,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.position.copy(moonPos);
    moonHalo.scale.set(13, 13, 1);
    this.winterEnvGroup.add(moonHalo);
    this.auroraMat = new THREE3.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE3.DoubleSide,
      blending: THREE3.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(uv.x * 10.0) * 1.6;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float wave1 = sin(vUv.x * 14.0 + uTime * 0.75) * 0.5 + 0.5;
          float wave2 = sin(vUv.x * 23.0 - uTime * 0.52 + vUv.y * 2.5) * 0.5 + 0.5;
          float curtain = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
          float edgeFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
          vec3 colA = vec3(0.15, 0.95, 0.68);
          vec3 colB = vec3(0.32, 0.62, 1.0);
          vec3 colC = vec3(0.72, 0.34, 0.98);
          vec3 col = mix(colA, colB, wave1);
          col = mix(col, colC, smoothstep(0.45, 0.95, vUv.y) * 0.75);
          float alpha = curtain * edgeFade * (0.24 + 0.36 * wave1 * wave2);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const auroraGeo = new THREE3.PlaneGeometry(46, 9.5, 32, 4);
    const aurora1 = new THREE3.Mesh(auroraGeo, this.auroraMat);
    aurora1.position.set(3, 16.5, -28);
    aurora1.rotation.y = -0.15;
    this.winterEnvGroup.add(aurora1);
    const aurora2 = new THREE3.Mesh(auroraGeo, this.auroraMat);
    aurora2.position.set(-8, 19.2, -24);
    aurora2.rotation.y = 0.32;
    this.winterEnvGroup.add(aurora2);
    const wSnowCount = 420;
    const wSnowPos = new Float32Array(wSnowCount * 3);
    const wSnowSpeeds = new Float32Array(wSnowCount);
    for (let i = 0; i < wSnowCount; i++) {
      wSnowPos[i * 3] = (Math.random() - 0.5) * 28;
      wSnowPos[i * 3 + 1] = 0.2 + Math.random() * 12.2;
      wSnowPos[i * 3 + 2] = (Math.random() - 0.5) * 28;
      wSnowSpeeds[i] = 0.48 + Math.random() * 0.72;
    }
    const wSnowGeo = new THREE3.BufferGeometry();
    wSnowGeo.setAttribute("position", new THREE3.BufferAttribute(wSnowPos, 3));
    const wSnowMat = new THREE3.PointsMaterial({
      map: this.snowflakeTex,
      color: 16055039,
      size: 0.28,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.winterSnowPoints = new THREE3.Points(wSnowGeo, wSnowMat);
    this.winterSnowSpeeds = wSnowSpeeds;
    this.winterEnvGroup.add(this.winterSnowPoints);
    const frostCount = 140;
    const frostPos = new Float32Array(frostCount * 3);
    const frostSpeeds = new Float32Array(frostCount);
    for (let i = 0; i < frostCount; i++) {
      frostPos[i * 3] = (Math.random() - 0.5) * 22;
      frostPos[i * 3 + 1] = 0.35 + Math.random() * 6.5;
      frostPos[i * 3 + 2] = (Math.random() - 0.5) * 22;
      frostSpeeds[i] = 0.14 + Math.random() * 0.24;
    }
    const frostGeo = new THREE3.BufferGeometry();
    frostGeo.setAttribute("position", new THREE3.BufferAttribute(frostPos, 3));
    const frostMat = new THREE3.PointsMaterial({
      map: this.sparkleTex,
      color: 12120319,
      size: 0.18,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.winterFrostMotes = new THREE3.Points(frostGeo, frostMat);
    this.winterFrostSpeeds = frostSpeeds;
    this.winterEnvGroup.add(this.winterFrostMotes);
    const iceCrystalGeo = new THREE3.OctahedronGeometry(0.2, 0);
    const iceCrystalMat = new THREE3.MeshStandardMaterial({
      color: 12776703,
      emissive: 4114687,
      emissiveIntensity: 0.65,
      roughness: 0.12,
      metalness: 0.38,
      transparent: true,
      opacity: 0.88
    });
    const iceAccentMat = new THREE3.MeshStandardMaterial({
      color: 15137791,
      emissive: 7396607,
      emissiveIntensity: 0.85,
      roughness: 0.08,
      metalness: 0.42,
      transparent: true,
      opacity: 0.92
    });
    const addCrystalSpire = (x, y, z, scaleX, scaleY, tiltX, tiltZ, floating, phase) => {
      const mesh = new THREE3.Mesh(iceCrystalGeo, floating ? iceAccentMat : iceCrystalMat);
      mesh.position.set(x, y, z);
      mesh.scale.set(scaleX, scaleY, scaleX);
      mesh.rotation.set(tiltX, phase, tiltZ);
      this.winterEnvGroup.add(mesh);
      const sparkle = new THREE3.Sprite(
        new THREE3.SpriteMaterial({
          map: this.sparkleTex,
          color: floating ? 14744831 : 10284799,
          transparent: true,
          opacity: 0.82,
          blending: THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      sparkle.position.set(x, y + scaleY * 0.22, z);
      const baseScale = floating ? 0.42 : 0.56;
      sparkle.scale.set(baseScale, baseScale, 1);
      this.winterEnvGroup.add(sparkle);
      this.winterIceCrystals.push({
        mesh,
        sparkle,
        baseY: y,
        phase,
        spinSpeed: floating ? 0.65 + phase % 0.5 : 0,
        bobAmp: floating ? 0.14 + phase % 0.08 : 0,
        baseScale
      });
    };
    const crystalClusterCoords = [
      [-9.4, 8.6],
      [9.4, 8.6],
      [-9.5, 2.8],
      [9.5, 2.8],
      [-9.4, -3.2],
      [9.4, -3.2],
      [-9.2, -9.8],
      [9.2, -9.8],
      [-4.8, -11],
      [4.8, -11],
      [-6.8, 9.6],
      [6.8, 9.6]
    ];
    crystalClusterCoords.forEach(([cx, cz], idx) => {
      const p = idx * 0.85;
      addCrystalSpire(cx, 0.38, cz, 0.85, 2.35, 0.08, -0.06, false, p);
      addCrystalSpire(cx + 0.24, 0.24, cz - 0.18, 0.58, 1.55, -0.22, 0.24, false, p + 1.1);
      addCrystalSpire(cx - 0.2, 0.22, cz + 0.16, 0.52, 1.35, 0.18, -0.26, false, p + 2.3);
    });
    const floatingCrystalCoords = [
      [-6.8, 2.4, 5.2],
      [6.8, 2.7, 5],
      [-7.6, 3.1, -0.8],
      [7.6, 2.6, -1.2],
      [-6.4, 3.4, -7.2],
      [6.4, 3, -7],
      [-2.8, 4.1, -9.2],
      [2.8, 3.8, -9],
      [0, 4.6, -5.8],
      [-4.2, 3.2, 2.2],
      [4.2, 3.5, 1.8],
      [-8.2, 2.1, -5.4],
      [8.2, 2.3, -5],
      [0, 3.6, 6.4]
    ];
    floatingCrystalCoords.forEach(([fx, fy, fz], idx) => {
      addCrystalSpire(fx, fy, fz, 0.42, 0.98, 0.25, 0.15, true, idx * 1.13);
    });
    const glintCount = 110;
    const glintPos = new Float32Array(glintCount * 3);
    for (let i = 0; i < glintCount; i++) {
      glintPos[i * 3] = (Math.random() - 0.5) * 21;
      glintPos[i * 3 + 1] = 0.08 + Math.random() * 0.45;
      glintPos[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    const glintGeo = new THREE3.BufferGeometry();
    glintGeo.setAttribute("position", new THREE3.BufferAttribute(glintPos, 3));
    const glintMat = new THREE3.PointsMaterial({
      map: this.sparkleTex,
      color: 13957119,
      size: 0.24,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.winterCrystalSparkles = new THREE3.Points(glintGeo, glintMat);
    this.winterEnvGroup.add(this.winterCrystalSparkles);
  }
  createTrophyMarbleTexture() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const half = size / 2;
    ctx.fillStyle = "#18142b";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#251e42";
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
    ctx.strokeStyle = "rgba(235, 192, 86, 0.22)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(8, 22);
    ctx.quadraticCurveTo(64, 58, half - 10, 18);
    ctx.moveTo(half + 14, half + 28);
    ctx.quadraticCurveTo(half + 72, half + 86, size - 10, size - 22);
    ctx.moveTo(half + 16, 42);
    ctx.quadraticCurveTo(half + 68, 76, size - 14, half - 18);
    ctx.moveTo(14, half + 46);
    ctx.quadraticCurveTo(68, half + 92, half - 12, size - 18);
    ctx.stroke();
    ctx.strokeStyle = "rgba(222, 174, 62, 0.62)";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, 2, half - 4, half - 4);
    ctx.strokeRect(2, half + 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, half + 2, half - 4, half - 4);
    ctx.fillStyle = "#f2c752";
    const drawDiamond = (cx, cy, r) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamond(half, half, 9);
    drawDiamond(0, 0, 8);
    drawDiamond(size, 0, 8);
    drawDiamond(0, size, 8);
    drawDiamond(size, size, 8);
    const tex = new THREE3.CanvasTexture(c);
    tex.colorSpace = THREE3.SRGBColorSpace;
    tex.wrapS = THREE3.RepeatWrapping;
    tex.wrapT = THREE3.RepeatWrapping;
    tex.repeat.set(7, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }
  setupTrophyEnvironmentShell() {
    const marbleTex = this.createTrophyMarbleTexture();
    const floor = new THREE3.Mesh(
      new THREE3.BoxGeometry(18, 0.24, 12.8),
      new THREE3.MeshStandardMaterial({
        map: marbleTex,
        roughness: 0.18,
        metalness: 0.24
      })
    );
    floor.position.set(0, -0.12, 0);
    floor.receiveShadow = true;
    this.trophyEnvGroup.add(floor);
    const goldMat = new THREE3.MeshStandardMaterial({
      color: 15777342,
      roughness: 0.22,
      metalness: 0.82
    });
    const deepGoldMat = new THREE3.MeshStandardMaterial({
      color: 13012514,
      roughness: 0.28,
      metalness: 0.72
    });
    const darkMarbleMat = new THREE3.MeshStandardMaterial({
      color: 1709358,
      roughness: 0.22,
      metalness: 0.18
    });
    const navyVelvetMat = new THREE3.MeshStandardMaterial({
      color: 1449290,
      roughness: 0.82
    });
    const crimsonVelvetMat = new THREE3.MeshStandardMaterial({
      color: 7998754,
      roughness: 0.8
    });
    const galleryWallMat = new THREE3.MeshStandardMaterial({
      color: 2497858,
      roughness: 0.58
    });
    const wainscotMat = new THREE3.MeshStandardMaterial({
      color: 3415060,
      roughness: 0.44
    });
    const warmGlowMat = new THREE3.MeshStandardMaterial({
      color: 16773296,
      emissive: 16762952,
      emissiveIntensity: 2,
      roughness: 0.18
    });
    const starGlassMat = new THREE3.MeshStandardMaterial({
      color: 1583974,
      emissive: 2903720,
      emissiveIntensity: 1.05,
      roughness: 0.18
    });
    const runnerGold = new THREE3.Mesh(new THREE3.BoxGeometry(2.7, 0.022, 8.6), goldMat);
    runnerGold.position.set(0, 0.011, 1.45);
    runnerGold.receiveShadow = true;
    this.trophyEnvGroup.add(runnerGold);
    const runnerCore = new THREE3.Mesh(new THREE3.BoxGeometry(2.3, 0.028, 8.4), navyVelvetMat);
    runnerCore.position.set(0, 0.014, 1.45);
    runnerCore.receiveShadow = true;
    this.trophyEnvGroup.add(runnerCore);
    for (let mz = -0.2; mz <= 4.8; mz += 1.65) {
      const starMed = new THREE3.Mesh(new THREE3.CylinderGeometry(0.28, 0.28, 0.032, 4), goldMat);
      starMed.position.set(0, 0.017, mz);
      this.trophyEnvGroup.add(starMed);
      const starInner = new THREE3.Mesh(new THREE3.CylinderGeometry(0.16, 0.16, 0.035, 4), crimsonVelvetMat);
      starInner.position.set(0, 0.018, mz);
      this.trophyEnvGroup.add(starInner);
    }
    const dais1 = new THREE3.Mesh(new THREE3.CylinderGeometry(1.78, 1.88, 0.12, 24), darkMarbleMat);
    dais1.position.set(0, 0.06, -2.8);
    dais1.receiveShadow = true;
    dais1.castShadow = true;
    this.trophyEnvGroup.add(dais1);
    const daisTrim1 = new THREE3.Mesh(new THREE3.TorusGeometry(1.8, 0.035, 8, 28), goldMat);
    daisTrim1.rotation.x = Math.PI / 2;
    daisTrim1.position.set(0, 0.12, -2.8);
    this.trophyEnvGroup.add(daisTrim1);
    const dais2 = new THREE3.Mesh(new THREE3.CylinderGeometry(1.36, 1.44, 0.11, 24), darkMarbleMat);
    dais2.position.set(0, 0.175, -2.8);
    dais2.receiveShadow = true;
    dais2.castShadow = true;
    this.trophyEnvGroup.add(dais2);
    const daisTrim2 = new THREE3.Mesh(new THREE3.TorusGeometry(1.38, 0.032, 8, 28), goldMat);
    daisTrim2.rotation.x = Math.PI / 2;
    daisTrim2.position.set(0, 0.23, -2.8);
    this.trophyEnvGroup.add(daisTrim2);
    const daisVelvet = new THREE3.Mesh(new THREE3.CylinderGeometry(1.26, 1.26, 0.025, 24), crimsonVelvetMat);
    daisVelvet.position.set(0, 0.235, -2.8);
    daisVelvet.receiveShadow = true;
    this.trophyEnvGroup.add(daisVelvet);
    const addGalleryWall = (w, h, d, x, z, tall = true) => {
      const m = new THREE3.Mesh(new THREE3.BoxGeometry(w, h, d), galleryWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.trophyEnvGroup.add(m);
      const base = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.06, 0.18, d + 0.06), goldMat);
      base.position.set(x, 0.09, z);
      this.trophyEnvGroup.add(base);
      if (tall && h > 1.2) {
        const panel = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.62, z);
        panel.receiveShadow = true;
        this.trophyEnvGroup.add(panel);
        const rail = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.09, 0.1, d + 0.09), goldMat);
        rail.position.set(x, 1.15, z);
        this.trophyEnvGroup.add(rail);
        const crown = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.12, 0.2, d + 0.12), goldMat);
        crown.position.set(x, h - 0.1, z);
        this.trophyEnvGroup.add(crown);
      }
    };
    addGalleryWall(18.2, 3.8, 0.32, 0, -6.4, true);
    addGalleryWall(0.32, 3.8, 13, -9, 0, true);
    addGalleryWall(0.32, 3.8, 13, 9, 0, true);
    addGalleryWall(18.2, 0.28, 0.24, 0, 6.4, false);
    const addGalleryWindow = (wx) => {
      const win = new THREE3.Group();
      win.position.set(wx, 2.35, -6.22);
      const frame = new THREE3.Mesh(new THREE3.BoxGeometry(2.15, 1.95, 0.14), goldMat);
      win.add(frame);
      const pane = new THREE3.Mesh(new THREE3.BoxGeometry(1.88, 1.7, 0.16), starGlassMat);
      win.add(pane);
      const arch = new THREE3.Mesh(new THREE3.TorusGeometry(0.96, 0.09, 8, 20, Math.PI), goldMat);
      arch.position.set(0, 0.92, 0.02);
      win.add(arch);
      const starCore = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.22, 0), warmGlowMat);
      starCore.scale.set(0.9, 1.35, 0.35);
      starCore.position.set(0, 0.15, 0.1);
      win.add(starCore);
      win.add(new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 1.72, 0.18), goldMat));
      win.add(new THREE3.Mesh(new THREE3.BoxGeometry(1.9, 0.06, 0.18), goldMat));
      this.trophyEnvGroup.add(win);
    };
    addGalleryWindow(-5.4);
    addGalleryWindow(0);
    addGalleryWindow(5.4);
    const addGalleryPillar = (cx, cz, sconceDir) => {
      const plinth = new THREE3.Mesh(new THREE3.BoxGeometry(0.58, 0.22, 0.58), darkMarbleMat);
      plinth.position.set(cx, 0.11, cz);
      this.trophyEnvGroup.add(plinth);
      const shaft = new THREE3.Mesh(new THREE3.CylinderGeometry(0.2, 0.22, 3.1, 14), darkMarbleMat);
      shaft.position.set(cx, 1.75, cz);
      shaft.castShadow = true;
      this.trophyEnvGroup.add(shaft);
      for (const ry of [0.35, 3.25]) {
        const ring = new THREE3.Mesh(new THREE3.TorusGeometry(0.23, 0.04, 8, 16), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, ry, cz);
        this.trophyEnvGroup.add(ring);
      }
      const cap = new THREE3.Mesh(new THREE3.BoxGeometry(0.64, 0.18, 0.64), deepGoldMat);
      cap.position.set(cx, 3.48, cz);
      this.trophyEnvGroup.add(cap);
      const sx = cx + sconceDir[0] * 0.34;
      const sz = cz + sconceDir[1] * 0.34;
      const sconceCup = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.06, 0.18, 10), goldMat);
      sconceCup.position.set(sx, 2.22, sz);
      this.trophyEnvGroup.add(sconceCup);
      const sconceOrb = new THREE3.Mesh(new THREE3.SphereGeometry(0.11, 10, 10), warmGlowMat);
      sconceOrb.position.set(sx, 2.38, sz);
      this.trophyEnvGroup.add(sconceOrb);
    };
    const pillarSpecs = [
      [-8.6, -5.9, [0.7, 0.7]],
      [-2.8, -6, [0, 1]],
      [2.8, -6, [0, 1]],
      [8.6, -5.9, [-0.7, 0.7]],
      [-8.6, -0.4, [1, 0]],
      [-8.6, 3.8, [1, 0]],
      [8.6, -0.4, [-1, 0]],
      [8.6, 3.8, [-1, 0]]
    ];
    for (const [px, pz, dir] of pillarSpecs) {
      addGalleryPillar(px, pz, dir);
    }
    const addVelvetRopeSpan = (x1, z1, x2, z2) => {
      for (const [px, pz] of [[x1, z1], [x2, z2]]) {
        const base = new THREE3.Mesh(new THREE3.CylinderGeometry(0.13, 0.16, 0.06, 12), goldMat);
        base.position.set(px, 0.03, pz);
        this.trophyEnvGroup.add(base);
        const post = new THREE3.Mesh(new THREE3.CylinderGeometry(0.032, 0.036, 0.86, 10), goldMat);
        post.position.set(px, 0.46, pz);
        this.trophyEnvGroup.add(post);
        const ball = new THREE3.Mesh(new THREE3.SphereGeometry(0.068, 10, 8), goldMat);
        ball.position.set(px, 0.92, pz);
        this.trophyEnvGroup.add(ball);
      }
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const x = x1 + (x2 - x1) * t;
        const z = z1 + (z2 - z1) * t;
        const y = 0.84 - Math.sin(t * Math.PI) * 0.24;
        pts.push(new THREE3.Vector3(x, y, z));
      }
      const ropeCurve = new THREE3.CatmullRomCurve3(pts);
      const ropeMesh = new THREE3.Mesh(
        new THREE3.TubeGeometry(ropeCurve, 14, 0.034, 8, false),
        crimsonVelvetMat
      );
      this.trophyEnvGroup.add(ropeMesh);
    };
    addVelvetRopeSpan(-2, 5.4, -2, 3.8);
    addVelvetRopeSpan(2, 5.4, 2, 3.8);
    addVelvetRopeSpan(-8.1, 4.9, -6.2, 5.5);
    addVelvetRopeSpan(8.1, 4.9, 6.2, 5.5);
    const outerFloor = new THREE3.Mesh(
      new THREE3.CircleGeometry(48, 32),
      new THREE3.MeshStandardMaterial({ color: 789020, roughness: 0.92 })
    );
    outerFloor.rotation.x = -Math.PI / 2;
    outerFloor.position.y = -0.26;
    this.trophyEnvGroup.add(outerFloor);
    const dustCount = 96;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16.5;
      dustPos[i * 3 + 1] = 0.35 + Math.random() * 4.4;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 11.2;
      dustSpeeds[i] = 0.14 + Math.random() * 0.24;
    }
    const dustGeo = new THREE3.BufferGeometry();
    dustGeo.setAttribute("position", new THREE3.BufferAttribute(dustPos, 3));
    const dustMat = new THREE3.PointsMaterial({
      map: this.sparkleTex,
      color: 16770698,
      size: 0.26,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    this.trophyDustPoints = new THREE3.Points(dustGeo, dustMat);
    this.trophyDustSpeeds = dustSpeeds;
    this.trophyEnvGroup.add(this.trophyDustPoints);
  }
  isFirstPerson() {
    return this.currentEnv === "winter";
  }
  rotateFirstPerson(dYaw, dPitch) {
    this.fpYaw += dYaw;
    this.fpPitch = Math.max(-0.58, Math.min(0.65, this.fpPitch + dPitch));
  }
  lookAtWorldPoint(x, y, z) {
    const dx = x - this.witchRoot.position.x;
    const dy = y - this.fpEyeHeight;
    const dz = z - this.witchRoot.position.z;
    const horiz = Math.max(1e-3, Math.hypot(dx, dz));
    this.fpYaw = Math.atan2(-dx, -dz);
    this.fpPitch = Math.max(-0.55, Math.min(0.55, Math.atan2(dy, horiz)));
  }
  setEnvironment(env) {
    this.currentEnv = env;
    const isSchool = env === "school";
    const isCastle = env === "castle";
    const isMarket = env === "market";
    const isChristmas = env === "christmas";
    const isWinter = env === "winter";
    const isTrophy = env === "trophy";
    this.homeEnvGroup.visible = env === "home";
    this.schoolEnvGroup.visible = isSchool;
    this.castleEnvGroup.visible = isCastle;
    this.marketEnvGroup.visible = isMarket;
    this.christmasEnvGroup.visible = isChristmas;
    this.winterEnvGroup.visible = isWinter;
    this.trophyEnvGroup.visible = isTrophy;
    if (this.witchModel) {
      this.witchModel.visible = !isWinter;
    }
    if (isTrophy) {
      this.xmasHearthLight.position.set(0, 3.85, -2.4);
      this.xmasHearthLight.color.setHex(16766584);
      this.xmasHearthLight.intensity = 7.6;
    } else if (isWinter) {
      this.xmasHearthLight.position.set(0, 3.1, -4.6);
      this.xmasHearthLight.color.setHex(16763238);
      this.xmasHearthLight.intensity = 6.2;
    } else if (isChristmas) {
      this.xmasHearthLight.position.set(0, 1.35, -4.7);
      this.xmasHearthLight.color.setHex(16751682);
      this.xmasHearthLight.intensity = 3.2;
    } else {
      this.xmasHearthLight.intensity = 0;
    }
    if (isTrophy) {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#09081c");
      this.skyMat.uniforms.uHorizon.value.set("#221846");
      this.skyMat.uniforms.uGround.value.set("#0e0b20");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(1446192);
        this.scene.fog.near = 24;
        this.scene.fog.far = 58;
      }
      this.hemiLight.color.setHex(13945087);
      this.hemiLight.groundColor.setHex(3811928);
      this.hemiLight.intensity = 0.96;
      this.sunLight.color.setHex(16769436);
      this.sunLight.intensity = 1.92;
      this.rimLight.color.setHex(9489663);
      this.rimLight.intensity = 0.98;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.color.setHex(16770716);
      this.flashlightSpotLight.position.set(0, 5.8, -0.4);
      this.flashlightTarget.position.set(0, 1.15, -2.8);
      this.flashlightTarget.updateMatrixWorld(true);
      this.flashlightSpotLight.intensity = 48;
      this.witchRoot.position.set(0, 0, 4.35);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0, 0.7, 1.6);
    } else if (isWinter) {
      this.skyMat.uniforms.uZenith.value.set("#070d2c");
      this.skyMat.uniforms.uHorizon.value.set("#1e3672");
      this.skyMat.uniforms.uGround.value.set("#b8d6f5");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(1583964);
        this.scene.fog.near = 22;
        this.scene.fog.far = 56;
      }
      this.hemiLight.color.setHex(10011391);
      this.hemiLight.groundColor.setHex(4545162);
      this.hemiLight.intensity = 1.32;
      this.sunLight.color.setHex(14084351);
      this.sunLight.intensity = 1.72;
      this.rimLight.color.setHex(16765580);
      this.rimLight.intensity = 0.85;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;
      this.witchRoot.position.set(0, 0, 7.3);
      this.fpYaw = 0;
      this.fpPitch = -0.04;
      this.camera.rotation.order = "YXZ";
      this.camera.position.set(0, this.fpEyeHeight, 7.3);
      this.camera.rotation.set(this.fpPitch, this.fpYaw, 0);
      this.camera.fov = window.innerWidth < window.innerHeight ? 66 : 60;
      this.camera.updateProjectionMatrix();
    } else if (isChristmas) {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#0e1a3d");
      this.skyMat.uniforms.uHorizon.value.set("#3d5488");
      this.skyMat.uniforms.uGround.value.set("#cfe2f5");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(2965355);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(16773332);
      this.hemiLight.groundColor.setHex(7031644);
      this.hemiLight.intensity = 1.55;
      this.sunLight.color.setHex(16769192);
      this.sunLight.intensity = 2.3;
      this.rimLight.color.setHex(11062527);
      this.rimLight.intensity = 0.78;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;
      this.witchRoot.position.set(0, 0, 3.6);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0, 0.7, 1);
    } else if (isSchool) {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#070d24");
      this.skyMat.uniforms.uHorizon.value.set("#1a2852");
      this.skyMat.uniforms.uGround.value.set("#0e162a");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(1055030);
        this.scene.fog.near = 20;
        this.scene.fog.far = 50;
      }
      this.hemiLight.color.setHex(7114464);
      this.hemiLight.groundColor.setHex(2761800);
      this.hemiLight.intensity = 0.86;
      this.sunLight.color.setHex(10010367);
      this.sunLight.intensity = 0.52;
      this.rimLight.color.setHex(7373536);
      this.rimLight.intensity = 0.34;
      this.flashlightGroup.visible = true;
      this.flashlightSpotLight.intensity = 46;
      this.witchRoot.position.set(0, 0, 2.2);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0, 0.7, 1.5);
    } else if (isCastle) {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#231854");
      this.skyMat.uniforms.uHorizon.value.set("#e6a255");
      this.skyMat.uniforms.uGround.value.set("#315e38");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(14465428);
        this.scene.fog.near = 28;
        this.scene.fog.far = 65;
      }
      this.hemiLight.color.setHex(16773065);
      this.hemiLight.groundColor.setHex(6044277);
      this.hemiLight.intensity = 1.55;
      this.sunLight.color.setHex(16769444);
      this.sunLight.intensity = 2.38;
      this.rimLight.color.setHex(16759907);
      this.rimLight.intensity = 0.82;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;
      this.witchRoot.position.set(0, 0, 3.4);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0, 0.7, 1.2);
    } else if (isMarket) {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#59b4ff");
      this.skyMat.uniforms.uHorizon.value.set("#ffe7c2");
      this.skyMat.uniforms.uGround.value.set("#96cf84");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(16772826);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(16774622);
      this.hemiLight.groundColor.setHex(10260152);
      this.hemiLight.intensity = 1.5;
      this.sunLight.color.setHex(16772040);
      this.sunLight.intensity = 2.35;
      this.rimLight.color.setHex(13950207);
      this.rimLight.intensity = 0.68;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;
      this.witchRoot.position.set(0, 0, 2.75);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0, 0.7, 1);
    } else {
      this.camera.fov = window.innerWidth < window.innerHeight ? 54 : 44;
      this.camera.updateProjectionMatrix();
      this.skyMat.uniforms.uZenith.value.set("#6ec6ff");
      this.skyMat.uniforms.uHorizon.value.set("#fff1d6");
      this.skyMat.uniforms.uGround.value.set("#a6d99c");
      if (this.scene.fog instanceof THREE3.Fog) {
        this.scene.fog.color.setHex(14348543);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(16774885);
      this.hemiLight.groundColor.setHex(9414870);
      this.hemiLight.intensity = 1.45;
      this.sunLight.color.setHex(16774365);
      this.sunLight.intensity = 2.25;
      this.rimLight.color.setHex(12769535);
      this.rimLight.intensity = 0.65;
      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;
      this.witchRoot.position.set(-1.2, 0, 2.2);
      this.witchFacingAngle = 0;
      this.witchRoot.rotation.y = 0;
      this.cameraTarget.set(-1, 0.8, 0.5);
    }
  }
  async loadAssets() {
    const loader = new GLTFLoader();
    const [witchGltf, monstersGltf, furnGltf, schoolGltf, marketGltf, castleGltf, christmasGltf, winterGltf, trophyGltf] = await Promise.all([
      loader.loadAsync("assets/models/witch.glb"),
      loader.loadAsync("assets/models/monsters.glb"),
      loader.loadAsync("assets/models/furniture_pack.glb"),
      loader.loadAsync("assets/models/school_pack.glb"),
      loader.loadAsync("assets/models/market_pack.glb"),
      loader.loadAsync("assets/models/castle_pack.glb"),
      loader.loadAsync("assets/models/christmas_pack.glb"),
      loader.loadAsync("assets/models/winter_pack.glb"),
      loader.loadAsync("assets/models/trophy_pack.glb")
    ]);
    this.witchModel = witchGltf.scene;
    this.witchModel.traverse((obj) => {
      if (obj instanceof THREE3.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.wandArmPivot = this.witchModel.getObjectByName("WandArmPivot") ?? null;
    this.wandTipNode = this.witchModel.getObjectByName("WandStarCore") ?? null;
    this.hatPivot = this.witchModel.getObjectByName("HatPivot") ?? null;
    this.witchModel.visible = this.currentEnv !== "winter";
    this.witchRoot.add(this.witchModel);
    this.witchRoot.add(this.createContactShadow(0.48));
    const flashlightSrc = schoolGltf.scene.getObjectByName("Witch_flashlight");
    this.flashlightGroup.position.set(-0.34, 0.72, 0.16);
    if (flashlightSrc) {
      const flMesh = flashlightSrc.clone(true);
      flMesh.position.set(0, 0, 0);
      flMesh.traverse((o) => {
        if (o instanceof THREE3.Mesh) {
          o.castShadow = false;
          o.receiveShadow = false;
        }
      });
      this.flashlightGroup.add(flMesh);
    }
    this.flashlightNozzle.position.set(0, 0, 0.25);
    this.flashlightGroup.add(this.flashlightNozzle);
    const beamLen = 5.4;
    const beamGeo = new THREE3.ConeGeometry(1.55, beamLen, 20, 1, true);
    beamGeo.translate(0, -beamLen / 2, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE3.MeshBasicMaterial({
      color: 16773296,
      transparent: true,
      opacity: 0.11,
      blending: THREE3.AdditiveBlending,
      depthWrite: false,
      side: THREE3.DoubleSide
    });
    const beamMesh = new THREE3.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 0, 0.24);
    this.flashlightGroup.add(beamMesh);
    this.flashlightGroup.visible = this.currentEnv === "school";
    this.witchModel.add(this.flashlightGroup);
    for (const species of Object.values(MONSTER_SPECIES)) {
      const node = monstersGltf.scene.getObjectByName(species.nodeName);
      if (node) {
        const template = node.clone(true);
        template.position.set(0, 0, 0);
        template.traverse((obj) => {
          if (obj instanceof THREE3.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        this.monsterTemplates.set(species.id, template);
      }
    }
    const extractTemplates = (rootScene) => {
      for (const child of rootScene.children) {
        if (child.name === "Witch_flashlight") continue;
        const tpl = child.clone(true);
        tpl.position.set(0, 0, 0);
        tpl.traverse((obj) => {
          if (obj instanceof THREE3.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        this.furnitureTemplates.set(child.name, tpl);
      }
    };
    extractTemplates(furnGltf.scene);
    extractTemplates(schoolGltf.scene);
    extractTemplates(marketGltf.scene);
    extractTemplates(castleGltf.scene);
    extractTemplates(christmasGltf.scene);
    extractTemplates(winterGltf.scene);
    extractTemplates(trophyGltf.scene);
    this.populateVocabularySpots();
    this.populateCastleRoyalty();
    this.populateChristmasDecor();
    this.populateWinterDecor();
    this.populateTrophyPedestals();
    this.populateMarketStalls();
    for (const [speciesId, tpl] of this.monsterTemplates) {
      this.previewRenderer.renderPreview(tpl, `monster_${speciesId}`, { isMonster: true });
    }
    const kingTpl = this.furnitureTemplates.get("Castle_king");
    if (kingTpl) this.previewRenderer.renderPreview(kingTpl, "furn_Castle_king", { isMonster: true });
    const queenTpl = this.furnitureTemplates.get("Castle_queen");
    if (queenTpl) this.previewRenderer.renderPreview(queenTpl, "furn_Castle_queen", { isMonster: true });
    for (const def of VOCAB_SPOTS) {
      if (def.env === "christmas" || def.env === "winter") {
        const tpl = this.furnitureTemplates.get(def.modelName);
        if (tpl) {
          this.previewRenderer.renderPreview(tpl, `furn_${def.modelName}`, {
            isMonster: def.env === "christmas" || def.modelName === "Winter_santa" || def.modelName === "Winter_angel" || def.modelName === "Winter_snowman"
          });
        }
      }
    }
    for (const item of SHOP_ITEMS) {
      if (item.category === "trophy" && item.trophyModelName) {
        const tpl = this.furnitureTemplates.get(item.trophyModelName);
        if (tpl) {
          this.previewRenderer.renderPreview(tpl, `furn_${item.trophyModelName}`);
        }
      }
    }
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      textures: this.texturesToWarm
    });
  }
  getMonsterPreview(speciesId) {
    const key = `monster_${speciesId}`;
    const cached = this.previewRenderer.getCached(key);
    if (cached) return cached;
    const tpl = this.monsterTemplates.get(speciesId);
    if (!tpl) return null;
    return this.previewRenderer.renderPreview(tpl, key, { isMonster: true });
  }
  getFurniturePreview(modelName, colorTint, colorMetallic) {
    const key = colorTint !== void 0 ? `furn_${modelName}_c${colorTint.toString(16)}${colorMetallic ? "m" : ""}` : `furn_${modelName}`;
    const cached = this.previewRenderer.getCached(key);
    if (cached) return cached;
    const tpl = this.furnitureTemplates.get(modelName);
    if (!tpl) return null;
    return this.previewRenderer.renderPreview(tpl, key, {
      isMonster: modelName === "Castle_king" || modelName === "Castle_queen" || modelName.startsWith("Xmas_"),
      colorTint,
      colorMetallic
    });
  }
  applyColorTintToObject(root, colorTint, metallic = false) {
    const tint = new THREE3.Color(colorTint);
    const tintMat = (src) => {
      if (!(src instanceof THREE3.MeshStandardMaterial)) return src;
      const mat = src.clone();
      mat.map = null;
      mat.color.copy(tint);
      if (metallic) {
        mat.metalness = 0.32;
        mat.roughness = 0.26;
        mat.emissive.copy(tint);
        mat.emissiveIntensity = 0.22;
      } else {
        mat.roughness = Math.min(mat.roughness, 0.52);
        mat.emissive.copy(tint);
        mat.emissiveIntensity = colorTint === 16777215 ? 0.14 : 0.08;
      }
      mat.needsUpdate = true;
      return mat;
    };
    root.traverse((obj) => {
      if (obj instanceof THREE3.Mesh) {
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(tintMat);
        } else {
          obj.material = tintMat(obj.material);
        }
      }
    });
  }
  populateVocabularySpots() {
    const ringGeo = new THREE3.RingGeometry(0.85, 1.12, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const orbGeo = new THREE3.OctahedronGeometry(0.16, 0);
    for (const def of VOCAB_SPOTS) {
      const parentGroup = def.env === "school" ? this.schoolEnvGroup : def.env === "castle" ? this.castleEnvGroup : def.env === "christmas" ? this.christmasEnvGroup : def.env === "winter" ? this.winterEnvGroup : this.homeEnvGroup;
      const tpl = this.furnitureTemplates.get(def.modelName);
      const furnGroup = tpl ? tpl.clone(true) : new THREE3.Group();
      if (def.colorTint !== void 0) {
        this.applyColorTintToObject(furnGroup, def.colorTint, Boolean(def.colorMetallic));
      }
      if (def.env === "christmas") {
        furnGroup.scale.setScalar(1.06);
        furnGroup.add(this.createContactShadow(0.46));
      } else if (def.env === "winter") {
        furnGroup.scale.setScalar(1.08);
        furnGroup.add(this.createContactShadow(Math.max(0.55, def.colliderRadius * 0.9)));
      }
      furnGroup.position.set(def.position[0], def.position[1], def.position[2]);
      furnGroup.rotation.y = def.rotationY;
      furnGroup.userData.spotId = def.id;
      furnGroup.traverse((o) => {
        o.userData.spotId = def.id;
      });
      parentGroup.add(furnGroup);
      this.clickableObjects.push(furnGroup);
      const ringMat = new THREE3.MeshBasicMaterial({
        color: def.env === "winter" ? 6088959 : def.env === "christmas" ? 16764744 : def.env === "castle" ? def.colorTint ?? 16764744 : def.env === "school" ? 16769126 : 16764744,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE3.DoubleSide
      });
      const ringMesh = new THREE3.Mesh(ringGeo, ringMat);
      ringMesh.position.set(def.position[0], 0.055, def.position[2]);
      ringMesh.visible = def.env === "christmas" || def.env === "winter";
      parentGroup.add(ringMesh);
      const orbMat = new THREE3.MeshStandardMaterial({
        color: def.env === "winter" ? 7401727 : 16764744,
        emissive: def.env === "winter" ? 3197183 : 16756224,
        emissiveIntensity: def.env === "school" || def.env === "winter" ? 2 : 1.5,
        roughness: 0.2,
        transparent: true,
        opacity: 1
      });
      const beaconOrb = new THREE3.Mesh(orbGeo, orbMat);
      const winterBeaconY = def.id === "winter_tree" ? 3.95 : def.id === "winter_star" || def.id === "winter_bell" ? 2.65 : 2.35;
      beaconOrb.position.set(
        def.env === "christmas" || def.env === "winter" ? def.position[0] : def.position[0] + def.peekOffset[0],
        def.env === "winter" ? winterBeaconY : def.env === "christmas" ? 1.88 : 1.55 + def.peekOffset[1],
        def.env === "christmas" || def.env === "winter" ? def.position[2] : def.position[2] + def.peekOffset[2]
      );
      beaconOrb.visible = def.env === "christmas" || def.env === "winter";
      parentGroup.add(beaconOrb);
      const monsterAnchor = new THREE3.Group();
      monsterAnchor.position.set(
        def.position[0] + def.peekOffset[0],
        def.position[1] + def.peekOffset[1],
        def.position[2] + def.peekOffset[2]
      );
      monsterAnchor.userData.spotId = def.id;
      parentGroup.add(monsterAnchor);
      let deliveredPresentMesh = null;
      if (def.env === "christmas") {
        const presentKey = def.presentColor === "blue" ? "Xmas_present_blue" : def.presentColor === "gold" ? "Xmas_present_gold" : "Xmas_present_red";
        const pTpl = this.furnitureTemplates.get(presentKey);
        if (pTpl) {
          const pMesh = pTpl.clone(true);
          pMesh.position.set(
            def.position[0] + def.peekOffset[0] * 0.85,
            0,
            def.position[2] + def.peekOffset[2] * 0.72
          );
          pMesh.rotation.y = def.rotationY + 0.35;
          pMesh.scale.setScalar(0.92);
          pMesh.visible = false;
          parentGroup.add(pMesh);
          deliveredPresentMesh = pMesh;
        }
      }
      this.spots.set(def.id, {
        def,
        furnitureGroup: furnGroup,
        ringMesh,
        ringMat,
        beaconOrb,
        orbMat,
        highlightAlpha: def.env === "christmas" ? 1 : 0,
        monsterAnchor,
        activeMonsterMesh: null,
        activeSpecies: null,
        upgraded: false,
        crownGroup: null,
        revealedByLight: false,
        deliveredPresentMesh,
        presentDelivered: false,
        happyAnimTimer: 0
      });
    }
  }
  populateChristmasDecor() {
    const treeTpl = this.furnitureTemplates.get("Xmas_tree");
    if (treeTpl) {
      const tree = treeTpl.clone(true);
      tree.position.set(0, 0.02, -1.25);
      tree.scale.setScalar(1.06);
      this.christmasEnvGroup.add(tree);
      this.xmasTreeMesh = tree;
    }
    const fpTpl = this.furnitureTemplates.get("Xmas_fireplace");
    if (fpTpl) {
      const fp = fpTpl.clone(true);
      fp.position.set(0, 0, -5.68);
      fp.scale.setScalar(1.04);
      this.christmasEnvGroup.add(fp);
    }
    const treePresents = [
      ["Xmas_present_red", -0.92, -0.45, 0.9, 0.3],
      ["Xmas_present_blue", 0.95, -0.52, 0.85, -0.4],
      ["Xmas_present_gold", -0.42, -0.12, 0.78, 0.75],
      ["Xmas_present_red", 0.45, -0.15, 0.74, -0.25],
      ["Xmas_present_gold", 0.02, -0.04, 0.84, 0.15]
    ];
    for (const [key, px, pz, sc, ry] of treePresents) {
      const tpl = this.furnitureTemplates.get(key);
      if (tpl) {
        const p = tpl.clone(true);
        p.position.set(px, 0.02, pz);
        p.scale.setScalar(sc);
        p.rotation.y = ry;
        this.christmasEnvGroup.add(p);
      }
    }
    const wreathTpl = this.furnitureTemplates.get("Xmas_wreath");
    if (wreathTpl) {
      const wreathCoords = [
        [-2.35, 1.88, -6.02, 0],
        [2.35, 1.88, -6.02, 0],
        [-8.2, 1.88, 0, Math.PI / 2],
        [8.2, 1.88, 0, -Math.PI / 2]
      ];
      for (const [wx, wy, wz, ry] of wreathCoords) {
        const w = wreathTpl.clone(true);
        w.position.set(wx, wy, wz);
        w.rotation.y = ry;
        w.scale.setScalar(0.95);
        this.christmasEnvGroup.add(w);
      }
    }
    const outerTreeTpl = this.furnitureTemplates.get("Furn_tree");
    if (outerTreeTpl) {
      const placements = [
        [-11, -7.8, 1.25],
        [-5.2, -9.2, 1.3],
        [5.2, -9.2, 1.3],
        [11, -7.8, 1.25],
        [-11.5, 0.5, 1.15],
        [11.5, 0.5, 1.15]
      ];
      for (const [tx, tz, sc] of placements) {
        const t = outerTreeTpl.clone(true);
        t.position.set(tx, -0.2, tz);
        t.scale.setScalar(sc);
        this.christmasEnvGroup.add(t);
      }
    }
  }
  populateWinterDecor() {
    const lanternTpl = this.furnitureTemplates.get("Winter_lantern_post");
    if (lanternTpl) {
      const lanternCoords = [
        [-2.4, 7.2],
        [2.4, 7.2],
        [-7.6, 5.2],
        [7.6, 5.2],
        [-7.8, -0.6],
        [7.8, -0.6],
        [-7.2, -7.8],
        [7.2, -7.8],
        [-2.8, -10.2],
        [2.8, -10.2]
      ];
      for (const [lx, lz] of lanternCoords) {
        const l = lanternTpl.clone(true);
        l.position.set(lx, 0, lz);
        this.winterEnvGroup.add(l);
        const halo = new THREE3.Sprite(
          new THREE3.SpriteMaterial({
            map: this.glowTex,
            color: 16766072,
            transparent: true,
            opacity: 0.62,
            blending: THREE3.AdditiveBlending,
            depthWrite: false
          })
        );
        halo.position.set(lx, 2.84, lz);
        halo.scale.set(2.1, 2.1, 1);
        this.winterEnvGroup.add(halo);
      }
    }
    const pineTpl = this.furnitureTemplates.get("Winter_pine_scenic");
    if (pineTpl) {
      const pinePlacements = [
        [-12.2, -11.5, 1.35, 0.2],
        [-7.5, -13.5, 1.45, 1.1],
        [-2.6, -14.2, 1.5, 2.1],
        [2.6, -14.2, 1.5, 0.7],
        [7.5, -13.5, 1.45, 1.8],
        [12.2, -11.5, 1.35, 2.6],
        [-12.6, -5, 1.3, 0.4],
        [-12.8, 1.5, 1.25, 1.5],
        [-12, 7.8, 1.2, 2.2],
        [12.6, -5, 1.3, 0.9],
        [12.8, 1.5, 1.25, 2],
        [12, 7.8, 1.2, 1.3],
        [-7.2, 12.6, 1.25, 0.6],
        [7.2, 12.6, 1.25, 1.9]
      ];
      for (const [px, pz, sc, ry] of pinePlacements) {
        const p = pineTpl.clone(true);
        p.position.set(px, 0, pz);
        p.scale.setScalar(sc);
        p.rotation.y = ry;
        this.winterEnvGroup.add(p);
      }
    }
    const cabinTpl = this.furnitureTemplates.get("Winter_cabin");
    if (cabinTpl) {
      const cabin = cabinTpl.clone(true);
      cabin.position.set(0, 0, 12.4);
      cabin.rotation.y = Math.PI;
      cabin.scale.setScalar(1.12);
      cabin.userData.winterDoor = "to_christmas";
      cabin.traverse((o) => {
        o.userData.winterDoor = "to_christmas";
      });
      this.winterEnvGroup.add(cabin);
      this.clickableObjects.push(cabin);
    }
  }
  populateCastleRoyalty() {
    const throneTpl = this.furnitureTemplates.get("Castle_throne");
    if (throneTpl) {
      for (const tx of [-1.05, 1.05]) {
        const throne = throneTpl.clone(true);
        throne.position.set(tx, 0.34, -5.25);
        throne.scale.setScalar(0.95);
        throne.userData.royalty = true;
        throne.traverse((o) => {
          o.userData.royalty = true;
        });
        this.castleEnvGroup.add(throne);
        this.clickableObjects.push(throne);
      }
    }
    const kingTpl = this.furnitureTemplates.get("Castle_king");
    if (kingTpl) {
      const king = kingTpl.clone(true);
      king.position.set(-1.05, 0.34, -4.45);
      king.scale.setScalar(1.08);
      king.userData.royalty = true;
      king.traverse((o) => {
        o.userData.royalty = true;
      });
      king.add(this.createContactShadow(0.45));
      this.castleEnvGroup.add(king);
      this.clickableObjects.push(king);
      this.kingMesh = king;
    }
    const queenTpl = this.furnitureTemplates.get("Castle_queen");
    if (queenTpl) {
      const queen = queenTpl.clone(true);
      queen.position.set(1.05, 0.34, -4.45);
      queen.scale.setScalar(1.08);
      queen.userData.royalty = true;
      queen.traverse((o) => {
        o.userData.royalty = true;
      });
      queen.add(this.createContactShadow(0.45));
      this.castleEnvGroup.add(queen);
      this.clickableObjects.push(queen);
      this.queenMesh = queen;
    }
    const ringGeo = new THREE3.RingGeometry(0.75, 1.05, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.royaltyRingMat = new THREE3.MeshBasicMaterial({
      color: 16765516,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE3.DoubleSide
    });
    this.royaltyRingMesh = new THREE3.Mesh(ringGeo, this.royaltyRingMat);
    this.royaltyRingMesh.position.set(this.royaltyInteractPos.x, 0.055, this.royaltyInteractPos.z);
    this.royaltyRingMesh.userData.royalty = true;
    this.castleEnvGroup.add(this.royaltyRingMesh);
    this.clickableObjects.push(this.royaltyRingMesh);
    const orbGeo = new THREE3.OctahedronGeometry(0.2, 0);
    const orbMat = new THREE3.MeshStandardMaterial({
      color: 16769126,
      emissive: 16758528,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    this.royaltyBeaconOrb = new THREE3.Mesh(orbGeo, orbMat);
    this.royaltyBeaconOrb.position.set(0, 2.35, -4.45);
    this.castleEnvGroup.add(this.royaltyBeaconOrb);
  }
  populateTrophyPedestals() {
    const pedTpl = this.furnitureTemplates.get("Trophy_pedestal");
    const trophyItems = SHOP_ITEMS.filter(
      (i) => i.category === "trophy" && i.trophyModelName && i.trophyPosition
    );
    const brassMat = new THREE3.MeshStandardMaterial({
      color: 15251520,
      roughness: 0.24,
      metalness: 0.82
    });
    const bulbMat = new THREE3.MeshStandardMaterial({
      color: 16774860,
      emissive: 16765536,
      emissiveIntensity: 2.2,
      roughness: 0.15
    });
    const placeholderMat = new THREE3.MeshStandardMaterial({
      color: 16769154,
      emissive: 13933348,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.65,
      transparent: true,
      opacity: 0.45
    });
    const placeholderGeo = new THREE3.OctahedronGeometry(0.16, 0);
    const floorGlowGeo = new THREE3.PlaneGeometry(2.6, 2.6);
    floorGlowGeo.rotateX(-Math.PI / 2);
    trophyItems.forEach((item, idx) => {
      const [px, py, pz] = item.trophyPosition;
      const elevated = Boolean(item.trophyElevated);
      const baseY = elevated ? 0.24 : 0;
      const pedestalRoot = new THREE3.Group();
      pedestalRoot.position.set(px, py, pz);
      if (pedTpl) {
        const ped = pedTpl.clone(true);
        ped.position.set(0, baseY, 0);
        ped.rotation.y = item.trophyRotationY ?? 0;
        if (elevated) ped.scale.set(1.16, 1.04, 1.16);
        pedestalRoot.add(ped);
      }
      const floorGlowMat = new THREE3.MeshBasicMaterial({
        map: this.glowTex,
        color: elevated ? 16770180 : 16766064,
        transparent: true,
        opacity: 0.14,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      });
      const floorGlow = new THREE3.Mesh(floorGlowGeo, floorGlowMat);
      floorGlow.position.set(0, elevated ? 0.255 : 0.032, 0);
      if (elevated) floorGlow.scale.setScalar(1.32);
      pedestalRoot.add(floorGlow);
      const lampHeight = elevated ? 4.45 : 4.15;
      const housing = new THREE3.Mesh(new THREE3.CylinderGeometry(0.1, 0.17, 0.28, 12), brassMat);
      housing.position.set(0, lampHeight, 0);
      pedestalRoot.add(housing);
      const lens = new THREE3.Mesh(new THREE3.CylinderGeometry(0.14, 0.14, 0.04, 12), bulbMat);
      lens.position.set(0, lampHeight - 0.14, 0);
      pedestalRoot.add(lens);
      const coneHeight = lampHeight - (baseY + 0.15);
      const coneGeo = new THREE3.ConeGeometry(elevated ? 1.48 : 1.18, coneHeight, 22, 1, true);
      const coneMat = new THREE3.MeshBasicMaterial({
        color: elevated ? 16771222 : 16768896,
        transparent: true,
        opacity: 0.04,
        blending: THREE3.AdditiveBlending,
        depthWrite: false,
        side: THREE3.DoubleSide
      });
      const coneMesh = new THREE3.Mesh(coneGeo, coneMat);
      coneMesh.position.set(0, baseY + 0.15 + coneHeight * 0.5, 0);
      pedestalRoot.add(coneMesh);
      const trophyAnchor = new THREE3.Group();
      trophyAnchor.position.set(0, baseY + (elevated ? 0.96 : 0.92), 0);
      trophyAnchor.rotation.y = item.trophyRotationY ?? 0;
      pedestalRoot.add(trophyAnchor);
      const placeholderMesh = new THREE3.Mesh(placeholderGeo, placeholderMat);
      placeholderMesh.position.set(0, 0.32, 0);
      trophyAnchor.add(placeholderMesh);
      const haloMat = new THREE3.SpriteMaterial({
        map: this.glowTex,
        color: elevated ? 16771200 : 16767352,
        transparent: true,
        opacity: 0,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      });
      const haloSprite = new THREE3.Sprite(haloMat);
      haloSprite.position.set(0, baseY + 1.55, 0);
      haloSprite.scale.setScalar(elevated ? 2.45 : 1.95);
      haloSprite.visible = false;
      pedestalRoot.add(haloSprite);
      this.trophyEnvGroup.add(pedestalRoot);
      this.trophyPedestals.set(item.id, {
        item,
        pedestalRoot,
        trophyAnchor,
        trophyMesh: null,
        placeholderMesh,
        coneMat,
        floorGlowMat,
        haloSprite,
        haloMat,
        position: [px, py, pz],
        colliderRadius: elevated ? 1.55 : 0.78,
        orreryRing1: null,
        orreryRing2: null,
        floatPart: null,
        floatBaseY: 0,
        phase: idx * 0.85
      });
    });
  }
  populateMarketStalls() {
    const ringGeo = new THREE3.RingGeometry(0.68, 0.96, 30);
    ringGeo.rotateX(-Math.PI / 2);
    const orbGeo = new THREE3.OctahedronGeometry(0.18, 0);
    const addSampleProp = (parent, modelName, pos, scale, rotY = 0) => {
      const tpl = this.furnitureTemplates.get(modelName);
      if (!tpl) return null;
      const clone = tpl.clone(true);
      clone.position.set(pos[0], pos[1], pos[2]);
      clone.scale.setScalar(scale);
      clone.rotation.y = rotY;
      parent.add(clone);
      return clone;
    };
    for (const def of MARKET_STALLS) {
      const stallRoot = new THREE3.Group();
      stallRoot.position.set(def.position[0], def.position[1], def.position[2]);
      stallRoot.rotation.y = def.rotationY;
      const tpl = this.furnitureTemplates.get(def.modelName);
      if (tpl) {
        const meshGroup = tpl.clone(true);
        stallRoot.add(meshGroup);
      }
      const signTex = this.createStallSignTexture(def.signText, def.icon, def.accentColor);
      const signMat = new THREE3.MeshBasicMaterial({ map: signTex });
      const signMesh = new THREE3.Mesh(new THREE3.PlaneGeometry(2.15, 0.54), signMat);
      signMesh.position.set(0, 2.38, 0.89);
      stallRoot.add(signMesh);
      const previewMonsters = [];
      if (def.id === "monsters") {
        const slimeTpl = this.monsterTemplates.get("slime");
        if (slimeTpl) {
          const s = slimeTpl.clone(true);
          s.position.set(-0.22, 0.96, 0.08);
          s.scale.setScalar(0.56);
          stallRoot.add(s);
          previewMonsters.push(s);
        }
        const fluffTpl = this.monsterTemplates.get("fluff");
        if (fluffTpl) {
          const f = fluffTpl.clone(true);
          f.position.set(0.28, 0.96, 0.04);
          f.scale.setScalar(0.5);
          stallRoot.add(f);
          previewMonsters.push(f);
        }
      } else if (def.id === "home") {
        addSampleProp(stallRoot, "Furn_armchair", [-0.25, 0.95, 0.02], 0.42, 0.25);
        addSampleProp(stallRoot, "Furn_lamp", [0.32, 0.95, -0.04], 0.38, 0);
        addSampleProp(stallRoot, "Furn_clock", [-1.52, 0, -0.1], 0.58, 0.2);
      } else if (def.id === "garden") {
        addSampleProp(stallRoot, "Furn_flower", [0, 0.95, 0.04], 0.44, 0.1);
        addSampleProp(stallRoot, "Furn_bench", [1.56, 0, 0.05], 0.48, -0.35);
        addSampleProp(stallRoot, "Furn_lantern", [-1.52, 0, -0.05], 0.55, 0);
      } else if (def.id === "school") {
        addSampleProp(stallRoot, "Decor_trophy_case", [0.08, 0.95, 0.04], 0.46, 0);
        addSampleProp(stallRoot, "Decor_school_plant", [1.52, 0, 0.08], 0.62, -0.2);
        addSampleProp(stallRoot, "Decor_poster_easel", [-1.55, 0, -0.05], 0.52, 0.35);
      } else if (def.id === "castle") {
        addSampleProp(stallRoot, "Castle_crown", [0, 0.95, 0.04], 0.52, 0.2);
        addSampleProp(stallRoot, "Decor_castle_statues", [1.52, 0, 0.05], 0.52, -0.3);
      } else if (def.id === "trophy") {
        addSampleProp(stallRoot, "Trophy_golden_witch", [0, 0.95, 0.02], 0.48, 0.12);
        addSampleProp(stallRoot, "Trophy_royal_crown", [-0.62, 0.95, 0.06], 0.52, 0.25);
        addSampleProp(stallRoot, "Trophy_diamond_owl", [0.62, 0.95, 0.06], 0.48, -0.25);
      }
      stallRoot.userData.stallId = def.id;
      stallRoot.traverse((o) => {
        o.userData.stallId = def.id;
      });
      this.marketEnvGroup.add(stallRoot);
      this.clickableObjects.push(stallRoot);
      const interactWorldPos = new THREE3.Vector3(
        def.position[0] + def.interactOffset[0],
        0,
        def.position[2] + def.interactOffset[2]
      );
      const ringMat = new THREE3.MeshBasicMaterial({
        color: def.accentColor,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE3.DoubleSide
      });
      const ringMesh = new THREE3.Mesh(ringGeo, ringMat);
      ringMesh.position.set(interactWorldPos.x, 0.045, interactWorldPos.z);
      ringMesh.userData.stallId = def.id;
      this.marketEnvGroup.add(ringMesh);
      this.clickableObjects.push(ringMesh);
      const orbMat = new THREE3.MeshStandardMaterial({
        color: def.accentColor,
        emissive: def.accentColor,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85
      });
      const beaconOrb = new THREE3.Mesh(orbGeo, orbMat);
      beaconOrb.position.set(def.position[0], 3.05, def.position[2] + 0.35);
      this.marketEnvGroup.add(beaconOrb);
      this.marketStalls.set(def.id, {
        def,
        group: stallRoot,
        ringMesh,
        ringMat,
        beaconOrb,
        orbMat,
        interactWorldPos,
        highlightAlpha: 0,
        previewMonsters
      });
    }
    const fountainTpl = this.furnitureTemplates.get("Furn_fountain");
    if (fountainTpl) {
      const fountain = fountainTpl.clone(true);
      fountain.position.set(0, 0.02, -0.35);
      fountain.scale.setScalar(0.84);
      this.marketEnvGroup.add(fountain);
    }
    const hedgeTpl = this.furnitureTemplates.get("Market_hedge");
    if (hedgeTpl) {
      const hedgePlacements = [
        [-7.2, -5.85, 0],
        [-4.2, -5.95, 0],
        [4.2, -5.95, 0],
        [7.2, -5.85, 0],
        [-8.85, -3, Math.PI / 2],
        [-8.85, 0.6, Math.PI / 2],
        [-8.85, 3.8, Math.PI / 2],
        [8.85, -3, Math.PI / 2],
        [8.85, 0.6, Math.PI / 2],
        [8.85, 3.8, Math.PI / 2],
        [-5.2, 5.85, 0],
        [5.2, 5.85, 0]
      ];
      for (const [hx, hz, rotY] of hedgePlacements) {
        const h = hedgeTpl.clone(true);
        h.position.set(hx, 0, hz);
        h.rotation.y = rotY;
        this.marketEnvGroup.add(h);
      }
    }
    const postTpl = this.furnitureTemplates.get("Market_lantern_post");
    if (postTpl) {
      const postCoords = [
        [-8.4, -5.4],
        [0, -5.8],
        [8.4, -5.4],
        [-8.4, 4.6],
        [8.4, 4.6],
        [-2.7, 5.75],
        [2.7, 5.75]
      ];
      for (const [px, pz] of postCoords) {
        const p = postTpl.clone(true);
        p.position.set(px, 0, pz);
        this.marketEnvGroup.add(p);
      }
    }
    const treeTpl = this.furnitureTemplates.get("Furn_tree");
    if (treeTpl) {
      const treePlacements = [
        [-11.2, -6.5, 1.15, 0.3],
        [-6, -8.2, 1.25, 1.1],
        [0, -8.8, 1.3, 2],
        [6.2, -8.2, 1.2, 0.8],
        [11.2, -6.5, 1.15, 1.6],
        [-11.4, 1.2, 1.1, 2.5],
        [11.4, 1.2, 1.1, 0.4],
        [-10.5, 6.2, 1, 1.4],
        [10.5, 6.2, 1, 2.2]
      ];
      for (const [tx, tz, sc, rotY] of treePlacements) {
        const t = treeTpl.clone(true);
        t.position.set(tx, -0.15, tz);
        t.scale.setScalar(sc);
        t.rotation.y = rotY;
        this.marketEnvGroup.add(t);
      }
    }
    addSampleProp(this.marketEnvGroup, "Furn_flower", [-3.6, 0, 5.4], 0.82, 0.2);
    addSampleProp(this.marketEnvGroup, "Furn_flower", [3.6, 0, 5.4], 0.82, -0.2);
  }
  isSpotInFlashlight(spot) {
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    const yaw = this.witchRoot.rotation.y;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const maxRange = 9.5;
    const baseHalfAngle = 0.6;
    const checkPoint = (tx, tz) => {
      const dx = tx - wx;
      const dz = tz - wz;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange) return false;
      if (dist < 1e-3) return true;
      const dot = (dx * fx + dz * fz) / dist;
      const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
      const angularPad = Math.min(0.45, Math.atan2(0.85, Math.max(dist, 0.75)));
      return angle <= baseHalfAngle + angularPad;
    };
    return checkPoint(spot.def.position[0], spot.def.position[2]) || checkPoint(spot.monsterAnchor.position.x, spot.monsterAnchor.position.z);
  }
  applySpotHighlight(spot, alpha) {
    const clamped = Math.max(0, Math.min(1, alpha));
    spot.highlightAlpha = clamped;
    const visible = clamped > 0.015;
    spot.ringMesh.visible = visible;
    spot.beaconOrb.visible = visible;
    spot.ringMat.opacity = 0.9 * clamped;
    spot.orbMat.opacity = clamped;
    spot.orbMat.emissiveIntensity = (spot.def.env === "school" ? 2 : 1.5) * clamped;
    spot.beaconOrb.scale.setScalar(0.35 + 0.65 * clamped);
  }
  syncActiveMonsters(activeList) {
    const activeMap = /* @__PURE__ */ new Map();
    for (const a of activeList) activeMap.set(a.spotId, a.speciesId);
    for (const [spotId, spot] of this.spots) {
      if (spot.def.env === "christmas" || spot.def.env === "winter") continue;
      const targetSpecies = activeMap.get(spotId) ?? null;
      if (spot.activeSpecies === targetSpecies) continue;
      if (spot.activeMonsterMesh) {
        spot.monsterAnchor.remove(spot.activeMonsterMesh);
        spot.activeMonsterMesh = null;
      }
      spot.activeSpecies = targetSpecies;
      if (targetSpecies) {
        const tpl = this.monsterTemplates.get(targetSpecies);
        if (tpl) {
          const m = tpl.clone(true);
          m.scale.setScalar(1.08);
          m.traverse((o) => {
            o.userData.spotId = spotId;
          });
          m.add(this.createContactShadow(0.36));
          spot.monsterAnchor.add(m);
          spot.activeMonsterMesh = m;
          this.clickableObjects.push(m);
        }
        const initialAlpha = spot.def.env === "school" ? this.isSpotInFlashlight(spot) ? 1 : 0 : 1;
        spot.revealedByLight = initialAlpha > 0.5;
        this.applySpotHighlight(spot, initialAlpha);
      } else {
        spot.revealedByLight = false;
        this.applySpotHighlight(spot, 0);
      }
    }
  }
  syncChristmasDelivered(masteredIds, deferPresentSpotId) {
    const masteredSet = new Set(masteredIds);
    for (const spot of this.spots.values()) {
      if (spot.def.env !== "christmas") continue;
      const delivered = masteredSet.has(spot.def.id);
      spot.presentDelivered = delivered;
      if (spot.deliveredPresentMesh) {
        spot.deliveredPresentMesh.visible = delivered && spot.def.id !== deferPresentSpotId;
      }
      if (delivered) {
        spot.ringMat.color.setHex(3724191);
        spot.ringMat.opacity = 0.34;
        spot.ringMesh.visible = true;
        spot.beaconOrb.visible = false;
      } else {
        spot.ringMat.color.setHex(16764744);
        spot.ringMat.opacity = 0.85;
        spot.ringMesh.visible = true;
        spot.beaconOrb.visible = true;
      }
    }
  }
  syncWinterProgress(learnedIds, masteredIds, phase) {
    const learnedSet = new Set(learnedIds);
    const masteredSet = new Set(masteredIds);
    for (const spot of this.spots.values()) {
      if (spot.def.env !== "winter") continue;
      const isLearned = learnedSet.has(spot.def.id);
      const isMastered = masteredSet.has(spot.def.id);
      spot.presentDelivered = phase === "learn" ? isLearned : isMastered;
      if (phase === "learn") {
        if (isLearned) {
          spot.ringMat.color.setHex(3729584);
          spot.ringMat.opacity = 0.42;
          spot.ringMesh.visible = true;
          spot.beaconOrb.visible = false;
        } else {
          spot.ringMat.color.setHex(6088959);
          spot.ringMat.opacity = 0.92;
          spot.ringMesh.visible = true;
          spot.orbMat.color.setHex(7401727);
          spot.orbMat.emissive.setHex(3197183);
          spot.beaconOrb.visible = true;
        }
      } else {
        if (isMastered) {
          spot.ringMat.color.setHex(3729584);
          spot.ringMat.opacity = 0.44;
          spot.ringMesh.visible = true;
          spot.beaconOrb.visible = false;
        } else {
          spot.ringMat.color.setHex(16764744);
          spot.ringMat.opacity = 0.94;
          spot.ringMesh.visible = true;
          spot.orbMat.color.setHex(16769126);
          spot.orbMat.emissive.setHex(16754720);
          spot.beaconOrb.visible = true;
        }
      }
    }
  }
  triggerWinterInspectGlow(spotId) {
    const spot = this.spots.get(spotId);
    if (!spot) return;
    const pos = new THREE3.Vector3(spot.def.position[0], 0.55, spot.def.position[2]);
    this.spawnMagicBurst(pos, 18);
    this.spawnExpandingRing(
      new THREE3.Vector3(spot.def.position[0], 0.14, spot.def.position[2]),
      8188671,
      0.32,
      2.05,
      0.56,
      0,
      0.14,
      2.4
    );
    this.spellBurstLight.position.set(pos.x, 1.45, pos.z);
    this.spellBurstLight.intensity = 2.2;
    this.spellBurstLightTimer = 0.48;
  }
  triggerWinterCollectAnim(spotId) {
    const spot = this.spots.get(spotId);
    if (!spot) return;
    spot.happyAnimTimer = 1.65;
    const pos = new THREE3.Vector3(spot.def.position[0], 0.3, spot.def.position[2]);
    this.spawnMagicBurst(pos, 34);
    this.spawnExpandingRing(
      new THREE3.Vector3(spot.def.position[0], 0.12, spot.def.position[2]),
      16769126,
      0.4,
      2.6,
      0.78,
      0,
      0.16,
      3
    );
    this.spellBurstLight.position.set(pos.x, 1.5, pos.z);
    this.spellBurstLight.intensity = 3.2;
    this.spellBurstLightTimer = 0.8;
  }
  applyOwnedShopItems(ownedIds) {
    const ownedSet = new Set(ownedIds);
    for (const [itemId, mesh] of this.gardenShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.homeEnvGroup.remove(mesh);
        this.gardenShopMeshes.delete(itemId);
      }
    }
    for (const [itemId, mesh] of this.schoolShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.schoolEnvGroup.remove(mesh);
        this.schoolShopMeshes.delete(itemId);
      }
    }
    for (const [itemId, mesh] of this.castleShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.castleEnvGroup.remove(mesh);
        this.castleShopMeshes.delete(itemId);
      }
    }
    for (const item of SHOP_ITEMS) {
      if (item.category === "home" && item.targetSpotId && !ownedSet.has(item.id)) {
        const spot = this.spots.get(item.targetSpotId);
        if (spot && spot.upgraded) {
          spot.upgraded = false;
          if (spot.crownGroup) {
            spot.furnitureGroup.remove(spot.crownGroup);
            spot.crownGroup = null;
          }
          const tpl = this.furnitureTemplates.get(spot.def.modelName);
          if (tpl) {
            const idx = this.clickableObjects.indexOf(spot.furnitureGroup);
            if (idx >= 0) this.clickableObjects.splice(idx, 1);
            this.homeEnvGroup.remove(spot.furnitureGroup);
            const fresh = tpl.clone(true);
            fresh.position.set(spot.def.position[0], spot.def.position[1], spot.def.position[2]);
            fresh.rotation.y = spot.def.rotationY;
            fresh.userData.spotId = spot.def.id;
            fresh.traverse((o) => {
              o.userData.spotId = spot.def.id;
            });
            this.homeEnvGroup.add(fresh);
            this.clickableObjects.push(fresh);
            spot.furnitureGroup = fresh;
          }
        }
      }
    }
    for (const item of SHOP_ITEMS) {
      if (!ownedSet.has(item.id)) continue;
      if (item.category === "home" && item.targetSpotId) {
        const spot = this.spots.get(item.targetSpotId);
        if (spot && !spot.upgraded) {
          spot.upgraded = true;
          this.decorateUpgradedFurniture(spot, item);
        }
      } else if (item.category === "garden" && item.gardenModelName && item.gardenPosition) {
        if (!this.gardenShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.gardenModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.gardenPosition[0], item.gardenPosition[1], item.gardenPosition[2]);
            clone.rotation.y = item.gardenRotationY ?? 0;
            clone.scale.setScalar(1.08);
            this.homeEnvGroup.add(clone);
            this.gardenShopMeshes.set(item.id, clone);
          }
        }
      } else if (item.category === "school" && item.schoolModelName && item.schoolPosition) {
        if (!this.schoolShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.schoolModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.schoolPosition[0], item.schoolPosition[1], item.schoolPosition[2]);
            clone.rotation.y = item.schoolRotationY ?? 0;
            clone.scale.setScalar(1.08);
            this.schoolEnvGroup.add(clone);
            this.schoolShopMeshes.set(item.id, clone);
          }
        }
      } else if (item.category === "castle" && item.castleModelName && item.castlePosition) {
        if (!this.castleShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.castleModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.castlePosition[0], item.castlePosition[1], item.castlePosition[2]);
            clone.rotation.y = item.castleRotationY ?? 0;
            clone.scale.setScalar(1.06);
            this.castleEnvGroup.add(clone);
            this.castleShopMeshes.set(item.id, clone);
          }
        }
      }
    }
    for (const [itemId, ped] of this.trophyPedestals) {
      const owned = ownedSet.has(itemId);
      if (owned) {
        ped.placeholderMesh.visible = false;
        ped.coneMat.opacity = ped.item.trophyElevated ? 0.19 : 0.145;
        ped.floorGlowMat.opacity = ped.item.trophyElevated ? 0.65 : 0.5;
        ped.haloSprite.visible = true;
        ped.haloMat.opacity = ped.item.trophyElevated ? 0.56 : 0.44;
        if (!ped.trophyMesh && ped.item.trophyModelName) {
          const tpl = this.furnitureTemplates.get(ped.item.trophyModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.scale.setScalar(ped.item.trophyScale ?? 1);
            ped.trophyAnchor.add(clone);
            ped.trophyMesh = clone;
            ped.orreryRing1 = clone.getObjectByName("Orrery_Ring1") ?? null;
            ped.orreryRing2 = clone.getObjectByName("Orrery_Ring2") ?? null;
            const floatNode = clone.getObjectByName("TrophyAnim_Float") ?? clone.getObjectByName("TrophyAnim_Crown") ?? clone.getObjectByName("TrophyAnim_Feather") ?? clone.getObjectByName("TrophyAnim_Grimoire") ?? clone.getObjectByName("TrophyAnim_Egg") ?? null;
            ped.floatPart = floatNode;
            ped.floatBaseY = floatNode ? floatNode.position.y : 0;
          }
        }
      } else {
        ped.placeholderMesh.visible = true;
        ped.coneMat.opacity = 0.038;
        ped.floorGlowMat.opacity = 0.14;
        ped.haloSprite.visible = false;
        ped.haloMat.opacity = 0;
        if (ped.trophyMesh) {
          ped.trophyAnchor.remove(ped.trophyMesh);
          ped.trophyMesh = null;
          ped.orreryRing1 = null;
          ped.orreryRing2 = null;
          ped.floatPart = null;
        }
      }
    }
  }
  decorateUpgradedFurniture(spot, item) {
    const tint = new THREE3.Color(item.upgradeColor ?? 10182117);
    let tintedCount = 0;
    spot.furnitureGroup.traverse((obj) => {
      if (obj instanceof THREE3.Mesh && obj.material instanceof THREE3.MeshStandardMaterial) {
        if (tintedCount < 3) {
          const cloned = obj.material.clone();
          cloned.color.lerp(tint, 0.72);
          cloned.emissive.setHex(item.upgradeColor ?? 10182117);
          cloned.emissiveIntensity = 0.14;
          obj.material = cloned;
          tintedCount++;
        }
      }
    });
    const crown = new THREE3.Group();
    const star = new THREE3.Mesh(
      new THREE3.OctahedronGeometry(0.14, 0),
      new THREE3.MeshStandardMaterial({
        color: 16766794,
        emissive: 16758528,
        emissiveIntensity: 0.9,
        metalness: 0.6,
        roughness: 0.2
      })
    );
    star.position.set(0, 1.35, 0);
    crown.add(star);
    spot.furnitureGroup.add(crown);
    spot.crownGroup = crown;
  }
  // --- Rich 3D Magical Particle & Animation Helpers ---
  getWandTipWorldPos(out) {
    if (this.wandTipNode) {
      this.witchRoot.updateMatrixWorld(true);
      this.wandTipNode.getWorldPosition(out);
      return out;
    }
    return out.set(
      this.witchRoot.position.x + Math.sin(this.witchFacingAngle) * 0.55,
      this.witchRoot.position.y + 1.05,
      this.witchRoot.position.z + Math.cos(this.witchFacingAngle) * 0.55
    );
  }
  pushParticle(p) {
    if (this.burstParticles.length >= this.maxParticles) {
      const oldest = this.burstParticles.shift();
      if (oldest) this.scene.remove(oldest.obj);
    }
    this.scene.add(p.obj);
    this.burstParticles.push(p);
  }
  spawnExpandingRing(pos, colorHex, startScale, endScale, maxLife, tiltX = 0, riseSpeed = 0, spinSpeed = 2.6) {
    const slot = this.expandingRings.find((r) => !r.active) ?? this.expandingRings[0];
    slot.active = true;
    slot.life = 0;
    slot.maxLife = maxLife;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.riseSpeed = riseSpeed;
    slot.spinSpeed = spinSpeed;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.78;
    slot.mesh.position.copy(pos);
    slot.mesh.rotation.set(tiltX, Math.random() * Math.PI * 2, 0);
    slot.mesh.scale.setScalar(startScale);
    slot.mesh.visible = true;
  }
  spawnFlashHalo(pos, colorHex, startScale, endScale, maxLife) {
    const slot = this.flashHalos.find((h) => !h.active) ?? this.flashHalos[0];
    slot.active = true;
    slot.life = 0;
    slot.maxLife = maxLife;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.56;
    slot.sprite.position.copy(pos);
    slot.sprite.scale.setScalar(startScale);
    slot.sprite.visible = true;
  }
  spawnSparkleSprite(pos, vel, baseScale, maxLife, kind, gravity = -1.2, drag = 0.96, orbitCenter, orbitRadius, orbitAngle, orbitSpeed) {
    const mats = kind === "dust" ? this.glowSpriteMaterials : this.starSpriteMaterials;
    const mat = mats[Math.floor(Math.random() * mats.length)];
    const sprite = new THREE3.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.setScalar(baseScale);
    this.pushParticle({
      obj: sprite,
      kind,
      vel,
      life: 0,
      maxLife,
      baseScale,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: kind === "dust" ? 12 + Math.random() * 10 : 18 + Math.random() * 14,
      gravity,
      drag,
      orbitCenter,
      orbitRadius,
      orbitAngle,
      orbitSpeed
    });
  }
  spawnMagicBurst(pos, count = 28) {
    const center = pos.clone();
    center.y += 0.65;
    this.spawnExpandingRing(
      new THREE3.Vector3(pos.x, pos.y + 0.08, pos.z),
      16769126,
      0.35,
      2.3,
      0.65,
      0,
      0.15,
      2.4
    );
    this.spawnFlashHalo(center, 16771228, 0.5, 2.8, 0.42);
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
      const speed = 1.6 + Math.random() * 3;
      const upSpeed = 1.8 + Math.random() * 3.2;
      if (i % 3 === 0) {
        const mat = this.crystalMaterials[i % this.crystalMaterials.length];
        const mesh = new THREE3.Mesh(this.burstGeo, mat);
        mesh.position.copy(center);
        const vel = new THREE3.Vector3(Math.cos(angle) * speed, upSpeed, Math.sin(angle) * speed);
        this.pushParticle({
          obj: mesh,
          kind: "crystal",
          vel,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          baseScale: 0.85 + Math.random() * 0.65,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 16,
          gravity: 5.5,
          drag: 0.97
        });
      } else {
        const isDust = i % 3 === 2;
        const vel = new THREE3.Vector3(
          Math.cos(angle) * speed * (isDust ? 0.65 : 1.05),
          upSpeed * (isDust ? 0.55 : 0.9),
          Math.sin(angle) * speed * (isDust ? 0.65 : 1.05)
        );
        this.spawnSparkleSprite(
          center.clone().add(new THREE3.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.35)),
          vel,
          isDust ? 0.28 + Math.random() * 0.22 : 0.42 + Math.random() * 0.38,
          isDust ? 1.1 + Math.random() * 0.55 : 0.8 + Math.random() * 0.5,
          isDust ? "dust" : "star",
          isDust ? 0.6 : 2.6,
          0.95
        );
      }
    }
  }
  spawnVortexRingBurst(origin, count = 24) {
    for (let i = 0; i < count; i++) {
      const a = Math.PI * 2 * i / count + Math.random() * 0.3;
      const r = 0.45 + Math.random() * 0.65;
      const startPos = new THREE3.Vector3(
        origin.x + Math.cos(a) * r,
        origin.y + 0.15 + Math.random() * 0.6,
        origin.z + Math.sin(a) * r
      );
      this.spawnSparkleSprite(
        startPos,
        new THREE3.Vector3(0, 1.8 + Math.random() * 1.9, 0),
        0.38 + Math.random() * 0.34,
        0.9 + Math.random() * 0.45,
        "swirl",
        -0.4,
        0.99,
        origin.clone(),
        r,
        a,
        (Math.random() > 0.5 ? 1 : -1) * (4.8 + Math.random() * 3.5)
      );
    }
  }
  triggerSpellCastAnim(targetSpotId) {
    this.castAnimTimer = this.castAnimDuration;
    this.castWandSparkleAccum = 0;
    this.spawnExpandingRing(
      new THREE3.Vector3(this.witchRoot.position.x, 0.08, this.witchRoot.position.z),
      13666559,
      0.35,
      1.75,
      0.75,
      0,
      0.08,
      -3.2
    );
    const spot = this.spots.get(targetSpotId);
    if (!spot) return;
    const dx = spot.def.position[0] - this.witchRoot.position.x;
    const dz = spot.def.position[2] - this.witchRoot.position.z;
    this.witchFacingAngle = Math.atan2(dx, dz);
    this.witchRoot.rotation.y = this.witchFacingAngle;
    const wandStart = this.getWandTipWorldPos(new THREE3.Vector3());
    const monsterTarget = spot.monsterAnchor.position.clone();
    monsterTarget.y += 0.55;
    this.spawnFlashHalo(wandStart, 16769126, 0.25, 1.45, 0.32);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.8;
      this.spawnSparkleSprite(
        wandStart.clone(),
        new THREE3.Vector3(Math.cos(a) * spd, 0.8 + Math.random() * 1.6, Math.sin(a) * spd),
        0.3 + Math.random() * 0.26,
        0.55 + Math.random() * 0.35,
        "star",
        1.8,
        0.94
      );
    }
    const boltSprite = new THREE3.Sprite(this.starSpriteMaterials[0]);
    boltSprite.position.copy(wandStart);
    boltSprite.scale.setScalar(0.75);
    this.scene.add(boltSprite);
    this.spellBolts.push({
      sprite: boltSprite,
      start: wandStart,
      end: monsterTarget,
      arcHeight: 1.35,
      life: 0,
      duration: 0.24,
      trailAccum: 0
    });
    if (spot.activeMonsterMesh) {
      const monsterMesh = spot.activeMonsterMesh;
      spot.monsterAnchor.updateMatrixWorld(true);
      const worldPos = new THREE3.Vector3();
      const worldQuat = new THREE3.Quaternion();
      const worldScale = new THREE3.Vector3();
      monsterMesh.getWorldPosition(worldPos);
      monsterMesh.getWorldQuaternion(worldQuat);
      monsterMesh.getWorldScale(worldScale);
      spot.monsterAnchor.remove(monsterMesh);
      spot.activeMonsterMesh = null;
      spot.activeSpecies = null;
      this.applySpotHighlight(spot, 0);
      monsterMesh.position.copy(worldPos);
      monsterMesh.quaternion.copy(worldQuat);
      monsterMesh.scale.copy(worldScale);
      this.scene.add(monsterMesh);
      this.banishingMonsters.push({
        mesh: monsterMesh,
        origin: worldPos.clone(),
        baseScale: worldScale.clone(),
        elapsed: 0,
        delay: 0.22,
        duration: 1.05,
        impactTriggered: false,
        finaleTriggered: false,
        sparkleAccum: 0
      });
    } else {
      this.spawnMagicBurst(spot.monsterAnchor.position, 32);
    }
  }
  triggerPresentDeliveryAnim(targetSpotId) {
    this.castAnimTimer = this.castAnimDuration;
    this.castWandSparkleAccum = 0;
    this.spawnExpandingRing(
      new THREE3.Vector3(this.witchRoot.position.x, 0.08, this.witchRoot.position.z),
      16765516,
      0.35,
      1.8,
      0.75,
      0,
      0.08,
      -3
    );
    const spot = this.spots.get(targetSpotId);
    if (!spot) return;
    const dx = spot.def.position[0] - this.witchRoot.position.x;
    const dz = spot.def.position[2] - this.witchRoot.position.z;
    this.witchFacingAngle = Math.atan2(dx, dz);
    this.witchRoot.rotation.y = this.witchFacingAngle;
    const wandStart = this.getWandTipWorldPos(new THREE3.Vector3());
    const dest = spot.deliveredPresentMesh ? spot.deliveredPresentMesh.position.clone() : new THREE3.Vector3(
      spot.def.position[0] + spot.def.peekOffset[0] * 0.85,
      0,
      spot.def.position[2] + spot.def.peekOffset[2] * 0.72
    );
    const presentKey = spot.def.presentColor === "blue" ? "Xmas_present_blue" : spot.def.presentColor === "gold" ? "Xmas_present_gold" : "Xmas_present_red";
    const pTpl = this.furnitureTemplates.get(presentKey);
    if (pTpl) {
      const flyingMesh = pTpl.clone(true);
      flyingMesh.position.copy(wandStart);
      flyingMesh.scale.setScalar(0.35);
      this.scene.add(flyingMesh);
      this.flyingPresents.push({
        mesh: flyingMesh,
        spotId: targetSpotId,
        start: wandStart.clone(),
        end: dest,
        arcHeight: 1.55,
        life: 0,
        duration: 0.48,
        sparkleAccum: 0
      });
    } else {
      spot.happyAnimTimer = 1.8;
      this.spawnMagicBurst(dest, 34);
    }
    this.spawnFlashHalo(wandStart, 16769126, 0.25, 1.45, 0.34);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.8;
      this.spawnSparkleSprite(
        wandStart.clone(),
        new THREE3.Vector3(Math.cos(a) * spd, 0.8 + Math.random() * 1.6, Math.sin(a) * spd),
        0.3 + Math.random() * 0.26,
        0.55 + Math.random() * 0.35,
        "star",
        1.8,
        0.94
      );
    }
  }
  spawnShopPurchaseBurst(item) {
    if (item.category === "home" && item.targetSpotId) {
      const spot = this.spots.get(item.targetSpotId);
      if (spot && spot.def.env === this.currentEnv) {
        this.spawnMagicBurst(spot.furnitureGroup.position, 28);
      }
    } else if (item.gardenPosition && this.currentEnv === "home") {
      this.spawnMagicBurst(
        new THREE3.Vector3(item.gardenPosition[0], item.gardenPosition[1], item.gardenPosition[2]),
        32
      );
    } else if (item.schoolPosition && this.currentEnv === "school") {
      this.spawnMagicBurst(
        new THREE3.Vector3(item.schoolPosition[0], item.schoolPosition[1], item.schoolPosition[2]),
        32
      );
    } else if (item.castlePosition && this.currentEnv === "castle") {
      this.spawnMagicBurst(
        new THREE3.Vector3(item.castlePosition[0], item.castlePosition[1], item.castlePosition[2]),
        34
      );
    }
  }
  spawnMarketCelebrationBurst(stallId) {
    if (stallId) {
      const stall = this.marketStalls.get(stallId);
      if (stall) {
        this.spawnMagicBurst(stall.interactWorldPos, 28);
        return;
      }
    }
    this.spawnMagicBurst(this.witchRoot.position, 26);
  }
  moveWitch(vx, vz, dt) {
    const speed = Math.hypot(vx, vz);
    this.fpMoving = speed > 0.01;
    const activeBounds = this.currentEnv === "school" ? this.schoolBounds : this.currentEnv === "castle" ? this.castleBounds : this.currentEnv === "market" ? this.marketBounds : this.currentEnv === "christmas" ? this.christmasBounds : this.currentEnv === "winter" ? this.winterBounds : this.currentEnv === "trophy" ? this.trophyBounds : this.bounds;
    if (speed > 0.01) {
      let nx = this.witchRoot.position.x + vx * dt;
      let nz = this.witchRoot.position.z + vz * dt;
      nx = Math.max(activeBounds.minX, Math.min(activeBounds.maxX, nx));
      nz = Math.max(activeBounds.minZ, Math.min(activeBounds.maxZ, nz));
      if (this.currentEnv === "home") {
        const prevX = this.witchRoot.position.x;
        if (prevX < 7.6 && nx > 7.5 || prevX > 8.4 && nx < 8.5) {
          if (nz < -1.65 || nz > 2.45) {
            nx = prevX < 8 ? Math.min(nx, 7.48) : Math.max(nx, 8.52);
          }
        }
      }
      if (this.currentEnv === "castle") {
        if (nx > -2.45 && nx < 2.45 && nz < -3.2) {
          nz = -3.2;
        }
      }
      if (this.currentEnv === "christmas") {
        const tdx = nx - 0;
        const tdz = nz - -1.25;
        const tDist = Math.hypot(tdx, tdz);
        const tMin = 1.25 + 0.36;
        if (tDist < tMin && tDist > 1e-3) {
          nx = tdx / tDist * tMin;
          nz = -1.25 + tdz / tDist * tMin;
        }
        if (nx > -1.75 && nx < 1.75 && nz < -4.55) {
          nz = -4.55;
        }
      }
      if (this.currentEnv === "trophy") {
        for (const ped of this.trophyPedestals.values()) {
          const px = ped.position[0];
          const pz = ped.position[2];
          const dx = nx - px;
          const dz = nz - pz;
          const dist = Math.hypot(dx, dz);
          const minDist = ped.colliderRadius + 0.34;
          if (dist < minDist && dist > 1e-3) {
            nx = px + dx / dist * minDist;
            nz = pz + dz / dist * minDist;
          }
        }
      } else if (this.currentEnv === "market") {
        for (const stall of this.marketStalls.values()) {
          const sx = stall.def.position[0];
          const sz = stall.def.position[2];
          const dx = nx - sx;
          const dz = nz - sz;
          const dist = Math.hypot(dx, dz);
          const minDist = stall.def.colliderRadius + 0.34;
          if (dist < minDist && dist > 1e-3) {
            nx = sx + dx / dist * minDist;
            nz = sz + dz / dist * minDist;
          }
        }
        const fdx = nx - 0;
        const fdz = nz - -0.35;
        const fDist = Math.hypot(fdx, fdz);
        const fMin = 0.92 + 0.34;
        if (fDist < fMin && fDist > 1e-3) {
          nx = fdx / fDist * fMin;
          nz = -0.35 + fdz / fDist * fMin;
        }
      } else {
        for (const spot of this.spots.values()) {
          if (spot.def.env !== this.currentEnv) continue;
          const r = spot.def.colliderRadius;
          if (r <= 0.15) continue;
          const fx = spot.def.position[0];
          const fz = spot.def.position[2];
          const dx = nx - fx;
          const dz = nz - fz;
          const dist = Math.hypot(dx, dz);
          const minDist = r + 0.36;
          if (dist < minDist && dist > 1e-3) {
            nx = fx + dx / dist * minDist;
            nz = fz + dz / dist * minDist;
          }
        }
      }
      this.witchRoot.position.x = nx;
      this.witchRoot.position.z = nz;
      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - this.witchFacingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.witchFacingAngle += diff * Math.min(1, dt * 12);
      this.walkAnimTime += dt * 10.5;
    } else {
      this.walkAnimTime += dt * 2;
    }
    this.witchRoot.rotation.y = this.witchFacingAngle;
    if (this.witchModel) {
      const bob = speed > 0.01 ? Math.abs(Math.sin(this.walkAnimTime)) * 0.11 : Math.sin(this.walkAnimTime) * 0.025;
      this.witchModel.position.y = bob;
      this.witchModel.rotation.z = speed > 0.01 ? Math.sin(this.walkAnimTime) * 0.05 : 0;
    }
    if (this.hatPivot) {
      this.hatPivot.rotation.z = Math.sin(this.walkAnimTime * 0.8) * 0.06;
      this.hatPivot.rotation.x = 0.12;
    }
  }
  getSpotPosition(spotId) {
    const spot = this.spots.get(spotId);
    if (!spot) return null;
    return new THREE3.Vector3(spot.def.position[0], 0, spot.def.position[2]);
  }
  getStallInteractPosition(stallId) {
    const stall = this.marketStalls.get(stallId);
    if (!stall) return null;
    return stall.interactWorldPos.clone();
  }
  getRoyaltyInteractPosition() {
    return this.royaltyInteractPos.clone();
  }
  isNearRoyalty(maxDist = 2.55) {
    if (this.currentEnv !== "castle") return false;
    const d = Math.hypot(
      this.witchRoot.position.x - this.royaltyInteractPos.x,
      this.witchRoot.position.z - this.royaltyInteractPos.z
    );
    return d < maxDist;
  }
  setRoyaltyHighlighted(highlighted) {
    this.royaltyHighlighted = highlighted;
  }
  setHighlightedStall(stallId) {
    this.highlightedStallId = stallId;
  }
  findNearestMarketStall(maxDist = 2.65) {
    if (this.currentEnv !== "market") return null;
    let best = null;
    let bestD = maxDist;
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    for (const stall of this.marketStalls.values()) {
      const d = Math.hypot(wx - stall.interactWorldPos.x, wz - stall.interactWorldPos.z);
      if (d < bestD) {
        bestD = d;
        best = stall.def;
      }
    }
    return best;
  }
  getNearWinterDoor(maxDist = 2.45) {
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    if (this.currentEnv === "christmas") {
      if (Math.hypot(wx - this.xmasWinterDoorPos.x, wz - this.xmasWinterDoorPos.z) < maxDist) {
        return "to_winter";
      }
    } else if (this.currentEnv === "winter") {
      if (Math.hypot(wx - this.winterCabinDoorPos.x, wz - this.winterCabinDoorPos.z) < maxDist) {
        return "to_christmas";
      }
    }
    return null;
  }
  getWinterDoorPosition(dir) {
    return dir === "to_winter" ? this.xmasWinterDoorPos.clone() : this.winterCabinDoorPos.clone();
  }
  findNearestActiveSpot(maxDist = 2.65) {
    if (this.currentEnv === "market") return null;
    let best = null;
    let bestD = this.currentEnv === "winter" ? Math.max(maxDist, 3.25) : maxDist;
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    for (const spot of this.spots.values()) {
      if (spot.def.env !== this.currentEnv) continue;
      if (this.currentEnv !== "christmas" && this.currentEnv !== "winter" && !spot.activeSpecies) continue;
      const d = Math.hypot(wx - spot.def.position[0], wz - spot.def.position[2]);
      if (d < bestD) {
        bestD = d;
        best = spot.def;
      }
    }
    return best;
  }
  pickAtClientCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = (clientX - rect.left) / rect.width * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableObjects, true);
    for (const h of hits) {
      let cur = h.object;
      while (cur) {
        if (this.currentEnv === "market" && typeof cur.userData.stallId === "string") {
          return { stallId: cur.userData.stallId };
        }
        if (this.currentEnv === "castle" && cur.userData.royalty === true) {
          return { royalty: true };
        }
        if (this.currentEnv === "christmas" && cur.userData.winterDoor === "to_winter" || this.currentEnv === "winter" && cur.userData.winterDoor === "to_christmas") {
          return { winterDoor: cur.userData.winterDoor };
        }
        if (this.currentEnv !== "market" && typeof cur.userData.spotId === "string") {
          const spot = this.spots.get(cur.userData.spotId);
          if (spot && spot.def.env === this.currentEnv && (this.currentEnv === "christmas" || this.currentEnv === "winter" || spot.activeSpecies)) {
            return { spotId: cur.userData.spotId };
          }
          break;
        }
        cur = cur.parent;
      }
    }
    if (this.floorPlane && this.currentEnv !== "winter") {
      const groundHits = this.raycaster.intersectObject(this.floorPlane, false);
      if (groundHits.length > 0) {
        return { groundPoint: groundHits[0].point.clone() };
      }
    }
    return {};
  }
  update(dt, isTitleScreen) {
    this.time += dt;
    if (this.castAnimTimer > 0) {
      this.castAnimTimer = Math.max(0, this.castAnimTimer - dt);
      const p = 1 - this.castAnimTimer / this.castAnimDuration;
      if (this.wandArmPivot) {
        this.wandArmPivot.rotation.x = -0.65 - Math.sin(p * Math.PI * 3) * 0.72 * (1 - p * 0.35);
        this.wandArmPivot.rotation.z = Math.sin(p * Math.PI * 4) * 0.42 * (1 - p);
      }
      if (this.witchModel) {
        const hopPhase = Math.max(0, Math.min(1, (p - 0.16) / 0.68));
        const hopHeight = Math.sin(hopPhase * Math.PI) * 0.48;
        this.witchModel.position.y += hopHeight;
        const spinT = Math.max(0, Math.min(1, (p - 0.2) / 0.62));
        const easedSpin = spinT < 0.5 ? 2 * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 2) / 2;
        this.witchRoot.rotation.y = this.witchFacingAngle + easedSpin * Math.PI * 2;
      }
      if (this.hatPivot) {
        this.hatPivot.rotation.x = 0.12 - Math.sin(p * Math.PI * 2) * 0.18;
        this.hatPivot.rotation.z = Math.sin(p * Math.PI * 4) * 0.16;
      }
      const wandPos = this.getWandTipWorldPos(this.tmpVec);
      const glowEnv = Math.sin(p * Math.PI);
      this.wandAuraSprite.visible = true;
      this.wandAuraSprite.position.copy(wandPos);
      const auraScale = (0.65 + Math.sin(this.time * 28) * 0.16) * (0.5 + glowEnv * 0.9);
      this.wandAuraSprite.scale.setScalar(auraScale);
      this.wandAuraMat.opacity = Math.min(1, glowEnv * 1.25);
      this.wandGlowLight.position.copy(wandPos);
      this.wandGlowLight.intensity = glowEnv * 2.6;
      this.castWandSparkleAccum += dt;
      while (this.castWandSparkleAccum >= 0.032) {
        this.castWandSparkleAccum -= 0.032;
        const a = Math.random() * Math.PI * 2;
        const spd = 0.5 + Math.random() * 1.25;
        this.spawnSparkleSprite(
          wandPos.clone().add(new THREE3.Vector3((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16)),
          new THREE3.Vector3(Math.cos(a) * spd, 0.6 + Math.random() * 1.1, Math.sin(a) * spd),
          0.24 + Math.random() * 0.24,
          0.5 + Math.random() * 0.35,
          Math.random() > 0.35 ? "star" : "dust",
          1.1,
          0.95
        );
      }
    } else {
      if (this.wandArmPivot) {
        this.wandArmPivot.rotation.x *= 0.85;
        this.wandArmPivot.rotation.z *= 0.85;
      }
      this.wandAuraSprite.visible = false;
      this.wandGlowLight.intensity *= 0.82;
      if (this.wandGlowLight.intensity < 0.02) this.wandGlowLight.intensity = 0;
    }
    for (let i = this.spellBolts.length - 1; i >= 0; i--) {
      const b = this.spellBolts[i];
      b.life += dt;
      const t = Math.min(1, b.life / b.duration);
      b.sprite.position.lerpVectors(b.start, b.end, t);
      b.sprite.position.y += Math.sin(t * Math.PI) * b.arcHeight;
      b.sprite.scale.setScalar(0.75 + Math.sin(t * Math.PI) * 0.45);
      b.trailAccum += dt;
      while (b.trailAccum >= 0.014) {
        b.trailAccum -= 0.014;
        this.spawnSparkleSprite(
          b.sprite.position.clone().add(
            new THREE3.Vector3((Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15)
          ),
          new THREE3.Vector3((Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.8, (Math.random() - 0.5) * 0.9),
          0.26 + Math.random() * 0.22,
          0.42 + Math.random() * 0.25,
          Math.random() > 0.4 ? "star" : "dust",
          0.9,
          0.93
        );
      }
      if (t >= 1) {
        this.scene.remove(b.sprite);
        this.spellBolts.splice(i, 1);
      }
    }
    for (let i = this.banishingMonsters.length - 1; i >= 0; i--) {
      const bm = this.banishingMonsters[i];
      bm.elapsed += dt;
      if (bm.elapsed < bm.delay) {
        const w = bm.elapsed / bm.delay;
        bm.mesh.position.y = bm.origin.y + Math.sin(w * Math.PI * 3) * 0.08;
        bm.mesh.scale.set(
          bm.baseScale.x * (1 + Math.sin(w * Math.PI) * 0.12),
          bm.baseScale.y * (1 - Math.sin(w * Math.PI) * 0.08),
          bm.baseScale.z * (1 + Math.sin(w * Math.PI) * 0.12)
        );
        continue;
      }
      if (!bm.impactTriggered) {
        bm.impactTriggered = true;
        this.spawnMagicBurst(bm.origin, 34);
        this.spawnVortexRingBurst(bm.origin, 22);
        this.spawnExpandingRing(
          new THREE3.Vector3(bm.origin.x, bm.origin.y + 0.12, bm.origin.z),
          13666559,
          0.35,
          2.8,
          0.8,
          0,
          0.12,
          3.2
        );
        this.spawnExpandingRing(
          new THREE3.Vector3(bm.origin.x, bm.origin.y + 0.55, bm.origin.z),
          7136767,
          0.25,
          2.2,
          0.72,
          0.45,
          1.4,
          -4.2
        );
        this.spellBurstLight.position.set(bm.origin.x, bm.origin.y + 1.1, bm.origin.z);
        this.spellBurstLight.intensity = 3;
        this.spellBurstLightTimer = 0.85;
      }
      const p = Math.min(1, (bm.elapsed - bm.delay) / bm.duration);
      bm.mesh.rotation.y += dt * (8 + p * 28);
      bm.mesh.rotation.z = Math.sin(p * Math.PI * 5) * 0.22 * (1 - p);
      const riseY = Math.pow(p, 1.15) * 2.35;
      const swayR = (1 - p) * 0.22;
      bm.mesh.position.set(
        bm.origin.x + Math.cos(p * Math.PI * 6) * swayR,
        bm.origin.y + riseY,
        bm.origin.z + Math.sin(p * Math.PI * 6) * swayR
      );
      let scaleMult = 1;
      if (p < 0.18) {
        scaleMult = 1 + Math.sin(p / 0.18 * Math.PI) * 0.25;
      } else {
        const shrinkT = (p - 0.18) / 0.82;
        scaleMult = Math.max(1e-3, Math.pow(1 - shrinkT, 1.45));
      }
      bm.mesh.scale.set(
        bm.baseScale.x * scaleMult,
        bm.baseScale.y * scaleMult * (1 + p * 0.35),
        bm.baseScale.z * scaleMult
      );
      bm.sparkleAccum += dt;
      while (bm.sparkleAccum >= 0.036 && p < 0.88) {
        bm.sparkleAccum -= 0.036;
        const a = Math.random() * Math.PI * 2;
        const r = (0.3 + Math.random() * 0.35) * (1 - p * 0.5);
        this.spawnSparkleSprite(
          new THREE3.Vector3(
            bm.mesh.position.x + Math.cos(a) * r,
            bm.mesh.position.y + 0.25 + (Math.random() - 0.5) * 0.35,
            bm.mesh.position.z + Math.sin(a) * r
          ),
          new THREE3.Vector3(Math.cos(a) * 0.8, 0.5 + Math.random() * 1.1, Math.sin(a) * 0.8),
          0.26 + Math.random() * 0.26,
          0.65 + Math.random() * 0.35,
          Math.random() > 0.4 ? "star" : "dust",
          0.8,
          0.95
        );
      }
      if (!bm.finaleTriggered && p >= 0.82) {
        bm.finaleTriggered = true;
        const poofPos = bm.mesh.position.clone();
        this.spawnFlashHalo(poofPos, 16771228, 0.3, 2.1, 0.42);
        this.spawnExpandingRing(poofPos, 16769126, 0.2, 2, 0.58, 0.3, 0.3, 4);
        for (let k = 0; k < 26; k++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const spd = 1.4 + Math.random() * 2.8;
          this.spawnSparkleSprite(
            poofPos.clone(),
            new THREE3.Vector3(
              Math.sin(phi) * Math.cos(theta) * spd,
              Math.cos(phi) * spd * 0.85 + 1.1,
              Math.sin(phi) * Math.sin(theta) * spd
            ),
            0.34 + Math.random() * 0.34,
            0.85 + Math.random() * 0.55,
            k % 3 === 0 ? "dust" : "star",
            1.4,
            0.94
          );
        }
      }
      if (p >= 1) {
        this.scene.remove(bm.mesh);
        this.banishingMonsters.splice(i, 1);
      }
    }
    if (this.spellBurstLightTimer > 0) {
      this.spellBurstLightTimer = Math.max(0, this.spellBurstLightTimer - dt);
      this.spellBurstLight.intensity = this.spellBurstLightTimer / 0.85 * 3;
    } else if (this.spellBurstLight.intensity > 0) {
      this.spellBurstLight.intensity = 0;
    }
    for (const r of this.expandingRings) {
      if (!r.active) continue;
      r.life += dt;
      const t = Math.min(1, r.life / r.maxLife);
      const easeOut = 1 - Math.pow(1 - t, 2.4);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.mesh.scale.setScalar(sc);
      r.mesh.position.y += r.riseSpeed * dt;
      r.mesh.rotation.y += r.spinSpeed * dt;
      r.mat.opacity = Math.max(0, (1 - t) * 0.78);
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
      }
    }
    for (const h of this.flashHalos) {
      if (!h.active) continue;
      h.life += dt;
      const t = Math.min(1, h.life / h.maxLife);
      const easeOut = 1 - Math.pow(1 - t, 2);
      h.sprite.scale.setScalar(h.startScale + (h.endScale - h.startScale) * easeOut);
      h.mat.opacity = Math.max(0, Math.pow(1 - t, 1.5) * 0.56);
      if (t >= 1) {
        h.active = false;
        h.sprite.visible = false;
      }
    }
    for (const spot of this.spots.values()) {
      if (spot.activeMonsterMesh) {
        const phase = this.time * 3.6 + spot.def.position[0];
        spot.activeMonsterMesh.position.y = Math.abs(Math.sin(phase)) * 0.22;
        spot.activeMonsterMesh.rotation.y = Math.sin(phase * 0.7) * 0.45;
        const dx = this.witchRoot.position.x - spot.monsterAnchor.position.x;
        const dz = this.witchRoot.position.z - spot.monsterAnchor.position.z;
        spot.monsterAnchor.rotation.y = Math.atan2(dx, dz);
        if (spot.def.env === "school" && this.currentEnv === "school") {
          const inBeam = this.isSpotInFlashlight(spot);
          if (inBeam && !spot.revealedByLight && !isTitleScreen && spot.activeSpecies) {
            spot.revealedByLight = true;
            this.onMonsterReveal?.(spot.def.id, spot.activeSpecies);
          } else if (!inBeam && spot.highlightAlpha < 0.08) {
            spot.revealedByLight = false;
          }
          const targetAlpha = inBeam ? 1 : 0;
          const fadeSpeed = inBeam ? 8 : 5.5;
          const nextAlpha = spot.highlightAlpha + (targetAlpha - spot.highlightAlpha) * Math.min(1, dt * fadeSpeed);
          this.applySpotHighlight(spot, nextAlpha);
        } else if ((spot.def.env === "home" || spot.def.env === "castle") && spot.highlightAlpha < 1) {
          this.applySpotHighlight(spot, 1);
        }
        const pulse = 0.92 + Math.sin(this.time * 4.2) * 0.14;
        spot.ringMesh.scale.set(pulse, pulse, 1);
        spot.beaconOrb.position.y = 1.58 + spot.def.peekOffset[1] + Math.sin(this.time * 3.8) * 0.14;
        spot.beaconOrb.rotation.y = this.time * 2.2;
      }
      if (spot.crownGroup) {
        spot.crownGroup.rotation.y = this.time * 1.4;
      }
    }
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life += dt;
      const t = Math.min(1, p.life / p.maxLife);
      if (p.kind === "swirl" && p.orbitCenter && p.orbitRadius !== void 0 && p.orbitAngle !== void 0 && p.orbitSpeed !== void 0) {
        p.orbitAngle += p.orbitSpeed * dt;
        const radius = p.orbitRadius * (1 + t * 0.55);
        p.obj.position.x = p.orbitCenter.x + Math.cos(p.orbitAngle) * radius;
        p.obj.position.z = p.orbitCenter.z + Math.sin(p.orbitAngle) * radius;
        p.obj.position.y += p.vel.y * dt;
      } else {
        p.vel.y -= p.gravity * dt;
        p.vel.multiplyScalar(Math.pow(p.drag, dt * 60));
        p.obj.position.addScaledVector(p.vel, dt);
      }
      if (p.kind === "crystal") {
        p.obj.rotation.x += dt * 6.5;
        p.obj.rotation.y += dt * 5.2;
      }
      const fadeIn = Math.min(1, t * 7);
      const fadeOut = Math.max(1e-3, 1 - Math.pow(t, 1.5));
      const twinkle = 0.7 + 0.3 * Math.sin(this.time * p.twinkleSpeed + p.twinklePhase);
      p.obj.scale.setScalar(p.baseScale * fadeIn * fadeOut * twinkle);
      if (p.life >= p.maxLife) {
        this.scene.remove(p.obj);
        this.burstParticles.splice(i, 1);
      }
    }
    if (this.currentEnv === "school") {
      this.witchRoot.updateMatrixWorld(true);
      this.flashlightNozzle.getWorldPosition(this.tmpFlashPos);
      this.flashlightSpotLight.position.copy(this.tmpFlashPos);
      const aimDist = 6.2;
      const yaw = this.witchRoot.rotation.y;
      this.flashlightTarget.position.set(
        this.tmpFlashPos.x + Math.sin(yaw) * aimDist,
        0.35,
        this.tmpFlashPos.z + Math.cos(yaw) * aimDist
      );
      this.flashlightTarget.updateMatrixWorld(true);
      this.flashlightSpotLight.intensity = 46 + Math.sin(this.time * 9.5) * 1.6;
    }
    if (this.currentEnv === "castle") {
      if (this.kingMesh) {
        this.kingMesh.position.y = 0.34 + Math.sin(this.time * 2.1) * 0.035;
        this.kingMesh.rotation.y = Math.sin(this.time * 1.1) * 0.14;
      }
      if (this.queenMesh) {
        this.queenMesh.position.y = 0.34 + Math.sin(this.time * 2.1 + 1.1) * 0.035;
        this.queenMesh.rotation.y = Math.sin(this.time * 1.1 + 0.8) * 0.14;
      }
      const targetAlpha = this.royaltyHighlighted ? 1 : 0;
      this.royaltyHighlightAlpha += (targetAlpha - this.royaltyHighlightAlpha) * Math.min(1, dt * 8.5);
      if (this.royaltyRingMesh && this.royaltyRingMat) {
        const sc = 0.96 + Math.sin(this.time * 3.6) * 0.06 + this.royaltyHighlightAlpha * 0.12;
        this.royaltyRingMesh.scale.set(sc, sc, 1);
        this.royaltyRingMat.opacity = 0.42 + 0.52 * this.royaltyHighlightAlpha;
      }
      if (this.royaltyBeaconOrb) {
        this.royaltyBeaconOrb.position.y = 2.35 + Math.sin(this.time * 3) * 0.12;
        this.royaltyBeaconOrb.rotation.y = this.time * 2;
      }
    }
    if (this.currentEnv === "market") {
      for (const stall of this.marketStalls.values()) {
        const isHighlighted = this.highlightedStallId === stall.def.id;
        const targetAlpha = isHighlighted ? 1 : 0;
        stall.highlightAlpha += (targetAlpha - stall.highlightAlpha) * Math.min(1, dt * 8.5);
        const basePulse = 0.96 + Math.sin(this.time * 3.4 + stall.def.position[0]) * 0.06;
        const hiPulse = 1.06 + Math.sin(this.time * 6) * 0.12;
        const ringScale = basePulse + (hiPulse - basePulse) * stall.highlightAlpha;
        stall.ringMesh.scale.set(ringScale, ringScale, 1);
        stall.ringMat.opacity = 0.36 + 0.58 * stall.highlightAlpha;
        stall.beaconOrb.position.y = 3.05 + Math.sin(this.time * 3.2 + stall.def.position[0]) * 0.12 + stall.highlightAlpha * 0.12;
        stall.beaconOrb.rotation.y = this.time * (1.8 + stall.highlightAlpha * 2.2);
        stall.beaconOrb.scale.setScalar(0.85 + stall.highlightAlpha * 0.42);
        stall.orbMat.emissiveIntensity = 0.9 + stall.highlightAlpha * 1.4;
        for (let idx = 0; idx < stall.previewMonsters.length; idx++) {
          const pm = stall.previewMonsters[idx];
          pm.position.y = 0.96 + Math.abs(Math.sin(this.time * 3.4 + idx * 1.6)) * 0.12;
          pm.rotation.y = Math.sin(this.time * 1.8 + idx * 2) * 0.35;
        }
      }
    }
    if (this.currentEnv === "christmas") {
      this.xmasHearthLight.intensity = 3.1 + Math.sin(this.time * 7.8) * 0.38 + Math.sin(this.time * 13.4) * 0.22;
      if (this.snowPoints && this.snowSpeeds) {
        const posAttr = this.snowPoints.geometry.getAttribute("position");
        const arr = posAttr.array;
        const count = this.snowSpeeds.length;
        for (let i = 0; i < count; i++) {
          let y = arr[i * 3 + 1] - this.snowSpeeds[i] * dt;
          arr[i * 3] += Math.sin(this.time * 0.8 + i) * 0.18 * dt;
          if (y < 0.05) y = 11.2;
          arr[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;
      }
      for (let i = this.flyingPresents.length - 1; i >= 0; i--) {
        const fp = this.flyingPresents[i];
        fp.life += dt;
        const t = Math.min(1, fp.life / fp.duration);
        fp.mesh.position.lerpVectors(fp.start, fp.end, t);
        fp.mesh.position.y += Math.sin(t * Math.PI) * fp.arcHeight;
        fp.mesh.rotation.y += dt * 7.5;
        fp.mesh.scale.setScalar(0.35 + 0.65 * Math.min(1, t * 1.4));
        fp.sparkleAccum += dt;
        while (fp.sparkleAccum >= 0.022) {
          fp.sparkleAccum -= 0.022;
          this.spawnSparkleSprite(
            fp.mesh.position.clone().add(
              new THREE3.Vector3((Math.random() - 0.5) * 0.2, 0.2, (Math.random() - 0.5) * 0.2)
            ),
            new THREE3.Vector3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.9, (Math.random() - 0.5) * 0.8),
            0.28 + Math.random() * 0.22,
            0.48 + Math.random() * 0.25,
            "star",
            1.1,
            0.94
          );
        }
        if (t >= 1) {
          this.scene.remove(fp.mesh);
          this.flyingPresents.splice(i, 1);
          const spot = this.spots.get(fp.spotId);
          if (spot) {
            if (spot.deliveredPresentMesh) {
              spot.deliveredPresentMesh.visible = true;
            }
            spot.happyAnimTimer = 1.9;
            this.spawnMagicBurst(fp.end, 36);
            this.spawnExpandingRing(
              new THREE3.Vector3(spot.def.position[0], 0.1, spot.def.position[2]),
              16765516,
              0.35,
              2.5,
              0.78,
              0,
              0.12,
              3
            );
            this.spellBurstLight.position.set(fp.end.x, 1.2, fp.end.z);
            this.spellBurstLight.intensity = 3;
            this.spellBurstLightTimer = 0.85;
          }
        }
      }
      for (const spot of this.spots.values()) {
        if (spot.def.env !== "christmas") continue;
        if (spot.happyAnimTimer > 0) {
          spot.happyAnimTimer = Math.max(0, spot.happyAnimTimer - dt);
          const hp = 1 - spot.happyAnimTimer / 1.9;
          const jump = Math.abs(Math.sin(hp * Math.PI * 4)) * 0.34 * (1 - hp * 0.35);
          spot.furnitureGroup.position.y = jump;
          spot.furnitureGroup.rotation.y = spot.def.rotationY + Math.sin(hp * Math.PI * 6) * 0.32;
        } else {
          const idleBob = Math.sin(this.time * 2.2 + spot.def.position[0]) * 0.025;
          spot.furnitureGroup.position.y = idleBob;
          spot.furnitureGroup.rotation.y = spot.def.rotationY + Math.sin(this.time * 1.1 + spot.def.position[2]) * 0.08;
        }
        const pulse = 0.94 + Math.sin(this.time * 3.8 + spot.def.position[0]) * 0.09;
        spot.ringMesh.scale.set(pulse, pulse, 1);
        if (spot.beaconOrb.visible) {
          spot.beaconOrb.position.y = 1.88 + Math.sin(this.time * 3.4 + spot.def.position[0]) * 0.13;
          spot.beaconOrb.rotation.y = this.time * 2.2;
        }
      }
    }
    if (this.currentEnv === "winter") {
      if (this.auroraMat) {
        this.auroraMat.uniforms.uTime.value = this.time;
      }
      this.xmasHearthLight.intensity = 6 + Math.sin(this.time * 3.2) * 0.45;
      if (this.winterSnowPoints && this.winterSnowSpeeds) {
        const posAttr = this.winterSnowPoints.geometry.getAttribute("position");
        const arr = posAttr.array;
        const count = this.winterSnowSpeeds.length;
        const breezeX = Math.sin(this.time * 0.25) * 0.18;
        for (let i = 0; i < count; i++) {
          let x = arr[i * 3] + (breezeX + Math.sin(this.time * 0.85 + i * 0.7) * 0.24) * dt;
          let y = arr[i * 3 + 1] - this.winterSnowSpeeds[i] * dt;
          let z = arr[i * 3 + 2] + Math.cos(this.time * 0.65 + i * 0.5) * 0.18 * dt;
          if (y < 0.05) y = 12.2;
          if (x > 14) x -= 28;
          else if (x < -14) x += 28;
          if (z > 14) z -= 28;
          else if (z < -14) z += 28;
          arr[i * 3] = x;
          arr[i * 3 + 1] = y;
          arr[i * 3 + 2] = z;
        }
        posAttr.needsUpdate = true;
      }
      if (this.winterFrostMotes && this.winterFrostSpeeds) {
        const posAttr = this.winterFrostMotes.geometry.getAttribute("position");
        const arr = posAttr.array;
        const count = this.winterFrostSpeeds.length;
        for (let i = 0; i < count; i++) {
          let y = arr[i * 3 + 1] - this.winterFrostSpeeds[i] * dt;
          arr[i * 3] += Math.sin(this.time * 0.55 + i * 1.13) * 0.14 * dt;
          arr[i * 3 + 2] += Math.cos(this.time * 0.48 + i * 0.91) * 0.12 * dt;
          if (y < 0.2) y = 6.8;
          arr[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;
        const frostMat = this.winterFrostMotes.material;
        frostMat.opacity = 0.56 + Math.sin(this.time * 1.9) * 0.2;
      }
      if (this.winterCrystalSparkles) {
        const glintMat = this.winterCrystalSparkles.material;
        glintMat.opacity = 0.48 + Math.sin(this.time * 2.8) * 0.26;
      }
      for (const crystal of this.winterIceCrystals) {
        if (crystal.spinSpeed > 0) {
          crystal.mesh.rotation.y += crystal.spinSpeed * dt;
          const bob = Math.sin(this.time * 1.45 + crystal.phase) * crystal.bobAmp;
          crystal.mesh.position.y = crystal.baseY + bob;
          crystal.sparkle.position.y = crystal.baseY + bob + 0.22;
        }
        const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(this.time * 3.4 + crystal.phase * 2.1));
        crystal.sparkle.material.opacity = twinkle;
        const s = crystal.baseScale * (0.72 + twinkle * 0.48);
        crystal.sparkle.scale.set(s, s, 1);
      }
      for (const spot of this.spots.values()) {
        if (spot.def.env !== "winter") continue;
        if (spot.happyAnimTimer > 0) {
          spot.happyAnimTimer = Math.max(0, spot.happyAnimTimer - dt);
          const hp = 1 - spot.happyAnimTimer / 1.65;
          spot.furnitureGroup.position.y = Math.abs(Math.sin(hp * Math.PI * 3.5)) * 0.34 * (1 - hp * 0.35);
          spot.furnitureGroup.rotation.y = spot.def.rotationY + Math.sin(hp * Math.PI * 5) * 0.35;
        } else {
          spot.furnitureGroup.position.y = 0;
          if (spot.def.id === "winter_angel") {
            spot.furnitureGroup.position.y = 0.08 + Math.sin(this.time * 2.4) * 0.07;
          } else if (spot.def.id === "winter_star") {
            spot.furnitureGroup.rotation.y = spot.def.rotationY + this.time * 0.55;
          } else if (spot.def.id === "winter_bell") {
            spot.furnitureGroup.rotation.z = Math.sin(this.time * 2.2) * 0.03;
          }
        }
        const pulse = 0.94 + Math.sin(this.time * 3.6 + spot.def.position[0]) * 0.1;
        spot.ringMesh.scale.set(pulse, pulse, 1);
        if (spot.beaconOrb.visible) {
          const baseY = spot.def.id === "winter_tree" ? 3.95 : spot.def.id === "winter_star" || spot.def.id === "winter_bell" ? 2.65 : 2.35;
          spot.beaconOrb.position.y = baseY + Math.sin(this.time * 3.2 + spot.def.position[0]) * 0.14;
          spot.beaconOrb.rotation.y = this.time * 2.1;
        }
      }
    }
    if (this.currentEnv === "trophy") {
      this.xmasHearthLight.intensity = 7.4 + Math.sin(this.time * 2.2) * 0.45;
      this.flashlightSpotLight.intensity = 46 + Math.sin(this.time * 2.8) * 3;
      if (this.trophyDustPoints && this.trophyDustSpeeds) {
        const posAttr = this.trophyDustPoints.geometry.getAttribute("position");
        const arr = posAttr.array;
        const count = this.trophyDustSpeeds.length;
        for (let i = 0; i < count; i++) {
          let y = arr[i * 3 + 1] + this.trophyDustSpeeds[i] * dt;
          arr[i * 3] += Math.sin(this.time * 0.75 + i * 1.1) * 0.14 * dt;
          arr[i * 3 + 2] += Math.cos(this.time * 0.65 + i * 0.9) * 0.12 * dt;
          if (y > 4.6) y = 0.25;
          arr[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;
        const dustMat = this.trophyDustPoints.material;
        dustMat.opacity = 0.58 + Math.sin(this.time * 2.1) * 0.18;
      }
      for (const ped of this.trophyPedestals.values()) {
        if (ped.trophyMesh) {
          const shimmer = 0.9 + 0.1 * Math.sin(this.time * 2.6 + ped.phase);
          ped.coneMat.opacity = (ped.item.trophyElevated ? 0.19 : 0.145) * shimmer;
          ped.haloMat.opacity = (ped.item.trophyElevated ? 0.54 : 0.42) * shimmer;
          const hs = (ped.item.trophyElevated ? 2.45 : 1.95) * (0.94 + 0.08 * Math.sin(this.time * 2.2 + ped.phase));
          ped.haloSprite.scale.setScalar(hs);
          if (ped.orreryRing1) {
            ped.orreryRing1.rotation.y = this.time * 0.95;
            ped.orreryRing1.rotation.x = Math.sin(this.time * 0.6) * 0.22;
          }
          if (ped.orreryRing2) {
            ped.orreryRing2.rotation.y = -this.time * 1.45;
            ped.orreryRing2.rotation.z = Math.cos(this.time * 0.8) * 0.25;
          }
          if (ped.floatPart) {
            ped.floatPart.position.y = ped.floatBaseY + Math.sin(this.time * 2.4 + ped.phase) * 0.055;
            if (ped.item.id === "trophy_phoenix_feather" || ped.item.id === "trophy_dragon_egg") {
              ped.floatPart.rotation.y = this.time * 0.85 + ped.phase;
            } else if (ped.item.id === "trophy_royal_crown") {
              ped.floatPart.rotation.y = Math.sin(this.time * 0.9 + ped.phase) * 0.24;
            }
          }
        } else {
          ped.placeholderMesh.rotation.y = this.time * 1.2 + ped.phase;
          ped.placeholderMesh.position.y = 0.32 + Math.sin(this.time * 2 + ped.phase) * 0.06;
        }
      }
    }
    if (isTitleScreen) {
      const orbitAngle = Math.sin(this.time * 0.22) * 0.28;
      this.camera.position.set(
        -0.5 + Math.sin(orbitAngle) * 11.5,
        10.5,
        Math.cos(orbitAngle) * 11.8
      );
      this.camera.lookAt(0.2, 0.7, -0.8);
    } else if (this.currentEnv === "winter") {
      const walkBob = this.fpMoving ? Math.sin(this.walkAnimTime * 1.15) * 0.055 : Math.sin(this.time * 1.6) * 0.012;
      this.camera.position.set(
        this.witchRoot.position.x,
        this.fpEyeHeight + walkBob,
        this.witchRoot.position.z
      );
      this.camera.rotation.order = "YXZ";
      this.camera.rotation.set(this.fpPitch, this.fpYaw, 0);
    } else {
      const maxCamX = this.currentEnv === "school" || this.currentEnv === "castle" || this.currentEnv === "market" || this.currentEnv === "christmas" || this.currentEnv === "trophy" ? 4.8 : 11.4;
      const desiredTarget = new THREE3.Vector3(
        Math.max(-4.8, Math.min(maxCamX, this.witchRoot.position.x)),
        0.7,
        Math.max(-3.6, Math.min(3.5, this.witchRoot.position.z))
      );
      this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 5.5));
      const camPos = new THREE3.Vector3(
        this.cameraTarget.x,
        10.4,
        this.cameraTarget.z + 9.2
      );
      this.camera.position.lerp(camPos, Math.min(1, dt * 5.5));
      this.camera.lookAt(this.cameraTarget);
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera.aspect = w / h;
    if (this.currentEnv === "winter") {
      this.camera.fov = w < h ? 66 : 60;
    } else {
      this.camera.fov = w < h ? 54 : 44;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
};

// src/ui.ts
var QWERTY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m", "BACKSPACE"]
];
var MAP_NODE_COORDS = {
  home: { left: "18%", top: "72%" },
  school: { left: "21%", top: "26%" },
  trophy: { left: "50%", top: "38%" },
  castle: { left: "79%", top: "24%" },
  market: { left: "82%", top: "72%" },
  christmas: { left: "39%", top: "82%" },
  winter: { left: "63%", top: "82%" }
};
var MAX_SPELL_LEN = 26;
var GameUI = class {
  constructor(cb) {
    this.cb = cb;
    this.isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    this.buildVirtualKeyboard();
    this.buildRoyalKeyboard();
    this.bindEvents();
    this.updateDeviceCopy();
  }
  cb;
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  uiLayer = document.getElementById("ui-layer");
  hudCoins = document.getElementById("hud-coins");
  hudBagCount = document.getElementById("hud-bag-count");
  hudLevel = document.getElementById("hud-level");
  hudProgress = document.getElementById("hud-progress");
  btnOpenMap = document.getElementById("btn-open-map");
  btnMute = document.getElementById("btn-mute");
  nearbyCta = document.getElementById("nearby-cta");
  controlsHint = document.getElementById("controls-hint");
  toastEl = document.getElementById("toast");
  fpReticle = document.getElementById("fp-reticle");
  fpMovePad = document.getElementById("fp-move-pad");
  learnModal = document.getElementById("learn-modal");
  learnModalTitle = document.getElementById("learn-modal-title");
  learnProgressPill = document.getElementById("learn-progress-pill");
  learnObjectPreview = document.getElementById("learn-object-preview");
  learnEnglishWord = document.getElementById("learn-english-word");
  learnGermanHint = document.getElementById("learn-german-hint");
  learnClueText = document.getElementById("learn-clue-text");
  btnLearnSpeak = document.getElementById("btn-learn-speak");
  btnLearnConfirm = document.getElementById("btn-learn-confirm");
  spellModal = document.getElementById("spell-modal");
  spellModalTitle = document.getElementById("spell-modal-title");
  spellPreviewWrap = document.getElementById("spell-preview-wrap");
  spellObjectPreview = document.getElementById("spell-object-preview");
  spellMonsterBadge = document.getElementById("spell-monster-badge");
  btnSpeakWord = document.getElementById("btn-speak-word");
  spellCluePrompt = document.getElementById("spell-clue-prompt");
  spellHintBox = document.getElementById("spell-hint-box");
  spellDualSlots = document.getElementById("spell-dual-slots");
  spellWordDisplay = document.getElementById("spell-word-display");
  spellWordText = document.getElementById("spell-word-text");
  spellFeedback = document.getElementById("spell-feedback");
  keyboardEl = document.getElementById("virtual-keyboard");
  mapModal = document.getElementById("map-modal");
  mapWitchToken = document.getElementById("map-witch-token");
  mapMetaHome = document.getElementById("map-meta-home");
  mapMetaSchool = document.getElementById("map-meta-school");
  mapMetaTrophy = document.getElementById("map-meta-trophy");
  mapMetaCastle = document.getElementById("map-meta-castle");
  mapMetaChristmas = document.getElementById("map-meta-christmas");
  mapMetaWinter = document.getElementById("map-meta-winter");
  mapNodes = {
    home: document.getElementById("map-node-home"),
    school: document.getElementById("map-node-school"),
    trophy: document.getElementById("map-node-trophy"),
    castle: document.getElementById("map-node-castle"),
    market: document.getElementById("map-node-market"),
    christmas: document.getElementById("map-node-christmas"),
    winter: document.getElementById("map-node-winter")
  };
  mapTravelTimer = null;
  mapTraveling = false;
  royalModal = document.getElementById("royal-modal");
  royalKingImg = document.getElementById("royal-king-img");
  royalQueenImg = document.getElementById("royal-queen-img");
  royalSpeaker = document.getElementById("royal-speaker");
  royalDialogueText = document.getElementById("royal-dialogue-text");
  royalHintBox = document.getElementById("royal-hint-box");
  btnRoyalSpeak = document.getElementById("btn-royal-speak");
  royalProgressLabel = document.getElementById("royal-progress-label");
  royalWordChips = document.getElementById("royal-word-chips");
  royalWordDisplay = document.getElementById("royal-word-display");
  royalWordText = document.getElementById("royal-word-text");
  royalFeedback = document.getElementById("royal-feedback");
  royalKeyboardEl = document.getElementById("royal-keyboard");
  bagModal = document.getElementById("bag-modal");
  bagTotalCount = document.getElementById("bag-total-count");
  bagTotalValue = document.getElementById("bag-total-value");
  bagList = document.getElementById("bag-list");
  btnSellAll = document.getElementById("btn-sell-all");
  stallModal = document.getElementById("stall-modal");
  stallTitle = document.getElementById("stall-title");
  stallCoins = document.getElementById("stall-coins");
  stallSubtitle = document.getElementById("stall-subtitle");
  stallMonsterSummary = document.getElementById("stall-monster-summary");
  stallMonsterCount = document.getElementById("stall-monster-count");
  stallMonsterValue = document.getElementById("stall-monster-value");
  btnStallSellAll = document.getElementById("btn-stall-sell-all");
  stallList = document.getElementById("stall-list");
  saveModal = document.getElementById("save-modal");
  saveCodeDisplay = document.getElementById("save-code-display");
  btnCopyCode = document.getElementById("btn-copy-code");
  saveCodeInput = document.getElementById("save-code-input");
  btnLoadCode = document.getElementById("btn-load-code");
  saveCodeStatus = document.getElementById("save-code-status");
  activeModal = null;
  activeStallId = "monsters";
  toastTimer = null;
  isTouchDevice = false;
  spellValue = "";
  keyButtons = /* @__PURE__ */ new Map();
  royalValue = "";
  royalKeyButtons = /* @__PURE__ */ new Map();
  keyboardUnlockAt = 0;
  keyboardPointerDownAllowed = false;
  lastCoins = 0;
  lastEnv = "home";
  lastWinterPhase = "learn";
  lastOwned = [];
  lastBag = [];
  lockVirtualKeyboard(ms = 320) {
    this.keyboardUnlockAt = performance.now() + ms;
    this.keyboardPointerDownAllowed = false;
  }
  shouldBlockKeyboardClick(e) {
    if (performance.now() < this.keyboardUnlockAt) {
      e.preventDefault();
      e.stopPropagation();
      return true;
    }
    if (e.detail > 0 && !this.keyboardPointerDownAllowed) {
      e.preventDefault();
      e.stopPropagation();
      return true;
    }
    this.keyboardPointerDownAllowed = false;
    return false;
  }
  updateDeviceCopy() {
    if (this.lastEnv === "winter") {
      const action = this.lastWinterPhase === "learn" ? "tap an object (or press E) to LEARN its English word! \u2744\uFE0F" : "tap an object (or press E) to SPELL & collect it! \u2728";
      this.controlsHint.textContent = this.isTouchDevice ? `Use pad to walk \u2022 Drag sky/snow to look around \u2022 ${action}` : `WASD to walk \u2022 Drag or \u2190/\u2192 to look around \u2022 ${action}`;
    } else if (this.lastEnv === "christmas") {
      this.controlsHint.textContent = this.isTouchDevice ? "Tap the floor to walk \u2022 Tap a family member to give a Christmas present! \u{1F381}" : "WASD / Arrows to walk \u2022 Click a family member or press E to give a present! \u{1F381}";
    } else if (this.lastEnv === "trophy") {
      this.controlsHint.textContent = this.isTouchDevice ? "Tap the marble floor to stroll through your illuminated Trophy Hall! \u{1F3C6}" : "WASD / Arrows or Click to stroll & admire your glowing Trophies! \u{1F3C6}";
    } else if (this.lastEnv === "market") {
      this.controlsHint.textContent = this.isTouchDevice ? "Tap the square to walk \u2022 Tap a market stall to buy or sell!" : "WASD / Arrows or Click to walk \u2022 Walk to a stall and press E to trade!";
    } else if (this.lastEnv === "castle") {
      this.controlsHint.textContent = this.isTouchDevice ? "Tap colored objects to spell Color + Object \u2022 Tap King & Queen to report!" : "WASD / Arrows to walk \u2022 Click colored objects or the King & Queen (E)!";
    } else if (this.isTouchDevice) {
      this.controlsHint.textContent = "Tap the floor to walk \u2022 Tap a sparkling object to cast a spell!";
    } else {
      this.controlsHint.textContent = "WASD / Arrows to walk \u2022 Click a sparkling object or press E to cast a spell!";
    }
  }
  bindKeyboardContainerGuard(container) {
    container.addEventListener("pointerdown", (e) => {
      if (performance.now() < this.keyboardUnlockAt) {
        e.preventDefault();
        e.stopPropagation();
        this.keyboardPointerDownAllowed = false;
        return;
      }
      this.keyboardPointerDownAllowed = true;
    });
  }
  buildVirtualKeyboard() {
    this.keyboardEl.innerHTML = "";
    this.keyButtons.clear();
    this.bindKeyboardContainerGuard(this.keyboardEl);
    QWERTY_ROWS.forEach((row, rowIdx) => {
      const rowEl = document.createElement("div");
      rowEl.className = `vk-row vk-row-${rowIdx}`;
      for (const key of row) {
        const btn = document.createElement("button");
        btn.type = "button";
        if (key === "BACKSPACE") {
          btn.className = "vk-key vk-backspace";
          btn.textContent = "\u232B";
          btn.setAttribute("aria-label", "Backspace");
          btn.addEventListener("click", (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleVirtualKey("BACKSPACE");
          });
        } else {
          btn.className = "vk-key";
          btn.textContent = key.toUpperCase();
          btn.dataset.key = key;
          btn.addEventListener("click", (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleVirtualKey(key);
          });
        }
        this.keyButtons.set(key, btn);
        rowEl.appendChild(btn);
      }
      this.keyboardEl.appendChild(rowEl);
    });
    const actionRow = document.createElement("div");
    actionRow.className = "vk-row vk-row-actions";
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "vk-key vk-utility";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleVirtualKey("CLEAR");
    });
    const spaceBtn = document.createElement("button");
    spaceBtn.type = "button";
    spaceBtn.className = "vk-key vk-space";
    spaceBtn.textContent = "Space";
    spaceBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleVirtualKey(" ");
    });
    this.keyButtons.set(" ", spaceBtn);
    const hintBtn = document.createElement("button");
    hintBtn.type = "button";
    hintBtn.id = "btn-spell-hint";
    hintBtn.className = "vk-key vk-hint";
    hintBtn.textContent = "\u{1F4A1} Hint";
    hintBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.triggerHint();
    });
    const castBtn = document.createElement("button");
    castBtn.type = "button";
    castBtn.id = "btn-cast-spell";
    castBtn.className = "vk-key vk-cast";
    castBtn.textContent = "\u2728 Cast!";
    castBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.cb.onSubmitSpell(this.spellValue);
    });
    this.keyButtons.set("ENTER", castBtn);
    actionRow.append(clearBtn, spaceBtn, hintBtn, castBtn);
    this.keyboardEl.appendChild(actionRow);
  }
  buildRoyalKeyboard() {
    this.royalKeyboardEl.innerHTML = "";
    this.royalKeyButtons.clear();
    this.bindKeyboardContainerGuard(this.royalKeyboardEl);
    QWERTY_ROWS.forEach((row, rowIdx) => {
      const rowEl = document.createElement("div");
      rowEl.className = `vk-row vk-row-${rowIdx}`;
      for (const key of row) {
        const btn = document.createElement("button");
        btn.type = "button";
        if (key === "BACKSPACE") {
          btn.className = "vk-key vk-backspace";
          btn.textContent = "\u232B";
          btn.setAttribute("aria-label", "Backspace");
          btn.addEventListener("click", (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleRoyalKey("BACKSPACE");
          });
        } else {
          btn.className = "vk-key";
          btn.textContent = key.toUpperCase();
          btn.dataset.key = key;
          btn.addEventListener("click", (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleRoyalKey(key);
          });
        }
        this.royalKeyButtons.set(key, btn);
        rowEl.appendChild(btn);
      }
      this.royalKeyboardEl.appendChild(rowEl);
    });
    const actionRow = document.createElement("div");
    actionRow.className = "vk-row vk-row-actions";
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "vk-key vk-utility";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleRoyalKey("CLEAR");
    });
    const spaceBtn = document.createElement("button");
    spaceBtn.type = "button";
    spaceBtn.className = "vk-key vk-space";
    spaceBtn.textContent = "Space";
    spaceBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleRoyalKey(" ");
    });
    this.royalKeyButtons.set(" ", spaceBtn);
    const hintBtn = document.createElement("button");
    hintBtn.type = "button";
    hintBtn.id = "btn-royal-hint";
    hintBtn.className = "vk-key vk-hint";
    hintBtn.textContent = "\u{1F4A1} Hint";
    hintBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.triggerRoyalHint();
    });
    const tellBtn = document.createElement("button");
    tellBtn.type = "button";
    tellBtn.id = "btn-royal-submit";
    tellBtn.className = "vk-key vk-cast";
    tellBtn.textContent = "\u{1F451} Tell!";
    tellBtn.addEventListener("click", (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.submitRoyalInput();
    });
    this.royalKeyButtons.set("ENTER", tellBtn);
    actionRow.append(clearBtn, spaceBtn, hintBtn, tellBtn);
    this.royalKeyboardEl.appendChild(actionRow);
  }
  handleVirtualKey(key) {
    if (this.activeModal !== "spell") return;
    if (typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(10);
      } catch {
      }
    }
    if (key === "BACKSPACE") {
      if (this.spellValue.length > 0) {
        this.spellValue = this.spellValue.slice(0, -1);
        this.cb.onKeyTap?.();
      }
    } else if (key === "CLEAR") {
      if (this.spellValue.length > 0) {
        this.spellValue = "";
        this.cb.onKeyTap?.();
      }
    } else if (key === " ") {
      if (this.spellValue.length > 0 && this.spellValue.length < MAX_SPELL_LEN && !this.spellValue.endsWith(" ")) {
        this.spellValue += " ";
        this.cb.onKeyTap?.();
      }
    } else if (/^[a-z]$/.test(key)) {
      if (this.spellValue.length < MAX_SPELL_LEN) {
        this.spellValue += key;
        this.cb.onKeyTap?.();
      }
    }
    this.renderSpellWord();
    if (this.spellFeedback.textContent) {
      this.spellFeedback.textContent = "";
    }
  }
  handleRoyalKey(key) {
    if (this.activeModal !== "royal") return;
    if (typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(10);
      } catch {
      }
    }
    if (key === "BACKSPACE") {
      if (this.royalValue.length > 0) {
        this.royalValue = this.royalValue.slice(0, -1);
        this.cb.onKeyTap?.();
      }
    } else if (key === "CLEAR") {
      if (this.royalValue.length > 0) {
        this.royalValue = "";
        this.cb.onKeyTap?.();
      }
    } else if (key === " ") {
      if (this.royalValue.length > 0 && this.royalValue.length < MAX_SPELL_LEN && !this.royalValue.endsWith(" ")) {
        this.royalValue += " ";
        this.cb.onKeyTap?.();
      }
    } else if (/^[a-z]$/.test(key)) {
      if (this.royalValue.length < MAX_SPELL_LEN) {
        this.royalValue += key;
        this.cb.onKeyTap?.();
      }
    }
    this.renderRoyalWord();
    if (this.royalFeedback.textContent) {
      this.royalFeedback.textContent = "";
    }
  }
  flashKey(key) {
    const btn = this.keyButtons.get(key);
    if (!btn) return;
    btn.classList.add("active-flash");
    window.setTimeout(() => btn.classList.remove("active-flash"), 110);
  }
  flashRoyalKey(key) {
    const btn = this.royalKeyButtons.get(key);
    if (!btn) return;
    btn.classList.add("active-flash");
    window.setTimeout(() => btn.classList.remove("active-flash"), 110);
  }
  triggerHint() {
    const hint = this.cb.onRequestHint();
    if (!hint) return;
    this.spellHintBox.textContent = hint;
    this.spellHintBox.classList.remove("hidden");
  }
  triggerRoyalHint() {
    const hint = this.cb.onRequestRoyalHint();
    if (!hint) return;
    this.royalHintBox.textContent = hint;
    this.royalHintBox.classList.remove("hidden");
  }
  renderSpellWord() {
    if (this.spellValue.length === 0) {
      this.spellWordText.textContent = this.isTouchDevice ? "Tap letters below..." : "Type or tap letters...";
      this.spellWordDisplay.classList.add("empty");
    } else {
      this.spellWordText.textContent = this.spellValue.toUpperCase();
      this.spellWordDisplay.classList.remove("empty");
    }
  }
  renderRoyalWord() {
    if (this.royalValue.length === 0) {
      this.royalWordText.textContent = this.isTouchDevice ? "Tap COLOR + OBJECT (e.g. RED CHAIR) or word..." : "Type COLOR + OBJECT (e.g. RED CHAIR) or word...";
      this.royalWordDisplay.classList.add("empty");
    } else {
      this.royalWordText.textContent = this.royalValue.toUpperCase();
      this.royalWordDisplay.classList.remove("empty");
    }
  }
  submitRoyalInput() {
    const res = this.cb.onSubmitRoyalWord(this.royalValue);
    this.royalSpeaker.textContent = res.reward > 0 ? `\u{1F451} Royal Reward! (+${res.reward} \u{1FA99})` : "\u{1F451} King & Queen";
    this.royalDialogueText.textContent = res.reply;
    if (res.ok) {
      this.royalValue = "";
      this.renderRoyalWord();
      this.royalHintBox.textContent = "";
      this.royalHintBox.classList.add("hidden");
      this.royalFeedback.textContent = res.reward > 0 ? `\u2728 Wonderful! +${res.reward} Royal Gold!` : "\u2728 Already reported! Try another cleared word!";
      this.royalFeedback.className = "spell-feedback ok";
      this.renderRoyalReports();
    } else {
      this.royalFeedback.textContent = "Try another cleared word or tap \u{1F4A1} Hint!";
      this.royalFeedback.className = "spell-feedback";
      this.royalWordDisplay.classList.remove("shake");
      void this.royalWordDisplay.offsetWidth;
      this.royalWordDisplay.classList.add("shake");
    }
  }
  clearSpellInput() {
    this.spellValue = "";
    this.renderSpellWord();
    this.spellHintBox.textContent = "";
    this.spellHintBox.classList.add("hidden");
  }
  bindEvents() {
    this.btnStart.addEventListener("click", () => this.cb.onStart());
    this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
    this.btnOpenMap.addEventListener("click", () => this.cb.onOpenMap());
    this.nearbyCta.addEventListener("click", () => this.cb.onNearbyCta());
    document.getElementById("btn-close-map").addEventListener("click", () => this.closeModals());
    Object.keys(this.mapNodes).forEach((loc) => {
      this.mapNodes[loc].addEventListener("click", () => this.handleMapNodeClick(loc));
    });
    document.getElementById("btn-close-royal").addEventListener("click", () => this.closeModals());
    this.btnRoyalSpeak.addEventListener("click", () => {
      this.btnRoyalSpeak.classList.add("speaking");
      window.setTimeout(() => this.btnRoyalSpeak.classList.remove("speaking"), 240);
      this.cb.onSpeakRoyalHint();
    });
    document.getElementById("btn-close-learn").addEventListener("click", () => this.closeModals());
    this.btnLearnSpeak.addEventListener("click", () => {
      this.btnLearnSpeak.classList.add("speaking");
      window.setTimeout(() => this.btnLearnSpeak.classList.remove("speaking"), 240);
      this.cb.onSpeakLearnWord();
    });
    this.btnLearnConfirm.addEventListener("click", () => this.cb.onConfirmLearnWord());
    const padBtns = this.fpMovePad.querySelectorAll("[data-fp-dir]");
    padBtns.forEach((btn) => {
      const dir = btn.dataset.fpDir;
      const setPressed = (active) => {
        btn.classList.toggle("pressed", active);
        this.cb.onFpPadDirChange(dir, active);
      };
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.setPointerCapture?.(e.pointerId);
        setPressed(true);
      });
      const release = (e) => {
        e.stopPropagation();
        setPressed(false);
      };
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("lostpointercapture", () => setPressed(false));
    });
    document.getElementById("btn-close-spell").addEventListener("click", () => this.closeModals());
    this.btnSpeakWord.addEventListener("click", () => {
      this.btnSpeakWord.classList.add("speaking");
      window.setTimeout(() => this.btnSpeakWord.classList.remove("speaking"), 240);
      this.cb.onSpeakWord();
    });
    window.addEventListener("keydown", (e) => {
      if (this.activeModal !== "spell" && this.activeModal !== "royal") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const isRoyal = this.activeModal === "royal";
      if (e.key === "Enter") {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey("ENTER");
          this.submitRoyalInput();
        } else {
          this.flashKey("ENTER");
          this.cb.onSubmitSpell(this.spellValue);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey("BACKSPACE");
          this.handleRoyalKey("BACKSPACE");
        } else {
          this.flashKey("BACKSPACE");
          this.handleVirtualKey("BACKSPACE");
        }
      } else if (e.key === " ") {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey(" ");
          this.handleRoyalKey(" ");
        } else {
          this.flashKey(" ");
          this.handleVirtualKey(" ");
        }
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const lower = e.key.toLowerCase();
        if (isRoyal) {
          this.flashRoyalKey(lower);
          this.handleRoyalKey(lower);
        } else {
          this.flashKey(lower);
          this.handleVirtualKey(lower);
        }
      }
    });
    document.getElementById("btn-open-bag").addEventListener("click", () => this.openBag());
    document.getElementById("btn-close-bag").addEventListener("click", () => this.closeModals());
    this.btnSellAll.addEventListener("click", () => this.cb.onSellAll());
    document.getElementById("btn-close-stall").addEventListener("click", () => this.closeModals());
    this.btnStallSellAll.addEventListener("click", () => this.cb.onSellAll());
    document.getElementById("btn-open-save").addEventListener("click", () => this.openSaveModal());
    document.getElementById("btn-close-save").addEventListener("click", () => this.closeModals());
    this.btnCopyCode.addEventListener("click", () => this.copySaveCode());
    this.btnLoadCode.addEventListener("click", () => this.handleImportCode());
    this.saveCodeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this.handleImportCode();
      }
    });
  }
  handleMapNodeClick(targetLoc) {
    if (this.mapTraveling) return;
    if (targetLoc === this.lastEnv) {
      this.closeModals();
      return;
    }
    this.mapTraveling = true;
    const dest = MAP_NODE_COORDS[targetLoc];
    this.mapWitchToken.classList.add("traveling");
    this.mapWitchToken.style.left = dest.left;
    this.mapWitchToken.style.top = dest.top;
    if (this.mapTravelTimer !== null) window.clearTimeout(this.mapTravelTimer);
    this.mapTravelTimer = window.setTimeout(() => {
      this.mapTravelTimer = null;
      this.mapTraveling = false;
      this.mapWitchToken.classList.remove("traveling");
      this.cb.onTravelToLocation(targetLoc);
    }, 560);
  }
  openMapModal() {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.mapTraveling = false;
    this.mapWitchToken.classList.remove("traveling");
    const prog = this.cb.getMapProgress();
    this.mapMetaHome.textContent = `Lv.1 \u2022 ${prog.homeDone}/${prog.homeTotal}`;
    this.mapMetaSchool.textContent = `Lv.2 \u2022 ${prog.schoolDone}/${prog.schoolTotal}`;
    this.mapMetaTrophy.textContent = `Trophies \u2022 ${prog.trophyOwned}/${prog.trophyTotal}`;
    this.mapMetaCastle.textContent = `Lv.3 \u2022 ${prog.castleDone}/${prog.castleTotal}`;
    this.mapMetaChristmas.textContent = `Family \u2022 ${prog.christmasDone}/${prog.christmasTotal}`;
    this.mapMetaWinter.textContent = prog.winterLearned < prog.winterTotal ? `Learn \u2022 ${prog.winterLearned}/${prog.winterTotal}` : `Spell \u2022 ${prog.winterDone}/${prog.winterTotal}`;
    Object.keys(this.mapNodes).forEach((loc) => {
      this.mapNodes[loc].classList.toggle("current", loc === this.lastEnv);
    });
    const curCoords = MAP_NODE_COORDS[this.lastEnv] ?? MAP_NODE_COORDS.home;
    this.mapWitchToken.style.transition = "none";
    this.mapWitchToken.style.left = curCoords.left;
    this.mapWitchToken.style.top = curCoords.top;
    void this.mapWitchToken.offsetWidth;
    this.mapWitchToken.style.transition = "";
    this.activeModal = "map";
    this.mapModal.classList.remove("hidden");
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange("map");
  }
  openRoyalModal() {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.lockVirtualKeyboard(320);
    const kingUrl = this.cb.getFurniturePreview("Castle_king");
    const queenUrl = this.cb.getFurniturePreview("Castle_queen");
    if (kingUrl) this.royalKingImg.src = kingUrl;
    if (queenUrl) this.royalQueenImg.src = queenUrl;
    const cleared = this.cb.getRoyalClearedWords();
    const hasCastleCleared = cleared.some((w) => w.hasColorWord && !w.reported);
    this.royalSpeaker.textContent = "\u{1F451} King & Queen";
    this.royalDialogueText.textContent = cleared.length > 0 ? hasCastleCleared ? 'Welcome, brave little witch! For Castle items, type COLOR + OBJECT (2 words, like "red chair" or "gold bath"). For Home & School, type the object word (like "sofa")!' : 'Welcome, brave little witch! Type a cleared word to earn Royal Gold! (Remember: Castle items need COLOR + OBJECT, like "red chair"!)' : 'Welcome, brave little witch! Catch monsters around the Castle, School, or Home, then come back and type their words (for Castle items, type COLOR + OBJECT like "red chair")!';
    this.royalValue = "";
    this.renderRoyalWord();
    this.royalHintBox.textContent = "";
    this.royalHintBox.classList.add("hidden");
    this.royalFeedback.textContent = "";
    this.royalFeedback.className = "spell-feedback";
    this.activeModal = "royal";
    this.royalModal.classList.remove("hidden");
    this.cb.onModalStateChange("royal");
    this.renderRoyalReports();
  }
  renderRoyalReports() {
    const words = this.cb.getRoyalClearedWords();
    const reportedCount = words.filter((w) => w.reported).length;
    this.royalProgressLabel.textContent = `\u{1F4DC} Cleared Words Reported: ${reportedCount} / ${words.length}`;
    this.royalWordChips.innerHTML = "";
    if (words.length === 0) {
      const chip = document.createElement("span");
      chip.className = "royal-word-chip";
      chip.textContent = "Catch a monster first! \u2728";
      this.royalWordChips.appendChild(chip);
      return;
    }
    for (const w of words) {
      const chip = document.createElement("span");
      chip.className = w.reported ? "royal-word-chip reported" : "royal-word-chip";
      if (w.reported) {
        const check = document.createElement("span");
        check.textContent = "\u2713";
        chip.appendChild(check);
      }
      if (w.hasColorWord && w.colorBadgeHex) {
        const dot = document.createElement("span");
        dot.className = "color-swatch-dot";
        dot.style.background = w.colorBadgeHex;
        chip.appendChild(dot);
      }
      const thumbUrl = this.cb.getFurniturePreview(w.modelName, w.colorTint, w.colorMetallic);
      if (thumbUrl) {
        const img = document.createElement("img");
        img.className = "royal-chip-thumb";
        img.src = thumbUrl;
        img.alt = w.reported ? w.displayWord : w.hasColorWord ? "Colored castle item" : "Cleared item";
        chip.appendChild(img);
      } else {
        const iconSpan = document.createElement("span");
        iconSpan.textContent = w.icon;
        chip.appendChild(iconSpan);
      }
      const label = document.createElement("span");
      label.textContent = w.reported ? w.displayWord.toUpperCase() : w.hasColorWord ? "Color + Object" : "???";
      chip.appendChild(label);
      this.royalWordChips.appendChild(chip);
    }
  }
  async copySaveCode() {
    const code = this.saveCodeDisplay.textContent?.trim() ?? "";
    if (!code) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const tmp = document.createElement("textarea");
        tmp.value = code;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
        copied = true;
      } catch {
        copied = false;
      }
    }
    this.btnCopyCode.textContent = copied ? "\u2713 Copied!" : "Select & Copy";
    window.setTimeout(() => {
      this.btnCopyCode.textContent = "\u{1F4CB} Copy Code";
    }, 1800);
  }
  handleImportCode() {
    const raw = this.saveCodeInput.value.trim();
    if (!raw) {
      this.saveCodeStatus.textContent = "Please paste or enter a transfer code first.";
      this.saveCodeStatus.className = "save-status";
      return;
    }
    const res = this.cb.onImportSaveCode(raw);
    this.saveCodeStatus.textContent = res.message;
    this.saveCodeStatus.className = res.ok ? "save-status ok" : "save-status";
    if (res.ok) {
      this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
      this.saveCodeInput.value = "";
    }
  }
  setReady() {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute("data-gate", "ready");
    this.btnStart.textContent = "\u2728 Start Adventure!";
  }
  syncFirstPersonOverlay() {
    const showFp = this.lastEnv === "winter" && this.activeModal === null && this.titleOverlay.classList.contains("hidden");
    this.fpReticle.classList.toggle("hidden", !showFp);
    this.fpMovePad.classList.toggle("hidden", !showFp);
  }
  showGameplay() {
    this.titleOverlay.classList.add("hidden");
    this.uiLayer.classList.remove("hidden");
    this.syncFirstPersonOverlay();
  }
  getActiveModal() {
    return this.activeModal;
  }
  updateHUD(params) {
    this.lastCoins = params.coins;
    this.lastEnv = params.env;
    this.lastWinterPhase = params.winterPhase ?? "learn";
    this.lastBag = params.bag;
    this.lastOwned = params.ownedShopItems;
    this.hudCoins.textContent = String(params.coins);
    this.hudBagCount.textContent = String(params.bag.length);
    if (params.env === "winter") {
      if (this.lastWinterPhase === "learn") {
        this.hudLevel.textContent = "\u2744\uFE0F Winter \u2022 Learn";
        this.hudProgress.textContent = `(${params.winterLearnedCount ?? 0}/${params.levelTotal})`;
      } else {
        this.hudLevel.textContent = "\u2744\uFE0F Winter \u2022 Spell";
        this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
      }
    } else if (params.env === "christmas") {
      this.hudLevel.textContent = "\u{1F384} Christmas Party";
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else if (params.env === "trophy") {
      const trophyItems = SHOP_ITEMS.filter((i) => i.category === "trophy");
      const trophyOwned = trophyItems.filter((i) => params.ownedShopItems.includes(i.id)).length;
      this.hudLevel.textContent = "\u{1F3C6} Trophy Hall";
      this.hudProgress.textContent = `(${trophyOwned}/${trophyItems.length})`;
    } else if (params.env === "market") {
      this.hudLevel.textContent = "3D Market";
      this.hudProgress.textContent = "";
    } else if (params.env === "castle") {
      this.hudLevel.textContent = "Lv.3 Castle";
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else if (params.env === "school") {
      this.hudLevel.textContent = "Lv.2 School";
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else {
      this.hudLevel.textContent = params.level >= 4 ? "Home & Garden" : "Lv.1 Home";
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    }
    this.btnMute.textContent = params.muted ? "\u{1F507}" : "\u{1F50A}";
    this.updateDeviceCopy();
    this.syncFirstPersonOverlay();
    if (this.activeModal === "bag") this.renderBag();
    if (this.activeModal === "stall") this.renderStall();
    if (this.activeModal === "royal") this.renderRoyalReports();
    if (this.activeModal === "save") {
      this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
    }
  }
  setNearbyWinterDoorPrompt(dir) {
    if (!dir || this.activeModal) {
      this.nearbyCta.classList.add("hidden");
      return;
    }
    this.nearbyCta.textContent = dir === "to_winter" ? this.isTouchDevice ? "\u2744\uFE0F Step Outside to Winter Yard!" : "\u2744\uFE0F Step Outside to Winter Yard! (E)" : this.isTouchDevice ? "\u{1F384} Enter Christmas Party Cabin" : "\u{1F384} Enter Christmas Party Cabin (E)";
    this.nearbyCta.classList.remove("hidden");
  }
  setNearbyPrompt(spot) {
    if (!spot || this.activeModal) {
      this.nearbyCta.classList.add("hidden");
      return;
    }
    if (spot.env === "winter") {
      if (this.lastWinterPhase === "learn") {
        this.nearbyCta.textContent = this.isTouchDevice ? `\u{1F4D6} Learn Word! ${spot.icon}` : `\u{1F4D6} Learn Word! ${spot.icon} (E)`;
      } else {
        this.nearbyCta.textContent = this.isTouchDevice ? `\u2744\uFE0F Spell & Collect! ${spot.icon}` : `\u2744\uFE0F Spell & Collect! ${spot.icon} (E)`;
      }
    } else if (spot.env === "christmas") {
      this.nearbyCta.textContent = this.isTouchDevice ? `\u{1F381} Give Present! ${spot.icon}` : `\u{1F381} Give Present! ${spot.icon} (E)`;
    } else {
      this.nearbyCta.textContent = this.isTouchDevice ? `\u2728 Cast Spell! ${spot.icon}` : `\u2728 Cast Spell! ${spot.icon} (E)`;
    }
    this.nearbyCta.classList.remove("hidden");
  }
  setNearbyRoyaltyPrompt(visible) {
    if (!visible || this.activeModal) {
      this.nearbyCta.classList.add("hidden");
      return;
    }
    this.nearbyCta.textContent = this.isTouchDevice ? "\u{1F451} Talk to King & Queen" : "\u{1F451} Talk to King & Queen (E)";
    this.nearbyCta.classList.remove("hidden");
  }
  setNearbyStallPrompt(stall) {
    if (!stall || this.activeModal) {
      this.nearbyCta.classList.add("hidden");
      return;
    }
    const actionLabel = stall.id === "monsters" ? "Sell Monsters" : stall.title;
    this.nearbyCta.textContent = this.isTouchDevice ? `${stall.icon} Visit ${actionLabel}` : `${stall.icon} ${actionLabel} (E)`;
    this.nearbyCta.classList.remove("hidden");
  }
  openLearnModal(spot, learnedCount, totalCount, alreadyLearned) {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.learnModalTitle.textContent = `\u2744\uFE0F Winter Spellbook \u2014 Learn!`;
    this.learnProgressPill.textContent = `\u2744\uFE0F Words Learned: ${learnedCount} / ${totalCount}`;
    const objThumb = this.cb.getFurniturePreview(spot.modelName);
    if (objThumb) {
      this.learnObjectPreview.src = objThumb;
      this.learnObjectPreview.alt = `3D model of ${spot.displayWord}`;
    }
    this.learnEnglishWord.textContent = spot.displayWord.toUpperCase();
    if (spot.germanHint) {
      this.learnGermanHint.textContent = `\u{1F1E9}\u{1F1EA} ${spot.germanHint}`;
      this.learnGermanHint.classList.remove("hidden");
    } else {
      this.learnGermanHint.classList.add("hidden");
    }
    this.learnClueText.textContent = spot.clue;
    this.btnLearnConfirm.textContent = alreadyLearned ? "\u2713 Already Learned \u2014 Continue!" : "\u2713 Got It! (+5 \u{1FA99})";
    this.learnModal.classList.remove("hidden");
    this.activeModal = "learn";
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange("learn");
  }
  openSpellModal(spot, speciesId, alreadyDelivered = false) {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.lockVirtualKeyboard(320);
    const isChristmas = spot.env === "christmas";
    const isWinter = spot.env === "winter";
    this.spellModalTitle.textContent = isWinter ? "\u2744\uFE0F Spell the Winter Word!" : isChristmas ? "\u{1F381} Give a Christmas Present!" : "\u{1FA84} Cast a Spell!";
    const castBtn = this.keyButtons.get("ENTER");
    if (castBtn) {
      castBtn.textContent = isWinter ? "\u2744\uFE0F Collect!" : isChristmas ? "\u{1F381} Give Gift!" : "\u2728 Cast!";
    }
    const objThumb = this.cb.getFurniturePreview(
      spot.modelName,
      spot.colorTint,
      spot.colorMetallic
    );
    if (objThumb) {
      this.spellObjectPreview.src = objThumb;
      this.spellObjectPreview.alt = `3D model of ${spot.id}`;
      this.spellObjectPreview.classList.remove("hidden");
      this.spellPreviewWrap.classList.remove("hidden");
    } else {
      this.spellPreviewWrap.classList.add("hidden");
    }
    this.spellMonsterBadge.innerHTML = "";
    if (isWinter) {
      const labelSpan = document.createElement("span");
      labelSpan.textContent = alreadyDelivered ? "\u2744\uFE0F Already Collected! Practice again!" : spot.germanHint ? `\u2744\uFE0F Phase 2: Type the English word for "${spot.germanHint}"!` : "\u2744\uFE0F Phase 2: Type the English word to collect!";
      this.spellMonsterBadge.appendChild(labelSpan);
    } else if (isChristmas) {
      const labelSpan = document.createElement("span");
      labelSpan.textContent = alreadyDelivered ? "\u{1F384} Present Delivered! Practice again!" : "\u{1F381} Waiting for a Christmas present!";
      this.spellMonsterBadge.appendChild(labelSpan);
    } else if (speciesId) {
      const sp = MONSTER_SPECIES[speciesId];
      const monsterThumb = this.cb.getMonsterPreview(speciesId);
      if (monsterThumb) {
        const img = document.createElement("img");
        img.className = "spell-monster-mini";
        img.src = monsterThumb;
        img.alt = sp.name;
        this.spellMonsterBadge.appendChild(img);
      }
      const labelSpan = document.createElement("span");
      labelSpan.textContent = `${sp.name} is hiding here!`;
      this.spellMonsterBadge.appendChild(labelSpan);
    }
    this.spellCluePrompt.textContent = spot.clue;
    this.spellHintBox.textContent = "";
    this.spellHintBox.classList.add("hidden");
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      this.updateSpellWordSteps(spot.wordSteps, {}, spot.colorBadgeHex);
    } else {
      this.updateSpellDualProgress(spot.requiredWords ?? [], []);
    }
    this.spellValue = "";
    this.renderSpellWord();
    this.spellFeedback.textContent = "";
    this.spellFeedback.className = "spell-feedback";
    this.spellModal.classList.remove("hidden");
    this.activeModal = "spell";
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange("spell");
  }
  updateSpellWordSteps(steps, solvedMap, colorBadgeHex) {
    this.spellDualSlots.innerHTML = "";
    if (steps.length < 2) {
      this.spellDualSlots.classList.add("hidden");
      return;
    }
    this.spellDualSlots.classList.remove("hidden");
    const firstUnsolvedIdx = steps.findIndex((_, i) => !solvedMap[i]);
    steps.forEach((step, i) => {
      const slot = document.createElement("div");
      const solvedWord = solvedMap[i];
      if (solvedWord) {
        slot.className = "spell-slot solved";
        slot.textContent = `\u2713 ${step.label}: ${solvedWord.toUpperCase()}`;
      } else {
        slot.className = i === firstUnsolvedIdx ? "spell-slot active-step" : "spell-slot";
        if (i === 0 && colorBadgeHex) {
          const dot = document.createElement("span");
          dot.className = "color-swatch-dot";
          dot.style.background = colorBadgeHex;
          slot.appendChild(dot);
          const txt = document.createElement("span");
          txt.textContent = `1. ${step.label}`;
          slot.appendChild(txt);
        } else {
          slot.textContent = `${step.icon ?? "\u2B1C"} ${i + 1}. ${step.label}`;
        }
      }
      this.spellDualSlots.appendChild(slot);
    });
  }
  updateSpellDualProgress(requiredWords, solvedWords) {
    this.spellDualSlots.innerHTML = "";
    if (requiredWords.length < 2) {
      this.spellDualSlots.classList.add("hidden");
      return;
    }
    this.spellDualSlots.classList.remove("hidden");
    const total = requiredWords.length;
    for (let i = 0; i < total; i++) {
      const slot = document.createElement("div");
      if (i < solvedWords.length) {
        slot.className = "spell-slot solved";
        slot.textContent = `\u2713 ${solvedWords[i].toUpperCase()}`;
      } else if (i === solvedWords.length) {
        slot.className = "spell-slot active-step";
        slot.textContent = `\u2B1C Word ${i + 1} of ${total}`;
      } else {
        slot.className = "spell-slot";
        slot.textContent = `\u2B1C Word ${i + 1} of ${total}`;
      }
      this.spellDualSlots.appendChild(slot);
    }
  }
  showSpellFeedback(message, ok) {
    this.spellFeedback.textContent = message;
    this.spellFeedback.className = ok ? "spell-feedback ok" : "spell-feedback";
    if (!ok) {
      this.spellWordDisplay.classList.remove("shake");
      void this.spellWordDisplay.offsetWidth;
      this.spellWordDisplay.classList.add("shake");
    }
  }
  openBag() {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.activeModal = "bag";
    this.bagModal.classList.remove("hidden");
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange("bag");
    this.renderBag();
  }
  renderBag() {
    this.bagTotalCount.textContent = String(this.lastBag.length);
    const totalVal = this.lastBag.reduce(
      (sum, m) => sum + (MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20),
      0
    );
    this.bagTotalValue.textContent = String(totalVal);
    this.btnSellAll.disabled = this.lastBag.length === 0;
    this.btnSellAll.textContent = totalVal > 0 ? `Sell All (+${totalVal} \u{1FA99})` : "Sell All";
    this.bagList.innerHTML = "";
    if (this.lastBag.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = "Your monster bag is empty! Find sparkling monsters around Home, School, or the Grand Castle and catch them with a spell. \u2728";
      this.bagList.appendChild(empty);
      return;
    }
    for (const m of this.lastBag) {
      const sp = MONSTER_SPECIES[m.speciesId];
      const thumbUrl = this.cb.getMonsterPreview(m.speciesId);
      const card = document.createElement("div");
      card.className = "item-card";
      const head = document.createElement("div");
      head.className = "item-card-head";
      if (thumbUrl) {
        const thumbWrap = document.createElement("div");
        thumbWrap.className = "monster-thumb-wrap";
        const img = document.createElement("img");
        img.className = "monster-thumb-img";
        img.src = thumbUrl;
        img.alt = sp.name;
        thumbWrap.appendChild(img);
        head.appendChild(thumbWrap);
      } else {
        const iconFallback = document.createElement("div");
        iconFallback.className = "item-icon";
        iconFallback.textContent = sp.emoji;
        head.appendChild(iconFallback);
      }
      const nameEl = document.createElement("div");
      nameEl.className = "item-name";
      nameEl.textContent = sp.name;
      head.appendChild(nameEl);
      const desc = document.createElement("div");
      desc.className = "item-desc";
      desc.innerHTML = `Caught at: <strong>${m.caughtFromWord}</strong><br/>${sp.description}`;
      const btn = document.createElement("button");
      btn.className = "item-btn";
      btn.textContent = `Sell (+${sp.rewardCoins} \u{1FA99})`;
      btn.addEventListener("click", () => this.cb.onSellMonster(m.uid));
      card.append(head, desc, btn);
      this.bagList.appendChild(card);
    }
  }
  openStallModal(stallId) {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.activeStallId = stallId;
    this.activeModal = "stall";
    this.stallModal.classList.remove("hidden");
    this.cb.onModalStateChange("stall");
    this.renderStall();
  }
  getShopItemPreviewModel(item) {
    if (item.trophyModelName) return item.trophyModelName;
    if (item.gardenModelName) return item.gardenModelName;
    if (item.schoolModelName) return item.schoolModelName;
    if (item.castleModelName) return item.castleModelName;
    if (item.targetSpotId) {
      const spot = VOCAB_SPOTS.find((s) => s.id === item.targetSpotId);
      return spot?.modelName ?? null;
    }
    return null;
  }
  renderStall() {
    const def = MARKET_STALLS.find((s) => s.id === this.activeStallId) ?? MARKET_STALLS[0];
    this.stallTitle.textContent = `${def.icon} ${def.title}`;
    this.stallCoins.textContent = String(this.lastCoins);
    this.stallSubtitle.textContent = def.subtitle;
    this.stallList.innerHTML = "";
    if (def.id === "monsters") {
      this.stallMonsterSummary.classList.remove("hidden");
      this.stallMonsterCount.textContent = String(this.lastBag.length);
      const totalVal = this.lastBag.reduce(
        (sum, m) => sum + (MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20),
        0
      );
      this.stallMonsterValue.textContent = String(totalVal);
      this.btnStallSellAll.disabled = this.lastBag.length === 0;
      this.btnStallSellAll.textContent = totalVal > 0 ? `Sell All (+${totalVal} \u{1FA99})` : "Sell All";
      if (this.lastBag.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.gridColumn = "1 / -1";
        empty.textContent = "No monsters to sell right now! Open the World Map to visit Home, Night School, or the Grand Castle! \u2728";
        this.stallList.appendChild(empty);
        return;
      }
      for (const m of this.lastBag) {
        const sp = MONSTER_SPECIES[m.speciesId];
        const thumbUrl = this.cb.getMonsterPreview(m.speciesId);
        const card = document.createElement("div");
        card.className = "item-card";
        const head = document.createElement("div");
        head.className = "item-card-head";
        if (thumbUrl) {
          const thumbWrap = document.createElement("div");
          thumbWrap.className = "monster-thumb-wrap";
          const img = document.createElement("img");
          img.className = "monster-thumb-img";
          img.src = thumbUrl;
          img.alt = sp.name;
          thumbWrap.appendChild(img);
          head.appendChild(thumbWrap);
        } else {
          const iconFallback = document.createElement("div");
          iconFallback.className = "item-icon";
          iconFallback.textContent = sp.emoji;
          head.appendChild(iconFallback);
        }
        const nameEl = document.createElement("div");
        nameEl.className = "item-name";
        nameEl.textContent = sp.name;
        head.appendChild(nameEl);
        const desc = document.createElement("div");
        desc.className = "item-desc";
        desc.innerHTML = `Caught at: <strong>${m.caughtFromWord}</strong>`;
        const btn = document.createElement("button");
        btn.className = "item-btn";
        btn.textContent = `Sell (+${sp.rewardCoins} \u{1FA99})`;
        btn.addEventListener("click", () => this.cb.onSellMonster(m.uid));
        card.append(head, desc, btn);
        this.stallList.appendChild(card);
      }
      return;
    }
    this.stallMonsterSummary.classList.add("hidden");
    const ownedSet = new Set(this.lastOwned);
    const items = SHOP_ITEMS.filter((it) => it.category === def.id);
    for (const item of items) {
      const isOwned = ownedSet.has(item.id);
      const canAfford = this.lastCoins >= item.price;
      const card = document.createElement("div");
      card.className = isOwned ? "item-card owned" : "item-card";
      const head = document.createElement("div");
      head.className = "item-card-head";
      const modelName = this.getShopItemPreviewModel(item);
      const previewUrl = modelName ? this.cb.getFurniturePreview(modelName) : null;
      if (previewUrl) {
        const wrap = document.createElement("div");
        wrap.className = "stall-thumb-wrap";
        const img = document.createElement("img");
        img.className = "stall-thumb-img";
        img.src = previewUrl;
        img.alt = item.name;
        wrap.appendChild(img);
        head.appendChild(wrap);
      } else {
        const iconEl = document.createElement("div");
        iconEl.className = "item-icon";
        iconEl.textContent = item.icon;
        head.appendChild(iconEl);
      }
      const nameEl = document.createElement("div");
      nameEl.className = "item-name";
      nameEl.textContent = item.name;
      head.appendChild(nameEl);
      const descEl = document.createElement("div");
      descEl.className = "item-desc";
      descEl.textContent = item.description;
      const btn = document.createElement("button");
      if (isOwned) {
        btn.className = "item-btn owned-badge";
        btn.textContent = "\u2713 Owned!";
        btn.disabled = true;
      } else {
        btn.className = "item-btn";
        btn.textContent = canAfford ? `Buy (${item.price} \u{1FA99})` : `Needs ${item.price} \u{1FA99}`;
        btn.disabled = !canAfford;
        btn.addEventListener("click", () => this.cb.onBuyShopItem(item.id));
      }
      card.append(head, descEl, btn);
      this.stallList.appendChild(card);
    }
  }
  openSaveModal() {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add("hidden");
    this.activeModal = "save";
    this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
    this.saveCodeInput.value = "";
    this.saveCodeStatus.textContent = "";
    this.saveCodeStatus.className = "save-status";
    this.btnCopyCode.textContent = "\u{1F4CB} Copy Code";
    this.saveModal.classList.remove("hidden");
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange("save");
  }
  closeModals(silent = false) {
    if (this.mapTravelTimer !== null) {
      window.clearTimeout(this.mapTravelTimer);
      this.mapTravelTimer = null;
      this.mapTraveling = false;
      this.mapWitchToken.classList.remove("traveling");
    }
    this.learnModal.classList.add("hidden");
    this.spellModal.classList.add("hidden");
    this.mapModal.classList.add("hidden");
    this.royalModal.classList.add("hidden");
    this.bagModal.classList.add("hidden");
    this.stallModal.classList.add("hidden");
    this.saveModal.classList.add("hidden");
    const wasSpell = this.activeModal === "spell";
    const wasLearn = this.activeModal === "learn";
    this.activeModal = null;
    if (this.titleOverlay.classList.contains("hidden")) {
      this.uiLayer.classList.remove("hidden");
    }
    this.syncFirstPersonOverlay();
    if (!silent) {
      if (wasSpell) this.cb.onCloseSpell();
      if (wasLearn) this.cb.onCloseLearn();
      this.cb.onModalStateChange(null);
    }
  }
  hideToast() {
    this.toastEl.classList.remove("show");
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }
  showToast(msg, durationMs = 2600) {
    if (this.activeModal !== null) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.add("show");
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove("show");
      this.toastTimer = null;
    }, durationMs);
  }
};

// src/main.ts
var WitchVocabGame = class {
  world;
  ui;
  audio;
  screen = "title";
  paused = false;
  save = structuredClone(DEFAULT_SAVE);
  activeMonsters = [];
  inMarket = false;
  spellTargetSpot = null;
  learnTargetSpot = null;
  spellSolvedWords = [];
  spellSolvedStepMap = {};
  spellHintLevel = 0;
  royalHintLevel = 0;
  royalHintSpotId = null;
  // Input state
  keys = /* @__PURE__ */ new Set();
  fpPadDirs = /* @__PURE__ */ new Set();
  fpDragActive = false;
  fpDragPointerId = -1;
  fpDragLastX = 0;
  fpDragLastY = 0;
  fpDragTotalDist = 0;
  walkTarget = null;
  pendingInteractSpotId = null;
  pendingInteractStallId = null;
  pendingInteractRoyalty = false;
  pendingInteractWinterDoor = null;
  nearbySpot = null;
  nearbyStall = null;
  nearbyRoyalty = false;
  nearbyWinterDoor = null;
  timer = new THREE4.Timer();
  rafId = 0;
  footstepTimer = 0;
  monsterRevealCooldowns = /* @__PURE__ */ new Map();
  constructor(canvas2) {
    this.world = new GameWorld(canvas2);
    this.audio = new AudioManager(false);
    this.world.setMonsterRevealCallback(
      (spotId, speciesId) => this.handleMonsterReveal(spotId, speciesId, 0.85)
    );
    this.ui = new GameUI({
      onStart: () => this.startGame(),
      onToggleMute: () => this.toggleMute(),
      onOpenMap: () => this.openMap(),
      onTravelToLocation: (loc) => this.travelTo(loc),
      onNearbyCta: () => {
        if (this.inMarket && this.nearbyStall) {
          this.openStall(this.nearbyStall.id);
        } else if (this.nearbyRoyalty) {
          this.openRoyalDialogue();
        } else if (this.nearbyWinterDoor) {
          this.travelTo(this.nearbyWinterDoor === "to_winter" ? "winter" : "christmas");
        } else if (this.nearbySpot) {
          this.interactWithSpot(this.nearbySpot.id);
        }
      },
      onSubmitSpell: (word) => this.submitSpell(word),
      onCloseSpell: () => {
        this.spellTargetSpot = null;
        this.spellSolvedWords = [];
        this.spellSolvedStepMap = {};
        this.audio.stopSpeech();
      },
      onConfirmLearnWord: () => this.confirmLearnCurrentWord(),
      onSpeakLearnWord: () => {
        if (this.learnTargetSpot) {
          this.audio.speakWord(this.learnTargetSpot.displayWord, true);
        }
      },
      onCloseLearn: () => {
        this.learnTargetSpot = null;
        this.audio.stopSpeech();
      },
      onFpPadDirChange: (dir, active) => {
        if (active) this.fpPadDirs.add(dir);
        else this.fpPadDirs.delete(dir);
      },
      onRequestHint: () => this.buildNextHint(),
      onSpeakWord: () => this.speakCurrentWord(true),
      onKeyTap: () => this.audio.playSfx("key_tap", 0.55),
      onSellMonster: (uid) => this.sellMonster(uid),
      onSellAll: () => this.sellAllMonsters(),
      onBuyShopItem: (id) => this.buyShopItem(id),
      onSubmitRoyalWord: (word) => this.submitRoyalWord(word),
      onRequestRoyalHint: () => this.buildRoyalHint(),
      onSpeakRoyalHint: () => this.speakRoyalHintWord(true),
      getRoyalClearedWords: () => this.getRoyalClearedWords(),
      getMapProgress: () => this.getMapProgress(),
      onExportSaveCode: () => this.exportSaveCode(),
      onImportSaveCode: (code) => this.importSaveCodeWithFeedback(code),
      getMonsterPreview: (speciesId) => this.world.getMonsterPreview(speciesId),
      getFurniturePreview: (modelName, colorTint, colorMetallic) => this.world.getFurniturePreview(modelName, colorTint, colorMetallic),
      onModalStateChange: () => {
        this.keys.clear();
        this.fpPadDirs.clear();
        this.fpDragActive = false;
        this.walkTarget = null;
        this.syncWindowHandle();
      }
    });
    this.bindInputs(canvas2);
    this.registerWindowHandle();
    void this.boot();
  }
  getWinterPhase() {
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    const learned = new Set(this.save.winterLearnedWords ?? []);
    return winterSpots.every((s) => learned.has(s.id)) ? "spell" : "learn";
  }
  getEnvForLevel(level) {
    if (level === 6) return "winter";
    if (level === 5) return "christmas";
    if (level === 2) return "school";
    if (level === 3) return "castle";
    return "home";
  }
  applyLevelEnvironment(level) {
    this.inMarket = false;
    const env = this.getEnvForLevel(level);
    this.world.setEnvironment(env);
    this.audio.setMusicTheme(env);
    this.world.syncChristmasDelivered(this.save.masteredWords);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords ?? [],
      this.save.masteredWords,
      this.getWinterPhase()
    );
  }
  async boot() {
    const [loadedSave] = await Promise.all([loadSave(), this.world.loadAssets()]);
    this.save = loadedSave;
    this.audio.setMuted(this.save.muted);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.ensureActiveMonsters();
    this.refreshHUD();
    this.ui.setReady();
    registerAutoSave(() => this.save);
    this.timer.connect(document);
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      this.timer.update(now);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.world.render();
    };
    this.rafId = requestAnimationFrame(loop);
  }
  bindInputs(canvas2) {
    window.addEventListener("resize", () => this.world.resize());
    const ensureAudioUnlocked = () => {
      if (!this.audio.isUnlocked()) {
        this.audio.unlock();
      }
    };
    window.addEventListener("pointerdown", ensureAudioUnlocked, { passive: true });
    window.addEventListener("touchstart", ensureAudioUnlocked, { passive: true });
    window.addEventListener("keydown", ensureAudioUnlocked);
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "playing") return;
      const modal = this.ui.getActiveModal();
      if (modal !== null) {
        if (e.key === "Escape") {
          this.ui.closeModals();
        } else if (modal === "learn" && (e.key === "Enter" || e.code === "Space")) {
          e.preventDefault();
          this.confirmLearnCurrentWord();
        }
        return;
      }
      const code = e.code;
      if (code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD" || code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight") {
        this.keys.add(code);
        this.walkTarget = null;
        this.pendingInteractSpotId = null;
        this.pendingInteractStallId = null;
        this.pendingInteractRoyalty = false;
        this.pendingInteractWinterDoor = null;
      } else if (code === "KeyE" || code === "Space") {
        if (this.inMarket && this.nearbyStall) {
          e.preventDefault();
          this.openStall(this.nearbyStall.id);
        } else if (this.nearbyRoyalty) {
          e.preventDefault();
          this.openRoyalDialogue();
        } else if (this.nearbyWinterDoor) {
          e.preventDefault();
          this.travelTo(this.nearbyWinterDoor === "to_winter" ? "winter" : "christmas");
        } else if (this.nearbySpot) {
          e.preventDefault();
          this.interactWithSpot(this.nearbySpot.id);
        }
      } else if (code === "KeyM") {
        e.preventDefault();
        this.openMap();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    canvas2.addEventListener("pointerdown", (e) => {
      this.audio.unlock();
      if (this.screen !== "playing" || this.ui.getActiveModal() !== null) return;
      if (this.world.isFirstPerson()) {
        this.fpDragActive = true;
        this.fpDragPointerId = e.pointerId;
        this.fpDragLastX = e.clientX;
        this.fpDragLastY = e.clientY;
        this.fpDragTotalDist = 0;
        canvas2.setPointerCapture?.(e.pointerId);
        return;
      }
      const pick = this.world.pickAtClientCoords(e.clientX, e.clientY);
      if (pick.stallId) {
        const interactPos = this.world.getStallInteractPosition(pick.stallId);
        if (interactPos) {
          const dist = Math.hypot(
            this.world.witchRoot.position.x - interactPos.x,
            this.world.witchRoot.position.z - interactPos.z
          );
          if (dist < 2.65) {
            e.preventDefault();
            this.openStall(pick.stallId);
          } else {
            this.walkTarget = interactPos;
            this.pendingInteractStallId = pick.stallId;
            this.pendingInteractSpotId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
          }
        }
      } else if (pick.royalty) {
        const interactPos = this.world.getRoyaltyInteractPosition();
        const dist = Math.hypot(
          this.world.witchRoot.position.x - interactPos.x,
          this.world.witchRoot.position.z - interactPos.z
        );
        if (dist < 2.65) {
          e.preventDefault();
          this.openRoyalDialogue();
        } else {
          this.walkTarget = interactPos;
          this.pendingInteractRoyalty = true;
          this.pendingInteractSpotId = null;
          this.pendingInteractStallId = null;
          this.pendingInteractWinterDoor = null;
        }
      } else if (pick.winterDoor) {
        const doorPos = this.world.getWinterDoorPosition(pick.winterDoor);
        const dist = Math.hypot(
          this.world.witchRoot.position.x - doorPos.x,
          this.world.witchRoot.position.z - doorPos.z
        );
        if (dist < 2.8) {
          this.travelTo(pick.winterDoor === "to_winter" ? "winter" : "christmas");
        } else {
          this.walkTarget = doorPos;
          this.pendingInteractWinterDoor = pick.winterDoor;
          this.pendingInteractSpotId = null;
          this.pendingInteractStallId = null;
          this.pendingInteractRoyalty = false;
        }
      } else if (pick.spotId) {
        const spotPos = this.world.getSpotPosition(pick.spotId);
        if (spotPos) {
          const dist = Math.hypot(
            this.world.witchRoot.position.x - spotPos.x,
            this.world.witchRoot.position.z - spotPos.z
          );
          if (dist < 2.75) {
            e.preventDefault();
            this.interactWithSpot(pick.spotId);
          } else {
            this.walkTarget = spotPos;
            this.pendingInteractSpotId = pick.spotId;
            this.pendingInteractStallId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
          }
        }
      } else if (pick.groundPoint) {
        this.walkTarget = pick.groundPoint;
        this.pendingInteractSpotId = null;
        this.pendingInteractStallId = null;
        this.pendingInteractRoyalty = false;
        this.pendingInteractWinterDoor = null;
      }
    });
    canvas2.addEventListener("pointermove", (e) => {
      if (!this.fpDragActive || e.pointerId !== this.fpDragPointerId) return;
      if (!this.world.isFirstPerson() || this.ui.getActiveModal() !== null) {
        this.fpDragActive = false;
        return;
      }
      const dx = e.clientX - this.fpDragLastX;
      const dy = e.clientY - this.fpDragLastY;
      this.fpDragLastX = e.clientX;
      this.fpDragLastY = e.clientY;
      this.fpDragTotalDist += Math.hypot(dx, dy);
      this.world.rotateFirstPerson(-dx * 46e-4, -dy * 36e-4);
    });
    const endFpDrag = (e) => {
      if (!this.fpDragActive || e.pointerId !== this.fpDragPointerId) return;
      const wasTap = this.fpDragTotalDist < 10;
      this.fpDragActive = false;
      this.fpDragPointerId = -1;
      if (wasTap && this.world.isFirstPerson() && this.screen === "playing" && this.ui.getActiveModal() === null) {
        const pick = this.world.pickAtClientCoords(e.clientX, e.clientY);
        if (pick.winterDoor === "to_christmas") {
          this.travelTo("christmas");
        } else if (pick.spotId) {
          e.preventDefault();
          this.interactWithSpot(pick.spotId);
        }
      }
    };
    canvas2.addEventListener("pointerup", endFpDrag);
    canvas2.addEventListener("pointercancel", endFpDrag);
  }
  startGame() {
    this.audio.unlock();
    this.audio.playSfx("click");
    this.screen = "playing";
    this.ui.showGameplay();
    this.ensureActiveMonsters();
    if (this.activeMonsters.length > 0) {
      const firstSpecies = this.activeMonsters[0].speciesId;
      window.setTimeout(() => {
        if (this.screen === "playing" && this.ui.getActiveModal() === null) {
          this.audio.playMonsterAppear(firstSpecies, 0.88);
        }
      }, 150);
      if (this.activeMonsters.length > 1) {
        const secondSpecies = this.activeMonsters[1].speciesId;
        window.setTimeout(() => {
          if (this.screen === "playing" && this.ui.getActiveModal() === null) {
            this.audio.playMonsterAppear(secondSpecies, 0.68);
          }
        }, 520);
      }
    }
    this.refreshHUD();
    this.ui.showToast(
      this.save.currentLevel === 6 ? this.getWinterPhase() === "learn" ? "\u2744\uFE0F Welcome to Winter Wonderland! Explore in 1st-person and learn all 10 English words! \u2728" : "\u2744\uFE0F Phase 2: Walk up to each Winter object and spell its English word to collect it! \u2728" : this.save.currentLevel === 5 ? "\u{1F384} Welcome to the Christmas Party! Spell each family member to give them a present! \u{1F381}" : this.save.currentLevel === 3 ? "\u{1F3F0} Welcome to the Grand Castle! Spell Colors + Objects & visit the King & Queen!" : this.save.currentLevel === 2 ? "\u{1F319} Explore the Nighttime School with your flashlight! \u{1F526}" : "Find the sparkling monsters hiding in your home! \u2728",
      3400
    );
    this.syncWindowHandle();
  }
  openMap() {
    this.audio.unlock();
    this.audio.playSfx("click");
    this.ui.openMapModal();
  }
  travelTo(location) {
    this.audio.unlock();
    this.audio.playSfx("level_up", 0.52);
    if (location === "market") {
      this.enterMarket();
      return;
    }
    if (location === "trophy") {
      this.enterTrophyHall();
      return;
    }
    const targetLevel = location === "winter" ? 6 : location === "christmas" ? 5 : location === "school" ? 2 : location === "castle" ? 3 : 1;
    this.setLevel(targetLevel);
    if (location === "winter") {
      this.ui.showToast(
        this.getWinterPhase() === "learn" ? "\u2744\uFE0F Welcome to Winter Wonderland! Walk around in 1st-person & learn all 10 words first! \u{1F4D6}" : "\u2744\uFE0F Winter Wonderland \u2014 Phase 2! Walk up to each object & spell its English word! \u2728",
        3600
      );
    } else if (location === "christmas") {
      this.ui.showToast(
        "\u{1F384} Welcome to the Christmas Party! Spell each family member to give them a present! \u{1F381}",
        3400
      );
    } else if (location === "castle") {
      this.ui.showToast(
        "\u{1F3F0} Welcome to the Grand Castle! Spell Color + Object & talk to the King & Queen! \u{1F451}",
        3400
      );
    } else if (location === "school") {
      this.ui.showToast("\u{1F319} Welcome to Level 2: Nighttime School! Shine your flashlight! \u{1F526}", 3200);
    } else {
      this.ui.showToast("\u{1F3E0} Welcome back to your Cozy Witch Home! \u2728", 2600);
    }
  }
  enterTrophyHall() {
    this.audio.unlock();
    this.audio.playSfx("click");
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.pendingInteractWinterDoor = null;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.nearbyWinterDoor = null;
    this.footstepTimer = 0.08;
    this.world.setHighlightedStall(null);
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.world.setEnvironment("trophy");
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.audio.setMusicTheme("trophy");
    this.activeMonsters = [];
    this.world.syncActiveMonsters([]);
    this.refreshHUD();
    const trophyItems = SHOP_ITEMS.filter((i) => i.category === "trophy");
    const ownedCount = trophyItems.filter((i) => this.save.ownedShopItems.includes(i.id)).length;
    this.ui.showToast(
      ownedCount > 0 ? `\u{1F3C6} Welcome to your Trophy Hall! ${ownedCount}/${trophyItems.length} shining treasures displayed! \u2728` : "\u{1F3C6} Welcome to the Trophy Hall! Visit the Trophy Stall at the Magic Market to collect glowing treasures! \u2728",
      3400
    );
  }
  setLevel(level) {
    const clamped = Math.max(1, Math.min(6, Math.floor(level)));
    this.save.currentLevel = clamped;
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.pendingInteractWinterDoor = null;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.nearbyWinterDoor = null;
    this.footstepTimer = 0.08;
    this.world.setHighlightedStall(null);
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.applyLevelEnvironment(clamped);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.activeMonsters = [];
    this.ensureActiveMonsters(this.screen === "playing" ? 190 : void 0);
    this.refreshHUD();
    saveNow(this.save);
  }
  enterMarket() {
    if (this.inMarket) return;
    this.audio.unlock();
    this.audio.playSfx("click");
    this.inMarket = true;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.footstepTimer = 0.08;
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.world.setEnvironment("market");
    this.audio.setMusicTheme("market");
    this.refreshHUD();
    this.ui.showToast(
      "\u{1F3EA} Welcome to the 3D Magic Market! Walk up to any stall to sell or buy upgrades! \u2728",
      3200
    );
  }
  exitMarket() {
    if (!this.inMarket) return;
    this.audio.unlock();
    this.audio.playSfx("click");
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.nearbyStall = null;
    this.world.setHighlightedStall(null);
    this.ui.closeModals(true);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.ensureActiveMonsters(this.screen === "playing" ? 190 : void 0);
    this.refreshHUD();
    this.ui.showToast(
      this.save.currentLevel === 5 ? "\u{1F384} Back at the Christmas Party! \u{1F381}" : this.save.currentLevel === 3 ? "\u{1F3F0} Back in the Grand Castle! \u{1F451}" : this.save.currentLevel === 2 ? "\u{1F319} Back in Level 2: Nighttime School! \u{1F526}" : "\u{1F3E0} Back in your Cozy Witch Home! \u2728",
      2400
    );
  }
  openStall(stallId) {
    this.audio.unlock();
    this.audio.playSfx("click");
    this.walkTarget = null;
    this.pendingInteractStallId = null;
    this.ui.openStallModal(stallId);
    return true;
  }
  openRoyalDialogue() {
    if (this.world.currentEnv !== "castle") return false;
    this.audio.unlock();
    this.audio.playSfx("click");
    this.walkTarget = null;
    this.pendingInteractRoyalty = false;
    this.royalHintLevel = 0;
    this.royalHintSpotId = null;
    this.ui.openRoyalModal();
    return true;
  }
  getRoyalClearedWords() {
    const mastered = new Set(this.save.masteredWords);
    const claimed = new Set(this.save.royalReportsClaimed ?? []);
    const ordered = VOCAB_SPOTS.filter((s) => s.env !== "christmas" && s.env !== "winter").sort((a, b) => {
      const rank = (env) => env === "castle" ? 0 : env === "school" ? 1 : 2;
      return rank(a.env) - rank(b.env);
    });
    return ordered.filter((spot) => mastered.has(spot.id)).map((spot) => ({
      spotId: spot.id,
      icon: spot.icon,
      modelName: spot.modelName,
      colorTint: spot.colorTint,
      colorMetallic: spot.colorMetallic,
      colorBadgeHex: spot.colorBadgeHex,
      hasColorWord: Boolean(spot.wordSteps && spot.wordSteps.length >= 2),
      displayWord: spot.displayWord,
      env: spot.env,
      reported: claimed.has(`word_${spot.id}`),
      rewardCoins: spot.env === "castle" ? 20 : 15
    }));
  }
  matchesVocabSpot(spot, cleanedInput) {
    if (spot.acceptedWords.includes(cleanedInput)) return true;
    if (spot.requiredWords && spot.requiredWords.includes(cleanedInput)) return true;
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const tokens = cleanedInput.split(" ").filter(Boolean);
      if (tokens.length === 2) {
        const [t0, t1] = tokens;
        const s0 = spot.wordSteps[0];
        const s1 = spot.wordSteps[1];
        if (s0.accepted.includes(t0) && s1.accepted.includes(t1) || s0.accepted.includes(t1) && s1.accepted.includes(t0)) {
          return true;
        }
      }
    }
    return false;
  }
  getNextUnreportedSpot() {
    const cleared = this.getRoyalClearedWords();
    const targetStatus = (this.royalHintSpotId ? cleared.find((c) => c.spotId === this.royalHintSpotId && !c.reported) : null) ?? cleared.find((c) => !c.reported);
    if (!targetStatus) return null;
    this.royalHintSpotId = targetStatus.spotId;
    return VOCAB_SPOTS.find((s) => s.id === targetStatus.spotId) ?? null;
  }
  buildRoyalHint() {
    const spot = this.getNextUnreportedSpot();
    this.audio.playSfx("click", 0.45);
    if (!spot) {
      const cleared = this.getRoyalClearedWords();
      if (cleared.length === 0) {
        return "Catch a monster first, then come back and spell its word for the King & Queen!";
      }
      return "You already told the King & Queen every word you cleared! Catch more monsters for more gold!";
    }
    this.royalHintLevel = Math.min(3, this.royalHintLevel + 1);
    const isColorObject = Boolean(spot.wordSteps && spot.wordSteps.length >= 2);
    const canonical = isColorObject ? spot.wordSteps.map((s) => s.canonical).join(" ").toUpperCase() : spot.acceptedWords[0].toUpperCase();
    const maskWord = (w, level) => {
      const chars = w.split("");
      if (level === 1) {
        return `${chars[0]} ${chars.slice(1).map(() => "_").join(" ")}`;
      }
      if (level === 2) {
        return chars.map((ch, i) => i === 0 || i === 1 || i === chars.length - 1 ? ch : "_").join(" ");
      }
      return w;
    };
    const parts = canonical.split(" ");
    const prefix = isColorObject ? "\u{1F3A8} Color + Object Hint" : `${spot.icon} Hint`;
    if (this.royalHintLevel === 1) {
      return `${prefix}: ${parts.map((p) => maskWord(p, 1)).join("   ")} (${isColorObject ? "2 words with space" : `${canonical.replace(/\s/g, "").length} letters`})`;
    }
    if (this.royalHintLevel === 2) {
      return `${prefix}: ${parts.map((p) => maskWord(p, 2)).join("   ")}`;
    }
    return `${isColorObject ? "\u{1F3A8} Try typing (Color + Object)" : `${spot.icon} Try typing`}: ${canonical}`;
  }
  speakRoyalHintWord(allowWhenMuted = false) {
    const spot = this.getNextUnreportedSpot();
    if (!spot) return;
    const phrase = spot.wordSteps && spot.wordSteps.length >= 2 ? spot.wordSteps.map((s) => s.canonical).join(" ") : spot.acceptedWords[0].toLowerCase() === "tv" ? "T V" : spot.acceptedWords[0];
    this.audio.speakWord(phrase, allowWhenMuted);
  }
  submitRoyalWord(rawInput) {
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    if (!cleaned) {
      this.audio.playSfx("error", 0.5);
      return {
        ok: false,
        reward: 0,
        reply: 'Type a cleared word first (for Castle items, type COLOR + OBJECT like "red chair"), or tap \u{1F4A1} Hint!'
      };
    }
    const mastered = new Set(this.save.masteredWords);
    const clearedSpots = VOCAB_SPOTS.filter(
      (s) => s.env !== "christmas" && s.env !== "winter" && mastered.has(s.id)
    );
    if (clearedSpots.length === 0) {
      this.audio.playSfx("error", 0.5);
      return {
        ok: false,
        reward: 0,
        reply: "Head out and banish a monster first, then come back and type its word for Royal Gold!"
      };
    }
    if (!this.save.royalReportsClaimed) this.save.royalReportsClaimed = [];
    const claimed = new Set(this.save.royalReportsClaimed);
    const matchingCleared = clearedSpots.filter((s) => this.matchesVocabSpot(s, cleaned));
    if (matchingCleared.length > 0) {
      const unreported = matchingCleared.find((s) => !claimed.has(`word_${s.id}`));
      if (!unreported) {
        const already = matchingCleared[0];
        this.audio.playSfx("coin", 0.45);
        return {
          ok: true,
          reward: 0,
          matchedSpotId: already.id,
          reply: `"We already cheered for the ${already.displayWord.toUpperCase()}!" smiles the Queen. "Tell us another cleared word, or tap \u{1F4A1} Hint!"`
        };
      }
      const wordKey = `word_${unreported.id}`;
      this.save.royalReportsClaimed.push(wordKey);
      let reward = unreported.env === "castle" ? 20 : 15;
      const realmSpots = VOCAB_SPOTS.filter((s) => s.level === unreported.level);
      const realmBonusKey = `realm_words_complete_${unreported.level}`;
      const allRealmReported = realmSpots.every(
        (s) => mastered.has(s.id) && this.save.royalReportsClaimed.includes(`word_${s.id}`)
      );
      let bonusText = "";
      if (allRealmReported && !this.save.royalReportsClaimed.includes(realmBonusKey)) {
        this.save.royalReportsClaimed.push(realmBonusKey);
        reward += 30;
        bonusText = " +30 Bonus for reporting every word in that realm!";
      }
      this.save.coins += reward;
      this.royalHintLevel = 0;
      this.royalHintSpotId = null;
      this.audio.playSfx("level_up", 0.68);
      this.world.spawnMagicBurst(this.world.getRoyaltyInteractPosition(), 26);
      const speakerCheer = unreported.env === "castle" ? `"Magnificent!" cheers the King. "The ${unreported.displayWord.toUpperCase()} is sparkling clean again! Here are ${reward} royal gold coins!${bonusText}"` : `"Bravo, brave witch!" smiles the Queen. "You saved the ${unreported.displayWord.toUpperCase()}! Please accept ${reward} royal gold coins!${bonusText}"`;
      this.refreshHUD();
      saveNow(this.save);
      return {
        ok: true,
        reward,
        matchedSpotId: unreported.id,
        reply: speakerCheer
      };
    }
    const singleToken = cleaned.split(" ").filter(Boolean);
    if (singleToken.length === 1) {
      const tok = singleToken[0];
      const partialClearedCastle = clearedSpots.find(
        (s) => !claimed.has(`word_${s.id}`) && s.wordSteps && s.wordSteps.length >= 2 && (s.wordSteps[0].accepted.includes(tok) || s.wordSteps[1].accepted.includes(tok))
      );
      if (partialClearedCastle && partialClearedCastle.wordSteps) {
        const typedColorOnly = partialClearedCastle.wordSteps[0].accepted.includes(tok);
        this.audio.playSfx("error", 0.55);
        return {
          ok: false,
          reward: 0,
          reply: typedColorOnly ? `"You got the color!" cheers the King. "For Castle items, type COLOR + OBJECT together with a space (like 'red chair')!"` : `"Almost!" smiles the Queen. "For Castle items, type BOTH the COLOR + OBJECT with a space (like 'red chair')!"`
        };
      }
    }
    const unclearedMatch = VOCAB_SPOTS.find((s) => this.matchesVocabSpot(s, cleaned));
    if (unclearedMatch) {
      this.audio.playSfx("error", 0.55);
      return {
        ok: false,
        reward: 0,
        reply: `"Ooh, a sneaky monster still hides at the ${unclearedMatch.displayWord.toUpperCase()}!" says the King. "Banish it first, then tell us!"`
      };
    }
    this.audio.playSfx("error", 0.55);
    return {
      ok: false,
      reward: 0,
      reply: 'Hmm, we did not recognize that yet! For Castle items, type COLOR + OBJECT (like "red chair"), or tap \u{1F4A1} Hint!'
    };
  }
  getMapProgress() {
    const mastered = new Set(this.save.masteredWords);
    const learned = new Set(this.save.winterLearnedWords ?? []);
    const homeSpots = VOCAB_SPOTS.filter((s) => s.level === 1);
    const schoolSpots = VOCAB_SPOTS.filter((s) => s.level === 2);
    const castleSpots = VOCAB_SPOTS.filter((s) => s.level === 3);
    const christmasSpots = VOCAB_SPOTS.filter((s) => s.level === 5);
    const winterSpots = VOCAB_SPOTS.filter((s) => s.level === 6);
    const trophyItems = SHOP_ITEMS.filter((i) => i.category === "trophy");
    const ownedSet = new Set(this.save.ownedShopItems);
    return {
      homeDone: homeSpots.filter((s) => mastered.has(s.id)).length,
      homeTotal: homeSpots.length,
      schoolDone: schoolSpots.filter((s) => mastered.has(s.id)).length,
      schoolTotal: schoolSpots.length,
      castleDone: castleSpots.filter((s) => mastered.has(s.id)).length,
      castleTotal: castleSpots.length,
      christmasDone: christmasSpots.filter((s) => mastered.has(s.id)).length,
      christmasTotal: christmasSpots.length,
      winterLearned: winterSpots.filter((s) => learned.has(s.id)).length,
      winterDone: winterSpots.filter((s) => mastered.has(s.id)).length,
      winterTotal: winterSpots.length,
      trophyOwned: trophyItems.filter((i) => ownedSet.has(i.id)).length,
      trophyTotal: trophyItems.length
    };
  }
  getRoyalReportAreas() {
    const mastered = new Set(this.save.masteredWords);
    const claimed = new Set(this.save.royalReportsClaimed ?? []);
    const makeArea = (areaId, name, icon, levelNum) => {
      const spots = VOCAB_SPOTS.filter((s) => s.level === levelNum);
      const done = spots.filter((s) => mastered.has(s.id)).length;
      return {
        areaId,
        name,
        icon,
        done,
        total: spots.length,
        progressClaimed: claimed.has(`${areaId}_progress`),
        completeClaimed: claimed.has(`${areaId}_complete`)
      };
    };
    return [
      makeArea("home", "Cozy Home", "\u{1F3E0}", 1),
      makeArea("school", "Night School", "\u{1F319}", 2),
      makeArea("castle", "Grand Castle", "\u{1F3F0}", 3),
      makeArea("garden", "Magic Garden", "\u{1F338}", 4)
    ];
  }
  reportToRoyalty(areaId) {
    const area = this.getRoyalReportAreas().find((a) => a.areaId === areaId);
    if (!area || area.done === 0) {
      return {
        ok: false,
        reward: 0,
        reply: "Head out and banish a monster there first, then tell us all about your victory!"
      };
    }
    const isComplete = area.done >= area.total;
    const progressKey = `${areaId}_progress`;
    const completeKey = `${areaId}_complete`;
    let reward = 0;
    if (!this.save.royalReportsClaimed) this.save.royalReportsClaimed = [];
    if (isComplete && !area.completeClaimed) {
      reward += 50;
      if (!this.save.royalReportsClaimed.includes(progressKey)) {
        this.save.royalReportsClaimed.push(progressKey);
      }
      this.save.royalReportsClaimed.push(completeKey);
    } else if (!area.progressClaimed) {
      reward += 25;
      this.save.royalReportsClaimed.push(progressKey);
    }
    if (reward > 0) {
      this.save.coins += reward;
      this.audio.playSfx("level_up", 0.7);
      this.world.spawnMagicBurst(this.world.getRoyaltyInteractPosition(), 30);
    } else {
      this.audio.playSfx("coin", 0.55);
    }
    const reply = isComplete ? `"Magnificent!" cheer the King & Queen. "You cleared ALL ${area.total} monsters in the ${area.name}!${reward > 0 ? ` Please accept ${reward} royal gold coins!` : " The whole kingdom celebrates you!"}"` : `"Bravo, brave witch!" smiles the Queen. "Removing ${area.done} of ${area.total} monsters in the ${area.name} is wonderful news!${reward > 0 ? ` Here are ${reward} royal gold coins for your quest!` : " Tell us again when you clear them all!"}"`;
    this.refreshHUD();
    saveNow(this.save);
    return { ok: true, reward, reply };
  }
  toggleMute() {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.save.muted = next;
    saveNow(this.save);
    this.refreshHUD();
  }
  handleMonsterReveal(spotId, speciesId, volume = 0.85) {
    if (this.screen !== "playing" || this.ui.getActiveModal() !== null) return;
    const now = performance.now();
    const last = this.monsterRevealCooldowns.get(spotId) ?? 0;
    if (now - last < 4200) return;
    this.monsterRevealCooldowns.set(spotId, now);
    this.audio.playMonsterAppear(speciesId, volume);
  }
  getLevelSpots(level) {
    if (level === 6) return VOCAB_SPOTS.filter((s) => s.level === 6);
    if (level === 5) return VOCAB_SPOTS.filter((s) => s.level === 5);
    if (level <= 1) return VOCAB_SPOTS.filter((s) => s.level === 1);
    if (level === 2) return VOCAB_SPOTS.filter((s) => s.level === 2);
    if (level === 3) return VOCAB_SPOTS.filter((s) => s.level === 3);
    return VOCAB_SPOTS.filter((s) => s.env === this.world.currentEnv);
  }
  ensureActiveMonsters(announceDelayMs) {
    const currentEnv = this.world.currentEnv;
    if (currentEnv === "christmas" || currentEnv === "winter" || currentEnv === "trophy") {
      this.activeMonsters = [];
      this.world.syncActiveMonsters([]);
      this.world.syncChristmasDelivered(this.save.masteredWords);
      this.world.syncWinterProgress(
        this.save.winterLearnedWords ?? [],
        this.save.masteredWords,
        this.getWinterPhase()
      );
      this.syncWindowHandle();
      return;
    }
    const desiredCount = 4;
    this.activeMonsters = this.activeMonsters.filter((m) => {
      const sp = VOCAB_SPOTS.find((s) => s.id === m.spotId);
      return sp?.env === currentEnv;
    });
    const activeIds = new Set(this.activeMonsters.map((m) => m.spotId));
    const levelSpots = this.getLevelSpots(this.save.currentLevel);
    const masteredSet = new Set(this.save.masteredWords);
    const unmastered = levelSpots.filter((s) => !masteredSet.has(s.id) && !activeIds.has(s.id));
    const fallbackPool = VOCAB_SPOTS.filter(
      (s) => s.env === currentEnv && !activeIds.has(s.id)
    );
    const pickFrom = (arr) => {
      if (arr.length === 0) return null;
      const idx = Math.floor(Math.random() * arr.length);
      return arr.splice(idx, 1)[0];
    };
    const newlySpawned = [];
    while (this.activeMonsters.length < desiredCount) {
      const chosen = pickFrom(unmastered) ?? pickFrom(fallbackPool);
      if (!chosen) break;
      const species = MONSTER_SPECIES_LIST[Math.floor(Math.random() * MONSTER_SPECIES_LIST.length)];
      const entry = { spotId: chosen.id, speciesId: species.id };
      this.activeMonsters.push(entry);
      newlySpawned.push(entry);
      activeIds.add(chosen.id);
    }
    this.world.syncActiveMonsters(this.activeMonsters);
    this.syncWindowHandle();
    if (announceDelayMs !== void 0 && this.screen === "playing" && newlySpawned.length > 0) {
      const announced = newlySpawned[0];
      window.setTimeout(() => {
        if (this.screen === "playing" && this.ui.getActiveModal() === null && !this.inMarket && this.activeMonsters.some((m) => m.spotId === announced.spotId)) {
          this.audio.playMonsterAppear(announced.speciesId, 0.85);
        }
      }, announceDelayMs);
    }
  }
  getSpokenTextForCurrentSpot() {
    const spot = this.spellTargetSpot;
    if (!spot) return "";
    const formatSpoken = (w) => w.toLowerCase() === "tv" ? "T V" : w;
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const remainingSteps = spot.wordSteps.filter((_, i) => !this.spellSolvedStepMap[i]);
      if (remainingSteps.length === spot.wordSteps.length) {
        return spot.wordSteps.map((s) => s.canonical).join(" ");
      }
      if (remainingSteps.length >= 1) {
        return remainingSteps[0].canonical;
      }
    }
    if (spot.requiredWords && spot.requiredWords.length >= 2) {
      const remaining = spot.requiredWords.filter((w) => !this.spellSolvedWords.includes(w));
      if (remaining.length === 1) {
        return formatSpoken(remaining[0]);
      }
      if (remaining.length >= 2) {
        return remaining.map(formatSpoken).join(", or ");
      }
    }
    return formatSpoken(spot.acceptedWords[0]);
  }
  speakCurrentWord(allowWhenMuted = false) {
    const phrase = this.getSpokenTextForCurrentSpot();
    if (!phrase) return;
    this.audio.speakWord(phrase, allowWhenMuted);
  }
  interactWithSpot(spotId) {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId);
    if (!spot) return false;
    if (spot.env === "winter" && this.getWinterPhase() === "learn") {
      return this.openLearnFor(spotId);
    }
    return this.openSpellFor(spotId);
  }
  openLearnFor(spotId) {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId && s.env === "winter");
    if (!spot) return false;
    this.audio.unlock();
    this.audio.playSfx("winter_sparkle", 0.78);
    this.world.triggerWinterInspectGlow(spot.id);
    this.learnTargetSpot = spot;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    const learned = this.save.winterLearnedWords ?? [];
    const alreadyLearned = learned.includes(spot.id);
    this.ui.openLearnModal(spot, learned.length, winterSpots.length, alreadyLearned);
    if (!this.audio.isMuted()) {
      window.setTimeout(() => {
        if (this.learnTargetSpot?.id === spot.id) {
          this.audio.speakWord(spot.displayWord, false);
        }
      }, 360);
    }
    return true;
  }
  confirmLearnCurrentWord() {
    const spot = this.learnTargetSpot;
    if (!spot) return;
    this.learnTargetSpot = null;
    this.audio.stopSpeech();
    this.ui.closeModals(true);
    this.learnWinterWord(spot.id);
  }
  learnWinterWord(spotId) {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId && s.env === "winter");
    if (!spot) return false;
    if (!this.save.winterLearnedWords) this.save.winterLearnedWords = [];
    const isNew = !this.save.winterLearnedWords.includes(spot.id);
    if (isNew) {
      this.save.winterLearnedWords.push(spot.id);
      this.save.coins += 5;
      this.audio.playSfx("winter_glow", 0.82);
      window.setTimeout(() => this.audio.playSfx("coin", 0.6), 240);
    } else {
      this.audio.playSfx("winter_sparkle", 0.68);
    }
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    const learnedCount = winterSpots.filter((s) => this.save.winterLearnedWords.includes(s.id)).length;
    const justFinishedLearn = isNew && learnedCount >= winterSpots.length;
    this.world.triggerWinterCollectAnim(spot.id);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords,
      this.save.masteredWords,
      this.getWinterPhase()
    );
    if (justFinishedLearn) {
      window.setTimeout(() => this.audio.playSfx("level_up", 0.78), 460);
      this.ui.showToast(
        "\u{1F389} All 10 Winter words learned! Phase 2 unlocked: Walk up to each object and SPELL its English word! \u2744\uFE0F\u2728",
        4800
      );
    } else if (isNew) {
      this.ui.showToast(
        `\u{1F4D6} Learned "${spot.displayWord.toUpperCase()}" (${learnedCount}/${winterSpots.length})! +5 \u{1FA99}`,
        2600
      );
    }
    this.refreshHUD();
    saveNow(this.save);
    return true;
  }
  startWinterSpellPhase() {
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    this.save.winterLearnedWords = winterSpots.map((s) => s.id);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords,
      this.save.masteredWords,
      "spell"
    );
    this.refreshHUD();
    saveNow(this.save);
  }
  openSpellFor(spotId) {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId);
    if (!spot) return false;
    if (spot.env === "christmas" || spot.env === "winter") {
      this.audio.unlock();
      if (spot.env === "winter") {
        this.audio.playSfx("winter_sparkle", 0.78);
        this.world.triggerWinterInspectGlow(spot.id);
      } else {
        this.audio.playSfx("click", 0.6);
      }
      this.spellTargetSpot = spot;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.spellHintLevel = 0;
      this.walkTarget = null;
      this.pendingInteractSpotId = null;
      const alreadyDelivered = this.save.masteredWords.includes(spot.id);
      this.ui.openSpellModal(spot, null, alreadyDelivered);
      if (!this.audio.isMuted()) {
        window.setTimeout(() => {
          if (this.spellTargetSpot?.id === spot.id) {
            this.speakCurrentWord(false);
          }
        }, 420);
      }
      return true;
    }
    const active = this.activeMonsters.find((m) => m.spotId === spotId);
    if (!active) return false;
    this.audio.unlock();
    this.audio.playMonsterAppear(active.speciesId, 0.92);
    this.monsterRevealCooldowns.set(spotId, performance.now());
    this.spellTargetSpot = spot;
    this.spellSolvedWords = [];
    this.spellSolvedStepMap = {};
    this.spellHintLevel = 0;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.ui.openSpellModal(spot, active.speciesId);
    if (!this.audio.isMuted()) {
      window.setTimeout(() => {
        if (this.spellTargetSpot?.id === spot.id) {
          this.speakCurrentWord(false);
        }
      }, 480);
    }
    return true;
  }
  getHintTargetInfo() {
    const spot = this.spellTargetSpot;
    if (!spot) return { word: "" };
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const idx = spot.wordSteps.findIndex((_, i) => !this.spellSolvedStepMap[i]);
      const step = spot.wordSteps[idx >= 0 ? idx : 0];
      return { label: step.label, word: step.canonical.toUpperCase() };
    }
    if (spot.requiredWords && spot.requiredWords.length >= 2) {
      const remaining = spot.requiredWords.find((w) => !this.spellSolvedWords.includes(w));
      return { word: (remaining ?? spot.requiredWords[0]).toUpperCase() };
    }
    return { word: spot.acceptedWords[0].toUpperCase() };
  }
  buildNextHint() {
    if (!this.spellTargetSpot) return "";
    this.audio.playSfx("click", 0.45);
    this.spellHintLevel = Math.min(3, this.spellHintLevel + 1);
    const { label, word } = this.getHintTargetInfo();
    const prefix = label ? `${label}: ` : "";
    const chars = word.split("");
    if (this.spellHintLevel === 1) {
      return `${prefix}${chars[0]} ${chars.slice(1).map(() => "_").join(" ")} (${word.length} letters)`;
    }
    if (this.spellHintLevel === 2) {
      const revealed = chars.map((ch, i) => i === 0 || i === chars.length - 1 || i === 1 ? ch : "_");
      return `${prefix}${revealed.join(" ")}`;
    }
    return `${prefix}Spell word: ${word}`;
  }
  submitSpell(rawInput) {
    if (!this.spellTargetSpot) return false;
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    if (!cleaned) {
      this.audio.playSfx("error", 0.5);
      this.ui.showSpellFeedback("Type a word first! \u2728", false);
      return false;
    }
    const spot = this.spellTargetSpot;
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const steps = spot.wordSteps;
      const tokens = cleaned.split(" ").filter(Boolean);
      let matchedAny = false;
      if (tokens.length >= 2) {
        for (const tok of tokens) {
          const matchIdx = steps.findIndex(
            (st, idx2) => !this.spellSolvedStepMap[idx2] && st.accepted.includes(tok)
          );
          if (matchIdx >= 0) {
            this.spellSolvedStepMap[matchIdx] = tok;
            matchedAny = true;
          }
        }
      } else {
        const single = tokens[0];
        const matchIdx = steps.findIndex(
          (st, idx2) => !this.spellSolvedStepMap[idx2] && st.accepted.includes(single)
        );
        if (matchIdx >= 0) {
          this.spellSolvedStepMap[matchIdx] = single;
          matchedAny = true;
        } else {
          const alreadyIdx = steps.findIndex(
            (st, idx2) => Boolean(this.spellSolvedStepMap[idx2]) && st.accepted.includes(single)
          );
          if (alreadyIdx >= 0) {
            this.audio.playSfx("error", 0.55);
            this.ui.showSpellFeedback(
              `You already spelled the ${steps[alreadyIdx].label}! Now spell the other part! \u2728`,
              false
            );
            return false;
          }
        }
      }
      if (!matchedAny) {
        this.audio.playSfx("error", 0.6);
        this.ui.showSpellFeedback("Almost! Try the Color or Object name, or tap Hint! \u{1F4A1}", false);
        return false;
      }
      this.ui.updateSpellWordSteps(steps, this.spellSolvedStepMap, spot.colorBadgeHex);
      const allSolved = steps.every((_, idx2) => Boolean(this.spellSolvedStepMap[idx2]));
      if (!allSolved) {
        this.audio.playSfx("coin", 0.65);
        this.spellHintLevel = 0;
        this.ui.clearSpellInput();
        const nextStep = steps.find((_, idx2) => !this.spellSolvedStepMap[idx2]);
        this.ui.showSpellFeedback(
          `\u2713 Great! Now spell the ${nextStep?.label ?? "next word"}! \u2728`,
          true
        );
        if (!this.audio.isMuted()) {
          window.setTimeout(() => {
            if (this.spellTargetSpot?.id === spot.id) {
              this.speakCurrentWord(false);
            }
          }, 260);
        }
        return true;
      }
    } else if (spot.requiredWords && spot.requiredWords.length >= 2) {
      const required = spot.requiredWords;
      if (!required.includes(cleaned)) {
        this.audio.playSfx("error", 0.6);
        this.ui.showSpellFeedback("Almost! Try again or tap Hint! \u{1F4A1}", false);
        return false;
      }
      if (this.spellSolvedWords.includes(cleaned)) {
        this.audio.playSfx("error", 0.55);
        this.ui.showSpellFeedback(
          `You already spelled ${cleaned.toUpperCase()}! Now spell the other word! \u2728`,
          false
        );
        return false;
      }
      this.spellSolvedWords.push(cleaned);
      this.ui.updateSpellDualProgress(required, this.spellSolvedWords);
      if (this.spellSolvedWords.length < required.length) {
        this.audio.playSfx("coin", 0.65);
        this.spellHintLevel = 0;
        this.ui.clearSpellInput();
        this.ui.showSpellFeedback(
          `\u2713 Great! ${cleaned.toUpperCase()} solved! Now spell word ${this.spellSolvedWords.length + 1} of ${required.length}! \u2728`,
          true
        );
        if (!this.audio.isMuted()) {
          window.setTimeout(() => {
            if (this.spellTargetSpot?.id === spot.id) {
              this.speakCurrentWord(false);
            }
          }, 260);
        }
        return true;
      }
    } else {
      const isMatch = spot.acceptedWords.includes(cleaned);
      if (!isMatch) {
        this.audio.playSfx("error", 0.6);
        this.ui.showSpellFeedback("Almost! Try again or tap Hint! \u{1F4A1}", false);
        return false;
      }
    }
    if (spot.env === "christmas") {
      const isFirstDelivery = !this.save.masteredWords.includes(spot.id);
      if (isFirstDelivery) {
        this.save.masteredWords.push(spot.id);
        this.save.totalCaught += 1;
      }
      const xmasSpots = VOCAB_SPOTS.filter((s) => s.level === 5);
      const xmasDone = xmasSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      const justCompletedAll = isFirstDelivery && xmasDone >= xmasSpots.length;
      let rewardCoins = isFirstDelivery ? 25 : 5;
      if (justCompletedAll) rewardCoins += 50;
      this.save.coins += rewardCoins;
      this.audio.stopSpeech();
      this.audio.playSfx("gift_deliver", 0.85);
      if (justCompletedAll) {
        window.setTimeout(() => this.audio.playSfx("level_up", 0.72), 620);
      }
      this.world.triggerPresentDeliveryAnim(spot.id);
      this.world.syncChristmasDelivered(this.save.masteredWords, spot.id);
      this.spellTargetSpot = null;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.ui.closeModals(true);
      const toastMsg = justCompletedAll ? `\u{1F384}\u{1F389} MERRY CHRISTMAS! All ${xmasSpots.length} family members got their presents! (+${rewardCoins} \u{1FA99})` : isFirstDelivery ? `\u{1F381} Merry Christmas! You gave a present to ${spot.displayWord.toUpperCase()}! (+${rewardCoins} \u{1FA99})` : `\u{1F384} ${spot.displayWord.toUpperCase()} loved the extra holiday cheer! (+${rewardCoins} \u{1FA99})`;
      this.ui.showToast(toastMsg, justCompletedAll ? 4600 : 3e3);
      this.refreshHUD();
      saveNow(this.save);
      return true;
    }
    if (spot.env === "winter") {
      const isFirstCollect = !this.save.masteredWords.includes(spot.id);
      if (isFirstCollect) {
        this.save.masteredWords.push(spot.id);
        this.save.totalCaught += 1;
      }
      const winterSpots = VOCAB_SPOTS.filter((s) => s.level === 6);
      const winterDone = winterSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      const justCompletedAll = isFirstCollect && winterDone >= winterSpots.length;
      let rewardCoins = isFirstCollect ? 25 : 5;
      if (justCompletedAll) rewardCoins += 75;
      this.save.coins += rewardCoins;
      this.audio.stopSpeech();
      this.audio.playSfx("winter_glow", 0.88);
      window.setTimeout(() => this.audio.playSfx("spell_cast", 0.54), 85);
      window.setTimeout(() => this.audio.playSfx("coin", 0.68), 310);
      if (justCompletedAll) {
        window.setTimeout(() => this.audio.playSfx("level_up", 0.8), 620);
      }
      this.world.triggerWinterCollectAnim(spot.id);
      this.world.syncWinterProgress(
        this.save.winterLearnedWords ?? [],
        this.save.masteredWords,
        this.getWinterPhase()
      );
      this.spellTargetSpot = null;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.ui.closeModals(true);
      const toastMsg = justCompletedAll ? `\u2744\uFE0F\u{1F389} WINTER MASTER! You collected all ${winterSpots.length} Winter Wonderland words! (+${rewardCoins} \u{1FA99})` : isFirstCollect ? `\u2744\uFE0F\u2728 Collected ${spot.icon} ${spot.displayWord.toUpperCase()}! (${winterDone}/${winterSpots.length}) +${rewardCoins} \u{1FA99}` : `\u2744\uFE0F Great spelling of ${spot.displayWord.toUpperCase()}! (+${rewardCoins} \u{1FA99})`;
      this.ui.showToast(toastMsg, justCompletedAll ? 4800 : 3e3);
      this.refreshHUD();
      saveNow(this.save);
      return true;
    }
    const idx = this.activeMonsters.findIndex((m) => m.spotId === spot.id);
    const caughtEntry = idx >= 0 ? this.activeMonsters.splice(idx, 1)[0] : null;
    const speciesId = caughtEntry?.speciesId ?? "slime";
    const species = MONSTER_SPECIES[speciesId];
    this.audio.stopSpeech();
    this.audio.playSfx("spell_cast", 0.62);
    window.setTimeout(() => this.audio.playMonsterBanish(speciesId, 0.96), 150);
    window.setTimeout(() => this.audio.playSfx("monster_caught", 0.64), 560);
    this.world.triggerSpellCastAnim(spot.id);
    this.save.caughtMonsters.push({
      uid: `m_${Date.now()}_${Math.floor(Math.random() * 1e4)}`,
      speciesId,
      caughtFromWord: `${spot.icon} ${spot.displayWord}`
    });
    this.save.totalCaught += 1;
    const wasNewMastery = !this.save.masteredWords.includes(spot.id);
    if (wasNewMastery) {
      this.save.masteredWords.push(spot.id);
    }
    let justCompletedRealm = false;
    if (wasNewMastery && this.save.currentLevel <= 3) {
      const levelSpots = this.getLevelSpots(this.save.currentLevel);
      const done = levelSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      if (done >= levelSpots.length) {
        justCompletedRealm = true;
      }
    }
    this.spellTargetSpot = null;
    this.spellSolvedWords = [];
    this.spellSolvedStepMap = {};
    this.ui.closeModals(true);
    let levelCompleteMsg = `\u{1F389} Realm Complete! Open the Map to visit another realm or keep playing here! \u{1F5FA}\uFE0F`;
    if (this.save.currentLevel === 1) {
      levelCompleteMsg = "\u{1F389} Home Complete! All Home words mastered! Open the Map to visit Nighttime School or keep playing here! \u{1F5FA}\uFE0F";
    } else if (this.save.currentLevel === 2) {
      levelCompleteMsg = "\u{1F319} School Complete! All School words mastered! Open the Map to visit the Grand Castle! \u{1F5FA}\uFE0F";
    } else if (this.save.currentLevel === 3) {
      levelCompleteMsg = "\u{1F3F0} Castle Complete! All Castle words mastered! Tell the King & Queen or explore the Map! \u{1F451}";
    }
    this.ui.showToast(
      justCompletedRealm ? levelCompleteMsg : `\u2728 Great spell! Caught ${species.name}!`,
      justCompletedRealm ? 4400 : 2800
    );
    if (justCompletedRealm) {
      window.setTimeout(() => this.audio.playSfx("level_up", 0.72), 680);
    }
    this.ensureActiveMonsters(justCompletedRealm ? 1180 : 1120);
    this.refreshHUD();
    saveNow(this.save);
    return true;
  }
  exportSaveCode() {
    return encodeSaveCode(this.save);
  }
  importSaveCode(code) {
    return this.importSaveCodeWithFeedback(code).ok;
  }
  importSaveCodeWithFeedback(code) {
    const decoded = decodeSaveCode(code);
    if (!decoded) {
      this.audio.playSfx("error", 0.55);
      return {
        ok: false,
        message: "Invalid save code. Please double-check the code and try again."
      };
    }
    this.save = decoded;
    this.audio.setMuted(this.save.muted);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.activeMonsters = [];
    this.ensureActiveMonsters();
    this.refreshHUD();
    saveNow(this.save);
    this.audio.playSfx("level_up", 0.7);
    const lvlLabel = this.save.currentLevel === 5 ? "Christmas Party" : this.save.currentLevel > 3 ? "Master Witch" : this.save.currentLevel === 3 ? "Level 3 (Grand Castle)" : this.save.currentLevel === 2 ? "Level 2 (Night School)" : "Level 1 (Home)";
    return {
      ok: true,
      message: `\u2713 Progress restored! ${lvlLabel} \u2022 ${this.save.coins} Gold \u2022 ${this.save.caughtMonsters.length} Monsters`
    };
  }
  sellMonster(uid) {
    const idx = this.save.caughtMonsters.findIndex((m2) => m2.uid === uid);
    if (idx < 0) return;
    const m = this.save.caughtMonsters.splice(idx, 1)[0];
    const reward = MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20;
    this.save.coins += reward;
    this.audio.playSfx("coin", 0.7);
    if (this.inMarket) this.world.spawnMarketCelebrationBurst("monsters");
    this.ui.showToast(`+${reward} \u{1FA99} Gold coins earned!`, 1800);
    this.refreshHUD();
    saveNow(this.save);
  }
  sellAllMonsters() {
    if (this.save.caughtMonsters.length === 0) return 0;
    let total = 0;
    for (const m of this.save.caughtMonsters) {
      total += MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20;
    }
    this.save.caughtMonsters = [];
    this.save.coins += total;
    this.audio.playSfx("coin", 0.75);
    if (this.inMarket) this.world.spawnMarketCelebrationBurst("monsters");
    this.ui.showToast(`\u{1FA99} Sold all monsters! +${total} Gold!`, 2400);
    this.refreshHUD();
    saveNow(this.save);
    return total;
  }
  buyShopItem(itemId) {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return false;
    if (this.save.ownedShopItems.includes(item.id)) return false;
    if (this.save.coins < item.price) {
      this.audio.playSfx("error", 0.5);
      return false;
    }
    this.save.coins -= item.price;
    this.save.ownedShopItems.push(item.id);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    if (this.inMarket) {
      this.world.spawnMarketCelebrationBurst(item.category);
    } else {
      this.world.spawnShopPurchaseBurst(item);
    }
    this.audio.playSfx("shop_buy", 0.75);
    this.ui.showToast(
      item.category === "castle" ? `\u{1F3F0} ${item.name} now shines in the Grand Castle!` : item.category === "school" ? `\u{1F3EB} ${item.name} now decorates the Nighttime School!` : item.category === "garden" ? `\u{1F33B} ${item.name} is now in your garden!` : `\u2728 ${item.name} now decorates your home!`,
      3e3
    );
    this.refreshHUD();
    saveNow(this.save);
    return true;
  }
  refreshHUD() {
    const levelSpots = this.getLevelSpots(this.save.currentLevel);
    const levelDone = levelSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    const winterLearnedCount = winterSpots.filter(
      (s) => (this.save.winterLearnedWords ?? []).includes(s.id)
    ).length;
    this.ui.updateHUD({
      coins: this.save.coins,
      bag: this.save.caughtMonsters,
      level: this.save.currentLevel,
      env: this.world.currentEnv,
      levelDone,
      levelTotal: levelSpots.length,
      winterPhase: this.getWinterPhase(),
      winterLearnedCount,
      ownedShopItems: this.save.ownedShopItems,
      muted: this.save.muted
    });
    this.syncWindowHandle();
  }
  readGamepadMove() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (Math.hypot(ax, ay) > 0.22) {
        return [ax, ay];
      }
    }
    return [0, 0];
  }
  stepSimulation(dt) {
    if (this.screen === "playing" && this.ui.getActiveModal() === null) {
      let vx = 0;
      let vz = 0;
      const moveSpeed = 5.4;
      let isMoving = false;
      const prevX = this.world.witchRoot.position.x;
      const prevZ = this.world.witchRoot.position.z;
      if (this.world.isFirstPerson()) {
        if (this.keys.has("ArrowLeft")) this.world.rotateFirstPerson(2.1 * dt, 0);
        if (this.keys.has("ArrowRight")) this.world.rotateFirstPerson(-2.1 * dt, 0);
        let forward = 0;
        let strafe = 0;
        if (this.keys.has("KeyW") || this.keys.has("ArrowUp") || this.fpPadDirs.has("forward")) {
          forward += 1;
        }
        if (this.keys.has("KeyS") || this.keys.has("ArrowDown") || this.fpPadDirs.has("backward")) {
          forward -= 1;
        }
        if (this.keys.has("KeyA") || this.fpPadDirs.has("left")) strafe -= 1;
        if (this.keys.has("KeyD") || this.fpPadDirs.has("right")) strafe += 1;
        if (forward === 0 && strafe === 0) {
          const [gx, gz] = this.readGamepadMove();
          strafe = gx;
          forward = -gz;
        }
        if (forward !== 0 || strafe !== 0) {
          const len = Math.hypot(forward, strafe);
          const nf = forward / len;
          const ns = strafe / len;
          const yaw = this.world.fpYaw;
          vx = (-Math.sin(yaw) * nf + Math.cos(yaw) * ns) * moveSpeed;
          vz = (-Math.cos(yaw) * nf - Math.sin(yaw) * ns) * moveSpeed;
          this.world.moveWitch(vx, vz, dt);
          isMoving = true;
        } else {
          this.world.moveWitch(0, 0, dt);
        }
      } else {
        if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) vz -= 1;
        if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) vz += 1;
        if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) vx -= 1;
        if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) vx += 1;
        if (vx === 0 && vz === 0) {
          const [gx, gz] = this.readGamepadMove();
          vx = gx;
          vz = gz;
        }
        if (vx !== 0 || vz !== 0) {
          const len = Math.hypot(vx, vz);
          this.world.moveWitch(vx / len * moveSpeed, vz / len * moveSpeed, dt);
          isMoving = true;
        } else if (this.walkTarget) {
          const dx = this.walkTarget.x - this.world.witchRoot.position.x;
          const dz = this.walkTarget.z - this.world.witchRoot.position.z;
          const dist = Math.hypot(dx, dz);
          const stopDist = this.pendingInteractSpotId ? 2.15 : this.pendingInteractStallId || this.pendingInteractRoyalty || this.pendingInteractWinterDoor ? 0.95 : 0.25;
          if (dist <= stopDist) {
            const spotToOpen = this.pendingInteractSpotId;
            const stallToOpen = this.pendingInteractStallId;
            const royalToOpen = this.pendingInteractRoyalty;
            const doorToOpen = this.pendingInteractWinterDoor;
            this.walkTarget = null;
            this.pendingInteractSpotId = null;
            this.pendingInteractStallId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
            this.world.moveWitch(0, 0, dt);
            if (spotToOpen) this.interactWithSpot(spotToOpen);
            else if (stallToOpen) this.openStall(stallToOpen);
            else if (royalToOpen) this.openRoyalDialogue();
            else if (doorToOpen) this.travelTo(doorToOpen === "to_winter" ? "winter" : "christmas");
          } else {
            this.world.moveWitch(dx / dist * moveSpeed, dz / dist * moveSpeed, dt);
            isMoving = true;
          }
        } else {
          this.world.moveWitch(0, 0, dt);
        }
      }
      const movedDist = Math.hypot(
        this.world.witchRoot.position.x - prevX,
        this.world.witchRoot.position.z - prevZ
      );
      if (isMoving && movedDist > 2e-3) {
        const inWinter = this.world.currentEnv === "winter";
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.footstepTimer = inWinter ? 0.36 : 0.3;
          if (inWinter) {
            this.audio.playSfx("snow_footstep", 0.62);
          } else {
            this.audio.playSfx("footstep", 0.45);
          }
        }
      } else {
        this.footstepTimer = 0.08;
      }
      if (this.inMarket) {
        this.nearbySpot = null;
        this.nearbyRoyalty = false;
        this.nearbyWinterDoor = null;
        this.world.setRoyaltyHighlighted(false);
        this.nearbyStall = this.world.findNearestMarketStall(2.45);
        this.world.setHighlightedStall(this.nearbyStall?.id ?? null);
        this.ui.setNearbyStallPrompt(this.nearbyStall);
      } else {
        this.nearbyStall = null;
        this.world.setHighlightedStall(null);
        this.nearbyRoyalty = this.world.isNearRoyalty(2.45);
        this.world.setRoyaltyHighlighted(this.nearbyRoyalty);
        this.nearbyWinterDoor = this.world.getNearWinterDoor(2.35);
        const prevNearbyId = this.nearbySpot?.id ?? null;
        this.nearbySpot = this.world.findNearestActiveSpot(2.65);
        if (this.nearbySpot && this.nearbySpot.id !== prevNearbyId && this.pendingInteractSpotId !== this.nearbySpot.id) {
          const active = this.activeMonsters.find((m) => m.spotId === this.nearbySpot?.id);
          if (active) {
            this.handleMonsterReveal(this.nearbySpot.id, active.speciesId, 0.82);
          }
        }
        if (this.nearbyRoyalty) {
          this.ui.setNearbyRoyaltyPrompt(true);
        } else if (this.nearbyWinterDoor) {
          this.ui.setNearbyWinterDoorPrompt(this.nearbyWinterDoor);
        } else {
          this.ui.setNearbyPrompt(this.nearbySpot);
        }
      }
    } else {
      this.footstepTimer = 0.08;
      this.world.moveWitch(0, 0, dt);
      this.ui.setNearbyPrompt(null);
    }
    this.world.update(dt, this.screen === "title");
    this.syncWindowHandle();
  }
  registerWindowHandle() {
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.totalCaught,
        coins: this.save.coins,
        lives: 3,
        level: this.save.currentLevel,
        env: this.world.currentEnv,
        bagCount: this.save.caughtMonsters.length,
        masteredCount: this.save.masteredWords.length,
        winterPhase: this.getWinterPhase(),
        winterLearnedCount: (this.save.winterLearnedWords ?? []).length,
        winterMasteredCount: 0,
        firstPerson: this.world.isFirstPerson(),
        activeMonsters: this.activeMonsters,
        nearbyStall: null,
        nearbyRoyalty: false,
        player: { x: 0, y: 0, z: 0 },
        modalOpen: null
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const fixedDt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(fixedDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      setLevel: (level) => this.setLevel(level),
      enterMarket: () => this.enterMarket(),
      exitMarket: () => this.exitMarket(),
      openMap: () => this.openMap(),
      travelTo: (loc) => this.travelTo(loc),
      moveToMonster: (spotId) => {
        if (this.inMarket) this.exitMarket();
        const targetId = spotId ?? this.activeMonsters[0]?.spotId;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(5.2, pos.z + 1.65));
        this.nearbySpot = this.world.findNearestActiveSpot(3);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      moveToFamily: (spotId) => {
        if (this.world.currentEnv !== "christmas") this.travelTo("christmas");
        const xmasSpots = VOCAB_SPOTS.filter((s) => s.env === "christmas");
        const targetId = spotId ?? xmasSpots[0]?.id;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(5, pos.z + 1.45));
        this.nearbySpot = this.world.findNearestActiveSpot(3);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      moveToWinterSpot: (spotId) => {
        if (this.world.currentEnv !== "winter") this.travelTo("winter");
        const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
        const targetId = spotId ?? winterSpots[0]?.id;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(9.5, pos.z + 2.15));
        this.world.lookAtWorldPoint(pos.x, 1.25, pos.z);
        this.nearbySpot = this.world.findNearestActiveSpot(3.4);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      learnWinterWord: (spotId) => this.learnWinterWord(spotId),
      startWinterSpellPhase: () => this.startWinterSpellPhase(),
      moveToStall: (stallId) => {
        if (!this.inMarket) this.enterMarket();
        const pos = this.world.getStallInteractPosition(stallId);
        if (!pos) return false;
        this.world.witchRoot.position.set(pos.x, 0, pos.z);
        this.nearbyStall = this.world.findNearestMarketStall(2.8);
        this.world.setHighlightedStall(this.nearbyStall?.id ?? null);
        this.ui.setNearbyStallPrompt(this.nearbyStall);
        this.syncWindowHandle();
        return true;
      },
      moveToRoyalty: () => {
        if (this.world.currentEnv !== "castle") this.setLevel(3);
        const pos = this.world.getRoyaltyInteractPosition();
        this.world.witchRoot.position.set(pos.x, 0, pos.z);
        this.nearbyRoyalty = true;
        this.world.setRoyaltyHighlighted(true);
        this.ui.setNearbyRoyaltyPrompt(true);
        this.syncWindowHandle();
        return true;
      },
      openRoyalDialogue: () => this.openRoyalDialogue(),
      reportToRoyalty: (areaId) => this.reportToRoyalty(areaId),
      submitRoyalWord: (word) => this.submitRoyalWord(word),
      openStall: (stallId) => this.openStall(stallId),
      openSpellFor: (spotId) => this.interactWithSpot(spotId),
      submitSpell: (word) => this.submitSpell(word),
      sellAllMonsters: () => this.sellAllMonsters(),
      buyShopItem: (itemId) => this.buyShopItem(itemId),
      exportSaveCode: () => this.exportSaveCode(),
      importSaveCode: (code) => this.importSaveCode(code),
      openBag: () => this.ui.openBag(),
      openShop: (tab) => {
        if (!this.inMarket) this.enterMarket();
        this.openStall(tab ?? "home");
      },
      openSaveModal: () => this.ui.openSaveModal(),
      speakCurrentWord: () => this.speakCurrentWord(true)
    };
  }
  syncWindowHandle() {
    if (!window.game) return;
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === "winter");
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.totalCaught;
    window.game.state.coins = this.save.coins;
    window.game.state.level = this.save.currentLevel;
    window.game.state.env = this.world.currentEnv;
    window.game.state.bagCount = this.save.caughtMonsters.length;
    window.game.state.masteredCount = this.save.masteredWords.length;
    window.game.state.winterPhase = this.getWinterPhase();
    window.game.state.winterLearnedCount = winterSpots.filter(
      (s) => (this.save.winterLearnedWords ?? []).includes(s.id)
    ).length;
    window.game.state.winterMasteredCount = winterSpots.filter(
      (s) => this.save.masteredWords.includes(s.id)
    ).length;
    window.game.state.firstPerson = this.world.isFirstPerson();
    window.game.state.activeMonsters = this.activeMonsters.map((m) => ({ ...m }));
    window.game.state.nearbyStall = this.nearbyStall?.id ?? null;
    window.game.state.nearbyRoyalty = this.nearbyRoyalty;
    window.game.state.player = {
      x: Math.round(this.world.witchRoot.position.x * 100) / 100,
      y: Math.round(this.world.witchRoot.position.y * 100) / 100,
      z: Math.round(this.world.witchRoot.position.z * 100) / 100
    };
    window.game.state.modalOpen = this.ui.getActiveModal();
    window.game.state.bgm = this.audio.getBgmState();
    window.game.state.winterSfx = this.audio.getWinterSfxDebug();
  }
};
var canvas = document.getElementById("game-canvas");
new WitchVocabGame(canvas);
