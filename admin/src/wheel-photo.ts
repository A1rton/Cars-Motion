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
    throw Error('La foto es demasiado grande. Elegí otra más liviana.');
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
  const result=el('canvas');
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
  result.onpointerdown=e=>result.setPointerCapture(e.pointerId);
  result.onpointermove=e=>{
    if(!result.hasPointerCapture(e.pointerId)) return;
    manual=true;
    const unit=side/(.96*result.getBoundingClientRect().width);
    x=Math.max(0,Math.min(src.width,x-e.movementX*unit));
    y=Math.max(0,Math.min(src.height,y-e.movementY*unit));
    draw();
  };
  const reset=()=>{({x,y,side}=initial);manual=!detected;draw();};
  dialog.append(el('h2','Revisá la llanta'),el('p',detected?'Arrastrá para ajustar el recorte si hace falta.':'Centrala arrastrando la foto o elegí otra más clara.'),
    result,button('Alejar',()=>zoom(1.1)),button('Acercar',()=>zoom(.9)),button('Restablecer',reset),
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
