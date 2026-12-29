/* Collection 03: bounded, procedural canvas effects, driven by motion.js. */
(()=>{
 'use strict';
 const TAU=Math.PI*2, keys=new Set(['amiga','biomechanical','japan','ice','steampunk']);
 let active='', start=null, dots=[], lite=false;
 const rand=Math.random, sin=Math.sin, cos=Math.cos;
 const mod=(a,b)=>((a%b)+b)%b;
 const kanji=Array.from('春花桜風水月光空雪山川森星夢龍雲雨海火和静心');
 const secret=Array.from('ソーシャルハブ');
 function reset(k,w,h,low){
   active=k;start=null;lite=low;dots=[];
   if(!keys.has(k))return false;
   const n=low?20:44;
   for(let i=0;i<n;i++)dots.push({x:rand(),y:rand(),p:rand()*TAU,r:rand(),v:.35+rand()*.65,ch:kanji[i%kanji.length]});
   return true;
 }
 function circle(c,x,y,r,color,a){c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
 function stroke(c,color,a,line=1){c.strokeStyle=color;c.globalAlpha=a;c.lineWidth=line;c.stroke();}
 function glow(c,x,y,r,color,a){
   c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function amiga(c,t,w,h){
   // Copper-style raster bars: solid, stacked colour bands, no snowfall.
   const palette=['#ff426e','#ffad35','#ffe85c','#65f887','#28caff','#b477ff'];
   for(let j=0;j<6;j++){
     const y=h*.28+sin(t*1.35+j*.42)*h*.19+j*8;
     const g=c.createLinearGradient(0,y-6,0,y+6);
     g.addColorStop(0,'#101020');g.addColorStop(.28,palette[j]);g.addColorStop(.48,'#ffffff');g.addColorStop(.72,palette[j]);g.addColorStop(1,'#101020');
     c.globalAlpha=.55;c.fillStyle=g;c.fillRect(0,y-6,w,12);
   }
   // Rotating wireframe vectors and bouncing chrome spheres.
   const r=Math.min(w,h)*.085;
   for(let j=0;j<(lite?1:2);j++){
     const x=w*(j?.83:.17),y=h*.73,pts=[];
     for(let i=0;i<8;i++){let a=(i&1?1:-1),b=(i&2?1:-1),d=(i&4?1:-1),u=a*cos(t)-d*sin(t),v=a*sin(t)+d*cos(t),q=b*cos(t*.7)-v*sin(t*.7),z=b*sin(t*.7)+v*cos(t*.7),p=3/(4+z);pts.push([x+u*r*p,y+q*r*p]);}
     c.beginPath();for(let i=0;i<8;i++)for(let bit of [1,2,4])if(!(i&bit)){c.moveTo(...pts[i]);c.lineTo(...pts[i|bit]);}stroke(c,palette[(j+4)%6],.75,1.5);
   }
   for(let j=0;j<(lite?3:5);j++){
     const x=w*(.12+j*.19)+sin(t*1.3+j)*w*.045,y=h*.49+Math.abs(sin(t*1.8+j*.9))*h*.14,r=Math.min(32,Math.max(10,w*.023));
     const g=c.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.24,palette[j]);g.addColorStop(.55,palette[(j+2)%6]);g.addColorStop(.78,'#172044');g.addColorStop(.9,palette[(j+4)%6]);g.addColorStop(1,'#080c24');circle(c,x,y,r,g,.85);
   }
 }
 function bio(c,t,w,h){
   // Living biomechanical frame: paired ribs, branching vessels, flowing blood.
   const beat=Math.pow(Math.max(0,sin(t*2.7)),12)+.35*Math.pow(Math.max(0,sin(t*2.7-.85)),16);
   const depth=Math.min(105,w*.16),count=lite?5:9;
   c.save();c.lineCap='round';c.lineJoin='round';
   for(let side=0;side<2;side++){
     const edge=side?w:0,dir=side?-1:1;
     const point=u=>[edge+dir*(depth*(.38+.16*sin(u*15+t*.55)+.07*beat)),u*h];
     const vessel=()=>{c.beginPath();for(let i=0;i<=40;i++){const p=point(i/40);i?c.lineTo(...p):c.moveTo(...p);}};
     vessel();stroke(c,'#10090a',.9,depth*.34);stroke(c,'#392323',.8,depth*.23);stroke(c,'#70504a',.55,depth*.12);stroke(c,'#4e080e',.95,depth*.075);stroke(c,'#d72c26',.55+.25*beat,2.4);
     for(let j=0;j<count;j++){
       const u=(j+.5)/count,[x,y]=point(u),reach=depth*(.8+.12*sin(t*.65+j)+.08*beat),tip=edge+dir*reach;
       c.beginPath();c.moveTo(edge,y-h*.055);c.bezierCurveTo(x,y-h*.045,tip,y+h*.035,tip,y+h*.07);stroke(c,'#130e10',.85,13);stroke(c,'#58433d',.65,8);stroke(c,'#9b7160',.38,2);
       c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+dir*depth*.25,y-18,tip,y+8,tip,y+h*.055);stroke(c,'#38090e',.9,5);stroke(c,'#bc2725',.48+.35*beat,1.6);
     }
     for(let j=0;j<(lite?3:5);j++){
       const u=mod(t*.12+j/(lite?3:5)+side*.12,1),[x,y]=point(u);
       glow(c,x,y,depth*.27,'#ed3025',.36+.2*beat);circle(c,x,y,2.4+beat*2,'#ffb05b',.85);
     }
   }
   c.restore();
 }
 function japan(c,t,w,h){
   const colors=['#df6552','#fff4dc','#e9c77d'];
   for(let j=0;j<dots.length;j++){
     const p=dots[j],x=mod(p.x*w+sin(t*.8+p.p)*22,w),y=mod(p.y*h+t*(13+25*p.v),h+35)-20;
     if(j%3===0){c.save();c.translate(x,y);c.rotate(t*.6+p.p);c.globalAlpha=.35;c.fillStyle='#ffafbc';c.beginPath();c.ellipse(0,0,2.7+p.r*3,1.6+p.r*2,0,0,TAU);c.fill();c.restore();}
     else{c.globalAlpha=.12+.34*sin(t*.7+p.p)**2;c.fillStyle=colors[j%3];c.font=(12+Math.round(p.r*12))+'px "Yu Gothic","Noto Sans CJK JP",sans-serif';c.textAlign='center';c.fillText(p.ch,x,y);}
   }
   for(let j=0;j<3;j++){const p=dots[j],x=p.x*w,y=h*.65+p.y*h*.3;c.beginPath();c.ellipse(x,y,18+mod(t*11+j*24,72),5+mod(t*3+j*5,18),0,0,TAU);stroke(c,'#e6c6ab',.11);}
   for(let j=0;j<3;j++){const p=dots[j+3],x=p.x*w,y=h*(.12+p.y*.3);glow(c,x,y,30,'#f8ac64',.14+.09*sin(t+p.p)**2);c.globalAlpha=.20;c.fillStyle='#ed8056';c.fillRect(x-6,y-9,12,18);c.fillStyle='#f8c595';c.fillRect(x-7,y-10,14,2);c.fillRect(x-7,y+9,14,2);}
   for(let j=0;j<3;j++){const p=dots[j+6];glow(c,mod(p.x*w+t*4,w),p.y*h,60,'#2d151a',.19);}
   const cycle=mod(t,23),begin=12,reveal=.32,hold=5.5,fade=1.1,shown=Math.min(secret.length,Math.floor((cycle-begin)/reveal)+1),end=begin+(secret.length-1)*reveal+hold;
   if(shown>0&&cycle<end+fade){const a=Math.min(1,Math.max(0,(end+fade-cycle)/fade));const size=Math.min(26,Math.max(17,h/22)),x=w-24,y=Math.max(110,h*.25);c.save();c.globalAlpha=a*.90;c.fillStyle='#ffda78';c.font='bold '+size+'px "Yu Gothic","Noto Sans CJK JP",sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<shown;i++){c.save();c.translate(x,y+i*(size+4));if(secret[i]==='ー')c.rotate(Math.PI/2);c.fillText(secret[i],0,0);c.restore();}c.restore();
   }
 }
 function ice(c,t,w,h){
   // Soft vertical auroral curtains, rather than horizontal raster bands.
   for(let j=0;j<(lite?2:3);j++){
     const y=h*(.08+j*.06),g=c.createLinearGradient(0,y,0,y+h*.30);
     g.addColorStop(0,'transparent');g.addColorStop(.24,['#83e9ce','#8bbdff','#b8aaff'][j]);g.addColorStop(1,'transparent');
     c.globalAlpha=.12;c.fillStyle=g;c.beginPath();for(let x=0;x<=w+24;x+=24){const yy=y+sin(x*.004+t*.17+j)*h*.055;x?c.lineTo(x,yy):c.moveTo(x,yy);}for(let x=w+24;x>=0;x-=24)c.lineTo(x,y+h*.30+sin(x*.004+t*.17+j)*h*.08);c.closePath();c.fill();
   }
   for(let j=0;j<dots.length;j++){
     const p=dots[j],x=mod(p.x*w+sin(t*.35+p.p)*28+t*3*p.v,w),y=mod(p.y*h+t*(13+25*p.v),h+30)-15,r=2+p.r*6;
     c.save();c.translate(x,y);c.rotate(t*.14+p.p);c.beginPath();
     for(let i=0;i<6;i++){const a=i*TAU/6,dx=cos(a),dy=sin(a);c.moveTo(0,0);c.lineTo(dx*r,dy*r);for(let b of [-1,1]){c.moveTo(dx*r*.55,dy*r*.55);c.lineTo(dx*r*.55+cos(a+b*.85)*r*.35,dy*r*.55+sin(a+b*.85)*r*.35);}}
     stroke(c,'#e1faff',.35+.35*p.r,1);c.restore();
   }
   for(let j=0;j<(lite?4:8);j++){const p=dots[j],x=p.x*w,y=p.y*h,a=Math.pow(Math.max(0,sin(t*.9+p.p)),14);c.beginPath();c.moveTo(x-7,y);c.lineTo(x+7,y);c.moveTo(x,y-7);c.lineTo(x,y+7);stroke(c,'#ffffff',a*.8,1);}
 }
 function gear(c,x,y,r,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.beginPath();const teeth=14;for(let i=0;i<teeth*4;i++){const a=i*TAU/(teeth*4),rad=r*(i%4===0||i%4===3?.85:1);i?c.lineTo(cos(a)*rad,sin(a)*rad):c.moveTo(cos(a)*rad,sin(a)*rad);}c.closePath();stroke(c,'#d29755',.33,2);
   c.beginPath();c.arc(0,0,r*.35,0,TAU);for(let i=0;i<5;i++){const a=i*TAU/5;c.moveTo(cos(a)*r*.35,sin(a)*r*.35);c.lineTo(cos(a)*r*.78,sin(a)*r*.78);}stroke(c,'#a97847',.3,3);c.restore();
 }
 function steam(c,t,w,h){
   const r=Math.min(w,h)*.085;gear(c,r*.8,h*.28,r,t*.24);gear(c,r*2.35,h*.28,r*.66,-t*.36);gear(c,w-r*.7,h*.76,r,t*-.20);gear(c,w-r*2.2,h*.76,r*.65,t*.30);
   for(let j=0;j<dots.length;j++){const p=dots[j],x=(j%2?w*.95:w*.05)+sin(t*.5+p.p)*22,y=h*(.8-mod(p.y+t*.065*p.v,.75));if(j%4===0)circle(c,x,y,1.3,'#ffb44b',.35);else glow(c,x,y,9+p.r*19,'#c1aa8d',.05+.08*sin(t+p.p)**2);}
   for(let j=0;j<2;j++){const x=j?w-38:38,y=h*(.16+j*.4);glow(c,x,y,48,'#ffc56b',.13+.08*sin(t+j)**2);c.beginPath();c.arc(x,y,19,0,TAU);stroke(c,'#ce9654',.42,2);const a=t*.7; c.beginPath();c.moveTo(x,y);c.lineTo(x+sin(a)*14,y-cos(a)*14);stroke(c,'#ffe1a0',.55,2);}
 }
 const render={amiga,biomechanical:bio,japan,ice,steampunk:steam};
 function draw(c,now,w,h,k){if(!keys.has(k)||active!==k)return false;if(start===null)start=now;c.save();try{render[k](c,(now-start)/1000,w,h);}finally{c.restore();}return true;}
 window.SocialHubNewWorlds={reset,draw};
})();
