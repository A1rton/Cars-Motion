// Trace directed pixel edges. Opposite windings preserve holes in the native
// nonzero fill rule used by both Canvas and the public studio's clip paths.
export function contours(mask: Uint8Array, w: number, h: number, width: number, height: number) {
  const pitch = w + 1;
  const edges = new Uint8Array(pitch * (h + 1));
  const steps = [1, pitch, -1, -pitch];
  let edgeCount = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = x + y*w, p = i+y;
    if (!mask[i]) continue;
    if (!mask[i-w]) { edges[p] |= 1; edgeCount++; }
    if (x === w-1 || !mask[i+1]) { edges[p+1] |= 2; edgeCount++; }
    if (!mask[i+w]) { edges[p+pitch+1] |= 4; edgeCount++; }
    if (!x || !mask[i-1]) { edges[p+pitch] |= 8; edgeCount++; }
  }
  if (edgeCount > 200000) throw new Error('Demasiados bordes. Probá con una zona más uniforme.');
  let path = '';
  for (let start = 0; start < edges.length; start++) while (edges[start]) {
    let p = start, d = 0;
    const points = [];
    do {
      // Turn right first when two components touch at a single corner.
      const next = [d+1,d,d+3,d+2].find(i => edges[p] & (1 << (i%4)))! % 4;
      if (d !== next || p === start) points.push({x:p%pitch,y:Math.floor(p/pitch)});
      d = next;
      edges[p] &= ~(1 << d);
      p += steps[d];
    } while (p !== start);
    points.push(points[0]);
    const simplified = simplify(points, .72);
    if (simplified.length < 3) continue;
    path += 'M' + simplified.map(({x,y}) => Math.round(x*width/w) + ' ' + Math.round(y*height/h)).join('L') + 'Z';
    if (path.length > 120000) throw new Error('El contorno tiene demasiado detalle. Quitá las zonas pequeñas e intentá de nuevo.');
  }
  return path;
}

type Point = {x:number, y:number};

// Iterative Ramer-Douglas-Peucker. Cap the subdivision depth for noisy photos.
function simplify(points: Point[], tolerance: number) {
  const stack = [[0,points.length-1,0]], result: Point[] = [];
  while (stack.length) {
    const [a,b,depth] = stack.pop()!;
    const {x,y} = points[a], dx = points[b].x-x, dy = points[b].y-y;
    const length2 = dx*dx + dy*dy;
    let farthest = tolerance*tolerance, split = 0;
    for (let i = a+1; i < b; i++) {
      const px = points[i].x-x, py = points[i].y-y;
      const t = length2 ? Math.min(1, Math.max(0, (px*dx + py*dy)/length2)) : 0;
      const d = (px-t*dx)**2 + (py-t*dy)**2;
      if (d > farthest) { farthest = d; split = i; }
    }
    if (split && depth < 48) stack.push([split,b,depth+1],[a,split,depth+1]);
    else result.push(points[a]);
  }
  return result;
}
