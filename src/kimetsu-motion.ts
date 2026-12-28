// Wisteria courtyard. All layers use the shared stage clock (300 poses × 80 ms).
import url from "./kimetsu-motion.png?inline";

const W = 160, H = 100, TAU = 2 * Math.PI;
const { cos, sin, round, floor, abs, exp } = Math;
const phase = [247, 268, 241, 132, 171, 232];
const sunX = [84, 92, 69, 101, 109, 99], sunY = [27, 12, 9, 23, 23, 13];
const water = [0xffdca6, 0xfffece, 0xc1fff9, 0xffed96, 0xffdfaa, 0xd7faff];
const whites = [0xfff6dc, 0xfffae8, 0xeeffff, 0xffe8b5, 0xffe4ed, 0xc8e4ff];
const mist = [0xffe9d8, 0xfcffff, 0xccf9ff, 0xffd7a4, 0xffd3e1, 0xb2dafa];
const petals = [0xffd6ed, 0xffdeff, 0xffe1ff, 0xffe5cd, 0xffd0fa, 0xeadbff];
const edges = [0xca75b7, 0xb86cce, 0xaf75e9, 0xdd6590, 0xc486f0, 0xac87ee];
const seed = [.526356,.414006,.025535,.895137,.949498,.726292,.504227,.548,.060285,.03775,.166343,.840582];
const spread = [.188697,.532038,.625222,.740572,.316595,.126574,.896519,.152228,.140242,.627206,.702504,.31677];
const stars = [[83,11],[98,5],[117,6],[127,3],[137,8],[89,18],[111,10],[79,15],[106,2],[95,13],[121,18],[147,5],[131,10],[87,4],[153,3],[101,9],[70,13],[66,17],[88,9],[114,2],[97,18],[134,5],[76,11],[125,7],[84,22],[142,2]];
const fireflies = [[21,43,4],[27,59,3],[49,51,4],[17,69,4],[30,78,5],[116,55,3],[128,62,4],[150,53,4],[146,42,5],[120,79,5],[99,46,4],[60,48,3]];
const flecks = [[32,69],[44,60],[42,67],[55,57],[58,62],[61,70],[77,58],[85,67],[102,61],[119,58],[125,66],[114,70],[98,69],[68,64],[128,55],[48,71]];
const warm = [[36,59],[39,61],[43,63],[40,66],[38,69],[45,71],[131,69],[128,70],[131,71]];
// From, to, release and flight time as fractions of the loop.
const flights = [
  [28,34,53,66,.92,.20], [45,26,62,61,.13,.205], [61,18,103,65,.36,.246],
  [5,29,27,70,.29,.19], [19,27,39,84,.51,.25], [36,23,57,90,.79,.257],
  [73,9,109,53,.86,.292], [28,27,48,61,.63,.195], [45,25,61,67,.45,.209],
  [18,30,40,68,.052,.22], [5,29,30,78,.686,.245], [61,19,106,66,.014,.27]
];
const clip = (v: number) => Math.max(0, Math.min(1, v));
function ease(v: number) { const q = clip(v); return q * q * (3 - 2 * q); }
function wind(t: number) { return .57 * sin(4*t-1.13) + .29 * sin(7*t+.52) + .14 * cos(11*t-.6); }
const at = (x: number, y: number) => 4 * (y * W + x);

// Six 176-row blocks: opaque plate, two premultiplied cloud strips (102 + 59),
// opacity/transmission, then two 80×20 halves of the hanging flowers.
// Last 100 rows: R = material, G = flower id, B = distance from branch.
function courtyard(ctx: CanvasRenderingContext2D) {
  const read = (y: number, h: number, w = W) => ctx.getImageData(0, y, w, h).data;
  const mask = read(1056, H);
  const sky: number[] = [], pond: number[] = [], windows: number[] = [], lamp: number[] = [];
  const layers = [[], sky, pond, windows, lamp];
  const tips = Array.from({ length: 8 }, () => [] as number[]);
  for (let i = 0; i < mask.length; i += 4) {
    if (mask[i]) layers[mask[i]].push(i);
    if (mask[i+1]) tips[mask[i+1]-1].push(i);
  }
  const frame = new ImageData(W, H), pixels = frame.data;
  let part = -1, last = -1;
  let plate: Uint8ClampedArray, clouds: Uint8ClampedArray, light: Uint8ClampedArray, blooms: Uint8ClampedArray;
  function put(x: number, y: number, color: number, alpha = 1) {
    const i = at(x, y);
    pixels[i] += ((color >> 16) - pixels[i]) * alpha;
    pixels[i+1] += (((color >> 8) & 255) - pixels[i+1]) * alpha;
    pixels[i+2] += ((color & 255) - pixels[i+2]) * alpha;
  }
  function glow(x: number, y: number, rx: number, ry: number, color: number, strength: number) {
    for (let v = Math.max(0, floor(y-ry*2)); v <= Math.min(H-1, y+ry*2); v++) {
      for (let u = Math.max(0, floor(x-rx*2)); u <= Math.min(W-1, x+rx*2); u++) {
        const i = at(u, v), a = (exp(-(((u-x)/rx)**2 + ((v-y)/ry)**2)) - .0183) * strength;
        if (a <= 0) continue;
        pixels[i] += a * (color >> 16);
        pixels[i+1] += a * ((color >> 8) & 255);
        pixels[i+2] += a * (color & 255);
      }
    }
  }

  function drawSky(n: number, t: number) {
    if (part >= 4) stars.forEach(([x,y], i) => {
      if ((x-sunX[part])**2 + (y-sunY[part])**2 < 92 || (part === 4 && i > 14) || mask[at(x,y)] !== 1) return;
      const z = (.5 + .5*sin((3+i%4)*t+2.8*i))**3;
      put(x,y,0xfff9d8,(.24+.74*z)*(part === 4 ? .67 : .94));
      if ([2,5,0,9].includes(i) && z > .62) {
        for (const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
          if (mask[at(u,v)] === 1) put(u,v,0xd6ebff,.87*(z-.62));
        }
      }
    });
    // Sample each periodic strip with fractional coverage. Both travel right;
    // only sky pixels are touched, even where the cloud crosses the mountain.
    for (const [start,width,shift] of [[102,59,.11],[0,102,0]]) {
      const offset = width * (shift + n / 300) + [4,3,1,5,0,13][part];
      const origin = floor(-offset), fraction = -offset - origin;
      for (const i of sky) {
        const x = (i / 4) % W, y = floor(i / (4*W));
        if (y >= 28) continue;
        const u = (x + origin + width*2) % width;
        const a = 4 * (y*161 + start + u), b = u+1 === width ? a+4-4*width : a+4;
        const transmission = light[4*(y*161+x)+1] / 255;
        const alpha = (light[a] + (light[b]-light[a])*fraction) / 255;
        for (let c = 0; c < 3; c++) {
          const tint = clouds[a+c] + (clouds[b+c]-clouds[a+c])*fraction;
          pixels[i+c] += transmission * (tint - alpha*pixels[i+c]);
        }
      }
    }
  }

  function breeze(t: number) {
    tips.forEach((tip, k) => {
      const delay = [3.859,17.771,28.177,35.571,45.034,51.714,60.923,72.667][k] * .0018;
      tip.forEach((i,j) => {
        const x = (i/4)%W, y = floor(i/(4*W)), f = mask[i+2]/255;
        const dx = round((.48 + wind(t-delay-f*.068)*(k<5 ? 2 : 1.25))*f**1.36);
        const src = at(x + (y>=20 ? 80 : 0), y%20), dst = at(Math.max(0,x+dx),y);
        for (let c=0; c<3; c++) pixels[dst+c] = blooms[src+c];
        if ((k===0 || k===2 || k===4) && j===tip.length-3) put(x+dx,y,part<5 ? 0xffe4ff : 0xbbaff5,.46);
      });
    });
    const ink = part < 3 ? 0x343560 : 0x211e46, edge = part < 4 ? 0x7ddcdb : 0x72cadd;
    const hi = whites[part], blue = 0x36548a, x = 55+round(.16+1.05*wind(t-.113));
    for (let y=11; y<21; y++) put(55+round((x-55)*(y-11)/10),y,ink,.96);
    put(x,19,0xffd577); put(x-1,20,ink); put(x+1,20,ink); put(x,21,0xffd577);
    [2,3,4,4,4,4,3].forEach((w,r) => {
      for (let j=-w; j<=w; j++) {
        if (abs(j)===w || r===0 || r===6) put(x+j,22+r,ink);
        else if (r===5 || (r===1 && abs(j)<=1)) put(x+j,22+r,edge);
        else put(x+j,22+r,j<0 ? edge : blue,j<2 ? .27 : .69);
      }
    });
    for (const [u,v] of [[-2,2],[-2,3],[-1,1],[2,4],[-3,5]]) put(x+u,22+v,hi,.94);
    put(x,26,ink); put(x,27,0xffd577); put(x+1,25,blue); put(x+2,24,blue);
    const clapper = x+round(.96*wind(t-.16));
    put(clapper,29,ink); put(clapper,30,0xffd577); put(clapper,31,ink);
    for (let j=0; j<10; j++) {
      const u = clapper+round(j*(.46*wind(t-.16-j*.006)+.08)), v=32+j;
      if (j===0 || j===9) { for (let z=-1; z<=2; z++) put(u+z,v,ink); continue; }
      put(u-1,v,blue); put(u,v,hi); put(u+1,v,edge); put(u+2,v,ink,.88);
      if (j>=3 && j<=6) put(u+j%2,v,0x754b97);
    }
    if (part>=4) {
      const w=sin(5*t)+.43*sin(9*t+.9), s=sin(6*t+.4)+.29*cos(13*t);
      for (const i of windows) { pixels[i]+=w; pixels[i+1]+=6*w; pixels[i+2]+=5*w; }
      for (const i of lamp) { pixels[i]+=3*s; pixels[i+1]+=5*s; pixels[i+2]+=6*s; }
      glow(36,44,8,4,0xff9936,.092+.017*w);
      glow(141,68,6.4,6.4,0xffb341,.20+.022*s);
      glow(137,81,14,5,0xff8c2e,.075+.014*s);
    }
    [[76,41,22],[90,38,14],[67,45,11]].forEach(([u,v,r],j) => {
      const mid = u+5*sin(t+.88*j);
      for (let y=v-1; y<=v+1; y++) for (let x=56; x<100; x++) {
        const q = clip(1-((x-mid)/r)**2-.54*abs(y-v))*clip((x-55)/6)*clip((100-x)/7);
        put(x,y,mist[part],q*[.34,.13,.055,.16,.09,.09][part]);
      }
    });
  }

  function streak(x: number, y: number, radius: number, color: number, alpha: number) {
    for (let u=floor(x-radius); u<=x+radius+1; u++) {
      if (mask[at(u,y)] === 2) put(u,y,color,clip(radius+.46-abs(u-x))*alpha);
    }
  }
  function reflections(t: number) {
    const cx=sunX[part], color=water[part];
    for (const i of pond) {
      const x=(i/4)%W, y=floor(i/(4*W)), d=(y-53)/19;
      const offset=(.20+d*.97)*sin(y*1.31+t*3+x*.054)+(.14+d*.6)*sin(y*.72-t*4-x*.094);
      const left=i+4*floor(offset), f=offset-floor(offset);
      const a=mask[left]===2 ? left : i, b=mask[left+4]===2 ? left+4 : i;
      const light = exp(-(((x-cx)/(4.3+d*5.7))**2))*(.86+.14*sin(1.23*y+t*3))*[.10,.08,.033,.14,.14,.12][part];
      for (let c=0; c<3; c++) pixels[i+c]=plate[a+c]+(plate[b+c]-plate[a+c])*f+light*((color>>(16-8*c))&255);
    }
    [53,55,56,58,60,61,63,65,67,68,70,71].forEach((y,i) => {
      const a=t*(3+i%3)+seed[i]*TAU, x=cx+(spread[i]-.5)*(y-48)*.72+1.62*sin(a);
      const r=.81+(.5+.5*sin(a+1.27))*(1.1+(y-52)*.094);
      streak(x,y,r,color,(.29+.49*(.5+.5*cos(a)))*(part===2 ? .37 : .93));
    });
    flecks.forEach(([x,y],i) => {
      const a=t*(3+i%3)+i*2.379, k=(.5+.5*cos(a))**2;
      streak(x+2.4*sin(a),y,1+1.65*k,color,k*(64<x && x<97 ? .15 : .36));
    });
    if (part>=4) warm.forEach(([x,y],i) => {
      const a=3*t+1.1*i;
      streak(x+1.5*cos(a),y,1.9+.85*sin(a),0xffaf70,.33+.21*sin(a));
    });
  }
  function ring(x: number, y: number, q: number) {
    if (q<=0 || q>=1) return;
    const rx=1.2+9.4*(1-(1-q)**1.6), ry=.57+rx*.212, k=ease(q*9)*(1-q)**1.38;
    for (let v=y-4; v<=y+4; v++) for (let u=x-12; u<=x+12; u++) {
      if (mask[at(u,v)]!==2) continue;
      const d=Math.hypot((u-x)/rx,(v-y)/ry);
      put(u,v,0,clip(1-abs(d-.67)*ry*2.5)*.16*k);
      put(u,v,water[part],clip(1.15-abs(d-1)*ry*1.54)*k*(v<y ? .93 : .59)*clip(.6+abs((u-x)/rx)));
    }
  }
  function falling(t: number) {
    flights.forEach(([x0,y0,x1,y1,begin,travel],i) => {
      const age=(t/TAU-begin+1)%1, u=age/travel;
      if (u<1) {
        const dx=sin(Math.PI*u)*(3.3*sin(3*Math.PI*u+i*.4)+1.9*wind(t));
        const x=round(x0+(x1-x0)*u+dx), y=round(y0+(y1-y0)*u+.95*sin(u*2*TAU));
        const k=ease(u*12)*(i===6 ? 1-ease((u-.62)/.38) : 1), flip=sin(u*5*Math.PI+i);
        put(x,y,petals[part],k); put(x+1,y+(abs(flip)>.48 ? Math.sign(flip) : 0),edges[part],k*.93);
        if ([3,4,5,10].includes(i)) put(x,y+1,edges[part],k*.85*abs(flip));
      } else if (i!==6) {
        const q=(age-travel)/.137;
        if (q>=1) return;
        if (y1<=72) { ring(x1,y1,q*1.51); ring(x1,y1,(q-.19)*1.82); }
        const k=1-ease((q-.55)/.45), x=x1+round((y1<=72 ? 3.4 : .8)*q);
        put(x,y1,petals[part],k); put(x+1,y1,edges[part],k);
      }
    });
    if (part>=3) fireflies.forEach(([x,y,r],i) => {
      if (part===3 && i%2) return;
      const a=seed[i]*TAU, z=t+a, k=(.5+.5*sin((3+i%5)*t+2*a))**2.5*(part===3 ? .57 : .93);
      if (k<.018) return;
      const u=x+r*sin(z*(1+i%2))+1.15*cos(5*z), v=y+r*sin(3*z+i)*.75+.87*cos(2*z);
      const color=i%3 ? 0xe4ff8a : 0x8affdd;
      glow(u,v,2.38,2.38,color,k*.36); put(round(u),round(v),0xfffec0,k**.67);
      if ([1,2,5,6].includes(i)) streak(u,round(61+(58-v)*.55),1,color,k*.35);
    });
  }
  return (row: number, ms: number) => {
    const n=(floor(ms/80)+phase[row])%300;
    if (part!==row) {
      part=row; last=-1;
      const y=row*176;
      plate=read(y,100); clouds=read(y+100,28,161); light=read(y+128,28,161); blooms=read(y+156,20);
    }
    if (last!==n) {
      const t=TAU*n/300;
      pixels.set(plate);
      drawSky(n,t); breeze(t); reflections(t); falling(t);
      last=n;
    }
    return frame;
  };
}

let started = false;
let render: ReturnType<typeof courtyard> | undefined;

/** Decode once, only on an animated Kimetsu stage. No timer or per-frame readback. */
export function drawKimetsuMotion(ctx: CanvasRenderingContext2D, row: number, ms: number): boolean {
  if (!started) {
    started=true;
    const image=new Image();
    image.onload=() => {
      if (image.naturalWidth!==162 || image.naturalHeight!==1156) return;
      const canvas=document.createElement("canvas");
      canvas.width=image.naturalWidth; canvas.height=image.naturalHeight;
      const source=canvas.getContext("2d", { willReadFrequently: true });
      if (!source) return;
      source.drawImage(image,0,0);
      render=courtyard(source);
    };
    image.src=url;
  }
  if (!render) return false;
  ctx.putImageData(render(row,ms),0,0);
  return true;
}
