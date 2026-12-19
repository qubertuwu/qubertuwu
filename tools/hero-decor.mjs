// tools/hero-decor.mjs — festive SVG fragments for the Qubert hero (840×420). ESM, palette: data/tokens.json. Returns <g> strings.
// Origin = element centre (miniTree: base centre; letterScarf/santaHat: x,y,w,h box). T = optional hero theme object.
import{readFileSync as rf}from'node:fs';
const C=JSON.parse(rf(new URL('../data/tokens.json',import.meta.url),'utf8')).colors;
const N9=C['night-900'],N7=C['night-700'],SN=C.snow,I3=C['ice-300'],I5=C['ice-500'],CY=C['cyan-400'],MO=C.moroz,GO=C.gold,AM=C.amber,CA=C.carrot,BA=C.bark;
const r=v=>{const q=Math.round(v*100)/100;return q===0?0:q};
const a=(h,l)=>{h=h.slice(1);return`rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${l})`};
const s=(o,c,p)=>`<stop offset="${o}" stop-color="${c}"${p==null?'':` stop-opacity="${p}"`}/>`;
let z=0;const id=()=>`qd${++z}`;
const R=(x,y,w,h,x2,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${x2}" fill="${f}"${o}/>`;
const Ci=(x,y,r1,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r1}" fill="${f}"${o}/>`;
const El=(x,y,x2,y2,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${x2}" ry="${y2}" fill="${f}"${o}/>`;
const Pa=(d,f,o='')=>`<path d="${d}" fill="${f}"${o}/>`;
const S=(c,w,o='')=>` stroke="${c}" stroke-width="${w}"${o}`;
const L=(c,w,o='')=>S(c,w,' stroke-linecap="round"'+o);
const Pn=(d,c,w,o='')=>Pa(d,'none',L(c,w,o));
const lg=(i,x,y,st)=>`<linearGradient id="${i}" x1="0" y1="0" x2="${x}" y2="${y}">${st}</linearGradient>`;
const rg=(i,st,at='')=>`<radialGradient id="${i}"${at}>${st}</radialGradient>`;
const sd=i=>rg(i,s(0,N9,.45)+s(1,N9,0));
const tr=(x,y,k=1,t=0,f=!1)=>`translate(${r(x)} ${r(y)})${t?` rotate(${r(t)})`:''} scale(${r(f?-k:k)} ${r(k)})`;
const pick=(c,d)=>C[c]||(typeof c==='string'&&c[0]==='#'?c:d)||d;

// giftBox(T,x,y,s,{variant,tilt})
const GV={red:[MO,GO,AM,.5,a(N9,.22)],gold:[GO,MO,a(N9,.45),.42,a(N9,.24)],ice:[I3,SN,I5,.62,a(SN,.6)]};
export function giftBox(T,x,y,k=1,{variant='red',tilt=0}={}){
  const v=GV[variant]||GV.red,[b,ri,r2,dk,rim]=v,A=id(),B=id(),Q=id(),ice=variant==='ice',st=S(rim,.8),q=`url(#${Q})`,b2=`url(#${B})`;
  const defs=`<defs>${sd(A)}${lg(B,'.25','1',s(0,b)+s(ice?.5:.55,ice?I5:b)+s(1,a(ice?N7:N9,ice?.8:dk)))}${lg(Q,'1','0',s(0,ri)+s(.5,r2)+s(1,ri))}</defs>`;
  const g=El(0,19,31,6.6,`url(#${A})`)+R(-18,-6,36,23,3.6,b2,st)+R(-21,-17,42,12,3.6,b2,st)+R(-20,-16,40,4,2,SN,' opacity=".16"')+R(-3.4,-6,6.8,23,0,q)+R(-3.4,-17,6.8,12,0,q)+
    Pn('M-21-16.4h42',a(SN,.42),1.1)+Pa('M0-17C-3.2-28.6-17-30-17-20.4-17-14.6-7-15.4 0-17Z',q)+Pa('M0-17C3.2-28.6 17-30 17-20.4 17-14.6 7-15.4 0-17Z',q)+
    Pn('M-3-18.6C-6.4-24.4-12.6-25.4-13-21.2M3-18.6C6.4-24.4 12.6-25.4 13-21.2',a(N9,.3),1.2)+Ci(0,-17.6,3.5,q,S(a(N9,.22),.7))+Pa('M-17.4-15.2l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z',SN);
  return `<g transform="${tr(x,y,k,tilt)}">${defs}${g}</g>`;
}

// gingerbread(T,x,y,s,{flip})
export function gingerbread(T,x,y,k=1,{flip=!1}={}){
  const A=id(),B=id(),red=T?.scarf||MO,sc=T?.scarfDark||a(N9,.4),sm=S(a(N9,.25),.8),w=`url(#${B})`,lb='M-6 1L-15-4M6 1L15-4M-3.5 10V20M3.5 10V20',ic='M-15.4-1.1L-12.6-5.9M15.4-1.1L12.6-5.9M-6.4 17.6h5.8M.6 17.6h5.8';
  const defs=`<defs>${sd(A)}${lg(B,'.75','1',s(0,a(CA,.72))+s(.35,BA)+s(1,a(N9,.58)))}</defs>`;
  const g=El(0,24,17,4,`url(#${A})`)+Pn(lb,a(N9,.45),8.2)+Pn(lb,BA,6.4)+R(-7,-7.5,14,18.5,5.6,w,sm)+Ci(0,-13.6,8.4,w,sm)+
    Pn(ic,SN,1.5,' opacity=".92"')+Pn('M-2.8-19.8q2.8-1.6 5.6 0',SN,1.3,' opacity=".9"')+Ci(-3.1,-14.2,1.4,N9)+Ci(3.1,-14.2,1.4,N9)+Ci(-3.5,-14.6,.45,SN)+Ci(2.7,-14.6,.45,SN)+El(-5.4,-12,1.5,.95,a(MO,.35))+El(5.4,-12,1.5,.95,a(MO,.35))+
    Pn('M-3.4-11.2Q0-8.2 3.4-11.2',SN,1.6)+Ci(0,1,1.25,SN,' opacity=".9"')+Ci(0,5,1.25,SN,' opacity=".9"')+Pa('M7.4-5.4L8.8 3.6l3.4-.8-1.6-8.6z',sc)+Pn('M9.5.1l3.4-.7',SN,1.2,' opacity=".7"')+
    R(-8.8,-9,17.6,4.8,2.4,red)+Pn('M-7.8-7.5h15.6',a(SN,.55),1.1)+Ci(7.4,-6.5,2.3,red,S(a(N9,.25),.6));
  return `<g transform="${tr(x,y,k,0,flip)}">${defs}${g}</g>`;
}

// candyCane(T,x,y,s,{flip,tilt})
export function candyCane(T,x,y,k=1,{flip=!1,tilt=0}={}){
  const c=T?.scarf||MO,d='M0 22V-8a8 8 0 0 1 16 0v10';
  const g=Pa(d,'none',` transform="translate(1 1.6)"${L(a(N9,.34),8.4)}`)+Pn(d,SN,7.4)+Pa(d,'none',S(c,7.4,' stroke-dasharray="3.2 6.2" stroke-dashoffset="1.2"'))+Pa(d,'none',L(SN,1.3,' stroke-opacity=".5" stroke-dasharray="13 30" stroke-dashoffset="-1"'))+
    Pn('M-2.2 21.4V-8a2.2 2.2 0 0 1 1-2',SN,1.2,' opacity=".55"')+Pa('M14.2-17.2l.6 1.3 1.3.6-1.3.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6z',SN,' opacity=".9"');
  return `<g transform="${tr(x,y,k,tilt,flip)}">${g}</g>`;
}

// holly(T,x,y,s)
export function holly(T,x,y,k=1){
  const A=id(),Lr=id(),B=id(),lt=T?.id==='light',lb=T?.hollyBerry||MO,lf='M0 0C-6-2-11-7-11-17-7.5-15-4-12-2-9-3-13-1-16 0-20 1-16 3-13 2-9 4-12 7.5-15 11-17 11-7 6-2 0 0Z';
  const lv=(t1)=>Pa(lf,`url(#${Lr})`,` transform="${t1}"${S(lt?a(N7,.25):a(SN,.4),.8,' stroke-linejoin="round"')}`);
  const vn=t1=>Pn('M0-2V-15',a(SN,.5),.9,` transform="${t1}"`);
  const br=(x1,y1,r1)=>Ci(x1,y1,r1,`url(#${B})`,S(a(N9,.35),.7))+Ci(r(x1-r1*.32),r(y1-r1*.34),r(r1*.32),SN,' opacity=".8"');
  const defs=`<defs>${sd(A)}${lg(Lr,'.6','1',s(0,lt?I5:I3)+s(1,lt?a(CY,.92):CY))}${lg(B,'.4','1',s(0,a(CA,.85))+s(.45,lb)+s(1,a(N9,.35)))}</defs>`;
  const g=El(0,13,19,4.6,`url(#${A})`)+Pn('M0 15V6',BA,2)+'<g transform="translate(0 6)">'+lv('rotate(-60) scale(.9)')+lv('rotate(60) scale(.9)')+lv('scale(.96)')+vn('rotate(-60) scale(.9)')+vn('rotate(60) scale(.9)')+vn('scale(.96)')+'</g>'+br(0,5.4,3.8)+br(-6.6,4.6,3.4)+br(6.4,5,3.4);
  return `<g transform="${tr(x,y,k)}">${defs}${g}</g>`;
}

// bauble(T,x,y,s,{color}) — color = token name or #hex
export function bauble(T,x,y,k=1,{color}={}){
  const c=pick(color,MO),A=id(),B=id(),G=id(),defs=`<defs>${sd(A)}<radialGradient id="${B}" cx=".34" cy=".28" r=".82">${s(0,a(SN,.5))+s(.22,c)+s(.72,c)+s(1,a(N9,.55))}</radialGradient><radialGradient id="${G}">${s(0,c,.3)+s(1,c,0)}</radialGradient></defs>`;
  const g=Ci(0,2,21,`url(#${G})`)+Pn('M0-24V-27',a(SN,.45),.9)+Ci(0,2,13.6,`url(#${B})`,S(a(SN,.3),.8))+El(-5.2,-3.8,4.8,2.3,SN,' transform="rotate(-34 -5.2 -3.8)" opacity=".6"')+Ci(-3,-8.4,1.1,SN,' opacity=".85"')+
    Pn('M-9.6 8.2A10.8 10.8 0 0 0 8.4 9.8',a(I3,.5),1.3)+R(-3.8,-16.6,7.6,5.4,1.5,GO,S(a(N9,.25),.6))+R(-2.6,-15.8,2.2,3.6,1,SN,' opacity=".5"')+Ci(0,-18.6,2.4,'none',S(GO,1.5));
  return `<g transform="${tr(x,y,k)}">${defs}${g}</g>`;
}

// bell(T,x,y,s)
export function bell(T,x,y,k=1){
  const A=id(),B=id(),W=id(),red=T?.scarf||MO,st=S(a(N9,.22),.7);
  const defs=`<defs>${sd(A)}${lg(B,'.35','1',s(0,a(SN,.35))+s(.28,GO)+s(.72,AM)+s(1,a(N9,.4)))}${lg(W,'1','0',s(0,red)+s(.5,MO)+s(1,red))}${lg(A+'r','0','1',s(0,a(SN,.5))+s(1,AM))}</defs>`;
  const g=El(0,20.6,17,4,`url(#${A})`)+Pa('M0-15C8-15 11-7 12 2L15 8H-15L-12 2C-11-7-8-15 0-15Z',`url(#${B})`,S(a(N9,.25),.8))+Pn('M-7.8-6.6C-9.6-2.4-10.4 1.4-11 5',SN,1.9,' opacity=".62"')+Ci(-6,-8.4,1.1,SN,' opacity=".85"')+
    R(-16,7.6,32,4.8,2.4,`url(#${A}r)`,st)+Pn('M-12 9.4h14',SN,1,' opacity=".55"')+Ci(0,15.8,3.4,AM,S(a(N9,.3),.8))+Ci(-1,14.8,.9,SN,' opacity=".6"')+
    Pa('M0-15C-3.2-23.4-11.6-23.4-11-16.2-10.6-12.8-4.6-13.6 0-15Z',`url(#${W})`,S(a(N9,.2),.6))+Pa('M0-15C3.2-23.4 11.6-23.4 11-16.2 10.6-12.8 4.6-13.6 0-15Z',`url(#${W})`,S(a(N9,.2),.6))+
    Pn('M-2.6-16.6C-5.2-20.6-8.6-20.8-9.2-17.8M2.6-16.6C5.2-20.6 8.6-20.8 9.2-17.8',a(SN,.4),1)+Ci(0,-15.4,2.5,red,S(a(N9,.25),.6))+Ci(-1,-16.4,.7,SN,' opacity=".6"');
  return `<g transform="${tr(x,y,k)}">${defs}${g}</g>`;
}

// garlandSwag(T,x0,x1,y,sag,{n}) — canvas coords, static string + .q-garland/.q-bulb hooks
export function garlandSwag(T,x0,x1,y,sag=26,{n:cnt=7}={}){
  const lt=T?.id==='light',wire=T?.garlandWire||a(lt?N7:SN,lt?.42:.55),cols=[GO,AM,CY,I5,MO],mx=(x0+x1)/2,cy=y+2*sag,gl={},df=[];
  const pt=t=>[(1-t)**2*x0+2*(1-t)*t*mx+t*t*x1,(1-t)**2*y+2*(1-t)*t*cy+t*t*y];
  let bl='';
  for(let i=0;i<cnt;i++){
    const[px,py]=pt((i+.5)/cnt),c=cols[i%5];
    if(!gl[c]){gl[c]=id();df.push(rg(gl[c],s(0,c,.6)+s(.45,c,.24)+s(1,c,0)))}
    bl+=`<g transform="translate(${r(px)} ${r(py)})"><line y2="2.4" stroke="${wire}" stroke-width=".9"/>`+R(-1.7,.4,3.4,3,1,a(N9,.62))+`<g class="q-bulb">${Ci(0,5.6,10,`url(#${gl[c]})`)+El(0,5.6,3.4,4.3,c)+El(-.9,4,1,1.5,SN,' opacity=".7"')}</g></g>`;
  }
  const wp=`M${r(x0)} ${r(y)}Q${r(mx)} ${r(cy)} ${r(x1)} ${r(y)}`;
  return `<g class="q-garland"><defs>${df.join('')}</defs>`+Pa(wp,'none',L(wire,1.3))+Pa(wp,'none',` transform="translate(0 -.5)"${L(a(SN,.2),.5)}`)+Ci(x0,y,1.8,wire)+Ci(x1,y,1.8,wire)+bl+'</g>';
}

// miniTree(T,x,y,s) — base-centred
export function miniTree(T,x,y,k=1){
  const A=id(),B=id(),G=id(),lt=T?.id==='light',defs=`<defs>${sd(A)}${lg(B,'.35','1',s(0,a(lt?I5:I3,.62))+s(.42,a(CY,lt?.55:.5))+s(1,a(N9,.86)))}<radialGradient id="${G}">${s(0,GO,.55)+s(1,GO,0)}</radialGradient></defs>`;
  const tier=(t,h,b)=>Pa(`M0 ${t}L${h} ${b}Q0 ${r(b+6)} ${-h} ${b}Z`,`url(#${B})`,` stroke="${a(SN,.28)}" stroke-width=".7" stroke-linejoin="round"`);
  const sn=(d,w)=>Pa(d,'none',`${S(SN,w,' opacity=".95"')} stroke-linecap="round"`);
  const g=El(0,7,26,5.5,`url(#${A})`)+R(-2.6,-3,5.2,8,1.4,BA)+El(0,5.8,12,2.8,SN,' opacity=".92"')+tier(-28,21,-4)+tier(-40,16,-13)+tier(-51,11.5,-23)+
    sn('M-18.4-4.8Q-9.2-.2 0-4.2T18.4-4.8',2.4)+sn('M-13.6-13.4Q-6.8-10 0-13T13.6-13.4',2.1)+sn('M-9.4-23.2Q-4.7-20.6 0-23T9.4-23.2',1.9)+sn('M-3-50.4Q0-48.6 3-50.4',1.8)+
    Ci(-8.4,-10.2,2,MO)+Ci(7.4,-11,2,GO,S(a(N9,.2),.5))+Ci(-4,-17,1.8,GO)+Ci(6,-18.2,1.7,MO)+Ci(-2.6,-28,1.7,SN)+Ci(3.6,-30.6,1.8,GO)+Ci(0,-56,11.5,`url(#${G})`)+Pa('M0-63.6L1.8-57.8 7.6-56 1.8-54.2 0-48.4-1.8-54.2-7.6-56-1.8-57.8Z',GO,S(a(SN,.55),.6));
  return `<g transform="${tr(x,y,k)}">${defs}${g}</g>`;
}

// letterScarf(T,x,y,w,h,{tailDir:'left'|'right'|'center'}) — wraps a letter stem; x,y,w,h is the band box.
export function letterScarf(T,x,y,w,h,{tailDir='right'}={}){
  const red=T?.scarf||MO,B=id(),H=id(),K=id(),Cp=id();
  const bx=r(x),by=r(y),bw=r(w),bh=r(h);
  const kx=tailDir==='left'?bx+bw*.22:tailDir==='center'?bx+bw*.5:bx+bw*.78,ky=by+bh*.58;
  const defs=`<defs>${lg(B,'.2','1',s(0,a(SN,.22))+s(.25,red)+s(1,a(N9,.42)))}${lg(H,'0','1',s(0,a(SN,.42))+s(.45,a(SN,0))+s(1,a(N9,.3)))}${lg(K,'1','1',s(0,MO)+s(1,a(N9,.42)))}<clipPath id="${Cp}">${R(bx,by,bw,bh,bh/2,N9)}</clipPath></defs>`;
  let str='';
  for(let p=bx-bh;p<bx+bw+bh;p+=Math.max(7.5,bh*1.05))str+=`<rect x="${r(p)}" y="${r(by-2)}" width="${r(Math.max(2.2,bh*.24))}" height="${r(bh+4)}" transform="rotate(-22 ${r(p)} ${r(by+bh/2)})" fill="${a(SN,.86)}"/>`;
  const band=R(bx,r(by+1.4),bw,bh,bh/2,a(N9,.3))+`<g clip-path="url(#${Cp})">${R(bx,by,bw,bh,0,`url(#${B})`)+str+R(bx,by,bw,bh,0,`url(#${H})`)}</g>`+R(bx,by,bw,bh,bh/2,'none',S(a(SN,.38),.8));
  const tw=r(bh*.66),tl=r(bh*2.05),q=r(tl*.16),fr=yy=>[-.32,-.1,.12,.34].map(j=>R(r((j-.08)*tw),r(yy),r(tw*.15),r(q+2),.8,a(SN,.9))).join('');
  const tail=rot=>`<g transform="translate(${r(kx)} ${r(ky)}) rotate(${rot})">`+R(r(-tw/2),0,tw,tl,1.4,`url(#${B})`,S(a(N9,.22),.55))+R(r(-tw/2),r(tl-tw*.55),tw,r(tw*.3),0,a(SN,.85))+fr(r(tl))+'</g>';
  const knot=R(r(kx-bh*.42),r(by-bh*.10),r(bh*.84),r(bh*1.28),r(bh*.32),`url(#${K})`,S(a(SN,.4),.8))+Pn(`M${r(kx-bh*.22)} ${r(by+bh*.12)}Q${r(kx)} ${r(by+bh*.02)} ${r(kx+bh*.22)} ${r(by+bh*.14)}`,a(SN,.55),1)+R(r(kx-bh*.42),r(by+bh*.64),r(bh*.84),r(bh*.2),0,a(SN,.75),' opacity=".8"');
  return `<g class="q-scarf">${defs}${band}${tail(-14)}${tail(11)}${knot}</g>`;
}

// santaHat(T,x,y) — Figma-matched hat transplanted at (x,y) (paths are in the 71×62 hat box)
export function santaHat(T,x=58,y=38,w=71,h=62,{tilt=0}={}){
  const red=T?.hatRed||MO,snow=T?.hatFurA||SN,ice=T?.hatFurB||I3,B=id(),F=id(),P=id();
  const defs=`<defs><linearGradient id="${B}" x1="11.2433" y1="6.91831" x2="27.8984" y2="56.4274" gradientUnits="userSpaceOnUse">${s(0,snow,.25)}${s(.22,red)}${s(1,N9,.42)}</linearGradient><linearGradient id="${F}" x1="2.01555" y1="38.3205" x2=".000149" y2="51.6726" gradientUnits="userSpaceOnUse">${s(0,snow)}${s(.6,snow)}${s(1,ice,.86)}</linearGradient><radialGradient id="${P}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(56.9162 13.5591) rotate(8.5836) scale(14.8347 15.7989)">${s(0,snow)}${s(.55,snow)}${s(1,ice,.86)}</radialGradient></defs>`;
  const g=Pa('M5.89958 42.3208C9.20692 24.6572 34.7122 .101916 58.9443 17.9621C47.0159 20.5316 53.6959 35.7425 61.0633 50.6474L5.89958 42.3208Z',`url(#${B})`,S(N9,.8,' stroke-linejoin="round" stroke-opacity=".25"'))+
    Pn('M10.6685 36.2125C11.7144 25.0357 33.9061 5.44279 55.9532 20.7882',snow,1.28,' stroke-opacity=".4"')+
    Pa('M58.433 46.8363L8.28415 39.2667C4.8221 38.7441 1.56439 41.3095 1.00785 44.9965C.451313 48.6836 2.8067 52.0962 6.26875 52.6188L56.4176 60.1884C59.8796 60.711 63.1373 58.1456 63.6939 54.4586C64.2504 50.7715 61.895 47.3589 58.433 46.8363Z',`url(#${F})`,S(ice,.7,' stroke-opacity=".55"'))+
    Pn('M10.2271 43.3837L52.8536 49.8179',snow,1.28,' opacity=".85"')+
    Pa('M19.2291 51.7072C19.9907 51.8222 20.7074 51.2578 20.8299 50.4467C20.9523 49.6355 20.4341 48.8847 19.6725 48.7698C18.9108 48.6548 18.1941 49.2192 18.0717 50.0303C17.9493 50.8415 18.4674 51.5923 19.2291 51.7072Z',ice,' fill-opacity=".55"')+
    Pa('M36.9021 53.5555C37.6637 53.6705 38.3804 53.1061 38.5029 52.295C38.6253 51.4838 38.1071 50.733 37.3454 50.6181C36.5838 50.5031 35.8671 51.0675 35.7447 51.8786C35.6222 52.6898 36.1404 53.4405 36.9021 53.5555Z',ice,' fill-opacity=".55"')+
    Pa('M51.7854 56.8945C52.547 57.0095 53.2637 56.4451 53.3862 55.634C53.5086 54.8228 52.9904 54.072 52.2288 53.9571C51.4671 53.8421 50.7504 54.4065 50.628 55.2176C50.5055 56.0288 51.0237 56.7796 51.7854 56.8945Z',ice,' fill-opacity=".55"')+
    Pa('M57.4328 27.9762C62.6259 28.7601 67.5125 24.9121 68.3473 19.3815C69.1821 13.8509 65.649 8.73196 60.4559 7.9481C55.2629 7.16424 50.3763 11.0122 49.5415 16.5429C48.7067 22.0735 52.2397 27.1924 57.4328 27.9762Z',`url(#${P})`,S(ice,.7,' stroke-opacity=".55"'))+
    Pa('M56.1537 17.3361C57.7117 17.5712 59.1776 16.4168 59.4281 14.7577C59.6785 13.0985 58.6186 11.5628 57.0607 11.3276C55.5027 11.0925 54.0368 12.2469 53.7863 13.9061C53.5359 15.5653 54.5958 17.1009 56.1537 17.3361Z',snow,' opacity=".85"');
  const at=tilt?` rotate(${r(tilt)} ${r(x+w/2)} ${r(y+h/2)})`:'';
  return `<g transform="translate(${r(x)} ${r(y)})${at}">${defs}${g}</g>`;
}

// DECOR_CSS — .q-garland bulbs twinkle; .q-sway on a wrapper <g> sways; both off under reduced-motion
export const DECOR_CSS=`.q-garland .q-bulb{animation:q-tw 2.8s cubic-bezier(.45,0,.55,1) infinite}`+
`.q-garland .q-bulb:nth-child(2){animation-delay:.4s}.q-garland .q-bulb:nth-child(3){animation-delay:.9s}.q-garland .q-bulb:nth-child(4){animation-delay:.2s}.q-garland .q-bulb:nth-child(5){animation-delay:1.2s}`+

`.q-sway{animation:q-sw 5.5s cubic-bezier(.45,0,.55,1) infinite;transform-box:fill-box;transform-origin:50% 0}`+
`@keyframes q-tw{0%,100%{opacity:1}50%{opacity:.55}}@keyframes q-sw{0%,100%{rotate:-2.5deg}50%{rotate:2.5deg}}`+
`@media (prefers-reduced-motion:reduce){.q-garland .q-bulb,.q-sway{animation:none}}`;

export default{giftBox,gingerbread,candyCane,holly,bauble,bell,garlandSwag,miniTree,letterScarf,santaHat,DECOR_CSS};
