import { DoorCollection, textureBase, groupSounds, boundResize, automaticDamage, brokenArtwork, needsTwoRemnants, breakMaterial, frameArtwork } from "./collection.js";

const MODULE_ID = "universal-animated-doors";
const LEGACY_MODULE_IDS = Object.freeze(["v11-animated-doors"]);
const PACKAGE_IDS = Object.freeze([MODULE_ID, ...LEGACY_MODULE_IDS]);
const CLOSING_LIGHT_RESTORE_FLAG = "closingLightRestore";
const DOOR_PRIMARY_SORT = -1;
const DOOR_ELEVATION_OFFSET = 0.01;
const CLOSING_DURATION_MS = 400;
// UI-only value: v11 stores windows as regular doors with a module flag.
const WINDOW_FORM_VALUE = 3;
const WINDOW_SOUND = "uadWindowWood";

const DEFAULTS = Object.freeze({
  enabled: true,
  texture: "",
  frame: "",
  frameWidth: 100,
  frameHeight: 100,
  frameShift: 0,
  brokenTexture: "",
  breakSound: "auto",
  breakFile: "",
  breakVolume: 75,
  animation: "swing",
  direction: "default",
  double: false,
  flip: false,
  hinge: "auto",
  duration: 500,
  strength: 1.2,
  refractLight: true,
  offsetX: 0,
  offsetY: 0,
  scaleX: 100,
  scaleY: 100
});

const DOOR_ANIMATIONS = ["none", "ascend", "descend", "slide", "swing", "swivel"];
const DIRECTIONS = ["default", "reverse"];
const CONFIG_FLAG_KEYS = Object.keys(DEFAULTS);

const stateOpen = () => CONST?.WALL_DOOR_STATES?.OPEN ?? 1;
const doorDoor = () => CONST?.WALL_DOOR_TYPES?.DOOR ?? 1;
const doorSecret = () => CONST?.WALL_DOOR_TYPES?.SECRET ?? 2;
const doorNone = () => CONST?.WALL_DOOR_TYPES?.NONE ?? 0;

const RU = Object.freeze({
  title: "Анимация двери",
  animation: "Тип анимации",
  texture: "Текстура двери",
  frameWidth: "Ширина стоек",
  frameHeight: "Высота стоек",
  frameShift: "Сдвиг стоек",
  flip: "Отразить текстуру",
  breakVolume: "Громкость поломки",
  double: "Две створки",
  duration: "Длительность",
  direction: "Направление открытия",
  strength: "Сила анимации",
  refractLight: "Свет",
  offsetX: "Сдвиг текстуры X",
  offsetY: "Сдвиг текстуры Y",
  scaleX: "Ширина",
  scaleY: "Высота",
  sound: "Звук двери",
  choose: "Выбрать",
  none: "Нет",
  ascend: "Подъём",
  descend: "Спуск",
  slide: "Сдвиг",
  swing: "Распахивание",
  swivel: "Поворот",
  default: "Обычное",
  reverse: "Обратное",
  heavyWood: "Тяжёлая деревянная раздвижная дверь",
  heavyStone: "Тяжёлая каменная раздвижная дверь",
  heavyMetal: "Тяжёлая металлическая раздвижная дверь",
  prisonCell: "Тяжёлая дверь клетки камеры",
  cityGate: "Огромные металлические ворота города",
  saveError: "Не удалось сохранить настройки анимированной двери.",
  textureError: "Не удалось загрузить текстуру двери"
});

const MODULE_DOOR_SOUNDS = Object.freeze({
  uadHeavyWoodSliding: {
    label: "UAD.DoorSound.HeavyWoodSliding",
    file: "heavy-wooden-sliding-door.wav"
  },
  uadHeavyStoneSliding: {
    label: "UAD.DoorSound.HeavyStoneSliding",
    file: "heavy-stone-sliding-door.wav"
  },
  uadHeavyMetalSliding: {
    label: "UAD.DoorSound.HeavyMetalSliding",
    file: "heavy-metal-sliding-door.wav"
  },
  uadHeavyPrisonCell: {
    label: "UAD.DoorSound.HeavyPrisonCell",
    file: "heavy-prison-cell-door.wav"
  },
  uadHugeCityMetalGate: {
    label: "UAD.DoorSound.HugeCityMetalGate",
    file: "huge-city-metal-gate.m4a"
  },
  uadWindowShutters: {
    label: "UAD.WindowSound.Creaky",
    open: "window-v4-creaky-open.ogg",
    close: "window-v4-creaky-close.ogg",
    lockSound: "woodBasic"
  },
  uadWindowWood: {
    label: "UAD.WindowSound.Wood",
    open: "window-v5-wood-open.ogg",
    close: "window-v5-wood-close.ogg",
    lockSound: "woodBasic"
  },
  uadWindowModern: {
    // This legacy ID has represented the heavy casement since 0.7.2.
    label: "UAD.WindowSound.Heavy",
    open: "window-v5-heavy-open.ogg",
    close: "window-v5-heavy-close.ogg",
    lockSound: "woodBasic"
  },
  uadWindowMetal: {
    label: "UAD.WindowSound.Metal",
    open: "window-v5-metal-open.ogg",
    close: "window-v5-metal-close.ogg",
    lockSound: "metal"
  },
  uadWindowContemporary: {
    label: "UAD.WindowSound.Contemporary",
    open: "window-v5-modern-open.ogg",
    close: "window-v5-modern-close.ogg",
    lockSound: "metal"
  }
});

const DOOR_SOUND_INTERACTIONS = Object.freeze(["open", "close", "lock", "unlock", "test"]);

function storedSetting(packageId, key) {
  for (const scope of ["world", "client"]) {
    const stored = game?.settings?.storage?.get?.(scope)?.get?.(`${packageId}.${key}`);
    if (stored && Object.prototype.hasOwnProperty.call(stored, "value")) return stored.value;
  }
  return undefined;
}

function setting(key) {
  try {
    const value = game.settings.get(MODULE_ID, key);
    if (value !== undefined) return value;
  } catch (error) {
    // The setting can be read before registration while Foundry is booting.
  }

  for (const id of LEGACY_MODULE_IDS) {
    const value = storedSetting(id, key);
    if (value !== undefined) return value;
  }

  return undefined;
}

function debug(...args) {
  if (setting("debug")) console.log(`${MODULE_ID} |`, ...args);
}

function refreshPrimarySort() {
  const primary = canvas?.primary;
  if (!primary) return;

  try {
    primary.sortDirty = true;
    primary.sortChildren?.();
  } catch (error) {
    debug("Could not sort primary canvas group", error);
  }
}

function clampNumber(value, min, max, fallback) {
  const normalized = typeof value === "string" ? value.trim().replace(",", ".") : value;
  const number = Number(normalized);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function asBoolean(value) {
  return value === true || value === "true" || value === "on" || value === 1 || value === "1";
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function lerp(from, to, t) {
  return from + ((to - from) * t);
}

function lerpAngle(from, to, t) {
  return from + normalizeAngle(to - from) * t;
}

function easeDoor(t) {
  return t * t * (3 - 2 * t);
}

function getWallDocument(wall) {
  return wall?.document ?? wall;
}

function getDocumentScene(document) {
  return document?.parent ?? document?.scene ?? null;
}

function isCurrentCanvasSceneDocument(document) {
  const scene = canvas?.scene;
  if (!scene || !document) return false;

  const documentScene = getDocumentScene(document);
  if (!documentScene) return true;

  return documentScene === scene
    || (documentScene.id && documentScene.id === scene.id)
    || (documentScene.uuid && documentScene.uuid === scene.uuid);
}

function getWallCoords(document) {
  const coords = document?.c ?? document?._source?.c;
  if (!Array.isArray(coords) || coords.length < 4) return null;
  return coords.map(Number);
}

function roundedSegment(segment) {
  return segment.map((value) => Math.round(Number(value)));
}

function sameCoords(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, index) => value === b[index]);
}

function isDoorDocument(document) {
  const doorType = Number(document?.door ?? 0);
  return doorType === doorDoor() || doorType === doorSecret();
}

function isSecretDoorDocument(document) {
  return Number(document?.door ?? 0) === doorSecret();
}

function isDoorFormValue(value) {
  const doorType = Number(value ?? doorNone());
  return doorType === doorDoor() || doorType === doorSecret() || doorType === WINDOW_FORM_VALUE;
}

function isWindowDocument(document) {
  return Number(document?.door) === doorDoor() && document?.flags?.[MODULE_ID]?.isWindow === true;
}

const changingDamage = new WeakSet();
const brokenFrom = wall => wall.flags?.[MODULE_ID]?.brokenFrom;
const isBroken = wall => Number.isInteger(brokenFrom(wall));

function resolveDamage(document, cfg) {
  cfg.broken = isBroken(document) && !isWindowDocument(document);
  if (!cfg.broken) return null;
  const fallback = automaticDamage(cfg.texture);
  if (!cfg.brokenTexture && needsTwoRemnants(cfg.texture, fallback)) cfg.double = true;
  cfg.texture = cfg.brokenTexture || fallback;
  cfg.fallSide = document.flags[MODULE_ID].fallSide;
  return fallback;
}
const BREAK_SOUNDS = {
  auto: "Автоподбор", wood: "Дерево", stone: "Камень", steel: "Сталь",
  glass: "Стекло", organic: "Органика", custom: "Свой файл", none: "Без звука"
};

function listenerToken() {
  const controlled = canvas.tokens?.controlled ?? [];
  const current = CONFIG.Levels?.currentToken;
  if (current && !current.destroyed && isCurrentCanvasSceneDocument(current.document)
      && (!controlled.length || controlled.includes(current))) return current;
  return controlled.find(t => t.document?.sight?.enabled) ?? controlled[0];
}

function floorsBetween(document, elevation) {
  if (elevation == null) return 0;
  const {bottom, top, hasRange} = wallElevationRange(document);
  if (!hasRange || elevationInRange(elevation, bottom, top)) return 0;
  const floors = canvas.scene.flags?.levels?.sceneLevels;
  if (Array.isArray(floors)) {
    const starts = [...new Set(floors.map(f => Number(f[0] ?? f.bottom)).filter(Number.isFinite))].sort((a,b) => a-b);
    const index = z => starts.filter(value => value <= z).length;
    const at = elevation < bottom ? bottom : top - 0.001;
    const count = Math.abs(index(at) - index(elevation));
    if (count) return count;
  }
  const height = Number.isFinite(top - bottom) ? top - bottom : (canvas.scene.grid?.distance || 5) * 2;
  const gap = elevation < bottom ? bottom - elevation : elevation - top;
  return Math.max(1, Math.round(0.5 + gap / height));
}

// Evaluate once per sound, never per frame. A GM without a token listens
// to the selected floor; moving the camera does not change the audio.
function doorMix(document) {
  if (!canvas?.ready || !isCurrentCanvasSceneDocument(document)) return {floor: 0, distance: 0};
  const elevation = activeLevelsElevation();
  const floors = floorsBetween(document, elevation);
  const floor = floors >= 3 ? 0 : 0.38 ** floors;
  if (!floor) return {floor, distance: 0};
  const token = listenerToken();
  let center = token?.center;
  if (!center && !game.user.isGM) {
    for (const source of canvas.effects?.visionSources?.values?.() ?? []) {
      if (source.disabled || source.active === false || !source.object?.center) continue;
      center = source.object.center;
      break;
    }
  }
  if (!center) return {floor, distance: 1};
  const [x1, y1, x2, y2] = document.c;
  const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
  const dx = center.x - x, dy = center.y - y;
  const distance = Math.hypot(dx, dy);
  const cells = distance / (canvas.grid?.size || canvas.dimensions?.size || 100);
  if (cells >= 20) return {floor, distance: 0};
  let gain = (1 - Math.max(0, cells - 2) / 18) ** 2;
  const backend = CONFIG.Canvas?.polygonBackends?.sound;
  if (distance > 4 && backend?.testCollision) {
    // Start just outside the door so it cannot muffle its own closing sound.
    const origin = {x: x + 3 * dx / distance, y: y + 3 * dy / distance};
    const z = elevation ?? token?.losHeight ?? token?.document?.elevation;
    if (Number.isFinite(z)) Object.assign(origin, {b:z, t:z, object:{b:z,t:z}});
    try {
      const hits = backend.testCollision(origin, {x:center.x, y:center.y}, {type:"sound", mode:"all", useThreshold:true});
      gain *= 0.48 ** hits.length;
    } catch (error) {
      debug("Door sound occlusion unavailable", error);
    }
  }
  return {floor, distance: gain * floor < 0.025 ? 0 : gain};
}

function patchDoorSounds() {
  // Both v11 and PF1e Ru start loading the selected Sound synchronously,
  // but playback starts later. Keep the mix on that instance only.
  let pending = null;
  function playDoor(wrapped, interaction, ...args) {
    let sounds = CONFIG.Wall.doorSounds[this.document.doorSound]?.[interaction];
    if (!sounds?.length && interaction === "test") sounds = CONFIG.sounds.lock;
    const previous = pending;
    pending = this.isDoor && sounds?.length ? {sounds, document: this.document} : null;
    try {
      return wrapped(interaction, ...args);
    } finally {
      pending = previous;
    }
  }
  function loadSound(wrapped, ...args) {
    if (pending) {
      const {sounds, document} = pending;
      if (Array.isArray(sounds) ? sounds.includes(this.src) : sounds === this.src) {
        pending = null;
        const {floor, distance} = doorMix(document);
        if (floor !== 1 || distance !== 1) {
          const limit = game.settings.get("core", "globalInterfaceVolume") * distance;
          this.on("start", sound => {
            // PF1e may have already attenuated the sound for walls and distance.
            sound.volume = Math.min(sound.volume, limit) * floor;
          }, {once: true});
        }
      }
    }
    return wrapped(...args);
  }
  if (globalThis.libWrapper?.register) {
    libWrapper.register(MODULE_ID, "CONFIG.Wall.objectClass.prototype._playDoorSound", playDoor, "WRAPPER");
    libWrapper.register(MODULE_ID, "Sound.prototype.load", loadSound, "WRAPPER");
    return;
  }
  const proto = (CONFIG.Wall.objectClass ?? Wall).prototype;
  const play = proto._playDoorSound, load = Sound.prototype.load;
  proto._playDoorSound = function (...args) { return playDoor.call(this, play.bind(this), ...args); };
  Sound.prototype.load = function (...args) { return loadSound.call(this, load.bind(this), ...args); };
}

async function playBreakSound(cfg, doorSound, document = null) {
  const key = cfg.breakSound === "auto" ? breakMaterial(cfg, doorSound) : cfg.breakSound;
  if (key === "none" || !Object.hasOwn(BREAK_SOUNDS, key)) return;
  const src = key === "custom" ? cfg.breakFile : `modules/${MODULE_ID}/sounds/break-${key}.ogg`;
  const {floor, distance} = document ? doorMix(document) : {floor: 1, distance: 1};
  const volume = cfg.breakVolume / 100 * floor * distance;
  if (!src || !volume) return;
  try {
    // Each client receives updateWall once. Never rebroadcast the audio.
    await AudioHelper.play({src, volume}, false);
  } catch (error) {
    if (!document || game.user.isGM) ui.notifications.warn("Не удалось воспроизвести звук поломки.");
    debug("Break sound unavailable", error);
  }
}

async function toggleDamage(wall, side = null) {
  if (!game.user.isGM || changingDamage.has(wall) || !isCurrentCanvasSceneDocument(wall)
      || !isDoorDocument(wall) || isWindowDocument(wall)) return;
  changingDamage.add(wall);
  try {
    // Keep the wall and every restriction intact. An OPEN door is passable in v11 and Levels.
    const repair = isBroken(wall);
    await wall.update({
      ds: repair ? brokenFrom(wall) : stateOpen(),
      [flagPath("brokenFrom")]: repair ? null : wall.ds,
      [flagPath("fallSide")]: repair ? null : side
    }, {sound: false, uadBreak: !repair});
  } catch (error) {
    ui.notifications.error("Не удалось изменить состояние двери.");
    console.error(MODULE_ID, error);
  } finally {
    changingDamage.delete(wall);
  }
}

function damageButton(control, visible) {
  const wall = control.wall.document;
  const repair = isBroken(wall);
  const show = game.user.isGM && !isWindowDocument(wall) && (visible || repair);
  if (!show) {
    if (control.uadAction) {
      control.uadAction.visible = false;
      control.uadAction.arrows.visible = false;
    }
    control.hitArea.width = 44;
    return;
  }
  if (!control.uadAction) {
    const button = control.uadAction = control.addChild(new PIXI.Container());
    button.frame = button.addChild(new PIXI.Graphics());
    button.frame.lineStyle(1, 0xff5500, 0.8).beginFill(0x000000, 0.25).drawRoundedRect(-2, -2, 44, 44, 5).endFill();
    const label = button.addChild(new PIXI.Text("", {
      fontFamily: "Font Awesome 6 Pro", fontWeight: "900", fontSize: 32, fill: 0xffffff,
      stroke: 0x151515, strokeThickness: 2, lineJoin: "round"
    }));
    label.anchor.set(0.5);
    label.position.set(20, 20);
    label.resolution = 2;
    button.icon = label;
    button.arrows = button.addChild(new PIXI.Container());
    for (const side of [-1, 1]) {
      const arrow = button.arrows.addChild(new PIXI.Text("\uf062", {
        fontFamily: "Font Awesome 6 Pro", fontWeight: "900", fontSize: 18,
        fill: 0xffffff, stroke: 0x151515, strokeThickness: 2, lineJoin: "round"
      }));
      arrow.resolution = 2;
      arrow.anchor.set(0.5);
      arrow.side = side;
    }
  }
  const button = control.uadAction;
  button.visible = true;
  button.name = repair ? "Починить дверь" : "Сломать дверь";
  button.icon.text = repair ? "\uf0ad" : "\uf6e3";
  button.icon.alpha = repair ? control.icon.alpha : 0.6;
  button.frame.visible = false;
  button.arrows.visible = false;
  if (!repair) {
    const [x1, y1, x2, y2] = wall.c;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    button.horizontal = Math.abs(y2 - y1) > Math.abs(x2 - x1);
    for (const arrow of button.arrows.children) {
      // Arrows point along the two normals, including for diagonal and reversed walls.
      arrow.rotation = angle + (arrow.side === 1 ? Math.PI : 0);
      arrow.order = arrow.side * (button.horizontal ? Math.sign(y1 - y2) : Math.sign(x2 - x1)) || arrow.side;
      arrow.position.set(65 + (button.horizontal ? 11 * arrow.order : 0), 20 + (button.horizontal ? 0 : 11 * arrow.order));
    }
  }
  button.x = repair ? 0 : 46;
  control.hitArea.width = repair ? 44 : 90;
}

function fallChoice(button, point) {
  if (!button.arrows.visible || point.x < 89) return null;
  const order = (button.horizontal ? point.x - 111 : point.y - 20) < 0 ? -1 : 1;
  return button.arrows.children.find(arrow => arrow.order === order)?.side ?? null;
}

function highlightDamage(control, event) {
  const button = control.uadAction;
  if (!button?.visible) return;
  const repair = isBroken(control.wall.document);
  const point = event.getLocalPosition(control);
  const over = !repair && point.x >= 44;
  const icon = button.icon;
  if (repair) {
    icon.alpha = control.icon.alpha;
    return;
  }
  button.arrows.visible = over;
  control.hitArea.width = over ? 135 : 90;
  const choice = fallChoice(button, point);
  for (const arrow of button.arrows.children) {
    arrow.tint = arrow.side === choice ? 0xff8c42 : 0xffffff;
    arrow.alpha = choice === null || arrow.side === choice ? 1 : 0.6;
  }
  if (button.frame.visible === over) return;
  control.border.visible = !over;
  control.icon.alpha = over ? 0.6 : 1;
  control.bg.alpha = over ? 0 : 0.25;
  icon.alpha = over ? 1 : 0.6;
  button.frame.visible = over;
}

function syncDamageControl(control) {
  if (!control?.icon || control.destroyed) return;
  const broken = isBroken(control.wall.document);
  control.icon.visible = !broken;
  syncControlLevel(control);
  damageButton(control, false);
}

function syncControlLevel(control, elevation) {
  if (!control?.icon || control.destroyed) return;
  const wall = control.wall.document;
  const visible = (!isBroken(wall) || game.user.isGM) && doorVisibleForActiveLevel(wall, elevation);
  if (!visible && control.uadAction?.visible) damageButton(control, false);
  control.renderable = visible;
  control.eventMode = visible ? "static" : "none";
}

function patchDamageControls(controls) {
  const draw = controls.draw;
  controls.draw = function (...args) {
    const result = draw.apply(this, args);
    syncDamageControl(this);
    // v11 binds the door's own listeners on every draw. Capture the second
    // hit target before a normal click can open/lock the door.
    this.on("pointerover", () => damageButton(this, true));
    this.on("pointermove", event => highlightDamage(this, event));
    this.on("pointerout", () => damageButton(this, false));
    for (const [type, original] of [["pointerdown", this._onMouseDown], ["rightdown", this._onRightDown]]) {
      this.off(type, original).on(type, event => {
        const onAction = this.uadAction?.visible && event.getLocalPosition(this).x >= 44;
        if (!isBroken(this.wall.document) && !onAction) return original.call(this, event);
        event.stopPropagation();
        if (type === "pointerdown" && event.button === 0) {
          const side = onAction ? fallChoice(this.uadAction, event.getLocalPosition(this)) : null;
          return toggleDamage(this.wall.document, side);
        }
      });
    }
    return result;
  };
}

function patchWindowControls() {
  CONFIG.controlIcons.uadWindowClosed = `modules/${MODULE_ID}/icons/window-closed.svg`;
  CONFIG.controlIcons.uadWindowOpen = `modules/${MODULE_ID}/icons/window-open.svg`;
  CONFIG.controlIcons.uadWindowLocked = `modules/${MODULE_ID}/icons/window-locked.svg`;
  const controls = DoorControl.prototype;
  if (!controls._uadWindowsPatched) {
    patchDamageControls(controls);
    const getIcon = controls._getTexture;
    controls._getTexture = function (...args) {
      if (!isWindowDocument(this.wall.document)) return getIcon.apply(this, args);
      if (game.user.isGM && Number(this.wall.document.ds) === CONST.WALL_DOOR_STATES.LOCKED) {
        return getTexture(CONFIG.controlIcons.uadWindowLocked);
      }
      return getTexture(isOpenDocument(this.wall.document)
        ? CONFIG.controlIcons.uadWindowOpen : CONFIG.controlIcons.uadWindowClosed);
    };
    controls._uadWindowsPatched = true;
  }

  const walls = WallsLayer.prototype;
  if (!walls._uadWindowsPatched) {
    const wallData = walls._getWallDataFromActiveTool;
    walls._getWallDataFromActiveTool = function (tool, ...args) {
      const data = wallData.call(this, tool, ...args);
      if (tool === "window") {
        data.door = doorDoor();
        data.ds = CONST.WALL_DOOR_STATES.CLOSED;
        data.doorSound = WINDOW_SOUND;
        data.flags ??= {};
        data.flags[MODULE_ID] = { ...data.flags[MODULE_ID], isWindow: true };
      }
      return data;
    };
    walls._uadWindowsPatched = true;
  }
}

function normalizeWindowUpdate(document, changes) {
  const windowType = Number(changes.door ?? document.door) === doorDoor();
  if (changes.door !== undefined && !windowType) changes[`flags.${MODULE_ID}.isWindow`] = false;
  const flags = changes.flags?.[MODULE_ID] ?? {};
  const changing = Object.hasOwn(flags, "brokenFrom") || Object.hasOwn(changes, flagPath("brokenFrom"));
  if (changing && !game.user.isGM) return false;
  if (!isBroken(document) || changing) return;
  const windowSelected = flags.isWindow ?? changes[flagPath("isWindow")];
  if (Number(changes.door) === doorNone() || windowSelected) {
    changes[flagPath("brokenFrom")] = null;
    changes.ds = windowSelected ? brokenFrom(document) : CONST.WALL_DOOR_STATES.CLOSED;
  } else if (changes.ds !== undefined) changes.ds = stateOpen();
}

function sceneDoors(scene = canvas?.scene) {
  return Array.from(scene?.walls ?? []).filter(wall => isDoorDocument(wall) && !isTemporaryLightWall(wall));
}

let sceneLightUpdatePending = false;
async function toggleSceneDoorLight(enabled) {
  if (!game.user.isGM || !canvas?.scene || sceneLightUpdatePending) return;
  const scene = canvas.scene;
  const updates = sceneDoors(scene)
    .filter(wall => readDoorConfig(wall).refractLight !== enabled)
    .map(wall => {
      const update = { _id: wall.id };
      // Preserve settings on doors still using the legacy module's flag namespace.
      writeV11ADFormData(update, { ...readDoorConfig(wall), refractLight: enabled });
      return update;
    });
  sceneLightUpdatePending = true;
  try {
    if (updates.length) await scene.updateEmbeddedDocuments("Wall", updates, { sound: false });
  } catch (error) {
    console.error(`${MODULE_ID} | Could not update scene door lighting`, error);
    ui.notifications.error(game.i18n.localize("UAD.SceneLightError"));
  } finally {
    sceneLightUpdatePending = false;
    refreshSceneDoorLightTool();
  }
}

function refreshSceneDoorLightTool() {
  if (sceneLightUpdatePending) return;
  const tool = ui.controls?.controls?.find(control => control.name === "walls")?.tools
    ?.find(tool => tool.name === "uad-door-light");
  if (!tool) return;
  const doors = sceneDoors();
  tool.active = doors.length > 0 && doors.every(wall => readDoorConfig(wall).refractLight);
  ui.controls.render();
}

function isOpenDocument(document) {
  return Number(document?.ds ?? 0) === stateOpen();
}

function getPackageFlags(document) {
  for (const id of PACKAGE_IDS) {
    const flags = document?.flags?.[id];
    if (flags && typeof flags === "object" && CONFIG_FLAG_KEYS.some((key) => Object.prototype.hasOwnProperty.call(flags, key))) return flags;
  }
  return {};
}

function isTemporaryLightWall(document) {
  return PACKAGE_IDS.some((id) => Boolean(document?.flags?.[id]?.temporaryLightWall));
}

function getClosingLightRestore(document) {
  for (const id of PACKAGE_IDS) {
    const restore = document?.flags?.[id]?.[CLOSING_LIGHT_RESTORE_FLAG];
    if (restore && typeof restore === "object") return restore;
  }
  return null;
}

function isResponsibleGM() {
  if (!game?.user?.isGM) return false;
  const activeGMs = Array.from(game.users ?? [])
    .filter((user) => user?.active && user?.isGM)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return (activeGMs[0]?.id ?? game.user.id) === game.user.id;
}

function syncScenePerception() {
  try {
    canvas?.perception?.update?.({
      initializeLighting: true,
      initializeVision: true,
      initializeSounds: true,
      refreshTiles: true
    });
  } catch (error) {
    debug("Could not queue canvas perception refresh", error);
  }
}

function registerCoreDoorSounds() {
  const doorSounds = globalThis.CONFIG?.Wall?.doorSounds;
  if (!doorSounds) return;

  try {
    for (const [key, preset] of Object.entries(MODULE_DOOR_SOUNDS)) {
      const entry = { label: preset.label };
      for (const interaction of DOOR_SOUND_INTERACTIONS) {
        const file = preset[interaction] ?? preset.file;
        if (file) entry[interaction] = `modules/${MODULE_ID}/sounds/${file}`;
        else if (preset.lockSound && ["lock", "unlock", "test"].includes(interaction)) {
          entry[interaction] = doorSounds[preset.lockSound]?.[interaction];
        }
      }
      doorSounds[key] = entry;
    }
  } catch (error) {
    debug("Could not register core door sounds", error);
  }
}

function escapeHTML(value) {
  const text = String(value ?? "");
  if (foundry?.utils?.escapeHTML) return foundry.utils.escapeHTML(text);
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return text.replace(/[&<>"']/g, (char) => entities[char]);
}

function defaultStrength(animation = DEFAULTS.animation) {
  return animation === "swing" ? DEFAULTS.strength : 1;
}

function readDoorConfig(document) {
  const flags = getPackageFlags(document);
  const defaultTexture = setting("defaultTexture") || "";

  const cfg = {
    enabled: asBoolean(flags.enabled ?? DEFAULTS.enabled),
    texture: String(flags.texture ?? defaultTexture ?? DEFAULTS.texture).trim(),
    frame: String(flags.frame ?? ""),
    frameWidth: clampNumber(flags.frameWidth, 10, 300, DEFAULTS.frameWidth),
    frameHeight: clampNumber(flags.frameHeight, 10, 300, DEFAULTS.frameHeight),
    frameShift: clampNumber(flags.frameShift, -10000, 10000, DEFAULTS.frameShift),
    brokenTexture: String(flags.brokenTexture ?? "").trim(),
    breakSound: Object.hasOwn(BREAK_SOUNDS, flags.breakSound) ? flags.breakSound : "auto",
    breakFile: String(flags.breakFile ?? "").trim(),
    breakVolume: clampNumber(flags.breakVolume, 0, 100, DEFAULTS.breakVolume),
    animation: String(flags.animation ?? DEFAULTS.animation),
    direction: String(flags.direction ?? DEFAULTS.direction),
    double: asBoolean(flags.double ?? DEFAULTS.double),
    flip: asBoolean(flags.flip ?? DEFAULTS.flip),
    hinge: ["start", "end"].includes(flags.hinge) ? flags.hinge : DEFAULTS.hinge,
    duration: clampNumber(flags.duration, 0, 10000, DEFAULTS.duration),
    strength: clampNumber(flags.strength, 0, 3, defaultStrength(flags.animation)),
    refractLight: asBoolean(flags.refractLight ?? DEFAULTS.refractLight),
    offsetX: clampNumber(flags.offsetX, -10000, 10000, DEFAULTS.offsetX),
    offsetY: clampNumber(flags.offsetY, -10000, 10000, DEFAULTS.offsetY),
    scaleX: clampNumber(flags.scaleX, 10, 300, 100),
    scaleY: clampNumber(flags.scaleY, 10, 300, 100)
  };

  if (!DOOR_ANIMATIONS.includes(cfg.animation)) cfg.animation = DEFAULTS.animation;
  if (!DIRECTIONS.includes(cfg.direction)) cfg.direction = DEFAULTS.direction;
  if (cfg.animation === "none") cfg.enabled = false;
  return cfg;
}

function cfgKey(cfg) {
  return [cfg.texture, cfg.frame, cfg.frameWidth, cfg.frameHeight, cfg.frameShift, cfg.animation, cfg.direction, cfg.double, cfg.flip, cfg.hinge, cfg.refractLight, cfg.offsetX, cfg.offsetY, cfg.scaleX, cfg.scaleY, cfg.fallSide].join("|");
}

function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function firstFiniteNumber(values, fallback = null) {
  for (const value of values) {
    if (value == null || value === "") continue;
    const number = finiteNumber(value);
    if (number !== null) return number;
  }
  return fallback;
}

function firstElevationBound(values, fallback) {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    const number = Number(value);
    if (!Number.isNaN(number)) return number;
  }
  return fallback;
}

function wallElevationRange(document) {
  const flags = document?.flags ?? {};
  const helperRange = (() => {
    try {
      return CONFIG?.Levels?.helpers?.getRangeForDocument?.(document) ?? null;
    } catch (error) {
      return null;
    }
  })();

  const bottomCandidates = [
    flags?.["wall-height"]?.bottom,
    flags?.levels?.rangeBottom,
    flags?.wallHeight?.wallHeightBottom,
    flags?.["wall-height"]?.heightBottom,
    document?.bottom,
    document?._source?.bottom,
    document?.elevation,
    document?._source?.elevation,
    flags?.levels?.wallHeightBottom,
    flags?.levels?.elevation
  ];

  const topCandidates = [
    flags?.["wall-height"]?.top,
    flags?.levels?.rangeTop,
    flags?.wallHeight?.wallHeightTop,
    flags?.["wall-height"]?.heightTop,
    document?.top,
    document?._source?.top,
    flags?.levels?.wallHeightTop
  ];

  const explicitBottom = firstElevationBound(bottomCandidates, null);
  const explicitTop = firstElevationBound(topCandidates, null);
  const bottom = explicitBottom ?? firstElevationBound([helperRange?.rangeBottom], -Infinity);
  const top = explicitTop ?? firstElevationBound([helperRange?.rangeTop], Infinity);
  const hasExplicitBound = Number.isFinite(bottom) || Number.isFinite(top);
  const hasPositiveSpan = !(Number.isFinite(bottom) && Number.isFinite(top) && top <= bottom);

  return {
    bottom,
    top,
    hasRange: hasExplicitBound && hasPositiveSpan
  };
}

function wallElevationValue(document) {
  return wallElevationRange(document).bottom;
}

function doorRenderElevationValue(document) {
  const range = wallElevationRange(document);
  const backgroundElevation = finiteNumber(canvas?.primary?.background?.elevation) ?? 0;
  if (!range.hasRange || !Number.isFinite(range.bottom)) return backgroundElevation;
  return range.bottom + DOOR_ELEVATION_OFFSET;
}

function wallGeometryKey(document) {
  const coords = getWallCoords(document);
  return `${coords?.map((value) => Math.round(Number(value))).join(",") ?? ""}|${doorRenderElevationValue(document)}`;
}

function doorSortIndex(document) {
  return DOOR_PRIMARY_SORT;
}

function activeLevelsElevation() {
  if (!game.modules.get("levels")?.active || !canvas?.scene) return null;
  const levels = CONFIG.Levels;
  // Levels renders one perspective, not the union of every selected token.
  const token = listenerToken();
  const eye = firstFiniteNumber([token?.losHeight, token?.document?.elevation, token?.elevation]);
  if (eye !== null) return eye;

  if (game.user.isGM && levels?.UI?.rangeEnabled) {
    const range = levels.UI.currentRange ?? levels.UI.getRange?.();
    const bottom = firstFiniteNumber([range?.bottom, range?.[0], levels.UI.range?.[0]]);
    if (bottom !== null) return bottom;
  }

  const height = firstFiniteNumber([globalThis.WallHeight?.currentTokenElevation]);
  if (height !== null) return height;
  if (!game.user.isGM) {
    for (const source of canvas.effects?.visionSources?.values?.() ?? []) {
      if (source.disabled || source.active === false) continue;
      const z = firstFiniteNumber([source.object?.losHeight, source.object?.document?.elevation, source.elevation]);
      if (z !== null) return z;
    }
  }
  return firstFiniteNumber([canvas.scene.flags?.levels?.backgroundElevation, canvas.primary?.background?.elevation], 0);
}

function doorVisibleForActiveLevel(document, elevation = activeLevelsElevation()) {
  if (elevation === null) return true;
  const range = wallElevationRange(document);
  return !range.hasRange || elevationInRange(elevation, range.bottom, range.top);
}

function elevationInRange(elevation, bottom, top) {
  if (!Number.isFinite(elevation)) return false;
  if (elevation < bottom) return false;
  return Number.isFinite(top) ? elevation < top : true;
}

function copyFiniteProps(source, keys) {
  const result = {};
  for (const key of keys) {
    const value = finiteNumber(source?.[key]);
    if (value !== null) result[key] = value;
  }
  return result;
}

function wallHeightFlagsForTemporaryWall(document) {
  if (!wallElevationRange(document).hasRange) return {};

  const flags = document?.flags ?? {};
  const copied = {};

  const wallHeight = copyFiniteProps(flags?.["wall-height"], ["bottom", "top", "heightBottom", "heightTop"]);
  if (Object.keys(wallHeight).length) copied["wall-height"] = wallHeight;

  const levels = copyFiniteProps(flags?.levels, ["rangeBottom", "rangeTop", "elevation", "wallHeightBottom", "wallHeightTop"]);
  if (Object.keys(levels).length) copied.levels = levels;

  const legacyWallHeight = copyFiniteProps(flags?.wallHeight, ["wallHeightBottom", "wallHeightTop"]);
  if (Object.keys(legacyWallHeight).length) copied.wallHeight = legacyWallHeight;

  return copied;
}

async function loadDoorTexture(path) {
  if (!path) return null;
  try {
    if (typeof loadTexture === "function") return await loadTexture(path);

    const texture = PIXI.Texture.from(path);
    if (texture?.baseTexture && !texture.baseTexture.valid) {
      await new Promise((resolve, reject) => {
        texture.baseTexture.once("loaded", resolve);
        texture.baseTexture.once("error", reject);
      });
    }
    return texture;
  } catch (error) {
    if (setting("debug")) {
      ui.notifications.warn(`${RU.textureError}: ${path}`);
      console.warn(`${MODULE_ID} | Failed to load texture`, path, error);
    }
    return null;
  }
}

function textureSize(texture) {
  return {
    width: Number(texture?.orig?.width || texture?.frame?.width || texture?.width || texture?.baseTexture?.width || 1),
    height: Number(texture?.orig?.height || texture?.frame?.height || texture?.height || texture?.baseTexture?.height || 1)
  };
}

function textureSlice(texture, part) {
  if (!texture || !part || part === "full") return texture;

  const baseTexture = texture.baseTexture;
  const frame = texture.frame;
  if (!baseTexture || !frame) return texture;

  const x = Number(frame.x || 0);
  const y = Number(frame.y || 0);
  const width = Number(frame.width || texture.width || 1);
  const height = Number(frame.height || texture.height || 1);
  const half = width / 2;
  const rect = part === "right"
    ? new PIXI.Rectangle(x + half, y, half, height)
    : new PIXI.Rectangle(x, y, half, height);

  try {
    return new PIXI.Texture(baseTexture, rect);
  } catch (error) {
    debug("Could not create split texture", error);
    return texture;
  }
}

// Reuse the two texture views across previews and doors. No new GPU image.
const frameHalves = new WeakMap();
function postTextures(texture, paired) {
  if (!paired) return [texture, texture];
  if (!frameHalves.has(texture)) {
    frameHalves.set(texture, [textureSlice(texture, "left"), textureSlice(texture, "right")]);
  }
  return frameHalves.get(texture);
}

class AnimatedDoorOverlay {
  constructor(document, cfg, texture, { initialOpen = isOpenDocument(document), preview = false } = {}) {
    this.preview = preview;
    this.shadows = [];
    this.document = document;
    this.cfg = cfg;
    this.texture = texture;
    this.key = cfgKey(cfg);
    this.geometryKey = wallGeometryKey(document);
    this.root = new PIXI.Container();
    this.root.name = `${MODULE_ID}.${document.id}`;
    this.root.sortableChildren = true;
    this.root.interactive = false;
    this.root.interactiveChildren = false;
    this.root.eventMode = "none";
    this.panels = [];
    this._destroyed = false;
    this.updateSort();
    this.updateTextureOffset();
    this.updateLevelVisibility();
    this.rebuildPanels();
    this.applyState(initialOpen, false);
  }

  destroy() {
    this._destroyed = true;
    lightBender.stop(this);
    this.clearShadow();
    this.root.destroy({ children: true });
  }

  updateDocument(document, cfg, texture) {
    this.document = document;
    this.cfg = cfg;
    if (texture) this.texture = texture;
    const nextKey = cfgKey(cfg);
    const nextGeometryKey = wallGeometryKey(document);
    if (nextKey !== this.key || nextGeometryKey !== this.geometryKey) {
      this.key = nextKey;
      this.geometryKey = nextGeometryKey;
      this.updateSort();
      this.updateTextureOffset();
      this.rebuildPanels();
    }
    this.updateLevelVisibility();
  }

  updateSort() {
    const sort = doorSortIndex(this.document);
    this.root.zIndex = sort;
    this.root.sort = sort;
    this.root.elevation = doorRenderElevationValue(this.document);
    this.root.shouldRenderDepth = false;
    if (this.root.parent === canvas?.primary) refreshPrimarySort();
  }

  updateTextureOffset() {
    const x = clampNumber(this.cfg?.offsetX, -10000, 10000, 0);
    const y = clampNumber(this.cfg?.offsetY, -10000, 10000, 0);
    this.root.position.set(x, y);
  }

  updateLevelVisibility(elevation) {
    this.root.visible = doorVisibleForActiveLevel(this.document, elevation);
  }

  rebuildPanels() {
    for (const child of this.root.removeChildren()) child.destroy({ children: true });
    this.panels = [];
    this.posts = [];
    this.buildLeaves();
    this.refreshFrame();
  }

  refreshFrame() {
    const path = this.cfg.frame;
    const art = frameArtwork(path);
    if (this.framePath !== path) {
      this.framePath = path;
      this.frameTexture = null;
      if (!art) return;
      loadDoorTexture(path).then(texture => {
        if (this._destroyed || this.framePath !== path || this.frameTexture || !texture) return;
        this.frameTexture = texture;
        this.refreshFrame();
      });
    }
    if (!this.frameTexture || !art) return;
    if (!this.posts.length) {
      for (const texture of postTextures(this.frameTexture, !!art.inner)) {
        const sprite = new PIXI.Sprite(texture);
        sprite.name = "uad-frame";
        sprite.zIndex = 1;
        this.posts.push(sprite);
        this.root.addChild(sprite);
      }
    }
    this.positionFrame();
  }

  positionFrame() {
    if (!this.posts.length) return;
    const art = frameArtwork(this.cfg.frame);
    const coords = getWallCoords(this.document);
    if (!coords) return;
    const [x1, y1, x2, y2] = coords;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const length = Math.hypot(x2 - x1, y2 - y1);
    for (const post of this.posts) post.visible = Number.isFinite(length) && length > 0;
    if (!this.posts[0].visible) return;
    const [left, top, right, bottom] = art.bounds;
    const {width, height} = textureSize(this.frameTexture);
    const span = right - left;
    // Wide FA posts are centred on the grid intersections in the baked map.
    // Other frames keep their outer-edge fit. Scale each post about its centre.
    const fit = length / (art.inner ? span : 256 * art.cells + span);
    const perCell = length / art.cells;
    const sx = (art.widePosts ? perCell / 256 : fit) * this.cfg.frameWidth / 100;
    const sy = (art.widePosts ? perCell / 320 : fit) * this.cfg.frameHeight / 100;
    for (const [i, sprite] of this.posts.entries()) {
      const mirror = !art.inner && i === 1;
      const outer = i ? right : left;
      const center = art.inner ? (outer + art.inner[i]) / 2 : (left + right) / 2;
      const localX = center - (art.inner && i ? width / 2 : 0);
      const inset = art.widePosts ? 0 : Math.abs(outer - center) * fit;
      const offset = Math.max(0, length / 2 - inset + this.cfg.frameShift);
      const along = 0.5 + (i ? offset : -offset) / length;
      sprite.anchor.set(localX / sprite.texture.width, (top + bottom) / (2 * height));
      sprite.position.set(x1 + (x2-x1)*along - this.root.x, y1 + (y2-y1)*along - this.root.y);
      sprite.rotation = angle;
      sprite.scale.set(mirror ? -sx : sx, sy);
    }
  }

  buildLeaves() {

    const coords = getWallCoords(this.document);
    if (!coords || !this.texture || (!this.cfg.enabled && !this.cfg.broken)) return;

    let [x1, y1, x2, y2] = coords;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy);
    if (!Number.isFinite(length) || length <= 0) return;

    const angle = Math.atan2(dy, dx);
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    // Scale both leaves about the shared seam; wall coordinates stay untouched.
    const span = this.cfg.double ? this.cfg.scaleX / 100 : 1;
    if (this.cfg.double) {
      x1 = midX - dx * span / 2;
      y1 = midY - dy * span / 2;
      x2 = midX + dx * span / 2;
      y2 = midY + dy * span / 2;
    }

    if (this.cfg.broken) {
      const art = brokenArtwork(this.cfg.texture);
      const count = this.cfg.double ? 2 : 1;
      const side = this.cfg.fallSide ?? (this.cfg.direction === "reverse" ? 1 : -1);
      const {width, height} = textureSize(this.texture);
      // FA exports include transparent grid padding. Fit the visible leaf, not the canvas.
      const scale = length / count / (width * (art?.span ?? 1));
      const depth = Math.min(height * scale * 0.32, length / count * 0.68);
      for (let i = 0; i < count; i++) {
        const sprite = new PIXI.Sprite(this.texture);
        sprite.anchor.set(...(art?.center ?? [0.5, 0.5]));
        const mirror = this.cfg.flip !== Boolean(i) ? -1 : 1;
        sprite.scale.set(mirror * scale * this.cfg.scaleX / 100, -side * scale * this.cfg.scaleY / 100);
        const along = (i + 0.5) / count;
        sprite.position.set(x1 + dx * span * along - side * dy * depth / length,
          y1 + dy * span * along + side * dx * depth / length);
        sprite.rotation = angle;
        this.root.addChild(sprite);
      }
      return;
    }
    // FA Metal E3 has its handle on the left, unlike E1/E2. Match the
    // bundled PNG and the original Dungeondraft export, not arbitrary doors.
    const reversedArt = /(?:^|\/)(?:door-metal-(?:gray|rusty)-e3\.png|Door_Metal_(?:Gray|Rusty)_E3_1x1\.webp)(?:[?#].*)?$/i.test(this.cfg.texture);
    const swing = (startX, startY, endX, endY, width, name, mirrorX) => {
      const end = !this.cfg.double && this.cfg.hinge !== "auto"
        ? this.cfg.hinge === "end" : mirrorX !== reversedArt;
      this.createPanel({
        x: end ? endX : startX, y: end ? endY : startY, angle, width,
        anchorX: end ? 1 : 0, swingSign: end ? -1 : 1,
        texture: this.texture, name, mirrorX
      });
    };
    if (this.cfg.double) {
      const half = length / 2;
      const leftTexture = this.texture;
      const rightTexture = this.texture;

      if (this.cfg.animation === "swing") {
        const leftMirror = this.cfg.flip !== reversedArt;
        swing(x1, y1, midX, midY, half, "left", leftMirror);
        swing(midX, midY, x2, y2, half, "right", !leftMirror);
        return;
      }

      if (this.cfg.animation === "slide") {
        this.createPanel({ x: x1, y: y1, angle, width: half, anchorX: 0, texture: leftTexture, name: "left", swingSign: 1, slideSign: -1, mirrorX: this.cfg.flip });
        this.createPanel({ x: x2, y: y2, angle, width: half, anchorX: 1, texture: rightTexture, name: "right", swingSign: -1, slideSign: 1, mirrorX: !this.cfg.flip });
        return;
      }

      const leftCenterX = (x1 + midX) / 2;
      const leftCenterY = (y1 + midY) / 2;
      const rightCenterX = (midX + x2) / 2;
      const rightCenterY = (midY + y2) / 2;
      this.createPanel({ x: leftCenterX, y: leftCenterY, angle, width: half, anchorX: 0.5, texture: leftTexture, name: "left", swingSign: 1, slideSign: -1, mirrorX: this.cfg.flip });
      this.createPanel({ x: rightCenterX, y: rightCenterY, angle, width: half, anchorX: 0.5, texture: rightTexture, name: "right", swingSign: -1, slideSign: 1, mirrorX: !this.cfg.flip });
      return;
    }

    if (this.cfg.animation === "swing") {
      swing(x1, y1, x2, y2, length, "single", this.cfg.flip);
      return;
    }

    this.createPanel({ x: midX, y: midY, angle, width: length, anchorX: 0.5, texture: this.texture, name: "single", swingSign: 1, slideSign: 1, mirrorX: this.cfg.flip });
  }

  createPanel({ x, y, angle, width, anchorX, texture, name, swingSign = 1, slideSign = 1, mirrorX = false }) {
    const container = new PIXI.Container();
    container.name = `${MODULE_ID}.${name}.container`;
    container.interactive = false;
    container.interactiveChildren = false;
    container.eventMode = "none";
    container.position.set(x, y);
    container.rotation = angle;

    const sprite = new PIXI.Sprite(texture);
    sprite.name = `${MODULE_ID}.${name}.sprite`;
    sprite.anchor.set(mirrorX ? 1 - anchorX : anchorX, 0.5);
    sprite.interactive = false;
    sprite.eventMode = "none";

    const size = textureSize(texture);
    const gridSize = Number(canvas?.grid?.size || canvas?.dimensions?.size || 0);
    const scaleX = width / Math.max(1, size.width);
    const maxNaturalHeight = gridSize > 0 ? Math.min(size.height, gridSize) : size.height;
    const scaleY = Math.min(1, maxNaturalHeight / Math.max(1, size.height));
    const naturalX = mirrorX ? -scaleX : scaleX;
    const naturalY = this.cfg.texture.startsWith(textureBase) ? scaleX : scaleY;
    sprite.scale.set(naturalX * this.cfg.scaleX / 100, naturalY * this.cfg.scaleY / 100);

    container.addChild(sprite);
    this.root.addChild(container);

    this.panels.push({
      container,
      sprite, naturalX, naturalY,
      baseX: x,
      baseY: y,
      baseAngle: angle,
      width,
      anchorX,
      swingSign,
      slideSign
    });
  }

  getTargets(open) {
    const sign = this.cfg.direction === "reverse" ? 1 : -1;
    const strength = Math.max(0.05, this.cfg.strength);
    const targets = [];

    for (const panel of this.panels) {
      let x = panel.baseX;
      let y = panel.baseY;
      let rotation = panel.baseAngle;
      let alpha = 1;
      let scale = 1;

      if (open) {
        const tangentX = Math.cos(panel.baseAngle);
        const tangentY = Math.sin(panel.baseAngle);
        const normalX = -Math.sin(panel.baseAngle);
        const normalY = Math.cos(panel.baseAngle);

        switch (this.cfg.animation) {
          case "swing": {
            const arc = Math.min(Math.PI * 0.85, (Math.PI / 2) * strength);
            rotation = panel.baseAngle + (arc * sign * panel.swingSign);
            break;
          }
          case "slide": {
            const distance = panel.width * strength * (this.cfg.double ? this.cfg.scaleX / 100 : 1);
            const slideSign = panel.slideSign * sign;
            x += tangentX * distance * slideSign;
            y += tangentY * distance * slideSign;
            break;
          }
          case "ascend": {
            const distance = panel.width * 0.55 * strength;
            x += normalX * distance * sign;
            y += normalY * distance * sign;
            alpha = 0.15;
            scale = 1.15;
            break;
          }
          case "descend": {
            const distance = panel.width * 0.35 * strength;
            x -= normalX * distance * sign;
            y -= normalY * distance * sign;
            alpha = 0.65;
            scale = Math.max(0.2, 1 - (0.45 * strength));
            break;
          }
          case "swivel": {
            const arc = Math.min(Math.PI, (Math.PI / 2) * strength);
            rotation = panel.baseAngle + (arc * sign * panel.swingSign);
            break;
          }
        }
      }

      targets.push({ panel, x, y, rotation, alpha, scale });
    }

    return targets;
  }

  // Only light and sight follow the leaf. The real door controls passage and sound.
  syncShadow(moving, open) {
    if (this.preview || this.shadowFailed) return;
    const keep = open && ["swing", "swivel", "slide"].includes(this.cfg.animation);
    const tree = canvas?.walls?.quadtree;
    if ((!moving && !keep) || !this.cfg.refractLight || !tree || !canvas.ready ||
        !isCurrentCanvasSceneDocument(this.document)) {
      this.clearShadow();
      return;
    }
    const light = this.shadowLight;
    if (!lightBender.hasBlockingLight(light)) return;
    try {
      const segments = this.getCurrentSegments();
      while (this.shadows.length > segments.length) lightBender.release(this.shadows.pop());
      for (let i = 0; i < segments.length; i++) {
        const coords = roundedSegment(segments[i]);
        if (!this.shadows[i]) this.shadows[i] = lightBender.create(this.document, coords, light, tree);
        lightBender.place(this.shadows[i], coords);
      }
    } catch (error) {
      this.shadowFailed = true;
      this.clearShadow();
      console.warn(MODULE_ID + " | Local shadow unavailable", error);
    }
  }

  clearShadow() {
    lightBender.finishClosing(this);
    for (const entry of this.shadows.splice(0)) lightBender.release(entry);
  }

  applyState(open, animate = true) {
    if (this._destroyed || this.cfg.broken) return;
    const closing = this.open === true && !open;
    this.open = open;
    lightBender.stop(this);
    this.clearShadow();
    this.shadowFailed = false;
    this.shadowLight = lightBender.getSourceLightData(this.document);
    const targets = this.getTargets(open);
    const duration = animate ? Math.max(0, this.cfg.duration) : 0;
    if (!duration) {
      for (const target of targets) {
        const c = target.panel.container;
        c.position.set(target.x, target.y);
        c.rotation = target.rotation;
        c.alpha = target.alpha;
        c.scale.set(target.scale);
      }
      this.syncShadow(false, open);
      return;
    }

    const starts = targets.map(({panel: {container: c}}) => ({
      x: c.x, y: c.y, rotation: c.rotation, alpha: c.alpha, scale: c.scale.x
    }));
    // Install the initial blocker before v11 processes the door-state change.
    this.syncShadow(true, open);
    if (closing && this.shadows.some(entry => entry.indexed)) {
      lightBender.beginClosing(this);
    }
    let last = performance.now(), progress = 0;
    lightBender.animate(this, now => {
      const configured = this.preview ? this.cfg.duration : duration;
      const durationMs = closing && configured > 0 ? CLOSING_DURATION_MS : configured;
      progress += Math.max(0, now - last) / Math.max(1, durationMs);
      last = Math.max(last, now);
      const moving = progress < 1;
      const t = easeDoor(Math.min(1, progress));
      for (let i = 0; i < targets.length; i++) {
        const target = targets[i], from = starts[i], c = target.panel.container;
        c.position.set(lerp(from.x, target.x, t), lerp(from.y, target.y, t));
        c.rotation = lerpAngle(from.rotation, target.rotation, t);
        c.alpha = lerp(from.alpha, target.alpha, t);
        c.scale.set(lerp(from.scale, target.scale, t));
      }
      this.syncShadow(moving, open);
      return moving;
    });
  }

  getPanelSegment(panel, frame) {
    if (!panel || !frame) return null;

    const scale = Math.abs(frame.scale || 1);
    const width = panel.width * scale * this.cfg.scaleX / 100;
    const left = -panel.anchorX * width;
    const right = (1 - panel.anchorX) * width;
    const cos = Math.cos(frame.rotation);
    const sin = Math.sin(frame.rotation);

    const x0 = frame.x + this.cfg.offsetX + (cos * left);
    const y0 = frame.y + this.cfg.offsetY + (sin * left);
    const x1 = frame.x + this.cfg.offsetX + (cos * right);
    const y1 = frame.y + this.cfg.offsetY + (sin * right);

    if ([x0, y0, x1, y1].every(Number.isFinite) && Math.hypot(x1 - x0, y1 - y0) > 1) {
      return [x0, y0, x1, y1];
    }

    return null;
  }

  getFrameSegments(frames) {
    const segments = [];

    for (const frame of frames) {
      const segment = this.getPanelSegment(frame.panel, frame);
      if (segment) segments.push(segment);
    }

    return segments;
  }

  getCurrentSegments() {
    return this.getFrameSegments(this.panels.map((panel) => {
      const container = panel.container;
      if (!container || container.destroyed) return null;

      return {
        panel,
        x: container.x,
        y: container.y,
        rotation: container.rotation,
        scale: container.scale?.x || 1
      };
    }).filter(Boolean));
  }
}

// Test both the old and new segments against the previous illuminated area.
// The old segment may be the very edge hiding the area about to be revealed.
// Vision LOS extends beyond darkvision range, unlike a lamp's finite radius.
function touchesSource(source, {c: [x, y, x1, y1], height}, vision) {
  // Match Wall Height's inclusion check only when its source bounds are known.
  if (height && source.object) {
    const {b, t} = source.object;
    if (Number.isFinite(b) && Number.isFinite(t) &&
        (b < (height.bottom ?? -Infinity) || t > (height.top ?? Infinity))) return false;
  }
  const dx = x1 - x, dy = y1 - y;
  const length2 = dx * dx + dy * dy;
  if (!length2) return true;
  if (!vision && Number.isFinite(source.radius)) {
    const t = Math.max(0, Math.min(1, ((source.x - x) * dx + (source.y - y) * dy) / length2));
    if ((x + dx * t - source.x) ** 2 + (y + dy * t - source.y) ** 2 > (source.radius + 2) ** 2) return false;
  }
  const shape = vision ? source.los : source.shape;
  const points = shape?.points;
  if (!points || points.length < 6 || !shape.contains) return true;
  if (shape.contains(x, y) || shape.contains(x1, y1)) return true;

  // A segment can cross a narrow beam with both ends outside. Clip each
  // polygon edge to a 2 px strip around the leaf, allowing for v11 rounding.
  const pad = 2 * Math.sqrt(length2);
  let u = (points[0] - x) * dx + (points[1] - y) * dy;
  let v = (points[0] - x) * dy - (points[1] - y) * dx;
  for (let i = points.length - 2; i >= 0; i -= 2) {
    const ax = points[i] - x, ay = points[i + 1] - y;
    const a = ax * dx + ay * dy, b = ax * dy - ay * dx;
    if (Math.min(a, u) <= length2 + pad && Math.max(a, u) >= -pad &&
        Math.min(b, v) <= pad && Math.max(b, v) >= -pad) {
      const t = a === u ? 0 : Math.max(0, Math.min(1, (-pad - a) / (u - a)));
      const s = a === u ? 1 : Math.max(0, Math.min(1, (length2 + pad - a) / (u - a)));
      const left = b + t * (v - b), right = b + s * (v - b);
      if (Math.min(left, right) <= pad && Math.max(left, right) >= -pad) return true;
    }
    u = a;
    v = b;
  }
  return false;
}

class AnimatedDoorLightBender {
  constructor() {
    this.active = new Map();
    this.closing = new Set();
    this.dirty = [];
    this.ignoredSourceUpdates = new Set();
  }

  normalizeLightData(source, document = null) {
    const sight = Number(source?.sight ?? document?.sight ?? 0);
    const light = Number(source?.light ?? document?.light ?? sight ?? 0);
    const dir = Number(source?.dir ?? document?.dir ?? 0);

    return {
      sight: Number.isFinite(sight) ? sight : 0,
      light: Number.isFinite(light) ? light : 0,
      dir: Number.isFinite(dir) ? dir : 0
    };
  }

  hasBlockingLight(data) {
    return Number(data?.sight ?? 0) !== 0 || Number(data?.light ?? 0) !== 0;
  }

  getSourceLightData(document) {
    const flagged = getClosingLightRestore(document);
    return this.normalizeLightData(flagged ?? document, document);
  }

  // v11 closes the real wall before the first animation frame. Use the same
  // leaf geometry as opening until the last frame, without editing the document.
  installClosingFilters() {
    if (this.filterInstalled) return;
    const backends = CONFIG.Canvas?.polygonBackends;
    const closing = this.closing;
    for (const backend of new Set([backends?.light, backends?.sight])) {
      const getWalls = backend?.prototype?._getWalls;
      if (typeof getWalls !== "function") continue;
      backend.prototype._getWalls = function (...args) {
        const walls = getWalls.apply(this, args);
        if (closing.size && (this.config.type === "light" || this.config.type === "sight")) {
          for (const wall of closing) walls.delete(wall);
        }
        return walls;
      };
      this.filterInstalled = true;
    }

    // Levels also queries the wall index directly for 3D token visibility.
    const handler = CONFIG.Levels?.handlers?.SightHandler;
    const ignore = handler?.shouldIgnoreWall;
    if (this.filterInstalled && typeof ignore === "function") {
      handler.shouldIgnoreWall = function (wall, type, ...args) {
        if ((type === 0 || type === 3) && closing.has(wall)) return true;
        return ignore.call(this, wall, type, ...args);
      };
    }
  }

  beginClosing(overlay) {
    if (!this.filterInstalled || overlay.preview) return;
    const wall = overlay.document.object;
    if (!wall || wall.scene !== canvas.scene || wall.isOpen) return;
    overlay.closingWall = wall;
    this.closing.add(wall);
    this.markDirty(wall);
  }

  finishClosing(overlay) {
    const wall = overlay.closingWall;
    if (!wall) return;
    overlay.closingWall = null;
    this.closing.delete(wall);
    // The real doorway can be wider than, or offset from, the artwork.
    // Recheck lamps touching it even if the last moving segment missed them.
    this.markDirty(wall);
  }

  // One update before Foundry consumes PERCEPTION flags, independent of how
  // many doors are moving. No network writes or idle ticker callbacks.
  schedule() {
    if (this.tick) return;
    this.ticker = canvas?.app?.ticker;
    this.tick = () => {
      this.raf = null;
      if (!canvas?.ready || this.scene !== canvas.scene) return this.stopAll();
      const now = performance.now();
      this.running = true;
      try {
        for (const [overlay, step] of this.active) {
          try {
            if (overlay._destroyed || !step(now)) this.active.delete(overlay);
          } catch (error) {
            this.active.delete(overlay);
            overlay.clearShadow();
            console.warn(MODULE_ID + " | Door animation stopped", error);
          }
        }
        this.flush();
      } catch (error) {
        console.warn(MODULE_ID + " | Shadow refresh failed", error);
        this.fullRefresh();
      } finally {
        this.running = false;
        if (!this.active.size && !this.dirty.length) this.unschedule();
        else if (!this.ticker) this.raf = requestAnimationFrame(this.tick);
      }
    };
    this.scene = canvas.scene;
    if (this.ticker) this.ticker.add(this.tick, undefined, (PIXI.UPDATE_PRIORITY.PERCEPTION ?? 2) + 1);
    else this.raf = requestAnimationFrame(this.tick);
  }

  unschedule() {
    if (this.tick && this.ticker) this.ticker.remove(this.tick);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.tick = this.raf = this.ticker = this.scene = null;
  }

  animate(overlay, step) {
    this.active.set(overlay, step);
    this.schedule();
  }

  stop(overlay) {
    this.active.delete(overlay);
  }

  markDirty(wall) {
    if (!canvas?.ready || wall.scene !== canvas.scene) return;
    const {c, light, sight} = wall.document;
    const height = game.modules.get("wall-height")?.active && canvas.scene.flags?.["wall-height"]?.advancedVision !== false
      ? wall.document.flags["wall-height"] : null;
    this.dirty.push({c: c.slice(), light, sight, height});
    if (!this.running) this.schedule();
  }

  create(document, coords, light, tree) {
    const data = this.wallDataForSegment(document, coords, light);
    data._id = foundry.utils.randomID();
    if (document.threshold) data.threshold = foundry.utils.deepClone(document.threshold);
    const cls = getDocumentClass("Wall");
    const wall = new Wall(new cls(data, {parent: canvas.scene}));
    return {tree, wall, indexed: null};
  }

  detach(entry) {
    const {wall, indexed, tree} = entry;
    if (indexed) this.markDirty(wall);
    // v11 keeps the current leaf set on each inserted rectangle, including
    // after a node split. Removing at the root would visit the entire tree.
    if (indexed?.n?.size) {
      for (const node of indexed.n) node.remove(wall);
    } else if (indexed) tree.remove(wall);
    entry.indexed = null;
    for (const other of wall.intersectsWith.keys()) other.intersectsWith.delete(wall);
    wall.intersectsWith.clear();
  }

  place(entry, coords) {
    const {wall, tree} = entry;
    if (entry.indexed && sameCoords(coords, wall.document.c)) return;
    this.detach(entry);
    if (coords[0] === coords[2] && coords[1] === coords[3]) return;

    // Only the unsaved shadow is mutable. Refresh v11's two vertex caches
    // without calling Wall._onUpdate (which rebuilds the entire scene).
    if (!sameCoords(coords, wall.document.c)) {
      const Vertex = wall.A.constructor;
      wall.document.c.splice(0, 4, ...coords);
      wall.vertices.a = new Vertex(coords[0], coords[1]);
      wall.vertices.b = new Vertex(coords[2], coords[3]);
      wall.wallKeys.clear();
      wall.wallKeys.add(wall.A.key).add(wall.B.key);
    }
    const bounds = wall.bounds;
    for (const other of tree.getObjects(bounds.clone().pad(1))) wall._identifyIntersectionsWith(other);
    const {outerBounds, innerBounds} = canvas.walls;
    for (const other of outerBounds) wall._identifyIntersectionsWith(other);
    if (innerBounds !== outerBounds) for (const other of innerBounds) wall._identifyIntersectionsWith(other);
    entry.indexed = {t: wall, r: bounds};
    tree.insert(entry.indexed);
    this.markDirty(wall);
  }

  release(entry) {
    this.detach(entry);
    entry.wall.destroy();
  }

  fullRefresh() {
    this.dirty.length = 0;
    canvas.perception?.update({initializeLighting: true, initializeVision: true});
  }

  flush() {
    if (!this.dirty.length) return;
    const changes = this.dirty.splice(0);
    const effects = canvas.effects, perception = canvas.perception;
    if (!effects?.lightSources || !effects?.visionSources) return this.fullRefresh();
    const flags = perception.renderFlags;
    let changed = false;
    for (const type of ["light", "sight"]) {
      const vision = type === "sight";
      if (flags?.has(vision ? "initializeVision" : "initializeLighting")) continue;
      const segments = changes.filter(s => s[type]);
      if (!segments.length) continue;
      const sources = vision ? effects.visionSources : effects.lightSources;
      // Some source providers remove and re-add entries during an update.
      for (const source of Array.from(sources.values())) {
        if (source.disabled || source.active === false || source.data?.walls === false || source === effects.globalLightSource) continue;
        if (!segments.some(segment => touchesSource(source, segment, vision))) continue;
        const obj = source.object;
        const update = vision ? obj?.updateVisionSource : obj?.updateLightSource ?? obj?.updateSource;
        if (typeof update !== "function") return this.fullRefresh();
        update.call(obj, {defer: true});
        changed = true;
      }
    }
    // v11 re-triangulates the existing meshes in place. Only the visibility
    // mask needs a redraw, not the full lighting, sound and roof pipelines.
    if (changed && effects.visibility?.tokenVision !== false) perception.update({refreshVision: true});
  }

  shouldIgnoreSourceWallUpdate(document, changes = {}) {
    if (!this.ignoredSourceUpdates.has(document?.id)) return false;
    return !Object.prototype.hasOwnProperty.call(changes, "ds");
  }

  markSourceUpdateIgnored(sourceId) {
    if (!sourceId) return;
    this.ignoredSourceUpdates.add(sourceId);
    setTimeout(() => this.ignoredSourceUpdates.delete(sourceId), 500);
  }

  restoreUpdateData(sourceId, restore) {
    const data = this.normalizeLightData(restore);
    const update = {
      _id: sourceId,
      sight: data.sight,
      light: data.light
    };

    for (const id of PACKAGE_IDS) update[`flags.${id}.-=${CLOSING_LIGHT_RESTORE_FLAG}`] = null;
    return update;
  }

  wallDataForSegment(document, segment, lightData = null) {
    const { sight, light, dir } = lightData ?? this.getSourceLightData(document);
    const flags = {
      ...wallHeightFlagsForTemporaryWall(document),
      [MODULE_ID]: {
        temporaryLightWall: true,
        source: document.id
      }
    };

    return {
      c: roundedSegment(segment),
      move: 0,
      sight,
      light,
      sound: 0,
      dir,
      door: doorNone(),
      ds: 0,
      flags
    };
  }

  async cleanupScene() {
    if (!canvas?.scene || !isResponsibleGM()) return;

    const walls = Array.from(canvas.scene.walls ?? []);
    const ids = walls
      .filter((wall) => isTemporaryLightWall(wall))
      .map((wall) => wall.id)
      .filter(Boolean);

    const restoreUpdates = walls
      .filter((wall) => !isTemporaryLightWall(wall))
      .map((wall) => {
        const restore = getClosingLightRestore(wall);
        return restore && wall?.id ? this.restoreUpdateData(wall.id, restore) : null;
      })
      .filter(Boolean);

    if (!ids.length && !restoreUpdates.length) return;

    try {
      for (const update of restoreUpdates) this.markSourceUpdateIgnored(update._id);
      if (restoreUpdates.length) await canvas.scene.updateEmbeddedDocuments("Wall", restoreUpdates, { render: false, diff: false });
      if (ids.length) await canvas.scene.deleteEmbeddedDocuments("Wall", ids, { render: false });
      syncScenePerception();
    } catch (error) {
      debug("Could not clean up temporary light walls", error);
    }
  }

  stopAll() {
    this.active.clear();
    this.closing.clear();
    this.dirty.length = 0;
    this.unschedule();
  }
}

const lightBender = new AnimatedDoorLightBender();

class AnimatedDoorManager {
  constructor() {
    this.container = null;
    this.ownsContainer = false;
    this.doors = new Map();
    this.loading = new Map();
    this.secretHideTimers = new Map();
  }

  getOverlayParent() {
    // Render door artwork in the primary canvas group so Scene foregrounds and
    // wall/roof tiles can naturally occlude it by elevation and sort order.
    const primary = canvas?.primary;
    if (primary && typeof primary.addChild === "function") return primary;

    const wallsLayer = canvas?.walls;
    if (wallsLayer && typeof wallsLayer.addChild === "function") return wallsLayer;

    const candidates = [canvas?.interface, canvas?.primary, canvas?.stage, canvas?.background];
    return candidates.find((parent) => parent && typeof parent.addChild === "function") ?? null;
  }

  usesSharedOverlayParent(parent) {
    return parent && parent === canvas?.primary;
  }

  placeContainerBelowWalls(parent) {
    if (!parent || !this.container) return;

    const wallsLayer = canvas?.walls;

    if (parent === wallsLayer) {
      this.container.zIndex = -100000;
      if ("eventMode" in this.container) this.container.eventMode = "none";
      this.container.interactive = false;
      this.container.interactiveChildren = false;

      if (this.container.parent !== parent) parent.addChildAt(this.container, 0);

      // Some Foundry layers enable PIXI child sorting during redraws.  Give the
      // texture container an extreme low zIndex and then force it back to index
      // 0 so a freshly configured door cannot cover the door-control icon until
      // the first click refreshes the wall.
      try {
        parent.sortableChildren = true;
        if (typeof parent.sortChildren === "function") parent.sortChildren();
        if (typeof parent.setChildIndex === "function" && parent.getChildIndex(this.container) !== 0) {
          parent.setChildIndex(this.container, 0);
        }
      } catch (error) {
        debug("Could not enforce WallsLayer child order", error);
      }
      return;
    }

    if (wallsLayer?.parent === parent && typeof parent.getChildIndex === "function") {
      const wallIndex = parent.getChildIndex(wallsLayer);
      this.container.zIndex = Number(wallsLayer.zIndex ?? 100) - 1;

      if (this.container.parent !== parent) {
        parent.addChildAt(this.container, Math.max(0, wallIndex));
      } else if (typeof parent.setChildIndex === "function") {
        const currentIndex = parent.getChildIndex(this.container);
        const freshWallIndex = parent.getChildIndex(wallsLayer);
        if (currentIndex >= freshWallIndex) parent.setChildIndex(this.container, Math.max(0, freshWallIndex - 1));
      }
      return;
    }

    if (this.container.parent !== parent) parent.addChild(this.container);
  }

  scheduleLayerOrderCheck() {
    const enforce = () => this.ensureContainer();
    enforce();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(enforce);
    setTimeout(enforce, 50);
    setTimeout(enforce, 250);
  }

  ensureContainer() {
    if (!canvas?.ready) return null;

    const parent = this.getOverlayParent();
    if (!parent) return null;

    if (this.usesSharedOverlayParent(parent)) {
      if (this.container && this.ownsContainer && !this.container.destroyed) this.container.destroy({ children: true });
      this.container = parent;
      this.ownsContainer = false;
      parent.sortableChildren = true;
      refreshPrimarySort();
      return parent;
    }

    if (!this.container || !this.ownsContainer || this.container.destroyed) {
      this.container = new PIXI.Container();
      this.container.name = MODULE_ID;
      this.container.sortableChildren = true;
      this.container.zIndex = 0;
      this.container.interactive = false;
      this.container.interactiveChildren = false;
      this.container.eventMode = "none";
      this.ownsContainer = true;
    }

    if (this.container.parent && this.container.parent !== parent) this.container.parent.removeChild(this.container);

    this.placeContainerBelowWalls(parent);

    return this.container;
  }

  clear() {
    for (const timer of this.secretHideTimers.values()) clearTimeout(timer);
    this.secretHideTimers.clear();
    for (const door of this.doors.values()) door.destroy();
    lightBender.stopAll();
    this.doors.clear();
    this.loading.clear();
    if (this.ownsContainer && this.container && !this.container.destroyed) this.container.destroy({ children: true });
    this.container = null;
    this.ownsContainer = false;
    refreshPrimarySort();
  }

  rebuild() {
    this.clear();
    if (!canvas?.ready || !canvas?.scene) return;
    this.ensureContainer();
    for (const wall of canvas.scene.walls) this.refreshWall(wall, { animate: false });
    debug("rebuilt overlays");
  }

  shouldDraw(document, cfg = readDoorConfig(document), { existing = null, animate = false } = {}) {
    if (!canvas?.ready || !document || !isDoorDocument(document) || !getWallCoords(document)) return false;
    return cfg.broken || Boolean(frameArtwork(cfg.frame)) || (cfg.enabled && cfg.animation !== "none" && Boolean(cfg.texture));
  }

  clearSecretHideTimer(id) {
    const timer = this.secretHideTimers.get(id);
    if (timer) clearTimeout(timer);
    this.secretHideTimers.delete(id);
  }

  scheduleSecretHide(document, cfg, animate) {
    const id = document?.id;
    if (!id) return;
    this.clearSecretHideTimer(id);
  }

  async refreshWall(wall, { animate = true } = {}) {
    const document = getWallDocument(wall);
    if (!document?.id) return;
    if (!isCurrentCanvasSceneDocument(document)) return;

    const cfg = readDoorConfig(document);
    const existing = this.doors.get(document.id);
    syncControlLevel(document.object?.doorControl);
    const fallback = resolveDamage(document, cfg);
    if (cfg.broken || existing?.cfg.broken) animate = false;
    if (!this.shouldDraw(document, cfg, { existing, animate })) {
      this.removeWall(document.id);
      return;
    }

    if (existing && existing.cfg.broken === cfg.broken && existing.cfg.enabled === cfg.enabled && existing.cfg.texture === cfg.texture) {
      this.loading.delete(document.id);
      existing.updateDocument(document, cfg);
      existing.applyState(isOpenDocument(document), animate);
      this.scheduleSecretHide(document, cfg, animate);
      if (existing.root.parent !== canvas.primary) this.scheduleLayerOrderCheck();
      return;
    }
    if (existing && existing.cfg.broken !== cfg.broken) this.removeWall(document.id);
    const container = this.ensureContainer();
    if (!container) return;

    const loadId = foundry.utils.randomID();
    this.loading.set(document.id, loadId);
    let texture = await loadDoorTexture(cfg.texture);
    if (!texture && fallback && cfg.texture !== fallback && this.loading.get(document.id) === loadId) {
      cfg.texture = fallback;
      texture = await loadDoorTexture(fallback);
    }
    if (this.loading.get(document.id) !== loadId) return;
    this.loading.delete(document.id);
    if (!isCurrentCanvasSceneDocument(document)) return;

    if (!texture && !frameArtwork(cfg.frame)) {
      this.removeWall(document.id);
      return;
    }

    this.removeWall(document.id);
    const targetOpen = isOpenDocument(document);
    const initialOpen = animate ? !targetOpen : targetOpen;
    const overlay = new AnimatedDoorOverlay(document, cfg, texture, { initialOpen });
    container.addChild(overlay.root);
    if (container === canvas?.primary) refreshPrimarySort();
    this.doors.set(document.id, overlay);
    if (animate) overlay.applyState(targetOpen, true);
    this.scheduleSecretHide(document, cfg, animate);
    this.scheduleLayerOrderCheck();
  }

  removeWall(id) {
    this.clearSecretHideTimer(id);
    const overlay = this.doors.get(id);
    if (overlay) overlay.destroy();
    this.doors.delete(id);
    this.loading.delete(id);
  }

  refreshLevelVisibility() {
    const elevation = this.elevation = activeLevelsElevation();
    for (const overlay of this.doors.values()) overlay.updateLevelVisibility(elevation);
    for (const overlay of previews) overlay.updateLevelVisibility(elevation);
    for (const control of canvas.controls?.doors?.children ?? []) syncControlLevel(control, elevation);
  }
}

const manager = new AnimatedDoorManager();

function flagPath(key) {
  return `flags.${MODULE_ID}.${key}`;
}

function getFieldByKey(form, key) {
  return form?.querySelector?.(`[data-v11ad-key="${key}"]`) ?? null;
}

function readTextField(form, key, fallback = "") {
  const field = getFieldByKey(form, key);
  if (!field) return fallback;
  return String(field.value ?? fallback).trim();
}

function readCheckboxField(form, key, fallback = false) {
  const field = getFieldByKey(form, key);
  if (!field) return fallback;
  return Boolean(field.checked);
}

function getV11ADFormData(form, document = null) {
  const current = document ? readDoorConfig(document) : DEFAULTS;
  const cfg = {
    enabled: true,
    texture: readTextField(form, "texture", current.texture),
    frame: readTextField(form, "frame", current.frame),
    frameWidth: clampNumber(readTextField(form, "frameWidth", current.frameWidth), 10, 300, DEFAULTS.frameWidth),
    frameHeight: clampNumber(readTextField(form, "frameHeight", current.frameHeight), 10, 300, DEFAULTS.frameHeight),
    frameShift: clampNumber(readTextField(form, "frameShift", current.frameShift), -10000, 10000, DEFAULTS.frameShift),
    brokenTexture: readTextField(form, "brokenTexture", current.brokenTexture),
    breakSound: readTextField(form, "breakSound", current.breakSound),
    breakFile: readTextField(form, "breakFile", current.breakFile),
    breakVolume: clampNumber(readTextField(form, "breakVolume", current.breakVolume), 0, 100, DEFAULTS.breakVolume),
    animation: readTextField(form, "animation", current.animation),
    direction: readTextField(form, "direction", current.direction),
    double: readCheckboxField(form, "double", current.double),
    flip: readCheckboxField(form, "flip", current.flip),
    hinge: readTextField(form, "hinge", current.hinge),
    duration: clampNumber(readTextField(form, "duration", current.duration), 0, 10000, DEFAULTS.duration),
    strength: clampNumber(readTextField(form, "strength", current.strength), 0, 3, current.strength),
    refractLight: readCheckboxField(form, "refractLight", current.refractLight),
    offsetX: clampNumber(readTextField(form, "offsetX", current.offsetX), -10000, 10000, DEFAULTS.offsetX),
    offsetY: clampNumber(readTextField(form, "offsetY", current.offsetY), -10000, 10000, DEFAULTS.offsetY),
    scaleX: clampNumber(readTextField(form, "scaleX", current.scaleX), 10, 300, 100),
    scaleY: clampNumber(readTextField(form, "scaleY", current.scaleY), 10, 300, 100)
  };

  if (!DOOR_ANIMATIONS.includes(cfg.animation)) cfg.animation = DEFAULTS.animation;
  if (!DIRECTIONS.includes(cfg.direction)) cfg.direction = DEFAULTS.direction;
  if (cfg.animation === "none") cfg.enabled = false;
  return cfg;
}

function writeV11ADFormData(formData, cfg) {
  for (const [key, value] of Object.entries(cfg)) formData[flagPath(key)] = value;
}

function getFormDoorValue(form, formData, document) {
  const fd = form ? new FormData(form) : null;
  const candidates = [
    fd?.get("door"),
    fd?.get("data.door"),
    formData?.door,
    formData?.["door"],
    formData?.["data.door"],
    document?.door
  ];
  return candidates.find((value) => value !== null && value !== undefined);
}

function isSubmittingAsDoor(form, formData, document) {
  return isDoorFormValue(getFormDoorValue(form, formData, document));
}

function writeWindowFormData(formData, form, document) {
  const value = getFormDoorValue(form, formData, document);
  const windowSelected = Number(value) === WINDOW_FORM_VALUE;
  formData[`flags.${MODULE_ID}.isWindow`] = windowSelected;
  if (windowSelected) {
    formData.door = doorDoor();
    if ("data.door" in formData) formData["data.door"] = doorDoor();
  }
}

async function saveDoorConfigToDocument(document, cfg) {
  if (!document?.update) return;
  const updateData = {};
  writeV11ADFormData(updateData, cfg);
  await document.update(updateData);
}

function getLatestWallDocument(document, id) {
  return document?.parent?.walls?.get?.(id)
    ?? canvas?.scene?.walls?.get?.(id)
    ?? document;
}

function sheetSize() {
  const saved = setting("sheetSize") || {};
  const width = Math.min(Number(saved.width) || 660, innerWidth - 16);
  const height = Math.min(Number(saved.height) || Math.round(innerHeight * 0.92), innerHeight - 24);
  return {width, height};
}

const batchEdits = new WeakMap();
const sheetTargets = new WeakMap();

function captureTargets(app, wall) {
  const saved = sheetTargets.get(app);
  if (saved?.scene === canvas.scene && saved.id === wall.id) return saved.targets;
  const ids = new Set(app.editTargets ?? []);
  const selected = canvas.walls?.controlled ?? [];
  if (ids.size <= 1 && selected.some(item => item.id === wall.id)) {
    for (const item of selected) ids.add(item.id);
  }
  const targets = ids.size > 1 ? [...ids].map(id => canvas.scene.walls.get(id)).filter(Boolean) : [wall];
  sheetTargets.set(app, {scene: canvas.scene, id: wall.id, targets});
  return targets;
}

function mergeDoorEdits(document, values, changed) {
  const cfg = readDoorConfig(document);
  for (const key of changed) cfg[key] = values[key];
  return cfg;
}

function patchWallConfig() {
  const WallConfigClass = typeof WallConfig !== "undefined" ? WallConfig : globalThis.WallConfig;
  if (!WallConfigClass?.prototype || WallConfigClass.prototype._v11adPatched) return;

  const defaultOptions = foundry?.utils?.deepClone
    ? foundry.utils.deepClone(WallConfigClass.defaultOptions ?? {})
    : { ...(WallConfigClass.defaultOptions ?? {}) };

  try {
    Object.defineProperty(WallConfigClass, "defaultOptions", {
      get() {
        const merge = foundry?.utils?.mergeObject;
        const base = merge ? merge({}, defaultOptions, { inplace: false }) : { ...defaultOptions };
        base.resizable = true;
        Object.assign(base, sheetSize());
        return base;
      },
      configurable: true
    });
  } catch (error) {
    debug("Could not patch WallConfig defaultOptions", error);
  }

  // Normalize before any consumer can pass form data to v11's Wall schema.
  const originalGetSubmitData = WallConfigClass.prototype._getSubmitData;
  WallConfigClass.prototype._getSubmitData = function (...args) {
    const formData = originalGetSubmitData.apply(this, args);
    writeWindowFormData(formData, this.form, getWallDocument(this.object));
    return formData;
  };

  const originalUpdateObject = WallConfigClass.prototype._updateObject;
  WallConfigClass.prototype._updateObject = async function patchedAnimatedDoorUpdateObject(event, formData) {
    const document = getWallDocument(this.object);
    const wallId = document?.id;
    const form = this.form;
    const submittingDoor = form && isSubmittingAsDoor(form, formData, document);
    const cfg = submittingDoor
      ? getV11ADFormData(form, document)
      : { ...readDoorConfig(document), enabled: false };

    // Foundry v11 normally copies the entire first wall to all edit targets.
    // For texture-only edits keep each wall's position, height, type and state.
    const batch = batchEdits.get(this);
    if (batch?.changed.size && submittingDoor && !batch.nativeEdit()) {
      const updates = [];
      for (const target of batch.targets) {
        if (!isDoorDocument(target) || !isCurrentCanvasSceneDocument(target) || !canvas.scene.walls.has(target.id)) continue;
        const update = {_id: target.id};
        writeV11ADFormData(update, mergeDoorEdits(target, cfg, batch.changed));
        updates.push(update);
      }
      if (!updates.length) return;
      return canvas.scene.updateEmbeddedDocuments("Wall", updates, {sound: false});
    }

    writeV11ADFormData(formData, cfg);
    writeWindowFormData(formData, form, document);

    const result = await originalUpdateObject.call(this, event, formData);

    if (wallId && !batch) {
      try {
        await saveDoorConfigToDocument(getLatestWallDocument(document, wallId), cfg);
      } catch (error) {
        ui.notifications?.warn?.(RU.saveError);
        console.warn(`${MODULE_ID} | Could not save wall flags`, error);
      }
    }

    return result;
  };

  WallConfigClass.prototype._v11adPatched = true;
}

function ensureResizableWallConfig(app, $html) {
  const $window = app?.element?.length ? app.element : $html.closest(".app.window-app");
  if (!$window?.length) return;

  const firstRender = !$window.hasClass("v11ad-resizable-window");
  $window.addClass("v11ad-resizable-window uad-window");
  app.options.resizable = true;
  // Reassert numeric dimensions even if an asynchronous sheet extension sets
  // options.height to "auto" before calling setPosition() with no arguments.
  if (!app._uadSized) {
    app._uadSized = true;
    const position = app.setPosition.bind(app);
    let height = sheetSize().height;
    const resize = app._onResize.bind(app);
    app._onResize = event => {
      const {offsetWidth: width, offsetHeight: height} = app.element[0];
      if (width && height && !app._minimized) game.settings.set(MODULE_ID, "sheetSize", {width, height});
      return resize(event);
    };
    app.setPosition = (options = {}) => {
      const next = boundResize(app, options);
      if (Number.isFinite(next.height)) {
        height = Math.clamped(next.height, Math.min(410, innerHeight - 24), innerHeight - 24);
        next.height = height;
        app.element[0].style.setProperty("--uad-sheet-height", height + "px");
      } else {
        // Moving and adding tags must not trigger Foundry's auto-height pass.
        delete next.height;
      }
      app.options.height = height;
      return position(next);
    };
  }
  if (firstRender) {
    const size = sheetSize();
    const scale = app.position.scale || 1;
    const width = Math.min(size.width, Math.floor((innerWidth - 16) / scale));
    const height = Math.min(size.height, Math.floor((innerHeight - 24) / scale));
    // v11 can override top/left while resizing a previously off-screen sheet.
    app.setPosition({width, height, left: 0, top: 0});
    app.setPosition({left: (innerWidth - width * scale) / 2, top: (innerHeight - height * scale) / 2});
  }
}

function selected(value, expected) {
  return value === expected ? "selected" : "";
}

function checked(value) {
  return value ? "checked" : "";
}

function dtypeForKey(key) {
  if (["enabled", "double", "flip", "refractLight"].includes(key)) return "Boolean";
  if (typeof DEFAULTS[key] === "number") return "Number";
  return "String";
}

function inputAttrs(key) {
  return `name="${flagPath(key)}" data-v11ad-key="${key}" data-dtype="${dtypeForKey(key)}"`;
}

function findDoorFields($html) {
  let $fields = $html.find('[name="door"], [name="data.door"]');
  if ($html.is?.('[name="door"], [name="data.door"]')) $fields = $fields.add($html);

  if (!$fields.length) {
    $html.find("select").each((_, element) => {
      const $element = $(element);
      const label = $element.closest(".form-group").find("label").text().trim().toLowerCase();
      const hasDoorValue = Array.from(element.options ?? []).some((option) => isDoorFormValue(option.value));
      if (hasDoorValue && (label.includes("двер") || label.includes("door"))) $fields = $fields.add($element);
    });
  }

  return $fields;
}

function getCurrentDoorFieldValue($fields, document) {
  if ($fields?.length) {
    const value = $fields.first().val();
    if (value !== undefined && value !== null) return value;
  }
  return document?.door;
}

const editors = new Map();
const previews = new Set();
const hidingWalls = new Set();
const hiddenGraphics = new Map();

function hideWallLines(app, hide) {
  // Keep the layer in PIXI's hit-test tree. Disabling renderable also
  // disables pointer handling on the selected wall children.
  if (hide) {
    hidingWalls.add(app);
    const walls = canvas?.walls;
    for (const graphic of [walls?.objects, walls?.preview, walls?.chain]) {
      if (!graphic || graphic.destroyed || hiddenGraphics.has(graphic)) continue;
      hiddenGraphics.set(graphic, graphic.alpha);
      graphic.alpha = 0;
    }
  } else if (hidingWalls.delete(app) && !hidingWalls.size) {
    for (const [graphic, alpha] of hiddenGraphics) {
      if (!graphic.destroyed) graphic.alpha = alpha;
    }
    hiddenGraphics.clear();
  }
}

function attachEditor(app, wall, block, doors, html) {
  const input = block.find('[data-v11ad-key="texture"]');
  const damage = block.find('[data-v11ad-key="brokenTexture"]');
  const thumbnail = block.find(".uad-damage-thumb");
  const frameInput = block.find('[data-v11ad-key="frame"]');
  const showFrame = () => {
    const item = frameArtwork(frameInput.val());
    block.find(".uad-frame-thumb").toggle(!!item).attr("src", item ? frameInput.val() : null);
    block.find(".uad-frame-name").text(item ? item.name : "Без проёма");
    block.find(".uad-frame-controls").toggle(!!item);
  };
  frameInput.on("change", showFrame);
  showFrame();
  block.find(".uad-frame-clear").on("click", () => frameInput.val("").trigger("change"));
  const sound = block.find('[data-v11ad-key="breakSound"]');
  const file = block.find('[data-v11ad-key="breakFile"]');
  const doorSound = html.find('[name="doorSound"]');
  const listen = block.find(".uad-listen");
  function showHinge() {
    const singleSwing = getFieldByKey(block[0], "animation").value === "swing" && !getFieldByKey(block[0], "double").checked;
    block.find(".uad-hinge").toggle(singleSwing);
  }
  showHinge();
  function showBreakSound() {
    const cfg = getV11ADFormData(block[0], wall);
    const material = breakMaterial(cfg, doorSound.val());
    sound.find('[value="auto"]').text("Автоподбор: " + BREAK_SOUNDS[material]);
    block.find(".uad-sound-file").toggle(cfg.breakSound === "custom");
    listen.prop("disabled", !cfg.breakVolume || cfg.breakSound === "none" || (cfg.breakSound === "custom" && !cfg.breakFile));
  }
  showBreakSound();
  doorSound.on("change.uadBreak", showBreakSound);
  listen.on("click", () => playBreakSound(getV11ADFormData(block[0], wall), doorSound.val()));
  block.find(".uad-audio-picker").on("click", () => {
    new FilePicker({type: "audio", current: file.val(), callback: path => file.val(path).trigger("change")}).render(true);
  });
  function showDamage() {
    const path = damage.val().trim() || automaticDamage(input.val().trim());
    thumbnail.attr({src: path, title: brokenArtwork(path)?.name ?? path});
  }
  showDamage();
  const play = block.find(".uad-play");
  const hideLines = block.find(".uad-hide-walls");
  hideLines.on("input change", event => {
    event.stopPropagation();
    hideWallLines(app, hideLines.prop("checked") && game.user.isGM && isCurrentCanvasSceneDocument(wall));
    if (event.type === "change" && multi) schedule();
  });
  let picker, frame, timeout, disposed = false;
  const targets = captureTargets(app, wall);
  const multi = targets.length > 1;
  const changed = new Set();
  const slots = targets.map(document => ({document, open: isOpenDocument(document)}));
  const textures = new Map();
  let restart = false;
  let generation = 0;
  let nativeEdit = false;
  if (multi) {
    html.on("input.uadMulti change.uadMulti", ":input", event => {
      if (!block[0].contains(event.target)) nativeEdit = true;
    });
    batchEdits.set(app, {changed, targets, nativeEdit: () => nativeEdit});
  }

  function release(slot) {
    if (slot.hidden && !slot.hidden.destroyed) slot.hidden.renderable = true;
    slot.hidden = null;
    if (slot.overlay) {
      previews.delete(slot.overlay);
      slot.overlay.destroy();
      slot.overlay = null;
    }
  }

  function reset() {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    frame = null;
    generation++;
    for (const slot of slots) release(slot);
  }

  function draw(slot, cfg, texture, animate) {
    const {document, open} = slot;
    const overlay = slot.overlay;
    if (!overlay || overlay.cfg.texture !== cfg.texture || overlay.cfg.broken !== cfg.broken) {
      const parent = manager.ensureContainer();
      if (!parent) return;
      release(slot);
      slot.overlay = new AnimatedDoorOverlay(document, cfg, texture, {initialOpen: animate ? !open : open, preview: true});
      previews.add(slot.overlay);
      parent.addChild(slot.overlay.root);
      if (parent === canvas.primary) refreshPrimarySort();
      const original = manager.doors.get(document.id)?.root;
      if (original?.renderable) {
        slot.hidden = original;
        original.renderable = false;
      }
    } else {
      const previous = overlay.cfg;
      overlay.cfg = cfg;
      overlay.updateTextureOffset();
      const rebuild = previous.frame !== cfg.frame || previous.enabled !== cfg.enabled || previous.double !== cfg.double || previous.flip !== cfg.flip ||
        previous.hinge !== cfg.hinge || previous.animation !== cfg.animation ||
        (cfg.double && previous.scaleX !== cfg.scaleX) ||
        (cfg.broken && (previous.scaleX !== cfg.scaleX || previous.scaleY !== cfg.scaleY || previous.direction !== cfg.direction));
      if (rebuild) overlay.rebuildPanels();
      else {
        overlay.positionFrame();
        for (const {sprite, naturalX, naturalY} of overlay.panels) {
          sprite.scale.set(naturalX * cfg.scaleX / 100, naturalY * cfg.scaleY / 100);
        }
      }
      if (rebuild || previous.direction !== cfg.direction || previous.strength !== cfg.strength ||
          (!animate && overlay.open !== open)) overlay.applyState(open, false);
    }
    if (animate) slot.overlay.applyState(open, true);
  }

  async function render() {
    frame = null;
    if (disposed || !block[0].isConnected || !canvas?.ready || !isCurrentCanvasSceneDocument(wall) ||
        !isDoorFormValue(doors.val())) return reset();
    const values = getV11ADFormData(block[0], wall);
    const request = ++generation;
    const animate = restart;
    restart = false;
    await Promise.all(slots.map(async slot => {
      const {document} = slot;
      if (!isCurrentCanvasSceneDocument(document) || (multi && !isDoorDocument(document) && !nativeEdit)) return release(slot);
      const cfg = multi ? mergeDoorEdits(document, values, changed) : values;
      resolveDamage(document, cfg);
      if ((!cfg.texture || (!cfg.enabled && !cfg.broken)) && !frameArtwork(cfg.frame)) return release(slot);
      if (animate) slot.open = !slot.open;
      let texture = slot.overlay?.cfg.texture === cfg.texture ? slot.overlay.texture : null;
      const original = manager.doors.get(document.id);
      if (!texture && original?.cfg.texture === cfg.texture) texture = original.texture;
      if (!texture && cfg.texture) {
        if (!textures.has(cfg.texture)) textures.set(cfg.texture, loadDoorTexture(cfg.texture));
        texture = await textures.get(cfg.texture);
        if (request !== generation || disposed || !canvas?.ready || !block[0].isConnected ||
            !isCurrentCanvasSceneDocument(document)) return;
        if (!texture && !frameArtwork(cfg.frame)) {
          textures.delete(cfg.texture);
          return release(slot);
        }
      }
      draw(slot, cfg, texture, animate);
    }));
    if (request === generation) play.attr("title", slots[0]?.open ? "Показать закрытие" : "Показать открытие");
  }

  function schedule() {
    if (disposed || frame) return;
    frame = requestAnimationFrame(() => render().catch(error => {
      reset();
      debug("Preview unavailable", error);
    }));
  }

  let customStrength = getPackageFlags(wall).strength != null;
  const ranges = block.find("[data-range]");
  ranges.attr("title", "Двойной щелчок — вернуть значение по умолчанию");
  ranges.each((_, field) => bindRangeDrag(field));
  ranges.on("dblclick", event => {
    event.preventDefault();
    const field = event.currentTarget;
    const key = field.dataset.range;
    field.value = key === "strength" ? defaultStrength(getFieldByKey(block[0], "animation").value) : DEFAULTS[key];
    $(field).trigger("input");
    if (key === "strength") customStrength = false;
  });
  block.on("input change", "[data-range], [data-v11ad-key]", event => {
    const field = event.currentTarget;
    const key = field.dataset.range || field.dataset.v11adKey;
    changed.add(key);
    if (key === "animation") changed.add("enabled");
    if (key === "strength") customStrength = true;
    if (key === "animation" && !customStrength) {
      changed.add("strength");
      block.find('[data-range="strength"], [data-v11ad-key="strength"]').val(defaultStrength(field.value));
    }
    if (field.dataset.range) getFieldByKey(block[0], key).value = field.value;
    else if (field.type === "number") block.find('[data-range="' + key + '"]').val(field.value);
    if (key === "brokenTexture" || key === "texture") showDamage();
    if (key === "double" || key === "animation") showHinge();
    if (["texture", "brokenTexture", "breakSound", "breakFile", "breakVolume"].includes(key)) showBreakSound();
    if (["refractLight", "brokenTexture", "breakSound", "breakFile", "breakVolume"].includes(key)) return;
    if (key === "texture") {
      clearTimeout(timeout);
      if (event.type === "input") {
        timeout = setTimeout(schedule, 220);
        return;
      }
    }
    if (key === "duration" && event.type === "input" && !slots.some(slot => lightBender.active.has(slot.overlay))) restart = true;
    if (key === "strength") for (const slot of slots) slot.open = true;
    schedule();
  });
  block.find(".uad-auto").on("click", () => damage.val("").trigger("change"));
  block.find(".uad-browse, .uad-damage-browse, .uad-frame-browse").on("click", event => {
    const broken = event.currentTarget.classList.contains("uad-damage-browse");
    const field = broken ? damage[0] : event.currentTarget.classList.contains("uad-frame-browse") ? frameInput[0] : input[0];
    if (picker?.rendered && picker.input === field) return picker.bringToTop();
    if (picker?.rendered) picker.close();
    picker = new DoorCollection(field, broken ? automaticDamage(input.val().trim()) : null);
    picker.render(true);
  });
  play.on("click", () => {
    restart = true;
    schedule();
  });
  html.find('[name="ds"]').on("change.uad", event => {
    for (const slot of slots) slot.open = Number(event.currentTarget.value) === stateOpen();
    reset();
    schedule();
  });
  doors.on("change.uad", () => {
    showBreakSound();
    if (!isDoorFormValue(doors.val())) {
      hideLines.prop("checked", false);
      hideWallLines(app, false);
      reset();
    }
  });
  // Tagger inserts its live fieldset before the submit button, sometimes
  // after this render hook. Move the same node so its hidden field and listeners survive.
  const form = block.closest("form")[0];
  const footer = $(form).children("footer.form-footer")[0];
  const moveTags = () => {
    const tags = footer?.querySelector("fieldset.tagger");
    const content = block.closest(".uad-scroll, .tab[data-tab='basic']")[0];
    if (tags && content) content.append(tags);
  };
  const syncExtensions = () => {
    moveTags();
    // Lock & Key may create a grouped placeholder before Monk's v11 template
    // resolves. Keep its localized link and move its controls into the live tab.
    const nav = form.querySelector(":scope > nav.sheet-tabs");
    const link = nav?.querySelector('a[data-tab="triggers"][data-group="sheet"]');
    const duplicate = nav?.querySelector('a[data-tab="triggers"]:not([data-group])');
    const placeholder = form.querySelector(':scope > .tab[data-tab="triggers"][data-group="sheet"]');
    const triggers = form.querySelector(':scope > .tab.action-sheet[data-tab="triggers"]');
    if (!link || !duplicate || !placeholder || !triggers || placeholder === triggers) return;
    triggers.append(...placeholder.childNodes);
    placeholder.remove();
    duplicate.remove();
  };
  syncExtensions();
  const observer = new MutationObserver(syncExtensions);
  observer.observe(form, {childList: true});
  if (footer) observer.observe(footer, {childList: true});
  editors.set(app, () => {
    hideWallLines(app, false);
    doorSound.off("change.uadBreak", showBreakSound);
    html.off(".uadMulti");
    batchEdits.delete(app);
    observer.disconnect();
    disposed = true;
    reset();
    if (picker?.rendered) picker.close();
    editors.delete(app);
  });
}

// A native track click seeks on pointerdown, before dblclick can cancel it.
// Only commit movement after a drag starts. Keyboard input stays native.
function bindRangeDrag(field) {
  let drag;
  field.style.touchAction = "none";
  field.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || field.disabled) return;
    event.preventDefault();
    field.focus({preventScroll: true});
    field.setPointerCapture(event.pointerId);
    const rect = field.getBoundingClientRect();
    const inset = 7 * rect.width / field.offsetWidth; // v11: 12px thumb + 1px track border
    const width = Math.max(1, rect.width - 2 * inset);
    const min = Number(field.min), span = Number(field.max) - min;
    const left = rect.left + inset;
    const offset = event.clientX - (left + width * (field.valueAsNumber - min) / span);
    drag = {id: event.pointerId, x: event.clientX, left: left + (Math.abs(offset) <= inset ? offset : 0),
      width, min, span, moved: false};
  });
  field.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId || (!drag.moved && Math.abs(event.clientX - drag.x) <= 3)) return;
    drag.moved = true;
    const before = field.value;
    field.valueAsNumber = drag.min + drag.span * (event.clientX - drag.left) / drag.width;
    if (field.value !== before) $(field).trigger("input");
  });
  field.addEventListener("lostpointercapture", event => {
    if (drag?.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if (moved) $(field).trigger("change");
  });
}

function slider(cfg, key, min, max, step, unit, rangeMin = min, rangeMax = max, tick = step) {
  return `<div class="form-group uad-slider">
    <label>${RU[key]}</label>
    <input type="range" aria-label="${RU[key]}" data-range="${key}" min="${rangeMin}" max="${rangeMax}" step="${tick}" value="${cfg[key]}">
    <input type="number" aria-label="${RU[key]}" ${inputAttrs(key)} min="${min}" max="${max}" step="${step}" value="${cfg[key]}">
    <span>${unit}</span>
  </div>`;
}

function renderWallConfig(app, html) {
  const keepHidden = hidingWalls.has(app);
  editors.get(app)?.();
  patchWallConfig();
  const document = getWallDocument(app.object);
  if (!document) return;

  const cfg = readDoorConfig(document);
  const $html = html instanceof jQuery ? html : $(html);
  ensureResizableWallConfig(app, $html);

  $html.find(".v11ad-wall-config").remove();

  const grid = Math.round(canvas?.grid?.size || 100);
  const block = $(`
    <fieldset class="v11ad-wall-config">
      <legend>${RU.title}</legend>

      <div class="form-group">
        <label>${RU.animation}</label>
        <select ${inputAttrs("animation")}>
          <option value="none" ${selected(cfg.animation, "none")}>${RU.none}</option>
          <option value="ascend" ${selected(cfg.animation, "ascend")}>${RU.ascend}</option>
          <option value="descend" ${selected(cfg.animation, "descend")}>${RU.descend}</option>
          <option value="slide" ${selected(cfg.animation, "slide")}>${RU.slide}</option>
          <option value="swing" ${selected(cfg.animation, "swing")}>${RU.swing}</option>
          <option value="swivel" ${selected(cfg.animation, "swivel")}>${RU.swivel}</option>
        </select>
      </div>

      <div class="form-group stacked">
        <label>${RU.texture}</label>
        <div class="v11ad-file-row">
          <button type="button" class="uad-browse"><i class="fas fa-th-large"></i> Коллекция</button>
          <input type="text" ${inputAttrs("texture")} value="${escapeHTML(cfg.texture)}">
          <button type="button" class="v11ad-file-picker" title="${RU.choose}"><i class="fas fa-file-import"></i></button>
        </div>
      </div>

      <div class="form-group stacked">
        <label>Дверной проём</label>
        <div class="v11ad-file-row">
          <input type="hidden" ${inputAttrs("frame")} value="${escapeHTML(cfg.frame)}">
          <button type="button" class="uad-frame-browse" title="Коллекция дверных проёмов FA"><i class="fas fa-th-large"></i> Проёмы FA</button>
          <img class="uad-frame-thumb" alt=""><span class="uad-frame-name"></span>
          <button type="button" class="uad-frame-clear" title="Без проёма" aria-label="Без проёма"><i class="fas fa-times"></i></button>
        </div>
      </div>
      <div class="uad-frame-controls">
        ${slider(cfg, "frameWidth", 10, 300, 1, "%")}
        ${slider(cfg, "frameHeight", 10, 300, 1, "%")}
        ${slider(cfg, "frameShift", -10000, 10000, 1, "пкс", -grid, grid)}
      </div>
      <div class="form-group stacked uad-damage-row">
        <label>После поломки</label>
        <div class="v11ad-file-row">
          <button type="button" class="uad-damage-browse" title="Выбитые двери и обломки FA">
            <img class="uad-damage-thumb" alt=""> Обломки
          </button>
          <input type="text" ${inputAttrs("brokenTexture")} value="${escapeHTML(cfg.brokenTexture)}" placeholder="Автоподбор" aria-label="Текстура после поломки">
          <button type="button" class="uad-auto" title="Вернуть автоподбор"><i class="fas fa-rotate-left"></i></button>
          <button type="button" class="v11ad-file-picker" title="Своя текстура после поломки"><i class="fas fa-file-import"></i></button>
        </div>
      </div>

      <div class="form-group uad-damage-row">
        <label>Звук поломки</label>
        <div class="form-fields">
          <select ${inputAttrs("breakSound")} aria-label="Звук поломки">
            ${Object.entries(BREAK_SOUNDS).map(([key, text]) => `<option value="${key}" ${selected(cfg.breakSound, key)}>${text}</option>`).join("")}
          </select>
          <button type="button" class="uad-listen" title="Прослушать звук поломки" aria-label="Прослушать звук поломки"><i class="fas fa-volume-high"></i></button>
        </div>
      </div>
      <div class="uad-damage-row">
        <div class="v11ad-file-row uad-sound-file">
          <input type="text" ${inputAttrs("breakFile")} value="${escapeHTML(cfg.breakFile)}" placeholder="Путь к аудиофайлу" aria-label="Свой звук поломки">
          <button type="button" class="uad-audio-picker" title="Выбрать аудиофайл"><i class="fas fa-file-import"></i></button>
        </div>
      </div>
      <div class="uad-damage-row">
        ${slider(cfg, "breakVolume", 0, 100, 1, "%")}
      </div>
      <div class="form-group">
        <label>Предпросмотр</label>
        <button type="button" class="uad-play" title="Проверить анимацию"><i class="fas fa-play"></i> Открыть / закрыть</button>
      </div>
      ${game.user.isGM ? `<div class="form-group">
        <label for="uad-hide-walls-${app.appId}">Скрыть стены</label>
        <input type="checkbox" class="uad-hide-walls" id="uad-hide-walls-${app.appId}">
      </div>` : ""}
      ${slider(cfg, "offsetX", -10000, 10000, 1, "пкс", -grid, grid)}
      ${slider(cfg, "offsetY", -10000, 10000, 1, "пкс", -grid, grid)}
      ${slider(cfg, "scaleX", 10, 300, 1, "%")}
      ${slider(cfg, "scaleY", 10, 300, 1, "%")}

      <div class="form-group">
        <label>${RU.flip}</label>
        <input type="checkbox" ${inputAttrs("flip")} value="true" ${checked(cfg.flip)}>
      </div>
      <div class="form-group uad-hinge">
        <label>Петли</label>
        <select ${inputAttrs("hinge")} aria-label="Петли">
          <option value="auto" ${selected(cfg.hinge, "auto")}>Автоподбор</option>
          <option value="start" ${selected(cfg.hinge, "start")}>В начале стены</option>
          <option value="end" ${selected(cfg.hinge, "end")}>В конце стены</option>
        </select>
      </div>

      <div class="form-group">
        <label>${RU.double}</label>
        <input type="checkbox" ${inputAttrs("double")} value="true" ${checked(cfg.double)}>
      </div>

      ${slider(cfg, "duration", 0, 10000, 1, "мс", 0, 10000, 50)}

      <div class="form-group">
        <label>${RU.direction}</label>
        <select ${inputAttrs("direction")}>
          <option value="default" ${selected(cfg.direction, "default")}>${RU.default}</option>
          <option value="reverse" ${selected(cfg.direction, "reverse")}>${RU.reverse}</option>
        </select>
      </div>

      ${slider(cfg, "strength", 0, 3, 0.05, "×")}

      <div class="form-group">
        <label>${RU.refractLight}</label>
        <input type="checkbox" ${inputAttrs("refractLight")} value="true" ${checked(cfg.refractLight)}>
      </div>
    </fieldset>
  `);

  block.find(".v11ad-file-picker").on("click", (event) => {
    event.preventDefault();
    const input = $(event.currentTarget).siblings('input[type="text"]');
    new FilePicker({
      type: input.is('[data-v11ad-key="brokenTexture"]') ? "image" : "imagevideo",
      current: input.val(),
      callback: (path) => input.val(path).trigger("change")
    }).render(true);
  });

  const doorFields = findDoorFields($html);
  doorFields.each((_, element) => {
    if (!element.querySelector(`option[value="${WINDOW_FORM_VALUE}"]`)) {
      element.add(new Option(game.i18n.localize("UAD.Window"), WINDOW_FORM_VALUE));
    }
    if (isWindowDocument(document)) element.value = String(WINDOW_FORM_VALUE);
  });
  const doorGroup = doorFields.first().closest(".form-group");
  if (doorGroup.length) doorGroup.after(block);
  else {
    const $form = $html.is("form") ? $html : $html.find("form").first();
    if ($form.length) $form.append(block);
    else $html.append(block);
  }

  const updateDoorVisibility = () => {
    const visible = isDoorFormValue(getCurrentDoorFieldValue(doorFields, document));
    block.toggle(visible);
    block.find(".uad-damage-row").toggle(Number(doorFields.val()) !== WINDOW_FORM_VALUE);
    block.find(":input").prop("disabled", !visible);
  };

  doorFields.on(`change.${MODULE_ID} input.${MODULE_ID}`, updateDoorVisibility);
  groupSounds($html, doorFields);
  updateDoorVisibility();
  const form = block.closest("form");
  // Preserve direct tab children for Lock & Key and Monk's Active Tile Triggers.
  if (!form.children(".uad-scroll, .tab, .sheet-tabs").length) {
    form.children().not("footer, button[type=submit]").wrapAll('<div class="uad-scroll"></div>');
  }
  attachEditor(app, document, block, doorFields, $html);
  if (keepHidden && game.user.isGM && isCurrentCanvasSceneDocument(document) && isDoorFormValue(doorFields.val())) {
    block.find(".uad-hide-walls").prop("checked", true);
    hideWallLines(app, true);
  }
}

Hooks.once("init", () => {
  registerCoreDoorSounds();
  patchWindowControls();
  game.settings.register(MODULE_ID, "favorites", {scope: "client", config: false, type: Array, default: []});

  game.settings.register(MODULE_ID, "sheetSize", {
    scope: "client", config: false, type: Object, default: {}
  });

  game.settings.register(MODULE_ID, "defaultTexture", {
    name: "Текстура двери по умолчанию",
    hint: "Путь к текстуре, который подставляется в новых анимированных дверях.",
    scope: "world",
    config: true,
    type: String,
    default: ""
  });

  game.settings.register(MODULE_ID, "debug", {
    name: "Отладка дверей",
    hint: "Показывать предупреждения и сообщения в консоли, если текстура не загрузилась.",
    scope: "client",
    config: true,
    type: Boolean,
    default: false
  });

  patchWallConfig();
});

Hooks.once("ready", () => {
  registerCoreDoorSounds();
  patchDoorSounds();
  lightBender.installClosingFilters();

  const module = game.modules.get(MODULE_ID);
  if (module) {
    module.api = {
      refresh: () => manager.rebuild(),
      refreshWall: (wall) => manager.refreshWall(wall),
      manager
    };
  }
});

Hooks.on("renderWallConfig", renderWallConfig);
Hooks.on("closeWallConfig", app => {
  editors.get(app)?.();
  sheetTargets.delete(app);
});

Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user.isGM) return;
  const walls = controls.find(control => control.name === "walls");
  if (!walls) return;
  const doors = sceneDoors();
  walls.tools.push({
    name: "uad-door-light",
    title: "UAD.SceneDoorLight",
    icon: "fas fa-lightbulb",
    toggle: true,
    active: doors.length > 0 && doors.every(wall => readDoorConfig(wall).refractLight),
    onClick: toggleSceneDoorLight
  });
});

Hooks.on("canvasReady", () => {
  lightBender.cleanupScene();
  manager.rebuild();
  manager.refreshLevelVisibility();
  refreshSceneDoorLightTool();
});
Hooks.on("canvasTearDown", () => {
  for (const dispose of editors.values()) dispose();
  manager.clear();
});

Hooks.on("createWall", (document) => {
  if (!isCurrentCanvasSceneDocument(document)) return;
  if (isTemporaryLightWall(document)) return;
  manager.refreshWall(document, { animate: false });
  refreshSceneDoorLightTool();
});
Hooks.on("preUpdateWall", normalizeWindowUpdate);
Hooks.on("updateWall", (document, changes, options = {}) => {
  if (!isCurrentCanvasSceneDocument(document)) return;
  if (isTemporaryLightWall(document)) return;
  const moduleChanges = changes.flags?.[MODULE_ID];
  const damageChanged = Object.hasOwn(moduleChanges ?? {}, "brokenFrom") || Object.hasOwn(changes, flagPath("brokenFrom"));
  if (!damageChanged && lightBender.shouldIgnoreSourceWallUpdate(document, changes)) return;
  const animate = !damageChanged && Object.prototype.hasOwnProperty.call(changes, "ds");
  manager.refreshWall(document, { animate });
  if (damageChanged) {
    syncDamageControl(document.object?.doorControl);
    if (options.uadBreak && isBroken(document)) playBreakSound(readDoorConfig(document), document.doorSound, document);
  }
  if (moduleChanges?.isWindow !== undefined || changes[`flags.${MODULE_ID}.isWindow`] !== undefined) {
    const control = document.object?.doorControl;
    if (control?.icon) control.icon.texture = control._getTexture();
  }
  if (changes.door !== undefined || moduleChanges?.refractLight !== undefined
    || changes[`flags.${MODULE_ID}.refractLight`] !== undefined) refreshSceneDoorLightTool();
});
Hooks.on("deleteWall", (document) => {
  if (!isCurrentCanvasSceneDocument(document)) return;
  if (isTemporaryLightWall(document)) return;
  manager.removeWall(document.id);
  refreshSceneDoorLightTool();
});

Hooks.on("levelsUiChangeLevel", () => manager.refreshLevelVisibility());
Hooks.on("levelsPerspectiveChanged", () => manager.refreshLevelVisibility());
Hooks.on("sightRefresh", () => {
  if (game.modules.get("levels")?.active && manager.elevation !== activeLevelsElevation()) manager.refreshLevelVisibility();
});
Hooks.on("renderLevelsUI", () => manager.refreshLevelVisibility());
Hooks.on("closeLevelsUI", () => manager.refreshLevelVisibility());
Hooks.on("controlToken", () => manager.refreshLevelVisibility());
Hooks.on("updateToken", (document, changes) => {
  if (!isCurrentCanvasSceneDocument(document)) return;
  if (Object.prototype.hasOwnProperty.call(changes ?? {}, "elevation")) manager.refreshLevelVisibility();
});
