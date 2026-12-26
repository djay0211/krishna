(()=>{
 const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const outfit=all('#outfits button'),palette=all('.swatches button'),stage=one('#runway'),ring=one('#orbit'),thumbs=one('#views'),caption=one('#design');
 let garment=0,tone=0,angle=0,request=0;
 const names=[
 ['Royal blue · Zari border','Royal blue · Straight kurta','Royal blue · Silk pleats'],
 ['Ruby · Bridal veil','Ruby · Patiala suit','Ruby · Brocade sari'],
 ['Emerald · Mirror work','Emerald · Anarkali','Emerald · Copper border'],
 ['Violet · Layered organza','Violet · Palazzo suit','Violet · Floral embroidery'],
 ['Marigold · Bandhani','Marigold · Sharara','Marigold · Contrast border']
 ];
 const gu=[
 ['રોયલ બ્લૂ · ઝરીની કિનારી','રોયલ બ્લૂ · સીધો કુર્તો','રોયલ બ્લૂ · સિલ્ક સાડી'],
 ['રૂબી · લગ્નનો ઘૂંઘટ','રૂબી · પટિયાલા સૂટ','રૂબી · બ્રોકેડ સાડી'],
 ['લીલો · આભલાંનું કામ','લીલો · અનારકલી','લીલો · તાંબાની કિનારી'],
 ['જાંબલી · લેયરવાળો લહેંગો','જાંબલી · પ્લાઝો સૂટ','જાંબલી · ફૂલની ભરતકામવાળી સાડી'],
 ['કેસરી · બાંધણી','કેસરી · શરારા','કેસરી · લાલ કિનારી']
 ];
 const label=()=>caption.textContent=(document.documentElement.lang==='gu'?gu:names)[tone][garment];
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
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
   const token=++request;
   outfit.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===garment)));
   palette.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===tone)));
   const src=window.collection[tone?tone+2:garment];
   if(!images.has(src)){const img=new Image();img.src=src;images.set(src,img)}
   const img=images.get(src);await img.decode();if(token!==request)return;
   const cols=3,rows=tone?3:2,count=tone?3:6;
   const w=Math.floor(img.width/cols),h=Math.floor(img.height/rows);
   ring.replaceChildren();thumbs.replaceChildren();label();
   for(let i=0;i<count;i++){
    const panel=document.createElement('canvas'),b=document.createElement('button');
    const bounds=[[0,h,2*h],[0,511,1023,1536],[0,509,1022,1536],[0,512,1024,1536],[0,491,1002,1536]][tone];
    const row=tone?garment:Math.floor(i/3);
    panel.width=w-6;panel.height=bounds[row+1]-bounds[row]-6;
    panel.getContext('2d').drawImage(img,i%3*w+3,bounds[row]+3,panel.width,panel.height,0,0,panel.width,panel.height);
    b.setAttribute('aria-label','View '+(i+1));b.onclick=()=>go(i);
    b.style.backgroundImage='url('+panel.toDataURL('image/webp',.72)+')';
    ring.append(panel);thumbs.append(b)
   }
   go(0);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ring.animate([{opacity:.35},{opacity:1}],{duration:360})
 }
 outfit.forEach((b,i)=>b.onclick=()=>{garment=i;render()});
 palette.forEach((b,i)=>b.onclick=()=>{tone=i;render()});
 one('#prevLook').onclick=()=>go(angle-1);one('#nextLook').onclick=()=>go(angle+1);
 let startX=0,initial=0;
 stage.onpointerdown=e=>{startX=e.clientX;initial=angle;stage.setPointerCapture(e.pointerId)};
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))go(initial+Math.round((startX-e.clientX)/90))};
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(angle+(e.key==='ArrowLeft'?-1:1))}};
 render()
})();
