import * as WC from '/styles/woodcut/demo/engine/index.js';
import { Sculpt } from '/styles/woodcut/demo/hands.js';
import { part, drawPart, mul, T, R, S, put, ap } from '/styles/woodcut/demo/rig.js';
import { clamp, lerp, seg, ss } from '/core/lib.js';

const WIDTH = 432, HEIGHT = 222, OX = 153, OY = 112;
const LIGHT = WC.light(-.48, -.62, .62);
const palms = new Map();
const xy = (x,y) => [OX+x, OY+y];

// Hand maquettes use the demo's Sculpt -> woodcutFilter process. Wrist at local (0,0).
function handPlate(curl) {
  if (palms.has(curl)) return palms.get(curl);
  const sculpt = new Sculpt(WIDTH, HEIGHT);
  sculpt.capsule(xy(-53,3), xy(66,-1), 37, 40, { z0: 9, zs: .73 });
  sculpt.blob(...xy(118,0), 78, 58, -.12, { z0: 12, zs: .55, smooth: 15 });
  sculpt.blob(...xy(81,12), 40, 43, -.32, { z0: 15, zs: .71, smooth: 12 });
  const paths = [
    [[151,-38],[196,-46],[228,-49],[246,-43]],
    [[163,-17],[213,-22],[244,-24],[261,-17]],
    [[169,9],[213,6],[241,8],[251,16]],
    [[163,32],[201,32],[225,36],[236,44]],
  ];
  const radii = [[18,15,12,9],[18,15,12,10],[17,14,11,9],[15,12,10,8]];
  for (const [i,points] of paths.entries()) {
    const bent = points.map(([x,y], j) => [x - j*j*curl*3.7, y + curl*j*j*(i-1.5)*1.5]);
    for (let j = 0; j < 3; j++) {
      sculpt.capsule(xy(...bent[j]), xy(...bent[j+1]), radii[i][j], radii[i][j+1],
        { zs:.82, z0:14 + j * curl * 5, smooth: 5 });
    }
    for (let j = 1; j < 3; j++) {
      const [x,y] = bent[j], [nx,ny] = bent[j+1];
      sculpt.creases(...xy(x,y), Math.atan2(ny-y,nx-x), radii[i][j]*1.04, 3, 2.5, 4.2);
    }
  }
  sculpt.capsule(xy(54,-25), xy(83,-63), 26, 20, { z0:15, zs:.65 });
  sculpt.capsule(xy(83,-63), xy(129-curl*10,-68+curl*13), 20, 11, { z0:15, zs:.85 });
  sculpt.creases(...xy(91,-62), 0, 23, 3, 2.4, 4.8);
  sculpt.creases(...xy(109,1), .02, 37, 2, 2.1, 8);
  sculpt.noise(.6, 8);
  const shaded = sculpt.shade(LIGHT, { amb:.16, spec:.18 });
  const g = WC.canvas(WIDTH, HEIGHT)[1];
  const rect = [-OX,-OY,WIDTH,HEIGHT];
  const region = new WC.Region(ctx => ctx.drawImage(shaded,-OX,-OY), { res:2, bbox:[-OX,-OY,WIDTH-OX,HEIGHT-OY] });
  const filtered = WC.woodcutFilter(shaded, { rect, region, res:2, sp:4.1, wmax:4.9, black:.145, white:.94, gamma:1.12, seed:27 });
  // The plate is cached in hand space, so the cuts stay attached to the wrist during the gesture.
  g.translate(OX,OY);
  g.drawImage(shaded,-OX,-OY);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#000';
  g.fillRect(...rect);
  g.globalCompositeOperation = 'source-atop';
  WC.drawStrokes(g, filtered.strokes);
  g.globalCompositeOperation = 'destination-over';
  // A thin, carved separation between hand and the black of the block.
  for (const [x,y] of [[2,0],[-2,0],[0,2],[0,-2]]) {
    g.save(); g.translate(x,y);
    g.filter = 'brightness(0) invert(1)';
    g.drawImage(shaded,-OX,-OY);
    g.restore();
  }
  palms.set(curl,g.canvas);
  return g.canvas;
}

const sleeve = {
  cp:[[-357,-117],[-212,-91],[-109,-67],[-44,-56],[5,-40],[14,-25],[12,29],[-2,41],[-44,47],[-101,57],[-191,81],[-357,119]],
  light:LIGHT, sp:6.5, R:52, halo:4, a0:.15,
  feats:[
    { cp:[[-310,-79],[-233,-61],[-174,-46],[-112,-28],[-39,-25]], w:7, one:true, taper:true },
    { cp:[[-279,57],[-204,43],[-139,25],[-92,21],[-39,30]], w:5.5, one:true, taper:true },
    { cp:[[-244,5],[-204,-4],[-153,-2],[-117,3]], w:4, one:true, taper:true },
    { cp:[[-31,-51],[-25,-23],[-24,9],[-28,39]], w:4, one:true },
    { cp:[[-18,-46],[-13,-20],[-11,9],[-15,40]], w:3.1, one:true },
    ...Array.from({length:7}, (_,i) => ({ cp:[[-28,-38+i*11],[-20,-33+i*11],[-13,-37+i*11]],w:2.1,one:true })),
  ],
};

const coinPlate = part('tamga.akçe', {
  cp:[[-15,-2],[-12,-10],[-4,-15],[6,-14],[12,-10],[15,-3],[13,7],[8,12],[-2,15],[-10,12],[-15,6]],
  solid:true, white:true, halo:2.8, outline:2.1,
  feats:[
    {cp:[[-10,2],[-8,-5],[-3,-8],[3,-8],[9,-3],[9,4],[3,9],[-3,9],[-8,6]],w:1.5,one:true},
    {cp:[[-6,1],[-3,-2],[2,2],[6,-2]],w:1.7,one:true},
    {cp:[[-5,5],[0,5],[5,4]],w:1.4,one:true},
    {dot:[0,-5,1,1.2]},
  ],
});
const coinColors = [WC.ellipse(0,0,12.3,12.3,24)];
const coins = [
  { from:[158,-13], to:[143,-27], at:4.73, spin:.1 },
  { from:[190,8], to:[112,8], at:4.85, spin:1.1 },
  { from:[145,30], to:[172,24], at:4.98, spin:2.4 },
];
const FLIGHT = .33;
const twos = t => Math.floor(t * 12 + 1e-5) / 12;

function payer(t) {
  const reach = ss(seg(t,4.15,4.56));
  const tip = ss(seg(t,4.45,4.76));
  const leave = ss(seg(t,5.04,5.69));
  const root = mul(T(111 + 69*reach - 107*leave, 449 + 26*reach - 66*leave), R(.17 + .15*reach - .20*leave));
  return { root, hand:mul(root,R(.36*tip - .21*leave)), curl:.2 + .3*tip + .25*leave };
}
function receiver(t) {
  const receive = ss(seg(t,4.0,4.43));
  const dip = coins.reduce((y,c) => {
    const u = seg(t,c.at + FLIGHT,c.at + FLIGHT + .22);
    return y + Math.sin(u*Math.PI)*5.0;
  },0);
  const root = mul(mul(T(617-39*receive,853-40*receive+dip), R(.31 + .05*receive)), S(-1,1));
  return { root, hand:mul(root,R(-.20*receive)), curl:.1 + .4*ss(seg(t,5.36,5.95)) };
}
function drawHand(g,{root,hand,curl}) {
  put(g,root,() => drawPart(g,part('tamga.closeSleeve',sleeve)));
  const state = Math.round(curl*4)/4;
  put(g,hand,() => g.drawImage(handPlate(state),-OX,-OY));
}
function drawCoin(g,c,x,y,a,tilt) {
  const M = mul(mul(T(x,y),R(a)),S(1,tilt));
  put(g,M,() => drawPart(g,coinPlate));
  put(c,M,() => WC.plate(c,coinColors,.83));
}

export function drawPayment(g,color,t) {
  const top = payer(twos(t)), bottom = receiver(twos(t));
  drawHand(g,bottom);
  drawHand(g,top);
  for (const {from,to,at,spin} of coins) {
    const u = seg(t,at,at + FLIGHT);
    if (t < at) {
      const [x,y] = ap(top.hand,...from);
      drawCoin(g,color,x,y,spin+.4,.72);
    } else if (u < 1) {
      const a = ap(payer(twos(at)).hand,...from);
      const b = ap(receiver(twos(at+FLIGHT)).hand,...to);
      drawCoin(g,color,lerp(a[0],b[0],u),lerp(a[1],b[1],.2*u+.8*u*u),spin+.4+u*2,
        .72 + .22*Math.sin(2*Math.PI*u) - .26*Math.sin(Math.PI*u));
    } else {
      const [x,y] = ap(bottom.hand,...to);
      const settle = seg(t,at+FLIGHT,at+FLIGHT+.13);
      drawCoin(g,color,x,y-5*Math.sin(Math.PI*settle),spin+.4+2,.72);
    }
  }
}

// Warm the handful of pose plates needed by the shot before the renderer starts.
export function prepareHands() {
  for (const curl of [0,.25,.5,.75]) handPlate(curl);
}
