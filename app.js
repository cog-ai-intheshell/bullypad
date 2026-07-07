const AUDIO_FOLDERS = ["sound", "sounds"];
const AUDIO_EXTENSIONS = ["mp3", "MP3", "mp"];
const RELEASE_FADE_MS = 360;

const keyboardLayout = [
  [
    { code: "Escape", label: "Esc", sound: "escape", width: 1.1 },
    { code: "Digit1", label: "&", shift: "1", sound: "&" },
    { code: "Digit2", label: "é", shift: "2", sound: "é", aliases: ["e"] },
    { code: "Digit3", label: '"', shift: "3", sound: "quote" },
    { code: "Digit4", label: "'", shift: "4", sound: "apostrophe" },
    { code: "Digit5", label: "(", shift: "5", sound: "parenthese-ouvrante" },
    { code: "Digit6", label: "-", shift: "6", sound: "-" },
    { code: "Digit7", label: "è", shift: "7", sound: "è", aliases: ["e-grave"] },
    { code: "Digit8", label: "_", shift: "8", sound: "_" },
    { code: "Digit9", label: "ç", shift: "9", sound: "ç", aliases: ["c-cedille"] },
    { code: "Digit0", label: "à", shift: "0", sound: "à", aliases: ["a-grave"] },
    { code: "Minus", label: ")", sound: "parenthese-fermante" },
    { code: "Equal", label: "=", shift: "+", sound: "=" },
    { code: "Backspace", label: "Retour", sound: "backspace", width: 2.9 },
  ],
  [
    { code: "Tab", label: "Tab", sound: "tab", width: 1.55 },
    { code: "KeyQ", label: "A", sound: "a" },
    { code: "KeyW", label: "Z", sound: "z" },
    { code: "KeyE", label: "E", sound: "e" },
    { code: "KeyR", label: "R", sound: "r" },
    { code: "KeyT", label: "T", sound: "t" },
    { code: "KeyY", label: "Y", sound: "y" },
    { code: "KeyU", label: "U", sound: "u" },
    { code: "KeyI", label: "I", sound: "i" },
    { code: "KeyO", label: "O", sound: "o" },
    { code: "KeyP", label: "P", sound: "p" },
    { code: "BracketLeft", label: "^", sound: "circonflexe" },
    { code: "BracketRight", label: "$", sound: "$" },
    { code: "Enter", label: "Entrée", sound: "enter", width: 2.45 },
  ],
  [
    { code: "CapsLock", label: "Verr. Maj", sound: "capslock", width: 1.9 },
    { code: "KeyA", label: "Q", sound: "q" },
    { code: "KeyS", label: "S", sound: "s" },
    { code: "KeyD", label: "D", sound: "d" },
    { code: "KeyF", label: "F", sound: "f" },
    { code: "KeyG", label: "G", sound: "g" },
    { code: "KeyH", label: "H", sound: "h" },
    { code: "KeyJ", label: "J", sound: "j" },
    { code: "KeyK", label: "K", sound: "k" },
    { code: "KeyL", label: "L", sound: "l" },
    { code: "Semicolon", label: "M", sound: "m" },
    { code: "Quote", label: "ù", sound: "ù", aliases: ["u-grave"] },
    { code: "Backslash", label: "*", sound: "asterisque" },
    { code: "EnterRight", label: "Entrée", sound: "enter", width: 2.1, proxy: "Enter" },
  ],
  [
    { code: "ShiftLeft", label: "Maj", sound: "shift", width: 1.45 },
    { code: "IntlBackslash", label: "<", shift: ">", sound: "inferieur" },
    { code: "KeyZ", label: "W", sound: "w" },
    { code: "KeyX", label: "X", sound: "x" },
    { code: "KeyC", label: "C", sound: "c" },
    { code: "KeyV", label: "V", sound: "v" },
    { code: "KeyB", label: "B", sound: "b" },
    { code: "KeyN", label: "N", sound: "n" },
    { code: "KeyM", label: ",", shift: "?", sound: "virgule", aliases: [","] },
    { code: "Comma", label: ";", shift: ".", sound: "point-virgule", aliases: [";"] },
    { code: "Period", label: ":", shift: "/", sound: "deux-points", aliases: [":"] },
    { code: "Slash", label: "!", shift: "§", sound: "point-exclamation", aliases: ["!"] },
    { code: "ShiftRight", label: "Maj", sound: "shift", width: 3.55 },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", sound: "ctrl", width: 1.35 },
    { code: "MetaLeft", label: "Cmd", sound: "meta", width: 1.25 },
    { code: "AltLeft", label: "Alt", sound: "alt", width: 1.25 },
    { code: "Space", label: "Espace", sound: "space", width: 7.35 },
    { code: "AltRight", label: "Alt Gr", sound: "altgr", width: 1.35 },
    { code: "MetaRight", label: "Cmd", sound: "meta", width: 1.25 },
    { code: "ContextMenu", label: "Menu", sound: "menu", width: 1.25 },
    { code: "ControlRight", label: "Ctrl", sound: "ctrl", width: 1.35 },
  ],
];

const definitions = new Map();
const elements = new Map();
const activeEntries = new Map();
const pointerSources = new Map();

const keyboard = document.querySelector("#keyboard");
const activeKeys = document.querySelector("#active-keys");
const tracks = document.querySelector("#tracks");
const trackCount = document.querySelector("#track-count");
const audioStatus = document.querySelector("#audio-status");

let animationId = null;

function buildKeyboard() {
  keyboardLayout.forEach((row) => {
    const rowElement = document.createElement("div");
    rowElement.className = "key-row";

    row.forEach((definition) => {
      const canonicalCode = definition.proxy || definition.code;
      const storedDefinition = { ...definition, code: canonicalCode };
      definitions.set(definition.code, storedDefinition);
      definitions.set(canonicalCode, storedDefinition);

      const key = document.createElement("button");
      key.className = "key";
      key.type = "button";
      key.dataset.code = canonicalCode;
      key.style.gridColumn = `span ${Math.max(1, Math.round((definition.width || 1) * 2))}`;

      if ((definition.width || 1) > 1.2) {
        key.classList.add("is-wide");
      }

      const label = document.createElement("span");
      label.className = "key-label";
      label.textContent = definition.label;
      key.append(label);

      if (definition.shift) {
        const sub = document.createElement("span");
        sub.className = "key-sub";
        sub.textContent = definition.shift;
        key.append(sub);
      }

      key.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        key.setPointerCapture(event.pointerId);
        pointerSources.set(event.pointerId, canonicalCode);
        startKey(canonicalCode, `pointer:${event.pointerId}`);
      });

      key.addEventListener("pointerup", (event) => stopPointer(event.pointerId));
      key.addEventListener("pointercancel", (event) => stopPointer(event.pointerId));
      key.addEventListener("lostpointercapture", (event) => stopPointer(event.pointerId));

      rowElement.append(key);

      if (!elements.has(canonicalCode)) {
        elements.set(canonicalCode, []);
      }
      elements.get(canonicalCode).push(key);
    });

    keyboard.append(rowElement);
  });
}

function stopPointer(pointerId) {
  const code = pointerSources.get(pointerId);
  if (!code) return;
  pointerSources.delete(pointerId);
  stopKey(code, `pointer:${pointerId}`);
}

function startKey(code, source) {
  const definition = definitions.get(code);
  if (!definition) return;

  let entry = activeEntries.get(definition.code);
  if (entry?.isReleasing) {
    finalizeEntry(entry);
    entry = null;
  }

  if (entry?.sources.has(source)) return;

  if (!entry) {
    entry = createEntry(definition);
    activeEntries.set(definition.code, entry);
    tryPlay(entry);
  }

  entry.sources.add(source);
  updateStaticUi();
  ensureAnimationLoop();
}

function stopKey(code, source) {
  const definition = definitions.get(code);
  if (!definition) return;

  const entry = activeEntries.get(definition.code);
  if (!entry) return;

  entry.sources.delete(source);
  if (entry.sources.size > 0) return;

  releaseAudio(entry);
  updateStaticUi();
  ensureAnimationLoop();
}

function createEntry(definition) {
  const audio = new Audio();
  audio.preload = "auto";

  const entry = {
    audio,
    candidateIndex: 0,
    candidates: buildCandidates(definition),
    definition,
    file: "",
    isReleasing: false,
    progress: 0,
    releaseStartedAt: 0,
    releaseStartVolume: 1,
    sources: new Set(),
    state: "Chargement",
  };

  audio.addEventListener("loadedmetadata", () => {
    if (entry.isReleasing) return;
    entry.state = "Lecture";
    updateStaticUi();
  });

  audio.addEventListener("play", () => {
    if (entry.isReleasing) return;
    entry.state = "Lecture";
    updateStaticUi();
  });

  audio.addEventListener("ended", () => {
    if (entry.isReleasing) return;
    entry.progress = 1;
    entry.state = "Terminé";
    updateStaticUi();
  });

  audio.addEventListener("error", () => {
    playNextCandidate(entry);
  });

  return entry;
}

function buildCandidates(definition) {
  const names = [definition.sound, ...(definition.aliases || [])]
    .filter(Boolean)
    .flatMap((name) => [String(name), sanitizeName(name)])
    .filter((name, index, all) => name && all.indexOf(name) === index);

  const candidates = [];
  AUDIO_FOLDERS.forEach((folder) => {
    names.forEach((name) => {
      AUDIO_EXTENSIONS.forEach((extension) => {
        candidates.push(`${folder}/${encodeURIComponent(name)}.${extension}`);
      });
    });
  });

  return candidates;
}

function sanitizeName(name) {
  return String(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_$&=,;:!+().-]/g, "");
}

function tryPlay(entry) {
  entry.candidateIndex = 0;
  playCandidate(entry);
}

function playCandidate(entry) {
  const candidate = entry.candidates[entry.candidateIndex];
  if (!candidate) {
    entry.state = "Fichier manquant";
    entry.file = `${entry.definition.sound}.mp3`;
    entry.progress = 0;
    updateStaticUi();
    return;
  }

  entry.file = decodeURIComponent(candidate.split("/").pop());
  entry.audio.volume = 1;
  entry.audio.src = candidate;
  entry.audio.currentTime = 0;

  const playPromise = entry.audio.play();
  if (playPromise) {
    playPromise.catch(() => {
      entry.state = "Bloqué";
      updateStaticUi();
    });
  }
}

function playNextCandidate(entry) {
  entry.candidateIndex += 1;
  if (activeEntries.get(entry.definition.code) !== entry) return;
  if (entry.isReleasing) {
    finalizeEntry(entry);
    return;
  }
  playCandidate(entry);
}

function releaseAudio(entry) {
  if (entry.isReleasing) return;

  entry.isReleasing = true;
  entry.releaseStartedAt = performance.now();
  entry.releaseStartVolume = entry.audio.volume || 1;
  entry.state = "Relâchement";
}

function stopAudio(entry) {
  entry.audio.pause();
  entry.audio.removeAttribute("src");
  entry.audio.load();
  entry.audio.volume = 1;
}

function finalizeEntry(entry) {
  stopAudio(entry);

  if (activeEntries.get(entry.definition.code) === entry) {
    activeEntries.delete(entry.definition.code);
  }

  updateStaticUi();
}

function updateStaticUi() {
  const entries = [...activeEntries.values()];
  const heldEntries = entries.filter((entry) => entry.sources.size > 0);
  const activeCodes = new Set(heldEntries.map((entry) => entry.definition.code));
  const releasingCodes = new Set(
    entries.filter((entry) => entry.isReleasing).map((entry) => entry.definition.code),
  );

  elements.forEach((keyElements, code) => {
    keyElements.forEach((element) => {
      element.classList.toggle("is-active", activeCodes.has(code));
      element.classList.toggle("is-releasing", releasingCodes.has(code));

      const entry = activeEntries.get(code);
      const isMissing = entry?.state === "Fichier manquant";
      element.classList.toggle("is-missing", Boolean(isMissing));
    });
  });

  renderActiveKeys(heldEntries);
  renderTracks(entries);
  updateStatus(heldEntries);

  if (entries.length === 0 && animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

function renderActiveKeys(entries) {
  activeKeys.replaceChildren();

  if (entries.length === 0) {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = "Aucune";
    activeKeys.append(empty);
    return;
  }

  entries.forEach((entry) => {
    const chip = document.createElement("span");
    chip.className = "active-chip";
    chip.textContent = entry.definition.label;
    activeKeys.append(chip);
  });
}

function renderTracks(entries) {
  tracks.replaceChildren();
  trackCount.textContent = String(entries.length);

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-track";
    empty.textContent = "Aucune piste en cours";
    tracks.append(empty);
    return;
  }

  entries.forEach((entry) => {
    const track = document.createElement("article");
    track.className = "track";
    track.dataset.code = entry.definition.code;
    track.classList.toggle("is-releasing", entry.isReleasing);
    track.classList.toggle("is-missing", entry.state === "Fichier manquant");
    track.classList.toggle("is-error", entry.state === "Bloqué");

    const key = document.createElement("span");
    key.className = "track-key";
    key.textContent = entry.definition.label;

    const main = document.createElement("div");
    main.className = "track-main";

    const titleRow = document.createElement("div");
    titleRow.className = "track-title-row";

    const file = document.createElement("span");
    file.className = "track-file";
    file.textContent = entry.file || `${entry.definition.sound}.mp3`;

    const time = document.createElement("span");
    time.className = "track-time";
    time.dataset.timeFor = entry.definition.code;
    time.textContent = getRemainingTime(entry);

    titleRow.append(file, time);

    const progress = document.createElement("div");
    progress.className = "progress";

    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.setProperty("--progress", String(entry.progress));

    progress.append(fill);
    main.append(titleRow, progress);

    const state = document.createElement("span");
    state.className = "track-state";
    state.textContent = entry.state;

    track.append(key, main, state);
    tracks.append(track);
  });
}

function updateStatus(entries) {
  if (entries.length === 0) {
    audioStatus.textContent = "Prêt";
    audioStatus.classList.remove("is-live");
    return;
  }

  audioStatus.textContent = `${entries.length} actif${entries.length > 1 ? "s" : ""}`;
  audioStatus.classList.add("is-live");
}

function ensureAnimationLoop() {
  if (animationId) return;

  const tick = () => {
    updateProgress();
    if (activeEntries.size > 0) {
      animationId = requestAnimationFrame(tick);
    } else {
      animationId = null;
    }
  };

  animationId = requestAnimationFrame(tick);
}

function updateProgress() {
  const now = performance.now();

  activeEntries.forEach((entry) => {
    if (entry.isReleasing) {
      updateReleaseFade(entry, now);
    }

    const duration = entry.audio.duration;
    const currentTime = entry.audio.currentTime;

    if (Number.isFinite(duration) && duration > 0) {
      entry.progress = Math.min(1, currentTime / duration);
    }

    elements.get(entry.definition.code)?.forEach((element) => {
      element.style.setProperty("--progress", String(entry.progress || 0));
    });

    const track = tracks.querySelector(`[data-code="${entry.definition.code}"]`);
    track
      ?.querySelector(".progress-fill")
      ?.style.setProperty("--progress", String(entry.progress || 0));

    const time = tracks.querySelector(`[data-time-for="${entry.definition.code}"]`);
    if (time) {
      time.textContent = getRemainingTime(entry);
    }
  });
}

function updateReleaseFade(entry, now) {
  const elapsed = now - entry.releaseStartedAt;
  const amount = Math.min(1, elapsed / RELEASE_FADE_MS);
  const smoothVolume = 0.5 + 0.5 * Math.cos(amount * Math.PI);
  entry.audio.volume = Math.max(0, entry.releaseStartVolume * smoothVolume);

  if (amount >= 1) {
    finalizeEntry(entry);
  }
}

function getRemainingTime(entry) {
  if (entry.state === "Fichier manquant") return "--:--";
  if (entry.state === "Bloqué") return "bloqué";

  const duration = entry.audio.duration;
  if (!Number.isFinite(duration) || duration <= 0) return "--:--";

  const remaining = Math.max(0, duration - entry.audio.currentTime);
  return formatTime(remaining);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.ceil(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (!definitions.has(event.code)) return;
  if (!event.ctrlKey && !event.metaKey) {
    event.preventDefault();
  }
  startKey(event.code, "keyboard");
});

window.addEventListener("keyup", (event) => {
  if (!definitions.has(event.code)) return;
  stopKey(event.code, "keyboard");
});

window.addEventListener("blur", () => {
  [...activeEntries.keys()].forEach((code) => {
    const entry = activeEntries.get(code);
    [...(entry?.sources || [])].forEach((source) => stopKey(code, source));
  });
});

buildKeyboard();
updateStaticUi();
