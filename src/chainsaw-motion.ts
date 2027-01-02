/** After Hours: the original 160×100 pixel choreography, sampled at 20 Hz.
 * Each frame starts with the current still and the exposed paint under moving
 * objects. There is no dependence on the preceding frame or day part. */
const W = 160, H = 100, STRIDE = 119, MASK = 6 * STRIDE * W;
export const FRAMES = 200;
export const LAYER_HEIGHT = STRIDE * 6 + H;
const { sin, cos, floor, abs } = Math;
const TAU = Math.PI * 2;

// The artwork uses nearest-even rounding, including at half-pixel boundaries.
function round(x: number) {
  const n = floor(x);
  return x - n === .5 ? n + (n & 1) : Math.round(x);
}

// Opaque RGB in drawing order; packing and unpacking explicitly avoids assuming
// a particular host byte order. Black in the sprite strip means transparent.
function rgb(r: number, g: number, b: number) { return (r << 16) | (g << 8) | b; }
function mix(a: number, b: number, t: number) {
  const u = 1 - t;
  return rgb(round((a >> 16) * u + (b >> 16) * t),
    round(((a >> 8) & 255) * u + ((b >> 8) & 255) * t), round((a & 255) * u + (b & 255) * t));
}

// Bits in the shared red-channel stencil. Each pass writes only through the
// corresponding apertures: e.g. the train passes behind both crossing posts.
const MOVING = 1, CITY = 2, FRONT = 4, ROAD = 8, CRACK = 16, TAPE = 32, SIGNAL = 64, BOX = 128;
const FOREGROUND = FRONT | SIGNAL | BOX;
const SUN = [[75,31,8],[86,18,8],[99,20,8],[94,28,11],[93,23,8],[91,22,8]];
const STARS = [[83,9],[83,3],[52,2],[70,7],[130,1],[62,28],[64,12],[133,28],[52,25],[62,31],[110,23],[79,21],[56,4],[101,2],
  [108,22],[117,5],[106,9],[76,4],[67,16],[76,8],[112,2],[126,30],[60,6],[89,8],[56,3],[71,22],[79,4],[41,23],[115,5],[65,30],[130,8],[82,9],[57,8],[131,9],[128,6],[129,0],[127,30]];
const BANK = [[0,6],[-2,8],[-4,9],[-8,10],[-9,15],[-13,18],[-13,19],[-17,23],[-21,23],[-19,26],[-14,32],[-9,24]];
const STREAKS = [[52,29,21,.58],[57,28,9,.6],[69,27,6,.58],[67,33,13,.5],[74,32,10,.77],[81,33,9,.72],[83,34,14,.65],[90,36,15,.87],
  [103,28,12,.67],[100,29,7,.57],[98,30,4,.37],[66,17,10,.48],[71,16,3,.49],[80,14,7,.57],[87,13,3,.64],[37,13,9,.6],[76,38,16,.6],[100,38,9,.62]];

export function createStreetRenderer(stills: Uint8ClampedArray, layers: Uint8ClampedArray, output: Uint8ClampedArray) {
  // Six 119-row bands: exposed paint, then a 129×19 train, palette and
  // newsprint poses. Only pixels that ever change are copied back to the still.
  const atlas = new Uint32Array(MASK);
  for (let i = 0; i < MASK; i++) atlas[i] = rgb(layers[4*i], layers[4*i+1], layers[4*i+2]);
  const mask = new Uint8Array(W * H), pixels = new Uint32Array(W * H);
  const active: number[] = [];
  for (let i = 0; i < mask.length; i++) {
    mask[i] = layers[(MASK + i) * 4];
    if (!(mask[i] & MOVING)) continue;
    active.push(i);
    // An empty underpainting pixel reuses the corresponding still's colour.
    for (let row = 0; row < 6; row++) {
      const p = (row * W * H + i) * 4;
      atlas[row * STRIDE * W + i] ||= rgb(stills[p], stills[p+1], stills[p+2]);
    }
  }
  let previous = -1, block = 0;

  function bar(x: number, y: number, w: number, c: number, exclude: number) {
    if (y < 0 || y >= H) return;
    const end = y * W + Math.min(W, x + w);
    for (let i = y * W + Math.max(0, x); i < end; i++) {
      if (!(mask[i] & exclude)) pixels[i] = c;
    }
  }
  function dot(x: number, y: number, c: number, exclude: number) { bar(x, y, 1, c, exclude); }
  function line(x: number, y: number, u: number, v: number, c: number, exclude: number) {
    const dx = abs(u-x), dy = abs(v-y), sx = x < u ? 1 : -1, sy = y < v ? 1 : -1;
    let error = dx - dy;
    for (;;) {
      dot(x, y, c, exclude);
      if (x === u && y === v) break;
      const d = error * 2;
      if (d >= -dy) { error -= dy; x += sx; }
      if (d <= dx) { error += dx; y += sy; }
    }
  }
  function sprite(sx: number, sy: number, w: number, h: number, x: number, y: number, exclude: number) {
    for (let j = 0; j < h; j++) {
      const row = block + (sy + j) * W + sx;
      for (let i = Math.max(0, -x); i < w && i + x < W; i++) {
        const color = atlas[row + i];
        if (color) dot(x+i, y+j, color, exclude);
      }
    }
  }
  function halo(x: number, y: number, r: number, c: number, strength: number, ratio: number, exclude: number, clipY = H, behindRightLamp = false) {
    const right = Math.min(W, x+r), bottom = Math.min(clipY, y+r*ratio);
    for (let v = Math.max(0, floor(y-r*ratio)); v < bottom; v++) {
      const dy = (v-y)/ratio;
      for (let u = Math.max(0, x-r); u < right; u++) {
        const i = v*W + u;
        if (!mask[i] || (mask[i] & exclude)) continue;
        if (behindRightLamp && u >= 117 && (mask[i] & SIGNAL)) continue;
        const distance = Math.sqrt((u-x)*(u-x) + dy*dy);
        if (distance >= r) continue;
        const m = (1-distance/r) ** 2, p = pixels[i], a = p >> 16, b = (p >> 8) & 255, d = p & 255;
        pixels[i] = rgb(Math.round(a + (c >> 16)*strength*m*(1-a/255)),
          Math.round(b + ((c >> 8) & 255)*strength*m*(1-b/255)), Math.round(d + (c & 255)*strength*m*(1-d/255)));
      }
    }
  }

  function sky(k: number, t: number, palette: Uint32Array) {
    const [top, high, mid, low, cloud, lining, sun, glow] = palette;
    const [cx,cy,r] = SUN[k], night = k >= 4, cut = CITY | FOREGROUND;
    if (night) for (let j = 0; j < (k === 4 ? 14 : STARS.length); j++) {
      const [x,y] = STARS[j], m = .28 + .28*sin(TAU*(t*2+x/7));
      dot(x,y,mix(high,sun,.32+m*.65),cut);
      if (m > .49 && x%4 === 0) {
        bar(x-1,y,3,mix(high,sun,.4),cut);
        for (let i = -1; i <= 1; i++) dot(x,y+i,mix(high,sun,.5),cut);
        dot(x,y,sun,cut);
      }
    }
    function bank(x: number, y: number, runs: number[][], base: number, flip = false, speed = 1) {
      const dx = x + round(1.85*speed*sin(TAU*t+.1*x));
      const strip = (a: number, b: number, w: number, color: number) => bar(dx+(flip ? 1-a-w : a),y+b,w,color,cut);
      for (let j = 0; j < runs.length; j++) {
        const [l,h] = runs[j], yy = j-runs.length+1;
        strip(l,yy,h-l+1,mix(base,lining,yy < -2 ? .06 : yy === -2 ? .17 : yy === -1 ? .42 : .94));
        if (j && yy) {
          const [u,v] = runs[j-1];
          if (h >= v+3) strip(v+1,yy,h-v,mix(base,lining,.45));
          if (l <= u-2) strip(l,yy,u-l,mix(base,lining,.25));
        }
      }
      const end = runs[runs.length-1][1];
      strip(end-5,1,10,mix(base,lining,.81)); strip(end+8,1,3,mix(lining,mid,.34));
    }
    if (k === 1 || k === 2) {
      bank(39,31,BANK,mix(cloud,lining,.59)); bank(116,36,BANK,mix(cloud,lining,.37),true,1.4);
      bank(71,34,[[1,5],[-3,6],[-5,11],[-8,12],[-6,16]],mix(cloud,lining,.64));
    } else {
      bank(37,28,BANK,mix(cloud,mid,.17),false,1.3); bank(126,21,BANK,mix(top,cloud,.65),true,.8);
    }
    bank(47,8,[[5,10],[0,14],[-4,14],[-7,17],[-5,25],[-2,21]],mix(cloud,top,.62));
    bank(130,34,[[1,9],[-2,13],[-3,18],[-8,20],[-10,31],[-6,24]],mix(mid,cloud,.34),true,.5);
    halo(cx,cy,r+11,glow,.96,1,cut);
    for (let j = -r; j <= r; j++) {
      const w = floor(Math.sqrt((r+.28)**2-j*j));
      bar(cx-w,cy+j,2*w+1,mix(sun,low,Math.max(0,j/r)**1.3*(night ? .08 : .53)),cut);
    }
    if (night) for (const [x,y,w] of [[-5,-2,3],[-4,-1,2],[-2,4,2],[3,-6,2],[5,-4,1]]) bar(cx+x,cy+y,w,mix(sun,glow,.39),cut);
    for (const [x,y,w,f] of STREAKS) bar(x+round(2.4*sin(TAU*t+y*.195)),y,w,mix(y<20 ? cloud : mid,lining,f),cut);
    if (k === 3) halo(93,33,26,0xff920a,.56,.75,cut);
    if (k === 0 || k >= 3) halo(59,16,4,0xff3711,.22+.48*Math.max(0,cos(TAU*t*4))**6,1,FOREGROUND);
    halo(cx,46,38,glow,night ? .16 : .34,.44,cut);
  }

  function crossing(t: number, palette: Uint32Array) {
    const deep = palette[12], p = (t+.18)%1;
    if (p <= .55) for (let i = 0; i < 3; i++) {
      const x = round(31+189*p+[10,2,-2][i]), y = round(23+[0,4,-3][i]+2.5*sin(TAU*p*2+i*.44)-p*10);
      if (x < 35 || x > 128) continue;
      const h = Math.max(i ? -1 : -2, [-2,-2,-1,0,1,1,0,-1][floor(t*120+i*7)%8]);
      const a = i ? 2 : 3, elbow = y+Math.min(0,h+1);
      line(x-a,y+h,x-1,elbow,deep,FOREGROUND); line(x-1,elbow,x,y+1,deep,FOREGROUND);
      line(x,y+1,x+1,elbow,deep,FOREGROUND); line(x+1,elbow,x+a,y+h,deep,FOREGROUND);
      bar(x,y,2,deep,FOREGROUND);
    }
    const phase = t-.24;
    if (phase < 0 || phase > .47) return;
    const head = round(24+238*phase/.47);
    sprite(0,100,129,19,head-128,40,FOREGROUND);
    // Clip the headlamps to the track bed; the street hides the bottom edge.
    halo(head-128,53,4,0xfc2710,.6,1,FOREGROUND);
    halo(head+1,54,11,palette[20],.78,.55,FOREGROUND,59);
    halo(85,54,25,palette[7],.14,.36,FOREGROUND,59);
  }

  function puddles(k: number, t: number, palette: Uint32Array) {
    const high = palette[1], lining = palette[5], sun = palette[6], glow = palette[7];
    const ink = palette[13], road = palette[15], paint = palette[17], lamp = palette[20], red = palette[21];
    const pool = mix(mix(road,high,.35),0x213355,.39), cut = FOREGROUND | CRACK;
    // Reflected light reaches above the painted street, onto the passing train.
    halo(80,65,31,glow,k >= 4 ? .12 : .17,.41,FOREGROUND,59);
    halo(84,69,28,glow,k >= 4 ? .12 : .17,.41,FOREGROUND,59);
    for (const [x,y,w] of [[116,81,3],[117,82,2],[115,83,4],[117,85,3],[115,86,2],[118,87,3],[116,88,2],[114,89,7],[121,89,3]]) {
      bar(x+round(.8*sin(t*TAU*2+y*.82)),y,w,mix(pool,ink,.4),cut|ROAD);
    }
    for (const [x,y,w] of [[86,86,4],[91,88,2],[85,90,9],[83,91,5],[86,92,6],[85,93,9],[87,94,2],[82,95,6],[87,96,3],[89,98,4]]) {
      bar(x+round(1.6*cos(TAU*t*3+y)),y,w,mix(road,sun,.34+.3*((y%3)/2)),cut|ROAD);
    }
    halo(88,93,15,glow,k<4 ? .23 : .09,.62,cut|ROAD);
    for (const [x,y,w,color] of [[35,79,4,lamp],[40,84,6,mix(lamp,0xfff6c9,.7)],[38,87,4,lamp],[27,91,5,lamp],
      [87,91,7,sun],[95,93,4,paint],[74,95,3,paint],[91,97,7,lining],[103,72,4,lining],[121,88,6,red],
      [137,95,4,red],[112,81,3,paint],[88,67,7,paint],[80,70,6,paint]]) {
      const u = TAU*(t*(2+x%2)+x*.037);
      bar(x+round(cos(u)*1.7),y,Math.max(1,w+round(sin(u)*2)),mix(road,color,.62+.23*sin(u)),cut);
    }
    const drops = [[30,83,6],[107,87,6],[66,93,8],[134,96,7],[54,82,6],[96,72,6]];
    for (let j = 0; j < drops.length; j++) {
      const q = (t*2+.241*j)%1;
      if (q >= .4) continue;
      const [x,y,w] = drops[j], r = round(q*2.5*w), c = mix(paint,road,.26+q*1.6);
      bar(x-floor(r/2),y-1,r,c,FOREGROUND); bar(x-floor(r/2)-1,y+1,r+1,c,FOREGROUND);
      dot(x-r,y,c,FOREGROUND); dot(x+r,y,c,FOREGROUND);
    }
  }

  function foreground(k: number, t: number, palette: Uint32Array) {
    const side = palette[11], ink = palette[13], trim = palette[14], road = palette[15];
    const lamp = palette[20], red = palette[21], late = k === 0 || k >= 3;
    halo(34,25,12,lamp,late ? .31 : .12,1,FOREGROUND);
    halo(13,55,28,0xff9b20,late ? .2 : .06,1,FOREGROUND);
    halo(30,74,20,lamp,late ? .23 : .07,.48,FOREGROUND);

    const q = (.5+.5*cos(TAU*t))**5;
    halo(143,69,16,0xff2506,.38+.55*q,.58,TAPE);
    const light = mix(road,red,.21+.23*q);
    bar(134,70,1,light,TAPE); bar(135,71,16,light,TAPE); bar(136,72,17,light,TAPE);
    bar(143,73,12,light,TAPE); bar(151,74,6,light,TAPE); bar(157,75,2,light,TAPE);
    line(138,71,148,72,mix(road,red,.52+.26*q),TAPE);

    // The perched crow turns its head during the train pass.
    const f = t > .22 && t < .64 ? 1 : -1;
    for (let y = 10; y <= 12; y++) bar(68,y,3,ink,0);
    for (let y = 9; y <= 10; y++) bar(f > 0 ? 69 : 68,y,2,ink,0);
    dot(69+f*2,10,ink,0); line(69,12,69-3*f,14,ink,0); dot(69-2*f,13,ink,0); dot(69,13,ink,0);
    dot(69-f,11,side,0); dot(69+f,9,mix(trim,side,.46),0);

    const ringing = t >= .125 && t < .729, blink = ringing ? floor(t*24)%2 : 0, x = 112+10*blink;
    for (let j = -2; j <= 2; j++) {
      const r = abs(j) === 2 ? 1 : 2;
      bar(x-r,42+j,2*r+1,red,0);
    }
    for (let y = 41; y <= 43; y++) bar(x-1,y,3,0xff5816,0);
    bar(x-1,41,2,0xffdda0,0); bar(x-1,42,2,0xffdda0,0); dot(x,41,0xfff3c7,0);
    halo(x,42,10,0xff2005,.94,1,BOX,H,!blink); halo(x,42,5,0xff520d,.76,1,BOX);
    halo(x,84,12,0xff2104,.43,.68,BOX);
    for (const [y,w] of [[81,3],[83,5],[84,4],[86,2]]) {
      bar(x-floor(w/2)+round(sin(t*6*TAU+y)),y,w,mix(red,road,.25+(y%3)*.15),0);
    }
    if (ringing) {
      const beacon = 47+3*blink;
      dot(beacon,47,0xffb66c,0); halo(beacon,47,5,0xff1705,.86,1,0);
    }
    for (let j = 0; j < 2; j++) {
      let p = t-.654-j*.061;
      if (p < 0) p++;
      if (p > .31) continue;
      p /= .31;
      const u = round(-9+p*180), w = round(1.6+1.5*cos(p*TAU*4));
      const v = round(86+j*3-abs(sin(p*TAU*2))*8+4*sin(p*TAU+.4*j)) + (u > 54 && u < 100 ? 6 : 0);
      if (j) line(u-1,v,u+w,v+1,trim,0);
      else {
        sprite(130+w*7,106+5*round(1.4*sin(p*TAU*4)),7,5,u-3,v-1,0);
        // The original polygon fills the clipped edge as the sheet first enters.
        if (u+w === 0) dot(0,v+2,mix(trim,palette[17],.58),0);
      }
    }
  }

  return (row: number, frame: number) => {
    const key = row*FRAMES + frame;
    if (previous === key) return;
    block = row * STRIDE * W;
    const t = frame / FRAMES, start = block + H * W + 130;
    const palette = atlas.subarray(start, start+23);
    if (floor(previous/FRAMES) !== row) output.set(stills.subarray(row*W*H*4,(row+1)*W*H*4));
    pixels.set(atlas.subarray(block,block+W*H));
    sky(row,t,palette);
    crossing(t,palette);
    puddles(row,t,palette);
    foreground(row,t,palette);
    for (const i of active) {
      const p = pixels[i];
      output[4*i] = p >> 16; output[4*i+1] = (p >> 8) & 255; output[4*i+2] = p & 255;
    }
    previous = key;
  };
}
