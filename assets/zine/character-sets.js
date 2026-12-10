const presets = [
  ["Numbers", "0123456789 ٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹ ०१२३४५६७८९ 零一二三四五六七八九十"],
  ["Latin letters", "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz ÅÄÖÆØÉÑÇŠŽÞÐŁŒẞ åäöæøéñçšžþðłœß"],
  ["Greek letters", "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ αβγδεζηθικλμνξοπρσςτυφχψω"],
  ["Cyrillic letters", "АБВГҐДЕЁЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ абвгґдеёєжзиіїйклмнопрстуфхцчшщъыьэюя"],
  ["Hebrew letters", "אבגדהוזחטיכךלמםנןסעפףצץקרשת"],
  ["Arabic letters", "ءابتپثجچحخدذرزژسشصضطظعغفقكگلمنهوي"],
  ["Devanagari", "अआइईउऊऋएऐओऔ कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह"],
  ["Hiragana", "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"],
  ["Hangul", "가나다라마바사아자차카타파하"],
  ["Han characters", "日月山水木火土田人中大小雨風鳥馬魚"],
];

let segmenter;
export function graphemes(text) {
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return Array.from(segmenter.segment(text), part => part.segment);
}

export function visibleCharacters(text) {
  return [...new Set(graphemes(text.normalize("NFC")).filter(character =>
    /[\p{L}\p{N}\p{P}\p{S}\p{M}]/u.test(character) &&
    /[^\p{Default_Ignorable_Code_Point}]/u.test(character)))];
}

export function sampleCharacters(characters, count) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError("Enter a whole number above zero.");
  if (count > characters.length) {
    const noun = characters.length === 1 ? "character" : "characters";
    throw new RangeError(`The selection contains only ${characters.length} distinct ${noun}.`);
  }
  const shuffled = [...characters];
  for (let index = 0; index < count; index++) {
    const swap = index + Math.floor(Math.random() * (shuffled.length - index));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled.slice(0, count);
}

const key = character => character.normalize("NFC");

export function addCharacterSets(input, controls) {
  const ranks = new Map();
  const buttons = presets.map(([label, sample], rank) => {
    const members = new Set(graphemes(sample).filter(character => character.trim()).map(key));
    for (const member of members) ranks.set(member, rank);
    const button = document.createElement("button");
    button.type = "button";
    const marker = document.createElement("span");
    marker.setAttribute("aria-hidden", "true");
    button.append(marker, label);
    button.addEventListener("click", () => {
      const enable = button.getAttribute("aria-pressed") !== "true";
      const lines = input.value.split("\n").map(line =>
        graphemes(line).filter(character => !members.has(key(character))).join(""),
      ).filter(line => line.trim());
      if (enable) {
        const next = lines.findIndex(line => graphemes(line).some(character => ranks.get(key(character)) > rank));
        lines.splice(next < 0 ? lines.length : next, 0, sample);
      }
      input.value = lines.join("\n");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    controls.append(button);
    return { button, members: [...members] };
  });

  function updateButtons() {
    const selected = new Set(graphemes(input.value).map(key));
    for (const { button, members } of buttons) {
      const state = members.every(member => selected.has(member)) ? "true" :
        members.some(member => selected.has(member)) ? "mixed" : "false";
      button.setAttribute("aria-pressed", state);
    }
  }

  input.defaultValue = presets.map(([, sample]) => sample).join("\n");
  input.addEventListener("input", updateButtons);
  return updateButtons;
}
