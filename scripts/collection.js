import { catalog } from "./catalog.js";
import { brokenCatalog, brokenPairs } from "./broken-catalog.js";
import { frameCatalog } from "./frame-catalog.js";

const moduleId = "universal-animated-doors";
const frameSrc = item => `modules/${moduleId}/textures/frames/${item.id}.webp`;
const frames = new Map(frameCatalog.map(item => [frameSrc(item), item]));
export const frameArtwork = path => frames.get(path);

export const textureBase = "modules/universal-animated-doors/textures/fa/";
const brokenBase = "modules/universal-animated-doors/textures/broken/";
const brokenSrc = id => brokenBase + id + ".webp";
const brokenByPath = new Map(brokenCatalog.map(item => [brokenSrc(item.id), item]));
const doubleWidth = new Set(catalog.filter(item => item.cells === 2).map(item => textureBase + item.id + ".png"));
const materials = new Map(catalog.map(item => [textureBase + item.id + ".png", item.mats]));
export function breakMaterial(cfg, doorSound) {
  const mats = materials.get(cfg.texture) ?? brokenByPath.get(cfg.brokenTexture)?.mats ?? [];
  // Greenhouse leaves have metal frames, but it is the pane that shatters.
  if (mats.includes("Стекло")) return "glass";
  if (mats.includes("Органика")) return "organic";
  const material = mats[0];
  if (material === "Дерево") return "wood";
  if (material === "Камень") return "stone";
  if (material === "Металл") return "steel";
  if (/glass/i.test(doorSound)) return "glass";
  if (/organic/i.test(doorSound)) return "organic";
  if (/stone/i.test(doorSound)) return "stone";
  if (/metal|steel|jail|prison|industrial/i.test(doorSound)) return "steel";
  return "wood";
}
export const brokenArtwork = path => brokenByPath.get(path);
export const needsTwoRemnants = (original, damage) => doubleWidth.has(original) && brokenArtwork(damage)?.cells === 1;
export function automaticDamage(path) {
  const id = path.startsWith(textureBase) ? path.slice(textureBase.length).split(".")[0] : "";
  return brokenSrc(Object.hasOwn(brokenPairs, id) ? brokenPairs[id] : "debris-pile-wood-ashen-a14");
}
const span = n => n + (n === 1 ? " клетка" : " клетки");
const colors = {
  White: "Белый", Wide: "Широкий", Thin: "Узкий",
  Ashen: "Пепельный", Light: "Светлый", Dark: "Тёмный", Walnut: "Орех", Red: "Красный",
  Gray: "Серый", Rusty: "Ржавчина", Black: "Чёрный", Redrock: "Красный камень",
  Earthy: "Землистый", Slate: "Сланец", Sandstone: "Песчаник", Volcanic: "Вулканический",
  Blue: "Синий", Green: "Зелёный", Purple: "Фиолетовый", Brass: "Латунь", Frosty: "Иней", Snowy: "Снег", Night: "Ночь"
};
const woods = {
  Ashen: "Пепельное дерево", Light: "Светлое дерево", Dark: "Тёмное дерево",
  Red: "Красное дерево", Walnut: "Орех", Frosty: "Дерево в инее", Snowy: "Дерево в снегу", Wooden: "Дерево катакомб"
};
const woodType = item => item.name.split(" ").find(word => Object.hasOwn(woods, word));

function caption(item) {
  const tokens = item.name.split(" ");
  const tint = tokens.map(t => colors[t]).filter(Boolean).join(" / ");
  const variant = tokens.filter(t => /^[A-Z]\d*$/.test(t)).join(" ");
  const style = item.damaged ? "Разбитая" : /Double/.test(item.name) ? (/Frame/.test(item.name) ? "Двойной" : "Двойная") : /Curved/.test(item.name) ? "Изогнутая" : "";
  return [style, tint, variant].filter(Boolean).join(" ") || item.name;
}

// v11 otherwise moves the window up when resizing against the bottom edge.
export function boundResize(app, options = {}) {
  const next = { ...options };
  const { top, left, scale } = app.position;
  const zoom = options.scale || scale || 1;
  if (Number.isFinite(top) && !Number.isFinite(next.top) && Number.isFinite(next.height)) {
    next.height = Math.min(next.height, Math.floor((innerHeight - top) / zoom));
  }
  if (Number.isFinite(left) && !Number.isFinite(next.left) && Number.isFinite(next.width)) {
    next.width = Math.min(next.width, Math.floor((innerWidth - left) / zoom));
  }
  return next;
}

export class DoorCollection extends Application {
  setPosition(options) {
    return super.setPosition(boundResize(this, options));
  }

  constructor(input, damageDefault = null) {
    const isFrame = input.dataset.v11adKey === "frame";
    super({
      title: isFrame ? "Дверные проёмы FA" : damageDefault ? "Выбитые двери и обломки FA" : "Коллекция дверей FA", classes: ["uad-collection", "uad-window"],
      width: Math.min(800, innerWidth - 24), height: Math.min(745, innerHeight - 36),
      resizable: true
    });
    this.input = input;
    this.isFrame = isFrame;
    this.damageDefault = damageDefault;
  }

  async _renderInner() {
    return $(`<section class="uad-library">
      <div class="uad-filters">
        <label>Материал<select data-filter="material"><option value="">Все материалы</option></select></label>
        <label>Вид<select data-filter="type"><option value="">Все виды</option></select></label>
        <label>Ширина<select data-filter="size"><option value="">Все размеры</option></select></label>
        <button type="button" title="Сбросить фильтры" aria-label="Сбросить фильтры"><i class="fas fa-rotate-left"></i></button>
      </div>
      <figure><img alt=""><figcaption></figcaption></figure>
      <div class="uad-results"></div>
      <div class="uad-bottom"><button type="button" class="uad-favorites" aria-pressed="false" title="Только избранное"><i class="fas fa-star"></i> Избранное</button><output></output><input type="search" placeholder="Поиск по названию или цвету" aria-label="Поиск"></div>
    </section>`);
  }

  activateListeners(html) {
    super.activateListeners(html);
    const root = html[0].matches(".uad-library") ? html[0] : html[0].querySelector(".uad-library");
    const [material, type, size] = root.querySelectorAll("select");
    const search = root.querySelector("input");
    const results = root.querySelector(".uad-results");
    const preview = root.querySelector("figure");
    const selected = this.input.value || this.damageDefault;
    const entries = this.isFrame ? frameCatalog : this.damageDefault ? brokenCatalog : catalog;
    const src = item => this.isFrame ? frameSrc(item) : this.damageDefault ? brokenSrc(item.id) : textureBase + item.id + ".png";
    const favorites = new Set(game.settings.get(moduleId, "favorites") || []);
    const filter = root.querySelector(".uad-favorites");
    const onlyFavorites = () => filter.getAttribute("aria-pressed") === "true";
    const group = document.createElement("optgroup");
    group.label = "Дерево";
    group.append(new Option("Все деревянные", "Дерево"));
    for (const [key, label] of Object.entries(woods)) {
      if (entries.some(item => woodType(item) === key)) group.append(new Option(label, key));
    }
    material.append(group);
    for (const mat of new Set(entries.flatMap(item => item.mats))) {
      if (mat !== "Дерево") material.add(new Option(mat, mat));
    }
    for (const kind of new Set(entries.map(item => item.category))) type.add(new Option(kind, kind));
    for (const n of new Set(entries.map(item => item.cells))) size.add(new Option(span(n), n));

    const show = item => {
      preview.querySelector("img").src = src(item);
      preview.querySelector("figcaption").textContent = [item.name, item.mats.join(" / "), span(item.cells)].join(" · ");
    };
    const refresh = () => {
      const query = search.value.toLowerCase().replaceAll("ё", "е").trim();
      const items = entries.filter(item =>
        (!onlyFavorites() || favorites.has(src(item))) &&
        (!material.value || item.mats.includes(material.value) || woodType(item) === material.value) &&
        (!type.value || item.category === type.value) &&
        (!size.value || item.cells === Number(size.value)) &&
        (!query || [item.name, item.category, ...item.mats, caption(item)].join(" ").toLowerCase().replaceAll("ё","е").includes(query)));
      results.replaceChildren();
      results.scrollTop = 0;
      root.querySelector("output").textContent = "Текстуры: " + items.length + " / " + entries.length;
      preview.hidden = !items.length;
      if (!items.length) {
        results.textContent = onlyFavorites() ? "В избранном нет подходящих текстур" : "Нет подходящих текстур";
        return;
      }
      show(items.find(item => src(item) === selected) || items[0]);
      const fragment = document.createDocumentFragment();
      let previous, grid;
      for (const item of items) {
        const heading = item.category + " · " + span(item.cells);
        if (previous !== heading) {
          const label = document.createElement("h3");
          label.textContent = heading;
          grid = document.createElement("div");
          grid.className = "uad-grid";
          fragment.append(label, grid);
          previous = heading;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", item.name);
        button.setAttribute("aria-pressed", String(src(item) === selected));
        const icon = new Image();
        icon.alt = "";
        icon.loading = "lazy";
        icon.decoding = "async";
        icon.src = src(item);
        button.append(icon, document.createTextNode(caption(item)));
        button.onmouseenter = button.onfocus = () => show(item);
        button.onclick = () => {
          if (this.input.isConnected) $(this.input).val(src(item)).trigger("change");
          this.close();
        };
        const cell = document.createElement("div");
        cell.className = "uad-entry";
        const star = document.createElement("button");
        star.type = "button";
        star.className = "uad-star";
        const path = src(item);
        const paint = () => {
          const saved = favorites.has(path);
          star.title = saved ? "Убрать из избранного" : "Добавить в избранное";
          star.setAttribute("aria-label", star.title + ": " + item.name);
          star.setAttribute("aria-pressed", String(saved));
          star.innerHTML = saved ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
        };
        paint();
        star.onclick = async () => {
          const next = new Set(game.settings.get(moduleId, "favorites") || []);
          if (favorites.has(path)) next.delete(path);
          else next.add(path);
          await game.settings.set(moduleId, "favorites", [...next]);
          if (next.has(path)) favorites.add(path);
          else favorites.delete(path);
          paint();
          if (onlyFavorites()) refresh();
        };
        cell.append(button, star);
        grid.append(cell);
      }
      results.append(fragment);
    };
    root.querySelector(".uad-filters").onchange = search.oninput = refresh;
    filter.onclick = () => {
      filter.setAttribute("aria-pressed", String(!onlyFavorites()));
      refresh();
    };
    root.querySelector(".uad-filters button").onclick = () => {
      filter.setAttribute("aria-pressed", "false");
      material.value = type.value = size.value = search.value = "";
      refresh();
    };
    refresh();
    results.querySelector('.uad-entry > button:first-child[aria-pressed="true"]')?.scrollIntoView({block:"nearest"});
  }
}

function soundGroup(id) {
  if (/^uadWindow/.test(id)) return "Окна";
  if (/sliding/i.test(id)) return "Раздвижные";
  if (/wood/i.test(id)) return "Деревянные";
  if (/stone/i.test(id)) return "Каменные";
  if (/jail|prison|gate/i.test(id)) return "Решётки и ворота";
  if (/metal|industrial/i.test(id)) return "Металлические";
  if (/futuristic/i.test(id)) return "Футуристические";
  return "Другие";
}

// Keep the original named select and Foundry's native audio preview listener.
export function groupSounds(html, doors) {
  const sound = html.find('[name="doorSound"]')[0];
  if (!sound) return;
  const presets = Array.from(sound.options).filter(o => o.value);
  const fields = sound.closest(".form-fields");
  fields.classList.add("uad-sound-fields");
  const category = document.createElement("select");
  category.setAttribute("aria-label", "Категория звука");
  category.add(new Option("Все двери", ""));
  for (const name of new Set(presets.map(o => soundGroup(o.value)).filter(n => n !== "Окна")))
    category.add(new Option(name, name));
  category.add(new Option("Окна", "Окна"));
  fields.prepend(category);
  const windowMode = () => Number(doors.val()) === 3;
  const initial = sound.value;
  const label = fields.closest(".form-group")?.querySelector("label");
  const soundLabel = () => {
    if (label) label.textContent = category.value === "Окна" ? "Звук окна" : "Звук двери";
  };
  category.value = initial ? soundGroup(initial) : windowMode() ? "Окна" : "";
  const fill = value => {
    soundLabel();
    sound.replaceChildren(new Option("Без звука", ""));
    const groups = new Map();
    for (const option of presets) {
      const group = soundGroup(option.value);
      if (category.value ? group !== category.value : group === "Окна") continue;
      if (!groups.has(group)) {
        const section = document.createElement("optgroup");
        section.label = group;
        groups.set(group, section);
        sound.append(section);
      }
      groups.get(group).append(option);
    }
    sound.value = value;
    if (sound.selectedIndex < 0) sound.selectedIndex = 0;
  };
  fill(initial);
  category.onchange = () => {
    const current = sound.value;
    fill(current);
    if (!sound.value && category.value && sound.options.length > 1) sound.selectedIndex = 1;
    $(sound).trigger("change");
  };
  let wasWindow = windowMode();
  const saved = new Map();
  doors.on("change.uadSound", () => {
    if (windowMode() === wasWindow) return;
    saved.set(wasWindow, [category.value, sound.value]);
    wasWindow = windowMode();
    const [group, value] = saved.get(wasWindow) ?? (wasWindow ? ["Окна","uadWindowWood"] : ["",""]);
    category.value = group;
    fill(value);
    $(sound).trigger("change");
  });
}
