(function(L){
 'use strict';
 const A=L.assets,{ui,plants,methods,compare}=L.content,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x);},seg=(p,n)=>ease(p-n+1);
 const folders={chilli:'chilli',hibiscus:'hibiscus',snake:'snake-plant',potato:'potato',banana:'banana',fern:'fern',waterSpinach:'water-spinach',onion:'onion'},cache=new Map();
 function preload(s){const f=s.currentTab===1?folders[s.selectedPlant]:folders[methods[s.selectedMethod].plant];for(const k of Object.keys(A))if(k.startsWith(f+'/')||k.startsWith('tools/'))for(const src of [A[k].src,A[k].surfaceSrc,A[k].rootSrc].filter(Boolean))if(!cache.has(src)){const im=new Image();im.src=src;cache.set(src,im);}}
 const label=(x,y,text,cls='')=>`<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${text}</text>`;
 const line=(d,color='#92744b',w=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
 function pic(key,x,y,w,opacity=1){const a=A[key];if(!a||opacity<.002)return '';return `<image class="asset-photo" data-asset="${key}" href="${a.src}" x="${x}" y="${y}" width="${w}" height="${w*a.height/a.width}" opacity="${clamp(opacity)}" preserveAspectRatio="xMidYMid meet"/>`;}
 function floating(key,x,base,h,opacity=1,angle=0){const w=h*A[key].width/A[key].height;return `<g transform="translate(${x} ${base}) rotate(${angle})">${pic(key,-w/2,-h,w,opacity)}</g>`;}
 // One affine mapping is shared by the shoot, bulb/tuber and roots.
 let visualTime=0;
 const soilBottom=438;
 function fitHeight(key,above,ground=300){const a=A[key];return ground===300?Math.min(above,a.maxDisplayAbove||Infinity,(soilBottom-ground)*a.anchor/Math.max(.03,1-a.anchor)):above;}
 function pocketPath(x,y,wide=91,depth=136){return `M${x-7} ${y-1}C${x-wide*.35} ${y+10} ${x-wide*.91} ${y+25} ${x-wide} ${y+depth*.51}C${x-wide*1.04} ${y+depth*.77} ${x-wide*.65} ${y+depth} ${x} ${y+depth}C${x+wide*.65} ${y+depth} ${x+wide*1.04} ${y+depth*.77} ${x+wide} ${y+depth*.51}C${x+wide*.91} ${y+25} ${x+wide*.35} ${y+10} ${x+7} ${y-1}Z`;}
 function cutaway(x,y,amount=1,small=false){if(amount<=0)return '';const zone=x<550?'source':'destination',sx=x===280?97:x===810?627:x<550?24:644,w=x===280||x===810?366:402,path=pocketPath(x,y,(small?42:91)*Math.max(.001,ease(amount)),(small?65:136)*Math.max(.001,ease(amount)));return `<g class="soil-cutaway" data-site-x="${x}" data-site-y="${y}" mask="url(#${zone}-soil-alpha)"><defs><clipPath id="pocket-${x}"><path d="${path}"/></clipPath></defs><g clip-path="url(#pocket-${x})"><image href="${A['tools/soil'].src}" x="${sx}" y="${y-w*A['tools/soil'].height/A['tools/soil'].width*.19}" width="${w}" height="${w*A['tools/soil'].height/A['tools/soil'].width}" filter="url(#soil-depth)"/><path d="${path}" fill="url(#pocket-shade)"/></g><path d="M${x-7} ${y}Q${x} ${y+4} ${x+7} ${y}" fill="none" stroke="#5a3a23" stroke-width="2"/></g>`;}
 function plant(key,x,ground,above,opacity=1,root=1,reveal=1,showRoots=true,development=1){
  const a=A[key];if(!a||above<=0||opacity<.002)return '';
  const h=above/Math.max(.12,a.anchor),w=h*a.width/a.height,rh=h-above,axis=(a.junctionX??a.width/2)/a.width*w,left=x-axis,top=ground-above,water=ground===385||ground===345,inSoil=!water&&ground>=300&&ground<345,zone=x<550?'source':'destination',clip=water?'water-roots':inSoil?zone+'-observation':null;
  const im=`<image class="plant-photo" data-asset="${key}" href="${a.src}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  const id=key.replace(/\W/g,'-')+'-'+x+'-'+above.toFixed(2),shootScale=Math.max(.001,clamp(reveal));
  // Existing underground material stays fixed while the new shoot unfolds around
  // the exact same junction, without a horizontal crop through the leaf blades.
  const shoot=a.surfaceSrc?`<svg class="shoot-layer" x="${left}" y="${top}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${im.replace(a.src,a.surfaceSrc)}</svg>`:`<svg class="shoot-layer" x="${left}" y="${top}" width="${w}" height="${above}" viewBox="0 0 ${w} ${above}" overflow="hidden"><g transform="translate(${axis} ${above}) scale(${shootScale}) translate(${-axis} ${-above})">${im}</g></svg>`;
  let anatomy=im.replace(a.src,a.rootSrc||a.src);
  if(key==='potato/mature'&&showRoots){
   const k=w/a.width,centres=[[38,486,43,38,-35,65,454],[96,511,33,45,14,108,465],[146,523,25,40,6,149,485],[335,518,33,45,-15,317,477],[385,479,33,37,-25,367,453]],tuberId='tubers-'+id;
   anatomy=`<defs><mask id="${tuberId}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="white"/>${centres.map(([cx,cy,rx,ry,angle])=>`<ellipse cx="${cx*k}" cy="${cy*k}" rx="${rx*k}" ry="${ry*k}" transform="rotate(${angle} ${cx*k} ${cy*k})" fill="black"/>`).join('')}</mask></defs><g mask="url(#${tuberId})">${anatomy}</g>`;
   for(let i=0;i<centres.length;i++){const [cx,cy,rx,ry,angle,tx,ty]=centres[i],g=ease((development-i*.04)/Math.max(.3,1-i*.04)),len=ease(development*2.2),size=ry*2*k*g,ww=size*A['potato/tuber'].width/A['potato/tuber'].height;
    anatomy+=`<path class="potato-stolon" d="M${226*k} ${414*k}Q${(226+tx)/2*k} ${(ty-35)*k} ${tx*k} ${ty*k}" fill="none" stroke="#bbae82" stroke-width="${3*k}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-len}"/>`;
    if(g>0)anatomy+=`<g class="new-tuber" transform="translate(${tx*k} ${ty*k}) rotate(${angle})">${pic('potato/tuber',-ww/2,0,ww)}</g>`;
   }
  }
  return `<g class="plant-layer" transform="rotate(${(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(visualTime*2.2)*.22)} ${x} ${ground})" data-asset-key="${key}" data-site-x="${x}" data-site-y="${ground}" data-image-x="${left}" data-image-y="${top}" data-image-scale="${w/a.width}" opacity="${clamp(opacity)}">${shoot}${showRoots&&root>0&&rh>.1?`<g ${clip?`clip-path="url(#${clip})"`:''} ${inSoil?`mask="url(#${zone}-soil-alpha)"`:''}><svg class="root-window-content" data-root-ground="${ground}" data-image-x="${left}" x="${left}" y="${ground}" width="${w}" height="${Math.max(.01,rh*clamp(root))}" viewBox="0 ${above} ${w} ${Math.max(.01,rh*clamp(root))}" overflow="hidden">${anatomy}</svg></g>`:''}</g>`;
 }
 const shadow=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" fill="#392518" opacity=".2" filter="url(#contact-shadow)"/>`;
 // Match the soil photograph's irregular silhouette. Containers are never painted.
 function soilContour(x,y,w){const h=w*A['tools/soil'].height/A['tools/soil'].width,top=y-h*.19;return `M${x+w*.02} ${top+h*.35}L${x+w*.26} ${top+h*.025}Q${x+w*.35} ${top-h*.015} ${x+w*.98} ${top+h*.14}L${x+w*.985} ${top+h*.59}Q${x+w*.94} ${top+h*.76} ${x+w*.74} ${top+h*.97}L${x+w*.04} ${top+h*.82}Z`;}
 function soil(x,y,w,wet=0){const h=w*A['tools/soil'].height/A['tools/soil'].width,top=y-h*.19;return `${shadow(x+w*.48,top+h-1,w*.36)}${pic('tools/soil',x,top,w)}<path class="soil-moisture" d="${soilContour(x,y,w)}" fill="#2e241c" opacity="${wet*.11}"/>`;}
 function hit(x,y,w,h,action,text,active){return `<g class="scene-action ${active?'active':''}" role="button" tabindex="${active?0:-1}" aria-label="${text}" data-action="${action}" aria-disabled="${!active}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" class="hit-area"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" class="hit-outline"/></g>`;}
 function scissors(x,y,p,angle=-18){const f=ease(p/.38),close=15*Math.sin(clamp((p-.35)/.3)*Math.PI),w=145,h=w*A['tools/scissors'].height/A['tools/scissors'].width,px=w*.52,py=h*.52;return `<g class="cutting-tool" opacity="${p>.7?1-ease((p-.7)/.3):1}" transform="translate(${x+mix(30,0,f)} ${y-mix(24,0,f)}) rotate(${angle}) scale(-1 1)">${['upper','lower'].map((part,i)=>`<g transform="translate(${-w*.96+px} ${-h*.5+py}) rotate(${close*(i?-1:1)}) translate(${-px} ${-py})">${pic('tools/scissors-'+part,0,0,w)}</g>`).join('')}</g>`;}
 function dirt(x,y,p){if(p<=0||p>=1)return '';return `<g opacity="${Math.sin(p*Math.PI)}">${[0,1,2,3,4,5].map(i=>`<ellipse cx="${x+(i-2.5)*13*p}" cy="${y-35*Math.sin(p*Math.PI)+i%2*9}" rx="${2+i%3}" ry="2" fill="#8f6944"/>`).join('')}</g>`;}
 function trowel(x,y,p){const f=Math.sin(p*Math.PI);return `<g transform="translate(${x+f*28} ${y+f*16}) rotate(${-35+f*30})">${pic('tools/trowel',-22,-93,84)}</g>${dirt(x,y,p)}`;}
 function watering(u,targetX=845,surfaceY=300){
  const arrive=ease(u/.28),depart=ease((u-.82)/.18),tilt=ease((u-.18)/.18)*(1-ease((u-.75)/.18)),cx=targetX+mix(128,58,arrive)+depart*85,cy=surfaceY-70+depart*10,angle=-34*tilt,rad=angle*Math.PI/180,w=106,h=w*A['tools/watering-can'].height/A['tools/watering-can'].width;
  // The supplied can faces left. Its nozzle is measured at (26,120) on 383x316.
  const localX=w*(26/383-.5),localY=h*(120/316-.5),tx=cx+localX*Math.cos(rad)-localY*Math.sin(rad),ty=cy+localX*Math.sin(rad)+localY*Math.cos(rad),flow=ease((u-.28)/.1)*(1-ease((u-.78)/.08));
  let drops='';if(flow>0)for(let i=0;i<12;i++){const age=(u-.28)*9-i*.11;if(age<0)continue;const f=age%1,xx=mix(tx,targetX+(i%3-1)*4,f),yy=mix(ty,surfaceY+3,f*f);drops+=`<path class="water-drop" d="M${xx} ${yy}q-2 4 0 6q2-2 0-6" fill="#73bdd0"/>`;}
  return `<g class="watering-tool" data-water-source-x="${tx}" data-water-source-y="${ty}" data-water-target-x="${targetX}" data-water-target-y="${surfaceY}" opacity="${1-depart}" transform="translate(${cx} ${cy}) rotate(${angle})">${pic('tools/watering-can',-w/2,-h/2,w)}</g><g class="water-stream" opacity="${flow}">${drops}</g>`;
 }
 function lens(x,y,inside){return `<g transform="translate(${x} ${y})"><circle r="49" fill="#f9f5d9" fill-opacity=".91" stroke="#a08d5c" stroke-width="8"/><circle r="42" fill="none" stroke="#fff5c8" stroke-width="3"/>${inside}${line('M-34 35L-60 64','#927951',13)}</g>`;}
 function stages(items,p,x,y,root=1,shoot=1){
  const draw=(item,height=item[2],reveal=1,offset=item[3]||0)=>plant(item[1],x,y+offset,fitHeight(item[1],height,y+offset),1,root,reveal*shoot,true,item[1]==='potato/mature'?seg(p,7):1);
  const heights=items.map(item=>fitHeight(item[1],item[2],y+(item[3]||0)));
  if(p<=items[0][0])return draw(items[0],heights[0]);
  for(let i=0;i<items.length-1;i++)if(p<=items[i+1][0]){
   const prev=items[i],next=items[i+1],f=ease((p-prev[0])/(next[0]-prev[0])),height=mix(heights[i],heights[i+1],f),q=ease((f-.55)/.45),offset=mix(prev[3]||0,next[3]||0,f);
   if(prev[1]===next[1])return draw(next,height,1,offset);
   if(q<=.001)return draw(prev,prev[1]==='fern/prothallus'?28:height,1,offset);
   if(q>=.999)return draw(next,height);
   // A short complementary organic reveal replaces the old long transparent wipe.
   const id='grow-'+next[1].replace(/\W/g,'-')+'-'+x,cx=x,cy=y-10,rx=360*q,ry=430*q,shape=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
   return `<defs><mask id="${id}-in" maskUnits="userSpaceOnUse" x="${x-400}" y="0" width="800" height="490"><rect x="${x-400}" width="800" height="490" fill="black"/><g fill="white">${shape}</g></mask><mask id="${id}-out" maskUnits="userSpaceOnUse" x="${x-400}" y="0" width="800" height="490"><rect x="${x-400}" width="800" height="490" fill="white"/><g fill="black">${shape}</g></mask></defs><g mask="url(#${id}-out)">${draw(prev,prev[1]==='fern/prothallus'?28:height,1,offset)}</g><g mask="url(#${id}-in)">${draw(next,height,1,offset)}</g>`;
  }
  const last=items.length-1;return draw(items[last],heights[last]);
 }
 function single(s,t,mobile=false){
  visualTime=s.position;
  const p=s.position,m=s.selectedMethod,a=seg(p,1),b=seg(p,2),w=seg(p,3),r=seg(p,4),sh=seg(p,5),young=seg(p,6),grown=seg(p,7),idle=!s.isAnimating&&!s.isPlaying&&!s.paused&&s.mode==='manual',cp=idle&&p===0,ct=idle&&p===1&&m!=='spores',cw=idle&&p===2&&m!=='spores';
  let out=label(230,35,t(ui.parent),'zone-label')+label(845,35,t(ui.newPlant),'zone-label')+soil(24,300,402)+soil(644,300,402,w)+(((['seeds','underground','suckers'].includes(m)&&b>0)||p>3)?cutaway(845,300,['underground','suckers'].includes(m)?b:1,m==='spores'&&p<5.5):'')+label(845,472,t(m==='spores'?ui.moist:ui.soil),'small-label');
  if(m==='seeds'){
   out+=plant('chilli/mother',225,300,250,1,0,1,false);const x=mix(347,492,a),y=mix(210,287,a),h=mix(62,162,a),open=ease((a-.35)/.65);
   out+=floating('chilli/fruit',x-open*7,y,h,(1-open)*(1-ease(p-2)),-open*10)+floating('chilli/fruit-open',x+open*6,y,h,open*(1-ease(p-2)),open*8);
   if(a>.4&&p<=3)out+=floating('chilli/seed',mix(x+10,845,b),mix(y-63,336,b)+5,18*(1-b*.25),1,25*b);
   if(p>3)out+=stages([[3,'chilli/seed',15,41],[3.8,'chilli/germinated',24,41],[4.5,'chilli/seedling',80],[5.2,'chilli/young',145],[6,'chilli/flowering',211],[7,'chilli/fruiting',250]],p,845,300,r);
   out+=hit(302,110,100,150,'part',t(ui.open),cp);
  }else if(m==='cuttings'){
   const take=ease((a-.52)/.48);out+=plant('hibiscus/mother',225,300,250,1,0,1,false)+line('M285 225L350 162','#658344',7);const x=mix(mix(350,500,take),845,b),y=mix(mix(174,267,take),300,b),h=mix(110,130,take),trim=ease((take-.3)/.7);
   if(p<=3)out+=b===1?plant('hibiscus/cutting',845,300,130,1,0):floating('hibiscus/branch',x,y,h,1-trim,-16*(1-a))+floating('hibiscus/cutting',x,y,h,trim);
   if(p>3)out+=stages([[3,'hibiscus/cutting',130],[4,'hibiscus/rooted',130],[5,'hibiscus/rooted',145],[6,'hibiscus/seedling',190],[7,'hibiscus/mother',250]],p,845,300,r);
   if(a>0&&a<1)out+=`<g opacity="${Math.sin(a*Math.PI)}" transform="translate(${x+36*a} ${y-95+45*a}) rotate(${a*50})"><svg width="34" height="40" viewBox="80 65 80 85">${pic('hibiscus/branch',0,0,200)}</svg></g>`;
   if(p<1)out+=scissors(350,162,a);out+=hit(319,115,230,120,'part',t(ui.cut),cp);
  }else if(m==='leaves'){
   const take=ease((a-.52)/.48);out+=plant('snake-plant/mother',225,300,250,1,0,1,false);const x=mix(mix(310,502,take),845,b),y=mix(mix(299,264,take),300,b);
   if(p<=3)out+=b===1?plant('snake-plant/leaf',845,300,171,1,0):floating('snake-plant/leaf',x,y,mix(168,171,take),1,27*(1-take));
   if(p>3)out+=stages([[3,'snake-plant/leaf',171],[4,'snake-plant/rooted',171],[5.4,'snake-plant/budding',171],[7,'snake-plant/young',183]],p,845,300,r);
   if(p<1)out+=scissors(315,287,a,27);if(p>=1&&p<2)out+=label(502,305,t(ui.base),'part-label');out+=hit(280,100,230,210,'part',t(ui.leaf),cp);
  }else if(m==='underground'){
   out+=plant('potato/mature',225,300,240,1,0,1,false);const x=mix(mix(340,485,a),845,b),y=mix(mix(319,297,a),392,b);
   if(p<=3)out+=`<g ${b>.99?'clip-path="url(#destination-observation)" mask="url(#destination-soil-alpha)"':''}>${floating('potato/tuber',x,y,mix(110,82,b),1-a)+floating('potato/eyes',x,y,mix(110,90,b),a)}</g>`;
   if(a>.02&&p<2)out+=`<g opacity="${a*(1-b)}">${lens(500,140,floating('potato/eyes',0,34,65))}${label(500,77,t(ui.bud),'part-label')}</g>`;
   if(p>3&&p<4)out+=plant('potato/sprouting',845,300,90,1,1,r);
   if(p>=4)out+=stages([[4,'potato/sprouting',90],[5.5,'potato/young',166],[6,'potato/mature',200],[7,'potato/mature',242]],p,845,300,r);
   if(grown>.5){const a=A['potato/mature'],k=mix(200,242,grown)/(a.anchor*a.height),g=ease((grown-.12)/.88),tx=845+(317-a.junctionX)*k+10*g,ty=300+(477-a.anchor*a.height)*k+24*g;out+=label(940,413,t(ui.newTubers),'anatomy-label')+line(`M938 398Q925 380 ${tx} ${ty}`,'#e4c987',1.7,'class="tuber-pointer"');}
   out+=hit(270,220,150,110,'part',t(ui.magnify),cp);
  }else if(m==='suckers'){
   out+=`<defs><mask id="banana-parent"><rect width="1100" height="480" fill="white"/><rect x="252" y="225" width="65" height="77" fill="black" opacity="${a}"/></mask></defs><g mask="url(#banana-parent)">${plant('banana/mother',225,300,250,1,0,1,false)}</g>`;
   const d=ease((a-.2)/.8),x=mix(mix(274,503,d),845,b),y=mix(mix(300,265,d),300,b);
   if(p<=3)out+=plant('banana/sucker',x,y,mix(80,115,a),1,a>0||b===1?1:0,1,true);
   if(p>3)out+=stages([[3,'banana/sucker',115],[4.8,'banana/sucker',145],[5.8,'banana/young',195],[7,'banana/mature',250]],p,845,300,1);
   if(p>0&&p<1)out+=trowel(286,293,a);out+=hit(248,211,86,100,'part',t(ui.separate),cp);
  }else{
   out+=plant('fern/mother',225,300,235,1,0,1,false)+`<g transform="translate(470 285) scale(${Math.cos(a*Math.PI)} 1)" opacity="${1-ease(p-3)}">${floating('fern/frond',0,0,168)}</g>`;
   if(p>=1&&p<3)out+=lens(526,145,`<g opacity="${b}">${floating('fern/sporangia',0,24,64)}</g>`)+label(510,77,t(ui.sori),'part-label');
   if(p>=2)out+=`<g>${Array.from({length:mobile?13:23},(_,i)=>{const f=clamp(w*1.5-i*.018),x=mix(526,807+i%7*12,ease(f)),y=mix(150,306,ease(f))+Math.sin(f*Math.PI*2+i)*12*Math.sin(f*Math.PI);return `<circle cx="${x}" cy="${y}" r="${1.1+i%3*.35}" fill="#9b703c" opacity="${clamp(f*6)}"/>`;}).join('')}</g>`;
   if(p>3)out+=stages([[3,'fern/prothallus',.5],[5,'fern/prothallus',28],[6,'fern/young',130],[7,'fern/mother',250]],p,845,300,r);
   out+=hit(351,122,230,190,'part',t(ui.flip),cp)+hit(474,90,112,115,'magnify',t(ui.magnify),idle&&p===1)+hit(475,90,112,115,'release',t(ui.release),idle&&p===2);
  }
  if(m!=='spores')out+=((cw||p>2&&p<3)?watering(w,['leaves','suckers'].includes(m)?845:845,300):'')+hit(916,182,123,99,'water',t(ui.water),cw)+hit(635,228,420,213,'plant',t(ui.plantHere),ct)+(ct?hit(426,140,150,160,'material',t(ui.material),true):'');
  if(b>0&&b<1&&m!=='spores')out+=dirt(845,302,b);
  if(mobile){const filter=allowed=>out.replace(/<g class="scene-action[\s\S]*?<\/g>/g,g=>allowed.some(a=>g.includes(`data-action="${a}"`))?g:'');return wrap(`<svg width="600" height="450" viewBox="35 0 560 480">${filter(['part','material','magnify','release'])}</svg><svg y="450" width="600" height="450" viewBox="600 0 490 480">${filter(['plant','water'])}</svg>`,t(plants[methods[m].plant]),'600 900');}
  return wrap(out,t(plants[methods[m].plant]),'1100 480');
 }
 function comparison(s,t,mobile=false){visualTime=s.position;const p=s.position,d=compare[s.selectedPlant],group=folders[s.selectedPlant],placed=seg(p,1),water=seg(p,2);let out='';
  for(let side=0;side<2;side++){
   const x=side?810:280,inWater=side&&s.selectedPlant==='waterSpinach',n=Math.min(6,Math.floor(p)),g=mix(d.rates[side][n],d.rates[side][n+1],ease(p-n));
   out+=label(x,35,t(side?methods[d.right].name:methods.seeds.name),'zone-label');
   if(inWater)out+=`${shadow(x,459,80)}${pic('tools/beaker',x-88,244,176)}`;else out+=soil(x-183,300,366,water)+((p>1||group==='onion'&&side===1&&placed>0)?cutaway(x,300,group==='onion'&&side===1?placed:p>1?Math.min(1,g*3):0):'');
   if(side===0){
    if(group==='hibiscus'){
     const opened=ease(p/.32),retire=ease((p-.65)/.35),podX=x-35-retire*35,podY=208-retire*20;
     if(p<1)out+=floating('hibiscus/pod',podX,podY,90,(1-opened)*(1-retire),-retire*12)+floating('hibiscus/pod-open',podX,podY,90,opened*(1-retire),-retire*12);
     if(p<1.15)for(let i=0;i<5;i++){const fall=ease((p-.25-i*.065)/.38),buried=ease((p-.82-i*.025)/.2);out+=`<g opacity="${1-buried}"><svg x="${mix(x-25+i*3,x+(i-2)*6,fall)-5}" y="${mix(183+i*2,320+i%2*4,fall)-5}" width="10" height="10" viewBox="0 0 115 120">${pic('hibiscus/seeds',0,0,243)}</svg></g>`;}
     if(p>.45&&p<1)out+=dirt(x,302,(p-.45)/.55);
    }else if(p<1.35)out+=floating(group+'/seeds',x,mix(197,337,placed),40,1-ease((p-1)/.35));
    if(g>0)out+=stages([[0,group+'/seedling',.5],[1,group+'/seedling',65],[2,group+'/seedling',120],[4,group+'/mother',250]],g,x,300,clamp(g));
   }else if(group==='onion'){
    if(p<=1)out+=`<g ${placed>.99?'clip-path="url(#destination-soil-front)"':''}>${floating('onion/bulb',x,mix(220,361,placed),mix(92,61,placed),1)}</g>`;if(p>1)out+=`<g>${stages([[0,'onion/sprouted',65],[1,'onion/sprouted',100],[2.3,'onion/sprouted',154],[4,'onion/mother',250]],g,x,300,.65+.35*clamp(g),clamp(g*1.7))}</g>`;
   }else{
    const branch=group==='hibiscus'?'hibiscus/branch':'water-spinach/rooted',rooted=group+'/rooted',first=inWater?rooted:'hibiscus/cutting',ground=inWater?385:300;
    if(p<=1)out+=plant(first,x,mix(inWater?270:260,ground,placed),150,1,inWater?1:0);
    if(p>1)out+=`<g>${stages([[0,first,150],[1.7,rooted,166],...(group==='hibiscus'?[[2.8,'hibiscus/seedling',195]]:[]),[4,group+'/mother',250]],g,x,ground,inWater?1:p>2?clamp(g):0)}</g>`;
   }
   if(inWater)out+=`<path d="M${x-58} 365Q${x} 380 ${x+58} 365" fill="none" stroke="#8ac4d2" stroke-width="1.6" opacity="${.16+.16*Math.sin(placed*Math.PI)}"/>`;
   if(water>0&&water<1&&!inWater)out+=watering(water,x,300);if(p<.5)out+=label(x,83,t(d.materials[side]),'part-label');out+=label(x,470,t(inWater?ui.waterJar:ui.soil),'small-label');
  }
  if(mobile)return wrap(`<svg width="600" height="520" viewBox="50 0 460 490">${out}</svg><svg y="520" width="600" height="520" viewBox="590 0 460 490">${out}</svg>`,t(plants[s.selectedPlant]),'600 1040');return wrap(out,t(plants[s.selectedPlant]),'1100 490');
 }
 function wrap(out,title,box){const comparison=box.includes('490')||box.includes('1040'),left=comparison?97:24,right=comparison?627:644,w=comparison?366:402,lx=comparison?280:225,rx=comparison?810:845;return `<svg class="lab-svg" viewBox="0 0 ${box}" role="group" aria-label="${title}"><defs><filter id="contact-shadow"><feGaussianBlur stdDeviation="3"/></filter><filter id="soil-depth" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".72 0 0 0 .02 0 .72 0 0 .01 0 0 .72 0 0 0 0 0 1 0"/></filter><radialGradient id="pocket-shade"><stop offset="0" stop-color="#342011" stop-opacity=".04"/><stop offset=".77" stop-color="#3b2516" stop-opacity=".09"/><stop offset="1" stop-color="#2d190b" stop-opacity=".45"/></radialGradient><mask id="source-soil-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="490" style="mask-type:alpha"><image href="${A['tools/soil'].src}" x="${left}" y="${300-w*A['tools/soil'].height/A['tools/soil'].width*.19}" width="${w}" height="${w*A['tools/soil'].height/A['tools/soil'].width}"/></mask><mask id="destination-soil-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="490" style="mask-type:alpha"><image href="${A['tools/soil'].src}" x="${right}" y="${300-w*A['tools/soil'].height/A['tools/soil'].width*.19}" width="${w}" height="${w*A['tools/soil'].height/A['tools/soil'].width}"/></mask><clipPath id="source-soil"><path d="${soilContour(left,300,w)}"/></clipPath><clipPath id="destination-soil"><path d="${soilContour(right,300,w)}"/></clipPath><clipPath id="source-observation"><path d="${pocketPath(lx,300)}"/></clipPath><clipPath id="destination-observation"><path d="${pocketPath(rx,300)}"/></clipPath><clipPath id="water-roots"><path d="M733 335Q810 350 887 335V435Q887 457 810 457Q733 457 733 435Z"/></clipPath></defs>${out}</svg>`;}
 function icon(kind){const key=kind==='potato'?'potato/eyes':folders[kind]+'/mother';const a=A[key],h=190,w=h*a.width/a.height;return `<svg viewBox="0 0 180 200" aria-hidden="true">${pic(key,(180-w)/2,0,w)}</svg>`;}
 function materialIcon(method){const key={seeds:'chilli/seed',cuttings:'hibiscus/cutting',leaves:'snake-plant/leaf',underground:'potato/eyes',suckers:'banana/sucker',spores:'fern/frond'}[method];return `<svg viewBox="0 0 120 170" aria-hidden="true">${floating(key,60,160,150)}</svg>`;}
 L.scenes={single,comparison,icon,materialIcon,preload};
})(window.PlantLab=window.PlantLab||{});
