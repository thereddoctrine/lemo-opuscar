import * as WC from '/styles/woodcut/demo/engine/index.js';
import { mulberry } from '/core/lib.js';

const W = 720, H = 1280;
export const DECK = 841;
const r = mulberry(1303);
const [land, g] = WC.canvas(W, H);
const [rail, q] = WC.canvas(W, H);

function shape(ctx, pts, color = '#000') {
  WC.fillPoly(ctx, [pts], color);
}
function groove(ctx, points, w, seed, opts = {}) {
  WC.drawStrokes(ctx, WC.cutAlong(WC.spline(points, 4), {
    w, seed, kind: 'v', seg: [60, 146], gap: [2, 6], jw: .24, ...opts,
  }), { color:opts.color || '#fff' });
}
function ridge(profile, height, seed, sp, tone) {
  const outline = WC.spline(profile, 5, false);
  const mass = [...outline, [780,height], [-60,height]];
  const hill = WC.shape([mass], {
    light: WC.light(-.72,-.62,.30), R: 56, sp, halo: 1.6, seed, tone,
    dir: WC.dirAngle(-.33), seg: [22,95], gap: [2,7],
  });
  hill.draw(g);
}
function plank(ctx, pts, axis, seed) {
  const board = WC.shape([pts], {
    light: WC.light(-.42,-.71,.28), R: 20, sp: 5, halo: 2.4, a0: axis,
    dir: WC.dirAngle(axis), seed, seg: [32,110], gap: [3,9],
    tone: (x,y) => .23 + .18 * Math.sin((axis ? x : y) * .067),
  });
  board.draw(ctx);
}
function stacks(ctx, x, top, bottom, width, seed) {
  const p = [[x-width/2,top+5],[x-width/3,top-2],[x+width*.49,top],[x+width*.55,bottom],[x-width*.47,bottom]];
  plank(ctx, p, Math.PI / 2, seed);
  groove(ctx, [[x-width*.25,top+8],[x-width*.29,(top+bottom)/2],[x-width*.20,bottom-5]], 2.5, seed);
  for (let j = 0; j < 4; j++) {
    const y = top + 11 + j * 4;
    groove(ctx, [[x-width*.52,y],[x,y+4],[x+width*.54,y+1]], 1.8, seed+j, { seg: [32,66] });
  }
}
function grasses(ctx, x, y, size, seed, dark = false) {
  const random = mulberry(seed);
  for (let i = 0; i < 7; i++) {
    const a = (random() - .5) * 1.7, h = size * (.25 + random() * .75);
    const dx = a * h;
    shape(ctx, [[x-1.8,y],[x+dx*.24-1.6,y-h*.47],[x+dx,y-h],[x+dx*.32+1.3,y-h*.55],[x+1.5,y]], dark ? '#000' : '#fff');
    if (i % 3 === 0) {
      shape(ctx, WC.ellipse(x+dx,y-h,2.2,h*.09,10,a-.3), dark ? '#000' : '#fff');
    }
  }
}

// Distant grassland, dry channel and layered timber, all cut once.
g.fillStyle = '#fff';
g.fillRect(0,0,W,H);
for (let i = 0; i < 11; i++) {
  const x = 225 + r()*390, y = 205 + r()*256, len = 28 + r()*240;
  const pts = [[x-len,y+10],[x-len*.53,y+3],[x,y],[x+len*.15,y+1],[x-len*.4,y+5]];
  shape(g, pts);
}
ridge([[-60,573],[30,541],[96,528],[168,550],[233,581],[294,589],[327,615],[372,607],[434,596],[491,561],[568,535],[633,553],[780,570]], 760, 37, 8.6, (x,y) => .69 + .16 * Math.sin(x/50+y/85));
ridge([[-60,660],[40,624],[95,651],[155,633],[213,659],[276,701],[318,717],[401,715],[489,677],[570,629],[636,616],[780,640]], 924, 19, 6, (x,y) => .48 + .21 * Math.sin(x/75+y/65));

// A bare shelf above the channel isolates the legs against the light of the paper.
const shelf = WC.spline([[-25,751],[48,752],[103,733],[171,739],[239,725],[290,738],[365,730],[421,715],[494,733],[575,717],[646,731],[742,718]], 5);
shape(g, [...shelf,[742,862],[-25,862]], '#fff');
for (let i = 0; i < 34; i++) {
  const x = r()*720, y = 755+r()*63, length = 14+r()*48;
  groove(g, [[x-length*.5,y+2],[x,y],[x+length*.5,y+1]], 1.8+r()*2.1, 950+i, {seg:[16,50],color:'#000'});
}

const bank = [[-25,944],[39,930],[102,947],[169,986],[209,1035],[236,1083],[285,1148],[213,1220],[180,1290],[-25,1290]];
const farBank = [[735,901],[644,919],[561,966],[520,1009],[459,1032],[426,1056],[385,1059],[348,1090],[403,1111],[463,1157],[500,1213],[492,1290],[735,1290]];
shape(g, [[0,867],[720,867],[720,1280],[0,1280]], '#fff');
for (const [i,p] of [bank,farBank].entries()) {
  WC.shape([p], { light: WC.light(-.76,-.34,.30), R: 57, sp: 8, seed: 89+i,
    dir: WC.dirAngle(i ? -.75 : .67), halo: 2.5, tone: (x,y) => .3+.21*Math.sin(x*.02+y*.036),
    seg: [26,98], gap: [2,8], }).draw(g);
  groove(g,p.slice(0,-2),4,910+i);
}
for (let i = 0; i < 58; i++) {
  const y = 929 + r()*330, c = 385 + (y - 1040)*.08, x = c+(r()-.5)*(80+(y-920)*.53);
  const s = 2+r()*10, sign = r()>.5 ? 1 : -1;
  shape(g, [[x-s,y+2],[x-s*.43,y-s*.28],[x+sign*s*.5,y-s*.52],[x+s,y],[x+s*.48,y+3]]);
  if (i % 3 === 0) shape(g, [[x-2,y-1],[x+2,y-3],[x+4,y-2]], '#fff');
}
for (const [i,[x,y,s]] of [[44,970,43],[110,1025,52],[639,954,37],[573,1041,57],[52,1178,71],[145,1220,43],[660,1147,77],[600,1182,47],[211,1046,29],[514,1075,30],[590,234,12]].entries()) grasses(g,x,y,s,i+310);
for (let i = 0; i < 13; i++) {
  const x = i < 7 ? 24+r()*165 : 500+r()*195, y=731+r()*19;
  grasses(g,x,y,8+r()*17,i+681,true);
}

for (const [i,x] of [94,309,541,680].entries()) {
  stacks(g, x+1, 792, 921+(i%2)*22, 23, 48+i);
  if (i < 3) {
    const step = i === 0 ? 214 : 232;
    plank(g,[[x+1,904],[x+13,914],[x+step,856],[x+step,845]],-.28,560+i);
  }
}
plank(g,[[-15,825],[730,823],[737,875],[500,879],[267,876],[135,880],[-15,872]],0,37);
for (let i = 0; i < 22; i++) {
  const x = i*36-15+(r()-.5)*10;
  groove(g, [[x+19,823],[x+7,834],[x,841]], 2.3, i+55);
  if (i%4===0) groove(g,[[x,850],[x+30,850-r()*3],[x+65,847]],2.5,100+i);
}
g.fillStyle='#fff';
g.fillRect(0,DECK-1,W,2);

plank(q,[[-18,850],[209,847],[417,849],[736,844],[736,860],[422,866],[197,864],[-18,869]],0,12);
for (const [i,x] of [-7,67,640,729].entries()) stacks(q,x,758,889,16+(i%2)*4,77+i);
for (const [a,b] of [[-22,77],[631,751]]) plank(q,[[a,771],[b,769],[b,780],[a,785]],0,a+211);

export function drawBridge(ctx, foreground = false) {
  ctx.drawImage(foreground ? rail : land,0,0);
}
