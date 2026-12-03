import * as WC from '/styles/woodcut/demo/engine/index.js';
import { seg, ss, mulberry } from '/core/lib.js';
import { drawCharacter, mixPose, pose, travelerAt } from './characters.js';
import { drawBridge, DECK } from './bridge.js';
import { drawPayment, prepareHands } from './payment.js';

const canvas = document.querySelector('#plate'), ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const [mask,m] = WC.canvas(W,H);
const [color,c] = WC.canvas(W,H);
const printer = WC.makePrinter(W,H);
const margin = 22;
const twos = t => Math.floor(t * 12 + 1e-5) / 12;
const [closeBackdrop, bg] = WC.canvas(W,H);
const r = mulberry(92);
const backgroundCuts = [];
for (let i=0; i<59; i++) {
  const x=i%2 ? r()*173-45 : 580+r()*160, y=155+r()*920;
  backgroundCuts.push(...WC.cutAlong(WC.spline([[x-36,y+18],[x,y],[x+43,y-15],[x+98,y-24]],4),
    { w:1+r()*1.8, kind:'v', seed:i+13, seg:[21,68], gap:[5,17], jw:.4 }));
}
bg.fillStyle='#000';
bg.fillRect(0,0,W,H);
bg.globalAlpha=.40;
WC.drawStrokes(bg,backgroundCuts);

function encounter(t) {
  const time = twos(t);
  drawBridge(m);
  const ready = ss(seg(time,2,2.21)), raise = ss(seg(time,2.22,2.67));
  const p = mixPose(mixPose(pose.guard,pose.prepare,ready),pose.bar,raise);
  p.arm -= .038*Math.sin(Math.PI*seg(time,2.60,2.94));
  drawCharacter(m,'dumrul',{x:556,ground:DECK,scale:1.15,facing:-1,feet:[[520,0],[594,0]],p,open:raise>.7});
  drawCharacter(m,'traveler',{ground:DECK,scale:1.03,facing:1,...travelerAt(time)});
  drawBridge(m,true);
}

const shots = [
  { t0:0,t1:4,seed:24,draw:encounter },
  { t0:4,t1:6,seed:41,draw(t) { m.drawImage(closeBackdrop,0,0); drawPayment(m,c,t); } },
];

function render(t) {
  const shot = shots.find(s => t >= s.t0 && t < s.t1) || shots.at(-1);
  m.fillStyle='#fff';
  m.fillRect(0,0,W,H);
  c.clearRect(0,0,W,H);
  for (const g of [m,c]) {
    g.save();
    g.beginPath();
    g.rect(margin,margin,W-2*margin,H-margin-34);
    g.clip();
  }
  try { shot.draw(t); }
  finally { m.restore(); c.restore(); }
  // Same two plates and printer as stage.js, sized for the portrait frame.
  const lt = t - shot.t0;
  const reg = shot.t0 === 4 && lt < 2/24 ? (lt < 1/24 ? [3,-2] : [2,1]) : [1,.5];
  ctx.drawImage(printer.render(mask,color,{
    paper:'#EDE4D0',ink:'#171412',plate:'#751F23',seed:shot.seed,inkSeed:shot.seed,reg,
  }),0,0);
}

prepareHands();
render(0);
window.DUR = 6;
window.render = render;
window.READY = true;

if (new URLSearchParams(location.search).has('play')) {
  const start = performance.now();
  function play(now) {
    render(Math.min((now-start)/1000,window.DUR-1/24));
    if (now-start < window.DUR*1000) requestAnimationFrame(play);
  }
  requestAnimationFrame(play);
}
