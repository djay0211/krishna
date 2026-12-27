(()=>{
 const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const outfit=all('#outfits button'),palette=all('.swatches button'),stage=one('#runway'),ring=one('#orbit'),thumbs=one('#views'),caption=one('#design');
 let garment=0,tone=0,angle=0,request=0;
 const names=[
 ['Royal blue · Peacock sleeves','Royal blue · Printed flare','Royal blue · Kutch embroidery'],
 ['Ruby · Bridal beadwork','Ruby · Anarkali','Ruby · Bandhani'],
 ['Emerald · Puff sleeves','Emerald · Slit kurta','Emerald · Ajrakh'],
 ['Violet · Floral lace','Violet · Tiered dress','Violet · Mirror work'],
 ['Marigold · Haldi blouse','Marigold · Sharara','Marigold · Patchwork']];
 const looks=[
   ['kurti','Indigo print','Floral A-line','High-low hem','Lace yoke','Block-print flare'],
   ['punjabi','Phulkari Patiala','Jacket suit','Gold palazzo suit','Scalloped dupatta','Floral salwar'],
   ['gown','Velvet ball gown','Sequin mermaid','Satin drape','Tiered tulle','Floral gown'],
   ['lehenga','Gold brocade','Bridal zardozi','Peacock lehenga','Silver florals','Coral embroidery']
 ];
 function label(){
   const look=looks[garment-3];
   caption.textContent=look ? palette[tone].textContent.trim()+' · '+look[tone+1] : names[tone][garment];
 }
 function go(i){
   const n=ring.children.length;if(!n)return;
   angle=(i%n+n)%n;
   [...ring.children].forEach((el,j)=>{
    let k=(j-angle+n)%n;if(k>n/2)k-=n;
    el.style.transform='translate(-50%,-50%) translateX('+(k*91)+'%) translateZ('+(-Math.abs(k)*114)+'px) rotateY('+(-k*31)+'deg)';
    el.style.opacity=Math.abs(k)>1?'0':k?'.65':'1';
    el.style.zIndex=k?'0':'1';
    thumbs.children[j].setAttribute('aria-pressed',String(j===angle))
   });
 }
 const images=new Map();
 async function render(){
   const token=++request;label();
   outfit.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===garment)));
   palette.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===tone)));
   const look=looks[garment-3];
   const src=look?look[0]+'-look.webp':['blue','ruby','green','violet','yellow'][tone]+'-look.webp';
   if(!images.has(src)){const img=new Image();img.src=src;images.set(src,img)}
   const img=images.get(src);try{await img.decode()}catch{if(token===request){ring.replaceChildren();thumbs.replaceChildren();ring.textContent='Preview unavailable';}return}if(token!==request)return;
   const cols=3,count=3;
   const w=Math.floor(img.width/cols);
   ring.replaceChildren();thumbs.replaceChildren();
   for(let i=0;i<count;i++){
    const panel=document.createElement('canvas'),b=document.createElement('button');
    const bounds=look?Array.from({length:6},(_,j)=>Math.round(j*img.height/5)):[[0,456,981,1536],[0,472,980,1536],[0,468,1024,1536],[0,458,1023,1536],[0,475,1006,1536]][tone];
    const row=look?tone:garment;
    const edge=look?1:3;panel.width=w-6;panel.height=bounds[row+1]-bounds[row]-2*edge;
    panel.getContext('2d').drawImage(img,i%3*w+3,bounds[row]+edge,panel.width,panel.height,0,0,panel.width,panel.height);
    panel.setAttribute('role','img');panel.setAttribute('aria-label',outfit[garment].textContent+' · '+caption.textContent+' · '+['front','side','back'][i]);b.setAttribute('aria-label','View '+(i+1));b.onclick=()=>go(i);
    const mini=panel.cloneNode();mini.getContext('2d').drawImage(panel,0,0);mini.style.cssText='width:100%;height:100%;object-fit:cover;pointer-events:none';b.append(mini);
    ring.append(panel);thumbs.append(b)
   }
   go(0);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ring.animate([{opacity:.35},{opacity:1}],{duration:360})
 }
 outfit.forEach((b,i)=>b.onclick=()=>{if(garment!==i)caption.dataset.chosen='no';garment=i;render()});
 palette.forEach((b,i)=>b.onclick=()=>{caption.dataset.chosen='yes';tone=i;render()});
 one('#prevLook').onclick=()=>go(angle-1);one('#nextLook').onclick=()=>go(angle+1);
 let startX=0,initial=0;
 stage.onpointerdown=e=>{startX=e.clientX;initial=angle;stage.setPointerCapture(e.pointerId)};
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))go(initial+Math.round((startX-e.clientX)/90))};
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(angle+(e.key==='ArrowLeft'?-1:1))}};
 const loader=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){loader.disconnect();if(!request)render()}},{rootMargin:'160px'});loader.observe(stage);
})();
