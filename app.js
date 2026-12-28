// 3D & 2D Cartoon Studio Controller (English UI + Telugu & English Talking Voices)
(function () {
  let R = window.CartoonRenderer3D || window.CartoonRenderer;
  const A = window.CartoonAudio;

  const STORAGE_KEY = "cartoon_studio_3d_talk_v1";

  let uidCounter = 1;
  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${uidCounter++}`;
  }

  const CHARACTER_PRESETS = {
    maya: {
      name: "Maya",
      skinColor: "#f6c6a5",
      hairStyle: "bun",
      hairColor: "#2b1d14",
      shirtColor: "#ec4899",
      pantsColor: "#1e293b",
      accessory: "glasses",
      expression: "happy",
      animation: "wave",
      scale: 1.0,
      flip: false,
      rotY: 22,
      z: 0,
      voiceIndex: 0,
      voicePitch: 1.26,
      voiceRate: 1.06,
      voiceURI: "",
    },
    leo: {
      name: "Leo",
      skinColor: "#e8b48a",
      hairStyle: "spiky",
      hairColor: "#1f2937",
      shirtColor: "#3b82f6",
      pantsColor: "#334155",
      accessory: "headphones",
      expression: "excited",
      animation: "idle",
      scale: 1.0,
      flip: true,
      rotY: -22,
      z: 0,
      voiceIndex: 1,
      voicePitch: 0.82,
      voiceRate: 0.96,
      voiceURI: "",
    },
    zara: {
      name: "Zara",
      skinColor: "#a86b46",
      hairStyle: "curly",
      hairColor: "#18181b",
      shirtColor: "#10b981",
      pantsColor: "#0f172a",
      accessory: "none",
      expression: "cool",
      animation: "dance",
      scale: 1.0,
      flip: false,
      rotY: 18,
      z: 0,
      voiceIndex: 2,
      voicePitch: 1.38,
      voiceRate: 1.12,
      voiceURI: "",
    },
    max: {
      name: "Max",
      species: "human",
      skinColor: "#fed7aa",
      hairStyle: "crown",
      hairColor: "#7c2d12",
      shirtColor: "#f59e0b",
      pantsColor: "#1d4ed8",
      accessory: "cape",
      expression: "excited",
      animation: "celebrate",
      scale: 1.05,
      flip: false,
      rotY: 15,
      z: 0,
      voiceIndex: 3,
      voicePitch: 0.72,
      voiceRate: 0.92,
      voiceURI: "",
    },
    bunny: {
      name: "Bunny",
      species: "rabbit",
      skinColor: "#f8fafc",
      hairStyle: "bald",
      hairColor: "#f9a8d4",
      shirtColor: "",
      pantsColor: "#f8fafc",
      accessory: "backpack",
      expression: "happy",
      animation: "idle",
      scale: 0.92,
      flip: false,
      rotY: 20,
      z: 0,
      voiceIndex: 0,
      voicePitch: 1.32,
      voiceRate: 1.08,
      voiceURI: "",
    },
    monkey: {
      name: "Monkey",
      species: "monkey",
      skinColor: "#92400e",
      hairStyle: "bald",
      hairColor: "#fde68a",
      shirtColor: "#facc15",
      pantsColor: "#92400e",
      accessory: "none",
      expression: "happy",
      animation: "idle",
      scale: 0.95,
      flip: true,
      rotY: -20,
      z: 0,
      voiceIndex: 1,
      voicePitch: 1.18,
      voiceRate: 1.12,
      voiceURI: "",
    },
    elephant: {
      name: "Elephant",
      species: "elephant",
      skinColor: "#94a3b8",
      hairStyle: "bald",
      hairColor: "#fbcfe8",
      shirtColor: "",
      pantsColor: "#94a3b8",
      accessory: "bow",
      expression: "happy",
      animation: "wave",
      scale: 0.85,
      flip: false,
      rotY: 18,
      z: -0.2,
      voiceIndex: 2,
      voicePitch: 1.42,
      voiceRate: 1.02,
      voiceURI: "",
    },
    parrot: {
      name: "Parrot",
      species: "parrot",
      skinColor: "#22c55e",
      hairStyle: "bald",
      hairColor: "#ef4444",
      shirtColor: "",
      pantsColor: "#facc15",
      accessory: "none",
      expression: "excited",
      animation: "fly",
      scale: 0.85,
      flip: true,
      rotY: -24,
      z: -0.4,
      voiceIndex: 3,
      voicePitch: 1.48,
      voiceRate: 1.18,
      voiceURI: "",
    },
    lion: {
      name: "Lion",
      species: "lion",
      skinColor: "#f59e0b",
      hairStyle: "bald",
      hairColor: "#b45309",
      shirtColor: "",
      pantsColor: "#f59e0b",
      accessory: "none",
      expression: "happy",
      animation: "idle",
      scale: 1.08,
      flip: false,
      rotY: 18,
      z: 0,
      voiceIndex: 4,
      voicePitch: 0.72,
      voiceRate: 0.92,
      voiceURI: "",
    },
    dog: {
      name: "Dog",
      species: "dog",
      skinColor: "#d97706",
      hairStyle: "bald",
      hairColor: "#78350f",
      shirtColor: "",
      pantsColor: "#d97706",
      accessory: "none",
      expression: "happy",
      animation: "idle",
      scale: 0.95,
      flip: false,
      rotY: 20,
      z: 0,
      voiceIndex: 5,
      voicePitch: 1.1,
      voiceRate: 1.05,
      voiceURI: "",
    },
  };

  function makeChar(presetKey, overrides = {}) {
    const base = CHARACTER_PRESETS[presetKey] || CHARACTER_PRESETS.maya;
    return {
      id: uid("char"),
      x: 420,
      y: 615,
      walkToX: null,
      ...base,
      ...overrides,
    };
  }

  function makeProp(type, overrides = {}) {
    return {
      id: uid("prop"),
      type,
      x: 640,
      y: 340,
      z: 0.2,
      scale: 1.0,
      animate: true,
      ...overrides,
    };
  }

  // ===================== TEMPLATES =====================
  function buildTemplates() {
    const c1 = makeChar("maya", { x: 400, y: 615, rotY: 24, animation: "wave", expression: "excited" });
    const c2 = makeChar("leo", { x: 880, y: 615, rotY: -24, animation: "idle", expression: "happy" });

    return [
      {
        id: "te-talk-demo",
        name: "Telugu Talking 3D Story",
        desc: "4-scene 3D cartoon with Telugu talking voiceover (te-IN) and Telugu dialogue.",
        project: {
          title: "The Big Idea (Telugu Talk)",
          music: "upbeat",
          talkLang: "te-IN",
          voiceURI: "",
          scenes: [
            {
              id: uid("sc"),
              title: "Episode 1: అద్భుత ఆలోచన!",
              background: "office",
              duration: 4.5,
              transition: "fade",
              camera: "orbit-right",
              talkLang: "te-IN",
              speakerId: c1.id,
              dialogue: "హాయ్ రాజు! మనం ఇప్పుడే 3D కార్టూన్ వీడియో చేద్దామా?",
              bubbleStyle: "speech",
              caption: "Talking Language: Telugu (te-IN)",
              characters: [
                { ...c1 },
                { ...c2, expression: "surprised", animation: "idle" },
              ],
              props: [makeProp("coffee", { x: 960, y: 425, scale: 0.85, animate: false })],
            },
            {
              id: uid("sc"),
              title: "",
              background: "office",
              duration: 4.5,
              transition: "cut",
              camera: "zoom-in",
              talkLang: "te-IN",
              speakerId: c2.id,
              dialogue: "వావ్, భలే ఐడియా! మనం రాకెట్‌లో అంతరిక్షానికి వెళ్దాం!",
              bubbleStyle: "speech",
              caption: "",
              characters: [
                { ...c1, animation: "idle", expression: "happy" },
                { ...c2, animation: "talk", expression: "excited" },
              ],
              props: [makeProp("lightbulb", { x: 880, y: 295, scale: 1.0, animate: true })],
            },
            {
              id: uid("sc"),
              title: "",
              background: "space",
              duration: 4.5,
              transition: "iris",
              camera: "orbit-left",
              talkLang: "te-IN",
              speakerId: c1.id,
              dialogue: "3... 2... 1... లాంచ్! 3D కార్టూన్ మ్యాజిక్ అద్భుతం!",
              bubbleStyle: "speech",
              caption: "",
              characters: [
                { ...c1, x: 370, y: 615, animation: "celebrate", expression: "excited" },
                { ...c2, x: 890, y: 615, animation: "jump", expression: "excited" },
              ],
              props: [makeProp("rocket", { x: 640, y: 310, scale: 1.25, animate: true })],
            },
            {
              id: uid("sc"),
              title: "3D Cartoon Studio",
              background: "stage",
              duration: 4.5,
              transition: "slide",
              camera: "static",
              talkLang: "en-US",
              speakerId: c2.id,
              dialogue: "You can mix Telugu and English talking scenes in the same video!",
              bubbleStyle: "speech",
              caption: "Talking Language: English (en-US)",
              characters: [
                { ...c1, x: 430, y: 605, animation: "dance", expression: "happy" },
                { ...c2, x: 840, y: 605, animation: "celebrate", expression: "cool" },
              ],
              props: [makeProp("trophy", { x: 640, y: 540, scale: 1.0, animate: true })],
            },
          ],
        },
      },
      {
        id: "en-talk-demo",
        name: "English Talking 3D Story",
        desc: "3-scene 3D cartoon with English talking voiceover (en-US).",
        project: {
          title: "The Big Idea (English Talk)",
          music: "upbeat",
          talkLang: "en-US",
          voiceURI: "",
          scenes: [
            {
              id: uid("sc"),
              title: "Episode 1: The Big Idea!",
              background: "office",
              duration: 4,
              transition: "fade",
              camera: "orbit-right",
              talkLang: "en-US",
              speakerId: c1.id,
              dialogue: "Hey Leo! Ready to build a 3D cartoon video right now?",
              bubbleStyle: "speech",
              caption: "",
              characters: [{ ...c1 }, { ...c2, expression: "surprised" }],
              props: [makeProp("laptop", { x: 820, y: 430, scale: 1.1, animate: false })],
            },
            {
              id: uid("sc"),
              title: "",
              background: "space",
              duration: 4,
              transition: "iris",
              camera: "orbit-left",
              talkLang: "en-US",
              speakerId: c2.id,
              dialogue: "Blast off! 3D characters, orbiting camera, and instant MP4 export!",
              bubbleStyle: "speech",
              caption: "",
              characters: [
                { ...c1, x: 370, animation: "celebrate", expression: "excited" },
                { ...c2, x: 890, animation: "jump", expression: "excited" },
              ],
              props: [makeProp("rocket", { x: 640, y: 310, scale: 1.25, animate: true })],
            },
            {
              id: uid("sc"),
              title: "Made with 3D Cartoon Studio",
              background: "stage",
              duration: 4,
              transition: "slide",
              camera: "static",
              talkLang: "en-US",
              speakerId: c1.id,
              dialogue: "Hit Export MP4 whenever you are ready to share!",
              bubbleStyle: "speech",
              caption: "",
              characters: [
                { ...c1, x: 430, animation: "dance", expression: "happy" },
                { ...c2, x: 840, animation: "celebrate", expression: "cool" },
              ],
              props: [makeProp("trophy", { x: 640, y: 540, scale: 1.0, animate: true })],
            },
          ],
        },
      },
      {
        id: "park-meetup",
        name: "Park Meetup (Telugu & English)",
        desc: "2-scene 3D park & beach cartoon mixing Telugu and English dialogue.",
        project: (() => {
          const a = makeChar("zara", { x: 260, y: 620, walkToX: 480, animation: "walk", rotY: 32 });
          const b = makeChar("max", { x: 860, y: 620, animation: "wave", rotY: -28 });
          return {
            title: "Park Meetup",
            music: "playful",
            talkLang: "te-IN",
            voiceURI: "",
            scenes: [
              {
                id: uid("sc"),
                title: "Sunny Park",
                background: "park",
                duration: 4.5,
                transition: "fade",
                camera: "orbit-right",
                talkLang: "te-IN",
                speakerId: a.id,
                dialogue: "హాయ్ మ్యాక్స్! పార్క్‌లో సూపర్ హీరో ఏం చేస్తున్నాడు?",
                bubbleStyle: "speech",
                caption: "",
                characters: [{ ...a }, { ...b }],
                props: [],
              },
              {
                id: uid("sc"),
                title: "",
                background: "beach",
                duration: 4,
                transition: "slide",
                camera: "orbit-left",
                talkLang: "en-US",
                speakerId: b.id,
                dialogue: "Even superheroes need a 3D beach vacation!",
                bubbleStyle: "speech",
                caption: "",
                characters: [
                  { ...a, x: 460, walkToX: null, animation: "dance", expression: "excited" },
                  { ...b, x: 840, animation: "celebrate", expression: "cool" },
                ],
                props: [makeProp("star", { x: 640, y: 270, scale: 1.0, animate: true })],
              },
            ],
          };
        })(),
      },
      {
        id: "classroom-quiz",
        name: "Classroom Quiz (Telugu)",
        desc: "2-scene 3D educational classroom cartoon in Telugu.",
        project: (() => {
          const teacher = makeChar("zara", { x: 390, y: 610, animation: "point", expression: "happy", accessory: "glasses", rotY: 22 });
          const student = makeChar("leo", { x: 870, y: 610, animation: "idle", expression: "thinking", rotY: -24 });
          return {
            title: "Classroom Quiz",
            music: "chill",
            talkLang: "te-IN",
            voiceURI: "",
            scenes: [
              {
                id: uid("sc"),
                title: "Quick Question!",
                background: "classroom",
                duration: 4.5,
                transition: "fade",
                camera: "static",
                talkLang: "te-IN",
                speakerId: teacher.id,
                dialogue: "మంచి 3D కార్టూన్ కథకు ముఖ్యమైన రహస్యం ఏమిటి?",
                bubbleStyle: "speech",
                caption: "",
                characters: [{ ...teacher }, { ...student }],
                props: [],
              },
              {
                id: uid("sc"),
                title: "",
                background: "classroom",
                duration: 4.5,
                transition: "cut",
                camera: "zoom-in",
                talkLang: "te-IN",
                speakerId: student.id,
                dialogue: "అందమైన 3D పాత్రలు మరియు స్పష్టమైన తెలుగు సంభాషణలు!",
                bubbleStyle: "thought",
                caption: "Spot on!",
                characters: [
                  { ...teacher, animation: "celebrate", expression: "excited" },
                  { ...student, animation: "jump", expression: "excited" },
                ],
                props: [makeProp("lightbulb", { x: 870, y: 295, scale: 1.0, animate: true })],
              },
            ],
          };
        })(),
      },
    ];
  }

  // ===================== STATE =====================
  let project = null;
  let activeSceneIdx = 0;
  let selection = null;
  let isPlaying = false;
  let playTime = 0;
  let lastFrameTs = 0;
  let lastSpokenSceneIdx = -1;
  let dragState = null;

  // DOM refs
  const canvas = document.getElementById("stageCanvas");
  const ctx = canvas.getContext("2d");
  const projectTitleEl = document.getElementById("projectTitle");
  const bgGrid = document.getElementById("bgGrid");
  const propGrid = document.getElementById("propGrid");
  const talkLangSelect = document.getElementById("talkLangSelect");
  const voiceSelect = document.getElementById("voiceSelect");
  const btnTestVoice = document.getElementById("btnTestVoice");
  const musicSelect = document.getElementById("musicSelect");
  const voiceoverToggle = document.getElementById("voiceoverToggle");
  const btnPlayPause = document.getElementById("btnPlayPause");
  const btnStop = document.getElementById("btnStop");
  const scrubber = document.getElementById("playheadScrubber");
  const timeReadout = document.getElementById("timeReadout");
  const orbitSlider = document.getElementById("orbitSlider");
  const orbitWrap = document.getElementById("orbitWrap");
  const brandBadge = document.getElementById("brandBadge");
  const btnMode3D = document.getElementById("btnMode3D");
  const btnMode2D = document.getElementById("btnMode2D");
  const btnTalkTe = document.getElementById("btnTalkTe");
  const btnTalkEn = document.getElementById("btnTalkEn");
  const voiceVolSlider = document.getElementById("voiceVolSlider");
  const voiceVolVal = document.getElementById("voiceVolVal");
  const musicVolSlider = document.getElementById("musicVolSlider");
  const musicVolVal = document.getElementById("musicVolVal");
  const quickVolSlider = document.getElementById("quickVolSlider");
  const btnMute = document.getElementById("btnMute");
  let isMuted = false;

  function applyVolumes() {
    const vVol = isMuted ? 0 : (typeof project.voiceVolume === "number" ? project.voiceVolume : 1.0);
    const mVol = isMuted ? 0 : (typeof project.musicVolume === "number" ? project.musicVolume : 0.5);
    A.setVoiceVolume(vVol);
    A.setMusicVolume(mVol);
    if (voiceVolSlider) voiceVolSlider.value = Math.round(vVol * 100);
    if (voiceVolVal) voiceVolVal.textContent = `${Math.round(vVol * 100)}%`;
    if (musicVolSlider) musicVolSlider.value = Math.round(mVol * 100);
    if (musicVolVal) musicVolVal.textContent = `${Math.round(mVol * 100)}%`;
    if (quickVolSlider) quickVolSlider.value = Math.round(vVol * 100);
    if (btnMute) btnMute.textContent = isMuted || (vVol === 0 && mVol === 0) ? "Muted" : "Vol";
  }

  if (voiceVolSlider) {
    voiceVolSlider.addEventListener("input", () => {
      isMuted = false;
      project.voiceVolume = Number(voiceVolSlider.value) / 100;
      applyVolumes();
      persist();
    });
  }
  if (musicVolSlider) {
    musicVolSlider.addEventListener("input", () => {
      isMuted = false;
      project.musicVolume = Number(musicVolSlider.value) / 100;
      applyVolumes();
      persist();
    });
  }
  if (quickVolSlider) {
    quickVolSlider.addEventListener("input", () => {
      isMuted = false;
      const pct = Number(quickVolSlider.value) / 100;
      project.voiceVolume = pct;
      project.musicVolume = Math.min(1, pct * 0.6);
      applyVolumes();
      persist();
    });
  }
  if (btnMute) {
    btnMute.addEventListener("click", () => {
      isMuted = !isMuted;
      if (isMuted) A.stopSpeech();
      applyVolumes();
    });
  }

  function setTalkLang(lang) {
    const target = lang === "en-US" ? "en-US" : "te-IN";
    project.talkLang = target;
    project.voiceURI = "";
    if (talkLangSelect) talkLangSelect.value = target;
    if (btnTalkTe) btnTalkTe.classList.toggle("active", target === "te-IN");
    if (btnTalkEn) btnTalkEn.classList.toggle("active", target === "en-US");
    populateVoiceList();
    persist();
    renderTimeline();
  }
  if (btnTalkTe) btnTalkTe.addEventListener("click", () => setTalkLang("te-IN"));
  if (btnTalkEn) btnTalkEn.addEventListener("click", () => setTalkLang("en-US"));

  function setRenderMode(mode) {
    const is3D = mode !== "2d";
    R = is3D ? (window.CartoonRenderer3D || window.CartoonRenderer) : (window.CartoonRenderer2D || window.CartoonRenderer);
    if (project) project.renderMode = is3D ? "3d" : "2d";
    if (btnMode3D) btnMode3D.classList.toggle("active", is3D);
    if (btnMode2D) btnMode2D.classList.toggle("active", !is3D);
    if (brandBadge) brandBadge.textContent = is3D ? "3D TOON" : "2D TOON";
    if (orbitWrap) orbitWrap.style.display = is3D ? "flex" : "none";
    persist();
    renderTimeline();
  }
  if (btnMode3D) btnMode3D.addEventListener("click", () => setRenderMode("3d"));
  if (btnMode2D) btnMode2D.addEventListener("click", () => setRenderMode("2d"));
  const sceneTitleEl = document.getElementById("sceneTitle");
  const sceneDialogueEl = document.getElementById("sceneDialogue");
  const sceneSpeakerEl = document.getElementById("sceneSpeaker");
  const sceneTalkLangEl = document.getElementById("sceneTalkLang");
  const sceneBubbleStyleEl = document.getElementById("sceneBubbleStyle");
  const sceneCaptionEl = document.getElementById("sceneCaption");
  const sceneDurationEl = document.getElementById("sceneDuration");
  const sceneTransitionEl = document.getElementById("sceneTransition");
  const sceneCameraEl = document.getElementById("sceneCamera");
  const sceneObjectsList = document.getElementById("sceneObjectsList");
  const selectedInspector = document.getElementById("selectedInspector");
  const timelineStrip = document.getElementById("timelineStrip");
  const sceneCountBadge = document.getElementById("sceneCountBadge");

  function getTotalDuration() {
    return (project.scenes || []).reduce((sum, s) => sum + Math.max(0.5, Number(s.duration) || 4), 0);
  }

  function getSceneStartTime(index) {
    let t = 0;
    for (let i = 0; i < index && i < project.scenes.length; i++) {
      t += Math.max(0.5, Number(project.scenes[i].duration) || 4);
    }
    return t;
  }

  function activeScene() {
    return project.scenes[activeSceneIdx];
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch (_) {}
  }

  function loadInitialProject() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.scenes)) {
          return parsed;
        }
      }
    } catch (_) {}
    return buildTemplates()[0].project;
  }

  function populateVoiceList() {
    const lang = project.talkLang || "te-IN";
    const voices = A.getVoicesForLang(lang);
    const current = project.voiceURI || "";
    voiceSelect.innerHTML = `<option value="">Auto (${lang === "te-IN" ? "Telugu" : "English"})</option>`;
    voices.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      voiceSelect.appendChild(opt);
    });
    if (voices.some((v) => v.voiceURI === current)) {
      voiceSelect.value = current;
    } else {
      voiceSelect.value = "";
    }
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      if (project) populateVoiceList();
    };
  }

  // ===================== UI BUILDERS =====================
  function initStaticMenus() {
    bgGrid.innerHTML = "";
    R.BACKGROUNDS.forEach((bg) => {
      const btn = document.createElement("button");
      btn.className = "asset-chip";
      btn.dataset.bgId = bg.id;
      btn.textContent = bg.name;
      btn.addEventListener("click", () => {
        activeScene().background = bg.id;
        persist();
        syncUI();
      });
      bgGrid.appendChild(btn);
    });

    propGrid.innerHTML = "";
    R.PROP_TYPES.forEach((p) => {
      const btn = document.createElement("button");
      btn.className = "asset-chip";
      btn.textContent = `+ ${p.name}`;
      btn.addEventListener("click", () => {
        const sc = activeScene();
        const np = makeProp(p.id, { x: 640 + (Math.random() - 0.5) * 160, y: 360 + (Math.random() - 0.5) * 100 });
        sc.props.push(np);
        selection = { kind: "prop", id: np.id };
        A.playSfx("pop");
        persist();
        syncUI();
      });
      propGrid.appendChild(btn);
    });

    R.TRANSITIONS.forEach((tr) => {
      const opt = document.createElement("option");
      opt.value = tr;
      opt.textContent = tr.charAt(0).toUpperCase() + tr.slice(1);
      sceneTransitionEl.appendChild(opt);
    });

    R.CAMERA_MODES.forEach((cm) => {
      const opt = document.createElement("option");
      opt.value = cm;
      opt.textContent = cm;
      sceneCameraEl.appendChild(opt);
    });

    document.querySelectorAll("[data-add-char]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.getAttribute("data-add-char");
        const sc = activeScene();
        const offset = (sc.characters.length % 4) * 160;
        const nc = makeChar(preset, { x: 320 + offset, y: 615 });
        sc.characters.push(nc);
        if (!sc.speakerId) sc.speakerId = nc.id;
        selection = { kind: "character", id: nc.id };
        A.playSfx("pop");
        persist();
        syncUI();
      });
    });
  }

  function syncUI() {
    const sc = activeScene();
    projectTitleEl.value = project.title || "";
    musicSelect.value = project.music || "upbeat";
    talkLangSelect.value = project.talkLang || "te-IN";
    if (btnTalkTe) btnTalkTe.classList.toggle("active", (project.talkLang || "te-IN") === "te-IN");
    if (btnTalkEn) btnTalkEn.classList.toggle("active", project.talkLang === "en-US");
    applyVolumes();
    populateVoiceList();

    if (!sc) {
      if (timelineStrip) timelineStrip.innerHTML = '<div class="empty-hint" style="padding:12px;color:#94a3b8;">No scenes — click <b>Story to Cartoon</b> or <b>+ Add Scene</b> to start.</div>';
      if (sceneObjectsList) sceneObjectsList.innerHTML = '<div class="empty-hint">No objects</div>';
      if (sceneTitleEl) sceneTitleEl.value = "";
      if (sceneDialogueEl) sceneDialogueEl.value = "";
      if (sceneCaptionEl) sceneCaptionEl.value = "";
      const _intro = document.getElementById("introTitleInput");
      const _outro = document.getElementById("outroTitleInput");
      const _filt = document.getElementById("videoFilterSelect");
      const _weath = document.getElementById("videoWeatherSelect");
      const _spd = document.getElementById("videoSpeedSelect");
      if (_intro) _intro.value = "";
      if (_outro) _outro.value = "";
      if (_filt) _filt.value = "none";
      if (_weath) _weath.value = "none";
      if (_spd) _spd.value = "1";
      updateTransportReadout();
      return;
    }

    bgGrid.querySelectorAll(".asset-chip").forEach((el) => {
      el.classList.toggle("active", el.dataset.bgId === sc.background);
    });

    const btnClearBg = document.getElementById("btnClearBg");
    if (btnClearBg) btnClearBg.style.display = sc.customBg ? "inline-flex" : "none";
    const speedSel = document.getElementById("videoSpeedSelect");
    const filterSel = document.getElementById("videoFilterSelect");
    const weatherSel = document.getElementById("videoWeatherSelect");
    const introEl = document.getElementById("introTitleInput");
    const outroEl = document.getElementById("outroTitleInput");
    if (speedSel) speedSel.value = String(project.speed || 1);
    if (filterSel) filterSel.value = project.filter || "none";
    if (weatherSel) weatherSel.value = project.weather || "none";
    if (introEl) introEl.value = project.introTitle || "";
    if (outroEl) outroEl.value = project.outroTitle || "";
    const isVert = project.aspectRatio === "9:16";
    const cf = document.querySelector(".canvas-frame");
    if (cf) cf.classList.toggle("vertical", isVert);
    const b169 = document.getElementById("btnAspect169");
    const b916 = document.getElementById("btnAspect916");
    if (b169) b169.classList.toggle("active", !isVert);
    if (b916) b916.classList.toggle("active", isVert);

    sceneTitleEl.value = sc.title || "";
    sceneDialogueEl.value = sc.dialogue || "";
    const btnClearVoice = document.getElementById("btnClearVoice");
    const voiceClipStatus = document.getElementById("voiceClipStatus");
    if (btnClearVoice) btnClearVoice.style.display = sc.voiceClip ? "inline-flex" : "none";
    if (voiceClipStatus) voiceClipStatus.textContent = sc.voiceClip ? "Recorded voice ready (included in download)" : "";
    sceneTalkLangEl.value = sc.talkLang || "";
    sceneBubbleStyleEl.value = sc.bubbleStyle || "speech";
    sceneCaptionEl.value = sc.caption || "";
    sceneDurationEl.value = sc.duration || 4;
    sceneTransitionEl.value = sc.transition || "fade";
    sceneCameraEl.value = sc.camera || "orbit-right";

    sceneSpeakerEl.innerHTML = '<option value="">(Center / Narrator)</option>';
    (sc.characters || []).forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name || "Character";
      sceneSpeakerEl.appendChild(opt);
    });
    sceneSpeakerEl.value = sc.speakerId || "";

    sceneObjectsList.innerHTML = "";
    (sc.characters || []).forEach((c) => {
      const pill = document.createElement("div");
      pill.className = "item-pill" + (selection && selection.kind === "character" && selection.id === c.id ? " selected" : "");
      pill.innerHTML = `<span><strong>${escapeHtml(c.name || "Character")}</strong> · ${c.animation}</span><span style="display:flex;align-items:center;gap:6px;"><span style="color:var(--muted);font-size:11px;">Char</span><button type="button" class="btn btn-sm btn-danger" style="padding:2px 7px;font-size:11px;" title="Delete character">✕</button></span>`;
      pill.addEventListener("click", () => {
        selection = { kind: "character", id: c.id };
        syncUI();
      });
      pill.querySelector("button").addEventListener("click", (e) => {
        e.stopPropagation();
        sc.characters = (sc.characters || []).filter((x) => x.id !== c.id);
        if (sc.speakerId === c.id) sc.speakerId = "";
        if (selection && selection.kind === "character" && selection.id === c.id) selection = null;
        persist();
        syncUI();
      });
      sceneObjectsList.appendChild(pill);
    });
    (sc.props || []).forEach((p) => {
      const pill = document.createElement("div");
      pill.className = "item-pill" + (selection && selection.kind === "prop" && selection.id === p.id ? " selected" : "");
      pill.innerHTML = `<span><strong>${escapeHtml(p.type)}</strong></span><span style="display:flex;align-items:center;gap:6px;"><span style="color:var(--muted);font-size:11px;">Prop</span><button type="button" class="btn btn-sm btn-danger" style="padding:2px 7px;font-size:11px;" title="Delete object">✕</button></span>`;
      pill.addEventListener("click", () => {
        selection = { kind: "prop", id: p.id };
        syncUI();
      });
      pill.querySelector("button").addEventListener("click", (e) => {
        e.stopPropagation();
        sc.props = (sc.props || []).filter((x) => x.id !== p.id);
        if (selection && selection.kind === "prop" && selection.id === p.id) selection = null;
        persist();
        syncUI();
      });
      sceneObjectsList.appendChild(pill);
    });

    renderSelectedInspector();
    renderTimeline();
    updateTransportReadout();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function renderSelectedInspector() {
    const sc = activeScene();
    selectedInspector.innerHTML = "";
    if (!selection) {
      selectedInspector.innerHTML = `<div style="color:var(--muted);font-size:11.5px;margin-top:8px;">Click a 3D character or prop on the stage to customize colors, 3D rotation, depth, pose, and expression.</div>`;
      return;
    }

    if (selection.kind === "character") {
      const c = (sc.characters || []).find((x) => x.id === selection.id);
      if (!c) {
        selection = null;
        return;
      }
      const rotVal = typeof c.rotY === "number" ? c.rotY : (c.flip ? -24 : 24);
      const pitchVal = typeof c.voicePitch === "number" ? c.voicePitch : 1.0;
      const charVoices = A.getVoicesForLang((sc.talkLang || project.talkLang || "en-US"));
      const speciesList = R.SPECIES || ["human", "rabbit", "monkey", "elephant", "parrot", "lion", "tiger", "dog", "cat", "bear", "fox", "deer"];
      selectedInspector.innerHTML = `
        <div class="section-title">3D Character: ${escapeHtml(c.name)}</div>
        <div class="field-row">
          <div class="field">
            <label>Name</label>
            <input id="cName" type="text" value="${escapeHtml(c.name)}" />
          </div>
          <div class="field">
            <label>Type / Animal</label>
            <select id="cSpecies">${speciesList.map((sp) => `<option value="${sp}" ${(c.species || "human") === sp ? "selected" : ""}>${sp.charAt(0).toUpperCase() + sp.slice(1)}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field">
          <label>Scale (${(c.scale || 1).toFixed(2)})</label>
          <input id="cScale" type="range" min="0.55" max="1.5" step="0.05" value="${c.scale || 1}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label>Animation</label>
            <select id="cAnim">${R.ANIMATIONS.map((a) => `<option value="${a}" ${c.animation === a ? "selected" : ""}>${a}</option>`).join("")}</select>
          </div>
          <div class="field">
            <label>Expression</label>
            <select id="cExpr">${R.EXPRESSIONS.map((e) => `<option value="${e}" ${c.expression === e ? "selected" : ""}>${e}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Hair / Hat</label>
            <select id="cHair">${R.HAIR_STYLES.map((h) => `<option value="${h}" ${c.hairStyle === h ? "selected" : ""}>${h}</option>`).join("")}</select>
          </div>
          <div class="field">
            <label>Accessory</label>
            <select id="cAcc">${R.ACCESSORIES.map((a) => `<option value="${a}" ${c.accessory === a ? "selected" : ""}>${a}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field">
          <label>Colors</label>
          <div class="color-row">
            <div class="color-box"><input id="cSkin" type="color" value="${c.skinColor || "#fed7aa"}" /><span>Skin</span></div>
            <div class="color-box"><input id="cHairCol" type="color" value="${c.hairColor || "#3f2718"}" /><span>Hair</span></div>
            <div class="color-box"><input id="cShirt" type="color" value="${c.shirtColor || "#3b82f6"}" /><span>Shirt</span></div>
            <div class="color-box"><input id="cPants" type="color" value="${c.pantsColor || "#1e293b"}" /><span>Pants</span></div>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>3D Rotate Y (${rotVal}°)</label>
            <input id="cRotY" type="range" min="-180" max="180" step="5" value="${rotVal}" />
          </div>
          <div class="field">
            <label>3D Depth Z (${(c.z || 0).toFixed(1)})</label>
            <input id="cDepthZ" type="range" min="-3" max="2" step="0.2" value="${c.z || 0}" />
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>Character Voice</label>
            <select id="cVoiceURI">
              <option value="">Auto (Unique)</option>
              ${charVoices.map((v) => `<option value="${escapeHtml(v.voiceURI)}" ${c.voiceURI === v.voiceURI ? "selected" : ""}>${escapeHtml(v.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Voice Pitch (${pitchVal.toFixed(2)})</label>
            <input id="cVoicePitch" type="range" min="0.55" max="1.6" step="0.05" value="${pitchVal}" />
          </div>
        </div>
        ${c.animation === "walk" ? `
        <div class="field">
          <label>Walk To X (0 - 1280)</label>
          <input id="cWalkToX" type="number" min="80" max="1200" step="20" value="${typeof c.walkToX === "number" ? c.walkToX : Math.min(1150, c.x + 280)}" />
        </div>` : ""}
        <div style="display:flex;gap:6px;margin-top:8px;">
          <button id="btnFlipChar" class="btn btn-sm" style="flex:1;">Flip Facing</button>
          <button id="btnDelObj" class="btn btn-sm btn-danger">Remove</button>
        </div>
      `;

      const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("input", (e) => { fn(e.target.value); persist(); renderTimeline(); });
      };
      bind("cName", (v) => { c.name = v; syncUI(); });
      bind("cSpecies", (v) => { c.species = v; syncUI(); });
      bind("cScale", (v) => { c.scale = parseFloat(v); });
      bind("cAnim", (v) => {
        c.animation = v;
        if (v === "walk" && typeof c.walkToX !== "number") c.walkToX = Math.min(1150, c.x + 260);
        syncUI();
      });
      bind("cExpr", (v) => { c.expression = v; });
      bind("cHair", (v) => { c.hairStyle = v; });
      bind("cAcc", (v) => { c.accessory = v; });
      bind("cSkin", (v) => { c.skinColor = v; });
      bind("cHairCol", (v) => { c.hairColor = v; });
      bind("cShirt", (v) => { c.shirtColor = v; });
      bind("cPants", (v) => { c.pantsColor = v; });
      bind("cWalkToX", (v) => { c.walkToX = parseFloat(v); });
      bind("cRotY", (v) => { c.rotY = parseFloat(v); });
      bind("cDepthZ", (v) => { c.z = parseFloat(v); });
      bind("cVoiceURI", (v) => { c.voiceURI = v; });
      bind("cVoicePitch", (v) => { c.voicePitch = parseFloat(v); });

      document.getElementById("btnFlipChar").addEventListener("click", () => {
        c.flip = !c.flip;
        c.rotY = c.flip ? -24 : 24;
        persist();
        syncUI();
      });
      document.getElementById("btnDelObj").addEventListener("click", () => {
        sc.characters = sc.characters.filter((x) => x.id !== c.id);
        if (sc.speakerId === c.id) sc.speakerId = sc.characters[0] ? sc.characters[0].id : "";
        selection = null;
        persist();
        syncUI();
      });
    } else if (selection.kind === "prop") {
      const p = (sc.props || []).find((x) => x.id === selection.id);
      if (!p) {
        selection = null;
        return;
      }
      selectedInspector.innerHTML = `
        <div class="section-title">3D Prop: ${escapeHtml(p.type)}</div>
        <div class="field">
          <label>Scale (${(p.scale || 1).toFixed(2)})</label>
          <input id="pScale" type="range" min="0.5" max="2.0" step="0.05" value="${p.scale || 1}" />
        </div>
        <label class="checkbox-inline" style="margin-bottom:10px;">
          <input id="pAnim" type="checkbox" ${p.animate ? "checked" : ""} />
          3D Float &amp; Spin Animation
        </label>
        <button id="btnDelObj" class="btn btn-sm btn-danger" style="width:100%;">Remove Prop</button>
      `;
      document.getElementById("pScale").addEventListener("input", (e) => {
        p.scale = parseFloat(e.target.value);
        persist();
      });
      document.getElementById("pAnim").addEventListener("change", (e) => {
        p.animate = e.target.checked;
        persist();
      });
      document.getElementById("btnDelObj").addEventListener("click", () => {
        sc.props = sc.props.filter((x) => x.id !== p.id);
        selection = null;
        persist();
        syncUI();
      });
    }
  }

  function renderTimeline() {
    timelineStrip.innerHTML = "";
    const total = getTotalDuration();
    sceneCountBadge.textContent = `${project.scenes.length} scenes · ${total.toFixed(1)}s total`;
    scrubber.max = Math.max(0.5, total).toFixed(2);

    project.scenes.forEach((sc, idx) => {
      const card = document.createElement("div");
      card.className = "scene-card" + (idx === activeSceneIdx ? " active" : "");

      const thumb = document.createElement("canvas");
      thumb.className = "scene-thumb";
      thumb.width = 320;
      thumb.height = 180;
      const tCtx = thumb.getContext("2d");
      tCtx.save();
      tCtx.scale(0.25, 0.25);
      R.renderSingleScene(tCtx, sc, 1.0, 1.0, null);
      tCtx.restore();

      const langBadge = (sc.talkLang || project.talkLang || "te-IN").startsWith("te") ? "TE" : "EN";
      const meta = document.createElement("div");
      meta.className = "scene-card-meta";
      meta.innerHTML = `<strong>Scene ${idx + 1}</strong><span>${langBadge} · ${Number(sc.duration || 4).toFixed(1)}s</span>`;

      card.appendChild(thumb);
      card.appendChild(meta);
      card.addEventListener("click", () => {
        stopPlayback();
        activeSceneIdx = idx;
        selection = null;
        playTime = getSceneStartTime(idx);
        syncUI();
      });
      timelineStrip.appendChild(card);
    });
  }

  function updateTransportReadout() {
    const total = getTotalDuration();
    scrubber.max = Math.max(0.5, total).toFixed(2);
    scrubber.value = Math.min(total, playTime).toFixed(2);
    timeReadout.textContent = `${playTime.toFixed(1)}s / ${total.toFixed(1)}s`;
    btnPlayPause.textContent = isPlaying ? "Pause" : "Play";
  }

  // ===================== PLAYBACK LOOP =====================
  function speakSceneAudio(sc, sceneIdx) {
    if (!sc) return;
    if (sc.voiceClip && voiceoverToggle.checked) {
      A.playSfx("pop");
      A.playVoiceClip(sc.voiceClip);
    } else if (sc.dialogue && sc.dialogue.trim()) {
      A.playSfx("pop");
      const effectiveLang = sc.talkLang || project.talkLang || "te-IN";
      const speaker = (sc.characters || []).find((c) => c.id === sc.speakerId);
      const speakerIdx = speaker ? (typeof speaker.voiceIndex === "number" ? speaker.voiceIndex : (sc.characters || []).indexOf(speaker)) : sceneIdx;
      const charPitch = speaker && typeof speaker.voicePitch === "number" ? speaker.voicePitch : [1.26, 0.82, 1.38, 0.72][speakerIdx % 4];
      const charRate = speaker && typeof speaker.voiceRate === "number" ? speaker.voiceRate : [1.06, 0.96, 1.12, 0.92][speakerIdx % 4];
      const charVoiceURI = (speaker && speaker.voiceURI) || (effectiveLang === (project.talkLang || "te-IN") ? (project.voiceURI || "") : "");
      A.speakDialogue(sc.dialogue, voiceoverToggle.checked, charPitch, effectiveLang, charVoiceURI, speakerIdx, charRate);
    }
  }

  function startPlayback() {
    A.unlockAudio();
    const total = getTotalDuration();
    if (playTime >= total - 0.05) playTime = 0;
    isPlaying = true;
    selection = null;
    lastFrameTs = performance.now();
    lastSpokenSceneIdx = -1;
    A.startMusic(project.music || "upbeat");
    // Speak starting scene synchronously inside the user's tap so mobile browsers allow speechSynthesis
    const startInfo = R.renderProjectFrame(ctx, project, playTime, null);
    if (startInfo && startInfo.sceneIndex >= 0) {
      lastSpokenSceneIdx = startInfo.sceneIndex;
      speakSceneAudio(project.scenes[startInfo.sceneIndex], startInfo.sceneIndex);
    }
    syncUI();
  }

  function pausePlayback() {
    isPlaying = false;
    A.stopMusic();
    A.stopSpeech();
    updateTransportReadout();
  }

  function stopPlayback() {
    isPlaying = false;
    A.stopMusic();
    A.stopSpeech();
    playTime = getSceneStartTime(activeSceneIdx);
    updateTransportReadout();
  }

  function applyProjectPostFX(targetCtx, t, totalDur, showTitleCards) {
    const FX = window.CartoonFX;
    if (!FX) return;
    if (project.weather && project.weather !== "none") {
      FX.drawWeather(targetCtx, project.weather, t, R.STAGE_W, R.STAGE_H);
    }
    if (project.filter && project.filter !== "none") {
      FX.applyFilter(targetCtx, project.filter, R.STAGE_W, R.STAGE_H);
    }
    if (showTitleCards) {
      const cardDur = 2.5;
      if (project.introTitle && project.introTitle.trim() && t < cardDur) {
        FX.drawTitleCard(targetCtx, project.introTitle.trim(), project.title || "", t / cardDur, R.STAGE_W, R.STAGE_H, false);
      } else if (project.outroTitle && project.outroTitle.trim() && totalDur > cardDur && t > totalDur - cardDur) {
        FX.drawTitleCard(targetCtx, project.outroTitle.trim(), "", (t - (totalDur - cardDur)) / cardDur, R.STAGE_W, R.STAGE_H, true);
      }
    }
  }

  function animationLoop(ts) {
    const nowSec = ts / 1000;
    if (isPlaying) {
      const speed = Number(project.speed) || 1;
      const dt = Math.min(0.1, (ts - lastFrameTs) / 1000) * speed;
      lastFrameTs = ts;
      playTime += dt;
      const total = getTotalDuration();
      if (playTime >= total) {
        playTime = total;
        pausePlayback();
      }
      const info = R.renderProjectFrame(ctx, project, playTime, null);
      applyProjectPostFX(ctx, playTime, total, true);
      if (info.sceneIndex !== lastSpokenSceneIdx && info.sceneIndex >= 0) {
        lastSpokenSceneIdx = info.sceneIndex;
        if (activeSceneIdx !== info.sceneIndex) {
          activeSceneIdx = info.sceneIndex;
          document.querySelectorAll(".scene-card").forEach((el, idx) => {
            el.classList.toggle("active", idx === activeSceneIdx);
          });
        }
        const sc = project.scenes[info.sceneIndex];
        speakSceneAudio(sc, info.sceneIndex);
      }
      updateTransportReadout();
    } else {
      const sc = activeScene();
      if (sc) {
        const localT = Math.max(0, playTime - getSceneStartTime(activeSceneIdx));
        R.renderSingleScene(ctx, sc, localT > 0.01 ? localT : 1.5, nowSec, selection);
        applyProjectPostFX(ctx, nowSec, getTotalDuration(), false);
      } else {
        ctx.save();
        ctx.fillStyle = "#0b1120";
        ctx.fillRect(0, 0, R.STAGE_W, R.STAGE_H);
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.font = "600 28px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Blank Canvas — Click 'Story to Cartoon' or '+ Add Scene'", R.STAGE_W / 2, R.STAGE_H / 2);
        ctx.restore();
      }
    }
    requestAnimationFrame(animationLoop);
  }

  // ===================== STAGE DRAG & DROP =====================
  function canvasCoordsFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * R.STAGE_W,
      y: ((e.clientY - rect.top) / rect.height) * R.STAGE_H,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (isPlaying) pausePlayback();
    const pt = canvasCoordsFromEvent(e);
    const sc = activeScene();
    if (!sc) return;

    for (let i = sc.characters.length - 1; i >= 0; i--) {
      const c = sc.characters[i];
      const s = c.scale || 1;
      if (Math.abs(pt.x - c.x) < 75 * s && pt.y <= c.y + 40 * s && pt.y >= c.y - 280 * s) {
        selection = { kind: "character", id: c.id };
        dragState = { kind: "character", item: c, dx: pt.x - c.x, dy: pt.y - c.y };
        canvas.classList.add("dragging");
        syncUI();
        return;
      }
    }
    for (let i = sc.props.length - 1; i >= 0; i--) {
      const p = sc.props[i];
      const s = p.scale || 1;
      if (Math.hypot(pt.x - p.x, pt.y - p.y) < 65 * s) {
        selection = { kind: "prop", id: p.id };
        dragState = { kind: "prop", item: p, dx: pt.x - p.x, dy: pt.y - p.y };
        canvas.classList.add("dragging");
        syncUI();
        return;
      }
    }
    selection = null;
    syncUI();
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const pt = canvasCoordsFromEvent(e);
    dragState.item.x = Math.max(50, Math.min(R.STAGE_W - 50, Math.round(pt.x - dragState.dx)));
    dragState.item.y = Math.max(80, Math.min(R.STAGE_H - 20, Math.round(pt.y - dragState.dy)));
  });

  window.addEventListener("pointerup", () => {
    if (dragState) {
      dragState = null;
      canvas.classList.remove("dragging");
      persist();
      renderTimeline();
    }
  });

  // ===================== INSPECTOR EVENTS =====================
  projectTitleEl.addEventListener("input", () => { project.title = projectTitleEl.value; persist(); });
  musicSelect.addEventListener("change", () => { project.music = musicSelect.value; persist(); });
  talkLangSelect.addEventListener("change", () => {
    project.talkLang = talkLangSelect.value;
    project.voiceURI = "";
    populateVoiceList();
    persist();
    renderTimeline();
  });
  voiceSelect.addEventListener("change", () => {
    project.voiceURI = voiceSelect.value;
    persist();
  });
  btnTestVoice.addEventListener("click", () => {
    const sc = activeScene();
    const lang = (sc && sc.talkLang) || project.talkLang || "te-IN";
    const sample =
      (sc && sc.dialogue && sc.dialogue.trim()) ||
      (lang === "te-IN"
        ? "నమస్కారం! ఇది తెలుగులో మాట్లాడే 3D కార్టూన్ వీడియో!"
        : "Hello! This is your 3D cartoon talking in English!");
    A.speakDialogue(sample, true, 1.05, lang, project.voiceURI || "");
  });

  sceneTitleEl.addEventListener("input", () => { activeScene().title = sceneTitleEl.value; persist(); });
  sceneDialogueEl.addEventListener("input", () => { activeScene().dialogue = sceneDialogueEl.value; persist(); });

  // Per-scene Mic Voice Recorder (plays through Web Audio so it ALWAYS downloads on phones & GitHub Pages)
  let micRecorder = null;
  let micStream = null;
  const btnRecordVoice = document.getElementById("btnRecordVoice");
  const btnClearVoice = document.getElementById("btnClearVoice");
  const voiceClipStatus = document.getElementById("voiceClipStatus");
  if (btnRecordVoice) {
    btnRecordVoice.addEventListener("click", async () => {
      A.unlockAudio();
      if (micRecorder && micRecorder.state === "recording") {
        micRecorder.stop();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (voiceClipStatus) voiceClipStatus.textContent = "Microphone not supported in this browser.";
        return;
      }
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        micRecorder = new MediaRecorder(micStream);
        micRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        micRecorder.onstop = () => {
          if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
          btnRecordVoice.textContent = "Record Mic Voice";
          btnRecordVoice.classList.remove("btn-danger");
          const blob = new Blob(chunks, { type: micRecorder.mimeType || "audio/webm" });
          const reader = new FileReader();
          reader.onloadend = () => {
            const sc = activeScene();
            if (sc) {
              sc.voiceClip = reader.result;
              persist();
              syncUI();
              A.playVoiceClip(sc.voiceClip);
            }
          };
          reader.readAsDataURL(blob);
        };
        micRecorder.start();
        btnRecordVoice.textContent = "Stop Recording";
        btnRecordVoice.classList.add("btn-danger");
        if (voiceClipStatus) voiceClipStatus.textContent = "Recording... tap 'Stop Recording' when done.";
      } catch (err) {
        if (voiceClipStatus) voiceClipStatus.textContent = "Mic permission denied.";
      }
    });
  }
  if (btnClearVoice) {
    btnClearVoice.addEventListener("click", () => {
      const sc = activeScene();
      if (sc) {
        delete sc.voiceClip;
        persist();
        syncUI();
      }
    });
  }
  sceneSpeakerEl.addEventListener("change", () => { activeScene().speakerId = sceneSpeakerEl.value; persist(); });
  sceneTalkLangEl.addEventListener("change", () => {
    activeScene().talkLang = sceneTalkLangEl.value;
    persist();
    renderTimeline();
  });
  sceneBubbleStyleEl.addEventListener("change", () => { activeScene().bubbleStyle = sceneBubbleStyleEl.value; persist(); });
  sceneCaptionEl.addEventListener("input", () => { activeScene().caption = sceneCaptionEl.value; persist(); });
  sceneDurationEl.addEventListener("input", () => {
    activeScene().duration = Math.max(1, Math.min(20, parseFloat(sceneDurationEl.value) || 4));
    persist();
    renderTimeline();
    updateTransportReadout();
  });
  sceneTransitionEl.addEventListener("change", () => { activeScene().transition = sceneTransitionEl.value; persist(); });
  sceneCameraEl.addEventListener("change", () => { activeScene().camera = sceneCameraEl.value; persist(); });

  btnPlayPause.addEventListener("click", () => {
    if (isPlaying) pausePlayback();
    else startPlayback();
  });
  const btnFullscreen = document.getElementById("btnFullscreen");
  if (btnFullscreen) {
    btnFullscreen.addEventListener("click", () => {
      const frame = document.querySelector(".canvas-frame");
      if (!frame) return;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (frame.requestFullscreen) {
        frame.requestFullscreen().catch(() => {});
      }
    });
  }

  btnStop.addEventListener("click", stopPlayback);
  if (orbitSlider && R.setCameraOrbit) {
    orbitSlider.addEventListener("input", () => {
      R.setCameraOrbit(parseFloat(orbitSlider.value) || 0, 0);
    });
  }

  scrubber.addEventListener("input", () => {
    if (isPlaying) pausePlayback();
    playTime = parseFloat(scrubber.value) || 0;
    const info = R.renderProjectFrame(ctx, project, playTime, null);
    if (info.sceneIndex >= 0 && info.sceneIndex !== activeSceneIdx) {
      activeSceneIdx = info.sceneIndex;
      syncUI();
    } else {
      updateTransportReadout();
    }
  });

  // Timeline CRUD
  document.getElementById("btnAddScene").addEventListener("click", () => {
    const prev = activeScene();
    const newScene = {
      id: uid("sc"),
      title: "",
      background: prev ? prev.background : "park",
      duration: 4,
      transition: "fade",
      camera: "orbit-right",
      talkLang: "",
      speakerId: "",
      dialogue: (project.talkLang || "te-IN") === "te-IN" ? "కొత్త దృశ్యం డైలాగ్!" : "New scene dialogue!",
      bubbleStyle: "speech",
      caption: "",
      characters: prev ? prev.characters.map((c) => ({ ...c, id: uid("char") })) : [makeChar("maya")],
      props: [],
    };
    if (newScene.characters[0]) newScene.speakerId = newScene.characters[0].id;
    project.scenes.splice(activeSceneIdx + 1, 0, newScene);
    activeSceneIdx++;
    playTime = getSceneStartTime(activeSceneIdx);
    persist();
    syncUI();
  });

  document.getElementById("btnDupScene").addEventListener("click", () => {
    const clone = JSON.parse(JSON.stringify(activeScene()));
    clone.id = uid("sc");
    project.scenes.splice(activeSceneIdx + 1, 0, clone);
    activeSceneIdx++;
    playTime = getSceneStartTime(activeSceneIdx);
    persist();
    syncUI();
  });

  document.getElementById("btnMoveLeft").addEventListener("click", () => {
    if (activeSceneIdx <= 0) return;
    const tmp = project.scenes[activeSceneIdx - 1];
    project.scenes[activeSceneIdx - 1] = project.scenes[activeSceneIdx];
    project.scenes[activeSceneIdx] = tmp;
    activeSceneIdx--;
    persist();
    syncUI();
  });

  document.getElementById("btnMoveRight").addEventListener("click", () => {
    if (activeSceneIdx >= project.scenes.length - 1) return;
    const tmp = project.scenes[activeSceneIdx + 1];
    project.scenes[activeSceneIdx + 1] = project.scenes[activeSceneIdx];
    project.scenes[activeSceneIdx] = tmp;
    activeSceneIdx++;
    persist();
    syncUI();
  });

  document.getElementById("btnDelScene").addEventListener("click", () => {
    if (project.scenes.length <= 1) return;
    project.scenes.splice(activeSceneIdx, 1);
    activeSceneIdx = Math.max(0, activeSceneIdx - 1);
    selection = null;
    playTime = getSceneStartTime(activeSceneIdx);
    persist();
    syncUI();
  });

  // ===================== SMART STORY-TO-CARTOON (AUTO CHARACTERS, PROPS & SCENES) =====================
  const scriptModal = document.getElementById("scriptModal");
  const scriptInput = document.getElementById("scriptInput");
  const storyLangSelect = document.getElementById("storyLangSelect");
  const btnSampleTe = document.getElementById("btnSampleTe");
  const btnSampleEn = document.getElementById("btnSampleEn");
  document.getElementById("btnScriptModal").addEventListener("click", () => scriptModal.classList.add("open"));
  document.getElementById("btnCloseScript").addEventListener("click", () => scriptModal.classList.remove("open"));

  if (btnSampleTe) {
    btnSampleTe.addEventListener("click", () => {
      storyLangSelect.value = "te-IN";
      scriptInput.value = `ఒక రోజు పార్క్‌లో రవి తన స్నేహితురాలు ప్రియను కలిశాడు.\nరవి ఉత్సాహంగా చెయ్యి ఊపుతూ: "హాయ్ ప్రియ! మనం రాకెట్‌లో అంతరిక్షానికి వెళ్దామా?"\nప్రియ నవ్వుతూ ఆలోచించింది: "భలే ఐడియా రవి! మనం పెద్ద రాకెట్ తయారు చేద్దాం!"\nతర్వాత అంతరిక్షంలో రాజు ట్రోఫీతో వేడుక చేసుకున్నాడు: "విజయం మనదే! అందరికీ అభినందనలు!"`;
    });
  }
  if (btnSampleEn) {
    btnSampleEn.addEventListener("click", () => {
      storyLangSelect.value = "en-US";
      scriptInput.value = `One sunny day in the park, Ravi met his friend Priya.\nRavi was excited and waved: "Hi Priya! Shall we fly to space in a rocket?"\nPriya smiled and thought: "What a bright idea! Let's build an awesome rocket!"\nLater in space, King Max celebrated with a golden trophy: "Victory is ours! Welcome to space!"`;
    });
  }

  const STOP_NAMES = new Set([
    "one", "the", "a", "an", "in", "on", "at", "to", "for", "and", "but", "or", "so", "then", "later",
    "next", "finally", "suddenly", "meanwhile", "after", "before", "when", "while", "today", "tomorrow",
    "yesterday", "once", "upon", "there", "here", "this", "that", "they", "them", "he", "she", "it", "we",
    "you", "i", "my", "his", "her", "our", "their", "wow", "hey", "hi", "hello", "welcome", "yes", "no",
    "oh", "yay", "let", "lets", "what", "who", "where", "why", "how", "scene", "episode", "sunny", "day",
    "night", "morning", "evening", "big", "small", "great", "good", "bad", "new", "old", "happy", "sad",
    "everyone", "someone", "nobody", "people", "world", "story", "time", "place", "home", "house", "park",
    "city", "school", "office", "space", "beach", "forest", "village", "rocket", "trophy", "water", "food",
    "money", "work", "life", "love", "idea", "everything", "nothing", "something", "always", "never",
    "very", "just", "also", "only", "still", "back", "down", "into", "over", "under", "with", "from",
    "about", "because", "really", "all", "both", "each", "many", "some", "any", "much", "more", "most",
  ]);

  const BG_KEYWORDS = [
    ["space", /\b(space|moon|planet|astronaut|galaxy|rocket|stars?)\b|అంతరిక్షం|చంద్రుడు|రాకెట్/i],
    ["forest", /\b(forest|jungle|woods|waterfall|river|bridge|butterflies|clearing|animals?)\b|అడవి|జలపాతం|నది/i],
    ["beach", /\b(beach|ocean|sea|island|sand|waves?|palm)\b|బీచ్|సముద్రం/i],
    ["office", /\b(office|work|desk|meeting|company|boss|laptop|startup)\b|ఆఫీస్|కార్యాలయం/i],
    ["classroom", /\b(school|class|classroom|teacher|student|exam|chalkboard|college)\b|పాఠశాల|తరగతి|టీచర్/i],
    ["city", /\b(city|street|road|town|building|car|traffic|market)\b|నగరం|రోడ్డు|కారు/i],
    ["stage", /\b(stage|show|concert|award|trophy|speech|spotlight|theater|comedy)\b|స్టేజ్|వేదిక|ట్రోఫీ/i],
    ["livingroom", /\b(home|house|room|couch|sofa|family|living)\b|ఇల్లు|కుటుంబం/i],
    ["park", /\b(park|garden|tree|flowers?|outdoor|meadow)\b|పార్క్|తోట/i],
  ];

  const PROP_KEYWORDS = [
    ["rocket", /\b(rocket|spaceship)\b|రాకెట్/i],
    ["trophy", /\b(trophy|award|prize|medal|cup|won|win)\b|ట్రోఫీ|బహుమతి|విజయం/i],
    ["lightbulb", /\b(idea|bright|invent|plan|eureka|bulb)\b|ఆలోచన|ఐడియా/i],
    ["laptop", /\b(laptop|computer|code|app|website)\b|ల్యాప్‌టాప్|కంప్యూటర్/i],
    ["coffee", /\b(coffee|tea|cafe|mug)\b|కాఫీ|టీ/i],
    ["gift", /\b(gift|present|birthday|surprise)\b|గిఫ్ట్|పుట్టినరోజు/i],
    ["heart", /\b(love|heart|lovely|sweet)\b|ప్రేమ|హృదయం/i],
    ["star", /\b(star|magic|dream|shine)\b|నక్షత్రం|మ్యాజిక్/i],
    ["megaphone", /\b(announce|announcement|megaphone|shout|news)\b|మైక్|ప్రకటన/i],
  ];

  const FEMALE_HINTS = /\b(maya|priya|zara|sita|anita|lakshmi|divya|sneha|kavya|queen|princess|girl|woman|mother|mom|sister|aunt)\b|సీత|ప్రియ|రాణి|అమ్మాయి|అమ్మ/i;
  const ROYAL_HINTS = /\b(king|queen|prince|princess|emperor|royal)\b|రాజు|రాణి|మహారాజు/i;
  const HERO_HINTS = /\b(hero|superhero|captain|warrior|super|max)\b|హీరో|వీరుడు/i;
  const SMART_HINTS = /\b(teacher|professor|doctor|dr|scientist|boss|sir|madam)\b|టీచర్|డాక్టర్|గురువు/i;

  const AUTO_PALETTE = [
    { skin: "#f6c6a5", shirt: "#ec4899", pants: "#1e293b", hair: "#2b1d14" },
    { skin: "#e8b48a", shirt: "#3b82f6", pants: "#334155", hair: "#1f2937" },
    { skin: "#a86b46", shirt: "#10b981", pants: "#0f172a", hair: "#18181b" },
    { skin: "#fed7aa", shirt: "#f59e0b", pants: "#1d4ed8", hair: "#7c2d12" },
    { skin: "#d99b6c", shirt: "#8b5cf6", pants: "#1e293b", hair: "#111827" },
    { skin: "#f3c19d", shirt: "#ef4444", pants: "#334155", hair: "#451a03" },
  ];

  const ANIMAL_SPECIES_MAP = [
    ["rabbit", /\b(rabbit|bunny|hare|cottontail)\b|కుందేలు/i, { fur: "#f8fafc", accent: "#f9a8d4", pitch: 1.32, rate: 1.08 }],
    ["monkey", /\b(monkey|chimp|ape|banana)\b|కోతి/i, { fur: "#92400e", accent: "#fde68a", pitch: 1.18, rate: 1.12 }],
    ["elephant", /\b(elephant|jumbo|calf)\b|ఏనుగు/i, { fur: "#94a3b8", accent: "#fbcfe8", pitch: 0.9, rate: 0.96 }],
    ["parrot", /\b(parrot|bird|macaw|owl|eagle|sparrow|crow|peacock|duck)\b|చిలుక|పక్షి/i, { fur: "#22c55e", accent: "#ef4444", pitch: 1.48, rate: 1.18 }],
    ["lion", /\b(lion|lioness|cub)\b|సింహం/i, { fur: "#f59e0b", accent: "#b45309", pitch: 0.72, rate: 0.92 }],
    ["tiger", /\b(tiger|tigress)\b|పులి/i, { fur: "#f97316", accent: "#1e293b", pitch: 0.76, rate: 0.95 }],
    ["dog", /\b(dog|puppy|pup|hound|wolf)\b|కుక్క/i, { fur: "#d97706", accent: "#78350f", pitch: 1.08, rate: 1.04 }],
    ["cat", /\b(cat|kitten|kitty)\b|పిల్లి/i, { fur: "#fb923c", accent: "#f9a8d4", pitch: 1.36, rate: 1.08 }],
    ["bear", /\b(bear|teddy|panda)\b|ఎలుగుబంటి/i, { fur: "#78350f", accent: "#d6b892", pitch: 0.78, rate: 0.92 }],
    ["fox", /\b(fox|vixen)\b|నక్క/i, { fur: "#ea580c", accent: "#1e293b", pitch: 1.15, rate: 1.08 }],
    ["deer", /\b(deer|fawn|stag|reindeer)\b|జింక/i, { fur: "#b45309", accent: "#fef3c7", pitch: 1.24, rate: 1.02 }],
    ["squirrel", /\b(squirrel|chipmunk)\b|ఉడుత/i, { fur: "#b45309", accent: "#78350f", pitch: 1.46, rate: 1.15 }],
  ];

  function detectAnimalSpecies(text) {
    for (const [sp, re, style] of ANIMAL_SPECIES_MAP) {
      if (re.test(text)) return { species: sp, style };
    }
    return null;
  }

  function createAutoCharacter(name, index, descText = "") {
    const combined = `${name} ${descText}`;
    const animal = detectAnimalSpecies(combined);
    const pal = AUTO_PALETTE[index % AUTO_PALETTE.length];
    const isFemale = FEMALE_HINTS.test(combined);
    const isRoyal = ROYAL_HINTS.test(combined);
    const isHero = HERO_HINTS.test(combined);
    const isSmart = SMART_HINTS.test(combined);
    const isBaby = /\b(baby|cub|puppy|kitten|calf|fawn)\b/i.test(name) || /\b(baby|cub|puppy|kitten)\b/i.test(descText);
    const isMother = !isBaby && /\b(mother|mom|mama|father|dad|giant)\b/i.test(combined);

    const slots = [380, 900, 640, 230, 1050];
    const x = slots[index % slots.length];
    const flip = x > 640;

    if (animal) {
      let fur = animal.style.fur;
      if (/\bwhite\b/i.test(descText)) fur = "#f8fafc";
      else if (/\bbrown\b/i.test(descText)) fur = "#92400e";
      else if (/\bgreen\b/i.test(descText)) fur = "#22c55e";
      else if (/\bgrey|gray\b/i.test(descText)) fur = "#94a3b8";
      else if (/\borange\b/i.test(descText)) fur = "#f97316";
      else if (/\bblack\b/i.test(descText)) fur = "#334155";

      let shirt = "";
      if (/\byellow\s+(?:t-?shirt|shirt)\b/i.test(descText)) shirt = "#facc15";
      else if (/\bred\s+(?:t-?shirt|shirt)\b/i.test(descText)) shirt = "#ef4444";
      else if (/\bblue\s+(?:t-?shirt|shirt)\b/i.test(descText)) shirt = "#3b82f6";
      else if (/\bgreen\s+(?:t-?shirt|shirt)\b/i.test(descText)) shirt = "#22c55e";

      let accessory = "none";
      if (/\bbackpack\b/i.test(descText)) accessory = "backpack";
      else if (/\bbow\b/i.test(descText)) accessory = "bow";
      else if (isRoyal) accessory = "none";

      let scale = 0.96;
      if (isMother && animal.species === "elephant") scale = 1.24;
      else if (isMother) scale = 1.12;
      else if (isBaby) scale = 0.78;
      else if (animal.species === "parrot") scale = 0.85;

      let pitch = animal.style.pitch;
      if (isBaby) pitch = 1.45;
      else if (isMother && isFemale) pitch = 1.15;

      return {
        id: uid("char"),
        name,
        species: animal.species,
        x,
        y: 615,
        z: index >= 2 ? -0.5 : 0,
        walkToX: null,
        skinColor: fur,
        hairStyle: isRoyal ? "crown" : "bald",
        hairColor: animal.style.accent,
        shirtColor: shirt,
        pantsColor: fur,
        accessory,
        expression: "happy",
        animation: animal.species === "parrot" ? "fly" : "idle",
        scale,
        flip,
        rotY: flip ? -24 : 24,
        voiceIndex: index,
        voicePitch: pitch,
        voiceRate: animal.style.rate,
        voiceURI: "",
      };
    }

    let hairStyle = isFemale ? (index % 2 === 0 ? "bun" : "long") : (index % 2 === 0 ? "spiky" : "short");
    let accessory = "none";
    if (isRoyal) hairStyle = "crown";
    if (isHero) accessory = "cape";
    else if (isSmart) accessory = "glasses";
    else if (index % 3 === 1) accessory = "headphones";

    return {
      id: uid("char"),
      name,
      species: "human",
      x,
      y: 615,
      z: index >= 2 ? -0.6 : 0,
      walkToX: null,
      skinColor: pal.skin,
      hairStyle,
      hairColor: pal.hair,
      shirtColor: pal.shirt,
      pantsColor: pal.pants,
      accessory,
      expression: "happy",
      animation: "idle",
      scale: isRoyal || isHero ? 1.06 : 1.0,
      flip,
      rotY: flip ? -24 : 24,
      voiceIndex: index,
      voicePitch: isFemale ? (index % 2 === 0 ? 1.28 : 1.4) : (index % 2 === 0 ? 0.84 : 0.72),
      voiceRate: isFemale ? 1.08 : 0.95,
      voiceURI: "",
    };
  }

  function detectBgFromText(text, fallback) {
    for (const [bg, re] of BG_KEYWORDS) {
      if (re.test(text)) return bg;
    }
    return fallback;
  }

  function detectPropsFromText(text) {
    const found = [];
    for (const [pType, re] of PROP_KEYWORDS) {
      if (re.test(text) && found.length < 2) {
        found.push(makeProp(pType, { x: found.length === 0 ? 640 : 1040, y: found.length === 0 ? 310 : 410, scale: 1.05, animate: true }));
      }
    }
    return found;
  }

  function detectCharacterAnimFromScript(charName, species, sceneText, isSpeaker, hasBikes, isHighFive) {
    if (isHighFive) return "highfive";
    if (hasBikes) return "cycle";
    const text = sceneText || "";
    const esc = (charName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Find sentences specifically mentioning this character (or group pronouns like "they", "all", "everyone", "friends")
    const sentences = text.split(/(?<=[.!?])\s+|\r?\n/).filter(Boolean);
    const charRe = esc ? new RegExp(`\\b${esc}\\b`, "i") : null;
    const spRe = species && species !== "human" ? new RegExp(`\\b${species}\\b`, "i") : null;
    const relevant = sentences.filter((s) => (charRe && charRe.test(s)) || (spRe && spRe.test(s)));
    const groupSents = sentences.filter((s) => /\b(they|all|everyone|friends|together)\b/i.test(s));
    const check = (re) => relevant.some((s) => re.test(s)) || groupSents.some((s) => re.test(s));

    if (check(/\b(fly|flies|flying|flew|soar\w*|swoop\w*)\b/i)) return "fly";
    if (check(/\b(run|runs|running|ran|race|racing|chase|chasing|sprint\w*)\b/i)) return "run";
    if (check(/\b(walk\w*|stroll\w*|cross\w*|step\w*|follow\w*|march\w*)\b/i)) return "walk";
    if (check(/\b(sit|sits|sitting|sat|rest\w*)\b/i)) return "sit";
    if (check(/\b(danc\w*|groove)\b/i)) return "dance";
    if (check(/\b(celebrat\w*|cheer\w*|hooray|hug\w*|reunite\w*)\b/i)) return "celebrate";
    if (check(/\b(laugh\w*|giggle\w*|chuckle\w*)\b/i)) return "laugh";
    if (check(/\b(wav\w*|greet\w*)\b/i)) return "wave";
    if (check(/\b(point\w*|show\w*)\b/i)) return "point";
    // Only jump if this specific character's own sentence explicitly says jump/leap/hop (never apply to everyone!)
    if (relevant.some((s) => /\b(jump\w*|leap\w*|hop|hops|hopping)\b/i.test(s))) return "jump";
    return isSpeaker ? "talk" : "idle";
  }

  function detectMoodAndAnim(text) {
    let expression = "happy";
    let animation = "idle";
    let bubbleStyle = "speech";
    if (/\b(celebrat\w*|won|win|victory|hooray|party|trophy)\b|విజయం|పండగ/i.test(text)) {
      expression = "excited"; animation = "celebrate";
    } else if (/\b(run\w*|ran|race|racing|sprint\w*)\b/i.test(text)) {
      expression = "excited"; animation = "run";
    } else if (/\b(danc\w*|groove)\b|నృత్యం/i.test(text)) {
      expression = "happy"; animation = "dance";
    } else if (/\b(wav\w*|greet\w*)\b/i.test(text)) {
      expression = "happy"; animation = "wave";
    } else if (/\b(walk\w*|stroll\w*|cross\w*|follow\w*)\b|నడుచు/i.test(text)) {
      expression = "happy"; animation = "walk";
    } else if (/\b(sit|sits|sitting|sat)\b/i.test(text)) {
      expression = "happy"; animation = "sit";
    } else if (/\b(thought|think\w*|wonder\w*|idea|plan\w*)\b|ఆలోచన|అనుకున్నా/i.test(text)) {
      expression = "thinking"; animation = "idle"; bubbleStyle = "thought";
    } else if (/\b(sad|cried|cry|crying|unhappy|sorry|worried|scared|lost)\b|బాధ|ఏడుపు/i.test(text)) {
      expression = "sad"; animation = "idle";
    } else if (/\b(angry|mad|furious|shout\w*|yell\w*)\b|కోపం/i.test(text)) {
      expression = "angry"; animation = "point";
    } else if (/\b(surpris\w*|shock\w*|wow|whoa|amazed)\b|ఆశ్చర్యం|వావ్/i.test(text)) {
      expression = "surprised"; animation = "talk";
    } else if (/\b(excited|thrilled|awesome|super)\b|ఉత్సాహం|సూపర్/i.test(text)) {
      expression = "excited"; animation = "talk";
    }
    return { expression, animation, bubbleStyle };
  }

  const ROLE_NOUNS = [
    ["Bunny", /\b(bunny|rabbit|hare)\b/i],
    ["Monkey", /\b(monkey|chimp)\b/i],
    ["Baby Elephant", /\bbaby\s+elephant\b/i],
    ["Mother Elephant", /\bmother\s+elephant\b/i],
    ["Elephant", /\belephant\b/i],
    ["Parrot", /\b(parrot|bird)\b/i],
    ["Lion", /\blion\b/i],
    ["Tiger", /\btiger\b/i],
    ["Dog", /\b(dog|puppy)\b/i],
    ["Cat", /\b(cat|kitten)\b/i],
    ["Bear", /\bbear\b/i],
    ["Fox", /\bfox\b/i],
    ["Deer", /\bdeer\b/i],
    ["King", /\b(king|emperor|maharaja)\b/i],
    ["Queen", /\b(queen|empress)\b/i],
    ["Prince", /\bprince\b/i],
    ["Princess", /\bprincess\b/i],
    ["Hero", /\b(hero|superhero|warrior|captain)\b/i],
    ["Teacher", /\b(teacher|professor|guru|sir|madam)\b/i],
    ["Doctor", /\b(doctor|nurse|scientist)\b/i],
    ["Boy", /\b(boy|son|lad|kid)\b/i],
    ["Girl", /\b(girl|daughter)\b/i],
    ["Father", /\b(father|dad|papa)\b/i],
    ["Mother", /\b(mother|mom|mama)\b/i],
    ["Friend", /\b(friend|buddy|pal)\b/i],
    ["Farmer", /\b(farmer|villager)\b/i],
    ["Student", /\bstudent\b/i],
    ["Boss", /\b(boss|manager)\b/i],
  ];

  function titleCase(str) {
    return str.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
  }

  function extractCharacterNames(line, castMap) {
    const names = [];
    const addName = (rawName) => {
      const cleaned = rawName.trim().replace(/^[^A-Za-z\u0C00-\u0C7F]+|[^A-Za-z\u0C00-\u0C7F]+$/g, "");
      if (!cleaned || cleaned.length < 2) return;
      if (STOP_NAMES.has(cleaned.toLowerCase())) return;
      const formatted = /^[a-z]/.test(cleaned) ? titleCase(cleaned) : cleaned;
      if (!names.some((n) => n.toLowerCase() === formatted.toLowerCase() || n.toLowerCase().includes(formatted.toLowerCase()))) {
        names.push(formatted);
      }
    };

    // 1) Explicit "Name (mood): dialogue" prefix (1-2 words only)
    const colonMatch = line.match(/^([A-Za-z\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0C00-\u0C7F]+)?)(?:\s*\(([^)]+)\))?:\s*(.+)$/);
    if (colonMatch) addName(colonMatch[1]);

    // Strip straight & curly quoted speech so dialogue words don't become fake character names
    const outsideQuotes = line.replace(/["“][^"”]*["”]/g, " ");

    // 2) Role + Name combos (case-insensitive, e.g. "king max", "Teacher Priya", "boy ramu")
    const roleRe = /\b(king|queen|prince|princess|teacher|doctor|dr\.?|hero|captain|professor)\s+([a-zA-Z]{2,16})\b/gi;
    let rm;
    while ((rm = roleRe.exec(outsideQuotes)) !== null) {
      if (!STOP_NAMES.has(rm[2].toLowerCase())) {
        addName(`${titleCase(rm[1].replace(".", ""))} ${titleCase(rm[2])}`);
      }
    }

    // 3) Lowercase or capitalized "named X" / "called X"
    const namedRe = /\b(?:named|called)\s+([a-zA-Z]{2,16})\b/gi;
    let nm;
    while ((nm = namedRe.exec(outsideQuotes)) !== null) {
      addName(nm[1]);
    }

    // 4) Lowercase or capitalized "<name> said/told/asked/replied/met/went/smiled/waved/shouted/thought/walked/ran/jumped/celebrated"
    const verbSubjectRe = /\b([a-zA-Z]{3,16})\s+(?:said|told|asked|replied|answered|smiled|waved|shouted|yelled|thought|whispered|laughed|cried|met|went|walked|ran|jumped|danced|celebrated|won|saw|built|made|loved|helped|was|is)\b/gi;
    let vm;
    while ((vm = verbSubjectRe.exec(outsideQuotes)) !== null) {
      addName(vm[1]);
    }

    // 5) Capitalized proper names in English prose
    const capRe = /\b([A-Z][a-z]{2,15})\b/g;
    let cm;
    while ((cm = capRe.exec(outsideQuotes)) !== null) {
      addName(cm[1]);
    }

    // 6) Common Telugu character names / roles
    const teluguRoles = [
      "రాజు", "రాణి", "సీత", "ప్రియ", "రవి", "కార్తీక్", "రాము", "కృష్ణ", "లక్ష్మి",
      "టీచర్", "డాక్టర్", "హీరో", "అమ్మ", "నాన్న", "స్నేహితుడు", "అబ్బాయి", "అమ్మాయి", "రైతు", "పిల్లవాడు",
      "కుందేలు", "కోతి", "ఏనుగు", "చిలుక", "సింహం", "పులి", "కుక్క", "పిల్లి", "ఎలుగుబంటి", "నక్క", "జింక",
    ];
    teluguRoles.forEach((trName) => {
      if (outsideQuotes.includes(trName)) addName(trName);
    });

    // 7) Standalone English role nouns (e.g. "a king", "the teacher", "a boy and a girl") if not already covered
    ROLE_NOUNS.forEach(([label, re]) => {
      if (re.test(outsideQuotes) && !names.some((n) => n.toLowerCase().includes(label.toLowerCase()))) {
        addName(label);
      }
    });

    // 8) Check if any already-known character is mentioned
    castMap.forEach((charObj) => {
      if (line.toLowerCase().includes(charObj.name.toLowerCase())) {
        addName(charObj.name);
      }
    });

    return names.slice(0, 4);
  }

  function splitStoryIntoUnits(raw) {
    const paragraphs = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const units = [];
    paragraphs.forEach((p) => {
      // Keep explicit [Scene: ...] or "Name: ..." lines intact
      if (/^\[(?:scene|దృశ్యం):/i.test(p) || /^[A-Za-z\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0C00-\u0C7F]+)?(?:\s*\([^)]+\))?:\s/.test(p)) {
        units.push(p);
        return;
      }
      // Split multi-sentence paragraphs outside quotes
      const parts = [];
      let buf = "";
      let inQuote = false;
      for (let i = 0; i < p.length; i++) {
        const ch = p[i];
        if (ch === '"' || ch === "“" || ch === "”") inQuote = !inQuote;
        buf += ch;
        if (!inQuote && (ch === "." || ch === "!" || ch === "?" || ch === "।")) {
          const next = p[i + 1];
          if (!next || /\s/.test(next)) {
            if (buf.trim()) parts.push(buf.trim());
            buf = "";
          }
        }
      }
      if (buf.trim()) parts.push(buf.trim());
      if (parts.length) units.push(...parts);
      else units.push(p);
    });
    return units;
  }

  function parseScreenplayStory(raw) {
    if (!/\bSCENE\s+\d+\s*[:\-]/i.test(raw)) return null;

    // 1) Extract metadata
    const titleMatch = raw.match(/^\s*TITLE\s*:\s*(.+)$/im);
    const extractedTitle = titleMatch ? titleMatch[1].trim() : "";

    const musicMatch = raw.match(/BACKGROUND\s+MUSIC\s*:\s*([\s\S]*?)(?=\n\s*(?:IMPORTANT|VIDEO\s+GENERATION|FINAL\s+SCREEN|SCENE\s+\d+)|$)/i);
    let extractedMusic = null;
    if (musicMatch) {
      const mTxt = musicMatch[1].toLowerCase();
      if (/chill|calm|peaceful|soft|slow/.test(mTxt)) extractedMusic = "chill";
      else if (/dramatic|intense|action|suspense/.test(mTxt)) extractedMusic = "dramatic";
      else if (/funny|playful|silly|comedy/.test(mTxt)) extractedMusic = "playful";
      else extractedMusic = "upbeat";
    }

    const finalTextMatch = raw.match(/FINAL\s+SCREEN\s+TEXT\s*:\s*([\s\S]*?)(?=\n\s*(?:---|BACKGROUND\s+MUSIC|IMPORTANT|VIDEO\s+GENERATION|MORAL|SCENE\s+\d+)|$)/i);
    const finalScreenText = finalTextMatch
      ? finalTextMatch[1].trim().replace(/^["“]|["”]$/g, "").trim()
      : "";

    // 2) Trim off instructions/footer sections before splitting SCENE blocks
    const bodyOnly = raw
      .replace(/FINAL\s+NARRATOR\s+VOICE\s*:[\s\S]*$/i, "")
      .replace(/FINAL\s+SCREEN\s+TEXT\s*:[\s\S]*$/i, "")
      .replace(/BACKGROUND\s+MUSIC\s*:[\s\S]*$/i, "")
      .replace(/(?:IMPORTANT\s+(?:AI\s+)?)?VIDEO\s+GENERATION\s+INSTRUCTIONS\s*:[\s\S]*$/i, "")
      .replace(/MORAL\s+OF\s+THE\s+STORY\s*:[\s\S]*$/i, "");

    // 3) Split into SCENE N: blocks
    const sceneHeaderRe = /(?:^|\n)\s*SCENE\s+(\d+)\s*[:\-]\s*([^\n]*)/gi;
    const matches = [];
    let m;
    while ((m = sceneHeaderRe.exec(bodyOnly)) !== null) {
      matches.push({ index: m.index, endOfHeader: m.index + m[0].length, num: Number(m[1]), header: m[2].trim() });
    }
    if (!matches.length) return null;

    const sceneBlocks = matches.map((cur, idx) => {
      const nextIdx = idx + 1 < matches.length ? matches[idx + 1].index : bodyOnly.length;
      return {
        num: cur.num,
        header: cur.header,
        body: bodyOnly.slice(cur.endOfHeader, nextIdx).replace(/^\s*-{3,}\s*$/gm, "").trim(),
      };
    });

    // 4) Determine total consistent cast (parse MAIN CHARACTERS: section first, including animal species & aliases!)
    const globalBg = detectBgFromText(bodyOnly, "park");
    const globalHasBikes = /\b(bicycle|bicycles|cycling|cyclist|cyclists|bike|bikes|pedal|wheels)\b/i.test(raw);
    const mentionsFour = /\b(four|4)\s+(?:best\s+)?(?:friends|cyclists|people|kids|boys|girls)\b/i.test(raw);
    const mentionsThree = /\b(three|3)\s+(?:best\s+)?(?:friends|cyclists|people|kids|boys|girls)\b/i.test(raw);

    const castMap = new Map();
    const aliasMap = new Map(); // lowercase alias -> canonical cast key
    let hasExplicitCast = false;

    const mainCharsMatch = bodyOnly.match(/MAIN\s+CHARACTERS\s*:\s*([\s\S]*?)(?=\n\s*(?:---|SCENE\s+\d+)|$)/i);
    if (mainCharsMatch) {
      const charSection = mainCharsMatch[1];
      const entryRe = /(?:^|\n)\s*\d+\.\s*([A-Za-z\u0C00-\u0C7F][A-Za-z\u0C00-\u0C7F\s]{1,28})\s*:\s*([\s\S]*?)(?=\n\s*\d+\.\s*[A-Za-z\u0C00-\u0C7F]|\n\s*-{3,}|$)/g;
      let em;
      let idx = 0;
      while ((em = entryRe.exec(charSection)) !== null) {
        const rawName = titleCase(em[1].trim().toLowerCase());
        const desc = em[2].trim();
        const ch = createAutoCharacter(rawName, idx++, desc);
        const key = rawName.toLowerCase();
        castMap.set(key, ch);
        aliasMap.set(key, key);
        // Extract alias like "named Bobo" or "called Rocky"
        const namedM = desc.match(/\b(?:named|called)\s+([A-Za-z\u0C00-\u0C7F]{2,18})\b/i);
        if (namedM) {
          aliasMap.set(namedM[1].toLowerCase(), key);
        }
        hasExplicitCast = true;
      }
    }

    // Also auto-detect any animal characters if no MAIN CHARACTERS block was provided
    if (!hasExplicitCast) {
      const detectedAnimals = [];
      ROLE_NOUNS.slice(0, 13).forEach(([label, re]) => {
        if (re.test(bodyOnly) && !detectedAnimals.some((a) => a.toLowerCase().includes(label.toLowerCase()))) {
          if (label === "Elephant" && detectedAnimals.some((a) => a.toLowerCase().includes("elephant"))) return;
          detectedAnimals.push(label);
        }
      });
      if (detectedAnimals.length > 0) {
        detectedAnimals.forEach((aname, i) => {
          const ch = createAutoCharacter(aname, i, bodyOnly);
          const key = aname.toLowerCase();
          castMap.set(key, ch);
          aliasMap.set(key, key);
        });
        hasExplicitCast = true;
      }
    }

    if (castMap.size === 0) {
      const defaultFriendNames = ["Maya", "Leo", "Zara", "Max"];
      const targetCastSize = mentionsFour ? 4 : mentionsThree ? 3 : 2;
      for (let i = 0; i < targetCastSize; i++) {
        const base = makeChar(defaultFriendNames[i].toLowerCase(), {
          name: defaultFriendNames[i],
          hasBicycle: globalHasBikes,
        });
        castMap.set(base.name.toLowerCase(), base);
        aliasMap.set(base.name.toLowerCase(), base.name.toLowerCase());
      }
    }
    const masterCast = Array.from(castMap.values());

    // Position helper for a specific list of characters (up to 5) neatly spaced across the stage
    const layoutSpecificCast = (chosenList, opts = {}) => {
      const chosen = chosenList.slice(0, 5);
      const positionsByCount = {
        1: [640],
        2: [430, 850],
        3: [300, 640, 980],
        4: [220, 495, 785, 1060],
        5: [175, 405, 640, 875, 1105],
      };
      const xs = positionsByCount[chosen.length] || [380, 900];
      return chosen.map((c, idx) => ({
        ...c,
        id: c.id,
        x: xs[idx],
        y: c.species === "parrot" ? 540 : 615,
        z: idx % 2 === 0 ? 0.15 : -0.35,
        rotY: opts.sideView ? 62 : (idx < chosen.length / 2 ? 22 : -22),
        flip: opts.sideView ? false : idx >= chosen.length / 2,
        hasBicycle: !!opts.hasBikes,
        expression: opts.expression || "happy",
        animation: c.species === "parrot" ? "fly" : (opts.animation || (opts.hasBikes ? "cycle" : "idle")),
      }));
    };

    const layoutCast = (count, opts = {}) => layoutSpecificCast(masterCast.slice(0, Math.min(count, masterCast.length)), opts);

    const resolveSpeakerKey = (rawSpeaker) => {
      if (!rawSpeaker) return null;
      const cleaned = rawSpeaker.trim().toLowerCase();
      if (aliasMap.has(cleaned)) return aliasMap.get(cleaned);
      for (const [alias, key] of aliasMap.entries()) {
        if (cleaned.includes(alias) || alias.includes(cleaned)) return key;
      }
      return null;
    };

    const chosenStoryLang = storyLangSelect ? storyLangSelect.value : "auto";
    const generated = [];
    let currentCastCount = 2;
    let globalDialogueSpeaker = 0;

    sceneBlocks.forEach((blk, bIdx) => {
      const fullText = `${blk.header}\n${blk.body}`;
      // Parse exact duration from header OR first line of body: "(0–15 SECONDS)" or "(10-15s)"
      const durMatch = fullText.slice(0, 140).match(/(\d+)\s*[–\-to]+\s*(\d+)\s*(?:seconds?|secs?|s\b)/i);
      const totalDur = durMatch ? Math.max(2, Number(durMatch[2]) - Number(durMatch[1])) : 6;

      const bg = detectBgFromText(fullText, globalBg);
      const hasBikes = globalHasBikes || /\b(bicycle|bicycles|cycling|cyclist|bike|pedal)\b/i.test(fullText);
      const isHighFive = /\bhigh[\s\-]?five\b/i.test(fullText);
      const isDrone = /\b(drone|aerial)\b/i.test(fullText);
      const isCloseUp = /\bclose[\s\-]?ups?\b/i.test(fullText);
      const isWide = /\bwide[\s\-]?angle\b/i.test(fullText);

      // Determine which characters appear in this scene
      let sceneCastList = null;
      if (hasExplicitCast) {
        const presentKeys = [];
        const lowerFull = fullText.toLowerCase();
        for (const [alias, key] of aliasMap.entries()) {
          const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          if (new RegExp(`\\b${escaped}\\b`, "i").test(lowerFull) && !presentKeys.includes(key)) {
            presentKeys.push(key);
          }
        }
        if (presentKeys.length > 0) {
          sceneCastList = presentKeys.map((k) => castMap.get(k)).filter(Boolean);
        } else {
          sceneCastList = masterCast.slice(0, Math.min(3, masterCast.length));
        }
      } else {
        if (/\b(all\s+four|four\s+(?:best\s+)?friends|two\s+more|other\s+two|arriving\s+friends)\b/i.test(fullText)) {
          currentCastCount = Math.min(4, masterCast.length);
        } else if (/\b(only\s+two|two\s+(?:best\s+)?friends)\b/i.test(fullText) && bIdx === 0) {
          currentCastCount = 2;
        }
      }

      let camera = bIdx % 2 === 0 ? "orbit-right" : "orbit-left";
      if (isDrone) camera = "high-angle";
      else if (isCloseUp) camera = "zoom-in";
      else if (isWide) camera = "zoom-out";
      else if (/\balongside\b/i.test(fullText)) camera = "pan-right";

      const anim = isHighFive ? "highfive" : hasBikes ? "cycle" : detectMoodAndAnim(fullText).animation;
      const expr = /\b(silly|jok|laugh|funny|giggle)\b/i.test(fullText) ? "excited" : /\b(cry|crying|sniff|scared|worried)\b/i.test(fullText) ? "sad" : "happy";

      // Extract quoted dialogues WITH their exact speaker (supports "Speaker:\n\"quote\"", "Speaker: \"quote\"", or inline quotes)
      const dialogueEntries = [];
      const bodyLines = blk.body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let pendingSpeaker = null;
      for (let li = 0; li < bodyLines.length; li++) {
        const ln = bodyLines[li];
        if (/^(?:CAMERA|DIALOGUE|SCENE)\s*:/i.test(ln)) { pendingSpeaker = null; continue; }
        // Case A: "Speaker:" alone on a line
        const soloSp = ln.match(/^([A-Za-z\u0C00-\u0C7F][A-Za-z\u0C00-\u0C7F\s]{1,26}):$/);
        if (soloSp) {
          pendingSpeaker = soloSp[1].trim();
          continue;
        }
        // Case B: "Speaker: \"quote\"" on one line
        const sameLineSp = ln.match(/^([A-Za-z\u0C00-\u0C7F][A-Za-z\u0C00-\u0C7F\s]{1,26}):\s*["“]([^"”]+)["”]/);
        if (sameLineSp) {
          dialogueEntries.push({ speakerName: sameLineSp[1].trim(), text: sameLineSp[2].trim() });
          pendingSpeaker = null;
          continue;
        }
        // Case C: Quotes on this line (uses pendingSpeaker if set)
        const qRe = /["“]([^"”]+)["”]/g;
        let qm;
        let foundQ = false;
        while ((qm = qRe.exec(ln)) !== null) {
          const q = qm[1].trim();
          if (q) {
            dialogueEntries.push({ speakerName: pendingSpeaker, text: q });
            foundQ = true;
          }
        }
        if (foundQ) pendingSpeaker = null;
      }

      const cleanHeaderTitle = blk.header.replace(/\([^)]*\)/g, "").trim();

      if (dialogueEntries.length > 0) {
        const sliceDur = Math.max(2.2, Number((totalDur / dialogueEntries.length).toFixed(1)));
        dialogueEntries.forEach((entry, qIdx) => {
          const chars = sceneCastList
            ? layoutSpecificCast(sceneCastList, { hasBikes, animation: "idle", expression: expr, sideView: hasBikes && !isHighFive })
            : layoutCast(currentCastCount, { hasBikes, animation: "idle", expression: expr, sideView: hasBikes && !isHighFive });

          let speaker = null;
          const spKey = resolveSpeakerKey(entry.speakerName);
          if (spKey) {
            const targetObj = castMap.get(spKey);
            if (targetObj) speaker = chars.find((c) => c.id === targetObj.id);
          }
          if (!speaker) {
            speaker = chars[(globalDialogueSpeaker++) % chars.length];
          }
          // Strictly follow each character's own action from the script (idle when listening, talk when speaking)
          chars.forEach((c) => {
            const isSp = speaker && c.id === speaker.id;
            c.animation = detectCharacterAnimFromScript(c.name, c.species, fullText, isSp, hasBikes, isHighFive);
          });
          const quoteText = entry.text;
          const hasTelugu = /[\u0C00-\u0C7F]/.test(quoteText);
          const isLastSlice = bIdx === sceneBlocks.length - 1 && qIdx === dialogueEntries.length - 1;
          generated.push({
            id: uid("sc"),
            title: bIdx === 0 && qIdx === 0 ? (extractedTitle || cleanHeaderTitle) : (qIdx === 0 ? cleanHeaderTitle : ""),
            background: bg,
            duration: sliceDur,
            transition: bIdx === 0 && qIdx === 0 ? "fade" : (qIdx === 0 ? "slide" : "cut"),
            camera,
            talkLang: chosenStoryLang === "auto" ? (hasTelugu ? "te-IN" : "en-US") : chosenStoryLang,
            speakerId: speaker ? speaker.id : "",
            dialogue: quoteText,
            bubbleStyle: "speech",
            caption: isLastSlice && finalScreenText ? finalScreenText : "",
            characters: chars,
            props: detectPropsFromText(fullText),
          });
        });
      } else {
        const chars = sceneCastList
          ? layoutSpecificCast(sceneCastList, { hasBikes, animation: "idle", expression: expr, sideView: hasBikes && !isHighFive })
          : layoutCast(currentCastCount, { hasBikes, animation: "idle", expression: expr, sideView: hasBikes && !isHighFive });
        chars.forEach((c) => {
          c.animation = detectCharacterAnimFromScript(c.name, c.species, fullText, false, hasBikes, isHighFive);
        });
        if (/\bsilly\b/i.test(fullText) && chars[0]) chars[0].expression = "wink";
        const isLastScene = bIdx === sceneBlocks.length - 1;
        generated.push({
          id: uid("sc"),
          title: bIdx === 0 ? (extractedTitle || cleanHeaderTitle) : (isLastScene && finalScreenText ? finalScreenText : ""),
          background: bg,
          duration: totalDur,
          transition: bIdx === 0 ? "fade" : "slide",
          camera,
          talkLang: chosenStoryLang === "auto" ? (project.talkLang || "en-US") : chosenStoryLang,
          speakerId: "",
          dialogue: "",
          bubbleStyle: "speech",
          caption: isLastScene && finalScreenText ? finalScreenText : "",
          characters: chars,
          props: detectPropsFromText(fullText),
        });
      }
    });

    return {
      title: extractedTitle,
      music: extractedMusic,
      scenes: generated,
    };
  }

  document.getElementById("btnGenerateScript").addEventListener("click", () => {
    const raw = (scriptInput.value || "").trim();
    if (!raw) return;

    // Try structured screenplay parser first (TITLE:, SCENE 1: ... (0-10 SECONDS), FINAL SCREEN TEXT:, etc.)
    const screenplay = parseScreenplayStory(raw);
    if (screenplay && screenplay.scenes.length) {
      if (screenplay.title) project.title = screenplay.title;
      if (screenplay.music) project.music = screenplay.music;
      if (storyLangSelect && storyLangSelect.value !== "auto") {
        project.talkLang = storyLangSelect.value;
      }
      project.scenes = screenplay.scenes;
      activeSceneIdx = 0;
      playTime = 0;
      selection = null;
      persist();
      syncUI();
      scriptModal.classList.remove("open");
      A.playSfx("ding");
      startPlayback();
      return;
    }

    const rawUnits = splitStoryIntoUnits(raw);

    // Derive story name for project.title (used as the downloaded video filename)
    const firstLines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const titlePrefixMatch = raw.match(/^(?:TITLE|STORY|NAME)\s*:\s*(.+)$/im);
    if (titlePrefixMatch && titlePrefixMatch[1].trim()) {
      project.title = titlePrefixMatch[1].trim().slice(0, 70);
    } else if (firstLines.length > 0) {
      const firstLine = firstLines[0].replace(/^\[[^\]]+\]\s*/, "").trim();
      if (firstLine && firstLine.length <= 60 && !firstLine.includes(":")) {
        project.title = firstLine;
      } else if (firstLine) {
        project.title = firstLine.split(/\s+/).slice(0, 5).join(" ").replace(/[.,!?;:]+$/, "");
      }
    }

    const bgTagMap = {
      park: "park", "పార్క్": "park",
      city: "city", "నగరం": "city",
      office: "office", "ఆఫీస్": "office",
      space: "space", "అంతరిక్షం": "space",
      beach: "beach", "బీచ్": "beach",
      classroom: "classroom", "తరగతి": "classroom",
      stage: "stage", "స్టేజ్": "stage",
      livingroom: "livingroom", "ఇల్లు": "livingroom",
    };

    const castMap = new Map();
    let currentBg = detectBgFromText(raw, "park");
    const generated = [];

    rawUnits.forEach((line) => {
      const sceneTag = line.match(/^\[(?:scene|దృశ్యం):\s*([^\]]+)\]$/i);
      if (sceneTag) {
        const key = sceneTag[1].toLowerCase().replace(/\s+/g, "");
        currentBg = bgTagMap[key] || detectBgFromText(sceneTag[1], currentBg);
        return;
      }

      currentBg = detectBgFromText(line, currentBg);
      const foundNames = extractCharacterNames(line, castMap);
      if (!foundNames.length && castMap.size === 0) {
        foundNames.push("Maya");
      }

      foundNames.forEach((name) => {
        const key = name.toLowerCase();
        if (!castMap.has(key)) {
          castMap.set(key, createAutoCharacter(name, castMap.size));
        }
      });

      // Only quoted dialogue or explicit "Name: dialogue" is spoken — never speak scene descriptions!
      const quoteMatch = line.match(/["“]([^"”]+)["”]/);
      const colonMatch = line.match(/^([A-Za-z\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0C00-\u0C7F]+)?)(?:\s*\(([^)]+)\))?:\s*(.+)$/);
      const dialogue = quoteMatch
        ? quoteMatch[1].trim()
        : colonMatch
        ? colonMatch[3].replace(/^["“]|["”]$/g, "").trim()
        : "";

      const moodHint = (colonMatch && colonMatch[2]) ? colonMatch[2].toLowerCase() : "";
      const detected = detectMoodAndAnim(line + " " + moodHint);
      const hasTelugu = /[\u0C00-\u0C7F]/.test(dialogue);
      const chosenStoryLang = storyLangSelect ? storyLangSelect.value : "auto";
      const sceneTalkLang = chosenStoryLang === "auto" ? (hasTelugu ? "te-IN" : "en-US") : chosenStoryLang;

      // Build scene cast (show characters mentioned in this line, or up to 4 active cast members)
      const sceneChars = Array.from(castMap.values()).slice(0, 4).map((c) => ({ ...c, animation: "idle" }));
      const speakerName = foundNames[0] || (sceneChars[0] && sceneChars[0].name);
      const speaker = sceneChars.find((c) => c.name.toLowerCase() === (speakerName || "").toLowerCase()) || sceneChars[0];

      if (speaker) {
        speaker.expression = R.EXPRESSIONS.includes(moodHint) ? moodHint : detected.expression;
        speaker.animation = R.ANIMATIONS.includes(moodHint) ? moodHint : detected.animation;
        if (speaker.animation === "walk") {
          speaker.walkToX = speaker.x < 640 ? Math.min(920, speaker.x + 220) : Math.max(320, speaker.x - 220);
        }
      }

      generated.push({
        id: uid("sc"),
        title: generated.length === 0 ? (project.title || "My Story") : "",
        background: currentBg,
        duration: Math.max(3.5, Math.min(8, Math.ceil(dialogue.length / 14))),
        transition: generated.length === 0 ? "fade" : "slide",
        camera: generated.length % 2 === 0 ? "orbit-right" : "orbit-left",
        talkLang: sceneTalkLang,
        speakerId: speaker ? speaker.id : "",
        dialogue,
        bubbleStyle: detected.bubbleStyle,
        caption: quoteMatch ? line.replace(/["“][^"”]*["”]/g, "").replace(/[:\s]+$/, "").trim() : "",
        characters: sceneChars,
        props: detectPropsFromText(line),
      });
    });

    if (generated.length) {
      project.scenes = generated;
      if (storyLangSelect && storyLangSelect.value !== "auto") {
        project.talkLang = storyLangSelect.value;
      }
      activeSceneIdx = 0;
      playTime = 0;
      selection = null;
      persist();
      syncUI();
      scriptModal.classList.remove("open");
      A.playSfx("ding");
      // Immediately start playing so the user sees their story animate & talk right away
      startPlayback();
    }
  });

  // ===================== TEMPLATES MODAL =====================
  const templatesModal = document.getElementById("templatesModal");
  const templateGrid = document.getElementById("templateGrid");
  document.getElementById("btnTemplates").addEventListener("click", () => {
    templateGrid.innerHTML = "";
    buildTemplates().forEach((tpl) => {
      const card = document.createElement("button");
      card.className = "template-card";
      card.innerHTML = `<h3>${escapeHtml(tpl.name)}</h3><span>${escapeHtml(tpl.desc)}</span>`;
      card.addEventListener("click", () => {
        stopPlayback();
        project = tpl.project;
        activeSceneIdx = 0;
        playTime = 0;
        selection = null;
        persist();
        syncUI();
        templatesModal.classList.remove("open");
      });
      templateGrid.appendChild(card);
    });
    templatesModal.classList.add("open");
  });
  document.getElementById("btnCloseTemplates").addEventListener("click", () => templatesModal.classList.remove("open"));

  // ===================== SAVE / LOAD JSON =====================
  document.getElementById("btnSaveJson").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cartoon-3d-project.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  const jsonFileInput = document.getElementById("jsonFileInput");
  document.getElementById("btnLoadJson").addEventListener("click", () => jsonFileInput.click());
  jsonFileInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length) {
        stopPlayback();
        project = parsed;
        activeSceneIdx = 0;
        playTime = 0;
        selection = null;
        persist();
        syncUI();
      }
    } catch (_) {
      alert("Invalid cartoon project JSON file.");
    }
    jsonFileInput.value = "";
  });

  // ===================== VIDEO EXPORT (WebM + MP4 via FFmpeg) =====================
  const exportModal = document.getElementById("exportModal");
  const exportTitle = document.getElementById("exportTitle");
  const exportStatus = document.getElementById("exportStatus");
  const exportProgressFill = document.getElementById("exportProgressFill");
  const exportDownloadLink = document.getElementById("exportDownloadLink");
  let lastExportUrl = null;
  document.getElementById("btnCancelExport").addEventListener("click", () => exportModal.classList.remove("open"));

  async function exportVideo(format) {
    if (isPlaying) pausePlayback();
    selection = null;
    if (exportDownloadLink) exportDownloadLink.style.display = "none";
    exportModal.classList.add("open");
    const modeLabel = (project.renderMode || "3d").toUpperCase();
    exportTitle.textContent = format === "mp4" ? `Creating ${modeLabel} MP4 Video...` : `Creating ${modeLabel} WebM Video...`;
    exportProgressFill.style.width = "2%";

    const hasDialogue = project.scenes.some((s) => s.dialogue && s.dialogue.trim());
    let tabAudioStream = null;
    let capturingVoices = false;
    let hasServerTTS = false;

    A.unlockAudio();
    if (voiceoverToggle.checked && hasDialogue && typeof A.preloadExportTTS === "function") {
      exportStatus.textContent = "Generating distinct character voices for video export...";
      hasServerTTS = await A.preloadExportTTS(project.scenes, project.voiceLang || "en-US");
    }

    if (!hasServerTTS && voiceoverToggle.checked && hasDialogue && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      exportStatus.textContent = "To include character voices in the video: choose 'This Tab' and enable 'Also share tab audio' in the browser prompt (or Cancel for music only).";
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
          preferCurrentTab: true,
          selfBrowserSurface: "include",
        });
        if (displayStream.getAudioTracks().length > 0) {
          tabAudioStream = displayStream;
          capturingVoices = true;
        } else {
          displayStream.getTracks().forEach((t) => t.stop());
        }
      } catch (_) {
        // User skipped/cancelled tab audio share — fall back to music-only export
      }
    }

    exportStatus.textContent = (hasServerTTS || capturingVoices)
      ? `Recording 1280x720 ${modeLabel} HD video with character voices & music...`
      : `Recording 1280x720 ${modeLabel} animation frames and soundtrack...`;

    const totalDur = getTotalDuration();
    const speed = Number(project.speed) || 1;
    const isVertical = project.aspectRatio === "9:16";
    let recordCanvas = canvas;
    let outCtx = null;
    if (isVertical) {
      recordCanvas = document.createElement("canvas");
      recordCanvas.width = 720;
      recordCanvas.height = 1280;
      outCtx = recordCanvas.getContext("2d");
    }
    A.unlockAudio();
    const audioStream = await A.prepareExportAudio();
    const videoStream = recordCanvas.captureStream(30);
    A.startMusic(project.music || "upbeat");
    const tracks = [...videoStream.getVideoTracks()];
    if (capturingVoices && tabAudioStream && tabAudioStream.getAudioTracks().length) {
      tracks.push(...tabAudioStream.getAudioTracks());
    } else if (audioStream && audioStream.getAudioTracks().length && (hasServerTTS || (project.music || "upbeat") !== "none" || project.scenes.some((s) => s.voiceClip))) {
      tracks.push(...audioStream.getAudioTracks());
    }
    const combined = new MediaStream(tracks);

    const hasAudioTrack = tracks.length > 1;
    // Only use native MP4 if the browser truly supports H.264 (avc1) — never bare "video/mp4" (Chrome puts unplayable VP9 inside it!)
    const h264Mp4Candidates = hasAudioTrack
      ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a"]
      : ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1"];
    const webmCandidates = hasAudioTrack
      ? ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"]
      : ["video/webm;codecs=vp8", "video/webm;codecs=vp9", "video/webm"];
    const nativeH264Mime = h264Mp4Candidates.find((m) => MediaRecorder.isTypeSupported(m));
    const isNativeMp4 = Boolean(nativeH264Mime);
    const mimeType = nativeH264Mime || webmCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
    const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 6_000_000 });
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: isNativeMp4 ? "video/mp4" : "video/webm" }));
    });

    recorder.start(200);

    const startWall = performance.now();
    let lastScene = -1;
    const voiceCues = [];
    await new Promise((resolve) => {
      function step(ts) {
        const elapsed = ((ts - startWall) / 1000) * speed;
        const clamped = Math.min(elapsed, totalDur);
        const info = R.renderProjectFrame(ctx, project, clamped, null);
        applyProjectPostFX(ctx, clamped, totalDur, true);
        if (isVertical && outCtx) {
          // Blurred full-bleed background + crisp center vertical crop for 9:16 Shorts/Reels
          outCtx.fillStyle = "#020617";
          outCtx.fillRect(0, 0, 720, 1280);
          outCtx.save();
          outCtx.filter = "blur(18px) brightness(0.55)";
          outCtx.drawImage(canvas, 0, 0, R.STAGE_W, R.STAGE_H, -460, 0, 1640, 1280);
          outCtx.restore();
          const drawH = 720;
          const drawW = 1280 * (720 / 720);
          outCtx.drawImage(canvas, (R.STAGE_W - 720) / 2, 0, 720, 720, 0, 280, 720, 720);
        }
        if (info.sceneIndex !== lastScene) {
          lastScene = info.sceneIndex;
          A.playSfx("pop");
          const sc = project.scenes[info.sceneIndex];
          if (sc && sc.voiceClip && voiceoverToggle.checked) {
            A.playVoiceClip(sc.voiceClip);
          } else if (hasServerTTS && voiceoverToggle.checked && sc && sc.dialogue && sc.dialogue.trim()) {
            const speakerIdx = sc.characters.findIndex((c) => c.id === sc.speakerId);
            const speaker = speakerIdx >= 0 ? sc.characters[speakerIdx] : sc.characters[0];
            const vIdx = (speaker && typeof speaker.voiceIndex === "number") ? speaker.voiceIndex : (speakerIdx >= 0 ? speakerIdx : 0);
            const charPitch = (speaker && typeof speaker.voicePitch === "number")
              ? speaker.voicePitch
              : [1.26, 0.88, 1.38, 0.78][vIdx % 4];
            voiceCues.push({
              start: Math.max(0, Number(((ts - startWall) / 1000).toFixed(2))),
              text: sc.dialogue.trim(),
              voiceIndex: vIdx,
              pitch: charPitch,
            });
          } else if (capturingVoices) {
            if (sc && sc.dialogue && sc.dialogue.trim()) {
              const speakerIdx = sc.characters.findIndex((c) => c.id === sc.speakerId);
              const speaker = speakerIdx >= 0 ? sc.characters[speakerIdx] : sc.characters[0];
              const charPitch = (speaker && typeof speaker.voicePitch === "number")
                ? speaker.voicePitch
                : (speakerIdx >= 0 ? [1.26, 0.82, 1.38, 0.72][speakerIdx % 4] : 1.0);
              const charRate = (speaker && typeof speaker.voiceRate === "number")
                ? speaker.voiceRate
                : (speakerIdx >= 0 ? [1.06, 0.96, 1.12, 0.92][speakerIdx % 4] : 1.0);
              const charVoiceURI = (speaker && speaker.voiceURI) ? speaker.voiceURI : "";
              const effectiveLang = (sc.talkLang && sc.talkLang !== "inherit")
                ? sc.talkLang
                : (project.talkLang || "te-IN");
              A.speakDialogue(sc.dialogue, true, charPitch, effectiveLang, charVoiceURI, speakerIdx, charRate);
            }
          }
        }
        const pct = Math.min(format === "mp4" ? 75 : 98, (clamped / totalDur) * (format === "mp4" ? 75 : 98));
        exportProgressFill.style.width = `${pct.toFixed(1)}%`;
        exportStatus.textContent = capturingVoices
          ? `Recording with voices ${clamped.toFixed(1)}s / ${totalDur.toFixed(1)}s...`
          : `Recording ${clamped.toFixed(1)}s / ${totalDur.toFixed(1)}s...`;

        if (elapsed < totalDur) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(step);
    });

    A.stopMusic();
    A.stopSpeech();
    if (tabAudioStream) {
      tabAudioStream.getTracks().forEach((t) => t.stop());
    }
    try { recorder.requestData(); } catch (_) {}
    recorder.stop();
    const webmBlob = await donePromise;

    const storyFileBase = (project.title || "Cartoon Story")
      .replace(/[\\/:*?"<>|]+/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80) || "Cartoon Story";

    // Always try FFmpeg /api/convert-mp4 FIRST (even if browser recorded native MP4),
    // because Chrome's MediaRecorder MP4 uses fragmented iso6 + yuvj420p + audio-first which fails in Windows/Android players!
    exportStatus.textContent = "Mixing character voices & finalizing universal H.264 MP4 video...";
    exportProgressFill.style.width = "85%";
    try {
      const reqHeaders = { "Content-Type": isNativeMp4 ? "video/mp4" : "video/webm" };
      if (voiceCues.length) {
        try {
          const jsonStr = JSON.stringify(voiceCues);
          const bytes = new TextEncoder().encode(jsonStr);
          let bin = "";
          bytes.forEach((b) => { bin += String.fromCharCode(b); });
          reqHeaders["X-Scene-Audio"] = btoa(bin);
        } catch (_) {}
      }
      const resp = await fetch("/api/convert-mp4", {
        method: "POST",
        headers: reqHeaders,
        body: webmBlob,
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${resp.status}`);
      }
      const mp4Blob = await resp.blob();
      exportProgressFill.style.width = "100%";
      exportStatus.textContent = "Video ready! Download started automatically — or click 'Save' below.";
      triggerDownload(mp4Blob, `${storyFileBase}.mp4`);
    } catch (err) {
      exportProgressFill.style.width = "100%";
      const ext = isNativeMp4 ? "mp4" : "webm";
      exportStatus.textContent = `Video ready! Click 'Save' below if download didn't start automatically.`;
      triggerDownload(webmBlob, `${storyFileBase}.${ext}`);
    }
  }

  function triggerDownload(blob, filename) {
    if (lastExportUrl) URL.revokeObjectURL(lastExportUrl);
    const url = URL.createObjectURL(blob);
    lastExportUrl = url;
    if (exportDownloadLink) {
      exportDownloadLink.href = url;
      exportDownloadLink.download = filename;
      exportDownloadLink.textContent = `Save ${filename}`;
      exportDownloadLink.style.display = "inline-flex";
    }
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // Wire new Video Features (9:16 Shorts, Speed, Filters, Weather, Title Cards, Custom BG & MP3 Upload)
  const btnAspect169 = document.getElementById("btnAspect169");
  const btnAspect916 = document.getElementById("btnAspect916");
  if (btnAspect169) btnAspect169.addEventListener("click", () => { project.aspectRatio = "16:9"; persist(); syncUI(); });
  if (btnAspect916) btnAspect916.addEventListener("click", () => { project.aspectRatio = "9:16"; persist(); syncUI(); });

  const btnUploadBg = document.getElementById("btnUploadBg");
  const btnClearBg = document.getElementById("btnClearBg");
  const bgFileInput = document.getElementById("bgFileInput");
  if (btnUploadBg && bgFileInput) {
    btnUploadBg.addEventListener("click", () => bgFileInput.click());
    bgFileInput.addEventListener("change", () => {
      const file = bgFileInput.files && bgFileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const sc = activeScene();
        if (sc) { sc.customBg = reader.result; persist(); syncUI(); }
      };
      reader.readAsDataURL(file);
      bgFileInput.value = "";
    });
  }
  if (btnClearBg) {
    btnClearBg.addEventListener("click", () => {
      const sc = activeScene();
      if (sc) { delete sc.customBg; persist(); syncUI(); }
    });
  }

  const btnUploadMusic = document.getElementById("btnUploadMusic");
  const musicFileInput = document.getElementById("musicFileInput");
  if (btnUploadMusic && musicFileInput) {
    btnUploadMusic.addEventListener("click", () => musicFileInput.click());
    musicFileInput.addEventListener("change", () => {
      const file = musicFileInput.files && musicFileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        await A.setCustomMusic(reader.result);
        project.music = "custom";
        musicSelect.value = "custom";
        btnUploadMusic.textContent = `Audio: ${file.name.slice(0, 18)}`;
        persist();
        if (isPlaying) A.startMusic("custom");
      };
      reader.readAsDataURL(file);
      musicFileInput.value = "";
    });
  }

  const videoSpeedSelect = document.getElementById("videoSpeedSelect");
  const videoFilterSelect = document.getElementById("videoFilterSelect");
  const videoWeatherSelect = document.getElementById("videoWeatherSelect");
  const introTitleInput = document.getElementById("introTitleInput");
  const outroTitleInput = document.getElementById("outroTitleInput");
  if (videoSpeedSelect) videoSpeedSelect.addEventListener("change", () => { project.speed = parseFloat(videoSpeedSelect.value) || 1; persist(); });
  if (videoFilterSelect) videoFilterSelect.addEventListener("change", () => { project.filter = videoFilterSelect.value; persist(); });
  if (videoWeatherSelect) videoWeatherSelect.addEventListener("change", () => { project.weather = videoWeatherSelect.value; persist(); });
  if (introTitleInput) introTitleInput.addEventListener("input", () => { project.introTitle = introTitleInput.value; persist(); });
  if (outroTitleInput) outroTitleInput.addEventListener("input", () => { project.outroTitle = outroTitleInput.value; persist(); });

  const btnClearAll = document.getElementById("btnClearAll");
  if (btnClearAll) {
    btnClearAll.addEventListener("click", () => {
      if (!confirm("Clear all scenes, characters, and story text to start blank?")) return;
      stopPlayback();
      const keepMode = project.renderMode || "3d";
      const keepLang = project.talkLang || "te-IN";
      const keepMusicVol = typeof project.musicVolume === "number" ? project.musicVolume : 0.5;
      const keepVoiceVol = typeof project.voiceVolume === "number" ? project.voiceVolume : 1.0;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      project = {
        title: "",
        renderMode: keepMode,
        aspectRatio: "16:9",
        speed: 1,
        filter: "none",
        weather: "none",
        introTitle: "",
        outroTitle: "",
        talkLang: keepLang,
        voiceURI: "",
        music: "upbeat",
        musicVolume: keepMusicVol,
        voiceVolume: keepVoiceVol,
        scenes: [],
      };
      activeSceneIdx = 0;
      playTime = 0;
      selection = null;
      if (scriptInput) scriptInput.value = "";
      persist();
      syncUI();
    });
  }

  const btnExportWebm = document.getElementById("btnExportWebm");
  if (btnExportWebm) btnExportWebm.addEventListener("click", () => exportVideo("mp4"));
  document.getElementById("btnExportMp4").addEventListener("click", () => exportVideo("mp4"));
  const btnQuickDownload = document.getElementById("btnQuickDownload");
  if (btnQuickDownload) btnQuickDownload.addEventListener("click", () => exportVideo("mp4"));

  // ===================== BOOT =====================
  project = loadInitialProject();
  initStaticMenus();
  setRenderMode(project.renderMode || "3d");
  syncUI();
  requestAnimationFrame(animationLoop);
})();
