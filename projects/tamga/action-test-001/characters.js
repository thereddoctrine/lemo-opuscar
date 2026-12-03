import * as WC from '/styles/woodcut/demo/engine/index.js';
import { part, drawPart, mul, T, R, S, about, put, ap } from '/styles/woodcut/demo/rig.js';
import { clamp, lerp, ss } from '/core/lib.js';

const light = WC.light(-.78, -.59, .20);
const cut = (cp, w = 2.3, dark = false) => ({ cp, w, black: dark, one: true, taper: true });
const dot = (x, y, r, ry = r) => ({ dot: [x, y, r, ry] });
const cloth = (cp, feats, extra = {}) => ({ cp, feats, light, R: 28, sp: 6, halo: 3, ...extra });
const skin = (cp, feats) => cloth(cp, feats, { solid: true, white: true, outline: 2 });
const shoe = cloth([[-12,-12],[7,-13],[10,-1],[19,4],[33,8],[34,13],[26,15],[-14,15],[-17,8]], [
  cut([[-11,8],[6,10],[23,11],[31,10]]), cut([[5,-7],[8,1],[17,5]]),
], { halo: 2, sp: 4 });
const thigh = cloth([[-23,-18],[17,-18],[21,28],[15,67],[11,97],[-14,100],[-23,74],[-26,32]], [
  cut([[-19,13],[-12,44],[-14,69],[-9,88]],3.5), cut([[13,65],[8,80],[10,89]]),
]);
const shin = cloth([[-16,-11],[15,-12],[19,18],[15,39],[10,74],[11,88],[-12,91],[-17,71],[-20,35],[-19,8]], [
  cut([[-13,7],[-12,34],[-8,58],[-8,77]],3.7), cut([[-15,3],[-1,9],[14,5]],2.7),
  cut([[-13,17],[0,22],[12,18]]), cut([[11,54],[4,64],[6,74]],2),
], { sp: 5 });
const upper = cloth([[-22,-18],[3,-23],[23,-9],[25,16],[17,45],[14,66],[-16,70],[-24,45],[-29,12]], [
  cut([[-19,-8],[-16,12],[-10,22],[-6,47],[-10,59]],4), cut([[16,18],[8,33],[10,54]],2.6),
  cut([[-15,52],[-4,57],[10,59]]),
]);
const fore = cloth([[-15,-11],[16,-12],[21,7],[15,24],[13,45],[13,61],[-12,64],[-17,42],[-21,14]], [
  cut([[-14,4],[-7,22],[-11,35],[-7,51]],3.5), cut([[-13,53],[-3,57],[12,53]],3),
  cut([[-13,47],[-2,51],[12,47]],2.5),
]);
const palm = skin([[-10,-6],[7,-8],[10,-2],[9,10],[5,22],[-2,29],[-7,28],[-10,23],[-13,18],[-13,7]], [
  cut([[-7,6],[-1,9],[1,20]],2,true), cut([[-8,16],[-2,20],[0,25]],1.5,true),
]);
const stopPalm = skin([[-10,-6],[8,-6],[10,3],[16,7],[15,11],[8,10],[6,30],[2,34],[-1,34],[-2,30],[-6,32],[-10,29],[-10,24],[-14,24],[-14,19],[-13,7]], [
  cut([[-10,8],[-3,14],[3,15]],2,true), cut([[3,16],[1,22],[1,31]],1.5,true),
  cut([[-5,15],[-6,19],[-6,28]],1.4,true), cut([[-10,16],[-10,24]],1.3,true),
]);
const garments = {
  traveler: {
    coat: cloth([[-13,-140],[16,-137],[43,-112],[43,-77],[27,-42],[24,-11],[37,19],[42,57],[13,64],[-10,76],[-41,69],[-52,57],[-42,19],[-39,-13],[-43,-60],[-48,-99],[-41,-126]], [
      cut([[-34,-112],[-25,-72],[-9,-54],[1,-37]],5), cut([[14,-127],[28,-110],[24,-87],[7,-58],[-7,-30]],4),
      cut([[23,-73],[12,-51],[0,-30],[-3,9],[9,40],[21,62]],3.5),
      cut([[-34,-3],[-26,15],[-28,36],[-41,57]],4.5), cut([[-19,5],[-14,27],[-15,48],[-19,68]],3),
      cut([[14,0],[20,19],[27,43],[28,56]],3), cut([[-43,56],[-23,62],[-9,68],[11,58],[33,53]],2.4),
    ], { sp: 6.5, halo: 4.5 }),
    face: skin([[-22,-186],[-4,-198],[16,-191],[30,-180],[31,-172],[41,-162],[42,-158],[32,-155],[35,-148],[29,-145],[30,-138],[22,-131],[7,-130],[5,-116],[-21,-125],[-17,-145],[-24,-161]], [
      cut([[16,-175],[24,-176],[30,-171]],2.8,true), dot(25,-169,2.2,1.5),
      cut([[34,-159],[28,-157]],1.7,true), cut([[33,-150],[25,-148],[21,-148]],2,true),
      cut([[7,-167],[2,-173],[-5,-169],[-4,-160],[2,-158],[4,-162]],2,true),
      cut([[4,-143],[13,-139],[19,-138]],1.7,true), cut([[-15,-140],[-9,-133],[-2,-132]],2,true),
    ]),
    hat: cloth([[-32,-182],[-29,-202],[-17,-221],[-5,-230],[10,-229],[21,-220],[28,-205],[29,-191],[35,-183],[25,-178],[5,-181],[-15,-175],[-32,-172],[-37,-178]], [
      cut([[-29,-184],[-11,-188],[8,-193],[30,-188]],3.8),
      cut([[-17,-202],[-8,-219],[1,-226]],3.2), cut([[-1,-199],[5,-217],[8,-225]],2.3),
      cut([[-26,-178],[-17,-181],[-11,-180]]), cut([[15,-186],[25,-184],[31,-184]]),
    ], { sp: 4.4, halo: 3.2 }),
  },
  dumrul: {
    coat: cloth([[-23,-144],[10,-144],[33,-139],[49,-119],[53,-96],[39,-61],[30,-20],[34,4],[39,26],[52,65],[17,81],[-1,77],[-28,83],[-56,63],[-49,30],[-44,-12],[-48,-49],[-56,-95],[-54,-123]], [
      cut([[-45,-111],[-36,-83],[-22,-64],[-6,-45]],5),
      cut([[22,-134],[32,-117],[28,-98],[12,-74],[-10,-43],[-17,-19]],5),
      cut([[37,-118],[34,-97],[18,-72],[-3,-43],[-11,-21]],2.2),
      cut([[-29,0],[-42,31],[-42,61]],4), cut([[-16,2],[-20,22],[-21,55],[-26,72]],4),
      cut([[-7,1],[2,16],[4,38],[12,66]],3.5), cut([[20,5],[24,27],[33,46],[39,64]],4),
      cut([[-46,65],[-29,75],[-10,68],[18,72],[39,64]],2.5),
    ], { sp: 7, halo: 4.8 }),
    face: skin([[-26,-188],[-18,-205],[3,-209],[23,-200],[31,-183],[47,-170],[46,-165],[35,-162],[39,-153],[30,-150],[31,-140],[22,-128],[6,-133],[2,-118],[-23,-127],[-21,-150],[-29,-165]], [
      cut([[13,-184],[23,-183],[32,-178]],4,true), dot(25,-174,2.8,1.6),
      cut([[31,-169],[35,-166],[41,-166]],1.6,true),
      cut([[-11,-170],[-10,-181],[-2,-181],[4,-174],[1,-167],[-5,-166]],2.2,true),
      cut([[34,-159],[24,-160],[16,-154],[8,-156]],4.8,true),
      cut([[36,-151],[26,-150],[24,-148]],2.3,true),
    ]),
    hat: cloth([[-39,-183],[-35,-200],[-27,-223],[-18,-238],[-3,-244],[11,-242],[29,-230],[32,-214],[33,-195],[40,-190],[34,-181],[22,-187],[8,-187],[-10,-182],[-28,-176]], [
      cut([[-33,-188],[-19,-192],[0,-198],[21,-195],[36,-188]],4),
      cut([[-22,-209],[-14,-228],[-2,-240]],4), cut([[-7,-204],[3,-223],[7,-239]],3),
      cut([[11,-204],[17,-220],[17,-231]],2.5), cut([[-28,-181],[-14,-187],[-2,-189]],2.8),
    ], { sp: 4.6, halo: 3.5 }),
    beard: cloth([[-22,-166],[-11,-152],[-1,-140],[9,-140],[18,-148],[30,-152],[32,-145],[34,-136],[28,-131],[24,-120],[11,-118],[1,-124],[-10,-123],[-24,-137],[-27,-149]], [
      cut([[-17,-153],[-10,-142],[-2,-135],[4,-126]],2), cut([[12,-127],[17,-135],[22,-143]],2.4),
      cut([[-17,-139],[-11,-133],[-10,-128]],1.7),
    ], { sp: 4, halo: 1.8, R: 13 }),
  },
};
const belt = cloth([[-45,-24],[-27,-18],[-6,-16],[20,-19],[32,-26],[35,-12],[20,-7],[-8,-4],[-30,-7],[-46,-12]], [
  cut([[-41,-19],[-15,-12],[12,-13],[31,-21]],2.8),
  cut([[-5,-16],[6,-18],[10,-12],[6,-7],[-6,-7],[-8,-12],[-5,-16]],3),
], { sp: 4, halo: 3 });

const HIP_HEIGHT = 173, THIGH = 91, SHIN = 85, SOLE = 15;
const joint = (angle, length) => mul(T(0, length), R(angle));
export const pose = {
  walk: { lean: .055, head: -.018, arm: .10, elbow: -.42, wrist: .05, farArm: -.05, farElbow: -.46 },
  halt: { lean: -.04, head: -.06, arm: .13, elbow: -.45, wrist: .06, farArm: -.13, farElbow: -.3 },
  guard: { lean: .02, head: 0, arm: .17, elbow: -.25, wrist: .07, farArm: -.06, farElbow: -.25 },
  prepare: { lean: -.065, head: .025, arm: .28, elbow: -.86, wrist: .1, farArm: -.14, farElbow: -.3 },
  bar: { lean: .045, head: -.035, arm: -1.31, elbow: -.32, wrist: -1.10, farArm: .02, farElbow: -.39 },
};

export function mixPose(a, b, u) {
  return Object.fromEntries(Object.keys(a).map(key => [key, lerp(a[key], b[key], u)]));
}

// As in drawFounder, every joint is the parent matrix for the next.
// Solve angles from the boot contact first, then draw the same fixed-length parts.
function leg(g, root, pivot, ankle, toe, far) {
  const dx = ankle[0] - pivot, dy = ankle[1];
  const d = clamp(Math.hypot(dx, dy), 10, THIGH + SHIN - .01);
  const upperAngle = Math.atan2(-dx, dy) - Math.acos((THIGH ** 2 + d ** 2 - SHIN ** 2) / (2 * THIGH * d));
  const bend = Math.PI - Math.acos((THIGH ** 2 + SHIN ** 2 - d ** 2) / (2 * THIGH * SHIN));
  const upperM = mul(mul(root, T(pivot, 0)), R(upperAngle));
  const lowerM = mul(mul(upperM, T(0, THIGH)), R(bend));
  put(g, upperM, () => drawPart(g, part('tamga.thigh.' + far, { ...thigh, halo: far ? 1 : 2.5, lo: far ? .52 : .36 })));
  put(g, lowerM, () => drawPart(g, part('tamga.shin.' + far, { ...shin, halo: far ? 1.6 : 3 })));
  // Give the boot an independent toe angle in world space. A planted sole stays horizontal.
  put(g, mul(mul(root, T(...ankle)), R(toe)), () => drawPart(g, part('tamga.boot', shoe)));
}

function arm(g, torso, shoulder, a, elbow, wrist, open, far) {
  const upperM = mul(mul(torso, T(...shoulder)), R(a));
  const lowerM = mul(upperM, joint(elbow, 65));
  const handM = mul(lowerM, joint(wrist, 59));
  put(g, upperM, () => drawPart(g, part('tamga.upper.' + far, { ...upper, halo: far ? 1.5 : 3 })));
  put(g, lowerM, () => drawPart(g, part('tamga.fore.' + far, { ...fore, halo: far ? 1.5 : 3 })));
  put(g, handM, () => drawPart(g, open ? part('tamga.palmStop', stopPalm) : part('tamga.palm', palm)));
  return { hand: handM, palm: ap(handM, 0, 12) };
}

export function drawCharacter(g, name, { x, ground, scale, facing, feet, toes = [0,0], bob = 0, p, open = false }) {
  const root = mul(T(x, ground - (HIP_HEIGHT - bob) * scale), S(facing * scale, scale));
  const ankles = feet.map(([fx, lift]) => [(fx - x) / (facing * scale), HIP_HEIGHT - SOLE - bob - lift]);
  const torso = mul(root, about(0, -15, p.lean));
  const kit = garments[name];
  arm(g, torso, [-23,-115], p.farArm, p.farElbow, 0, false, true);
  leg(g, root, -8, ankles[1], toes[1], true);
  leg(g, root, 7, ankles[0], toes[0], false);
  put(g, torso, () => {
    drawPart(g, part(name + '.coat', kit.coat));
    drawPart(g, part('tamga.belt', belt));
  });
  put(g, mul(torso, about(-5,-125,p.head)), () => {
    drawPart(g, part(name + '.face', kit.face));
    if (kit.beard) drawPart(g, part(name + '.beard', kit.beard));
    drawPart(g, part(name + '.börk', kit.hat));
  });
  return arm(g, torso, [25,-113], p.arm, p.elbow, p.wrist, open, false);
}

const STEP = 6.5 / 12;
const contacts = [63, 112, 162, 212, 262, 307, 350];

// The opposing feet alternate one fixed contact and one lifted swing.
// The last swing lands in a shorter stance and the arm phase settles with it.
export function travelerAt(t) {
  const phase = t / STEP;
  const i = Math.min(4, Math.floor(phase));
  const u = clamp(phase - i);
  const stop = ss((t - 2.02) / .58);
  const start = (contacts[i] + contacts[i + 1]) / 2;
  const end = (contacts[i + 1] + contacts[i + 2]) / 2;
  const x = lerp(start, end, i === 4 ? u + u * u * (1 - u) : u);
  const swing = lerp(contacts[i], contacts[i + 2], ss(u));
  const flight = Math.sin(u * Math.PI);
  const settled = t >= STEP * 5;
  const feet = settled ? [[307,0],[350,0]] :
    i % 2 ? [[swing,flight * 25],[contacts[i + 1],0]] : [[contacts[i + 1],0],[swing,flight * 25]];
  const wave = Math.cos(phase * Math.PI) * (1 - stop);
  const p = mixPose(pose.walk, pose.halt, stop);
  p.arm -= .38 * wave;
  p.elbow -= .18 * wave;
  p.farArm += .4 * wave;
  p.farElbow += .17 * wave;
  return { x, p, feet, toes: settled ? [0,0] : i % 2 ? [.32 * flight,0] : [0,.32 * flight], bob: (1 - stop) * (3 - 7 * flight) };
}
