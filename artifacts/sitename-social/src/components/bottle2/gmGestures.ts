// 10 GM jestleri — ismayilin zipindeki 30 kadri 10 ayri ardicilliga bolub,
// her biri qoca kisinin beden/qol/ayaq pozalarini 3-5 kadrdan kecirir.
// Bir jest id-si "gm:X" seklindedir; her birinin oz kadr siyahisi ve suret.
export type GmGesture = { id: string; name: string; desc: string; frames: number[]; ms: number };

export const GM_GESTURES: GmGesture[] = [
  { id: "gm_salam",   name: "Salam",    desc: "əl yellətmə",       frames: [1, 16, 27, 30, 16], ms: 180 },
  { id: "gm_tezim",   name: "Təzim",    desc: "yavaş əyilmə",      frames: [20, 5, 18, 28, 5, 20], ms: 220 },
  { id: "gm_sevinc",  name: "Sevinc",   desc: "sıçrayan rəqs",     frames: [13, 19, 23, 26, 19], ms: 140 },
  { id: "gm_qezeb",   name: "Qəzəb",    desc: "kəskin silkələmə",  frames: [2, 15, 10, 15, 2], ms: 120 },
  { id: "gm_dusunce", name: "Düşüncə",  desc: "başa əl aparma",    frames: [22, 9, 6, 9, 22], ms: 250 },
  { id: "gm_gulus",   name: "Gülüş",    desc: "qarın tutub gülmə", frames: [14, 30, 14, 23, 14], ms: 150 },
  { id: "gm_yuxu",    name: "Yuxu",     desc: "ləng yırğalanma",   frames: [25, 21, 20, 21, 25], ms: 300 },
  { id: "gm_reqs",    name: "Rəqs",     desc: "yan-yana rəqs",     frames: [3, 26, 4, 26, 3], ms: 160 },
  { id: "gm_alqis",   name: "Alqış",    desc: "əl çalma",          frames: [30, 16, 30, 16], ms: 130 },
  { id: "gm_qorxu",   name: "Qorxu",    desc: "titrəmə-qaçış",     frames: [10, 11, 13, 11, 10], ms: 110 },
];

export const GM_BY_ID = new Map(GM_GESTURES.map((gesture) => [gesture.id, gesture]));
export const isGmGesture = (id: string) => id.startsWith("gm_") && GM_BY_ID.has(id);
export const gmFrameSrc = (frame: number) => `/custom/anim/gm/gm${String(frame).padStart(2, "0")}.webp`;
