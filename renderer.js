// Cartoon Studio 2D Vector Canvas Rendering & Animation Engine (1280x720)
(function (global) {
  const STAGE_W = 1280;
  const STAGE_H = 720;

  const BACKGROUNDS = [
    { id: "park", name: "Sunny Park" },
    { id: "forest", name: "Magical Forest" },
    { id: "city", name: "City Street" },
    { id: "office", name: "Modern Office" },
    { id: "space", name: "Outer Space" },
    { id: "beach", name: "Tropical Beach" },
    { id: "classroom", name: "Classroom" },
    { id: "stage", name: "Talk Stage" },
    { id: "livingroom", name: "Living Room" },
  ];

  const SPECIES = [
    "human",
    "rabbit",
    "monkey",
    "elephant",
    "parrot",
    "lion",
    "tiger",
    "dog",
    "cat",
    "bear",
    "fox",
    "deer",
  ];

  const EXPRESSIONS = [
    "happy",
    "excited",
    "surprised",
    "thinking",
    "cool",
    "wink",
    "sad",
    "angry",
  ];

  const ANIMATIONS = [
    "idle",
    "talk",
    "wave",
    "walk",
    "run",
    "jump",
    "dance",
    "laugh",
    "sit",
    "fly",
    "point",
    "celebrate",
    "cycle",
    "highfive",
  ];

  const HAIR_STYLES = [
    "short",
    "spiky",
    "long",
    "curly",
    "bob",
    "bun",
    "bald",
    "cap",
    "hat",
    "crown",
  ];

  const ACCESSORIES = [
    "none",
    "glasses",
    "sunglasses",
    "bowtie",
    "headphones",
    "cape",
    "backpack",
    "bow",
  ];

  const PROP_TYPES = [
    { id: "lightbulb", name: "Lightbulb" },
    { id: "laptop", name: "Laptop" },
    { id: "coffee", name: "Coffee Cup" },
    { id: "rocket", name: "Rocket" },
    { id: "trophy", name: "Trophy" },
    { id: "gift", name: "Gift Box" },
    { id: "heart", name: "Heart" },
    { id: "star", name: "Gold Star" },
    { id: "megaphone", name: "Megaphone" },
    { id: "tree", name: "Potted Plant" },
    { id: "bicycle", name: "Bicycle" },
    { id: "car", name: "Car" },
    { id: "motorbike", name: "Motorbike" },
    { id: "boat", name: "Boat" },
  ];

  const TRANSITIONS = ["fade", "slide", "zoom", "iris", "cut"];
  const CAMERA_MODES = ["static", "zoom-in", "zoom-out", "pan-left", "pan-right"];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.arc(28, -10, 34, 0, Math.PI * 2);
    ctx.arc(62, -4, 28, 0, Math.PI * 2);
    ctx.arc(82, 8, 22, 0, Math.PI * 2);
    ctx.arc(-20, 8, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCartoonTree(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1e293b";
    // Trunk
    ctx.fillStyle = "#8B5A2B";
    roundRectPath(ctx, -16, -20, 32, 120, 8);
    ctx.fill();
    ctx.stroke();
    // Foliage
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(0, -68, 56, 0, Math.PI * 2);
    ctx.arc(-44, -36, 42, 0, Math.PI * 2);
    ctx.arc(46, -34, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Highlight
    ctx.fillStyle = "rgba(134, 239, 172, 0.5)";
    ctx.beginPath();
    ctx.arc(-18, -82, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===================== BACKGROUNDS =====================
  function drawBackground(ctx, bgId, t) {
    switch (bgId) {
      case "city":
        drawBgCity(ctx, t);
        break;
      case "office":
        drawBgOffice(ctx, t);
        break;
      case "space":
        drawBgSpace(ctx, t);
        break;
      case "beach":
        drawBgBeach(ctx, t);
        break;
      case "classroom":
        drawBgClassroom(ctx, t);
        break;
      case "stage":
        drawBgStage(ctx, t);
        break;
      case "livingroom":
        drawBgLivingRoom(ctx, t);
        break;
      case "forest":
        drawBgForest(ctx, t);
        break;
      case "park":
      default:
        drawBgPark(ctx, t);
        break;
    }
  }

  function drawBgForest(ctx, t) {
    // Golden-hour magical sky
    const sky = ctx.createLinearGradient(0, 0, 0, 460);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(0.6, "#a7f3d0");
    sky.addColorStop(1, "#fef08a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Rainbow arc above waterfall
    const rColors = ["#f43f5e", "#fb923c", "#facc15", "#4ade80", "#38bdf8", "#a855f7"];
    ctx.save();
    ctx.globalAlpha = 0.45;
    rColors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(920, 460, 260 - i * 10, Math.PI, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // Sunbeams
    ctx.save();
    ctx.fillStyle = "rgba(254, 240, 138, 0.16)";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(120 + i * 240, 0);
      ctx.lineTo(220 + i * 240, 0);
      ctx.lineTo(380 + i * 240, 560);
      ctx.lineTo(220 + i * 240, 560);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant lush hills
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(320, 320, 680, 430);
    ctx.quadraticCurveTo(980, 330, 1280, 450);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Sparkling waterfall on right
    ctx.fillStyle = "#64748b";
    roundRectPath(ctx, 840, 280, 210, 220, 26);
    ctx.fill();
    const wfGrad = ctx.createLinearGradient(890, 280, 890, 510);
    wfGrad.addColorStop(0, "#bae6fd");
    wfGrad.addColorStop(1, "#0284c7");
    ctx.fillStyle = wfGrad;
    roundRectPath(ctx, 890, 290, 110, 215, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const wy = 300 + ((t * 95 + i * 44) % 190);
      ctx.beginPath();
      ctx.moveTo(906 + (i % 3) * 32, wy);
      ctx.lineTo(906 + (i % 3) * 32, wy + 22);
      ctx.stroke();
    }

    // Meadow ground
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.moveTo(0, 510);
    ctx.quadraticCurveTo(640, 470, 1280, 515);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Sparkling river pool
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(945, 530, 150, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Giant magical forest trees
    [
      [110, 535, 1.25],
      [295, 505, 0.95],
      [1185, 530, 1.2],
    ].forEach(([tx, ty, sc]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(sc, sc);
      ctx.fillStyle = "#78350f";
      roundRectPath(ctx, -22, -230, 44, 235, 12);
      ctx.fill();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.arc(0, -255, 86, 0, Math.PI * 2);
      ctx.arc(-64, -210, 62, 0, Math.PI * 2);
      ctx.arc(64, -210, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(-20, -275, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Colorful wildflowers
    const fCols = ["#f43f5e", "#facc15", "#e879f9", "#fb923c", "#ffffff"];
    for (let i = 0; i < 16; i++) {
      const fx = 60 + i * 76;
      const fy = 555 + (i % 3) * 32;
      ctx.fillStyle = fCols[i % fCols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluttering colorful butterflies
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 260 + t * (45 + i * 8)) % (STAGE_W + 80)) - 40;
      const by = 180 + Math.sin(t * 3 + i * 1.7) * 45 + (i % 3) * 55;
      const flap = Math.abs(Math.sin(t * 14 + i));
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = ["#f472b6", "#facc15", "#38bdf8", "#c084fc", "#fb923c"][i];
      ctx.beginPath();
      ctx.ellipse(-7, 0, 8 * flap + 2, 10, -0.3, 0, Math.PI * 2);
      ctx.ellipse(7, 0, 8 * flap + 2, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBgPark(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 460);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Sun with animated rays
    ctx.save();
    ctx.translate(1090, 115);
    ctx.rotate(t * 0.2);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(62, 0);
      ctx.lineTo(84, 0);
      ctx.stroke();
    }
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Drifting clouds
    drawCloud(ctx, ((t * 18 + 120) % 1500) - 140, 105, 1.0);
    drawCloud(ctx, ((t * 12 + 650) % 1500) - 140, 165, 0.8);
    drawCloud(ctx, ((t * 15 + 1020) % 1500) - 140, 80, 0.65);

    // Back hills
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.moveTo(0, 460);
    ctx.quadraticCurveTo(320, 330, 680, 430);
    ctx.quadraticCurveTo(1000, 340, 1280, 420);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Foreground meadow
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.quadraticCurveTo(640, 460, 1280, 510);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Winding path
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(490, 720);
    ctx.quadraticCurveTo(600, 590, 660, 500);
    ctx.lineTo(750, 500);
    ctx.quadraticCurveTo(720, 600, 840, 720);
    ctx.closePath();
    ctx.fill();

    // Trees
    drawCartoonTree(ctx, 140, 445, 1.05);
    drawCartoonTree(ctx, 1140, 455, 0.95);
    drawCartoonTree(ctx, 970, 430, 0.65);

    // Flowers
    const flowers = [
      [250, 590, "#f43f5e"],
      [310, 630, "#facc15"],
      [960, 600, "#a855f7"],
      [1040, 645, "#f43f5e"],
      [160, 650, "#fb923c"],
    ];
    flowers.forEach(([fx, fy, col], idx) => {
      const sway = Math.sin(t * 2 + idx) * 3;
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 16);
      ctx.lineTo(fx + sway, fy);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx + sway, fy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(fx + sway, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawBgCity(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, "#60a5fa");
    sky.addColorStop(1, "#fed7aa");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    drawCloud(ctx, ((t * 14 + 200) % 1500) - 140, 95, 0.9);
    drawCloud(ctx, ((t * 10 + 820) % 1500) - 140, 140, 0.75);

    // Buildings
    const buildings = [
      [30, 190, 150, 320, "#64748b"],
      [190, 130, 170, 380, "#475569"],
      [370, 220, 140, 290, "#0284c7"],
      [520, 150, 180, 360, "#334155"],
      [710, 210, 150, 300, "#7c3aed"],
      [870, 120, 190, 390, "#475569"],
      [1070, 185, 180, 325, "#0f766e"],
    ];
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#1e293b";
    buildings.forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = "#fef08a";
      for (let wy = by + 22; wy < by + bh - 40; wy += 36) {
        for (let wx = bx + 18; wx < bx + bw - 26; wx += 34) {
          ctx.fillRect(wx, wy, 18, 22);
        }
      }
    });

    // Sidewalk & road
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 505, STAGE_W, 75);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 580, STAGE_W, 140);
    ctx.fillStyle = "#facc15";
    for (let rx = -((t * 90) % 120); rx < STAGE_W + 120; rx += 120) {
      ctx.fillRect(rx, 645, 64, 10);
    }

    // Passing cute cartoon car in background
    const carX = ((t * 140) % 1600) - 220;
    ctx.save();
    ctx.translate(carX, 555);
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    roundRectPath(ctx, 0, 16, 130, 36, 10);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 22, -8, 76, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(32, -2, 26, 18);
    ctx.fillRect(64, -2, 26, 18);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(30, 52, 14, 0, Math.PI * 2);
    ctx.arc(100, 52, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBgOffice(ctx, t) {
    // Wall
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, STAGE_W, 530);
    // Floor
    ctx.fillStyle = "#d6b892";
    ctx.fillRect(0, 530, STAGE_W, 190);
    ctx.strokeStyle = "#b08968";
    ctx.lineWidth = 2;
    for (let y = 560; y < 720; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(STAGE_W, y);
      ctx.stroke();
    }

    // Large window
    ctx.save();
    ctx.fillStyle = "#7dd3fc";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    roundRectPath(ctx, 80, 65, 390, 270, 8);
    ctx.fill();
    ctx.clip();
    drawCloud(ctx, 130 + ((t * 10) % 280), 130, 0.65);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(100, 230, 60, 110);
    ctx.fillRect(175, 200, 80, 140);
    ctx.fillRect(280, 220, 70, 120);
    ctx.fillRect(365, 240, 80, 100);
    ctx.restore();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    roundRectPath(ctx, 80, 65, 390, 270, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(275, 65);
    ctx.lineTo(275, 335);
    ctx.stroke();

    // Whiteboard
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 6;
    roundRectPath(ctx, 560, 75, 430, 240, 8);
    ctx.fill();
    ctx.stroke();
    // Chart doodle on whiteboard
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(600, 260);
    ctx.lineTo(680, 220);
    ctx.lineTo(760, 235);
    ctx.lineTo(860, 150);
    ctx.lineTo(940, 120);
    ctx.stroke();
    ctx.fillStyle = "#10b981";
    ctx.fillRect(610, 130, 70, 14);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(610, 156, 110, 14);

    // Wall clock
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1120, 135, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1120, 135);
    ctx.lineTo(1120, 105);
    ctx.moveTo(1120, 135);
    ctx.lineTo(1144, 144);
    ctx.stroke();

    // Office desk
    ctx.fillStyle = "#92400e";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 820, 445, 360, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#78350f";
    ctx.fillRect(855, 473, 24, 95);
    ctx.fillRect(1120, 473, 24, 95);
  }

  function drawBgSpace(ctx, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    bg.addColorStop(0, "#020617");
    bg.addColorStop(0.6, "#1e1b4b");
    bg.addColorStop(1, "#312e81");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Nebula glow
    const neb = ctx.createRadialGradient(340, 220, 20, 340, 220, 300);
    neb.addColorStop(0, "rgba(168, 85, 247, 0.35)");
    neb.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Twinkling stars
    for (let i = 0; i < 65; i++) {
      const sx = (i * 197) % STAGE_W;
      const sy = (i * 113) % 540;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i));
      ctx.fillStyle = `rgba(255,255,255,${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ringed planet
    ctx.save();
    ctx.translate(980, 180);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(0, 6, 115, 24, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Moon surface foreground
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(640, 480, 1280, 560);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#64748b";
    [
      [210, 630, 48, 16],
      [620, 590, 62, 20],
      [1040, 645, 52, 18],
    ].forEach(([cx, cy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawBgBeach(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 400);
    sky.addColorStop(0, "#0ea5e9");
    sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Sun
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(1060, 110, 54, 0, Math.PI * 2);
    ctx.fill();

    // Ocean
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 380, STAGE_W, 145);

    // Animated waves
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 5;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      const baseY = 415 + row * 34;
      for (let x = 0; x <= STAGE_W; x += 24) {
        const y = baseY + Math.sin(x * 0.02 + t * 3 + row) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Sand
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(0, 515);
    ctx.quadraticCurveTo(640, 485, 1280, 525);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Palm tree left
    ctx.save();
    ctx.translate(110, 540);
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 24;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(35, -150, 75, -280);
    ctx.stroke();
    ctx.translate(75, -280);
    const sway = Math.sin(t * 1.8) * 0.06;
    ctx.rotate(sway);
    ctx.fillStyle = "#16a34a";
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(58, 0, 62, 18, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBgClassroom(ctx, t) {
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(0, 0, STAGE_W, 530);
    ctx.fillStyle = "#d6b892";
    ctx.fillRect(0, 530, STAGE_W, 190);

    // Chalkboard
    ctx.fillStyle = "#14532d";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 14;
    roundRectPath(ctx, 260, 75, 760, 290, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "bold 30px 'Comic Sans MS', 'Trebuchet MS', sans-serif";
    ctx.fillText("A + B = FUN!", 320, 155);
    ctx.font = "22px 'Comic Sans MS', 'Trebuchet MS', sans-serif";
    ctx.fillText("1. Imagine   2. Animate   3. Share", 320, 215);
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(880, 220, 48, 0, Math.PI * 2);
    ctx.stroke();

    // Window
    ctx.fillStyle = "#7dd3fc";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 6;
    ctx.fillRect(55, 90, 150, 220);
    ctx.strokeRect(55, 90, 150, 220);
  }

  function drawBgStage(ctx, t) {
    const bg = ctx.createRadialGradient(640, 260, 40, 640, 260, 680);
    bg.addColorStop(0, "#312e81");
    bg.addColorStop(1, "#0f172a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Animated spotlights
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const s1 = Math.sin(t * 0.9) * 90;
    const s2 = Math.cos(t * 0.7) * 90;
    const grad1 = ctx.createLinearGradient(320, 0, 460 + s1, 560);
    grad1.addColorStop(0, "rgba(250,204,21,0.32)");
    grad1.addColorStop(1, "rgba(250,204,21,0)");
    ctx.fillStyle = grad1;
    ctx.beginPath();
    ctx.moveTo(280, 0);
    ctx.lineTo(360, 0);
    ctx.lineTo(620 + s1, 560);
    ctx.lineTo(300 + s1, 560);
    ctx.closePath();
    ctx.fill();

    const grad2 = ctx.createLinearGradient(960, 0, 820 + s2, 560);
    grad2.addColorStop(0, "rgba(56,189,248,0.32)");
    grad2.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = grad2;
    ctx.beginPath();
    ctx.moveTo(920, 0);
    ctx.lineTo(1000, 0);
    ctx.lineTo(980 + s2, 560);
    ctx.lineTo(660 + s2, 560);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wooden stage floor
    ctx.fillStyle = "#78350f";
    ctx.fillRect(0, 520, STAGE_W, 200);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(0, 520, STAGE_W, 18);

    // Side red curtains
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(190, 0);
    ctx.quadraticCurveTo(130, 290, 150, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(STAGE_W, 0);
    ctx.lineTo(STAGE_W - 190, 0);
    ctx.quadraticCurveTo(STAGE_W - 130, 290, STAGE_W - 150, 540);
    ctx.lineTo(STAGE_W, 540);
    ctx.closePath();
    ctx.fill();

    // Top valance
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(0, 0, STAGE_W, 54);
  }

  function drawBgLivingRoom(ctx, t) {
    ctx.fillStyle = "#ffedd5";
    ctx.fillRect(0, 0, STAGE_W, 535);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(0, 535, STAGE_W, 185);

    // Rug
    ctx.fillStyle = "#0d9488";
    ctx.beginPath();
    ctx.ellipse(640, 625, 420, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Window
    ctx.fillStyle = "#93c5fd";
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 8;
    ctx.fillRect(110, 95, 250, 210);
    ctx.strokeRect(110, 95, 250, 210);
    drawCloud(ctx, 160 + ((t * 8) % 120), 160, 0.45);

    // Couch
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 410, 385, 460, 145, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3b82f6";
    roundRectPath(ctx, 430, 445, 420, 80, 16);
    ctx.fill();
    ctx.stroke();

    // Bookshelf
    ctx.fillStyle = "#92400e";
    ctx.fillRect(980, 130, 190, 390);
    ctx.strokeRect(980, 130, 190, 390);
    const bookCols = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7"];
    for (let s = 0; s < 4; s++) {
      const sy = 195 + s * 85;
      ctx.fillStyle = "#78350f";
      ctx.fillRect(986, sy, 178, 10);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = bookCols[(s + b) % bookCols.length];
        ctx.fillRect(1000 + b * 30, sy - 52, 22, 52);
      }
    }
  }

  // ===================== CHARACTERS =====================
  function getCharacterStagePos(char, sceneTime, sceneDuration) {
    let x = char.x;
    let y = char.y;
    if (char.animation === "walk" && typeof char.walkToX === "number") {
      const p = clamp(sceneTime / Math.max(0.5, sceneDuration), 0, 1);
      x = lerp(char.x, char.walkToX, easeInOutQuad(p));
    }
    return { x, y };
  }

  function drawCharacter(ctx, char, t, sceneTime, sceneDuration, isSpeaking, isSelected) {
    const pos = getCharacterStagePos(char, sceneTime, sceneDuration);
    const scale = char.scale || 1;
    const flip = char.flip ? -1 : 1;
    const anim = char.animation || "idle";

    // Procedural animation parameters
    let bodyBounce = Math.sin(t * 3.2) * 3;
    let headBob = Math.sin(t * 3.2 + 0.5) * 2;
    let leftArmAngle = 0.25 + Math.sin(t * 2.5) * 0.06;
    let rightArmAngle = -0.25 - Math.sin(t * 2.5) * 0.06;
    let leftLegAngle = 0;
    let rightLegAngle = 0;
    let jumpOffset = 0;
    let lean = 0;
    let headTilt = 0;

    if (anim === "talk" || isSpeaking) {
      leftArmAngle = 0.55 + Math.sin(t * 7) * 0.25;
      rightArmAngle = -0.65 + Math.cos(t * 6.5) * 0.28;
      headBob = Math.sin(t * 8) * 3;
    }
    if (anim === "wave") {
      rightArmAngle = -2.45 + Math.sin(t * 10) * 0.35;
      leftArmAngle = 0.3;
      bodyBounce = Math.sin(t * 5) * 3;
    } else if (anim === "walk") {
      const cyc = t * 8;
      leftLegAngle = Math.sin(cyc) * 0.45;
      rightLegAngle = -Math.sin(cyc) * 0.45;
      leftArmAngle = -Math.sin(cyc) * 0.5;
      rightArmAngle = Math.sin(cyc) * 0.5;
      bodyBounce = Math.abs(Math.sin(cyc)) * -8;
    } else if (anim === "jump") {
      const cyc = Math.abs(Math.sin(t * 5.2));
      jumpOffset = -cyc * 64;
      leftArmAngle = 0.8 + cyc * 1.4;
      rightArmAngle = -0.8 - cyc * 1.4;
      leftLegAngle = cyc * 0.28;
      rightLegAngle = -cyc * 0.28;
    } else if (anim === "dance") {
      const cyc = t * 7.5;
      lean = Math.sin(cyc) * 0.14;
      bodyBounce = Math.abs(Math.sin(cyc)) * -10;
      leftArmAngle = 1.1 + Math.sin(cyc) * 0.8;
      rightArmAngle = -1.1 + Math.sin(cyc) * 0.8;
      leftLegAngle = Math.sin(cyc) * 0.25;
      rightLegAngle = -Math.sin(cyc) * 0.25;
    } else if (anim === "point") {
      rightArmAngle = -1.55;
      leftArmAngle = 0.35;
    } else if (anim === "celebrate") {
      const cyc = Math.abs(Math.sin(t * 6));
      jumpOffset = -cyc * 28;
      leftArmAngle = 2.4 + Math.sin(t * 10) * 0.2;
      rightArmAngle = -2.4 - Math.sin(t * 10) * 0.2;
    } else if (anim === "cycle") {
      const cyc = t * 9;
      bodyBounce = Math.abs(Math.sin(cyc)) * -5;
      jumpOffset = -22;
      leftLegAngle = Math.sin(cyc) * 0.65;
      rightLegAngle = -Math.sin(cyc) * 0.65;
      leftArmAngle = -0.75;
      rightArmAngle = -0.95;
    } else if (anim === "highfive") {
      const cyc = t * 7;
      bodyBounce = Math.abs(Math.sin(cyc)) * -6;
      jumpOffset = char.hasBicycle ? -22 : -8;
      leftLegAngle = char.hasBicycle ? Math.sin(cyc) * 0.55 : 0;
      rightLegAngle = char.hasBicycle ? -Math.sin(cyc) * 0.55 : 0;
      leftArmAngle = char.hasBicycle ? -0.7 : 0.25;
      rightArmAngle = -2.5 + Math.sin(t * 8) * 0.22;
    } else if (anim === "laugh") {
      bodyBounce = Math.abs(Math.sin(t * 11)) * -8;
      headTilt = Math.sin(t * 11) * 0.14 - 0.08;
      leftArmAngle = -0.5 + Math.sin(t * 11) * 0.25;
      rightArmAngle = 0.5 - Math.sin(t * 11) * 0.25;
    } else if (anim === "run") {
      const cyc = t * 14;
      bodyBounce = Math.abs(Math.sin(cyc)) * -12;
      headTilt = 0.12;
      leftLegAngle = Math.sin(cyc) * 0.85;
      rightLegAngle = -Math.sin(cyc) * 0.85;
      leftArmAngle = -Math.sin(cyc) * 0.9;
      rightArmAngle = Math.sin(cyc) * 0.9;
    } else if (anim === "sit") {
      jumpOffset = 36;
      leftLegAngle = -0.85;
      rightLegAngle = -0.65;
      leftArmAngle = -0.35;
      rightArmAngle = 0.35;
    } else if (anim === "fly") {
      jumpOffset = -85 + Math.sin(t * 4) * 18;
      headTilt = 0.15;
      leftArmAngle = -2.2 + Math.sin(t * 6) * 0.2;
      rightArmAngle = -2.2 - Math.sin(t * 6) * 0.2;
      leftLegAngle = 0.35;
      rightLegAngle = 0.2;
    }

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Selection ring in editor mode
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 74 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Ground shadow
    const shadowScale = clamp(1 + jumpOffset / 160, 0.55, 1);
    ctx.fillStyle = "rgba(15, 23, 42, 0.26)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 52 * scale * shadowScale, 13 * scale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flip & scale character
    ctx.scale(scale * flip, scale);
    ctx.translate(0, jumpOffset + bodyBounce);
    ctx.rotate(lean);

    const outline = "#1e293b";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = outline;

    const skin = char.skinColor || "#fed7aa";
    const shirt = char.shirtColor || "#3b82f6";
    const pants = char.pantsColor || "#1e293b";
    const hair = char.hairColor || "#3f2718";

    if (char.species && char.species !== "human") {
      draw2DAnimal(ctx, char, t, isSpeaking, {
        leftArmAngle, rightArmAngle, leftLegAngle, rightLegAngle, headBob, headTilt, anim, outline,
      });
      ctx.restore();
      return { x: pos.x, y: pos.y - 255 * scale + jumpOffset * scale };
    }

    // Optional superhero cape behind body
    if (char.accessory === "cape") {
      ctx.save();
      const flutter = Math.sin(t * 6) * 10;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-24, -148);
      ctx.quadraticCurveTo(-72 + flutter, -75, -86 + flutter, -22);
      ctx.lineTo(18, -32);
      ctx.lineTo(24, -148);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Legs
    function drawLeg(hipX, angle) {
      ctx.save();
      ctx.translate(hipX, -68);
      ctx.rotate(angle);
      ctx.fillStyle = pants;
      roundRectPath(ctx, -11, 0, 22, 56, 10);
      ctx.fill();
      ctx.stroke();
      // Shoe
      ctx.fillStyle = "#0f172a";
      roundRectPath(ctx, -12, 48, 32, 18, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawLeg(-16, leftLegAngle);
    drawLeg(16, rightLegAngle);

    // Back arm (left)
    function drawArm(shoulderX, angle) {
      ctx.save();
      ctx.translate(shoulderX, -142);
      ctx.rotate(angle);
      ctx.fillStyle = shirt;
      roundRectPath(ctx, -10, 0, 20, 48, 10);
      ctx.fill();
      ctx.stroke();
      // Hand
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(0, 52, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawArm(-34, leftArmAngle);

    // Torso
    ctx.fillStyle = shirt;
    roundRectPath(ctx, -34, -155, 68, 92, 22);
    ctx.fill();
    ctx.stroke();

    // Collar detail
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(0, -153, 16, 0, Math.PI);
    ctx.fill();

    // Bowtie accessory
    if (char.accessory === "bowtie") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(0, -145);
      ctx.lineTo(-16, -154);
      ctx.lineTo(-16, -136);
      ctx.closePath();
      ctx.moveTo(0, -145);
      ctx.lineTo(16, -154);
      ctx.lineTo(16, -136);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -145, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Front arm (right)
    drawArm(34, rightArmAngle);

    // Neck
    ctx.fillStyle = skin;
    ctx.fillRect(-10, -170, 20, 20);
    ctx.strokeRect(-10, -170, 20, 20);

    // Head
    ctx.save();
    ctx.translate(0, -214 + headBob);

    // Long hair back layer
    if (char.hairStyle === "long") {
      ctx.fillStyle = hair;
      roundRectPath(ctx, -50, -34, 100, 108, 34);
      ctx.fill();
      ctx.stroke();
    } else if (char.hairStyle === "bob") {
      ctx.fillStyle = hair;
      roundRectPath(ctx, -50, -34, 100, 74, 30);
      ctx.fill();
      ctx.stroke();
    }

    // Ears
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-44, 4, 10, 0, Math.PI * 2);
    ctx.arc(44, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face circle
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cheek blush
    ctx.fillStyle = "rgba(244, 63, 94, 0.22)";
    ctx.beginPath();
    ctx.ellipse(-24, 14, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(24, 14, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Blinking
    const blinkCycle = (t + (char.id ? char.id.length * 0.7 : 0)) % 3.8;
    const isBlinking = blinkCycle > 3.66;
    const expr = char.expression || "happy";

    function drawEye(ex, isRight) {
      if (isBlinking || (expr === "wink" && isRight)) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(ex, -2, 8, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3;
        const r = expr === "surprised" ? 11 : 9;
        ctx.beginPath();
        ctx.arc(ex, -4, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Pupil
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(ex + 2, -4, expr === "surprised" ? 4.2 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        // Sparkle
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex + 4, -7, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawEye(-16, false);
    drawEye(16, true);

    // Eyebrows
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    if (expr === "angry") {
      ctx.beginPath();
      ctx.moveTo(-26, -20);
      ctx.lineTo(-8, -14);
      ctx.moveTo(26, -20);
      ctx.lineTo(8, -14);
      ctx.stroke();
    } else if (expr === "sad") {
      ctx.beginPath();
      ctx.moveTo(-26, -14);
      ctx.lineTo(-8, -20);
      ctx.moveTo(26, -14);
      ctx.lineTo(8, -20);
      ctx.stroke();
    } else if (expr === "thinking") {
      ctx.beginPath();
      ctx.moveTo(-25, -18);
      ctx.lineTo(-8, -18);
      ctx.moveTo(8, -22);
      ctx.lineTo(25, -16);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-16, -16, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16, -16, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // Mouth with lip-sync when speaking or talking
    const mouthTalking = isSpeaking || anim === "talk";
    const talkOpen = mouthTalking ? 4 + Math.abs(Math.sin(t * 14)) * 10 : 0;

    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    if (mouthTalking && talkOpen > 5) {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.ellipse(0, 19, 12, talkOpen * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.ellipse(0, 22, 7, talkOpen * 0.3, 0, 0, Math.PI);
      ctx.fill();
    } else if (expr === "excited") {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.arc(0, 14, 15, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (expr === "surprised") {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.arc(0, 20, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "sad" || expr === "angry") {
      ctx.beginPath();
      ctx.arc(0, 28, 12, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    } else if (expr === "thinking") {
      ctx.beginPath();
      ctx.moveTo(-10, 20);
      ctx.lineTo(10, 18);
      ctx.stroke();
    } else {
      // Happy / cool / wink smile
      ctx.beginPath();
      ctx.arc(0, 12, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // Glasses / Sunglasses
    if (char.accessory === "glasses" || char.accessory === "sunglasses" || expr === "cool") {
      const dark = char.accessory === "sunglasses" || expr === "cool";
      ctx.fillStyle = dark ? "#0f172a" : "rgba(255,255,255,0.25)";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, -31, -15, 26, 20, 6);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 5, -15, 26, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(5, -5);
      ctx.stroke();
    }

    // Hair / Hat front layer
    drawHair(ctx, char.hairStyle || "short", hair);

    // Headphones
    if (char.accessory === "headphones") {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, -4, 48, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      roundRectPath(ctx, -55, -10, 14, 30, 6);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 41, -10, 14, 30, 6);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore(); // end head

    // 2D Bicycle under character when cycling or riding during high-five
    if (anim === "cycle" || (anim === "highfive" && char.hasBicycle)) {
      ctx.save();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 6;
      [-42, 42].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, -26, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.translate(wx, -26);
        ctx.rotate(t * 8);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#94a3b8";
        for (let s = 0; s < 4; s++) {
          ctx.beginPath();
          ctx.moveTo(-20, 0);
          ctx.lineTo(20, 0);
          ctx.stroke();
          ctx.rotate(Math.PI / 4);
        }
        ctx.restore();
      });
      ctx.strokeStyle = char.shirtColor || "#ef4444";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-42, -26);
      ctx.lineTo(-6, -56);
      ctx.lineTo(34, -56);
      ctx.lineTo(42, -26);
      ctx.moveTo(-6, -56);
      ctx.lineTo(0, -26);
      ctx.lineTo(34, -56);
      ctx.stroke();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(34, -56);
      ctx.lineTo(28, -76);
      ctx.lineTo(42, -78);
      ctx.stroke();
      ctx.restore();
    }

    // High-five sparkle burst
    if (anim === "highfive") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(54, -185, 10 + Math.abs(Math.sin(t * 8)) * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Confetti sparkles when celebrating
    if (anim === "celebrate") {
      const cols = ["#facc15", "#f43f5e", "#38bdf8", "#4ade80", "#a855f7"];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 2.2;
        const r = 68 + Math.sin(t * 5 + i) * 14;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r, -195 + Math.sin(ang) * r * 0.65, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawHair(ctx, style, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;

    if (style === "bald") {
      ctx.restore();
      return;
    }

    if (style === "short") {
      ctx.beginPath();
      ctx.arc(0, -8, 47, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(22, -24, 0, -28);
      ctx.quadraticCurveTo(-24, -22, -46, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "spiky") {
      ctx.beginPath();
      ctx.moveTo(-45, -8);
      ctx.lineTo(-42, -42);
      ctx.lineTo(-22, -32);
      ctx.lineTo(-14, -60);
      ctx.lineTo(2, -38);
      ctx.lineTo(18, -62);
      ctx.lineTo(28, -36);
      ctx.lineTo(46, -42);
      ctx.lineTo(45, -8);
      ctx.quadraticCurveTo(0, -28, -45, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "long" || style === "bob") {
      ctx.beginPath();
      ctx.arc(0, -8, 48, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(18, -18, 0, -22);
      ctx.quadraticCurveTo(-24, -18, -48, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "curly") {
      const puffs = [
        [-38, -22, 18],
        [-22, -40, 20],
        [0, -46, 22],
        [22, -40, 20],
        [38, -22, 18],
      ];
      puffs.forEach(([px, py, pr]) => {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (style === "bun") {
      ctx.beginPath();
      ctx.arc(0, -56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -8, 47, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(0, -26, -46, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "cap") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, -14, 46, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, -18, -22, 78, 12, 6);
      ctx.fill();
      ctx.stroke();
    } else if (style === "hat") {
      ctx.fillStyle = color;
      roundRectPath(ctx, -56, -34, 112, 14, 7);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, -34, -84, 68, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-34, -46, 68, 10);
    } else if (style === "crown") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-34, -36);
      ctx.lineTo(-38, -74);
      ctx.lineTo(-16, -54);
      ctx.lineTo(0, -80);
      ctx.lineTo(16, -54);
      ctx.lineTo(38, -74);
      ctx.lineTo(34, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw2DAnimal(ctx, char, t, isSpeaking, st) {
    const sp = char.species;
    const outline = st.outline || "#1e293b";
    const expr = char.expression || "happy";
    const mouthTalking = isSpeaking || st.anim === "talk";
    const talkOpen = mouthTalking ? 6 + Math.abs(Math.sin(t * 14)) * 12 : 0;
    const blinkCycle = (t + (char.id ? char.id.length * 0.7 : 0)) % 3.8;
    const isBlinking = blinkCycle > 3.66;

    const defaults = {
      rabbit: { fur: "#f8fafc", accent: "#f9a8d4", belly: "#ffffff", eye: "#2563eb" },
      monkey: { fur: "#92400e", accent: "#fde68a", belly: "#fef3c7", eye: "#1e293b" },
      elephant: { fur: "#94a3b8", accent: "#fbcfe8", belly: "#cbd5e1", eye: "#1e293b" },
      parrot: { fur: "#22c55e", accent: "#ef4444", belly: "#facc15", eye: "#0f172a" },
      lion: { fur: "#f59e0b", accent: "#b45309", belly: "#fef3c7", eye: "#1e293b" },
      tiger: { fur: "#f97316", accent: "#1e293b", belly: "#ffedd5", eye: "#1e293b" },
      dog: { fur: "#d97706", accent: "#78350f", belly: "#fef3c7", eye: "#1e293b" },
      cat: { fur: "#fb923c", accent: "#f9a8d4", belly: "#fff7ed", eye: "#16a34a" },
      bear: { fur: "#78350f", accent: "#d6b892", belly: "#fde68a", eye: "#1e293b" },
      fox: { fur: "#ea580c", accent: "#1e293b", belly: "#ffffff", eye: "#1e293b" },
      deer: { fur: "#b45309", accent: "#fef3c7", belly: "#fef3c7", eye: "#1e293b" },
    }[sp] || { fur: "#94a3b8", accent: "#fbcfe8", belly: "#ffffff", eye: "#1e293b" };

    const fur = char.skinColor || defaults.fur;
    const accent = char.hairColor || defaults.accent;
    const shirt = char.shirtColor || "";
    const eyeCol = defaults.eye;

    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;

    // Optional red backpack behind bunny/animal
    if (char.accessory === "backpack") {
      ctx.fillStyle = "#ef4444";
      roundRectPath(ctx, -50, -148, 32, 56, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fca5a5";
      roundRectPath(ctx, -44, -124, 20, 18, 5);
      ctx.fill(); ctx.stroke();
    }

    // PARROT (flying colorful bird)
    if (sp === "parrot") {
      const hover = Math.sin(t * 5) * 14 - 45;
      ctx.save();
      ctx.translate(0, hover);
      const wingFlap = Math.sin(t * (st.anim === "fly" || mouthTalking ? 16 : 8)) * 0.55;
      // Tail feathers
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath(); ctx.ellipse(-34, -45, 16, 42, 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.ellipse(-24, -40, 14, 38, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Back wing
      ctx.save(); ctx.translate(-26, -118); ctx.rotate(-0.6 - wingFlap);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.ellipse(-26, 0, 38, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(-18, 2, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Little bird feet
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-12, -62); ctx.lineTo(-16, -42); ctx.moveTo(12, -62); ctx.lineTo(16, -42); ctx.stroke();
      ctx.strokeStyle = outline; ctx.lineWidth = 4;
      // Body
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.ellipse(0, -112, 38, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(6, -104, 22, 32, 0, 0, Math.PI * 2); ctx.fill();
      // Front wing
      ctx.save(); ctx.translate(26, -118); ctx.rotate(0.6 + wingFlap);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.ellipse(26, 0, 38, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(18, 2, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Head + colorful crest
      ctx.save(); ctx.translate(4, -172 + st.headBob);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.ellipse(-8, -38, 9, 20, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(4, -40, 8, 18, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(10, -6, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = eyeCol;
      ctx.beginPath(); ctx.arc(13, -6, isBlinking ? 1.5 : 5, 0, Math.PI * 2); ctx.fill();
      // Curved yellow beak (opens with talkOpen)
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(28, -8); ctx.quadraticCurveTo(56, -4, 48, 12); ctx.lineTo(26, 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (talkOpen > 4) {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(26, 8); ctx.lineTo(44, 14 + talkOpen * 0.6); ctx.lineTo(24, 18 + talkOpen * 0.4); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    // Animated Tail behind body
    ctx.save();
    if (sp === "monkey") {
      const wag = Math.sin(t * 5) * 14;
      ctx.strokeStyle = fur; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-26, -78); ctx.bezierCurveTo(-88, -74, -92 + wag, -148, -56 + wag, -158); ctx.stroke();
    } else if (sp === "rabbit") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-38, -74, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (sp === "fox") {
      const wag = Math.sin(t * 4) * 10;
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.ellipse(-52, -82 + wag * 0.4, 34, 18, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-74, -92 + wag * 0.4, 12, 0, Math.PI * 2); ctx.fill();
    } else if (sp === "dog" || sp === "cat" || sp === "lion" || sp === "tiger") {
      const wag = Math.sin(t * 7) * 14;
      ctx.strokeStyle = fur; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-30, -76); ctx.quadraticCurveTo(-68, -96 + wag, -62, -134 + wag); ctx.stroke();
      if (sp === "lion") {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.arc(-62, -136 + wag, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (sp === "elephant") {
      ctx.strokeStyle = fur; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-48, -82); ctx.quadraticCurveTo(-70, -64, -64, -42); ctx.stroke();
    }
    ctx.restore();

    // Legs
    const legW = sp === "elephant" ? 30 : 22;
    const legH = sp === "elephant" ? 58 : 54;
    function drawAnimalLeg(hx, angle) {
      ctx.save(); ctx.translate(hx, -64); ctx.rotate(angle);
      ctx.fillStyle = fur;
      roundRectPath(ctx, -legW / 2, 0, legW, legH, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = sp === "elephant" ? "#e2e8f0" : defaults.belly;
      ctx.beginPath(); ctx.ellipse(2, legH - 2, legW * 0.62, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    drawAnimalLeg(sp === "elephant" ? -24 : -18, st.leftLegAngle);
    drawAnimalLeg(sp === "elephant" ? 24 : 18, st.rightLegAngle);

    // Back arm
    function drawAnimalArm(sx, angle) {
      ctx.save(); ctx.translate(sx, -138); ctx.rotate(angle);
      ctx.fillStyle = (sp === "monkey" && shirt) ? shirt : fur;
      roundRectPath(ctx, -10, 0, 20, 44, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.arc(0, 48, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    drawAnimalArm(sp === "elephant" ? -46 : -34, st.leftArmAngle);

    // Torso
    const bodyW = sp === "elephant" ? 104 : sp === "bear" ? 86 : 70;
    const bodyH = sp === "elephant" ? 98 : 90;
    ctx.fillStyle = (sp === "monkey" && shirt) ? shirt : fur;
    roundRectPath(ctx, -bodyW / 2, -152, bodyW, bodyH, 32);
    ctx.fill(); ctx.stroke();
    // Cute belly patch
    if (!(sp === "monkey" && shirt)) {
      ctx.fillStyle = defaults.belly;
      ctx.beginPath(); ctx.ellipse(0, -102, bodyW * 0.3, bodyH * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Tiger stripes on torso
    if (sp === "tiger") {
      ctx.fillStyle = "#1e293b";
      [-126, -106, -86].forEach((sy) => {
        ctx.fillRect(-bodyW / 2 + 2, sy, 16, 6);
        ctx.fillRect(bodyW / 2 - 18, sy, 16, 6);
      });
    }

    // Front arm
    drawAnimalArm(sp === "elephant" ? 46 : 34, st.rightArmAngle);

    // Head
    ctx.save();
    ctx.translate(0, -206 + st.headBob);
    ctx.rotate(st.headTilt || 0);

    // Lion mane behind head
    if (sp === "lion") {
      ctx.fillStyle = accent;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 48, Math.sin(a) * 48, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Species-specific Ears
    if (sp === "rabbit") {
      const earBob = Math.sin(t * 4) * 0.08;
      [-18, 18].forEach((ex, i) => {
        ctx.save(); ctx.translate(ex, -36); ctx.rotate((i === 0 ? -0.18 : 0.18) + earBob);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(0, -34, 14, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f9a8d4";
        ctx.beginPath(); ctx.ellipse(0, -32, 7, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    } else if (sp === "elephant") {
      const flap = Math.sin(t * 3.5) * 0.12;
      [-52, 52].forEach((ex, i) => {
        ctx.save(); ctx.translate(ex, -4); ctx.rotate(i === 0 ? -flap : flap);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(i === 0 ? -12 : 12, 6, 36, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fbcfe8";
        ctx.beginPath(); ctx.ellipse(i === 0 ? -10 : 10, 8, 22, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    } else if (sp === "monkey" || sp === "bear" || sp === "lion" || sp === "tiger") {
      const ey = sp === "monkey" ? 0 : -34;
      const ex = sp === "monkey" ? 48 : 34;
      [-ex, ex].forEach((xPos) => {
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.arc(xPos, ey, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = sp === "monkey" ? "#fde68a" : "#fbcfe8";
        ctx.beginPath(); ctx.arc(xPos, ey, 8, 0, Math.PI * 2); ctx.fill();
      });
    } else if (sp === "cat" || sp === "fox") {
      [-28, 28].forEach((ex, i) => {
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.moveTo(ex - 16, -24); ctx.lineTo(ex + (i === 0 ? -8 : 8), -62); ctx.lineTo(ex + 16, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f9a8d4";
        ctx.beginPath(); ctx.moveTo(ex - 8, -28); ctx.lineTo(ex + (i === 0 ? -4 : 4), -50); ctx.lineTo(ex + 8, -28); ctx.closePath(); ctx.fill();
      });
    } else if (sp === "dog") {
      [-42, 42].forEach((ex, i) => {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.ellipse(ex, 8, 16, 32, i === 0 ? 0.25 : -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (sp === "deer") {
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 6;
      [-18, 18].forEach((ex, i) => {
        const s = i === 0 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(ex, -38); ctx.lineTo(ex + s * 14, -72); ctx.moveTo(ex + s * 8, -56); ctx.lineTo(ex + s * 26, -64); ctx.stroke();
      });
      ctx.strokeStyle = outline; ctx.lineWidth = 4;
      [-38, 38].forEach((ex, i) => {
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(ex, -20, 18, 10, i === 0 ? -0.4 : 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    // Main Head Circle
    const headR = sp === "elephant" ? 50 : 45;
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.arc(0, 0, headR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Monkey tan face mask + playful hair tuft / Bear & Dog muzzle
    if (sp === "monkey") {
      // Playful hair tuft on top
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(-10, -44); ctx.quadraticCurveTo(-2, -68, 8, -44);
      ctx.moveTo(2, -45); ctx.quadraticCurveTo(16, -64, 18, -40);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(-15, -7, 21, 0, Math.PI * 2); ctx.arc(15, -7, 21, 0, Math.PI * 2); ctx.ellipse(0, 17, 32, 22, 0, 0, Math.PI * 2); ctx.fill();
    } else if (sp === "bear" || sp === "dog" || sp === "lion" || sp === "tiger" || sp === "fox") {
      ctx.fillStyle = defaults.belly;
      ctx.beginPath(); ctx.ellipse(0, 14, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Tiny blue bow on Baby Elephant (or bow accessory)
    if (char.accessory === "bow") {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(-14, -headR + 2, 14, 9, -0.3, 0, Math.PI * 2); ctx.ellipse(14, -headR + 2, 14, 9, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0284c7";
      ctx.beginPath(); ctx.arc(0, -headR + 2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Eyes
    [-16, 16].forEach((ex, i) => {
      if (isBlinking || (expr === "wink" && i === 1)) {
        ctx.strokeStyle = outline; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(ex, -6, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex, -6, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = eyeCol;
        ctx.beginPath(); ctx.arc(ex + 2, -6, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex + 4, -9, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Cheek blush
    ctx.fillStyle = "rgba(244, 63, 94, 0.25)";
    ctx.beginPath(); ctx.ellipse(-26, 10, 9, 5, 0, 0, Math.PI * 2); ctx.ellipse(26, 10, 9, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Elephant Trunk vs Animal Nose & Mouth
    if (sp === "elephant") {
      const sway = Math.sin(t * 4) * 10 + (mouthTalking ? 10 : 0);
      // Tusks for adult elephant
      if ((char.scale || 1) >= 1.0) {
        ctx.fillStyle = "#fefce8";
        ctx.beginPath(); ctx.ellipse(-22, 22, 6, 16, 0.35, 0, Math.PI * 2); ctx.ellipse(22, 22, 6, 16, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Mouth behind trunk
      if (talkOpen > 4) {
        ctx.fillStyle = "#991b1b";
        ctx.beginPath(); ctx.ellipse(0, 26, 12, talkOpen * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Curving trunk
      ctx.strokeStyle = outline; ctx.lineWidth = 22; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(18 + sway * 0.5, 42, 34 + sway, 28 - sway * 0.4); ctx.stroke();
      ctx.strokeStyle = fur; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(18 + sway * 0.5, 42, 34 + sway, 28 - sway * 0.4); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = outline;
    } else {
      // Cute Nose
      ctx.fillStyle = sp === "rabbit" || sp === "cat" ? "#f472b6" : "#1e293b";
      ctx.beginPath(); ctx.ellipse(0, 6, 8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      // Mouth
      if (mouthTalking && talkOpen > 4) {
        ctx.fillStyle = "#991b1b";
        ctx.beginPath(); ctx.ellipse(0, 22, 12, talkOpen * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (expr === "sad") {
        ctx.beginPath(); ctx.arc(0, 28, 10, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(-6, 16, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(6, 16, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
    }
    ctx.restore(); // end head
  }

  // ===================== PROPS =====================
  function drawProp(ctx, prop, t, isSelected) {
    const scale = prop.scale || 1;
    const floatY = prop.animate ? Math.sin(t * 3.5) * 9 : 0;

    ctx.save();
    ctx.translate(prop.x, prop.y + floatY);
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 56 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.scale(scale, scale);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1e293b";
    ctx.lineJoin = "round";

    switch (prop.type) {
      case "lightbulb": {
        const glow = 0.35 + 0.2 * Math.sin(t * 6);
        ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
        ctx.beginPath();
        ctx.arc(0, -10, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -12, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        roundRectPath(ctx, -12, 14, 24, 18, 5);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "laptop": {
        ctx.fillStyle = "#334155";
        roundRectPath(ctx, -40, -34, 80, 50, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(-33, -27, 66, 36);
        ctx.fillStyle = "#94a3b8";
        roundRectPath(ctx, -50, 16, 100, 12, 4);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "coffee": {
        ctx.fillStyle = "#ffffff";
        roundRectPath(ctx, -22, -16, 44, 46, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(22, 6, 12, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.fillStyle = "#92400e";
        ctx.fillRect(-18, -10, 36, 10);
        // Steam
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-8, -24);
        ctx.quadraticCurveTo(-14 + Math.sin(t * 4) * 5, -36, -6, -46);
        ctx.moveTo(8, -24);
        ctx.quadraticCurveTo(14 + Math.cos(t * 4) * 5, -36, 6, -46);
        ctx.stroke();
        break;
      }
      case "rocket": {
        ctx.save();
        ctx.rotate(-0.35);
        // Flame
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(-12, 34);
        ctx.lineTo(0, 58 + Math.sin(t * 20) * 8);
        ctx.lineTo(12, 34);
        ctx.closePath();
        ctx.fill();
        // Fins
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(-20, 8);
        ctx.lineTo(-36, 36);
        ctx.lineTo(-14, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(20, 8);
        ctx.lineTo(36, 36);
        ctx.lineTo(14, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Body
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Window
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(0, -8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
      case "trophy": {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(-28, -32);
        ctx.lineTo(28, -32);
        ctx.quadraticCurveTo(24, 10, 0, 14);
        ctx.quadraticCurveTo(-24, 10, -28, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-7, 14, 14, 18);
        ctx.strokeRect(-7, 14, 14, 18);
        ctx.fillStyle = "#92400e";
        roundRectPath(ctx, -24, 30, 48, 14, 4);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "gift": {
        ctx.fillStyle = "#ec4899";
        roundRectPath(ctx, -30, -20, 60, 52, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-7, -20, 14, 52);
        ctx.fillRect(-30, -2, 60, 14);
        ctx.strokeRect(-7, -20, 14, 52);
        break;
      }
      case "heart": {
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.moveTo(0, 28);
        ctx.bezierCurveTo(-44, 0, -40, -38, 0, -14);
        ctx.bezierCurveTo(40, -38, 44, 0, 0, 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "star": {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 36 : 16;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "megaphone": {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(-30, -8);
        ctx.lineTo(28, -30);
        ctx.lineTo(28, 22);
        ctx.lineTo(-30, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#334155";
        roundRectPath(ctx, -22, 8, 14, 26, 4);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "car": {
        ctx.fillStyle = "#ef4444";
        roundRectPath(ctx, -64, -14, 128, 38, 12);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#dc2626";
        roundRectPath(ctx, -38, -42, 76, 30, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#bae6fd";
        roundRectPath(ctx, -30, -36, 26, 18, 4); ctx.fill(); ctx.stroke();
        roundRectPath(ctx, 4, -36, 26, 18, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.arc(58, 0, 7, 0, Math.PI * 2); ctx.fill();
        [-38, 38].forEach((wx) => {
          ctx.fillStyle = "#1e293b";
          ctx.beginPath(); ctx.arc(wx, 24, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#cbd5e1";
          ctx.beginPath(); ctx.arc(wx, 24, 7, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "motorbike": {
        [-36, 36].forEach((wx) => {
          ctx.fillStyle = "#0f172a";
          ctx.beginPath(); ctx.arc(wx, 20, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#94a3b8";
          ctx.beginPath(); ctx.arc(wx, 20, 7, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = "#2563eb";
        roundRectPath(ctx, -32, -8, 66, 22, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0f172a";
        roundRectPath(ctx, -22, -16, 28, 10, 4); ctx.fill();
        ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(34, -28); ctx.lineTo(44, -26); ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(42, -10, 7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "boat": {
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-64, 0); ctx.lineTo(64, 0); ctx.lineTo(44, 30); ctx.lineTo(-44, 30);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(-52, 6, 104, 8);
        ctx.strokeStyle = "#78350f"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -56); ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.moveTo(3, -52); ctx.lineTo(42, -8); ctx.lineTo(3, -8); ctx.closePath();
        ctx.fill(); ctx.stroke();
        break;
      }
      case "tree":
      default: {
        ctx.fillStyle = "#c2410c";
        ctx.beginPath();
        ctx.moveTo(-22, 4);
        ctx.lineTo(22, 4);
        ctx.lineTo(16, 40);
        ctx.lineTo(-16, 40);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(0, -18, 26, 0, Math.PI * 2);
        ctx.arc(-18, -4, 18, 0, Math.PI * 2);
        ctx.arc(18, -4, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  // ===================== SPEECH BUBBLES & TEXT =====================
  const FONT_STACK = "'Noto Sans Telugu', 'Nirmala UI', 'Gautami', 'Kohinoor Telugu', 'Trebuchet MS', 'Segoe UI', sans-serif";
  const TELUGU_RE = /[\u0C00-\u0C7F]/;

  function splitGraphemes(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("te", { granularity: "grapheme" });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawSpeechBubble(ctx, text, targetX, targetY, style, sceneTime) {
    if (!text || !text.trim()) return;
    const appear = clamp(sceneTime / 0.25, 0, 1);
    const pop = easeOutBack(appear);

    // Grapheme-safe typewriter reveal (keeps Telugu gunintalu/ottulu intact)
    const graphemes = splitGraphemes(text);
    const charsVisible = Math.max(
      1,
      Math.floor(clamp((sceneTime - 0.08) * 34, 1, graphemes.length))
    );
    const shownText = sceneTime < 0.01 ? text : graphemes.slice(0, charsVisible).join("");
    const hasTelugu = TELUGU_RE.test(text);

    ctx.save();
    ctx.font = `bold ${hasTelugu ? 23 : 24}px ${FONT_STACK}`;
    const maxW = 440;
    const fullLines = wrapText(ctx, text, maxW);
    const shownLines = wrapText(ctx, shownText, maxW);

    let boxW = 150;
    fullLines.forEach((line) => {
      boxW = Math.max(boxW, ctx.measureText(line).width + 48);
    });
    const lineH = hasTelugu ? 38 : 32;
    const boxH = fullLines.length * lineH + 32;

    const bx = clamp(targetX - boxW / 2, 36, STAGE_W - boxW - 36);
    const by = clamp(targetY - boxH - 36, 36, 260);

    ctx.translate(bx + boxW / 2, by + boxH / 2);
    ctx.scale(pop, pop);
    ctx.translate(-(bx + boxW / 2), -(by + boxH / 2));

    // Drop shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    roundRectPath(ctx, bx + 5, by + 6, boxW, boxH, 24);
    ctx.fill();

    // Bubble fill & stroke
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    roundRectPath(ctx, bx, by, boxW, boxH, style === "thought" ? 34 : 22);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    const tailBaseX = clamp(targetX, bx + 38, bx + boxW - 38);
    if (style === "thought") {
      ctx.beginPath();
      ctx.arc(tailBaseX, by + boxH + 14, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tailBaseX + (targetX - tailBaseX) * 0.25, by + boxH + 30, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(tailBaseX - 14, by + boxH - 2);
      ctx.lineTo(clamp(targetX, bx + 12, bx + boxW - 12), by + boxH + 28);
      ctx.lineTo(tailBaseX + 14, by + boxH - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cover inner stroke seam
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tailBaseX - 13, by + boxH - 6, 26, 8);
    }

    // Text
    ctx.fillStyle = "#0f172a";
    ctx.textBaseline = "top";
    shownLines.forEach((line, idx) => {
      ctx.fillText(line, bx + 22, by + 16 + idx * lineH);
    });
    ctx.restore();
  }

  function drawTitleAndCaption(ctx, scene, sceneTime) {
    if (scene.title && scene.title.trim()) {
      const alpha = clamp(sceneTime / 0.35, 0, 1);
      ctx.save();
      ctx.globalAlpha = sceneTime < 0.01 ? 1 : alpha;
      ctx.font = `900 32px ${FONT_STACK}`;
      const tw = ctx.measureText(scene.title).width;
      const bw = Math.min(STAGE_W - 60, tw + 56);
      const bx = (STAGE_W - bw) / 2;
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      roundRectPath(ctx, bx, 22, bw, 60, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.title, STAGE_W / 2, 53);
      ctx.restore();
    }

    if (scene.caption && scene.caption.trim()) {
      ctx.save();
      ctx.font = `bold 23px ${FONT_STACK}`;
      const tw = ctx.measureText(scene.caption).width;
      const bw = Math.min(STAGE_W - 80, tw + 56);
      const bx = (STAGE_W - bw) / 2;
      ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
      roundRectPath(ctx, bx, STAGE_H - 72, bw, 50, 12);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.caption, STAGE_W / 2, STAGE_H - 46);
      ctx.restore();
    }
  }

  // ===================== SCENE RENDER =====================
  function renderSingleScene(ctx, scene, sceneTime, globalTime, selection) {
    const dur = Math.max(0.5, scene.duration || 4);
    const p = clamp(sceneTime / dur, 0, 1);

    ctx.save();

    // Camera motion
    const cam = scene.camera || "static";
    if (cam === "zoom-in") {
      const z = lerp(1, 1.12, p);
      ctx.translate(STAGE_W / 2, STAGE_H / 2);
      ctx.scale(z, z);
      ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
    } else if (cam === "zoom-out") {
      const z = lerp(1.12, 1, p);
      ctx.translate(STAGE_W / 2, STAGE_H / 2);
      ctx.scale(z, z);
      ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
    } else if (cam === "pan-left") {
      ctx.translate(STAGE_W / 2, STAGE_H / 2);
      ctx.scale(1.08, 1.08);
      ctx.translate(-STAGE_W / 2 + lerp(32, -32, p), -STAGE_H / 2);
    } else if (cam === "pan-right") {
      ctx.translate(STAGE_W / 2, STAGE_H / 2);
      ctx.scale(1.08, 1.08);
      ctx.translate(-STAGE_W / 2 + lerp(-32, 32, p), -STAGE_H / 2);
    }

    if (scene.customBg && global.CartoonFX) {
      global.CartoonFX.drawCustomBg(ctx, scene.customBg, STAGE_W, STAGE_H);
    } else {
      drawBackground(ctx, scene.background || "park", globalTime);
    }

    // Draw props
    (scene.props || []).forEach((prop) => {
      const isSel = selection && selection.kind === "prop" && selection.id === prop.id;
      drawProp(ctx, prop, globalTime, isSel);
    });

    // Draw characters sorted by y so foreground overlaps naturally
    const chars = [...(scene.characters || [])].sort((a, b) => a.y - b.y);
    let speakerChar = null;
    chars.forEach((char) => {
      const isSpeaking =
        Boolean(scene.dialogue && scene.dialogue.trim()) &&
        scene.speakerId === char.id;
      if (isSpeaking) speakerChar = char;
      const isSel = selection && selection.kind === "character" && selection.id === char.id;
      drawCharacter(ctx, char, globalTime, sceneTime, dur, isSpeaking, isSel);
    });

    // Speech bubble
    if (scene.dialogue && scene.dialogue.trim()) {
      let tx = STAGE_W / 2;
      let ty = 340;
      if (speakerChar) {
        const pos = getCharacterStagePos(speakerChar, sceneTime, dur);
        tx = pos.x;
        ty = pos.y - 265 * (speakerChar.scale || 1);
      }
      drawSpeechBubble(
        ctx,
        scene.dialogue,
        tx,
        ty,
        scene.bubbleStyle || "speech",
        sceneTime
      );
    }

    ctx.restore();

    // Title & Caption stay crisp above camera zoom
    drawTitleAndCaption(ctx, scene, sceneTime);
  }

  // Offscreen buffer for transitions
  let prevCanvas = null;
  function getPrevCanvas() {
    if (!prevCanvas) {
      prevCanvas = document.createElement("canvas");
      prevCanvas.width = STAGE_W;
      prevCanvas.height = STAGE_H;
    }
    return prevCanvas;
  }

  function renderProjectFrame(ctx, project, playTime, selection) {
    const scenes = project.scenes || [];
    if (!scenes.length) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      return { sceneIndex: -1, sceneTime: 0 };
    }

    let acc = 0;
    let idx = scenes.length - 1;
    let sceneTime = scenes[idx].duration || 4;
    for (let i = 0; i < scenes.length; i++) {
      const dur = Math.max(0.5, scenes[i].duration || 4);
      if (playTime < acc + dur || i === scenes.length - 1) {
        idx = i;
        sceneTime = clamp(playTime - acc, 0, dur);
        break;
      }
      acc += dur;
    }

    const current = scenes[idx];
    const trans = current.transition || "fade";
    const transDur = 0.55;

    if (idx > 0 && sceneTime < transDur && trans !== "cut" && !selection) {
      const prev = scenes[idx - 1];
      const p = easeInOutQuad(clamp(sceneTime / transDur, 0, 1));
      const pCanvas = getPrevCanvas();
      const pCtx = pCanvas.getContext("2d");
      renderSingleScene(pCtx, prev, prev.duration || 4, playTime, null);

      ctx.clearRect(0, 0, STAGE_W, STAGE_H);
      if (trans === "fade") {
        ctx.drawImage(pCanvas, 0, 0);
        ctx.save();
        ctx.globalAlpha = p;
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "slide") {
        ctx.drawImage(pCanvas, -STAGE_W * p, 0);
        ctx.save();
        ctx.translate(STAGE_W * (1 - p), 0);
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "zoom") {
        ctx.drawImage(pCanvas, 0, 0);
        ctx.save();
        ctx.globalAlpha = p;
        ctx.translate(STAGE_W / 2, STAGE_H / 2);
        const s = lerp(0.85, 1, p);
        ctx.scale(s, s);
        ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "iris") {
        ctx.drawImage(pCanvas, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(STAGE_W / 2, STAGE_H / 2, p * 820, 0, Math.PI * 2);
        ctx.clip();
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else {
        renderSingleScene(ctx, current, sceneTime, playTime, null);
      }
    } else {
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);
      renderSingleScene(ctx, current, sceneTime, playTime, selection);
    }

    return { sceneIndex: idx, sceneTime };
  }

  // ===================== SHARED VIDEO FX (2D & 3D) =====================
  const customBgCache = new Map();
  function drawCustomBg(ctx, dataUrl, W, H) {
    if (!dataUrl) return false;
    let img = customBgCache.get(dataUrl);
    if (!img) {
      img = new Image();
      img.src = dataUrl;
      customBgCache.set(dataUrl, img);
    }
    if (img.complete && img.naturalWidth > 0) {
      const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      return true;
    }
    return false;
  }

  function drawWeather(ctx, weather, t, W, H) {
    if (!weather || weather === "none") return;
    ctx.save();
    if (weather === "rain") {
      ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 85; i++) {
        const rx = ((i * 97.3 + t * 220) % (W + 120)) - 60;
        const ry = ((i * 61.7 + t * 760) % (H + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 26);
        ctx.stroke();
      }
    } else if (weather === "snow") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (let i = 0; i < 70; i++) {
        const sx = (i * 113.1 + Math.sin(t * 1.6 + i) * 32 + W) % W;
        const sy = (i * 53.7 + t * (55 + (i % 5) * 14)) % H;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (weather === "sunset") {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(251, 146, 60, 0.28)");
      g.addColorStop(0.55, "rgba(249, 115, 22, 0.16)");
      g.addColorStop(1, "rgba(124, 45, 18, 0.26)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const sun = ctx.createRadialGradient(W * 0.78, H * 0.22, 10, W * 0.78, H * 0.22, 260);
      sun.addColorStop(0, "rgba(254, 240, 138, 0.55)");
      sun.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    } else if (weather === "confetti") {
      const colors = ["#facc15", "#f43f5e", "#38bdf8", "#22c55e", "#a855f7", "#fb923c"];
      for (let i = 0; i < 65; i++) {
        const cx = (i * 89.3 + Math.sin(t * 2 + i) * 40 + W) % W;
        const cy = (i * 47.9 + t * (120 + (i % 4) * 28)) % H;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 4 + i);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(-5, -3, 10, 6);
        ctx.restore();
      }
    } else if (weather === "sparkles") {
      for (let i = 0; i < 45; i++) {
        const x = (i * 127.7 + Math.cos(t + i) * 24 + W) % W;
        const y = (i * 73.1 - t * 38 + H * 10) % H;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.5 + i));
        const r = 3 + (i % 4) * 1.5;
        ctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - r * 2);
        ctx.lineTo(x + r * 0.5, y - r * 0.5);
        ctx.lineTo(x + r * 2, y);
        ctx.lineTo(x + r * 0.5, y + r * 0.5);
        ctx.lineTo(x, y + r * 2);
        ctx.lineTo(x - r * 0.5, y + r * 0.5);
        ctx.lineTo(x - r * 2, y);
        ctx.lineTo(x - r * 0.5, y - r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function applyFilter(ctx, filterId, W, H) {
    if (!filterId || filterId === "none") return;
    ctx.save();
    if (filterId === "cinematic") {
      ctx.fillStyle = "rgba(14, 116, 144, 0.10)";
      ctx.fillRect(0, 0, W, H);
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.65);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,6,23,0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      // Subtle cinema letterbox bars
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(0, 0, W, 32);
      ctx.fillRect(0, H - 32, W, 32);
    } else if (filterId === "warm") {
      ctx.fillStyle = "rgba(251, 146, 60, 0.18)";
      ctx.fillRect(0, 0, W, H);
    } else if (filterId === "vibrant") {
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
      ctx.fillRect(0, 0, W, H);
    } else if (filterId === "vintage") {
      ctx.fillStyle = "rgba(180, 130, 70, 0.24)";
      ctx.fillRect(0, 0, W, H);
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.62);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(40,20,5,0.48)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    } else if (filterId === "bw") {
      ctx.globalCompositeOperation = "saturation";
      ctx.fillStyle = "hsl(0, 0%, 50%)";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawTitleCard(ctx, title, subtitle, progress, W, H, isOutro) {
    if (!title) return;
    ctx.save();
    const fadeIn = clamp(progress / 0.2, 0, 1);
    const fadeOut = clamp((1 - progress) / 0.2, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, 0, W, H);
    if (isOutro) {
      g.addColorStop(0, "rgba(15, 23, 42, 0.92)");
      g.addColorStop(1, "rgba(49, 46, 129, 0.92)");
    } else {
      g.addColorStop(0, "rgba(15, 23, 42, 0.90)");
      g.addColorStop(1, "rgba(12, 74, 110, 0.90)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#facc15";
    ctx.font = `800 58px ${FONT_STACK}`;
    ctx.fillText(title, W / 2, H / 2 - (subtitle ? 26 : 0), W - 120);
    if (subtitle) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 28px ${FONT_STACK}`;
      ctx.fillText(subtitle, W / 2, H / 2 + 44, W - 160);
    }
    ctx.restore();
  }

  global.CartoonFX = {
    drawCustomBg,
    drawWeather,
    applyFilter,
    drawTitleCard,
  };

  global.CartoonRenderer2D = {
    STAGE_W,
    STAGE_H,
    BACKGROUNDS,
    SPECIES,
    EXPRESSIONS,
    ANIMATIONS,
    HAIR_STYLES,
    ACCESSORIES,
    PROP_TYPES,
    TRANSITIONS,
    CAMERA_MODES,
    renderSingleScene,
    renderProjectFrame,
    getCharacterStagePos,
    setCameraOrbit: function () {},
    is3D: false,
  };
  if (!global.CartoonRenderer) global.CartoonRenderer = global.CartoonRenderer2D;
})(window);
