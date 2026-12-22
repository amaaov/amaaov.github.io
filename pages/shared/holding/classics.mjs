export const groups = [
  "1 20",
  "2 31 40 330 13 312 123",
  "3 42 423 441 531 51 522 55500 450 504 60 5241 4413 50505 55050 7131 52512 73131 63141 46131 471231 723141 731241 801 44133 612 9313131 6316131 913131 8040 71701701 (4,2x)(2x,4) (4x,2x) [32]1 41x(4x,3)",
  "4 53 534 345 552 525 633 5551 55550 71 7531 642 6451 7441 7333 5641 6631 55514 (4,4) (4x,4x) (6x,2x) (4,6x)(2x,4) (4,6x)(4x,2) (6x,6x)(2x,2x) (6,4x)(4x,2) [43]23 [33]33 [44]0 [43]1 [54]21 [32]3 [43]41 [33]42 (4,2)(2x,[44x])",
  "5 64 744 645 663 753 91 97531 77722 6662 7733 8444 8642 66661 75751 807 (6x,4x) [54]24",
  "6 75 756 777771 855 774 7777770 (6,6) [33]",
  "7 86 966 975",
  "8 97",
  "9"
].map(row => row.split(" "));

const titles = {
  3: ["Cascade","Каскад","Kaskadi"],
  42: ["Two in one hand","Два в одной руке","Kaksi yhdellä kädellä"],
  51: ["Shower","Душ","Suihku"],
  60: ["Three in one hand","Три в одной руке","Kolme yhdellä kädellä"],
  4: ["Fountain","Фонтан","Suihkulähde"],
  53: ["Half-shower","Полудуш","Puolisuihku"],
  "(4,2x)(2x,4)": ["Box","Коробка","Laatikko"],
  "(4,4)": ["Sync fountain","Синхронный фонтан","Synkroninen suihkulähde"],
  "(4x,4x)": ["Wimpy","Wimpy","Wimpy"],
  "41x(4x,3)": ["Mixed","Смешанный","Sekakuvio"]
};

export function picker(label, digitsOnly=false) {
  const language = ["en","ru","fi"].indexOf(document.documentElement.lang);
  const select = document.createElement("select");
  select.className = "classic";
  select.setAttribute("aria-label",label);
  if (digitsOnly) select.add(new Option(label,""));
  for (const [i,words] of groups.entries()) {
    const group = document.createElement("optgroup");
    group.label = ["Balls","Мячей","Palloja"][language]+" · "+(i+1);
    for (const word of words) {
      if (digitsOnly && !/^\d+$/.test(word)) continue;
      const title = titles[word] ?? (word.length===1 && i>=4 ? titles[i%2 ? 4 : 3] : null);
      const name = title?.[language] ?? (word.includes("[") ? ["Multiplex","Мультиплекс","Multipleksi"][language] : "");
      group.append(new Option(name ? word+" · "+name : word,word));
    }
    select.append(group);
  }
  return select;
}

export function pairedPickers(panels,refresh,restore) {
  const lang = document.documentElement.lang;
  const reset = document.createElement("button");
  reset.id = "reset";
  reset.textContent = ({en:"Restore",ru:"Вернуть",fi:"Palauta"})[lang]+" 3 / 42";
  const picks = panels.map((panel,i)=>{
    const heading = panel.querySelector("h2");
    const select = picker("Siteswap "+(i+1));
    select.value = heading.textContent;
    select.onchange = refresh;
    heading.replaceWith(select);
    return select;
  });
  reset.onclick = () => {
    picks[0].value="3";
    picks[1].value="42";
    restore();
    refresh();
  };
  return {picks,reset};
}
