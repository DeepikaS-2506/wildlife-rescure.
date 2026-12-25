const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const canvasWrap = document.getElementById("canvasWrap");

const state = {
  keys: {},
  rescued: 0,
  litter: 0,
  gateRepaired: false,
  score: 0,
  seconds: 480,
  selectedItem: "scanner",
  paused: false,
  collectedKits: [],
  collisionToastAt: 0,
  routeUpdatedAt: 0,
  routeWarningAt: 0,
  routePath: [],
  routeAnimal: null,
  tutorialStage: "move",
  tutorialActive: true,
  tutorialComplete: false,
  tutorialMovedFromStart: false,
  safeCheckpoints: [
    { x: 300, y: 550, label: "Rescue Station" },
    { x: 735, y: 390, label: "Safe Bridge" },
    { x: 1050, y: 500, label: "East Meadow" },
  ],
  player: {
    x: 300,
    y: 550,
    r: 18,
    facing: "right",
    moving: false,
    step: 0,
  },
  lastFrameTime: null,
};
window.wildlifeRescueState = state;

const safeBridge = {
  left: 677,
  right: 793,
  top: 220,
  bottom: 560,
  centerX: 735,
};

const fallenLogs = [
];

const rockObstacles = [
  { x: 990, y: 350, r: 14 },
];

const bushObstacles = [
];

const animals = [
  { x: 420, y: 240, type: "deer", label: "Injured fawn", icon: "D", rescueRange: 48, rescued: false, kitGiven: false, injury: "Bent foreleg" },
  { x: 825, y: 175, type: "bird", label: "Injured sparrow", icon: "B", rescueRange: 42, rescued: false, kitGiven: false, injury: "Wing injury" },
  { x: 1050, y: 500, type: "fox", label: "Red fox kit", icon: "F", rescueRange: 42, rescued: false, kitGiven: false, injury: "Litter snag" },
  { x: 330, y: 580, type: "rabbit", label: "Cottontail", icon: "R", rescueRange: 48, rescued: false, kitGiven: false, injury: "Small paw wound", starter: true },
];

const litter = [
  { x: 420, y: 300 }, { x: 530, y: 175 }, { x: 760, y: 400 },
  { x: 940, y: 260 }, { x: 1130, y: 610 }, { x: 600, y: 650 },
];
const litterState = litter.map(() => false);

const firstAidKits = [
  { x: 390, y: 260, animalType: "deer", collected: false, label: "Fawn first-aid kit" },
  { x: 790, y: 195, animalType: "bird", collected: false, label: "Bird care kit" },
  { x: 1015, y: 520, animalType: "fox", collected: false, label: "Wildlife first-aid kit" },
  { x: 300, y: 610, animalType: "rabbit", collected: false, label: "Rabbit care kit" },
];

const riverLetter = {
  x: 820,
  y: 620,
  collected: false,
  label: "Forest rescue letter",
};

const trees = [
  [95,105,54],[210,92,45],[315,70,48],[430,95,52],[550,65,43],[650,112,50],
  [775,78,48],[890,105,55],[1010,75,44],[1160,115,52],[1210,220,44],
  [1180,340,48],[1090,420,42],[1200,565,55],[1060,655,48],[940,650,44],
  [690,680,44],[560,620,48],[400,650,52],[280,620,44],
  [130,560,52],[72,420,48],[78,280,50],[180,360,42],[300,300,48],
];

function resizeCanvas() {
  const rect = canvasWrap.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
}

function roundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function ellipse(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

function drawGround() {
  const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
  gradient.addColorStop(0, "#94b66a");
  gradient.addColorStop(.55, "#82aa60");
  gradient.addColorStop(1, "#739b55");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);

  ctx.globalAlpha = .13;
  ctx.fillStyle = "#d7dda3";
  for (let y = 20; y < 720; y += 28) {
    for (let x = (y % 56); x < 1280; x += 56) {
      ellipse(ctx, x, y, 3, 8, "#d7dda3");
    }
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#b18e56";
  ctx.lineWidth = 42;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(25, 540);
  ctx.bezierCurveTo(240, 500, 220, 390, 420, 395);
  ctx.bezierCurveTo(610, 400, 620, 500, 820, 505);
  ctx.bezierCurveTo(1030, 510, 1080, 430, 1240, 390);
  ctx.stroke();
  ctx.strokeStyle = "#d0b777";
  ctx.lineWidth = 32;
  ctx.stroke();

  ctx.strokeStyle = "#9d8252";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(25, 540);
  ctx.bezierCurveTo(240, 500, 220, 390, 420, 395);
  ctx.bezierCurveTo(610, 400, 620, 500, 820, 505);
  ctx.bezierCurveTo(1030, 510, 1080, 430, 1240, 390);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawSafePath() {
  const points = [
    { x: 300, y: 550 },
    { x: 500, y: 520 },
    { x: 735, y: 300 },
    { x: 735, y: 390 },
    { x: 735, y: 520 },
    { x: 900, y: 520 },
    { x: 1050, y: 500 },
  ];

  ctx.save();
  ctx.strokeStyle = "#fff5b0";
  ctx.shadowColor = "#fff3a0";
  ctx.shadowBlur = 18;
  ctx.lineWidth = 38;
  ctx.strokeStyle = "#fff59a";
  ctx.lineWidth = 28;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
  ctx.stroke();

  ctx.strokeStyle = "rgba(157,130,82,.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 12]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.translate(735, 390);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#55724e";
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-6, -12);
  ctx.lineTo(-6, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const pulse = 18 + Math.sin(performance.now() / 240) * 4;
  ctx.fillStyle = "rgba(247,247,225,.95)";
  ctx.strokeStyle = "#55724e";
  ctx.lineWidth = 2;
  ctx.font = "bold 8px sans-serif";
  ctx.textAlign = "center";
  state.safeCheckpoints.forEach((checkpoint, index) => {
    ctx.beginPath();
    ctx.arc(checkpoint.x, checkpoint.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,244,154,.88)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(checkpoint.x, checkpoint.y, 18, 0, Math.PI * 2);
    ctx.strokeStyle = "#55724e";
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#15392d";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText(String(index + 1), checkpoint.x, checkpoint.y + 3);
    ctx.fillStyle = "#31513a";
    ctx.fillText(checkpoint.label, checkpoint.x, checkpoint.y + 28);
    ctx.fillStyle = "rgba(247,247,225,.95)";
    ctx.fillStyle = "rgba(247,247,225,.95)";
  });
  ctx.restore();
}

function drawRiver() {
  ctx.beginPath();
  ctx.moveTo(590, -20);
  ctx.bezierCurveTo(500, 150, 710, 220, 610, 390);
  ctx.bezierCurveTo(530, 540, 670, 650, 620, 740);
  ctx.lineTo(780, 740);
  ctx.bezierCurveTo(820, 590, 680, 520, 760, 360);
  ctx.bezierCurveTo(850, 180, 650, 100, 730, -20);
  ctx.closePath();
  ctx.fillStyle = "#74aeb1";
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(207,235,217,.65)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    const y = i * 58 - 20;
    ctx.moveTo(520 + (i % 3) * 25, y);
    ctx.bezierCurveTo(620, y - 12, 700, y + 18, 780 - (i % 2) * 20, y + 5);
    ctx.stroke();
  }
  ctx.restore();

}

function drawBush(x, y, scale = 1) {
  ctx.fillStyle = "#5d8548";
  ellipse(ctx, x, y, 26 * scale, 18 * scale, "#5d8548");
  ellipse(ctx, x - 18 * scale, y + 5 * scale, 19 * scale, 16 * scale, "#668f4e");
  ellipse(ctx, x + 18 * scale, y + 5 * scale, 20 * scale, 17 * scale, "#507b43");
  ellipse(ctx, x - 4 * scale, y - 12 * scale, 18 * scale, 16 * scale, "#739d53");
  ctx.fillStyle = "#a8b875";
  for (let i = -2; i <= 2; i++) ellipse(ctx, x + i * 7 * scale, y - 10 * scale, 2 * scale, 2 * scale, "#b4c37e");
}

function drawTree(x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(45,75,41,.18)";
  ellipse(ctx, 12, size * .82, size * .72, size * .22, "rgba(45,75,41,.18)");
  ctx.fillStyle = "#69533a";
  roundedRect(ctx, -9, -8, 18, size * .76, 7);
  ctx.fill();
  ctx.strokeStyle = "#4e3d2b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size * .35);
  ctx.lineTo(-16, size * .12);
  ctx.moveTo(3, size * .25);
  ctx.lineTo(19, size * .02);
  ctx.stroke();
  ellipse(ctx, 0, -size * .12, size * .62, size * .68, "#3e7043");
  ellipse(ctx, -size * .38, 4, size * .46, size * .48, "#4d7e43");
  ellipse(ctx, size * .38, 2, size * .45, size * .49, "#56884a");
  ellipse(ctx, -size * .12, -size * .42, size * .48, size * .44, "#659552");
  ellipse(ctx, size * .18, -size * .32, size * .38, size * .38, "#6a9955");
  ctx.fillStyle = "rgba(190,205,130,.32)";
  ellipse(ctx, -size * .22, -size * .42, size * .16, size * .09, "rgba(190,205,130,.32)");
  ctx.restore();
}

function drawForestBridge() {
  ctx.save();
  ctx.translate(safeBridge.centerX, 390);
  ctx.fillStyle = "#a98658";
  roundedRect(ctx, -58, -150, 116, 300, 18);
  ctx.fill();
  ctx.strokeStyle = "#d7b778";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "#80613f";
  ctx.lineWidth = 3;
  for (let y = -130; y <= 130; y += 20) {
    ctx.beginPath();
    ctx.moveTo(-56, y);
    ctx.lineTo(56, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#72593e";
  ctx.fillRect(-64, -150, 128, 10);
  ctx.fillRect(-64, 140, 128, 10);
  ctx.restore();

  ctx.fillStyle = "#55724e";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SAFE BRIDGE", 735, 390);

  ctx.fillStyle = "#dfe9c9";
  ctx.strokeStyle = "#55724e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(735, 500, 14, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#55724e";
  ctx.font = "bold 8px sans-serif";
  ctx.fillText("ONE SAFE CROSSING", 735, 527);
}

function drawFirstAidKits() {
  firstAidKits.forEach((kit) => {
    if (kit.collected) return;
    ctx.save();
    ctx.translate(kit.x, kit.y);
    ctx.fillStyle = "rgba(46,78,47,.18)";
    ellipse(ctx, 0, 16, 17, 6, "rgba(46,78,47,.18)");
    ctx.fillStyle = "#f4efcf";
    roundedRect(ctx, -16, -10, 32, 24, 5);
    ctx.fill();
    ctx.strokeStyle = "#9b4f43";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#b85f50";
    ctx.fillRect(-4, -7, 8, 18);
    ctx.fillRect(-9, -2, 18, 8);
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KIT", 0, 26);
    ctx.restore();
  });
}

function drawRiverLetter() {
  if (riverLetter.collected) return;
  ctx.save();
  ctx.translate(riverLetter.x, riverLetter.y);
  ctx.fillStyle = "rgba(46,78,47,.18)";
  ellipse(ctx, 0, 14, 18, 6, "rgba(46,78,47,.18)");
  ctx.fillStyle = "#fff4c9";
  ctx.strokeStyle = "#55724e";
  ctx.lineWidth = 3;
  roundedRect(ctx, -17, -12, 34, 24, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#b18b55";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -8); ctx.lineTo(0, 2); ctx.lineTo(12, -8);
  ctx.moveTo(-12, 8); ctx.lineTo(-5, 2);
  ctx.moveTo(12, 8); ctx.lineTo(5, 2);
  ctx.stroke();
  ctx.fillStyle = "#31513a";
  ctx.font = "bold 8px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LETTER", 0, 26);
  ctx.restore();
}

function drawRocks() {
  rockObstacles
    .forEach(({ x, y, r }) => {
      ctx.beginPath();
      ctx.moveTo(x-r, y);
      ctx.lineTo(x-r*.6, y-r*.65);
      ctx.lineTo(x+r*.2, y-r*.75);
      ctx.lineTo(x+r, y-r*.1);
      ctx.lineTo(x+r*.7, y+r*.5);
      ctx.closePath();
      ctx.fillStyle = "#7e806c";
      ctx.fill();
      ctx.strokeStyle = "#a0a18a";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
}

function drawDangerZones() {
  ctx.save();
  ctx.strokeStyle = "rgba(191,112,80,.58)";
  ctx.fillStyle = "rgba(198,118,82,.12)";
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.ellipse(640, 315, 58, 42, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(660, 424, 54, 54, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "rgba(119,67,51,.82)";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DANGEROUS WATER", 680, 278);
}

function drawFallenLogs() {
  fallenLogs.forEach(log => {
    ctx.save();
    ctx.translate(log.x, log.y);
    ctx.rotate(log.angle);
    ctx.fillStyle = "rgba(69,78,47,.2)";
    ctx.beginPath();
    ctx.ellipse(8, 14, log.length * .5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#75583a";
    roundedRect(ctx, -log.length / 2, -8, log.length, 16, 8);
    ctx.fill();
    ctx.strokeStyle = "#9d7a50";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#a58a61";
    ellipse(ctx, log.length / 2, 0, 9, 9, "#a58a61");
    ctx.strokeStyle = "#71583d";
    ctx.beginPath();
    ctx.arc(log.length / 2, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
}

function drawPicnic() {
  ctx.fillStyle = "#ad8758";
  roundedRect(ctx, 975, 72, 120, 15, 5); ctx.fill();
  ctx.fillStyle = "#72593e";
  roundedRect(ctx, 990, 87, 12, 42, 3); ctx.fill();
  roundedRect(ctx, 1068, 87, 12, 42, 3); ctx.fill();
  ctx.fillStyle = "#d4bc7c";
  ctx.fillRect(995, 55, 82, 18);
  ctx.fillStyle = "#eee0ab";
  ctx.fillRect(1003, 59, 66, 10);

  ctx.strokeStyle = "#6d5a42";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(920, 130); ctx.bezierCurveTo(930, 95, 950, 75, 970, 58);
  ctx.stroke();
  ctx.strokeStyle = "#8a7758";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(920,130); ctx.lineTo(908,155);
  ctx.stroke();
}

function drawGate() {
  const y = 480;
  ctx.fillStyle = "#5f6348";
  ctx.fillRect(730, y - 22, 10, 70);
  ctx.fillRect(810, y - 22, 10, 70);
  ctx.fillStyle = state.gateRepaired ? "#8e7d58" : "#6f654d";
  ctx.fillRect(738, y + 8, 74, 8);
  ctx.fillRect(738, y + 32, 74, 8);
  ctx.strokeStyle = state.gateRepaired ? "#c1a96d" : "#9a7d58";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(740,y); ctx.lineTo(808,y+48);
  ctx.moveTo(808,y); ctx.lineTo(740,y+48);
  ctx.stroke();
  ctx.fillStyle = state.gateRepaired ? "#55784a" : "#9e5e4f";
  ellipse(ctx, 774, y - 28, 16, 16, ctx.fillStyle);
  ctx.fillStyle = "#f4efcb";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.gateRepaired ? "✓" : "!", 774, y - 23);
}

function drawStation() {
  ctx.fillStyle = "#4a5f45";
  ellipse(ctx, 155, 590, 72, 24, "rgba(43,72,43,.18)");
  ctx.fillStyle = "#d9d2a7";
  roundedRect(ctx, 100, 500, 115, 92, 8); ctx.fill();
  ctx.fillStyle = "#efead0";
  ctx.fillRect(108, 512, 99, 72);
  ctx.fillStyle = "#526b54";
  ctx.fillRect(118, 532, 35, 52);
  ctx.fillStyle = "#86b7b2";
  ctx.fillRect(122, 538, 27, 33);
  ctx.fillStyle = "#f0e7bd";
  ctx.beginPath();
  ctx.moveTo(92,510); ctx.lineTo(223,510); ctx.lineTo(206,480); ctx.lineTo(110,480); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#738756";
  ctx.beginPath();
  ctx.moveTo(92,510); ctx.lineTo(223,510); ctx.lineTo(206,480); ctx.lineTo(110,480); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#dce8cb";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RESCUE", 158, 498);
  ctx.fillStyle = "#799269";
  ctx.fillRect(166, 570, 30, 14);
}

function drawAnimal(animal) {
  ctx.save();
  ctx.translate(animal.x, animal.y);
  ellipse(ctx, 0, 17, 18, 7, "rgba(48,70,42,.18)");

  if (animal.type === "deer") {
    ctx.fillStyle = "#ad7a4e";
    ctx.beginPath();
    ctx.ellipse(-2, 4, 21, 12, -.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(19, -10, 8, 5, -.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c99562";
    ctx.beginPath();
    ctx.ellipse(23, -17, 7, 10, -.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#725137";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-15, 12); ctx.lineTo(-17, 24);
    ctx.moveTo(-5, 13); ctx.lineTo(-7, 24);
    ctx.moveTo(10, 12); ctx.lineTo(16, 23);
    ctx.moveTo(19, 7); ctx.lineTo(20, 18);
    ctx.stroke();
    ctx.strokeStyle = "#7e5a3d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20,-25); ctx.quadraticCurveTo(16,-34,18,-40);
    ctx.moveTo(25,-24); ctx.quadraticCurveTo(30,-34,28,-38);
    ctx.stroke();
    ctx.fillStyle = "#eadcc0";
    ellipse(ctx, 26, -16, 3, 2, "#eadcc0");
    ctx.fillStyle = "#f4e9c9";
    ctx.beginPath(); ctx.arc(26,-20,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#eee0c1";
    ctx.beginPath(); ctx.moveTo(17,-22); ctx.lineTo(13,-29); ctx.lineTo(20,-25); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(27,-23); ctx.lineTo(31,-29); ctx.lineTo(29,-20); ctx.closePath(); ctx.fill();
    ellipse(ctx, -6, 22, 5, 3, "#eee9d2");
  } else if (animal.type === "rabbit") {
    ctx.fillStyle = "#9d8d68";
    ellipse(ctx, -3, 6, 18, 12, "#9d8d68");
    ellipse(ctx, 12, -4, 9, 8, "#b4a47c");
    ctx.beginPath(); ctx.ellipse(10,-20,4,12,-.12,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17,-18,4,11,.12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#d7a7a0";
    ellipse(ctx, 11,-21,1.5,7,"#d7a7a0");
    ellipse(ctx, 18,-19,1.5,6,"#d7a7a0");
    ellipse(ctx, -18, 4, 8, 6, "#ddd4b2");
    ctx.fillStyle = "#6f6047";
    ellipse(ctx, 16,-5,1.2,1.2,"#6f6047");
    ctx.fillStyle = "#eadfd1";
    ellipse(ctx, 21,-3,2,1.5,"#eadfd1");
    ellipse(ctx, 8, 17, 5, 3, "#eee8d6");
  } else if (animal.type === "bird") {
    ctx.fillStyle = "#72785d";
    ellipse(ctx, 0, 3, 15, 10, "#72785d");
    ctx.fillStyle = "#a0a17a";
    ellipse(ctx, -5, 0, 10, 7, "#a0a17a");
    ctx.fillStyle = "#777c5f";
    ellipse(ctx, 10, -5, 9, 8, "#777c5f");
    ctx.fillStyle = "#d6a458";
    ctx.beginPath(); ctx.moveTo(17,-5); ctx.lineTo(25,-2); ctx.lineTo(17,1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5d604b";
    ellipse(ctx, 12,-7,1.2,1.2,"#5d604b");
    ctx.strokeStyle = "#b8b38d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2,8); ctx.lineTo(-8,17);
    ctx.moveTo(5,8); ctx.lineTo(10,16);
    ctx.stroke();
    ctx.strokeStyle = "#d4bc83";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2,-5); ctx.quadraticCurveTo(-16,-17,-10,-28);
    ctx.stroke();
  } else if (animal.type === "fox") {
    ctx.fillStyle = "#b66e43";
    ellipse(ctx, -3, 5, 19, 11, "#b66e43");
    ctx.fillStyle = "#cd7a48";
    ellipse(ctx, 14,-7,10,9,"#cd7a48");
    ctx.beginPath(); ctx.moveTo(7,-13); ctx.lineTo(5,-25); ctx.lineTo(13,-16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(17,-15); ctx.lineTo(22,-24); ctx.lineTo(21,-10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b3d2d";
    ellipse(ctx, 23,-7,2,2,"#6b3d2d");
    ctx.fillStyle = "#eee2bd";
    ellipse(ctx, 20,-2,5,3,"#eee2bd");
    ellipse(ctx, -18,6,10,7,"#b66e43");
    ctx.fillStyle = "#edc9a2";
    ellipse(ctx, 15,-1,3,2,"#edc9a2");
    ctx.strokeStyle = "#7c4b35";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15,13); ctx.lineTo(-16,23);
    ctx.moveTo(10,13); ctx.lineTo(12,22);
    ctx.stroke();
  }
  ctx.restore();

  if (animal.rescued) {
    ctx.save();
    ctx.translate(animal.x, animal.y - 40);
    ctx.fillStyle = "#c65f54";
    ctx.strokeStyle = "#fff4ca";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-18, 0, -12, -16, 0, -7);
    ctx.bezierCurveTo(12, -16, 18, 0, 0, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff3c9";
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RESCUED", 0, 26);
    ctx.restore();
    return;
  }

  const pulse = 2 + Math.sin(performance.now() / 220) * 2;
  ctx.beginPath();
  ctx.arc(animal.x, animal.y - 12, 29 + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(239,183,82,.95)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#c96b4a";
  ctx.strokeStyle = "#fff2ce";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(animal.x - 22, animal.y - 29, 11, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff8df";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", animal.x - 22, animal.y - 30);

  ctx.fillStyle = "rgba(23,55,44,.88)";
  roundedRect(ctx, animal.x - 48, animal.y + 30, 96, 20, 10);
  ctx.fill();
  ctx.fillStyle = "#fff8dc";
  ctx.font = "bold 9px sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(animal.injury, animal.x, animal.y + 40);
}

function drawLitter() {
  litter.forEach((item, i) => {
    if (litterState[i]) return;
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(i * .7);
    ctx.fillStyle = i % 2 ? "#dbe3cf" : "#b9c6b1";
    ctx.fillRect(-8, -6, 16, 10);
    ctx.strokeStyle = "#7e8d78";
    ctx.strokeRect(-8, -6, 16, 10);
    ctx.restore();
  });
}

function drawPlayer() {
  const p = state.player;
  const walk = p.moving ? Math.sin(p.step) : 0;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing === "left" ? -1 : 1, 1);

  ellipse(ctx, 0, 21, 18, 7, "rgba(42,70,42,.22)");

  ctx.strokeStyle = "#5a4432";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-7, 10);
  ctx.lineTo(-8 + walk * 4, 21);
  ctx.moveTo(7, 10);
  ctx.lineTo(8 - walk * 4, 21);
  ctx.stroke();

  ctx.fillStyle = "#3f4f34";
  ctx.beginPath();
  ctx.ellipse(-8 + walk * 4, 23, 5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - walk * 4, 23, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d8cba0";
  ctx.beginPath();
  ctx.moveTo(-13, 2);
  ctx.quadraticCurveTo(-10, -12, 0, -14);
  ctx.quadraticCurveTo(10, -12, 13, 2);
  ctx.lineTo(10, 14);
  ctx.quadraticCurveTo(0, 18, -10, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#557b50";
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-5, -12);
  ctx.lineTo(5, -12);
  ctx.lineTo(11, 0);
  ctx.lineTo(8, 12);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#aab76d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, 2); ctx.lineTo(8, 2);
  ctx.moveTo(0, -9); ctx.lineTo(0, 11);
  ctx.stroke();

  ctx.fillStyle = "#c99562";
  ctx.beginPath();
  ctx.arc(0, -19, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6d8a4d";
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.quadraticCurveTo(-10, -32, 0, -34);
  ctx.quadraticCurveTo(10, -32, 12, -22);
  ctx.lineTo(15, -20);
  ctx.quadraticCurveTo(0, -16, -15, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-9, -23, 18, 4);
  ctx.fillStyle = "#4f693f";
  ctx.fillRect(-2, -33, 4, 10);

  ctx.fillStyle = "#31513a";
  if (p.facing === "left" || p.facing === "right") {
    ellipse(ctx, 4, -20, 1.2, 1.2, "#31513a");
    ctx.fillStyle = "#efdfad";
    ctx.beginPath();
    ctx.moveTo(8, -18);
    ctx.lineTo(13, -16);
    ctx.lineTo(8, -14);
    ctx.closePath();
    ctx.fill();
  } else if (p.facing === "down") {
    ellipse(ctx, -3, -19, 1.2, 1.2, "#31513a");
    ellipse(ctx, 3, -19, 1.2, 1.2, "#31513a");
    ctx.fillStyle = "#efdfad";
    ellipse(ctx, 0, -15, 3.5, 2, "#efdfad");
  } else {
    ctx.fillStyle = "#4d5d3d";
    ctx.beginPath();
    ctx.ellipse(0, 3, 16, 19, 0, Math.PI * .08, Math.PI * .92);
    ctx.fill();
  }
  ctx.restore();

  const nearest = nearestAnimal();
  const nearTarget = (nearest && nearest.d < nearest.a.rescueRange) ||
    litter.some((item, i) => !litterState[i] && Math.hypot(p.x - item.x, p.y - item.y) < 40) ||
    (!state.gateRepaired && Math.hypot(p.x - 774, p.y - 470) < 65);

  if (nearTarget) {
    ctx.fillStyle = "rgba(255,248,203,.96)";
    ctx.strokeStyle = "#55724e";
    ctx.lineWidth = 2;
    roundedRect(ctx, p.x - 18, p.y - 58, 36, 18, 9);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#31513a";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("E", p.x, p.y - 45);
  }

  ctx.fillStyle = "rgba(23,55,44,.82)";
  roundedRect(ctx, p.x - 28, p.y + 32, 56, 16, 8);
  ctx.fill();
  ctx.fillStyle = "#fff8dc";
  ctx.font = "bold 8px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RANGER", p.x, p.y + 43);
}

function drawFlowers() {
  const flowers = [[260,140,"#e8cf75"],[285,165,"#c8b0cc"],[480,610,"#e4dcb1"],[880,610,"#d9b8c5"],
    [1080,180,"#e8cf75"],[1150,450,"#d7b7cf"],[220,330,"#ead58b"],[890,340,"#e5dfb3"]];
  flowers.forEach(([x,y,c]) => {
    for (let i = 0; i < 3; i++) ellipse(ctx, x + i*7, y + (i%2)*5, 3, 3, c);
  });
}

function drawForestDecorations() {
  const plants = [
    [185,260,"fern"], [470,330,"fern"], [920,240,"mushroom"], [1085,650,"fern"],
    [540,580,"flowers"], [830,640,"flowers"], [205,650,"mushroom"], [1040,430,"fern"],
  ];
  plants.forEach(([x,y,type]) => {
    ctx.save();
    ctx.translate(x,y);
    if (type === "fern") {
      ctx.strokeStyle = "#557a48";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      [-18,-9,0,9,18].forEach((offset, i) => {
        ctx.beginPath();
        ctx.moveTo(0,16);
        ctx.quadraticCurveTo(offset*.35,-2,offset,-14-i*1.2);
        ctx.stroke();
      });
    } else if (type === "mushroom") {
      ctx.fillStyle = "#ede1c1";
      ctx.fillRect(-4,-2,8,16);
      ellipse(ctx,0,-5,13,7,"#b56a52");
      ellipse(ctx,-4,-7,3,2,"#eadab0");
    } else {
      [["#e8cf75", -10],["#c8b0cc",0],["#dba0a0",10]].forEach(([color,offset]) => {
        ctx.strokeStyle = "#557a48";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(offset,12); ctx.lineTo(offset,0); ctx.stroke();
        ellipse(ctx,offset,-2,4,4,color);
      });
    }
    ctx.restore();
  });
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  drawGround();
  drawSafePath();
  drawRiver();
  drawForestBridge();
  drawDangerZones();
  drawPicnic();
  drawStation();
  drawRocks();
  drawFallenLogs();
  drawBush(260, 230, .9); drawBush(500, 270, .75);
  drawBush(1000, 610, .7); drawBush(380, 600, .7); drawBush(1100, 220, .8);
  drawFlowers();
  drawForestDecorations();
  trees.forEach(([x,y,s]) => drawTree(x,y,s));
  drawGate();
  drawLitter();
  drawFirstAidKits();
  drawRiverLetter();
  animals.forEach(drawAnimal);
  drawSafeRoute();
  drawPlayer();
}

function riverBounds(y) {
  if (y < 220) {
    const t = Math.max(0, y) / 220;
    return { left: 590 - t * 90, right: 730 - t * 80 };
  }
  if (y < 390) {
    const t = (y - 220) / 170;
    return { left: 500 + t * 210, right: 650 + t * 110 };
  }
  const t = Math.min(1, (y - 390) / 350);
  return { left: 610 - t * 80, right: 760 + t * 20 };
}

function onSafeBridge(x, y) {
  return x >= safeBridge.left &&
    x <= safeBridge.right &&
    y >= safeBridge.top &&
    y <= safeBridge.bottom;
}

function isTerrainBlocked(x, y, radius = 18) {
  if (Math.hypot(x - 420, y - 300) < 60 + radius) {
    return false;
  }

  const bounds = riverBounds(y);
  if (x + radius > bounds.left && x - radius < bounds.right && !onSafeBridge(x, y)) {
    return true;
  }

  if (riverLetter && Math.hypot(x - riverLetter.x, y - riverLetter.y) < 100 + radius) {
    return false;
  }

  if (rockObstacles.some(rock => Math.hypot(x - rock.x, y - rock.y) < rock.r + radius * .55)) {
    return true;
  }

  if (bushObstacles.some(bush =>
    ((x - bush.x) / (bush.rx + radius * .65)) ** 2 +
    ((y - bush.y) / (bush.ry + radius * .65)) ** 2 < 1
  )) {
    return true;
  }

  if (trees.some(([treeX, treeY, size]) =>
    !((treeX === 690 && treeY === 680) || (treeX === 820 && treeY === 620)) &&
    Math.hypot(x - treeX, y - (treeY - size * .12)) < size * .58 + radius * .62
  )) {
    return true;
  }

  if (fallenLogs.some(log => {
    const ca = Math.cos(-log.angle);
    const sa = Math.sin(-log.angle);
    const dx = x - log.x;
    const dy = y - log.y;
    const localX = dx * ca - dy * sa;
    const localY = dx * sa + dy * ca;
    return Math.abs(localX) < log.length / 2 + radius * .35 &&
      Math.abs(localY) < 14 + radius * .35;
  })) {
    return true;
  }

  if (!state.gateRepaired &&
      x + radius > 730 && x - radius < 820 && y + radius > 448 && y - radius < 532) {
    return true;
  }

  return false;
}

function findSafeRoute() {
  const nearest = nearestAnimal();
  if (!nearest) {
    state.routePath = [];
    state.routeAnimal = null;
    document.getElementById("routeStatus").textContent = "Complete";
    document.getElementById("routeText").textContent = "All injured animals have been reached.";
    return;
  }

  state.routeAnimal = nearest.a;
  const gridSize = 32;
  const cols = Math.floor(1280 / gridSize);
  const rows = Math.floor(720 / gridSize);
  const start = {
    col: Math.max(0, Math.min(cols - 1, Math.round(state.player.x / gridSize))),
    row: Math.max(0, Math.min(rows - 1, Math.round(state.player.y / gridSize))),
  };
  const target = {
    col: Math.max(0, Math.min(cols - 1, Math.round(nearest.a.x / gridSize))),
    row: Math.max(0, Math.min(rows - 1, Math.round(nearest.a.y / gridSize))),
  };

  function openCell(col, row) {
    return col >= 0 && row >= 0 && col < cols && row < rows &&
      !isTerrainBlocked(col * gridSize, row * gridSize, 14);
  }

  const queue = [start];
  const visited = new Map([[`${start.col},${start.row}`, null]]);
  const directions = [[1,0],[-1,0],[0,1],[0,-1]];
  let end = null;

  while (queue.length) {
    const current = queue.shift();
    if (Math.abs(current.col - target.col) + Math.abs(current.row - target.row) <= 1) {
      end = current;
      break;
    }

    directions.forEach(([dc, dr]) => {
      const next = { col: current.col + dc, row: current.row + dr };
      const key = `${next.col},${next.row}`;
      if (!visited.has(key) && openCell(next.col, next.row)) {
        visited.set(key, current);
        queue.push(next);
      }
    });
  }

  if (!end) {
    state.routePath = [];
    document.getElementById("routeStatus").textContent = "Blocked";
    document.getElementById("routeText").textContent = `Find a clear route to ${nearest.a.label}.`;
    return;
  }

  const path = [];
  let cursor = end;
  while (cursor) {
    path.unshift({ x: cursor.col * gridSize, y: cursor.row * gridSize });
    cursor = visited.get(`${cursor.col},${cursor.row}`);
  }
  state.routePath = path;
  document.getElementById("routeStatus").textContent = "Guiding";
  document.getElementById("routeText").textContent =
    `Follow the marked route to ${nearest.a.label}.`;
}

function drawSafeRoute() {
  if (!state.routePath || state.routePath.length < 2) return;

  ctx.save();
  ctx.strokeStyle = "rgba(109,183,92,.82)";
  ctx.fillStyle = "rgba(109,183,92,.82)";
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(state.routePath[0].x, state.routePath[0].y);
  state.routePath.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
  ctx.stroke();
  ctx.setLineDash([]);

  const next = state.routePath[Math.min(4, state.routePath.length - 1)];
  const previous = state.routePath[Math.min(3, state.routePath.length - 1)];
  if (next && previous) {
    const angle = Math.atan2(next.y - previous.y, next.x - previous.x);
    ctx.translate(next.x, next.y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-7, -8);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function updatePlayer(deltaSeconds = 1 / 60) {
  if (state.paused) return;
  const p = state.player;
  let dx = 0, dy = 0;
  if (state.keys.ArrowLeft || state.keys.a) dx--;
  if (state.keys.ArrowRight || state.keys.d) dx++;
  if (state.keys.ArrowUp || state.keys.w) dy--;
  if (state.keys.ArrowDown || state.keys.s) dy++;
  if (!dx && !dy) {
    p.moving = false;
    return;
  }

  p.moving = true;
  p.step += state.keys.Shift ? 5.2 * deltaSeconds : 9 * deltaSeconds;

  const length = Math.hypot(dx, dy) || 1;
  const speed = state.keys.Shift ? 125 : 210;
  dx = dx / length * speed * Math.min(deltaSeconds, 0.05);
  dy = dy / length * speed * Math.min(deltaSeconds, 0.05);
  const nextX = Math.max(p.r + 10, Math.min(1280 - p.r - 10, p.x + dx));
  const nextY = Math.max(p.r + 10, Math.min(720 - p.r - 10, p.y + dy));

  const blockedX = isTerrainBlocked(nextX, p.y, p.r);
  const blockedY = isTerrainBlocked(p.x, nextY, p.r);
  if (!blockedX) p.x = nextX;
  if (!blockedY) p.y = nextY;

  if ((blockedX || blockedY) && performance.now() - state.collisionToastAt > 900) {
    state.collisionToastAt = performance.now();
    showToast("Blocked — find a safe route");
  }

  if (Math.abs(dx) > Math.abs(dy)) p.facing = dx < 0 ? "left" : "right";
  else p.facing = dy < 0 ? "up" : "down";

  if (state.tutorialActive && state.tutorialStage === "move") {
    const distanceMoved = Math.hypot(p.x - 300, p.y - 550);
    if (distanceMoved > 45) {
      state.tutorialMovedFromStart = true;
      state.tutorialStage = "scan";
      showTutorial(
        "Starter 2 / 4",
        "Scan the Cottontail",
        "Move close to the highlighted rabbit, then press E with the scanner selected.",
        "Continue"
      );
    }
  }

  let area = "Forest Entrance";
  if (p.x > 880 && p.y < 230) area = "Picnic Clearing";
  else if (p.x > 585 && p.x < 790) area = "Stream Crossing";
  else if (p.y > 520) area = "Southern Meadow";
  else if (p.x > 900) area = "Quiet Woodland";
  document.getElementById("areaName").textContent = area;
}

function nearestAnimal() {
  if (state.tutorialActive && !state.tutorialComplete) {
    const starter = animals.find(animal => animal.starter && !animal.rescued);
    if (starter) {
      return {
        a: starter,
        d: Math.hypot(state.player.x - starter.x, state.player.y - starter.y),
      };
    }
  }

  return animals
    .filter(a => !a.rescued)
    .map(a => ({ a, d: Math.hypot(state.player.x - a.x, state.player.y - a.y) }))
    .sort((x,y) => x.d-y.d)[0];
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function setScanner(text, status = "Ready") {
  document.getElementById("scanText").textContent = text;
  document.getElementById("scannerStatus").textContent = status;
}

function showTutorial(step, title, text, buttonText) {
  const card = document.getElementById("tutorialCard");
  document.getElementById("tutorialStep").textContent = step;
  document.getElementById("tutorialTitle").textContent = title;
  document.getElementById("tutorialText").textContent = text;
  document.getElementById("tutorialButton").textContent = buttonText;
  card.classList.remove("hidden");
}

function hideTutorial() {
  document.getElementById("tutorialCard").classList.add("hidden");
}

function showRescueConfirmation(animal) {
  const facts = {
    deer: "Fawns stay with cover while their mothers forage nearby.",
    bird: "Small birds need a quiet, warm recovery area.",
    fox: "Fox kits are curious and should be observed by wildlife professionals.",
    rabbit: "Wild rabbits can hide signs of injury and need gentle handling.",
  };
  const card = document.getElementById("rescueConfirmation");
  document.getElementById("confirmationTitle").textContent =
    `${animal.label} safely rescued`;
  document.getElementById("confirmationText").textContent = facts[animal.type] || "Wildlife care team notified.";
  card.hidden = false;
  clearTimeout(showRescueConfirmation.timer);
  showRescueConfirmation.timer = setTimeout(() => {
    card.hidden = true;
  }, 3200);
}

function interact() {
  if (state.paused) return;
  const p = state.player;

  if (!riverLetter.collected &&
      Math.hypot(p.x - riverLetter.x, p.y - riverLetter.y) < 46) {
    riverLetter.collected = true;
    state.score += 25;
    updateHud();
    showToast("Forest rescue letter collected");
    setScanner("Forest rescue letter collected", "Letter found");
    return;
  }

  const nearest = nearestAnimal();
  if (nearest && nearest.d < nearest.a.rescueRange) {
    if (state.selectedItem === "scanner") {
      if (nearest.a.scanned) {
        // An already-scanned animal is ready for the automatic E rescue.
      } else {
      nearest.a.scanned = true;
      showToast(`Scan target: ${nearest.a.label} — ${nearest.a.injury}`);
      setScanner(`${nearest.a.label}\n${nearest.a.injury}`, "Target found");
      if (state.tutorialActive && state.tutorialStage === "scan" && nearest.a.starter) {
        state.tutorialStage = "kit";
        showTutorial(
          "Starter 3 / 4",
          "Supply Automatic Medicine",
          "Press E again near the cottontail. The matching kit will be supplied automatically.",
          "Got it"
        );
      }
        return;
      }
    }
    if (!nearest.a.scanned) {
      nearest.a.scanned = true;
      showToast(`Scan target: ${nearest.a.label} — ${nearest.a.injury}`);
      setScanner(`${nearest.a.label}\n${nearest.a.injury}`, "Target found");
      selectItem("scanner");
      return;
    }

    const automaticItem = nearest.a.type === "bird" ? "box" : "crate";
    state.selectedItem = automaticItem;
    selectItem(automaticItem);

    nearest.a.kitGiven = true;
    state.collectedKits.push(nearest.a.type);
    state.score += 25;
    nearest.a.rescued = true;
    state.rescued++;
    state.score += 100;
    updateHud();
    showToast(`${nearest.a.label} safely rescued`);
    setScanner("Rescue confirmed", "Animal safe");
    showRescueConfirmation(nearest.a);
    if (state.tutorialActive && (state.tutorialStage === "kit" || state.tutorialStage === "rescue") && nearest.a.starter) {
      state.tutorialStage = "complete";
      state.tutorialComplete = true;
      showTutorial(
        "Starter complete",
        "Great work, Ranger!",
        "The cottontail is safe. Continue exploring the forest and rescue the remaining animals.",
        "Explore"
      );
    }
    if (state.rescued >= 4) document.getElementById("rescueObjective").classList.add("complete");
    return;
  }

  litter.forEach((item, i) => {
    if (!litterState[i] && Math.hypot(p.x - item.x, p.y - item.y) < 40) {
      litterState[i] = true;
      state.litter++;
      state.score += 50;
      updateHud();
      showToast("Litter removed");
    }
  });

  if (!state.gateRepaired && Math.hypot(p.x - 774, p.y - 470) < 65) {
    if (state.selectedItem === "repair") {
      state.gateRepaired = true;
      state.score += 75;
      updateHud();
      showToast("Stream gate repaired");
      document.getElementById("gateObjective").classList.add("complete");
    } else {
      showToast("Select the repair kit to fix the gate");
    }
  }
}

function updateHud() {
  document.getElementById("rescuedCount").textContent = `${state.rescued} / 4`;
  document.getElementById("score").textContent = String(state.score).padStart(3, "0");
  document.getElementById("litterObjective").innerHTML = `<span></span>Remove litter ${state.litter} / 6`;
  if (state.litter >= 6) document.getElementById("litterObjective").classList.add("complete");
  checkLevelCompletion();
}

function checkLevelCompletion() {
  if (state.paused) return;
  if (state.rescued >= 4 && state.litter >= 6 && state.gateRepaired) {
    state.paused = true;
    const result = document.getElementById("levelResult");
    const stars = state.score >= 640 ? 3 : state.score >= 400 ? 2 : 1;
    document.getElementById("levelResultTitle").textContent =
      stars === 3 ? "Three-star rescue!" : "Forest Stream complete!";
    document.getElementById("levelResultText").textContent =
      `All rescue objectives completed. Final score: ${state.score}. Rating: ${stars} star${stars === 1 ? "" : "s"}.`;
    document.getElementById("levelResult").classList.add("completed-objectives");
    result.hidden = false;
  } else if (state.rescued >= 4) {
    const missing = [];
    if (state.litter < 6) missing.push(`${6 - state.litter} litter item${6 - state.litter === 1 ? "" : "s"}`);
    if (!state.gateRepaired) missing.push("the stream gate");
    showToast(`Final objectives: clear ${missing.join(" and ")}`);
  }
}

function selectItem(item) {
  state.selectedItem = item;
  document.querySelectorAll(".slot").forEach(slot => {
    slot.classList.toggle("active", slot.dataset.slot === item);
  });
  setScanner(item === "scanner" ? "Press E to scan" : `${item[0].toUpperCase()}${item.slice(1)} selected`);
  if (state.tutorialActive && state.tutorialStage === "kit" && item === "crate") {
    state.tutorialStage = "rescue";
    showTutorial(
      "Starter 4 / 4",
      "Rescue the Cottontail",
      "Press E near the rabbit while the crate is selected to complete the rescue.",
      "Ready"
    );
  }
}

window.addEventListener("keydown", event => {
  const key = event.code === "KeyE" ? "e" : event.key.toLowerCase();
  if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)) {
    state.keys[event.key] = true;
    event.preventDefault();
  }
  if (key === "w" || key === "a" || key === "s" || key === "d" || key === "shift") {
    state.keys[key] = true;
  }
  if (key === "e" && !event.repeat) interact();
  if (key === "1") selectItem("scanner");
  if (key === "2") selectItem("crate");
  if (key === "3") selectItem("box");
  if (key === "4") selectItem("repair");
  if (key === "escape") togglePause();
});

window.addEventListener("keyup", event => {
  const key = event.key.toLowerCase();
  if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)) {
    state.keys[event.key] = false;
  }
  if (key === "w" || key === "a" || key === "s" || key === "d" || key === "shift") {
    state.keys[key] = false;
  }
});

window.addEventListener("blur", () => {
  state.keys = {};
  state.player.moving = false;
});

document.querySelectorAll(".slot").forEach(slot => {
  slot.addEventListener("click", () => selectItem(slot.dataset.slot));
});

document.getElementById("tutorialButton").addEventListener("click", () => {
  if (state.tutorialActive && state.tutorialStage === "complete") {
    state.tutorialActive = false;
    hideTutorial();
  } else if (state.tutorialActive && state.tutorialStage === "move") {
    state.tutorialStage = "scan";
    showTutorial(
      "Starter 2 / 4",
      "Scan the Cottontail",
      "The nearby rabbit is highlighted. Press E to scan it with the field scanner.",
      "Continue"
    );
  } else {
    hideTutorial();
  }
});

function togglePause() {
  state.paused = !state.paused;
  showToast(state.paused ? "Game paused" : "Rescue resumed");
}
document.getElementById("pauseButton").addEventListener("click", togglePause);
document.getElementById("restartLevelButton").addEventListener("click", () => {
  window.location.reload();
});
document.getElementById("restartHeaderButton").addEventListener("click", () => {
  window.location.reload();
});
document.getElementById("levelTwoButton").addEventListener("click", () => {
  window.location.href = "level2.html";
});

setInterval(() => {
  if (!state.paused && state.seconds > 0) {
    state.seconds--;
    const minutes = Math.floor(state.seconds / 60);
    const seconds = state.seconds % 60;
    document.getElementById("timeLeft").textContent =
      `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
    if (state.seconds === 0) {
      state.paused = true;
      document.getElementById("levelResultTitle").textContent = "Time expired";
      document.getElementById("levelResultText").textContent =
        `Rescues: ${state.rescued}/4. Litter: ${state.litter}/6. Gate: ${state.gateRepaired ? "repaired" : "not repaired"}.`;
      document.getElementById("levelResult").hidden = false;
      document.getElementById("levelTwoButton").hidden = true;
    }
  }
}, 1000);

function gameLoop(timestamp) {
  if (state.lastFrameTime === null) state.lastFrameTime = timestamp;
  const deltaSeconds = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
  state.lastFrameTime = timestamp;
  updatePlayer(deltaSeconds);
  if (timestamp - state.routeUpdatedAt > 600) {
    state.routeUpdatedAt = timestamp;
    findSafeRoute();
  }
  render();
  requestAnimationFrame(gameLoop);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
updateHud();
gameLoop();
