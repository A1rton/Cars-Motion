import { button, el } from './configurator-fields';

// Estimate the background from the four corners, then remove only connected
// pixels. A dark spoke or a highlight inside the rim must keep its original RGB.
function isolate(canvas: HTMLCanvasElement) {
  const {width:w,height:h} = canvas;
  const ctx = canvas.getContext('2d')!;
  const frame = ctx.getImageData(0,0,w,h);
  const pixels = frame.data;
  const samples = [0,w-1,w*(h-1),w*h-1].map(i=>pixels.slice(i*4,i*4+4));
  const queue = new Int32Array(w*h), visited = new Uint8Array(w*h);
  let read=0, write=0;
  function add(i:number) {
    if (visited[i]) return;
    visited[i]=1;
    const k=i*4;
    if (pixels[k+3] > 12 && !samples.some(p => p[3] > 230 &&
      Math.max(Math.abs(pixels[k]-p[0]),Math.abs(pixels[k+1]-p[1]),Math.abs(pixels[k+2]-p[2])) < 34)) return;
    pixels[k+3]=0;
    queue[write++]=i;
  }
  for(let x=0;x<w;x++){add(x);add(w*(h-1)+x);}
  for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
  while(read<write) {
    const i=queue[read++];
    if(i%w) add(i-1);
    if(i%w<w-1) add(i+1);
    if(i>=w) add(i-w);
    if(i<w*(h-1)) add(i+w);
  }
  let left=w,top=h,right=0,bottom=0;
  for(let i=0;i<w*h;i++) if(pixels[i*4+3]>40) {
    const x=i%w,y=Math.floor(i/w);
    left=Math.min(x,left);right=Math.max(x,right);
    top=Math.min(y,top);bottom=Math.max(y,bottom);
  }
  const side=Math.max(right-left+1,bottom-top+1);
  if(side < Math.min(w,h)*.12 || write < w*h*.08) return null;
  ctx.putImageData(frame,0,0);
  return {x:(left+right+1)/2,y:(top+bottom+1)/2,side};
}

export async function wheelPhoto(file:File, parent:HTMLElement):Promise<Blob|null> {
  const photo=await createImageBitmap(file);
  if (photo.width*photo.height>24000000) {
    photo.close();
    throw Error('La foto supera los 24 megapíxeles. Elegí una copia de menor resolución.');
  }
  const scale=Math.min(1,1200/Math.max(photo.width,photo.height));
  const src=el('canvas');
  src.width=Math.round(photo.width*scale);
  src.height=Math.round(photo.height*scale);
  src.getContext('2d')!.drawImage(photo,0,0,src.width,src.height);
  const detected=isolate(src);
  const initial=detected || {x:src.width/2,y:src.height/2,side:Math.min(src.width,src.height)};
  let {x,y,side}=initial;
  let manual=!detected;
  const dialog=el('dialog','','wheel-dialog');
  const heading=el('h2','Revisá la llanta');
  heading.id='wheel-crop-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  const result=el('canvas');
  result.tabIndex=0;
  result.setAttribute('aria-label','Vista previa del recorte de la llanta');
  result.setAttribute('aria-describedby','wheel-crop-help');
  result.width=result.height=Math.min(768,Math.round(side));
  const ctx=result.getContext('2d')!;
  const n=result.width;
  function draw(){
    ctx.clearRect(0,0,n,n);
    ctx.save();
    if(manual){
      ctx.beginPath();
      ctx.arc(n/2,n/2,n*.48,0,Math.PI*2);
      ctx.clip();
    }
    const factor=n*.96/side;
    ctx.translate(n/2,n/2);
    ctx.scale(factor,factor);
    ctx.translate(-x,-y);
    // Pan and zoom must sample the same isolated pixels as the initial preview.
    ctx.drawImage(src,0,0);
    ctx.restore();
  }
  const zoom=(factor:number)=>{
    manual=true;
    side=Math.min(Math.max(src.width,src.height)*1.5,Math.max(20,side*factor));
    draw();
  };
  function move(dx:number,dy:number) {
    manual=true;
    x=Math.max(0,Math.min(src.width,x-dx));
    y=Math.max(0,Math.min(src.height,y-dy));
    draw();
  }
  const moves:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  result.onkeydown=e=>{
    const direction=moves[e.key];
    if (!direction) return;
    e.preventDefault();
    move(direction[0]*side/40,direction[1]*side/40);
  };
  result.onpointerdown=e=>result.setPointerCapture(e.pointerId);
  result.onpointermove=e=>{
    if(!result.hasPointerCapture(e.pointerId)) return;
    const unit=side/(.96*result.getBoundingClientRect().width);
    move(e.movementX*unit,e.movementY*unit);
  };
  const reset=()=>{({x,y,side}=initial);manual=!detected;draw();};
  const help=el('p','Para centrar la llanta, arrastrá la foto o usá las flechas del teclado o de la pantalla.');
  help.id='wheel-crop-help';
  const arrows=el('div','','wheel-pan');
  for(const [key,symbol,name] of [['ArrowLeft','←','izquierda'],['ArrowRight','→','derecha'],['ArrowUp','↑','arriba'],['ArrowDown','↓','abajo']]) {
    const [dx,dy]=moves[key];
    const control=button(symbol,()=>move(dx*side/40,dy*side/40));
    control.setAttribute('aria-label','Mover la foto hacia '+name);
    arrows.append(control);
  }
  dialog.append(heading,help,result,arrows,button('Alejar',()=>zoom(1.1)),button('Acercar',()=>zoom(.9)),button('Restablecer',reset),
    el('hr'),button('Cancelar',()=>dialog.close()),button('Usar foto',()=>dialog.close('ok')));
  parent.append(dialog);
  draw();
  try {
    await new Promise<void>(resolve=>{dialog.onclose=()=>resolve();dialog.showModal();});
    if(dialog.returnValue!=='ok') return null;
    return await new Promise<Blob>((resolve,reject)=>result.toBlob(b=>b?resolve(b):reject(Error('Probá con otra fotografía.')),'image/png'));
  } finally {
    photo.close();
    dialog.remove();
  }
}
