// Tiny pixel-art sprites as text grids. Each character is one pixel;
// "." is transparent. Easy to edit by hand — and reusable in the game later.

export type Sprite = { palette: Record<string, string>; rows: string[] };

export const leica: Sprite = {
  palette: {
    c: "#bdf3ff", // bubble helmet
    k: "#1a1420", // black ears + mask
    f: "#e8b77d", // fawn fur
    w: "#ffffff",
    p: "#ff7aa8", // tongue
    s: "#5ad1ff", // nanotech suit
    S: "#2a7fbf",
    y: "#ffd23f", // lightning badge
  },
  rows: [
    "....cccccccc....",
    "..cc........cc..",
    ".c.kk......kk.c.",
    ".ckkffffffffkkc.",
    "c.kffffffffffk.c",
    "c..fkwkffkwkf..c",
    "c..fkkkffkkkf..c",
    "c..ffffkkffff..c",
    ".c.fkkkkkkkkf.c.",
    ".c..fkkppkkf..c.",
    "..cc.ffppff.cc..",
    "....ssssssss.ff.",
    "...ssSyssySss.f.",
    "...sSssssssSs...",
    "....ss....ss....",
    "....kk....kk....",
  ],
};

export const felicette: Sprite = {
  palette: {
    c: "#bdf3ff",
    g: "#4a4458", // dark grey fur
    w: "#ffffff",
    e: "#6dff8a", // green eyes
    k: "#0b0a10",
    p: "#ff7aa8",
    s: "#b36bff", // purple suit
    S: "#6b3fbf",
    y: "#ffd23f",
  },
  rows: [
    "....cccccccc....",
    "..cc.g....g.cc..",
    ".c..ggg..ggg..c.",
    ".c.gggggggggg.c.",
    "c..ggekggekgg..c",
    "c..ggeeggeegg..c",
    "c..gggwwwwggg..c",
    "c..ggwwppwwgg..c",
    ".c..gwwwwwwg..c.",
    ".c...gggggg...c.",
    "..cc..wwww..cc..",
    "....ssssssss..g.",
    "...ssSyssySss.g.",
    "...sSssssssSsg..",
    "....ss....ss....",
    "....gg....gg....",
  ],
};

export const jarSquid: Sprite = {
  palette: {
    l: "#9aa4b8", // lid
    L: "#5d6578",
    j: "#cfe8ff", // glass
    o: "#3dff8a", // glowing goo
    q: "#b36bff", // squid
    r: "#ff3355", // angry eyes
    k: "#1a1420",
  },
  rows: [
    "...llllllllll...",
    "...LLLLLLLLLL...",
    "..j..........j..",
    ".j.oooqqqqooo.j.",
    ".joooqqqqqqoooj.",
    ".jooqqqqqqqqooj.",
    ".jooqrkqqrkqooj.",
    ".jooqqqqqqqqooj.",
    ".jooqqkkkkqqooj.",
    ".joooqqqqqqoooj.",
    ".jooqoqooqoqooj.",
    ".joqooqooqooqoj.",
    ".jooooooooooooj.",
    "..jooooooooooj..",
    "...jjjjjjjjjj...",
    "................",
  ],
};

export const drone: Sprite = {
  palette: {
    a: "#ff3355",
    m: "#9aa4b8",
    M: "#5d6578",
    R: "#ff3355",
    r: "#ffd0d8",
    y: "#ffd23f",
    Y: "#ff8a3d",
  },
  rows: [
    ".......a........",
    ".......m........",
    ".....mmmmmm.....",
    "...mmmmmmmmmm...",
    "..mmMMMMMMMMmm..",
    ".mmMMRRRRRRMMmm.",
    ".mmMRRrrrrRRMmm.",
    ".mmMMRRRRRRMMmm.",
    "..mmMMMMMMMMmm..",
    "...mmmmmmmmmm...",
    ".m...mmmmmm...m.",
    ".m....yyyy....m.",
    "......yYYy......",
    ".......YY.......",
    "................",
    "................",
  ],
};

// The boss: same jar shape, angrier colours and a glowing AI core.
export const bossSquid: Sprite = {
  palette: { ...jarSquid.palette, l: "#ffd23f", L: "#b3410e", o: "#ff3355", q: "#7a2bd1", r: "#ffd23f" },
  rows: jarSquid.rows,
};
