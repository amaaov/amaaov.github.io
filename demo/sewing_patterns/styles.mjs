// Instrumental sketches. Each family supplies defaults for related arrangements.
export const palette={};
function family(group,defaults,styles) {
  for(const [name,changes] of Object.entries(styles))
    palette[name]={group,pins:{...defaults,...changes}};
}

family("Jazz & improvisation",{tempo:112,swing:.7,color:.9,pace:.7,runs:.6,repeat:.3,attack:.35},{
  Jazz:{},
  "Dark jazz":{tempo:64,half:.9,pace:.1,runs:.2,attack:.1,gaps:.9,sustain:1,ambience:1},
  "Free jazz":{tempo:147,repeat:0,swing:.4,breaks:.8,cross:.8,runs:1,improvise:1,micro:.3},
  "Free improvisation":{tempo:83,repeat:0,swing:0,pace:.2,shift:1,gaps:.8,improvise:1,micro:.8,polytempo:.42},
  Bebop:{tempo:173,runs:1,pace:1,syncopation:.8},
  "Hard bop":{tempo:141,attack:.85,breaks:.3,half:0},
  "Jazz tuba":{tempo:90,repeat:.8,half:.7,cross:1,pace:.45}
});
family("Guitars & hardcore",{tempo:164,attack:.92,swing:0,half:0,color:.15,repeat:.8,ambience:.15},{
  "Midwest emo":{tempo:119,attack:.53,color:.9,syncopation:.8,runs:.9,interlock:1,ambience:.6},
  Screamo:{tempo:171,color:.8,breaks:.8,repeat:.2,noise:.7,improvise:.7},
  "Post-hardcore":{tempo:144,breaks:.7,half:.5,syncopation:.8,shift:.7,noise:.35},
  "Hardcore punk":{tempo:176,breaks:.35,syncopation:0,attack:1,noise:.2},
  Thrashcore:{tempo:180,breaks:1,gaps:.8,runs:.1,noise:.5},
  "Hard rock":{tempo:117,swing:.26,breaks:.12,attack:.78,repeat:1},
  "Thrash metal":{tempo:177,breaks:.95,repeat:1,attack:1,runs:.85,cross:.7,chip:.35},
  "Math rock":{tempo:132,color:.8,interlock:1,shift:1,polytempo:.66},
  "Drone metal":{tempo:60,pace:0,half:1,sustain:1,noise:.5,ambience:1},
  Shoegaze:{tempo:101,sustain:1,color:.9,noise:.3,ambience:1,attack:.4},
  "Post-punk":{tempo:130,syncopation:.8,gaps:.6,repeat:1},
  Punk:{tempo:155,breaks:.25,runs:.2},Rock:{tempo:108,attack:.7,breaks:0}
});
family("Timbre & composition",{tempo:78,attack:.2,sustain:.9,pace:.2,ambience:.8,repeat:.15},{
  "Harsh noise":{noise:1,attack:1,sustain:1,ambience:.2,breaks:.9,gaps:.9},
  "Classical avant-garde":{color:1,pace:.9,improvise:.7,micro:.7,polytempo:.4,shift:1},
  Microtonal:{micro:1,color:.9,interlock:.8},
  Acousmatic:{noise:.7,shift:.9,gaps:1,improvise:.8,micro:.4},
  "Musique concrète":{noise:.8,attack:.9,sustain:0,breaks:1,shift:1},
  Minimalism:{tempo:104,repeat:1,shift:1,interlock:1,sustain:0,ambience:.2},
  "Drone ambient":{tempo:60,sustain:1,pace:0,gaps:1,micro:.15,ambience:1},
  Dreamcore:{half:1,color:1,repeat:.7,swing:.3},
  Baroque:{tempo:122,pace:1,runs:1,interlock:.95,sustain:.15,ambience:.25}
});
family("Interlocking rhythms",{tempo:116,interlock:.9,cross:.8,repeat:.8,syncopation:.7,breaks:.25},{
  Polyrhythm:{cross:1,half:0,breaks:0,swing:0},
  Polytempo:{polytempo:.74,interlock:0,cross:1,swing:0},
  Tribal:{tempo:105,shift:.7,attack:.9,color:0,gaps:.5},
  "Tribal house":{tempo:126,attack:1,repeat:1,breaks:0,half:0},
  "Gong kebyar":{tempo:162,attack:1,runs:1,interlock:1,sustain:0},
  "Shona mbira":{interlock:1,cross:1,shift:1,repeat:1},
  Highlife:{color:.8,runs:.9,cross:.3},
  Afrobeat:{tempo:112,repeat:1,half:0,pace:0,interlock:1},
  "Bossa nova":{tempo:92,color:1,attack:.1,cross:0,swing:0},
  Funk:{attack:1,half:0,breaks:.1,syncopation:1},
  Folk:{tempo:96,attack:.1,syncopation:0,cross:0,runs:.8},
  "Dub reggae":{tempo:72,half:1,ambience:1,pace:.1,cross:0}
});
family("Electronics & trackers",{tempo:128,swing:0,attack:.8,half:0,repeat:1,pace:.25},{
  Retrowave:{tempo:99,color:.9,sustain:.8,chip:.4,ambience:.8},
  Synthwave:{tempo:109,color:.7,runs:.7,chip:.55,syncopation:.5},
  "Computer music":{tempo:92,repeat:.2,micro:.6,chip:.7,polytempo:.7,shift:.9},
  Demoscene:{tempo:150,chip:1,runs:1,interlock:1,shift:.6,breaks:.65},
  Chiptune:{tempo:144,chip:1,gaps:.65,breaks:.3,sustain:0,ambience:0},
  "Modular synth":{tempo:86,polytempo:.3,micro:.4,shift:1,sustain:.8,chip:.3,noise:.3},
  "Deep IDM":{tempo:103,breaks:.8,gaps:.7,polytempo:.52,micro:.3,repeat:.4},
  Glitch:{repeat:.15,gaps:1,breaks:1,noise:.5,chip:.8,attack:1},
  Techno:{breaks:0,syncopation:0,attack:1},
  "Dark techno":{tempo:134,color:0,pace:0,noise:.4,half:.25},
  "Dub techno":{tempo:117,ambience:1,sustain:0,syncopation:.8,pace:.1},
  "Acid house":{tempo:124,chip:.6,syncopation:.85,runs:.9,shift:.8},
  "UK garage":{tempo:134,swing:.92,breaks:.5,gaps:.6,syncopation:1},
  "Trance mexicano":{tempo:146,runs:1,pace:.85,ambience:1,chip:.2},
  "Industrial hardcore":{tempo:173,noise:.8,attack:1,breaks:.55},
  Speedcore:{tempo:180,attack:1,breaks:1,chip:.65,noise:.4},
  Dubstep:{tempo:140,half:1,breaks:.7,attack:1},
  Jungle:{tempo:169,breaks:1,syncopation:.9,repeat:.5},
  "Drum and bass":{tempo:174,breaks:.85,half:.2,color:.3},
  Breakcore:{tempo:180,breaks:1,repeat:0,attack:1,noise:.35,improvise:.65},
  Footwork:{tempo:160,breaks:.8,cross:1,half:1},
  Gqom:{tempo:123,gaps:1,syncopation:1,color:.1}
});

