// Cartoon Studio 3D WebGL Rendering & Animation Engine (1280x720 HD)
// Zero-dependency WebGL 3D Toon Engine + HD Telugu/English 2D Overlay Compositor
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

  const SPECIES = ["human", "rabbit", "monkey", "elephant", "parrot", "lion", "tiger", "dog", "cat", "bear", "fox", "deer", "squirrel"];
  const EXPRESSIONS = ["happy", "excited", "surprised", "thinking", "cool", "wink", "sad", "angry"];
  const ANIMATIONS = ["idle", "talk", "wave", "walk", "run", "jump", "dance", "laugh", "sit", "fly", "point", "celebrate", "cycle", "highfive"];
  const HAIR_STYLES = ["short", "spiky", "long", "curly", "bob", "bun", "bald", "cap", "hat", "crown"];
  const ACCESSORIES = ["none", "glasses", "sunglasses", "bowtie", "headphones", "cape", "backpack", "bow"];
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
  const CAMERA_MODES = ["orbit-right", "orbit-left", "static", "zoom-in", "zoom-out", "pan-left", "pan-right", "high-angle", "close-up"];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function hexToRgb(hex) {
    const clean = String(hex || "#ffffff").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean, 16);
    if (Number.isNaN(num)) return [1, 1, 1];
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
  }

  // ===================== 4x4 MATRIX MATH =====================
  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Copy(m) { return new Float32Array(m); }
  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }
  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }
  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1,
    ]);
  }
  function mat4Translate(m, x, y, z) {
    const t = mat4Identity();
    t[12] = x; t[13] = y; t[14] = z;
    return mat4Mul(m, t);
  }
  function mat4Scale(m, x, y, z) {
    const s = mat4Identity();
    s[0] = x; s[5] = y; s[10] = z;
    return mat4Mul(m, s);
  }
  function mat4RotateX(m, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const r = mat4Identity();
    r[5] = c; r[6] = s; r[9] = -s; r[10] = c;
    return mat4Mul(m, r);
  }
  function mat4RotateY(m, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const r = mat4Identity();
    r[0] = c; r[2] = -s; r[8] = s; r[10] = c;
    return mat4Mul(m, r);
  }
  function mat4RotateZ(m, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const r = mat4Identity();
    r[0] = c; r[1] = s; r[4] = -s; r[5] = c;
    return mat4Mul(m, r);
  }
  function project3Dto2D(vp, x, y, z) {
    const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
    const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
    const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    if (Math.abs(cw) < 1e-5) return { x: STAGE_W / 2, y: STAGE_H / 2 };
    return {
      x: ((cx / cw) * 0.5 + 0.5) * STAGE_W,
      y: (0.5 - (cy / cw) * 0.5) * STAGE_H,
    };
  }

  // Convert legacy 2D stage coords (0..1280, 0..720) to 3D world coords
  function stageToWorldX(px) { return ((px - 640) / 640) * 5.2; }
  function stageToWorldZ(py, zExtra) { return ((py - 610) / 140) * 1.4 + (zExtra || 0); }

  // ===================== PROCEDURAL 3D MESH BUILDERS =====================
  function buildBoxGeo() {
    const p = [], n = [], idx = [];
    const faces = [
      [[0,0,1],  [-0.5,-0.5,0.5], [0.5,-0.5,0.5], [0.5,0.5,0.5], [-0.5,0.5,0.5]],
      [[0,0,-1], [0.5,-0.5,-0.5], [-0.5,-0.5,-0.5], [-0.5,0.5,-0.5], [0.5,0.5,-0.5]],
      [[0,1,0],  [-0.5,0.5,0.5], [0.5,0.5,0.5], [0.5,0.5,-0.5], [-0.5,0.5,-0.5]],
      [[0,-1,0], [-0.5,-0.5,-0.5], [0.5,-0.5,-0.5], [0.5,-0.5,0.5], [-0.5,-0.5,0.5]],
      [[1,0,0],  [0.5,-0.5,0.5], [0.5,-0.5,-0.5], [0.5,0.5,-0.5], [0.5,0.5,0.5]],
      [[-1,0,0], [-0.5,-0.5,-0.5], [-0.5,-0.5,0.5], [-0.5,0.5,0.5], [-0.5,0.5,-0.5]],
    ];
    faces.forEach((f, fi) => {
      const [norm, ...verts] = f;
      verts.forEach((v) => { p.push(...v); n.push(...norm); });
      const b = fi * 4;
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    return { positions: new Float32Array(p), normals: new Float32Array(n), indices: new Uint16Array(idx) };
  }

  function buildSphereGeo(latBands = 18, lonBands = 24) {
    const p = [], n = [], idx = [];
    for (let lat = 0; lat <= latBands; lat++) {
      const th = (lat * Math.PI) / latBands;
      const sinT = Math.sin(th), cosT = Math.cos(th);
      for (let lon = 0; lon <= lonBands; lon++) {
        const ph = (lon * 2 * Math.PI) / lonBands;
        const x = Math.cos(ph) * sinT;
        const y = cosT;
        const z = Math.sin(ph) * sinT;
        p.push(x * 0.5, y * 0.5, z * 0.5);
        n.push(x, y, z);
      }
    }
    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const first = lat * (lonBands + 1) + lon;
        const second = first + lonBands + 1;
        idx.push(first, second, first + 1, second, second + 1, first + 1);
      }
    }
    return { positions: new Float32Array(p), normals: new Float32Array(n), indices: new Uint16Array(idx) };
  }

  function buildCylinderGeo(seg = 22, topR = 0.5, botR = 0.5) {
    const p = [], n = [], idx = [];
    const slope = botR - topR;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nl = Math.hypot(ca, slope, sa) || 1;
      p.push(ca * topR, 0.5, sa * topR); n.push(ca / nl, slope / nl, sa / nl);
      p.push(ca * botR, -0.5, sa * botR); n.push(ca / nl, slope / nl, sa / nl);
    }
    for (let i = 0; i < seg; i++) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
    // Top cap
    const topCenter = p.length / 3;
    p.push(0, 0.5, 0); n.push(0, 1, 0);
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      p.push(Math.cos(a) * topR, 0.5, Math.sin(a) * topR); n.push(0, 1, 0);
    }
    for (let i = 0; i < seg; i++) idx.push(topCenter, topCenter + 1 + i + 1, topCenter + 1 + i);
    // Bottom cap
    const botCenter = p.length / 3;
    p.push(0, -0.5, 0); n.push(0, -1, 0);
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      p.push(Math.cos(a) * botR, -0.5, Math.sin(a) * botR); n.push(0, -1, 0);
    }
    for (let i = 0; i < seg; i++) idx.push(botCenter, botCenter + 1 + i, botCenter + 1 + i + 1);
    return { positions: new Float32Array(p), normals: new Float32Array(n), indices: new Uint16Array(idx) };
  }

  function buildTorusGeo(R = 0.5, r = 0.12, segR = 24, segr = 12) {
    const p = [], n = [], idx = [];
    for (let i = 0; i <= segR; i++) {
      const u = (i / segR) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j <= segr; j++) {
        const v = (j / segr) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const x = (R + r * cv) * cu;
        const y = r * sv;
        const z = (R + r * cv) * su;
        p.push(x, y, z);
        n.push(cv * cu, sv, cv * su);
      }
    }
    for (let i = 0; i < segR; i++) {
      for (let j = 0; j < segr; j++) {
        const a = i * (segr + 1) + j;
        const b = a + segr + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return { positions: new Float32Array(p), normals: new Float32Array(n), indices: new Uint16Array(idx) };
  }

  // ===================== WEBGL ENGINE SINGLETON =====================
  let glCanvas = null;
  let gl = null;
  let prog = null;
  let loc = {};
  let meshes = {};
  let currentVP = mat4Identity();
  let currentEye = [0, 2.3, 9.5];
  let matrixStack = [mat4Identity()];

  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uModel;
    uniform mat4 uVP;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = normalize(mat3(uModel) * aNorm);
      gl_Position = uVP * wp;
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    uniform vec3 uColor;
    uniform vec3 uLightDir;
    uniform vec3 uEyePos;
    uniform vec3 uFogColor;
    uniform float uEmissive;
    uniform float uShininess;
    uniform float uAlpha;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 L = normalize(uLightDir);
      vec3 V = normalize(uEyePos - vWorldPos);
      float ndl = max(dot(N, L), 0.0);
      // Soft Pixar-inspired wrap-diffuse + warm subsurface glow + studio fill light
      float wrap = clamp(dot(N, L) * 0.55 + 0.45, 0.0, 1.0);
      float fill = max(dot(N, normalize(vec3(-L.x, 0.4, 0.65))), 0.0) * 0.28;
      // Soft hemisphere ambient (warm studio sky + peach bounce)
      float hemi = N.y * 0.5 + 0.5;
      vec3 ambient = mix(vec3(0.38, 0.34, 0.40), vec3(0.68, 0.68, 0.74), hemi);
      // Warm subsurface scatter on curved edges
      float sss = pow(1.0 - max(dot(N, V), 0.0), 1.8) * 0.14;
      // Crisp specular highlight for animated film sheen
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), uShininess) * 0.46;
      // Soft studio Fresnel Rim Light
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.28;
      vec3 col = uColor * (ambient + wrap * 0.82 + fill + uEmissive) + uColor * vec3(1.0, 0.78, 0.68) * sss + vec3(spec) + vec3(rim * 0.98, rim * 0.96, rim);
      // Subtle atmospheric depth fog only on distant background
      float dist = length(uEyePos - vWorldPos);
      float fogF = clamp((dist - 20.0) / 32.0, 0.0, 0.42);
      col = mix(col, uFogColor, fogF);
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  function initWebGL() {
    if (gl) return true;
    glCanvas = document.createElement("canvas");
    glCanvas.width = STAGE_W;
    glCanvas.height = STAGE_H;
    gl = glCanvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true, alpha: true });
    if (!gl) return false;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS_SRC));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uVP: gl.getUniformLocation(prog, "uVP"),
      uColor: gl.getUniformLocation(prog, "uColor"),
      uLightDir: gl.getUniformLocation(prog, "uLightDir"),
      uEyePos: gl.getUniformLocation(prog, "uEyePos"),
      uFogColor: gl.getUniformLocation(prog, "uFogColor"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
      uShininess: gl.getUniformLocation(prog, "uShininess"),
      uAlpha: gl.getUniformLocation(prog, "uAlpha"),
    };

    function upload(geo) {
      const pBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
      const nBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);
      const iBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);
      return { pBuf, nBuf, iBuf, count: geo.indices.length };
    }

    meshes = {
      box: upload(buildBoxGeo()),
      sphere: upload(buildSphereGeo(26, 36)),
      cyl: upload(buildCylinderGeo(28, 0.5, 0.5)),
      cone: upload(buildCylinderGeo(22, 0.0, 0.5)),
      taper: upload(buildCylinderGeo(22, 0.36, 0.5)),
      torus: upload(buildTorusGeo(0.5, 0.11, 24, 12)),
    };

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  function pushM() { matrixStack.push(mat4Copy(matrixStack[matrixStack.length - 1])); }
  function popM() { if (matrixStack.length > 1) matrixStack.pop(); }
  function topM() { return matrixStack[matrixStack.length - 1]; }
  function setM(m) { matrixStack[matrixStack.length - 1] = m; }
  function T(x, y, z) { setM(mat4Translate(topM(), x, y, z)); }
  function S(x, y, z) { setM(mat4Scale(topM(), x, y, z)); }
  function RX(a) { setM(mat4RotateX(topM(), a)); }
  function RY(a) { setM(mat4RotateY(topM(), a)); }
  function RZ(a) { setM(mat4RotateZ(topM(), a)); }

  function drawMesh(name, color, opts = {}) {
    const m = meshes[name];
    if (!m) return;
    const rgb = typeof color === "string" ? hexToRgb(color) : color;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.pBuf);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, m.nBuf);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.iBuf);
    gl.uniformMatrix4fv(loc.uModel, false, topM());
    gl.uniform3f(loc.uColor, rgb[0], rgb[1], rgb[2]);
    gl.uniform1f(loc.uEmissive, opts.emissive || 0.0);
    gl.uniform1f(loc.uShininess, opts.shininess || 28.0);
    gl.uniform1f(loc.uAlpha, opts.alpha !== undefined ? opts.alpha : 1.0);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  }

  // ===================== 3D ENVIRONMENTS =====================
  const BG_PALETTES = {
    park: { top: "#38bdf8", bot: "#bae6fd", fog: [0.72, 0.90, 0.99], light: [0.5, 0.9, 0.6] },
    city: { top: "#60a5fa", bot: "#fed7aa", fog: [0.95, 0.85, 0.72], light: [0.6, 0.85, 0.5] },
    office: { top: "#e2e8f0", bot: "#cbd5e1", fog: [0.88, 0.91, 0.94], light: [0.3, 0.9, 0.6] },
    space: { top: "#020617", bot: "#1e1b4b", fog: [0.06, 0.06, 0.18], light: [0.6, 0.7, 0.8] },
    beach: { top: "#0ea5e9", bot: "#bae6fd", fog: [0.72, 0.90, 0.99], light: [0.5, 0.95, 0.4] },
    classroom: { top: "#fef9c3", bot: "#fde68a", fog: [0.98, 0.95, 0.80], light: [0.3, 0.9, 0.6] },
    stage: { top: "#0f172a", bot: "#312e81", fog: [0.10, 0.11, 0.28], light: [0.2, 0.95, 0.7] },
    livingroom: { top: "#ffedd5", bot: "#fed7aa", fog: [0.98, 0.90, 0.80], light: [0.4, 0.85, 0.6] },
  };

  function draw3DTree(x, z, scale = 1) {
    pushM();
    T(x, 0, z);
    S(scale, scale, scale);
    // Trunk
    pushM(); T(0, 1.1, 0); S(0.45, 2.2, 0.45); drawMesh("cyl", "#8B5A2B"); popM();
    // 3D Foliage puffs
    pushM(); T(0, 2.6, 0); S(1.9, 1.7, 1.9); drawMesh("sphere", "#22c55e"); popM();
    pushM(); T(-0.85, 2.1, 0.2); S(1.3, 1.2, 1.3); drawMesh("sphere", "#16a34a"); popM();
    pushM(); T(0.85, 2.1, -0.15); S(1.35, 1.2, 1.35); drawMesh("sphere", "#4ade80"); popM();
    popM();
  }

  function draw3DCloud(x, y, z, scale = 1) {
    pushM();
    T(x, y, z);
    S(scale, scale, scale);
    pushM(); S(1.4, 0.9, 1.0); drawMesh("sphere", "#ffffff", { emissive: 0.28 }); popM();
    pushM(); T(-0.8, -0.1, 0.1); S(1.0, 0.7, 0.8); drawMesh("sphere", "#ffffff", { emissive: 0.25 }); popM();
    pushM(); T(0.85, -0.12, -0.05); S(1.05, 0.72, 0.85); drawMesh("sphere", "#ffffff", { emissive: 0.25 }); popM();
    popM();
  }

  function draw3DEnvironment(bgId, t) {
    if (bgId === "park") {
      // Grass floor
      pushM(); T(0, -0.25, -2); S(36, 0.5, 28); drawMesh("box", "#22c55e"); popM();
      // Winding path
      pushM(); T(0, 0.01, -1); S(2.8, 0.04, 16); drawMesh("box", "#fde68a"); popM();
      // Distant hills
      pushM(); T(-7, 0.3, -10); S(10, 3.6, 5); drawMesh("sphere", "#4ade80"); popM();
      pushM(); T(6, 0.4, -11); S(12, 4.2, 5.5); drawMesh("sphere", "#16a34a"); popM();
      // 3D Trees
      draw3DTree(-5.2, -3.5, 1.15);
      draw3DTree(5.4, -3.8, 1.1);
      draw3DTree(-3.4, -7.2, 0.9);
      draw3DTree(3.8, -7.6, 0.95);
      // 3D Park bench
      pushM(); T(-3.0, 0.45, -2.5); RY(0.35);
      pushM(); S(1.8, 0.12, 0.55); drawMesh("box", "#92400e"); popM();
      pushM(); T(0, 0.35, -0.24); S(1.8, 0.45, 0.1); drawMesh("box", "#b45309"); popM();
      pushM(); T(-0.7, -0.22, 0); S(0.12, 0.45, 0.45); drawMesh("box", "#334155"); popM();
      pushM(); T(0.7, -0.22, 0); S(0.12, 0.45, 0.45); drawMesh("box", "#334155"); popM();
      popM();
      // Sun & drifting 3D clouds
      pushM(); T(6.2, 5.8, -9); S(1.8, 1.8, 1.8); drawMesh("sphere", "#facc15", { emissive: 0.65 }); popM();
      draw3DCloud(((t * 0.45 + 3) % 16) - 8, 5.2, -8, 1.0);
      draw3DCloud(((t * 0.32 + 10) % 16) - 8, 4.6, -9.5, 0.85);
    } else if (bgId === "forest") {
      // Magical Forest meadow + sparkling river + rainbow waterfall + butterflies
      pushM(); T(0, -0.25, 0); S(38, 0.5, 24); drawMesh("box", "#22c55e"); popM();
      // River pool
      pushM(); T(4.2, 0.02, -3.5); S(6.5, 0.06, 4.2); drawMesh("cyl", "#38bdf8", { shininess: 64 }); popM();
      // Rocky cliff & shimmering waterfall
      pushM(); T(4.6, 2.4, -7.8); S(4.2, 5.2, 2.2); drawMesh("box", "#64748b"); popM();
      pushM(); T(4.6, 2.5, -6.6); S(1.8, 5.0, 0.25); drawMesh("box", "#7dd3fc", { emissive: 0.35, shininess: 80 }); popM();
      // Rainbow arc above waterfall
      const rCols = ["#f43f5e", "#facc15", "#4ade80", "#38bdf8", "#a855f7"];
      rCols.forEach((col, i) => {
        pushM(); T(4.6, 4.8, -7.4); RX(Math.PI / 2); S(5.2 - i * 0.32, 0.16, 5.2 - i * 0.32); drawMesh("torus", col, { emissive: 0.4, alpha: 0.65 }); popM();
      });
      // Giant magical forest trees
      [[-7.2, -5.2, 1.35], [-4.4, -6.8, 1.1], [-1.0, -7.8, 1.2], [7.8, -5.0, 1.3]].forEach(([tx, tz, sc]) => {
        pushM(); T(tx, 0, tz); S(sc, sc, sc);
        pushM(); T(0, 1.8, 0); S(0.62, 3.6, 0.62); drawMesh("cyl", "#78350f"); popM();
        pushM(); T(0, 4.1, 0); S(2.8, 2.6, 2.8); drawMesh("sphere", "#16a34a"); popM();
        pushM(); T(-1.1, 3.4, 0.3); S(1.9, 1.8, 1.9); drawMesh("sphere", "#15803d"); popM();
        pushM(); T(1.1, 3.5, -0.2); S(1.8, 1.7, 1.8); drawMesh("sphere", "#22c55e"); popM();
        popM();
      });
      // Wildflowers
      const fCols = ["#f43f5e", "#facc15", "#e879f9", "#fb923c", "#ffffff"];
      for (let i = 0; i < 12; i++) {
        const fx = -7.5 + i * 1.35;
        const fz = -1.6 - (i % 3) * 1.4;
        pushM(); T(fx, 0.14, fz); S(0.26, 0.14, 0.26); drawMesh("sphere", fCols[i % fCols.length], { emissive: 0.2 }); popM();
      }
      // Fluttering 3D butterflies
      for (let i = 0; i < 4; i++) {
        const bx = ((t * 1.2 + i * 3.8) % 14) - 7;
        const by = 2.4 + Math.sin(t * 3 + i * 1.7) * 0.6;
        const bz = -2.2 - (i % 2) * 2.0;
        const flap = Math.sin(t * 14 + i) * 0.6;
        const bCol = ["#f472b6", "#facc15", "#38bdf8", "#c084fc"][i];
        pushM(); T(bx, by, bz);
        pushM(); RZ(flap); T(-0.14, 0, 0); S(0.26, 0.04, 0.2); drawMesh("sphere", bCol, { emissive: 0.45 }); popM();
        pushM(); RZ(-flap); T(0.14, 0, 0); S(0.26, 0.04, 0.2); drawMesh("sphere", bCol, { emissive: 0.45 }); popM();
        popM();
      }
      pushM(); T(-5.5, 6.2, -9.5); S(1.8, 1.8, 1.8); drawMesh("sphere", "#fde047", { emissive: 0.7 }); popM();
    } else if (bgId === "city") {
      // Sidewalk & road
      pushM(); T(0, -0.25, 0); S(36, 0.5, 22); drawMesh("box", "#cbd5e1"); popM();
      pushM(); T(0, 0.01, -4.5); S(36, 0.05, 4.2); drawMesh("box", "#334155"); popM();
      for (let rx = -14; rx <= 14; rx += 3.2) {
        pushM(); T(rx, 0.04, -4.5); S(1.5, 0.03, 0.18); drawMesh("box", "#facc15", { emissive: 0.2 }); popM();
      }
      // 3D Skyscrapers
      const bldgs = [
        [-8.5, 4.5, -9, 2.6, 9, 2.6, "#475569"],
        [-5.2, 5.5, -9.5, 2.8, 11, 2.8, "#0284c7"],
        [-1.8, 3.8, -9, 2.5, 7.6, 2.5, "#7c3aed"],
        [1.8, 6.0, -10, 3.0, 12, 3.0, "#334155"],
        [5.4, 4.2, -9, 2.6, 8.4, 2.6, "#0f766e"],
        [8.8, 5.0, -9.5, 2.8, 10, 2.8, "#64748b"],
      ];
      bldgs.forEach(([x, y, z, w, h, d, col]) => {
        pushM(); T(x, y, z); S(w, h, d); drawMesh("box", col); popM();
        // Glowing window bands
        for (let wy = 1.2; wy < h - 0.8; wy += 1.4) {
          pushM(); T(x, wy, z + d * 0.5 + 0.03); S(w * 0.72, 0.45, 0.05); drawMesh("box", "#fef08a", { emissive: 0.45 }); popM();
        }
      });
      // Animated 3D car driving
      const carX = ((t * 2.8) % 24) - 12;
      pushM(); T(carX, 0.45, -4.5);
      pushM(); S(2.2, 0.65, 1.1); drawMesh("box", "#ef4444"); popM();
      pushM(); T(-0.1, 0.55, 0); S(1.2, 0.5, 0.95); drawMesh("box", "#dc2626"); popM();
      pushM(); T(0.65, -0.25, 0.55); RX(Math.PI / 2); S(0.42, 0.16, 0.42); drawMesh("cyl", "#0f172a"); popM();
      pushM(); T(-0.65, -0.25, 0.55); RX(Math.PI / 2); S(0.42, 0.16, 0.42); drawMesh("cyl", "#0f172a"); popM();
      popM();
    } else if (bgId === "office") {
      // Wood floor & back wall
      pushM(); T(0, -0.25, 0); S(26, 0.5, 18); drawMesh("box", "#d6b892"); popM();
      pushM(); T(0, 4.2, -5.2); S(26, 9, 0.4); drawMesh("box", "#f1f5f9"); popM();
      // 3D Window
      pushM(); T(-4.0, 3.2, -4.9); S(4.2, 3.0, 0.15); drawMesh("box", "#7dd3fc", { emissive: 0.25 }); popM();
      pushM(); T(-4.0, 3.2, -4.8); S(0.14, 3.0, 0.22); drawMesh("box", "#334155"); popM();
      // 3D Whiteboard + 3D bar chart
      pushM(); T(1.8, 3.2, -4.9); S(4.6, 2.6, 0.14); drawMesh("box", "#ffffff", { emissive: 0.1 }); popM();
      pushM(); T(0.6, 2.6, -4.78); S(0.45, 0.9, 0.1); drawMesh("box", "#3b82f6"); popM();
      pushM(); T(1.4, 2.85, -4.78); S(0.45, 1.4, 0.1); drawMesh("box", "#10b981"); popM();
      pushM(); T(2.2, 3.15, -4.78); S(0.45, 2.0, 0.1); drawMesh("box", "#f59e0b"); popM();
      // 3D Desk
      pushM(); T(3.4, 1.05, -2.6); S(3.2, 0.18, 1.3); drawMesh("box", "#92400e"); popM();
      pushM(); T(2.0, 0.5, -2.6); S(0.18, 1.0, 1.1); drawMesh("box", "#78350f"); popM();
      pushM(); T(4.8, 0.5, -2.6); S(0.18, 1.0, 1.1); drawMesh("box", "#78350f"); popM();
    } else if (bgId === "space") {
      // Moon ground
      pushM(); T(0, -0.4, 0); S(36, 0.8, 26); drawMesh("box", "#94a3b8"); popM();
      // Craters
      [[-4, -2, 1.4], [3.5, -3.5, 1.8], [0.5, -6, 2.1]].forEach(([cx, cz, r]) => {
        pushM(); T(cx, 0.04, cz); S(r, 0.15, r); drawMesh("torus", "#64748b"); popM();
      });
      // Ringed 3D Saturn planet
      pushM(); T(4.8, 4.4, -9.5);
      pushM(); S(2.6, 2.6, 2.6); drawMesh("sphere", "#f97316", { emissive: 0.25 }); popM();
      pushM(); RX(0.45); RZ(-0.3); S(4.6, 0.35, 4.6); drawMesh("torus", "#fde047", { emissive: 0.3 }); popM();
      popM();
      // Blue planet left
      pushM(); T(-5.6, 4.6, -10.5); S(1.8, 1.8, 1.8); drawMesh("sphere", "#38bdf8", { emissive: 0.25 }); popM();
      // Twinkling 3D stars
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 3.7) % 18) - 9;
        const sy = 1.8 + ((i * 2.3) % 5.5);
        const sc = 0.09 + 0.04 * Math.sin(t * 3 + i);
        pushM(); T(sx, sy, -11); S(sc, sc, sc); drawMesh("sphere", "#ffffff", { emissive: 0.9 }); popM();
      }
    } else if (bgId === "beach") {
      // Sand & ocean
      pushM(); T(0, -0.25, 1.5); S(36, 0.5, 14); drawMesh("box", "#fde68a"); popM();
      pushM(); T(0, -0.28 + Math.sin(t * 2) * 0.05, -10); S(40, 0.5, 12); drawMesh("box", "#0284c7", { shininess: 64 }); popM();
      // 3D Palm tree
      pushM(); T(-4.8, 0, -3.2);
      pushM(); T(0, 1.8, 0); RZ(-0.18); S(0.42, 3.8, 0.42); drawMesh("cyl", "#92400e"); popM();
      pushM(); T(0.35, 3.6, 0); RY(t * 0.25);
      for (let i = 0; i < 6; i++) {
        pushM(); RY((i * Math.PI) / 3); RZ(1.1); T(0, 1.0, 0); S(0.45, 2.0, 0.2); drawMesh("cone", "#16a34a"); popM();
      }
      popM();
      popM();
      // 3D Beach umbrella
      pushM(); T(4.6, 0, -3.4);
      pushM(); T(0, 1.3, 0); S(0.1, 2.6, 0.1); drawMesh("cyl", "#f8fafc"); popM();
      pushM(); T(0, 2.6, 0); S(2.8, 0.75, 2.8); drawMesh("cone", "#f43f5e"); popM();
      popM();
      pushM(); T(6.0, 5.8, -10); S(2.0, 2.0, 2.0); drawMesh("sphere", "#fde047", { emissive: 0.7 }); popM();
    } else if (bgId === "classroom") {
      pushM(); T(0, -0.25, 0); S(26, 0.5, 18); drawMesh("box", "#d6b892"); popM();
      pushM(); T(0, 4.2, -5.2); S(26, 9, 0.4); drawMesh("box", "#fef9c3"); popM();
      // 3D Chalkboard
      pushM(); T(0, 3.2, -4.9); S(7.2, 3.0, 0.18); drawMesh("box", "#92400e"); popM();
      pushM(); T(0, 3.2, -4.82); S(6.7, 2.55, 0.12); drawMesh("box", "#14532d"); popM();
      // 3D Globe on desk
      pushM(); T(4.4, 0.9, -3.2); S(2.0, 0.16, 1.1); drawMesh("box", "#92400e"); popM();
      pushM(); T(4.4, 1.55, -3.2); RY(t * 0.6); S(0.85, 0.85, 0.85); drawMesh("sphere", "#38bdf8"); popM();
    } else if (bgId === "stage") {
      // Polished stage floor
      pushM(); T(0, -0.25, 0); S(26, 0.5, 16); drawMesh("box", "#78350f", { shininess: 60 }); popM();
      pushM(); T(0, 4.4, -5.6); S(26, 9.5, 0.4); drawMesh("box", "#1e1b4b"); popM();
      // 3D Red theater curtain columns
      for (let i = 0; i < 4; i++) {
        pushM(); T(-7.2 + i * 0.65, 4.2, -4.8); S(0.75, 8.8, 0.75); drawMesh("cyl", "#b91c1c"); popM();
        pushM(); T(7.2 - i * 0.65, 4.2, -4.8); S(0.75, 8.8, 0.75); drawMesh("cyl", "#b91c1c"); popM();
      }
      // Animated 3D Spotlight cones
      pushM(); T(-2.6, 5.2, -2.0); RZ(Math.sin(t) * 0.25); S(2.4, 7.5, 2.4); drawMesh("cone", "#facc15", { emissive: 0.6, alpha: 0.16 }); popM();
      pushM(); T(2.6, 5.2, -2.0); RZ(Math.cos(t * 0.8) * 0.25); S(2.4, 7.5, 2.4); drawMesh("cone", "#38bdf8", { emissive: 0.6, alpha: 0.16 }); popM();
    } else {
      // livingroom
      pushM(); T(0, -0.25, 0); S(26, 0.5, 18); drawMesh("box", "#b45309"); popM();
      pushM(); T(0, 4.2, -5.2); S(26, 9, 0.4); drawMesh("box", "#ffedd5"); popM();
      pushM(); T(0, 0.02, 0.2); S(7.5, 0.04, 4.0); drawMesh("cyl", "#0d9488"); popM();
      // 3D Cozy Couch
      pushM(); T(0, 0.55, -3.4); S(4.6, 0.9, 1.5); drawMesh("box", "#2563eb"); popM();
      pushM(); T(0, 1.25, -4.0); S(4.6, 1.1, 0.45); drawMesh("box", "#1d4ed8"); popM();
      // 3D Bookshelf
      pushM(); T(5.2, 2.1, -4.2); S(2.0, 4.2, 0.8); drawMesh("box", "#92400e"); popM();
    }
  }

  // ===================== 3D ARTICULATED CHARACTER =====================
  function getCharacterWorldPos(char, sceneTime, sceneDuration) {
    let sx = char.x;
    if (char.animation === "walk" && typeof char.walkToX === "number") {
      const p = clamp(sceneTime / Math.max(0.5, sceneDuration), 0, 1);
      sx = lerp(char.x, char.walkToX, easeInOutQuad(p));
    }
    return {
      x: stageToWorldX(sx),
      y: 0,
      z: stageToWorldZ(char.y, char.z || 0),
    };
  }

  function draw3DCharacter(char, t, sceneTime, sceneDuration, isSpeaking, isSelected) {
    const pos = getCharacterWorldPos(char, sceneTime, sceneDuration);
    const scale = char.scale || 1;
    const anim = char.animation || "idle";
    const rotYDeg = typeof char.rotY === "number" ? char.rotY : (char.flip ? -24 : 24);
    const rotY = (rotYDeg * Math.PI) / 180;

    let bodyBounce = 0;
    let headBob = Math.sin(t * 2.2) * 0.012;
    let lArmX = 0, lArmZ = 0.22, rArmX = 0, rArmZ = -0.22;
    let lLegX = 0, rLegX = 0;
    let jumpY = 0;
    let twistY = 0;
    let headTiltZ = 0;

    if (anim === "talk" || isSpeaking) {
      lArmX = -0.32 + Math.sin(t * 4.5) * 0.14;
      rArmX = -0.38 + Math.cos(t * 4.2) * 0.16;
      headBob = Math.sin(t * 5) * 0.018;
    }
    if (anim === "wave") {
      rArmZ = -2.35 + Math.sin(t * 6.5) * 0.25;
      rArmX = -0.25;
    } else if (anim === "walk") {
      const cyc = t * 5.2;
      lLegX = Math.sin(cyc) * 0.35;
      rLegX = -Math.sin(cyc) * 0.35;
      lArmX = -Math.sin(cyc) * 0.32;
      rArmX = Math.sin(cyc) * 0.32;
      bodyBounce = 0;
    } else if (anim === "jump") {
      const cyc = Math.abs(Math.sin(t * 4.5));
      jumpY = cyc * 0.55;
      lArmZ = 0.7 + cyc * 1.1;
      rArmZ = -0.7 - cyc * 1.1;
    } else if (anim === "dance") {
      const cyc = t * 5.0;
      twistY = Math.sin(cyc) * 0.2;
      bodyBounce = 0;
      lArmZ = 1.0 + Math.sin(cyc) * 0.55;
      rArmZ = -1.0 + Math.sin(cyc) * 0.55;
      lLegX = Math.sin(cyc) * 0.15;
      rLegX = -Math.sin(cyc) * 0.15;
    } else if (anim === "point") {
      rArmX = -1.45;
      rArmZ = -0.15;
    } else if (anim === "celebrate") {
      jumpY = 0;
      bodyBounce = 0;
      lArmZ = 2.35 + Math.sin(t * 6) * 0.15;
      rArmZ = -2.35 - Math.sin(t * 6) * 0.15;
    } else if (anim === "cycle") {
      const cyc = t * 7.5;
      bodyBounce = 0;
      jumpY = 0.28;
      lLegX = Math.sin(cyc) * 0.6;
      rLegX = -Math.sin(cyc) * 0.6;
      lArmX = -0.85;
      rArmX = -0.85;
      lArmZ = 0.12;
      rArmZ = -0.12;
    } else if (anim === "highfive") {
      const cyc = t * 6.5;
      bodyBounce = 0;
      jumpY = char.hasBicycle ? 0.28 : 0;
      lLegX = char.hasBicycle ? Math.sin(cyc) * 0.5 : 0;
      rLegX = char.hasBicycle ? -Math.sin(cyc) * 0.5 : 0;
      lArmX = char.hasBicycle ? -0.75 : 0;
      rArmZ = -2.45 + Math.sin(t * 6) * 0.18;
      rArmX = -0.35;
    } else if (anim === "laugh") {
      bodyBounce = 0;
      headTiltZ = Math.sin(t * 7) * 0.08;
      lArmZ = 0.35 + Math.sin(t * 7) * 0.15;
      rArmZ = -0.35 - Math.sin(t * 7) * 0.15;
    } else if (anim === "run") {
      const cyc = t * 9.5;
      bodyBounce = 0;
      lLegX = Math.sin(cyc) * 0.65;
      rLegX = -Math.sin(cyc) * 0.65;
      lArmX = -Math.sin(cyc) * 0.65;
      rArmX = Math.sin(cyc) * 0.65;
    } else if (anim === "sit") {
      jumpY = -0.38;
      lLegX = -1.1;
      rLegX = -0.95;
      lArmX = -0.45;
      rArmX = -0.45;
    } else if (anim === "fly") {
      jumpY = 1.15 + Math.sin(t * 4) * 0.22;
      lArmZ = 2.2 + Math.sin(t * 6) * 0.2;
      rArmZ = -2.2 - Math.sin(t * 6) * 0.2;
      lLegX = 0.35;
      rLegX = 0.2;
    }

    const skin = char.skinColor || "#fed7aa";
    const shirt = char.shirtColor || "#3b82f6";
    const pants = char.pantsColor || "#1e293b";
    const hair = char.hairColor || "#3f2718";

    pushM();
    T(pos.x, pos.y, pos.z);

    // 3D Ground shadow
    const shScale = clamp(1 - jumpY * 0.35, 0.55, 1) * scale;
    pushM(); T(0, 0.02, 0); S(1.25 * shScale, 0.02, 1.0 * shScale); drawMesh("cyl", "#0f172a", { alpha: 0.32 }); popM();

    // Editor 3D selection ring
    if (isSelected) {
      pushM(); T(0, 0.06, 0); S(1.75 * scale, 0.2, 1.75 * scale); drawMesh("torus", "#facc15", { emissive: 0.7 }); popM();
    }

    S(scale, scale, scale);
    T(0, jumpY + bodyBounce, 0);
    RY(rotY + twistY);

    if (char.species && char.species !== "human") {
      draw3DAnimal(char, t, isSpeaking, { lArmX, lArmZ, rArmX, rArmZ, lLegX, rLegX, headBob, headTiltZ, anim });
      popM();
      return { x: pos.x, y: pos.y + (3.25 + jumpY) * scale, z: pos.z };
    }

    // Legs
    function drawLeg3D(hx, rx) {
      pushM();
      T(hx, 0.85, 0);
      RX(rx);
      pushM(); T(0, -0.35, 0); S(0.28, 0.68, 0.28); drawMesh("cyl", pants); popM();
      pushM(); T(0, -0.74, 0.08); S(0.32, 0.22, 0.48); drawMesh("sphere", "#0f172a"); popM();
      popM();
    }
    drawLeg3D(-0.22, lLegX);
    drawLeg3D(0.22, rLegX);

    // 3D Rounded Torso
    pushM(); T(0, 1.38, 0); S(0.88, 1.08, 0.62); drawMesh("sphere", shirt); popM();

    // Superhero 3D Cape
    if (char.accessory === "cape") {
      pushM(); T(0, 1.32, -0.38); RX(0.25 + Math.sin(t * 6) * 0.1); S(0.95, 1.3, 0.1); drawMesh("box", "#ef4444"); popM();
    }
    // 3D Bowtie
    if (char.accessory === "bowtie") {
      pushM(); T(0, 1.82, 0.30);
      pushM(); T(-0.12, 0, 0); RZ(0.3); S(0.18, 0.14, 0.08); drawMesh("cone", "#ef4444"); popM();
      pushM(); T(0.12, 0, 0); RZ(-0.3); S(0.18, 0.14, 0.08); drawMesh("cone", "#ef4444"); popM();
      pushM(); S(0.1, 0.1, 0.1); drawMesh("sphere", "#dc2626"); popM();
      popM();
    }

    // Arms
    function drawArm3D(sx, ax, az) {
      pushM();
      T(sx, 1.72, 0);
      RX(ax); RZ(az);
      pushM(); T(0, -0.32, 0); S(0.24, 0.62, 0.24); drawMesh("cyl", shirt); popM();
      pushM(); T(0, -0.68, 0); S(0.26, 0.26, 0.26); drawMesh("sphere", skin); popM();
      popM();
    }
    drawArm3D(-0.52, lArmX, lArmZ);
    drawArm3D(0.52, rArmX, rArmZ);

    // Neck
    pushM(); T(0, 1.96, 0); S(0.26, 0.22, 0.26); drawMesh("cyl", skin); popM();

    // 3D Head
    pushM();
    T(0, 2.52 + headBob, 0);
    // Main head sphere
    pushM(); S(1.12, 1.08, 1.06); drawMesh("sphere", skin, { shininess: 22 }); popM();
    // 3D Ears
    pushM(); T(-0.54, 0.0, 0); S(0.22, 0.26, 0.18); drawMesh("sphere", skin); popM();
    pushM(); T(0.54, 0.0, 0); S(0.22, 0.26, 0.18); drawMesh("sphere", skin); popM();
    // Cute 3D Nose
    pushM(); T(0, -0.02, 0.54); S(0.16, 0.14, 0.18); drawMesh("sphere", skin); popM();

    // 3D Eyes & Blinking
    const blinkCycle = (t + (char.id ? char.id.length * 0.7 : 0)) % 3.8;
    const isBlinking = blinkCycle > 3.66;
    const expr = char.expression || "happy";

    function drawEye3D(ex, isRight) {
      if (isBlinking || (expr === "wink" && isRight)) {
        pushM(); T(ex, 0.09, 0.50); S(0.24, 0.045, 0.08); drawMesh("sphere", "#1e293b"); popM();
      } else {
        const es = expr === "surprised" ? 0.30 : 0.27;
        // Soft dark lash rim + big glossy white sclera
        pushM(); T(ex, 0.125, 0.455); S(es * 1.08, es * 0.92, es * 0.72); drawMesh("sphere", "#1e1b18"); popM();
        pushM(); T(ex, 0.105, 0.465); S(es, es * 1.02, es * 0.82); drawMesh("sphere", "#ffffff", { emissive: 0.22, shininess: 90 }); popM();
        // Warm brown iris + deep pupil + dual Pixar catchlights
        pushM(); T(ex + (isRight ? -0.01 : 0.01), 0.10, 0.535); S(es * 0.64, es * 0.66, es * 0.45); drawMesh("sphere", "#451a03", { shininess: 120 }); popM();
        pushM(); T(ex + (isRight ? -0.01 : 0.01), 0.10, 0.565); S(es * 0.40, es * 0.42, es * 0.32); drawMesh("sphere", "#09090b", { shininess: 128 }); popM();
        pushM(); T(ex + 0.045, 0.145, 0.595); S(0.055, 0.055, 0.04); drawMesh("sphere", "#ffffff", { emissive: 0.95 }); popM();
        pushM(); T(ex - 0.035, 0.065, 0.592); S(0.028, 0.028, 0.03); drawMesh("sphere", "#ffffff", { emissive: 0.85 }); popM();
      }
      // Soft rosy Pixar cheek blush
      pushM(); T(ex * 1.55, -0.07, 0.47); S(0.20, 0.12, 0.10); drawMesh("sphere", "#fb7185", { alpha: 0.36 }); popM();
    }
    drawEye3D(-0.22, false);
    drawEye3D(0.22, true);

    // Expressive Curved 3D Eyebrows
    const browTilt = expr === "angry" ? 0.32 : expr === "sad" ? -0.28 : 0.08;
    pushM(); T(-0.22, 0.30, 0.48); RZ(-browTilt); S(0.24, 0.06, 0.09); drawMesh("sphere", hair); popM();
    pushM(); T(0.22, 0.30, 0.48); RZ(browTilt); S(0.24, 0.06, 0.09); drawMesh("sphere", hair); popM();

    // 3D Toothy Pixar Smile & Lip-Sync Mouth
    const mouthTalking = isSpeaking || anim === "talk";
    const talkOpen = mouthTalking ? 0.08 + Math.abs(Math.sin(t * 14)) * 0.14 : 0;
    if (mouthTalking && talkOpen > 0.1) {
      pushM(); T(0, -0.22, 0.49); S(0.26, talkOpen, 0.12); drawMesh("sphere", "#991b1b"); popM();
      pushM(); T(0, -0.18, 0.52); S(0.20, 0.055, 0.06); drawMesh("sphere", "#ffffff", { emissive: 0.25 }); popM();
    } else if (expr === "surprised") {
      pushM(); T(0, -0.23, 0.50); S(0.16, 0.16, 0.1); drawMesh("sphere", "#991b1b"); popM();
    } else if (expr === "sad" || expr === "angry") {
      pushM(); T(0, -0.22, 0.49); S(0.22, 0.05, 0.08); drawMesh("sphere", "#7f1d1d"); popM();
    } else {
      // Bright friendly toothy smile!
      pushM(); T(0, -0.21, 0.485); S(0.30, 0.12, 0.10); drawMesh("sphere", "#991b1b"); popM();
      pushM(); T(0, -0.195, 0.515); S(0.25, 0.075, 0.07); drawMesh("sphere", "#ffffff", { emissive: 0.3, shininess: 100 }); popM();
    }

    // 3D Glasses / Sunglasses
    if (char.accessory === "glasses" || char.accessory === "sunglasses" || expr === "cool") {
      const dark = char.accessory === "sunglasses" || expr === "cool";
      const gCol = dark ? "#0f172a" : "#e2e8f0";
      pushM(); T(-0.21, 0.1, 0.55); S(0.28, 0.2, 0.06); drawMesh("box", gCol, { alpha: dark ? 0.95 : 0.45, shininess: 80 }); popM();
      pushM(); T(0.21, 0.1, 0.55); S(0.28, 0.2, 0.06); drawMesh("box", gCol, { alpha: dark ? 0.95 : 0.45, shininess: 80 }); popM();
      pushM(); T(0, 0.12, 0.55); S(0.16, 0.04, 0.05); drawMesh("box", "#0f172a"); popM();
    }

    // 3D Hair / Headgear
    draw3DHair(char.hairStyle || "short", hair);

    // 3D Headphones
    if (char.accessory === "headphones") {
      pushM(); T(0, 0.08, 0); RX(Math.PI / 2); S(1.22, 1.22, 0.9); drawMesh("torus", "#ef4444"); popM();
      pushM(); T(-0.58, 0.02, 0); S(0.22, 0.34, 0.3); drawMesh("sphere", "#1e293b"); popM();
      pushM(); T(0.58, 0.02, 0); S(0.22, 0.34, 0.3); drawMesh("sphere", "#1e293b"); popM();
    }

    popM(); // end head

    // 3D Bicycle under character when cycling or riding during high-five
    if (anim === "cycle" || (anim === "highfive" && char.hasBicycle)) {
      const bikeCol = char.shirtColor || "#ef4444";
      pushM();
      pushM(); T(0, 0.42, -0.72); RY(Math.PI / 2); RX(t * 8); S(0.82, 0.82, 0.5); drawMesh("torus", "#1e293b"); popM();
      pushM(); T(0, 0.42, 0.72); RY(Math.PI / 2); RX(t * 8); S(0.82, 0.82, 0.5); drawMesh("torus", "#1e293b"); popM();
      pushM(); T(0, 0.42, -0.72); S(0.16, 0.16, 0.16); drawMesh("sphere", "#e2e8f0"); popM();
      pushM(); T(0, 0.42, 0.72); S(0.16, 0.16, 0.16); drawMesh("sphere", "#e2e8f0"); popM();
      pushM(); T(0, 0.82, 0); S(0.08, 0.08, 1.35); drawMesh("box", bikeCol); popM();
      pushM(); T(0, 0.65, -0.2); S(0.08, 0.6, 0.08); drawMesh("box", bikeCol); popM();
      pushM(); T(0, 0.98, -0.22); S(0.24, 0.08, 0.34); drawMesh("box", "#0f172a"); popM();
      pushM(); T(0, 0.88, 0.64); RX(-0.2); S(0.08, 0.85, 0.08); drawMesh("box", "#94a3b8"); popM();
      pushM(); T(0, 1.28, 0.56); S(0.75, 0.07, 0.07); drawMesh("box", "#0f172a"); popM();
      popM();
    }

    // High-five sparkle burst
    if (anim === "highfive") {
      const pulse = 0.7 + Math.abs(Math.sin(t * 8)) * 0.6;
      pushM(); T(0.65, 2.55, 0.3); S(0.22 * pulse, 0.22 * pulse, 0.22 * pulse); drawMesh("sphere", "#facc15", { emissive: 0.7 }); popM();
    }

    // 3D Confetti when celebrating
    if (anim === "celebrate") {
      const cols = ["#facc15", "#f43f5e", "#38bdf8", "#4ade80", "#a855f7"];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 2.4;
        pushM();
        T(Math.cos(ang) * 1.1, 2.7 + Math.sin(t * 5 + i) * 0.35, Math.sin(ang) * 1.1);
        RY(t * 4 + i); RX(t * 3);
        S(0.14, 0.14, 0.14);
        drawMesh("box", cols[i % cols.length], { emissive: 0.35 });
        popM();
      }
    }

    popM();
    return { x: pos.x, y: pos.y + (3.25 + jumpY) * scale, z: pos.z };
  }

  function draw3DAnimal(char, t, isSpeaking, st) {
    const sp = char.species;
    const expr = char.expression || "happy";
    const mouthTalking = isSpeaking || st.anim === "talk";
    const talkOpen = mouthTalking ? 0.08 + Math.abs(Math.sin(t * 14)) * 0.14 : 0;
    const blinkCycle = (t + (char.id ? char.id.length * 0.7 : 0)) % 3.8;
    const isBlinking = blinkCycle > 3.66;

    const defaults = {
      rabbit: { fur: "#f8fafc", accent: "#f9a8d4", belly: "#ffffff", eye: "#2563eb" },
      monkey: { fur: "#92400e", accent: "#fde68a", belly: "#fef3c7", eye: "#0f172a" },
      elephant: { fur: "#94a3b8", accent: "#fbcfe8", belly: "#cbd5e1", eye: "#0f172a" },
      parrot: { fur: "#22c55e", accent: "#ef4444", belly: "#facc15", eye: "#0f172a" },
      lion: { fur: "#f59e0b", accent: "#b45309", belly: "#fef3c7", eye: "#0f172a" },
      tiger: { fur: "#f97316", accent: "#1e293b", belly: "#ffedd5", eye: "#0f172a" },
      dog: { fur: "#d97706", accent: "#78350f", belly: "#fef3c7", eye: "#0f172a" },
      cat: { fur: "#fb923c", accent: "#f9a8d4", belly: "#fff7ed", eye: "#16a34a" },
      bear: { fur: "#78350f", accent: "#d6b892", belly: "#fde68a", eye: "#0f172a" },
      fox: { fur: "#ea580c", accent: "#1e293b", belly: "#ffffff", eye: "#0f172a" },
      deer: { fur: "#b45309", accent: "#fef3c7", belly: "#fef3c7", eye: "#0f172a" },
      squirrel: { fur: "#b45309", accent: "#78350f", belly: "#f8fafc", eye: "#451a03" },
    }[sp] || { fur: "#94a3b8", accent: "#fbcfe8", belly: "#ffffff", eye: "#0f172a" };

    const fur = char.skinColor || defaults.fur;
    const accent = char.hairColor || defaults.accent;
    const shirt = char.shirtColor || "";
    const eyeCol = defaults.eye;

    // 3D PARROT (hovering colorful bird)
    if (sp === "parrot") {
      const hover = 0.65 + Math.sin(t * 5) * 0.16;
      const flap = Math.sin(t * (st.anim === "fly" || mouthTalking ? 16 : 8)) * 0.55;
      pushM();
      T(0, hover, 0);
      // Body & yellow belly
      pushM(); T(0, 1.3, 0); S(0.86, 1.15, 0.78); drawMesh("sphere", fur); popM();
      pushM(); T(0, 1.25, 0.24); S(0.55, 0.75, 0.48); drawMesh("sphere", "#facc15"); popM();
      // Flapping red & yellow wings
      [-1, 1].forEach((side) => {
        pushM(); T(side * 0.46, 1.4, 0); RZ(side * (0.45 + flap));
        pushM(); T(side * 0.36, 0, 0); S(0.82, 0.22, 0.42); drawMesh("sphere", "#ef4444"); popM();
        pushM(); T(side * 0.22, -0.05, 0.06); S(0.48, 0.14, 0.28); drawMesh("sphere", "#facc15"); popM();
        popM();
      });
      // Tail feathers
      pushM(); T(0, 0.72, -0.45); RX(-0.55); S(0.32, 0.95, 0.14); drawMesh("cone", "#3b82f6"); popM();
      pushM(); T(0.14, 0.75, -0.42); RX(-0.55); S(0.24, 0.85, 0.12); drawMesh("cone", "#ef4444"); popM();
      // Little feet
      pushM(); T(-0.18, 0.65, 0.08); S(0.1, 0.3, 0.1); drawMesh("cyl", "#f59e0b"); popM();
      pushM(); T(0.18, 0.65, 0.08); S(0.1, 0.3, 0.1); drawMesh("cyl", "#f59e0b"); popM();
      // Head + Crest + Beak
      pushM(); T(0, 2.15 + st.headBob, 0.05);
      pushM(); S(0.92, 0.88, 0.88); drawMesh("sphere", fur); popM();
      pushM(); T(-0.08, 0.52, 0); RZ(0.25); S(0.16, 0.38, 0.16); drawMesh("cone", "#ef4444"); popM();
      pushM(); T(0.08, 0.54, 0); RZ(-0.15); S(0.14, 0.34, 0.14); drawMesh("cone", "#facc15"); popM();
      // Eyes
      [-0.22, 0.22].forEach((ex) => {
        pushM(); T(ex, 0.08, 0.36); S(0.22, 0.22, 0.18); drawMesh("sphere", "#ffffff", { emissive: 0.15 }); popM();
        pushM(); T(ex, 0.08, 0.44); S(0.11, isBlinking ? 0.03 : 0.11, 0.1); drawMesh("sphere", eyeCol); popM();
      });
      // Beak
      pushM(); T(0, -0.05, 0.58); RX(Math.PI / 2 + 0.18); S(0.26, 0.46, 0.26); drawMesh("cone", "#facc15"); popM();
      if (talkOpen > 0.1) {
        pushM(); T(0, -0.18 - talkOpen * 0.4, 0.52); RX(Math.PI / 2 + 0.45); S(0.2, 0.34, 0.18); drawMesh("cone", "#f59e0b"); popM();
      }
      popM();
      popM();
      return;
    }

    // Optional 3D Red Backpack
    if (char.accessory === "backpack") {
      pushM(); T(0, 1.38, -0.46); S(0.68, 0.82, 0.38); drawMesh("box", "#ef4444"); popM();
      pushM(); T(0, 1.24, -0.66); S(0.46, 0.34, 0.14); drawMesh("box", "#fca5a5"); popM();
    }

    // 3D Tail
    if (sp === "rabbit") {
      pushM(); T(0, 0.92, -0.46); S(0.38, 0.38, 0.38); drawMesh("sphere", "#ffffff"); popM();
    } else if (sp === "monkey") {
      // Articulated long S-curved curling 3D monkey tail sweeping visibly to the side!
      const wag = Math.sin(t * 5.2) * 0.18;
      pushM(); T(0.18, 0.96, -0.32); RZ(-0.35 + wag);
      pushM(); T(0.24, 0.08, -0.06); RZ(-1.15); S(0.11, 0.58, 0.11); drawMesh("cyl", fur); popM();
      pushM(); T(0.56, 0.34, -0.08); RZ(-0.35); S(0.10, 0.58, 0.10); drawMesh("cyl", fur); popM();
      pushM(); T(0.68, 0.78, -0.06); RZ(0.45); S(0.095, 0.48, 0.095); drawMesh("cyl", fur); popM();
      pushM(); T(0.52, 1.06, -0.04); RZ(1.35); S(0.09, 0.30, 0.09); drawMesh("cyl", fur); popM();
      pushM(); T(0.40, 1.06, -0.02); S(0.13, 0.13, 0.13); drawMesh("sphere", fur); popM();
      popM();
    } else if (sp === "squirrel") {
      // Big fluffy curved squirrel tail
      pushM(); T(0.12, 1.15, -0.45); RZ(-0.2);
      pushM(); T(0.15, 0.25, -0.18); S(0.45, 0.85, 0.45); drawMesh("sphere", fur); popM();
      pushM(); T(0.22, 0.78, -0.12); S(0.54, 0.65, 0.50); drawMesh("sphere", fur); popM();
      popM();
    } else if (sp === "fox") {
      pushM(); T(0, 0.95, -0.58); RX(0.8); S(0.42, 0.95, 0.42); drawMesh("sphere", fur); popM();
      pushM(); T(0, 1.2, -0.92); S(0.32, 0.32, 0.32); drawMesh("sphere", "#ffffff"); popM();
    } else if (sp === "dog" || sp === "cat" || sp === "lion" || sp === "tiger") {
      const wag = Math.sin(t * 7) * 0.3;
      pushM(); T(0, 0.95, -0.42); RZ(wag); RX(-0.7); S(0.14, 0.78, 0.14); drawMesh("cyl", fur); popM();
      if (sp === "lion") {
        pushM(); T(Math.sin(wag) * 0.2, 1.32, -0.74); S(0.26, 0.26, 0.26); drawMesh("sphere", accent); popM();
      }
    } else if (sp === "elephant") {
      pushM(); T(0, 0.92, -0.68); RX(0.5); S(0.1, 0.55, 0.1); drawMesh("cyl", fur); popM();
    }

    // 3D Legs (connected seamlessly to torso)
    const legR = sp === "elephant" ? 0.38 : 0.26;
    const legOffset = sp === "elephant" ? 0.34 : 0.24;
    [[-legOffset, st.lLegX], [legOffset, st.rLegX]].forEach(([hx, rx]) => {
      pushM(); T(hx, 0.94, 0); RX(rx);
      pushM(); T(0, -0.40, 0); S(legR, 0.80, legR); drawMesh("cyl", fur); popM();
      pushM(); T(0, -0.82, 0.08); S(legR * 1.18, 0.24, legR * 1.45); drawMesh("sphere", defaults.belly); popM();
      popM();
    });

    // 3D Torso
    const bodySX = sp === "elephant" ? 1.35 : sp === "bear" ? 1.15 : 0.92;
    const bodySZ = sp === "elephant" ? 1.15 : 0.76;
    const torsoCol = (sp === "monkey" && shirt) ? shirt : fur;
    pushM(); T(0, 1.36, 0); S(bodySX, 1.12, bodySZ); drawMesh("sphere", torsoCol); popM();
    if (sp === "monkey") {
      // Iconic Pixar red knotted neck scarf on Monkey + brown fur neck
      pushM(); T(0, 1.90, 0.02); RX(Math.PI / 2); S(0.62, 0.54, 0.36); drawMesh("torus", "#dc2626"); popM();
      pushM(); T(0, 1.78, 0.34); S(0.22, 0.20, 0.20); drawMesh("sphere", "#b91c1c"); popM();
      pushM(); T(-0.14, 1.54, 0.38); RZ(0.22); S(0.16, 0.44, 0.10); drawMesh("box", "#dc2626"); popM();
      pushM(); T(0.14, 1.52, 0.38); RZ(-0.24); S(0.16, 0.48, 0.10); drawMesh("box", "#dc2626"); popM();
      pushM(); T(0, 1.96, 0); S(0.28, 0.22, 0.28); drawMesh("cyl", fur); popM();
    } else {
      pushM(); T(0, 1.32, bodySZ * 0.26); S(bodySX * 0.62, 0.76, bodySZ * 0.55); drawMesh("sphere", defaults.belly); popM();
    }

    // 3D Arms (monkey has short shirt sleeve + brown forearm + tan hand clearly outside torso!)
    const armX = sp === "elephant" ? 0.72 : 0.56;
    [[-armX, st.lArmX, st.lArmZ], [armX, st.rArmX, st.rArmZ]].forEach(([sx, ax, az], idx) => {
      const outward = idx === 0 ? -0.25 : 0.25;
      pushM(); T(sx, 1.66, 0.02); RX(ax); RZ(az + outward);
      if (sp === "monkey" && shirt) {
        pushM(); T(0, -0.10, 0); S(0.30, 0.28, 0.30); drawMesh("sphere", shirt); popM();
        pushM(); T(0, -0.40, 0); S(0.20, 0.52, 0.20); drawMesh("cyl", fur); popM();
        pushM(); T(0, -0.70, 0.04); S(0.26, 0.24, 0.26); drawMesh("sphere", "#fde68a"); popM();
      } else {
        pushM(); T(0, -0.32, 0); S(0.24, 0.62, 0.24); drawMesh("cyl", torsoCol); popM();
        pushM(); T(0, -0.66, 0); S(0.26, 0.26, 0.26); drawMesh("sphere", fur); popM();
      }
      popM();
    });

    // 3D Head
    pushM();
    T(0, 2.46 + st.headBob, 0.04);
    RZ(st.headTiltZ || 0);
    const headS = sp === "elephant" ? 1.24 : 1.12;
    pushM(); S(headS, headS * 0.96, headS * 0.96); drawMesh("sphere", fur, { shininess: 22 }); popM();

    // Lion 3D Mane
    if (sp === "lion") {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        pushM(); T(Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.1); S(0.42, 0.42, 0.36); drawMesh("sphere", accent); popM();
      }
    }

    // Species 3D Ears
    if (sp === "rabbit") {
      const earBob = Math.sin(t * 4) * 0.08;
      [-0.24, 0.24].forEach((ex, i) => {
        pushM(); T(ex, 0.52, -0.04); RZ((i === 0 ? 0.16 : -0.16) + earBob);
        pushM(); T(0, 0.42, 0); S(0.26, 0.92, 0.18); drawMesh("sphere", fur); popM();
        pushM(); T(0, 0.42, 0.06); S(0.14, 0.68, 0.1); drawMesh("sphere", "#f9a8d4"); popM();
        popM();
      });
    } else if (sp === "elephant") {
      const flap = Math.sin(t * 3.5) * 0.16;
      [-0.68, 0.68].forEach((ex, i) => {
        pushM(); T(ex, 0.02, -0.1); RY(i === 0 ? flap : -flap);
        pushM(); T(i === 0 ? -0.22 : 0.22, 0, 0); S(0.75, 0.98, 0.14); drawMesh("sphere", fur); popM();
        pushM(); T(i === 0 ? -0.2 : 0.2, 0, 0.05); S(0.48, 0.68, 0.1); drawMesh("sphere", "#fbcfe8"); popM();
        popM();
      });
    } else if (sp === "monkey" || sp === "bear" || sp === "lion" || sp === "tiger") {
      const ey = sp === "monkey" ? 0.04 : 0.42;
      const ex = sp === "monkey" ? 0.62 : 0.44;
      const er = sp === "monkey" ? 0.42 : 0.32;
      [-ex, ex].forEach((xPos) => {
        pushM(); T(xPos, ey, -0.02); S(er, er, 0.16); drawMesh("sphere", fur); popM();
        pushM(); T(xPos, ey, 0.05); S(er * 0.64, er * 0.64, 0.12); drawMesh("sphere", sp === "monkey" ? "#fde68a" : "#fbcfe8"); popM();
      });
    } else if (sp === "cat" || sp === "fox" || sp === "squirrel") {
      [-0.36, 0.36].forEach((ex, i) => {
        pushM(); T(ex, 0.56, 0); RZ(i === 0 ? 0.22 : -0.22); S(0.34, 0.56, 0.24); drawMesh("cone", fur); popM();
        pushM(); T(ex, 0.54, 0.06); RZ(i === 0 ? 0.22 : -0.22); S(0.2, 0.36, 0.14); drawMesh("cone", "#f9a8d4"); popM();
      });
    } else if (sp === "dog") {
      [-0.56, 0.56].forEach((ex, i) => {
        pushM(); T(ex, -0.05, 0); RZ(i === 0 ? -0.22 : 0.22); S(0.28, 0.72, 0.22); drawMesh("sphere", accent); popM();
      });
    } else if (sp === "deer") {
      [-0.26, 0.26].forEach((ex, i) => {
        const s = i === 0 ? -1 : 1;
        pushM(); T(ex, 0.68, 0); RZ(-s * 0.25); S(0.08, 0.65, 0.08); drawMesh("cyl", "#78350f"); popM();
        pushM(); T(ex + s * 0.16, 0.82, 0); RZ(-s * 0.85); S(0.06, 0.35, 0.06); drawMesh("cyl", "#78350f"); popM();
      });
      [-0.54, 0.54].forEach((ex, i) => {
        pushM(); T(ex, 0.22, 0); RZ(i === 0 ? 0.35 : -0.35); S(0.36, 0.18, 0.16); drawMesh("sphere", fur); popM();
      });
    }

    // Monkey heart-shaped tan face mask + playful hair tuft / Bear & Dog Muzzle
    if (sp === "monkey") {
      // Heart-shaped upper eye-brow tan lobes + wide rounded smiling muzzle
      pushM(); T(-0.21, 0.14, 0.36); S(0.50, 0.46, 0.32); drawMesh("sphere", "#fde68a"); popM();
      pushM(); T(0.21, 0.14, 0.36); S(0.50, 0.46, 0.32); drawMesh("sphere", "#fde68a"); popM();
      pushM(); T(0, -0.15, 0.44); S(0.84, 0.56, 0.46); drawMesh("sphere", "#fde68a"); popM();
      // Playful chocolate-brown hair tuft on top of monkey head
      pushM(); T(-0.07, 0.58, 0.04); RZ(0.28); S(0.18, 0.34, 0.18); drawMesh("cone", fur); popM();
      pushM(); T(0.05, 0.62, 0.02); RZ(-0.18); S(0.16, 0.36, 0.16); drawMesh("cone", fur); popM();
      pushM(); T(0.16, 0.54, 0.0); RZ(-0.48); S(0.14, 0.26, 0.14); drawMesh("cone", fur); popM();
    } else if (sp === "bear" || sp === "dog" || sp === "lion" || sp === "tiger" || sp === "fox") {
      pushM(); T(0, -0.14, 0.44); S(0.54, 0.38, 0.38); drawMesh("sphere", defaults.belly); popM();
    }

    // Cute 3D Blue Bow (Baby Elephant or bow accessory)
    if (char.accessory === "bow") {
      pushM(); T(0, headS * 0.52, 0.12);
      pushM(); T(-0.18, 0, 0); RZ(0.25); S(0.26, 0.18, 0.14); drawMesh("sphere", "#38bdf8"); popM();
      pushM(); T(0.18, 0, 0); RZ(-0.25); S(0.26, 0.18, 0.14); drawMesh("sphere", "#38bdf8"); popM();
      pushM(); S(0.14, 0.14, 0.14); drawMesh("sphere", "#0284c7"); popM();
      popM();
    }

    // 3D Glossy Pixar Eyes with dual white sparkle catchlights + curved eyebrows + rosy cheeks
    const eyeZ = sp === "monkey" ? 0.50 : 0.48;
    [-0.22, 0.22].forEach((ex, i) => {
      if (isBlinking || (expr === "wink" && i === 1)) {
        pushM(); T(ex, 0.1, eyeZ + 0.05); S(0.22, 0.045, 0.08); drawMesh("sphere", "#1e293b"); popM();
      } else {
        pushM(); T(ex, 0.135, eyeZ - 0.01); S(0.285, 0.25, 0.18); drawMesh("sphere", "#1e1b18"); popM();
        pushM(); T(ex, 0.12, eyeZ); S(0.27, 0.28, 0.20); drawMesh("sphere", "#ffffff", { emissive: 0.22, shininess: 90 }); popM();
        pushM(); T(ex + (i === 0 ? 0.015 : -0.015), 0.115, eyeZ + 0.08); S(0.17, 0.175, 0.12); drawMesh("sphere", sp === "monkey" ? "#451a03" : eyeCol, { shininess: 120 }); popM();
        pushM(); T(ex + (i === 0 ? 0.015 : -0.015), 0.115, eyeZ + 0.11); S(0.105, 0.11, 0.08); drawMesh("sphere", "#09090b", { shininess: 128 }); popM();
        // Dual Pixar eye sparkle catchlights
        pushM(); T(ex + 0.045, 0.16, eyeZ + 0.145); S(0.055, 0.055, 0.045); drawMesh("sphere", "#ffffff", { emissive: 0.95 }); popM();
        pushM(); T(ex - 0.035, 0.08, eyeZ + 0.142); S(0.028, 0.028, 0.03); drawMesh("sphere", "#ffffff", { emissive: 0.85 }); popM();
      }
      // Expressive animal eyebrow
      const bTilt = expr === "angry" ? 0.28 : expr === "sad" ? -0.25 : 0.08;
      pushM(); T(ex, 0.30, eyeZ + 0.02); RZ(i === 0 ? -bTilt : bTilt); S(0.21, 0.05, 0.08); drawMesh("sphere", sp === "rabbit" ? "#94a3b8" : fur); popM();
      // Rosy cheek blush
      pushM(); T(ex * 1.48, -0.08, eyeZ + 0.02); S(0.17, 0.10, 0.08); drawMesh("sphere", "#fb7185", { alpha: 0.38 }); popM();
    });

    // 3D Elephant Trunk vs Monkey Nostrils/Grin vs Animal Nose & Mouth
    if (sp === "elephant") {
      const sway = Math.sin(t * 4) * 0.16 + (mouthTalking ? 0.18 : 0);
      // Tusks for adult elephant
      if ((char.scale || 1) >= 1.0) {
        pushM(); T(-0.26, -0.22, 0.52); RX(0.6); S(0.1, 0.34, 0.1); drawMesh("cone", "#fefce8"); popM();
        pushM(); T(0.26, -0.22, 0.52); RX(0.6); S(0.1, 0.34, 0.1); drawMesh("cone", "#fefce8"); popM();
      }
      // Segmented animated 3D trunk
      pushM(); T(0, -0.1, 0.58); RX(0.55 - sway);
      pushM(); T(0, -0.22, 0); S(0.26, 0.48, 0.26); drawMesh("cyl", fur); popM();
      pushM(); T(0, -0.46, 0.12); RX(-0.65 - sway); S(0.22, 0.42, 0.22); drawMesh("cyl", fur); popM();
      pushM(); T(0, -0.58, 0.3); S(0.22, 0.2, 0.22); drawMesh("sphere", fur); popM();
      popM();
      if (talkOpen > 0.1) {
        pushM(); T(0, -0.32, 0.48); S(0.24, talkOpen, 0.14); drawMesh("sphere", "#991b1b"); popM();
      }
    } else if (sp === "monkey") {
      // Cute twin monkey nostrils on the tan muzzle
      pushM(); T(-0.07, -0.04, 0.66); S(0.055, 0.045, 0.05); drawMesh("sphere", "#451a03"); popM();
      pushM(); T(0.07, -0.04, 0.66); S(0.055, 0.045, 0.05); drawMesh("sphere", "#451a03"); popM();
      // Wide playful Pixar toothy monkey smile / talking mouth
      if (mouthTalking && talkOpen > 0.1) {
        pushM(); T(0, -0.22, 0.64); S(0.34, talkOpen * 1.25, 0.14); drawMesh("sphere", "#991b1b"); popM();
        pushM(); T(0, -0.18, 0.67); S(0.28, 0.065, 0.08); drawMesh("sphere", "#ffffff", { emissive: 0.3 }); popM();
        pushM(); T(0, -0.26, 0.68); S(0.18, 0.08, 0.08); drawMesh("sphere", "#fb7185"); popM();
      } else {
        pushM(); T(0, -0.21, 0.64); S(0.38, 0.13, 0.10); drawMesh("sphere", "#7f1d1d"); popM();
        pushM(); T(0, -0.195, 0.675); S(0.32, 0.085, 0.08); drawMesh("sphere", "#ffffff", { emissive: 0.32, shininess: 100 }); popM();
      }
    } else {
      // Cute 3D Nose
      pushM(); T(0, -0.02, 0.58); S(0.18, 0.13, 0.16); drawMesh("sphere", sp === "rabbit" || sp === "cat" ? "#f472b6" : "#1e293b"); popM();
      // Mouth
      if (mouthTalking && talkOpen > 0.1) {
        pushM(); T(0, -0.22, 0.54); S(0.24, talkOpen, 0.12); drawMesh("sphere", "#991b1b"); popM();
      } else {
        pushM(); T(0, -0.2, 0.54); S(0.24, 0.05, 0.08); drawMesh("box", "#991b1b"); popM();
      }
    }
    popM(); // end head
  }

  function draw3DHair(style, color) {
    if (style === "bald") return;
    if (style === "short") {
      pushM(); T(0, 0.24, -0.06); S(1.14, 0.82, 1.1); drawMesh("sphere", color); popM();
    } else if (style === "spiky") {
      pushM(); T(0, 0.24, -0.06); S(1.12, 0.72, 1.06); drawMesh("sphere", color); popM();
      for (let i = -2; i <= 2; i++) {
        pushM(); T(i * 0.2, 0.65, 0.05); RZ(-i * 0.25); S(0.26, 0.55, 0.26); drawMesh("cone", color); popM();
      }
    } else if (style === "long" || style === "bob") {
      pushM(); T(0, 0.22, -0.08); S(1.18, 0.9, 1.14); drawMesh("sphere", color); popM();
      pushM(); T(0, style === "long" ? -0.35 : -0.15, -0.36); S(1.16, style === "long" ? 1.25 : 0.8, 0.55); drawMesh("sphere", color); popM();
    } else if (style === "curly") {
      [[-0.45, 0.35, 0], [-0.22, 0.58, 0.05], [0, 0.65, 0], [0.22, 0.58, 0.05], [0.45, 0.35, 0], [0, 0.42, -0.35]].forEach(([x, y, z]) => {
        pushM(); T(x, y, z); S(0.46, 0.46, 0.46); drawMesh("sphere", color); popM();
      });
    } else if (style === "bun") {
      pushM(); T(0, 0.24, -0.06); S(1.14, 0.82, 1.1); drawMesh("sphere", color); popM();
      pushM(); T(0, 0.76, -0.08); S(0.48, 0.48, 0.48); drawMesh("sphere", color); popM();
    } else if (style === "cap") {
      pushM(); T(0, 0.32, 0); S(1.16, 0.65, 1.14); drawMesh("sphere", color); popM();
      pushM(); T(0, 0.26, 0.52); S(0.95, 0.1, 0.65); drawMesh("box", color); popM();
    } else if (style === "hat") {
      pushM(); T(0, 0.45, 0); S(1.45, 0.1, 1.45); drawMesh("cyl", color); popM();
      pushM(); T(0, 0.82, 0); S(0.92, 0.72, 0.92); drawMesh("cyl", color); popM();
      pushM(); T(0, 0.54, 0); S(0.95, 0.12, 0.95); drawMesh("cyl", "#facc15"); popM();
    } else if (style === "crown") {
      pushM(); T(0, 0.56, 0); S(0.85, 0.32, 0.85); drawMesh("cyl", "#facc15", { shininess: 90, emissive: 0.2 }); popM();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pushM(); T(Math.cos(a) * 0.36, 0.82, Math.sin(a) * 0.36); S(0.18, 0.32, 0.18); drawMesh("cone", "#facc15", { emissive: 0.25 }); popM();
      }
    }
  }

  // ===================== 3D PROPS =====================
  function draw3DProp(prop, t, isSelected) {
    const wx = stageToWorldX(prop.x);
    const wy = clamp((620 - prop.y) / 110, 0.4, 4.4) + (prop.animate ? Math.sin(t * 3.2) * 0.18 : 0);
    const wz = prop.z || 0.2;
    const sc = prop.scale || 1;

    pushM();
    T(wx, wy, wz);
    if (isSelected) {
      pushM(); S(1.4 * sc, 0.15, 1.4 * sc); drawMesh("torus", "#facc15", { emissive: 0.7 }); popM();
    }
    RY(prop.animate ? t * 0.9 : 0.35);
    S(sc, sc, sc);

    switch (prop.type) {
      case "lightbulb":
        pushM(); T(0, 0.15, 0); S(0.72, 0.76, 0.72); drawMesh("sphere", "#fde047", { emissive: 0.55 }); popM();
        pushM(); T(0, -0.32, 0); S(0.35, 0.32, 0.35); drawMesh("cyl", "#94a3b8"); popM();
        break;
      case "laptop":
        pushM(); T(0, -0.18, 0); S(1.1, 0.08, 0.78); drawMesh("box", "#94a3b8"); popM();
        pushM(); T(0, 0.18, -0.34); RX(-0.2); S(1.08, 0.72, 0.07); drawMesh("box", "#334155"); popM();
        pushM(); T(0, 0.18, -0.29); RX(-0.2); S(0.95, 0.58, 0.04); drawMesh("box", "#38bdf8", { emissive: 0.35 }); popM();
        break;
      case "coffee":
        pushM(); S(0.55, 0.65, 0.55); drawMesh("cyl", "#ffffff"); popM();
        pushM(); T(0, 0.28, 0); S(0.46, 0.1, 0.46); drawMesh("cyl", "#78350f"); popM();
        pushM(); T(0.32, 0, 0); RZ(Math.PI / 2); S(0.35, 0.35, 0.25); drawMesh("torus", "#ffffff"); popM();
        break;
      case "rocket":
        pushM(); RZ(-0.35);
        pushM(); S(0.55, 1.1, 0.55); drawMesh("cyl", "#f8fafc"); popM();
        pushM(); T(0, 0.85, 0); S(0.56, 0.65, 0.56); drawMesh("cone", "#ef4444"); popM();
        pushM(); T(0, 0.1, 0.26); S(0.24, 0.24, 0.14); drawMesh("sphere", "#38bdf8", { emissive: 0.35 }); popM();
        pushM(); T(0, -0.78, 0); RX(Math.PI); S(0.35, 0.5 + Math.sin(t * 20) * 0.15, 0.35); drawMesh("cone", "#f97316", { emissive: 0.75 }); popM();
        popM();
        break;
      case "trophy":
        pushM(); T(0, 0.25, 0); S(0.68, 0.62, 0.68); drawMesh("taper", "#facc15", { shininess: 90, emissive: 0.2 }); popM();
        pushM(); T(0, -0.18, 0); S(0.18, 0.36, 0.18); drawMesh("cyl", "#f59e0b"); popM();
        pushM(); T(0, -0.4, 0); S(0.65, 0.2, 0.65); drawMesh("box", "#78350f"); popM();
        break;
      case "gift":
        pushM(); S(0.85, 0.85, 0.85); drawMesh("box", "#ec4899"); popM();
        pushM(); S(0.88, 0.88, 0.2); drawMesh("box", "#facc15"); popM();
        pushM(); S(0.2, 0.88, 0.88); drawMesh("box", "#facc15"); popM();
        break;
      case "heart":
        pushM(); T(-0.22, 0.16, 0); S(0.55, 0.55, 0.45); drawMesh("sphere", "#f43f5e", { emissive: 0.2 }); popM();
        pushM(); T(0.22, 0.16, 0); S(0.55, 0.55, 0.45); drawMesh("sphere", "#f43f5e", { emissive: 0.2 }); popM();
        pushM(); T(0, -0.18, 0); RX(Math.PI); S(0.82, 0.72, 0.45); drawMesh("cone", "#f43f5e", { emissive: 0.2 }); popM();
        break;
      case "star":
        for (let i = 0; i < 5; i++) {
          pushM(); RZ((i * Math.PI * 2) / 5); T(0, 0.35, 0); S(0.28, 0.65, 0.22); drawMesh("cone", "#facc15", { emissive: 0.4 }); popM();
        }
        pushM(); S(0.45, 0.45, 0.3); drawMesh("sphere", "#fde047", { emissive: 0.4 }); popM();
        break;
      case "megaphone":
        pushM(); RZ(Math.PI / 2); S(0.65, 1.0, 0.65); drawMesh("cone", "#ef4444"); popM();
        pushM(); T(-0.15, -0.35, 0); S(0.18, 0.42, 0.18); drawMesh("box", "#334155"); popM();
        break;
      case "car":
        pushM(); T(0, -0.05, 0); S(1.65, 0.45, 0.82); drawMesh("box", "#ef4444"); popM();
        pushM(); T(-0.05, 0.32, 0); S(0.95, 0.38, 0.72); drawMesh("box", "#dc2626"); popM();
        pushM(); T(-0.05, 0.33, 0); S(0.84, 0.26, 0.76); drawMesh("box", "#bae6fd"); popM();
        pushM(); T(0.82, 0.0, 0.24); S(0.08, 0.14, 0.14); drawMesh("sphere", "#fde047", { unlit: true }); popM();
        pushM(); T(0.82, 0.0, -0.24); S(0.08, 0.14, 0.14); drawMesh("sphere", "#fde047", { unlit: true }); popM();
        [[-0.5, 0.42], [0.5, 0.42], [-0.5, -0.42], [0.5, -0.42]].forEach(([wx, wz]) => {
          pushM(); T(wx, -0.28, wz); RX(Math.PI / 2); S(0.32, 0.12, 0.32); drawMesh("cyl", "#0f172a"); popM();
        });
        break;
      case "motorbike":
        pushM(); T(0, -0.02, 0); S(1.15, 0.32, 0.32); drawMesh("box", "#2563eb"); popM();
        pushM(); T(-0.2, 0.18, 0); S(0.45, 0.14, 0.28); drawMesh("box", "#0f172a"); popM();
        pushM(); T(0.45, 0.24, 0); S(0.12, 0.35, 0.48); drawMesh("box", "#e2e8f0"); popM();
        pushM(); T(0.58, 0.15, 0); S(0.14, 0.14, 0.14); drawMesh("sphere", "#fde047", { unlit: true }); popM();
        [-0.48, 0.48].forEach((wx) => {
          pushM(); T(wx, -0.26, 0); RX(Math.PI / 2); S(0.34, 0.12, 0.34); drawMesh("cyl", "#0f172a"); popM();
        });
        break;
      case "boat":
        pushM(); T(0, -0.18, 0); S(1.75, 0.36, 0.85); drawMesh("taper", "#f8fafc"); popM();
        pushM(); T(0, -0.06, 0); S(1.62, 0.12, 0.88); drawMesh("box", "#0ea5e9"); popM();
        pushM(); T(0, 0.45, 0); S(0.08, 1.05, 0.08); drawMesh("cyl", "#78350f"); popM();
        pushM(); T(0.28, 0.48, 0); S(0.56, 0.72, 0.06); drawMesh("cone", "#facc15"); popM();
        break;
      case "tree":
      default:
        pushM(); T(0, -0.25, 0); S(0.55, 0.55, 0.55); drawMesh("taper", "#c2410c"); popM();
        pushM(); T(0, 0.28, 0); S(0.75, 0.75, 0.75); drawMesh("sphere", "#22c55e"); popM();
        break;
    }
    popM();
  }

  // ===================== 2D TELUGU/ENGLISH OVERLAY =====================
  const FONT_STACK = "'Noto Sans Telugu', 'Nirmala UI', 'Gautami', 'Kohinoor Telugu', 'Trebuchet MS', 'Segoe UI', sans-serif";
  const TELUGU_RE = /[\u0C00-\u0C7F]/;

  function splitGraphemes(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("te", { granularity: "grapheme" });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
    return Array.from(text);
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
    const graphemes = splitGraphemes(text);
    const charsVisible = Math.max(1, Math.floor(clamp((sceneTime - 0.08) * 34, 1, graphemes.length)));
    const shownText = sceneTime < 0.01 ? text : graphemes.slice(0, charsVisible).join("");
    const hasTelugu = TELUGU_RE.test(text);

    ctx.save();
    ctx.font = `bold ${hasTelugu ? 23 : 24}px ${FONT_STACK}`;
    const maxW = 440;
    const fullLines = wrapText(ctx, text, maxW);
    const shownLines = wrapText(ctx, shownText, maxW);

    let boxW = 150;
    fullLines.forEach((line) => { boxW = Math.max(boxW, ctx.measureText(line).width + 48); });
    const lineH = hasTelugu ? 38 : 32;
    const boxH = fullLines.length * lineH + 32;
    const bx = clamp(targetX - boxW / 2, 36, STAGE_W - boxW - 36);
    const by = clamp(targetY - boxH - 28, 36, 250);

    ctx.translate(bx + boxW / 2, by + boxH / 2);
    ctx.scale(pop, pop);
    ctx.translate(-(bx + boxW / 2), -(by + boxH / 2));

    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    roundRectPath(ctx, bx + 5, by + 6, boxW, boxH, 24);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    roundRectPath(ctx, bx, by, boxW, boxH, style === "thought" ? 34 : 22);
    ctx.fill();
    ctx.stroke();

    const tailBaseX = clamp(targetX, bx + 38, bx + boxW - 38);
    if (style === "thought") {
      ctx.beginPath(); ctx.arc(tailBaseX, by + boxH + 14, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(tailBaseX + (targetX - tailBaseX) * 0.25, by + boxH + 30, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(tailBaseX - 14, by + boxH - 2);
      ctx.lineTo(clamp(targetX, bx + 12, bx + boxW - 12), by + boxH + 26);
      ctx.lineTo(tailBaseX + 14, by + boxH - 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tailBaseX - 13, by + boxH - 6, 26, 8);
    }

    ctx.fillStyle = "#0f172a";
    ctx.textBaseline = "top";
    shownLines.forEach((line, idx) => ctx.fillText(line, bx + 24, by + 16 + idx * lineH));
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
      roundRectPath(ctx, bx, 20, bw, 60, 16);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.title, STAGE_W / 2, 51);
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

  // Interactive 3D camera yaw/pitch offset (set by user orbit slider/drag)
  let userOrbitYaw = 0;
  let userOrbitPitch = 0;

  function setCameraOrbit(yawDeg, pitchDeg) {
    userOrbitYaw = (yawDeg * Math.PI) / 180;
    userOrbitPitch = (pitchDeg * Math.PI) / 180;
  }

  // ===================== SCENE RENDER =====================
  function renderSingleScene(ctx, scene, sceneTime, globalTime, selection) {
    const dur = Math.max(0.5, scene.duration || 4);
    const p = clamp(sceneTime / dur, 0, 1);
    const bgId = scene.background || "park";
    const pal = BG_PALETTES[bgId] || BG_PALETTES.park;

    // 1) Draw custom background image OR sky gradient backdrop on 2D canvas
    const hasCustomBg = Boolean(scene.customBg && global.CartoonFX && global.CartoonFX.drawCustomBg(ctx, scene.customBg, STAGE_W, STAGE_H));
    if (!hasCustomBg) {
      const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
      sky.addColorStop(0, pal.top);
      sky.addColorStop(1, pal.bot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // 2) Render 3D WebGL scene
    let speakerHead2D = { x: STAGE_W / 2, y: 290 };
    if (initWebGL()) {
      gl.viewport(0, 0, STAGE_W, STAGE_H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Compute 3D camera eye/target from camera mode + user orbit
      const cam = scene.camera || "orbit-right";
      let radius = 8.4;
      let yaw = userOrbitYaw;
      let camY = 2.35 + userOrbitPitch * 2.5;
      let targetX = 0;
      let targetY = 1.72;

      if (cam === "orbit-right") yaw += lerp(-0.28, 0.28, p);
      else if (cam === "orbit-left") yaw += lerp(0.28, -0.28, p);
      else if (cam === "zoom-in") radius = lerp(10.0, 6.8, p);
      else if (cam === "zoom-out") radius = lerp(6.8, 10.2, p);
      else if (cam === "pan-left") targetX = lerp(1.4, -1.4, p);
      else if (cam === "pan-right") targetX = lerp(-1.4, 1.4, p);
      else if (cam === "high-angle") { camY = 5.4; radius = 9.5; }
      else if (cam === "close-up") { camY = 2.48; radius = 5.4; targetY = 2.08; }

      currentEye = [
        targetX + Math.sin(yaw) * radius,
        clamp(camY, 1.1, 7.5),
        Math.cos(yaw) * radius,
      ];

      const proj = mat4Perspective((44 * Math.PI) / 180, STAGE_W / STAGE_H, 0.2, 80.0);
      const view = mat4LookAt(currentEye, [targetX, targetY, 0], [0, 1, 0]);
      currentVP = mat4Mul(proj, view);

      gl.useProgram(prog);
      gl.uniformMatrix4fv(loc.uVP, false, currentVP);
      gl.uniform3fv(loc.uLightDir, pal.light);
      gl.uniform3fv(loc.uEyePos, currentEye);
      gl.uniform3fv(loc.uFogColor, pal.fog);

      matrixStack = [mat4Identity()];

      draw3DEnvironment(bgId, globalTime);

      (scene.props || []).forEach((prop) => {
        const isSel = selection && selection.kind === "prop" && selection.id === prop.id;
        draw3DProp(prop, globalTime, isSel);
      });

      (scene.characters || []).forEach((char) => {
        const isSpeaking = Boolean(scene.dialogue && scene.dialogue.trim()) && scene.speakerId === char.id;
        const isSel = selection && selection.kind === "character" && selection.id === char.id;
        const head3D = draw3DCharacter(char, globalTime, sceneTime, dur, isSpeaking, isSel);
        if (isSpeaking) {
          speakerHead2D = project3Dto2D(currentVP, head3D.x, head3D.y, head3D.z);
        }
      });

      ctx.drawImage(glCanvas, 0, 0);
    }

    // 3) Crisp 2D Telugu/English speech bubble + titles + captions on top
    if (scene.dialogue && scene.dialogue.trim()) {
      drawSpeechBubble(ctx, scene.dialogue, speakerHead2D.x, speakerHead2D.y, scene.bubbleStyle || "speech", sceneTime);
    }
    drawTitleAndCaption(ctx, scene, sceneTime);
  }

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
        ctx.save(); ctx.globalAlpha = p;
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "slide") {
        ctx.drawImage(pCanvas, -STAGE_W * p, 0);
        ctx.save(); ctx.translate(STAGE_W * (1 - p), 0);
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "zoom") {
        ctx.drawImage(pCanvas, 0, 0);
        ctx.save(); ctx.globalAlpha = p;
        ctx.translate(STAGE_W / 2, STAGE_H / 2);
        const s = lerp(0.85, 1, p);
        ctx.scale(s, s);
        ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
        renderSingleScene(ctx, current, sceneTime, playTime, null);
        ctx.restore();
      } else if (trans === "iris") {
        ctx.drawImage(pCanvas, 0, 0);
        ctx.save();
        ctx.beginPath(); ctx.arc(STAGE_W / 2, STAGE_H / 2, p * 820, 0, Math.PI * 2); ctx.clip();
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

  global.CartoonRenderer3D = {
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
    setCameraOrbit,
    is3D: true,
  };
  global.CartoonRenderer = global.CartoonRenderer3D;
})(window);
