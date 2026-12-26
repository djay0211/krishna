(()=>{
const holder=document.querySelector('#dress'), canvas=holder.querySelector('canvas:not(#catalog)'), buttons=[...document.querySelectorAll('.swatches button')], spin=document.querySelector('#spin');
let dragging=false,last=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=.18,visible=false;
const photo=document.querySelector('#catalog'),pc=photo.getContext('2d'),mode=document.querySelector('#mode'),views=document.querySelector('#views'),zoom=document.querySelector('#zoom');
let index=0,enlarged=false,picked='#244bce',imageMode=true;
const sheet=new Image();sheet.onload=paint;sheet.src=window.catalog;
function dye(data,hex){let k=parseInt(hex.slice(1),16),col=[k>>16,(k>>8)&255,k&255],high=Math.max(...col),low=Math.min(...col);col=col.map(x=>(x-low)/(high-low));for(let i=0;i<data.length;i+=4){let r=data[i],g=data[i+1],b=data[i+2],v=b-Math.max(r,g),a=Math.min(1,Math.max(0,(v-3)/19));if(!a)continue;let min=Math.min(r,g),brightness=(b-min)*1.13;for(let j=0;j<3;j++)data[i+j]=data[i+j]*(1-a)+a*(min+brightness*col[j])}}
function paint(){if(!sheet.naturalWidth)return;let w=sheet.width/3,h=sheet.height/2;photo.width=w-4;photo.height=h-4;pc.drawImage(sheet,index%3*w+2,Math.floor(index/3)*h+2,w-4,h-4,0,0,w-4,h-4);let frame=pc.getImageData(0,0,w-4,h-4);dye(frame.data,picked);pc.putImageData(frame,0,0);views.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function go(i){index=(i+6)%6;paint()}
for(let i=0;i<6;i++){const b=document.createElement('button');b.setAttribute('aria-label','View '+(i+1));b.style.backgroundImage='url('+window.catalog+')';b.style.backgroundPosition=(i%3*50)+'% '+(i<3?0:100)+'%';b.onclick=()=>go(i);views.appendChild(b)}
let x0=0,start=0;photo.onpointerdown=e=>{x0=e.clientX;start=index;photo.setPointerCapture(e.pointerId)};photo.onpointermove=e=>{if(photo.hasPointerCapture(e.pointerId)){let n=start+Math.round((x0-e.clientX)/45);if((n+60)%6!==index)go(n+60)}if(enlarged){let rect=photo.parentNode.getBoundingClientRect();photo.style.transformOrigin='50% '+Math.min(100,Math.max(0,100*(e.clientY-rect.top)/rect.height))+'%'}};
photo.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}};
zoom.onclick=()=>{enlarged=!enlarged;photo.style.transform=enlarged?'scale(1.65)':'none';zoom.textContent=enlarged?'−':'+'};
function chooseMode(isPic){imageMode=isPic;holder.classList.toggle('isPhoto',isPic);mode.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(!isPic))));if(isPic)paint();else resize()}
mode.children[0].onclick=()=>chooseMode(true);mode.children[1].onclick=()=>chooseMode(false);
document.querySelector('#prevLook').onclick=()=>go(index-1);document.querySelector('#nextLook').onclick=()=>go(index+1)


const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,100),model=new T.Group();scene.add(model);camera.position.set(0,.4,8.6);camera.lookAt(0,0,0);
const material=(color,metalness=.1,roughness=.52)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
const silk=material('#244bce',.27,.39),gold=material('#ffd48a',.56,.29),dummy=material('#d6b796'),dark=material('#543b2c'),thread=material('#fff1c8',.23);
function add(geo,mat){let m=new T.Mesh(geo,mat);model.add(m);return m}
function ball(x,y,z,r,mat){let m=add(new T.SphereGeometry(r,18,12),mat);m.position.set(x,y,z);return m}
function surface(profile,mat,fold=0,aspect=.83){
let pos=[],uv=[],ind=[],cols=fold?320:96;
profile.forEach(([y,r],j)=>{for(let i=0;i<=cols;i++){
let a=i*Math.PI*2/cols,t=(.665-y)/2.575,p=a+.046*Math.sin(5*a+t)+.018*Math.cos(9*a-2*t)+.028*t*Math.sin(2*a);
let f=r+fold*(.062*Math.cos(18*p+1.8*t)+.025*Math.sin(37*p+t)+.018*Math.sin(9*p))*(.12+1.33*t);
let yy=y+fold*t*t*(.017*Math.sin(18*p)+.019*Math.cos(7*a));
if(mat===silk&&!fold&&j<3)yy-=(1-j/3)*.29*Math.pow(Math.abs(Math.cos(a)),3);
pos.push(f*Math.sin(a),yy,aspect*f*Math.cos(a));
uv.push(i/cols*(fold?4:2),fold?1-t:.44-.409*j/(profile.length-1));
if(j&&i<cols){let k=j*(cols+1)+i,l=k+1;ind.push(k-cols-1,k,l,l,l-cols-1,k-cols-1)}}})
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();add(g,mat)}
surface([[1.96,.15],[1.8,.165],[1.71,.24],[1.62,.48],[1.54,.555],[1.25,.51],[.95,.385],[.62,.338],[.3,.46]],dummy);
surface([[2.02,0],[2.01,.158],[1.95,.18],[1.92,.15]],gold);ball(0,2.09,0,.073,dark)
surface([[1.68,.31],[1.59,.55],[1.52,.57],[1.27,.54],[1.17,.508],[.96,.423],[.83,.387]],silk);
for(let side of [-1,1]){let cap=ball(side*.457,1.506,0,.177,silk);cap.scale.set(1,.74,1);let sleeve=add(new T.CylinderGeometry(.166,.18,.52,40),silk);sleeve.position.set(side*.54,1.352,0);sleeve.rotation.z=side*.33;let cuff=add(new T.CylinderGeometry(.182,.185,.064,40),gold);cuff.position.set(side*.617,1.115,0);cuff.rotation.z=side*.33}
function radius(y){let t=(.664-y)/2.57;return .37+.64*t+.425*t*t}
function band(top,bottom,mat,plus=0){surface(Array.from({length:Math.max(3,Math.ceil((top-bottom)*14))},(_,i,a)=>[]).map((_,i,a)=>{let y=top+(bottom-top)*i/(a.length-1);return [y,radius(y)+plus]}),mat,1,.94)}
band(.665,-1.91,silk);
const texEl=document.createElement('canvas'),tx=texEl.getContext('2d'),weaveImg=new Image(),tex=new T.CanvasTexture(texEl);
tex.wrapS=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
function updateFabric(){if(!weaveImg.naturalWidth)return;texEl.width=texEl.height=1024;tx.drawImage(weaveImg,0,0,1024,1024);let pixels=tx.getImageData(0,0,1024,1024);dye(pixels.data,picked);tx.putImageData(pixels,0,0);tex.needsUpdate=true;silk.color.set(0xffffff);silk.map=tex;silk.bumpMap=tex;silk.bumpScale=.003;silk.roughness=.54;silk.metalness=.09;silk.needsUpdate=true;draw()}
weaveImg.onload=updateFabric;weaveImg.src=window.weave;
scene.add(new T.HemisphereLight(0xfffaff,0xdeebff,1.72));for(let [x,y,z,p] of [[4,4,5,2.25],[-3,3,-4,3.4],[-4,1,3,.74]]){let l=new T.DirectionalLight(0xfff5ec,p);l.position.set(x,y,z);scene.add(l)}
buttons.forEach(b=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));b.dataset.picked='true';picked=b.dataset.color;paint()});let renderer,ctx;
if(canvas.getContext('webgl2',{antialias:true,alpha:true})){renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))}
else {mode.hidden=true;return}
function resize(){let w=holder.clientWidth,h=holder.clientHeight-56;camera.aspect=w/h;camera.position.z=Math.max(8.6,6.1/camera.aspect);camera.updateProjectionMatrix();if(renderer)renderer.setSize(w,h,false);else{canvas.width=w;canvas.height=h}draw()}
function draw(){if(imageMode)return;model.rotation.y=angle;if(renderer){renderer.render(scene,camera);return}
}
function state(){spin.textContent=auto?'Ⅱ':'▶';spin.setAttribute('aria-label',auto?'Pause rotation':'Rotate dress')}
spin.onclick=()=>{auto=!auto;state()};state();
canvas.onpointerdown=e=>{dragging=true;last=e.clientX;canvas.setPointerCapture(e.pointerId);auto=false;state()};canvas.onpointermove=e=>{if(dragging){angle+=(e.clientX-last)*.019;last=e.clientX;draw()}};canvas.onpointerup=canvas.onpointercancel=()=>dragging=false;
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();auto=false;state();angle+=e.key==='ArrowLeft'?-.3:.3;draw()}};
buttons.forEach(b=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));b.dataset.picked="true";picked=b.dataset.color;paint();updateFabric()});
new ResizeObserver(resize).observe(holder);new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(holder);let prev=0;
function frame(now){if(!imageMode&&visible&&auto&&now-prev>(renderer?25:84)){angle+=Math.min(110,now-prev)*.00056;draw();prev=now}requestAnimationFrame(frame)}resize();requestAnimationFrame(frame)
})();


