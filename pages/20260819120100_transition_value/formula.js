const COMMANDS = {
  exists: "∃",
  forall: "∀",
  neg: "¬",
  vee: "∨",
  wedge: "∧",
  lor: "∨",
  land: "∧",
  in: "∈",
  notin: "∉",
  leq: "≤",
  geq: "≥",
  neq: "≠",
  times: "×",
  cdot: "⋅",
  circ: "∘",
  to: "→",
  mapsto: "↦",
  iff: "⇔",
  Rightarrow: "⇒",
  subseteq: "⊆",
  subset: "⊂",
  cup: "∪",
  cap: "∩",
  emptyset: "∅",
  ldots: "…",
  dots: "…",
  quad: "\u2003",
  qquad: "\u2003\u2003",
  sqcup: "⊔",
  bigvee: "∨",
  lnot: "¬",
  colon: ":",
  ge: "≥",
  le: "≤",
  approx: "≈",
  alpha: "α",
  kappa: "κ",
  sigma: "σ",
  pi: "π",
  mu: "μ",
  gamma: "γ",
  theta: "θ",
  omega: "ω",
  ell: "ℓ",
  Delta: "Δ",
  gg: "≫",
  Phi: "Φ",
  Sigma: "Σ",
  infty: "∞",
};

const PREFIX_COMMANDS = new Set(["exists", "forall", "neg", "lnot"]);
const COMPACT_NARY_COMMANDS = new Set(["bigvee"]);

function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function mi(text) {
  return `<mi>${escapeXml(text)}</mi>`;
}

function mn(text) {
  return `<mn>${escapeXml(text)}</mn>`;
}

function mo(text) {
  return `<mo>${escapeXml(text)}</mo>`;
}

function mrow(inner) {
  return `<mrow>${inner}</mrow>`;
}

function tokenize(source) {
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const character = source[index];
    if (character === "\\" && source.startsWith("\\operatorname", index)) {
      const start = source.indexOf("{", index);
      const end = source.indexOf("}", start);
      tokens.push({ type: "operatorname", value: source.slice(start + 1, end).replace(/\\_/g, "_") });
      index = end + 1;
      continue;
    }
    if (character === "\\" && source.startsWith("\\text", index)) {
      const start = source.indexOf("{", index);
      const end = source.indexOf("}", start);
      tokens.push({ type: "text", value: source.slice(start + 1, end) });
      index = end + 1;
      continue;
    }
    if (character === "\\" && source.startsWith("\\mathrm", index)) {
      const start = source.indexOf("{", index);
      const end = source.indexOf("}", start);
      tokens.push({ type: "text", value: source.slice(start + 1, end) });
      index = end + 1;
      continue;
    }
    if (character === "\\" && source.startsWith("\\frac", index)) {
      tokens.push({ type: "frac" });
      index += 5;
      continue;
    }
    if (character === "\\" && source.startsWith("\\boxed", index)) {
      tokens.push({ type: "boxed" });
      index += 6;
      continue;
    }
    if (character === "\\" && source.startsWith("\\xrightarrow", index)) {
      tokens.push({ type: "labelled_arrow" });
      index += 11;
      continue;
    }
    if (character === "\\" && source.startsWith("\\ddot", index)) {
      tokens.push({ type: "ddot" });
      index += 5;
      continue;
    }
    if (character === "\\" && source.startsWith("\\dot", index)) {
      tokens.push({ type: "dot" });
      index += 4;
      continue;
    }
    if (character === "\\" && source.startsWith("\\bar", index)) {
      tokens.push({ type: "bar" });
      index += 4;
      continue;
    }
    if (character === "\\" && source.startsWith("\\overline", index)) {
      tokens.push({ type: "bar" });
      index += 9;
      continue;
    }
    if (character === "\\" && source[index + 1] === ",") {
      tokens.push({ type: "command", value: "quad" });
      index += 2;
      continue;
    }
    if (character === "\\" && (source[index + 1] === "{" || source[index + 1] === "}")) {
      tokens.push({ type: "op", value: source[index + 1] });
      index += 2;
      continue;
    }
    if (character === "\\") {
      index += 1;
      let name = "";
      while (index < source.length && /[A-Za-z]/.test(source[index])) {
        name += source[index];
        index += 1;
      }
      tokens.push({ type: "command", value: name });
      continue;
    }
    if (character === "{") {
      tokens.push({ type: "lbrace" });
      index += 1;
      continue;
    }
    if (character === "}") {
      tokens.push({ type: "rbrace" });
      index += 1;
      continue;
    }
    if (character === "^") {
      tokens.push({ type: "sup" });
      index += 1;
      continue;
    }
    if (character === "_") {
      tokens.push({ type: "sub" });
      index += 1;
      continue;
    }
    if ("=+-*/<>'(),.:;|".includes(character)) {
      tokens.push({ type: "op", value: character === "*" ? "⋅" : character });
      index += 1;
      continue;
    }
    if (character === " ") {
      index += 1;
      continue;
    }
    if (/[0-9]/.test(character)) {
      let value = "";
      while (index < source.length && /[0-9.]/.test(source[index])) {
        value += source[index];
        index += 1;
      }
      tokens.push({ type: "number", value });
      continue;
    }
    tokens.push({ type: "letter", value: character });
    index += 1;
  }
  return tokens;
}

function parseGroup(tokens, cursor) {
  if (tokens[cursor.index]?.type === "lbrace") {
    cursor.index += 1;
    const inner = parseUntil(tokens, cursor, "rbrace");
    cursor.index += 1;
    return mrow(inner);
  }
  return parseAtom(tokens, cursor);
}

function parseAtom(tokens, cursor) {
  const token = tokens[cursor.index];
  if (!token) {
    return "";
  }
  cursor.index += 1;
  if (token.type === "letter") {
    return mi(token.value);
  }
  if (token.type === "number") {
    return mn(token.value);
  }
  if (token.type === "op") {
    return mo(token.value);
  }
  if (token.type === "text" || token.type === "operatorname") {
    return `<mi mathvariant="normal">${escapeXml(token.value)}</mi>`;
  }
  if (token.type === "command") {
    const symbol = COMMANDS[token.value];
    if (symbol) {
      if (/[A-Za-zα-ωΑ-Ω]/.test(symbol)) {
        return mi(symbol);
      }
      if (COMPACT_NARY_COMMANDS.has(token.value)) {
        return `<mo stretchy="false" largeop="false" movablelimits="false">${escapeXml(symbol)}</mo>`;
      }
      if (PREFIX_COMMANDS.has(token.value)) {
        return `<mo form="prefix" stretchy="false" largeop="false" movablelimits="false">${escapeXml(symbol)}</mo>`;
      }
      return mo(symbol);
    }
    if (token.value === "left" || token.value === "right") {
      return "";
    }
    return mi(token.value);
  }
  if (token.type === "frac") {
    const numerator = parseGroup(tokens, cursor);
    const denominator = parseGroup(tokens, cursor);
    return `<mfrac>${numerator}${denominator}</mfrac>`;
  }
  if (token.type === "boxed") {
    const inner = parseGroup(tokens, cursor);
    return `<menclose notation="box">${inner}</menclose>`;
  }
  if (token.type === "labelled_arrow") {
    const label = parseGroup(tokens, cursor);
    return `<mover><mo>→</mo>${label}</mover>`;
  }
  if (token.type === "bar") {
    const inner = parseGroup(tokens, cursor);
    return `<mover>${inner}<mo>¯</mo></mover>`;
  }
  if (token.type === "dot") {
    const inner = parseGroup(tokens, cursor);
    return `<mover>${inner}<mo>˙</mo></mover>`;
  }
  if (token.type === "ddot") {
    const inner = parseGroup(tokens, cursor);
    return `<mover>${inner}<mo>¨</mo></mover>`;
  }
  if (token.type === "lbrace") {
    const inner = parseUntil(tokens, cursor, "rbrace");
    cursor.index += 1;
    return mrow(inner);
  }
  return "";
}

function parseUntil(tokens, cursor, stopType) {
  let body = "";
  while (tokens[cursor.index] && tokens[cursor.index].type !== stopType) {
    body += parseScripted(tokens, cursor);
  }
  return body;
}

function parseScripted(tokens, cursor) {
  let base = parseAtom(tokens, cursor);
  while (tokens[cursor.index] && (tokens[cursor.index].type === "sub" || tokens[cursor.index].type === "sup")) {
    const kind = tokens[cursor.index].type;
    cursor.index += 1;
    const script = parseGroup(tokens, cursor);
    base = kind === "sub" ? `<msub>${mrow(base)}${script}</msub>` : `<msup>${mrow(base)}${script}</msup>`;
  }
  return base;
}

export function latexToMathMl(source, display = false) {
  const tokens = tokenize(source);
  const cursor = { index: 0 };
  const inner = parseUntil(tokens, cursor, "end");
  const displayAttr = display ? ' display="block"' : "";
  return `<math xmlns="http://www.w3.org/1998/Math/MathML"${displayAttr}>${inner}</math>`;
}

export function splitLeadingMathPunctuation(text) {
  const match = text.match(/^([,;:.!?)»”’]+\s*)([\s\S]*)$/u);
  if (!match) {
    return { glued: "", rest: text };
  }
  return { glued: match[1], rest: match[2] };
}

function glueFollowingPunctuation(node) {
  const next = node.nextSibling;
  if (!next || next.nodeType !== 3) {
    return;
  }
  const { glued, rest } = splitLeadingMathPunctuation(next.textContent);
  if (!glued) {
    return;
  }
  node.append(glued);
  if (rest) {
    next.textContent = rest;
  } else {
    next.remove();
  }
}

export function renderLatexElements(root) {
  const nodes = root.querySelectorAll("[data-latex]");
  nodes.forEach((node) => {
    const source = node.getAttribute("data-latex");
    const display = node.tagName === "DIV" || node.getAttribute("data-display") === "block";
    node.innerHTML = latexToMathMl(source, display);
    if (!display) {
      glueFollowingPunctuation(node);
    }
  });
}
