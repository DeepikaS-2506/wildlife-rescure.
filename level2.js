const canvas = document.getElementById("levelCanvas");
const ctx = canvas.getContext("2d");
const wrap = document.getElementById("canvasWrap");

const state = {
  keys: {},
  paused: false,
  score: 0,
  seconds: 600,
  elapsedSeconds: 0,
  hearts: 3,
  damageCooldown: 0,
  tideActive: false,
  rescues: 0,
  resources: {
    power: 3,
    powerMax: 3,
    repair: 1,
    repairMax: 1,
    refills: 2,
    refillsMax: 2,
  },
  player: { x: 170, y: 590, r: 18, facing: "right", moving: false, step: 0 },
  gateOpen: false,
  scoreDetails: {
    rescues: 0,
    switches: 0,
    gate: 0,
    bonus: 0,
  },
  routePath: [],
  routeTarget: null,
  routeUpdatedAt: 0,
  lastFrameTime: null,
  switches: [
    { id: "A", x: 335, y: 520, active: false, label: "Tide Switch" },
    { id: "B", x: 640, y: 310, active: false, label: "Mangrove Switch" },
    { id: "C", x: 940, y: 180, active: false, label: "Water-flow Switch" },
  ],
  rocks: [
    { x: 470, y: 430, r: 20 },
    { x: 560, y: 390, r: 24 },
    { x: 820, y: 500, r: 28 },
    { x: 990, y: 430, r: 22 },
  ],
  animals: [
    { x: 780, y: 610, label: "Marsh turtle", rescued: false },
    { x: 1120, y: 260, label: "Wetland heron", rescued: false },
    { x: 520, y: 150, label: "River otter", rescued: false },
  ],
};

window.levelTwoState = state;

function resizeCanvas() {
  const rect = wrap.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
}

function ellipse(x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawWetland() {
  const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
  gradient.addColorStop(0, "#79a88a");
  gradient.addColorStop(.5, "#8eb39a");
  gradient.addColorStop(1, "#65947e");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);

  ctx.fillStyle = "#73aaa4";
  ctx.beginPath();
  ctx.moveTo(720, -20);
  ctx.bezierCurveTo(620, 130, 790, 220, 700, 380);
  ctx.bezierCurveTo(620, 540, 740, 620, 700, 740);
  ctx.lineTo(880, 740);
  ctx.bezierCurveTo(920, 560, 790, 500, 850, 330);
  ctx.bezierCurveTo(930, 140, 770, 80, 860, -20);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(207,235,217,.65)";
  ctx.lineWidth = 3;
  for (let y = 20; y < 720; y += 58) {
    ctx.beginPath();
    ctx.moveTo(690, y);
    ctx.bezierCurveTo(760, y - 12, 820, y + 18, 890, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#b18b55";
  ctx.beginPath();
  ctx.moveTo(100, 620);
  ctx.bezierCurveTo(300, 610, 330, 500, 500, 480);
  ctx.bezierCurveTo(620, 470, 650, 390, 760, 360);
  ctx.bezierCurveTo(900, 330, 980, 250, 1080, 210);
  ctx.lineTo(1110, 250);
  ctx.bezierCurveTo(970, 310, 910, 370, 780, 410);
  ctx.bezierCurveTo(660, 440, 610, 520, 500, 530);
  ctx.bezierCurveTo(330, 560, 290, 650, 105, 660);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#d3b875";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(100, 620);
  ctx.bezierCurveTo(300, 610, 330, 500, 500, 480);
  ctx.bezierCurveTo(620, 470, 650, 390, 760, 360);
  ctx.bezierCurveTo(900, 330, 980, 250, 1080, 210);
  ctx.stroke();

  ctx.strokeStyle = "#9d8252";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMangrove(x, y, scale = 1) {
  ctx.fillStyle = "rgba(39,73,57,.18)";
  ellipse(x + 8, y + 32, 24 * scale, 8 * scale, "rgba(39,73,57,.18)");
  ctx.fillStyle = "#6f5035";
  ctx.fillRect(x - 5 * scale, y - 18 * scale, 10 * scale, 50 * scale);
  ctx.strokeStyle = "#6f5035";
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 20);
  ctx.lineTo(x - 25 * scale, y + 38 * scale);
  ctx.moveTo(x, y + 20);
  ctx.lineTo(x + 24 * scale, y + 36 * scale);
  ctx.stroke();
  ellipse(x, y - 20 * scale, 38 * scale, 24 * scale, "#4d7e58");
  ellipse(x - 25 * scale, y - 8 * scale, 24 * scale, 18 * scale, "#5b8a60");
  ellipse(x + 26 * scale, y - 8 * scale, 25 * scale, 20 * scale, "#668e62");
}

function drawGate() {
  const open = state.gateOpen;
  ctx.fillStyle = "#4f5c46";
  ctx.fillRect(1120, 330, 14, 100);
  ctx.fillRect(1190, 330, 14, 100);
  ctx.fillStyle = open ? "#91a66d" : "#6f6551";
  ctx.fillRect(open ? 1200 : 1134, 350, open ? 14 : 56, 10);
  ctx.fillRect(open ? 1200 : 1134, 390, open ? 14 : 56, 10);
  ctx.strokeStyle = open ? "#b6c68e" : "#9a7d58";
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (!open) {
    ctx.moveTo(1134, 350); ctx.lineTo(1190, 430);
    ctx.moveTo(1190, 350); ctx.lineTo(1134, 430);
  }
  ctx.stroke();
}

function drawDangerAndAnimals() {
  state.rocks.forEach((rock) => {
    ctx.beginPath();
    ctx.moveTo(rock.x - rock.r, rock.y);
    ctx.lineTo(rock.x - rock.r * .5, rock.y - rock.r * .7);
    ctx.lineTo(rock.x + rock.r * .3, rock.y - rock.r * .8);
    ctx.lineTo(rock.x + rock.r, rock.y);
    ctx.closePath();
    ctx.fillStyle = "#787c6d";
    ctx.fill();
  });

  ctx.save();
  ctx.fillStyle = state.tideActive ? "rgba(181,92,72,.28)" : "rgba(181,92,72,.12)";
  ctx.strokeStyle = "rgba(181,92,72,.75)";
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(760, 500, 110, 62, -.25, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#7d4f42";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.tideActive ? "TIDE IN — DANGER" : "FLOOD ZONE", 760, 455);

  state.animals.forEach((animal) => {
    if (animal.rescued) return;
    ellipse(animal.x, animal.y + 12, 19, 7, "rgba(36,66,48,.18)");
    ellipse(animal.x, animal.y, 15, 10, animal.label.includes("heron") ? "#7d8668" : "#6f7d5a");
    ctx.fillStyle = "#efb45b";
    ctx.beginPath();
    ctx.arc(animal.x - 22, animal.y - 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff5d5";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", animal.x - 22, animal.y - 18);
  });
}

function drawSupplyStation() {
  ctx.fillStyle = "rgba(36,66,48,.18)";
  ellipse(170, 620, 58, 14, "rgba(36,66,48,.18)");
  ctx.fillStyle = "#d9d2a7";
  roundedRect(115, 545, 110, 62, 8);
  ctx.fill();
  ctx.fillStyle = "#4a7056";
  roundedRect(126, 556, 88, 40, 5);
  ctx.fill();
  ctx.fillStyle = "#f4efcb";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SUPPLY", 170, 581);

  if (state.resources.refills > 0 && Math.hypot(state.player.x - 170, state.player.y - 590) < 72) {
    ctx.fillStyle = "#fff3c9";
    ctx.strokeStyle = "#55724e";
    ctx.lineWidth = 2;
    roundedRect(state.player.x - 18, state.player.y - 58, 36, 18, 9);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#31513a";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("E", state.player.x, state.player.y - 45);
  }
}

function drawSwitches() {
  state.switches.forEach((s) => {
    ctx.fillStyle = "rgba(36,66,48,.18)";
    ellipse(s.x, s.y + 32, 28, 9, "rgba(36,66,48,.18)");
    ctx.fillStyle = s.active ? "#638d58" : "#9a7561";
    roundedRect(s.x - 25, s.y - 22, 50, 43, 8);
    ctx.fill();
    ctx.fillStyle = "#e8dfbd";
    ctx.fillRect(s.x - 18, s.y - 12, 36, 22);
    ctx.fillStyle = s.active ? "#75c66a" : "#d6a94f";
    ctx.beginPath();
    ctx.arc(s.x, s.y - 1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#17372b";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(s.id, s.x, s.y + 5);

    const pulse = 4 + Math.sin(performance.now() / 220) * 3;
    ctx.strokeStyle = s.active ? "rgba(126,194,111,.9)" : "rgba(239,183,82,.95)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y - 10, 38 + pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(23,55,44,.88)";
    roundedRect(s.x - 43, s.y + 28, 86, 19, 9);
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 8px sans-serif";
    ctx.fillText(s.active ? "ACTIVE" : s.label, s.x, s.y + 41);
  });
}

function drawPlayer() {
  const p = state.player;
  const walk = p.moving ? Math.sin(p.step) : 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing === "left" ? -1 : 1, 1);
  ellipse(0, 21, 18, 7, "rgba(42,70,42,.22)");
  ctx.strokeStyle = "#5a4432";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-7, 10); ctx.lineTo(-8 + walk * 4, 21);
  ctx.moveTo(7, 10); ctx.lineTo(8 - walk * 4, 21);
  ctx.stroke();
  ctx.fillStyle = "#557b50";
  ctx.beginPath();
  ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-9, -12, 0, -14);
  ctx.quadraticCurveTo(9, -12, 11, 0); ctx.lineTo(8, 14);
  ctx.quadraticCurveTo(0, 18, -8, 14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c99562";
  ctx.beginPath(); ctx.arc(0, -19, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6d8a4d";
  ctx.beginPath(); ctx.moveTo(-12,-22); ctx.quadraticCurveTo(-10,-32,0,-34);
  ctx.quadraticCurveTo(10,-32,12,-22); ctx.lineTo(15,-20);
  ctx.quadraticCurveTo(0,-16,-15,-20); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#31513a";
  if (p.facing === "left" || p.facing === "right") {
    ellipse(4, -20, 1.2, 1.2, "#31513a");
    ctx.fillStyle = "#efdfad";
    ctx.beginPath();
    ctx.moveTo(8, -18); ctx.lineTo(13, -16); ctx.lineTo(8, -14);
    ctx.closePath(); ctx.fill();
  } else if (p.facing === "down") {
    ellipse(-3, -19, 1.2, 1.2, "#31513a");
    ellipse(3, -19, 1.2, 1.2, "#31513a");
  }
  ctx.restore();

  const nearestAnimal = state.animals
    .filter(animal => !animal.rescued)
    .map(animal => ({ animal, distance: Math.hypot(p.x - animal.x, p.y - animal.y) }))
    .sort((a, b) => a.distance - b.distance)[0];
  const nearestSwitchTarget = nearestSwitch();
  const nearSupply = Math.hypot(p.x - 170, p.y - 590) < 72;
  const promptAnimal = nearestAnimal && nearestAnimal.distance < 58;
  const promptSwitch = nearestSwitchTarget && nearestSwitchTarget.distance < 65;
  if (promptAnimal || promptSwitch || nearSupply) {
    ctx.fillStyle = "#fff3c9";
    ctx.strokeStyle = "#55724e";
    ctx.lineWidth = 2;
    roundedRect(p.x - 18, p.y - 58, 36, 18, 9);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#31513a";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(promptAnimal ? "E" : "Enter", p.x, p.y - 45);
  }
}

function nearestSwitch() {
  let nearest = null;
  state.switches.forEach(s => {
    const distance = Math.hypot(state.player.x - s.x, state.player.y - s.y);
    if (!nearest || distance < nearest.distance) nearest = { switch: s, distance };
  });
  return nearest;
}

function chooseAdvancedTarget() {
  if (state.resources.power === 0) {
    if (state.resources.refills > 0) {
      return { kind: "supply", x: 170, y: 590, label: "Supply station", action: "Refill the power cells." };
    }
    return { kind: "blocked", x: state.player.x, y: state.player.y, label: "No power left", action: "Reset or finish remaining rescues." };
  }

  const inactive = state.switches.find(s => !s.active);
  if (inactive) {
    return { kind: "switch", x: inactive.x, y: inactive.y, label: inactive.label, action: `Activate Switch ${inactive.id} with Enter.` };
  }

  if (!state.gateOpen && state.resources.repair > 0) {
    return { kind: "gate", x: 1155, y: 380, label: "Inner gate", action: "Prepare the repair kit and open the gate." };
  }

  const animal = state.animals
    .filter(a => !a.rescued)
    .map(a => ({ a, distance: Math.hypot(state.player.x - a.x, state.player.y - a.y) }))
    .sort((x, y) => x.distance - y.distance)[0];
  if (animal) {
    return { kind: "animal", x: animal.a.x, y: animal.a.y, label: animal.a.label, action: `Reach ${animal.a.label} and press E to rescue it.` };
  }

  return { kind: "complete", x: state.player.x, y: state.player.y, label: "Mission complete", action: "All planned rescue objectives are complete." };
}

function findLevelTwoRoute(target) {
  const gridSize = 40;
  const cols = Math.floor(1280 / gridSize);
  const rows = Math.floor(720 / gridSize);
  const start = {
    col: Math.max(0, Math.min(cols - 1, Math.round(state.player.x / gridSize))),
    row: Math.max(0, Math.min(rows - 1, Math.round(state.player.y / gridSize))),
  };
  const end = {
    col: Math.max(0, Math.min(cols - 1, Math.round(target.x / gridSize))),
    row: Math.max(0, Math.min(rows - 1, Math.round(target.y / gridSize))),
  };

  const queue = [start];
  const visited = new Map([[`${start.col},${start.row}`, null]]);
  const directions = [[1,0],[-1,0],[0,1],[0,-1]];
  let found = null;

  while (queue.length) {
    const current = queue.shift();
    if (Math.abs(current.col - end.col) + Math.abs(current.row - end.row) <= 1) {
      found = current;
      break;
    }
    directions.forEach(([dc, dr]) => {
      const next = { col: current.col + dc, row: current.row + dr };
      const key = `${next.col},${next.row}`;
      if (!visited.has(key) && !isBlocked(next.col * gridSize, next.row * gridSize)) {
        visited.set(key, current);
        queue.push(next);
      }
    });
  }

  if (!found) return [];
  const path = [];
  let cursor = found;
  while (cursor) {
    path.unshift({ x: cursor.col * gridSize, y: cursor.row * gridSize });
    cursor = visited.get(`${cursor.col},${cursor.row}`);
  }
  return path;
}

function updateAdvancedRoute(timestamp) {
  if (timestamp - state.routeUpdatedAt < 500) return;
  state.routeUpdatedAt = timestamp;
  const target = chooseAdvancedTarget();
  state.routeTarget = target;
  state.routePath = findLevelTwoRoute(target);
  document.getElementById("nextActionStatus").textContent =
    target.kind === "blocked" ? "Blocked" : "Plan route";
  document.getElementById("nextActionText").textContent =
    `${target.action}${state.tideActive ? " Avoid the active tide zone." : ""}`;
}

function drawRoute() {
  if (state.routePath.length < 2) return;
  ctx.save();
  ctx.strokeStyle = "rgba(92,169,139,.85)";
  ctx.fillStyle = "rgba(92,169,139,.85)";
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(state.routePath[0].x, state.routePath[0].y);
  state.routePath.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
  ctx.stroke();
  ctx.setLineDash([]);
  const point = state.routePath[Math.min(4, state.routePath.length - 1)];
  ctx.beginPath();
  ctx.arc(point.x, point.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function isBlocked(x, y) {
  if (x < 35 || x > 1245 || y < 35 || y > 685) return true;
  const mangroves = [
    [120,180,42],[260,280,38],[440,210,36],
    [1030,320,45],[1150,560,40],[530,610,32],
  ];
  if (mangroves.some(([tx, ty, r]) => Math.hypot(x - tx, y - ty) < r + 14)) {
    return true;
  }
  if (!state.gateOpen && x > 1118 && y > 328 && y < 432) {
    return true;
  }
  if (state.rocks.some(rock => Math.hypot(x - rock.x, y - rock.y) < rock.r + 16)) {
    return true;
  }
  if (state.tideActive && ((x - 760) / 110) ** 2 + ((y - 500) / 62) ** 2 < 1) {
    return true;
  }
  return false;
}

function updatePlayer(deltaSeconds) {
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
  p.step += state.keys.Shift ? 5 * deltaSeconds : 8.5 * deltaSeconds;
  const length = Math.hypot(dx, dy) || 1;
  const speed = state.keys.Shift ? 125 : 210;
  dx = dx / length * speed * Math.min(deltaSeconds, 0.05);
  dy = dy / length * speed * Math.min(deltaSeconds, 0.05);
  if (!isBlocked(p.x + dx, p.y)) p.x += dx;
  if (!isBlocked(p.x, p.y + dy)) p.y += dy;
  if (Math.abs(dx) > Math.abs(dy)) p.facing = dx < 0 ? "left" : "right";
  else p.facing = dy < 0 ? "up" : "down";

  if (state.tideActive && ((p.x - 760) / 130) ** 2 + ((p.y - 500) / 82) ** 2 < 1) {
    if (performance.now() > state.damageCooldown) {
      state.hearts = Math.max(0, state.hearts - 1);
      state.damageCooldown = performance.now() + 2200;
      updateHud();
      showToast(state.hearts > 0 ? "Tide hazard! Hearts remaining: " + state.hearts : "No hearts remaining");
      if (state.hearts === 0) {
        state.paused = true;
        showToast("Rescue failed — tide hazard");
        showGameOver("You ran out of hearts.");
      }
    }
  }

  let area = "Boardwalk Entry";
  if (p.x > 500 && p.x < 760) area = "Mangrove Channel";
  else if (p.x >= 760) area = "Inner Wetland";
  else if (p.y > 520) area = "Tide Crossing";
  document.getElementById("areaName").textContent = area;
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  drawWetland();
  [[120,180,1],[260,280,.9],[440,210,.85],[530,610,.9],[1030,320,1.1],[1150,560,1]]
    .forEach(([x,y,s]) => drawMangrove(x,y,s));
  drawGate();
  drawSupplyStation();
  drawDangerAndAnimals();
  drawSwitches();
  drawRoute();
  drawPlayer();
}

function showToast(message) {
  const toast = document.getElementById("levelToast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function rescueNearestAnimal() {
  const animal = state.animals
    .filter(a => !a.rescued)
    .map(a => ({ animal: a, distance: Math.hypot(state.player.x - a.x, state.player.y - a.y) }))
    .sort((a, b) => a.distance - b.distance)[0];
  if (animal && animal.distance < 58) {
    animal.animal.rescued = true;
    state.rescues++;
    state.scoreDetails.rescues += 150;
    state.score = state.scoreDetails.rescues + state.scoreDetails.switches +
      state.scoreDetails.gate + state.scoreDetails.bonus;
    updateHud();
    showToast(`${animal.animal.label} safely rescued`);
    if (state.rescues >= 3) {
      document.getElementById("rescueObjective").classList.add("complete");
    }
    checkLevelOutcome();
    return;
  }
  showToast("Move close to an injured animal");
}

function activateSwitches() {
  if (Math.hypot(state.player.x - 170, state.player.y - 590) < 72 &&
      state.resources.power < state.resources.powerMax &&
      state.resources.refills > 0) {
    state.resources.power = state.resources.powerMax;
    state.resources.refills--;
    updateHud();
    showToast("Power cells refilled");
    return;
  }

  if (Math.hypot(state.player.x - 170, state.player.y - 590) < 72 &&
      state.resources.refills === 0) {
    showToast("Supply station has no refills left");
    return;
  }

  const nearest = nearestSwitch();
  if (!nearest || nearest.distance >= 65) {
    showToast("Move close to an environmental switch");
    return;
  }
  const s = nearest.switch;
  if (s.active) {
    showToast(`${s.label} is already active`);
    return;
  }
  if (state.resources.power <= 0) {
    showToast("No power cells — return to the supply station");
    updateHud();
    return;
  }
  s.active = true;
  state.resources.power--;
  state.scoreDetails.switches += 125;
  state.score = state.scoreDetails.rescues + state.scoreDetails.switches +
    state.scoreDetails.gate + state.scoreDetails.bonus;
  updateHud();
  showToast(`${s.label} activated — ${s.id}`);
  updateObjectives();
  if (state.switches.every(sw => sw.active)) {
    if (state.resources.repair > 0) {
      state.resources.repair--;
      state.gateOpen = true;
      state.scoreDetails.gate = 250;
      state.scoreDetails.bonus = state.hearts * 50 + Math.floor(state.seconds / 60) * 25;
      state.score = state.scoreDetails.rescues + state.scoreDetails.switches +
        state.scoreDetails.gate + state.scoreDetails.bonus;
      updateHud();
      document.getElementById("pathStatus").textContent = "Open";
      document.getElementById("pathText").textContent = "The repair kit unlocked the inner wetland boardwalk.";
      document.getElementById("gateObjective").classList.add("complete");
      checkLevelOutcome();
    } else {
      document.getElementById("pathStatus").textContent = "Gate Locked";
      document.getElementById("pathText").textContent = "A repair kit is required to open the gate.";
      showToast("A repair kit is required to open the gate");
    }
  }
}

function updateHud() {
  const count = state.switches.filter(s => s.active).length;
  const progress = Math.round(((count / 3) * 45) + ((state.rescues / 3) * 45) +
    (state.gateOpen ? 10 : 0));
  document.getElementById("progressPercent").textContent = `${progress}%`;
  document.getElementById("progressBar").style.width = `${progress}%`;
  document.getElementById("switchCount").textContent = `${count} / 3`;
  document.getElementById("heartCount").textContent = `${state.hearts} / 3`;
  document.getElementById("levelScore").textContent = String(state.score).padStart(3, "0");
  document.getElementById("rescuePoints").textContent =
    String(state.scoreDetails.rescues);
  document.getElementById("switchPoints").textContent =
    String(state.scoreDetails.switches);
  document.getElementById("gatePoints").textContent =
    String(state.scoreDetails.gate);
  const rating = state.rescues >= 3 && state.gateOpen ? "Complete" :
    state.score >= 500 ? "Excellent" : state.score >= 250 ? "Good" : "On route";
  document.getElementById("scoreRating").textContent = rating;
  document.getElementById("powerCount").textContent =
    `${state.resources.power} / ${state.resources.powerMax}`;
  document.getElementById("repairCount").textContent =
    `${state.resources.repair} / ${state.resources.repairMax}`;
  document.getElementById("refillCount").textContent =
    `${state.resources.refills} / ${state.resources.refillsMax}`;
  document.getElementById("resourceStatus").textContent =
    state.resources.power === 0 ? "Low" : "Available";
  if (count === 0) {
    document.getElementById("pathStatus").textContent = "Locked";
  } else if (count < 3) {
    document.getElementById("pathStatus").textContent = `${count} Active`;
    document.getElementById("pathText").textContent = `${3 - count} switch${3 - count === 1 ? "" : "es"} remain.`;
  }
}

function checkLevelOutcome() {
  if (state.paused) return;
  if (state.switches.every(s => s.active) && state.gateOpen &&
      state.rescues >= 3) {
    state.paused = true;
    state.scoreDetails.bonus = state.hearts * 50 +
      Math.max(0, Math.floor(state.seconds / 60) * 25);
    state.score = state.scoreDetails.rescues + state.scoreDetails.switches +
      state.scoreDetails.gate + state.scoreDetails.bonus;
    updateHud();
    document.getElementById("outcomeLabel").textContent = "Mission complete";
    document.getElementById("outcomeTitle").textContent =
      state.hearts === 3 ? "Three-heart victory!" : "Coastal Wetlands complete!";
    document.getElementById("completionText").textContent =
      `3 animals rescued, 3 switches activated, gate opened. Final score: ${state.score}.`;
    document.getElementById("continueMission").hidden = true;
    document.getElementById("switchComplete").hidden = false;
  }
}

function showGameOver(reason) {
  state.paused = true;
  document.getElementById("outcomeLabel").textContent = "Mission failed";
  document.getElementById("outcomeTitle").textContent = "Game Over";
  document.getElementById("completionText").textContent =
    `${reason} Progress: ${state.rescues}/3 rescues, ${state.switches.filter(s => s.active).length}/3 switches.`;
  document.getElementById("continueMission").hidden = true;
  document.getElementById("switchComplete").hidden = false;
}

function updateObjectives() {
  state.switches.forEach((s, index) => {
    if (s.active) document.querySelectorAll(".objectives li")[index].classList.add("complete");
  });
}

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)) {
    state.keys[event.key] = true;
    event.preventDefault();
  }
  if (key === "w" || key === "a" || key === "s" || key === "d" || key === "shift") {
    state.keys[key] = true;
  }
  if (key === "e" && !event.repeat) rescueNearestAnimal();
  if (key === "enter" && !event.repeat) activateSwitches();
  if (key === "escape") state.paused = !state.paused;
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
window.addEventListener("blur", () => { state.keys = {}; state.player.moving = false; });

document.getElementById("resetLevel").addEventListener("click", () => window.location.reload());
document.getElementById("restartLevelHeaderButton").addEventListener("click", () => window.location.reload());
document.getElementById("returnForest").addEventListener("click", () => { window.location.href = "index.html"; });
document.getElementById("continueMission").addEventListener("click", () => {
  document.getElementById("switchComplete").hidden = true;
});

setInterval(() => {
  if (!state.paused) {
    state.tideActive = !state.tideActive;
    showToast(state.tideActive ? "Tide rising — avoid the red flood zone" : "Tide falling — flood zone clears");
  }
}, 12000);

setInterval(() => {
  if (!state.paused && state.seconds > 0) {
    state.seconds--;
    state.elapsedSeconds++;
    const minutes = Math.floor(state.seconds / 60);
    const seconds = state.seconds % 60;
    document.getElementById("levelTime").textContent =
      `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
    const elapsedMinutes = Math.floor(state.elapsedSeconds / 60);
    const elapsedSeconds = state.elapsedSeconds % 60;
    document.getElementById("elapsedTime").textContent =
      `${String(elapsedMinutes).padStart(2,"0")}:${String(elapsedSeconds).padStart(2,"0")}`;
    document.getElementById("levelTime").style.color =
      state.seconds <= 60 ? "#a85c45" : "";
    if (state.seconds <= 60) document.getElementById("levelTime").style.fontWeight = "800";
    if (state.seconds === 0) {
      state.paused = true;
      showToast("Time expired — rescue mission failed");
      showGameOver("The 10-minute timer expired.");
    }
  }
}, 1000);

function gameLoop(timestamp) {
  if (state.lastFrameTime === null) state.lastFrameTime = timestamp;
  const deltaSeconds = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
  state.lastFrameTime = timestamp;
  updatePlayer(deltaSeconds);
  updateAdvancedRoute(timestamp);
  render();
  requestAnimationFrame(gameLoop);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
updateHud();
gameLoop();
