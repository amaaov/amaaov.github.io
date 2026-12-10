import { deviceFonts, fontKey, googleFonts, sourceLabels } from "./font-catalogue.js";
import { rememberSuggestion, shuffleSelection, starterSelection } from "./font-sets.js";

const pageSize = 16;

export function fontPicker(root, changed) {
  const input = root.querySelector("#letter-fonts");
  const source = root.querySelector("#font-source");
  const chips = root.querySelector("#font-chips");
  const popup = root.querySelector("#font-suggestions");
  const list = root.querySelector("#font-options");
  const feedback = root.querySelector("#font-feedback");
  const shuffle = root.querySelector("#shuffle-fonts");
  const customFonts = new Map();
  let selected = new Map();
  let initialized = false;
  let selectionRevision = 0;
  let catalogue = deviceFonts;
  let request;
  let loadState;
  let results = [];
  let active = -1;

  function load() {
    return request ??= googleFonts().then(fonts => {
      catalogue = [...fonts.slice(0, 8), ...deviceFonts, ...fonts.slice(8)];
      loadState = "ready";
    }).catch(() => {
      loadState = "failed";
      request = undefined;
    });
  }

  function close() {
    popup.hidden = true;
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function matchesSource(font) {
    return source.value === "all" || source.value === font.source ||
      (source.value === "open" && font.source === "google") ||
      (source.value === "device" && font.source !== "google");
  }

  function renderChips(focusIndex) {
    chips.replaceChildren(...Array.from(selected, ([key, font], index) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `Remove ${font.name}`);
      button.append(font.name);
      const mark = document.createElement("span");
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "×";
      button.append(mark);
      button.addEventListener("click", () => {
        selected.delete(key);
        selectionRevision++;
        renderChips(index);
        changed();
      });
      row.append(button);
      return row;
    }));
    if (focusIndex === undefined) return;
    (chips.children[Math.min(focusIndex, chips.children.length - 1)]?.firstElementChild ?? input).focus();
  }

  function add(fonts, notify = true) {
    let updated = false;
    for (const font of fonts) {
      const key = fontKey(font.name);
      if (selected.has(key)) continue;
      selected.set(key, font);
      if (font.source === "device") customFonts.set(key, font);
      updated = true;
    }
    input.value = "";
    close();
    if (updated) {
      selectionRevision++;
      renderChips();
      if (notify) changed();
    }
  }

  function replace(fonts) {
    selected = new Map(fonts.map(font => [fontKey(font.name), font]));
    selectionRevision++;
    renderChips();
  }

  shuffle.addEventListener("click", async () => {
    const revision = selectionRevision;
    shuffle.disabled = true;
    try {
      await load();
      const available = loadState === "ready" ? catalogue : deviceFonts.filter(font => font.source === "browser");
      const next = await shuffleSelection([...available, ...customFonts.values()], [...selected.values()]);
      if (revision !== selectionRevision) return;
      replace(next);
      rememberSuggestion(next);
      input.value = "";
      close();
      changed();
    } finally {
      shuffle.disabled = false;
    }
  });

  function appendPage() {
    const start = list.children.length;
    for (const [offset, font] of results.slice(start, start + pageSize).entries()) {
      const row = document.createElement("li");
      row.id = `font-option-${start + offset}`;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", "false");
      const name = document.createElement("span");
      name.textContent = font.name;
      const label = document.createElement("small");
      label.textContent = sourceLabels[font.source];
      row.append(name, label);
      row.addEventListener("click", () => add([font]));
      list.append(row);
    }
  }

  function renderOptions() {
    const query = fontKey(input.value);
    const available = catalogue.filter(font => matchesSource(font) && !selected.has(fontKey(font.name)));
    const start = [];
    const includes = [];
    for (const font of available) {
      const name = fontKey(font.name);
      if (name === query) start.unshift(font);
      else if (name.startsWith(query)) start.push(font);
      else if (name.includes(query)) includes.push(font);
    }
    results = [...start, ...includes];
    list.replaceChildren();
    list.scrollTop = 0;
    appendPage();
    active = -1;
    input.removeAttribute("aria-activedescendant");
    input.setAttribute("aria-expanded", String(results.length > 0));
    feedback.textContent = loadState === "failed" ? "Google Fonts list unavailable. Search again to retry." :
      loadState !== "ready" ? "Loading Google Fonts…" : results.length ? "" : "No matching fonts.";
    popup.hidden = false;
  }

  function show() {
    renderOptions();
    if (loadState !== "ready" && !request) load().then(() => {
      if (!popup.hidden) renderOptions();
    });
  }

  async function commit(signal, notify = true) {
    const draft = input.value;
    if (!draft.trim()) return;
    if (loadState !== "ready") await load();
    if (signal?.aborted || input.value !== draft) return;
    const fonts = draft.split(",").map(value => value.trim()).filter(Boolean).map(name => {
      const sameName = catalogue.filter(font => fontKey(font.name) === fontKey(name));
      return sameName.find(matchesSource) ?? sameName[0] ?? { name, source: "device" };
    });
    add(fonts, notify);
  }

  input.addEventListener("focus", show);
  input.addEventListener("input", show);
  input.addEventListener("blur", close);
  source.addEventListener("change", () => { input.focus(); show(); });
  list.addEventListener("mousedown", event => event.preventDefault());
  list.addEventListener("scroll", () => {
    if (list.scrollHeight - list.scrollTop - list.clientHeight < 20) appendPage();
  });
  input.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      close();
    } else if (event.key === "Enter" && (active >= 0 || input.value.trim())) {
      event.preventDefault();
      if (active >= 0) add([results[active]]);
      else commit();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (popup.hidden) show();
      if (!results.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      list.children[active]?.setAttribute("aria-selected", "false");
      active = Math.max(0, Math.min(results.length - 1, active + step));
      while (active >= list.children.length) appendPage();
      const option = list.children[active];
      option.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
  });

  return {
    initialize() {
      if (initialized) return;
      initialized = true;
      replace(starterSelection());
    },
    commit,
    hasDraft: () => Boolean(input.value.trim()),
    selection: () => [...selected.values()],
  };
}
