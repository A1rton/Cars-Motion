// Local suggestions for a full side photograph on a plain background.
// No object model or external service. The caller limits the longest side to
// 800 pixels and maps the result back to the original image coordinates.
type Raster = Pick<ImageData, 'width' | 'height' | 'data'>;
type Bounds = {x:number, y:number, width:number, height:number};
type Wheel = {x:number, y:number, face:number, radius:number};

function components(mask: Uint8Array, w:number, minArea: number, largest = false) {
  const queue = new Int32Array(mask.length);
  const result = new Uint8Array(mask.length);
  let max = 0;
  for (let i=0; i<mask.length; i++) {
    if (!mask[i]) continue;
    let n = 0;
    const add = (p:number) => { if (mask[p]) { mask[p] = 0; queue[n++] = p; } };
    add(i);
    for (let j=0; j<n; j++) {
      const p = queue[j];
      if (p%w) add(p-1);
      if (p%w !== w-1) add(p+1);
      add(p-w); add(p+w);
    }
    if (n < minArea || (largest && n <= max)) continue;
    if (largest) { result.fill(0); max = n; }
    for (let j=0; j<n; j++) result[queue[j]] = 1;
  }
  return result;
}

// Remove only a border-connected background. Interior regions of the same
// color (white doors against a white studio) are protected by their outlines.
function cutout({width:w, height:h, data}: Raster) {
  const n = w*h;
  const border: number[] = [];
  for (let x=0;x<w;x++) border.push(x,n-w+x);
  for (let y=1;y<h-1;y++) border.push(y*w,y*w+w-1);
  const channels = [0,1,2,3].map(c =>
    border.map(i => data[i*4+c]).sort((a,b) => a-b)[border.length/2]);
  const [r,g,b,a] = channels;
  const background = (i:number) => data[i*4+3] < 65 || (a > 180 &&
    Math.max(Math.abs(data[i*4]-r), Math.abs(data[i*4+1]-g), Math.abs(data[i*4+2]-b)) <= 16);
  if (border.filter(background).length < border.length*.62) return;
  const queue = new Int32Array(n), mask = new Uint8Array(n).fill(1);
  let end = 0;
  const visit = (i:number) => {
    if (mask[i] && background(i)) { mask[i] = 0; queue[end++] = i; }
  };
  for (const i of border) visit(i);
  for (let j=0; j<end; j++) {
    const p = queue[j];
    if (p%w) visit(p-1);
    if (p%w !== w-1) visit(p+1);
    visit(p-w); visit(p+w);
  }
  if (end < n*.08 || end > n*.96) return;
  const body = components(mask, w, n*.04, true);
  let x = w, y = h, right = 0, bottom = 0;
  for (let i=0; i<n; i++) if (body[i]) {
    x = Math.min(x,i%w); y = Math.min(y, Math.floor(i/w));
    right = Math.max(right,i%w); bottom = Math.max(bottom,Math.floor(i/w));
  }
  const bounds = {x,y,width:right-x+1,height:bottom-y+1};
  if (bounds.width >= w*.45 && bounds.height >= 30) return {body, bounds, transparent:a < 65};
}

const directions = Array.from({length:64}, (_,i) => [Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32)]);
function detectWheels(gray: Uint8Array, w:number, b:Bounds): Wheel[] {
  // Vote for centers along both normals of prominent edges. A wheel needs
  // concentric evidence from its spokes, rim, and dark tire, on both axles.
  const votes = new Uint32Array(gray.length);
  const minR = Math.round(b.width*.048), maxR = Math.round(Math.min(b.width*.125,b.height*.36));
  const start = Math.floor(b.y+.35*b.height), end = b.y+b.height-1;
  if (maxR < 8 || start <= 0) return [];
  for (let y=start; y<end; y++) for (let x=b.x+1; x<b.x+b.width-1; x++) {
    const i = y*w+x;
    const dx = gray[i+1]-gray[i-1], dy = gray[i+w]-gray[i-w];
    const length = Math.hypot(dx,dy);
    if (length < 32) continue;
    for (let r=Math.floor(.52*minR); r<=maxR; r++) {
      const nx = Math.round(r*dx/length), ny = Math.round(r*dy/length);
      if (x+nx >= 0 && x+nx < w) votes[i+nx+ny*w]++;
      if (x-nx >= 0 && x-nx < w) votes[i-nx-ny*w]++;
    }
  }
  const found: Wheel[] = [];
  for (const side of [.07,.61]) {
    let peak = 0, cx = 0, cy = 0;
    for (let y=Math.round(b.y+.5*b.height); y<=end-minR; y++) {
      for (let x=Math.round(b.x+b.width*side); x<b.x+b.width*(side+.32); x++) {
        const i = y*w+x;
        let v = 0;
        for (let j=i-w; j<=i+w; j+=w) v += votes[j-1]+votes[j]+votes[j+1];
        if (v > peak) { peak = v; cx=x; cy=y; }
      }
    }
    if (peak < 6*minR) return [];
    // Refine the face separately: spoke edges alone can overestimate it.
    let score = 0, best: Wheel | undefined;
    for (let dy=-3;dy<=3;dy++) for (let dx=-3;dx<=3;dx++) {
      const x=cx+dx, y=cy+dy;
      const ring = (r:number) => {
        let total = 0;
        for (const [vx,vy] of directions) total += gray[Math.round(y+r*vy)*w+Math.round(x+r*vx)] ?? 255;
        return total/directions.length;
      };
      const rings = Array.from({length:maxR+6}, (_,r) => ring(r));
      for (let face=Math.round(minR*.75); face<maxR-4; face++) {
        if (x-face<0 || x+face>=w || y+face>end) continue;
        const contrast = .5*(rings[face-2]+rings[face-1]-rings[face+1]-rings[face+2]);
        if (contrast < 10) continue;
        for (let radius=Math.max(minR,Math.round(face*1.12)); radius<=Math.min(maxR,face*1.6,end-y+3); radius++) {
          const tire = rings[Math.round((radius+face)/2)];
          if (tire > 118) continue;
          const edge = rings[radius+2]-rings[radius-2];
          const value = contrast + .22*edge - .28*tire - Math.abs(face-.79*radius);
          if (value > score) { score=value; best={x,y,radius,face}; }
        }
      }
    }
    if (!best || score < 10) return [];
    found.push(best);
  }
  const [l,r] = found;
  if (Math.abs(l.y-r.y) > .75*l.radius || Math.abs(l.radius-r.radius) > .35*l.radius) return [];
  return found;
}

function optics(photo: Raster, gray: Uint8Array, b:Bounds, body?:Uint8Array) {
  // A compact patch of red near one end is evidence for a taillight.
  // The shorter silhouette at the other end is a weaker cue for the hood.
  const ends = [0,1].map(side => {
    let red = 0, area = 0, contrast = 0, px = 0, py = 0;
    for (let y=b.y; y<b.y+b.height*.69; y++) for (let dx=0; dx<b.width*.17; dx++) {
      const x = b.x+(side ? b.width-1-dx : dx);
      const i = y*photo.width+x;
      if (body && !body[i]) continue;
      area++;
      if (y < b.y+b.height*.25) continue;
      const r = photo.data[4*i], g = photo.data[4*i+1], blue = photo.data[4*i+2];
      if (r > 100 && r > 1.5*g && r > 1.45*blue) red++;
      if (dx < b.width*.02 || y > b.y+b.height*.62 || gray[i] < 110) continue;
      const v = Math.max(0, Math.abs(gray[i+photo.width]-gray[i-photo.width])-40);
      contrast += v;
      px += v*x; py += v*y;
    }
    return {area,red,light:contrast > b.width*3 ?
      {x:px/contrast, y:py/contrast, span:b.width*.11} : undefined};
  });
  const [l,r] = ends;
  const tail = Math.abs(r.red-l.red) > Math.max((r.red+l.red)*.4, b.width*b.height*.0002);
  if (!tail && Math.abs(l.area-r.area) < .08*(l.area+r.area)) return {};
  const left = tail ? r.red > l.red : r.area > l.area;
  return {direction:left ? 'left' : 'right', headlight:ends[left ? 0 : 1].light};
}

function sheetMetal(photo:Raster, b:Bounds, body:Uint8Array, wheels:Wheel[]) {
  // Estimate the door's chromaticity; don't guess a mask on a cluttered
  // background. Keep the ambiguous upper glazing and bumper grilles out.
  const w = photo.width;
  const median = (values:number[]) => values.sort((a,b) => a-b)[Math.floor(values.length*.5)];
  const sample = [0,1,2].map(c => {
    const values = [];
    for (let y=Math.floor(b.y+b.height*.51); y<b.y+b.height*.70; y++)
      for (let x=Math.floor(b.x+.37*b.width); x<b.x+.63*b.width; x++) {
        const i = y*w+x;
        if (body[i]) values.push(photo.data[4*i+c]);
      }
    return values.length ? median(values) : NaN;
  });
  const brightness = Math.max(...sample);
  if (!brightness || brightness < 34) return;
  const mask = new Uint8Array(body.length);
  for (let y=b.y; y<b.y+b.height*.855; y++) for (let x=b.x; x<b.x+b.width; x++) {
    const i = y*w+x;
    if (!body[i]) continue;
    const px = (x-b.x)/b.width, py = (y-b.y)/b.height;
    if (wheels.some(h => Math.hypot(h.x-x,h.y-y) < h.radius*1.01)) continue;
    const value = Math.max(photo.data[4*i],photo.data[4*i+1],photo.data[4*i+2]);
    // Require a closer match around glazing, lenses and the lower sill.
    // Gradual thresholds avoid straight cut lines across body panels.
    const ambiguity = Math.max(0,Math.min(1,Math.max(
      (.46-py)/.16, (py-.79)/.09, (.15-Math.min(px,1-px))/.12
    )));
    if (value >= brightness*(.49+ambiguity*.31) &&
      sample.every((v,c) => Math.abs(v/brightness-photo.data[4*i+c]/value) < .18-.075*ambiguity)) mask[i] = 1;
  }
  // Reject isolated bright reflections inside windows and lights.
  return components(mask, w, b.width*b.height*.003);
}

export function analyzeProfile(photo: Raster) {
  const {width:w,height:h,data} = photo;
  const gray = new Uint8Array(w*h);
  for (let i=0; i<gray.length;i++) {
    const a = data[i*4+3]/255;
    gray[i] = (data[i*4]*.3+data[i*4+1]*.59+data[i*4+2]*.11)*a + 255*(1-a);
  }
  const cut = cutout(photo);
  const bounds = cut?.bounds ?? {x:0,y:0,width:w,height:h};
  const wheels = detectWheels(gray, w, bounds);
  const lights = optics(photo,gray,bounds,cut?.body);
  const paint = cut && wheels.length ? sheetMetal(photo,bounds,cut.body,wheels) : undefined;
  if (lights.direction === 'right') wheels.reverse();
  return {wheels, ...lights, outline:cut?.transparent ? undefined : cut?.body, transparent:cut?.transparent, paint};
}
