const defaultNames = ["serif", "sans-serif", "monospace", "cursive"];
const genericNames = [...defaultNames, "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded",
  "math", "fangsong"];

export const sourceLabels = {
  browser: "Browser",
  google: "Google Fonts",
  apple: "macOS",
  open: "Open source · device",
  device: "Device",
};

export const fontKey = name => name.trim().normalize("NFC").toLowerCase();
export const cssFamily = name => genericNames.includes(fontKey(name)) ? fontKey(name) : `"${CSS.escape(name)}"`;

const catalogue = (source, names) => names.map(name => ({ name, source }));
export const defaultFonts = catalogue("browser", defaultNames);

// Installed and downloadable macOS families from https://support.apple.com/en-ke/122869.
const macOS = [
  "American Typewriter", "Apple Chancery", "Apple SD Gothic Neo", "Avenir", "Avenir Next",
  "Avenir Next Condensed", "Baskerville", "Big Caslon", "Bodoni 72", "Bradley Hand", "Chalkboard",
  "Chalkboard SE", "Cochin", "Copperplate", "Didot", "Euphemia UCAS", "Farah", "Futura", "Geneva",
  "Gill Sans", "Gujarati Sangam MN", "Helvetica", "Helvetica Neue", "Hiragino Sans", "Hoefler Text",
  "Iowan Old Style", "Kohinoor Bangla", "Kohinoor Devanagari", "Kokonor", "Lucida Grande", "Luminari",
  "Menlo", "Monaco", "Noteworthy", "Optima", "Palatino", "Papyrus", "Phosphate", "PingFang SC",
  "Rockwell", "Savoye LET", "Seravek", "SignPainter", "Skia", "Snell Roundhand", "Tamil Sangam MN",
  "Telugu Sangam MN", "Thonburi", "Zapfino",
];
const openSource = [
  "Andika", "Charis", "Charis SIL", "Doulos SIL", "DejaVu Sans", "DejaVu Sans Mono", "DejaVu Serif",
  "Fira Code", "FreeMono", "FreeSans", "FreeSerif", "Gentium", "Gentium Plus", "Iosevka", "Liberation Mono",
  "Liberation Sans", "Liberation Serif", "Libertinus Math", "Libertinus Sans", "Libertinus Serif",
  "Linux Libertine", "STIX Two Math", "TeX Gyre Bonum", "TeX Gyre Heros",
  "TeX Gyre Pagella", "TeX Gyre Schola", "TeX Gyre Termes", "Unifont",
];
const otherDevice = [
  "Arial", "Arial Black", "Bahnschrift", "Calibri", "Cambria", "Candara", "Century Gothic",
  "Comic Sans MS", "Consolas", "Constantia", "Courier New", "Franklin Gothic", "Gabriola", "Garamond",
  "Georgia", "Impact", "Segoe Print", "Segoe Script", "Segoe UI", "Tahoma", "Times New Roman",
  "Trebuchet MS", "Verdana",
];

export const deviceFonts = [
  ...catalogue("browser", genericNames), ...catalogue("apple", macOS),
  ...catalogue("open", openSource), ...catalogue("device", otherDevice),
];

export async function googleFonts() {
  const response = await fetch(new URL("./google-fonts.json", import.meta.url), {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Font list unavailable");
  const { families, variants } = await response.json();
  return families.map(name => ({
    name, source: "google", variant: Object.hasOwn(variants, name) ? variants[name] : "",
  }));
}
