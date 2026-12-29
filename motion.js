(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.getElementById('motion-toggle');
  if (!toggle) return;
  const english = root.lang === 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lite = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const storageKey = 'social-hub-preview-motion';
  let preference = true;
  try { preference = localStorage.getItem(storageKey) !== 'off'; } catch {}
  let enabled = false, heroVisible = true, heroFrame = 0, heroLast = 0;
  let sparksFrame = 0, sparksLast = 0, sparks = [], sparkCanvas = null, sparkCtx = null, sw = 0, sh = 0;
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('neon-canvas');
  const ctx = canvas?.getContext('2d');
  let w = 0, h = 0;
  let theme=root.dataset.theme || 'neon', parts=[], colors=[];
  const RCH="01<>/{}$#@%&*+=";
  const bctx=ctx;
  let W=0,H=0;
  const isLite=()=>lite;
  function css(key){return colors[['--a1','--a2','--a3'].indexOf(key)]||'#fff'}
  function readPalette(){const c=getComputedStyle(root);colors=['--a1','--a2','--a3'].map(k=>c.getPropertyValue(k).trim());}

  const random = Math.random;
  const frameDelay = lite ? 50 : 33;
  const ratio = () => Math.min(devicePixelRatio || 1, lite ? 1 : 1.5);
  const xmas = document.querySelector('.christmas');
  if (xmas) {
    const date = new Date();
    if ((date.getMonth() === 11 && date.getDate() >= 19) || (date.getMonth() === 0 && date.getDate() <= 6)) xmas.classList.add('in-season');
    const gift = xmas.querySelector('.gift-button');
    const greeting = xmas.querySelector('.xmas-greeting');
    gift?.addEventListener('click', () => {
      const open = gift.getAttribute('aria-expanded') === 'true';
      gift.setAttribute('aria-expanded', String(!open));
      greeting.hidden = open;
      gift.textContent = open ? (english ? '🎁 Open a gift' : '🎁 Apri un regalo') : (english ? '🎁 Close gift' : '🎁 Chiudi regalo');
      if (!open && enabled) {
        const r = gift.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, ['#ffe19b','#ff887d','#7ee9ac']);
      }
    });
  }
  function resizeHero() {
    if(!ctx)return;
    w=W=Math.max(1,innerWidth); h=H=Math.max(1,innerHeight);
    const dpr=Math.min(ratio(),Math.sqrt(1400000/(w*h)));
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    readPalette();seedBg();
  }
function palette(){ return [css('--a1'), css('--a2'), css('--a3')]; }

function newPart(c, init){
  var r = Math.random;
  var p = {x:r()*W, y:r()*H, s:1+r()*2, ph:r()*6.28, v:.2+r()*.6, c:c[Math.floor(r()*c.length)]};
  if(theme==='metal'){ p.y = init ? r()*H : H+10; p.v = .4+r()*1.2; p.s = 1+r()*2.5; }
  else if(theme==='game' || theme==='gameboy'){ p.s = 8 + Math.floor(r()*3)*4; p.y = init ? r()*H : -20; p.v = .25+r()*.6; }
  else if(theme==='sweety'){ p.s = 12 + r()*16; p.y = init ? r()*H : H+20; p.v = .3+r()*.7; }
  else if(theme==='dark'){ p.s = 1+r()*2; p.v = .1+r()*.25; }
  else if(theme==='retro'){ p.s = 12 + Math.floor(r()*3)*2; p.y = init ? r()*H : -20; p.v = .5+r()*1.3; p.ch = RCH.charAt(Math.floor(r()*RCH.length)); }
  else if(theme==='christmas'){ p.s = 1.2+r()*3; p.y = init ? r()*H : -10; p.v = .25+r()*.8; p.gold = r()<.18; }
  else if(theme==='horror'){ p.kind = r()<.6 ? 0 : 1; p.s = p.kind ? 1+r()*2 : 1.5+r()*2.2; p.y = init ? r()*H : -12; p.v = p.kind ? .1+r()*.3 : .9+r()*2; }
  else { p.s = .6+r()*1.6; p.y = r()*H*.62; }   // neon e synthwave: stelle nella parte alta
  return p;
}

function seedBg(){
  if(window.SocialHubNewWorlds?.reset(theme,W,H,isLite())){parts=[];return;}
  var n = {neon:110, metal:80, dark:45, game:34, sweety:32, retro:70, synthwave:100, gameboy:30, horror:90, christmas:75}[theme] || 60;
  if(isLite()) n = Math.round(n*.45);
  var c = palette(); parts = [];
  for(var i=0;i<n;i++) parts.push(newPart(c,true));
}

function drawGrid(t){
  var hz = H*.62;
  bctx.save();
  bctx.strokeStyle = css('--a1'); bctx.lineWidth = 1; bctx.globalAlpha = .3;
  var off = (t/1400)%1;
  var rows = isLite() ? 9 : 14, cols = isLite() ? 8 : 14;
  for(var i=0;i<rows;i++){
    var k = (i+off)/rows, y = hz + (H-hz)*k*k;
    bctx.beginPath(); bctx.moveTo(0,y); bctx.lineTo(W,y); bctx.stroke();
  }
  for(var j=-cols;j<=cols;j++){
    bctx.beginPath(); bctx.moveTo(W/2 + j*W*.012, hz); bctx.lineTo(W/2 + j*W*.13, H); bctx.stroke();
  }
  bctx.restore();
}

function drawSun(){
  var hz = H*.62, r = Math.min(W,H)*.24, cx = W/2;
  var g = bctx.createLinearGradient(0,hz-r,0,hz);
  g.addColorStop(0,'#FFE066'); g.addColorStop(.5,'#FF7A59'); g.addColorStop(1,'#FF2BD6');
  bctx.save(); bctx.globalAlpha = .55; bctx.fillStyle = g;
  bctx.beginPath(); bctx.arc(cx,hz,r,Math.PI,0); bctx.closePath(); bctx.fill();
  bctx.globalCompositeOperation = 'destination-out';
  for(var k=0;k<6;k++){ bctx.fillRect(cx-r, hz - r*.55 + k*(r*.55/6), 2*r, 1.5 + k*.9); }
  bctx.restore();
}

function drawBg(t){
  bctx.clearRect(0,0,W,H);
  if(window.SocialHubNewWorlds?.draw(bctx,t,W,H,theme))return;
  if(theme==='synthwave') drawSun();
  if(theme==='neon' || theme==='synthwave') drawGrid(t);
  var c = palette();
  for(var i=0;i<parts.length;i++){
    var p = parts[i];
    switch(theme){
      case 'metal':
        p.y -= p.v; p.x += Math.sin(t/700 + p.ph)*.4;
        bctx.globalAlpha = Math.max(0, Math.min(1, p.y/H))*.9;
        bctx.fillStyle = p.c; bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill();
        if(p.y < -10) parts[i] = newPart(c,false);
        break;
      case 'dark':
        p.x += p.v; p.y += p.v*.3; if(p.x>W+5) p.x=-5; if(p.y>H+5) p.y=-5;
        bctx.globalAlpha = .18; bctx.fillStyle = '#fff'; bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill();
        break;
      case 'game':
        p.y += p.v;
        var gx = Math.round(p.x/4)*4, gy = Math.round(p.y/4)*4;
        bctx.globalAlpha = .38; bctx.fillStyle = p.c; bctx.fillRect(gx,gy,p.s,p.s);
        bctx.globalAlpha = .55; bctx.fillStyle = '#fff'; bctx.fillRect(gx,gy,p.s,3);
        if(p.y > H+20) parts[i] = newPart(c,false);
        break;
      case 'sweety':
        p.y -= p.v; p.x += Math.sin(t/900 + p.ph)*.5;
        bctx.globalAlpha = .55; bctx.fillStyle = p.c; bctx.font = p.s+'px sans-serif';
        bctx.fillText(i%3===0 ? '✦' : '♥', p.x, p.y);
        if(p.y < -30) parts[i] = newPart(c,false);
        break;
      case 'retro':
        p.y += p.v;
        if(Math.random() < .02) p.ch = RCH.charAt(Math.floor(Math.random()*RCH.length));
        bctx.globalAlpha = .1 + .35*Math.min(1, p.y/H);
        bctx.fillStyle = p.c; bctx.font = p.s+'px Consolas,monospace';
        bctx.fillText(p.ch, p.x, p.y);
        if(p.y > H+20) parts[i] = newPart(c,false);
        break;
      case 'gameboy':
        p.y += p.v;
        var bx = Math.round(p.x/4)*4, by = Math.round(p.y/4)*4;
        bctx.globalAlpha = .16; bctx.fillStyle = '#0F380F'; bctx.fillRect(bx,by,p.s,p.s);
        bctx.globalAlpha = .3; bctx.fillRect(bx,by,p.s,3);
        if(p.y > H+20) parts[i] = newPart(c,false);
        break;
      case 'christmas':
        p.y += p.v; p.x += Math.sin(t/1300 + p.ph)*.5;
        if(p.gold){ bctx.globalAlpha = .35 + .5*Math.abs(Math.sin(t/700 + p.ph)); bctx.fillStyle = '#FFD060'; bctx.font = (p.s*4+6)+'px sans-serif'; bctx.fillText('✦', p.x, p.y); }
        else { bctx.globalAlpha = .55 + .3*p.s/4.2; bctx.fillStyle = '#FFFFFF'; bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill(); }
        if(p.y > H+12) parts[i] = newPart(c,false);
        break;
      case 'horror':
        if(p.kind){
          p.y += p.v; p.x += Math.sin(t/1100 + p.ph)*.35;
          bctx.globalAlpha = .16; bctx.fillStyle = '#cfc6b8'; bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill();
          if(p.y > H+10) parts[i] = newPart(c,false);
        } else {
          p.y += p.v;
          bctx.globalAlpha = .75; bctx.fillStyle = '#b30f14';
          bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill();
          bctx.globalAlpha = .35; bctx.fillRect(p.x - p.s*.45, p.y - p.s*5, p.s*.9, p.s*5);
          if(p.y > H+12) parts[i] = newPart(c,false);
        }
        break;
      default: // neon e synthwave
        bctx.globalAlpha = .3 + .7*Math.abs(Math.sin(t/900 + p.ph));
        bctx.fillStyle = p.c; bctx.beginPath(); bctx.arc(p.x,p.y,p.s,0,6.283); bctx.fill();
    }
  }
  bctx.globalAlpha = 1;
}

  function drawHero(time){if(ctx&&W&&H)drawBg(time);}
  function tickHero(t) {
    heroFrame=0;
    if (!enabled || document.hidden || !heroVisible) return;
    if (t-heroLast >= frameDelay) { heroLast=t;drawHero(t); }
    heroFrame=requestAnimationFrame(tickHero);
  }
  function syncHero() {
    if (enabled && !document.hidden && ctx) {
      if (!heroFrame) { if (!w) resizeHero();heroLast=0;heroFrame=requestAnimationFrame(tickHero); }
    } else if (heroFrame) { cancelAnimationFrame(heroFrame);heroFrame=0; }
  }
  function resizeSparks() {
    if (!sparkCanvas) return;
    sw=innerWidth;sh=innerHeight;
    const dpr=Math.min(ratio(), Math.sqrt(1000000 / (sw*sh)));
    sparkCanvas.width=Math.ceil(sw*dpr);sparkCanvas.height=Math.ceil(sh*dpr);
    sparkCtx?.setTransform(dpr,0,0,dpr,0,0);
  }
  function stopSparks() {
    if (sparksFrame) cancelAnimationFrame(sparksFrame);
    sparksFrame=0;sparks=[];
    if (sparkCanvas) {sparkCanvas.remove();sparkCanvas=null;sparkCtx=null;}
  }
  function drawSparks(t) {
    sparksFrame=0;
    if (!enabled || document.hidden || !sparkCtx) {stopSparks();return;}
    if (t-sparksLast<frameDelay) {sparksFrame=requestAnimationFrame(drawSparks);return;}
    const dt=Math.min(.06,(t-sparksLast)/1000);sparksLast=t;
    sparkCtx.clearRect(0,0,sw,sh);
    sparks=sparks.filter(p=>p.life>0);
    for (const p of sparks) {
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=75*dt;
      sparkCtx.globalAlpha=Math.max(0,p.life/p.max)*.82;
      sparkCtx.fillStyle=p.color;sparkCtx.strokeStyle=p.color;
      const life=Math.max(0,p.life/p.max);
      if(theme==='game'||theme==='gameboy'||theme==='retro'){const size=Math.max(2,Math.round(p.size*life/2)*2);sparkCtx.fillRect(Math.round(p.x/2)*2,Math.round(p.y/2)*2,size,size);}
      else if(theme==='metal'){sparkCtx.lineWidth=1.5;sparkCtx.beginPath();sparkCtx.moveTo(p.x,p.y);sparkCtx.lineTo(p.x-p.vx*.12,p.y-p.vy*.12);sparkCtx.stroke();}
      else if(theme==='sweety'||theme==='christmas'){sparkCtx.font=(9+p.size*2*life)+'px sans-serif';sparkCtx.fillText(theme==='sweety'?'♥':'❄',p.x,p.y);}
      else{sparkCtx.fillStyle=theme==='horror'?'#c40d12':theme==='dark'?'#fff':p.color;sparkCtx.beginPath();sparkCtx.arc(p.x,p.y,Math.max(.7,p.size*life),0,Math.PI*2);sparkCtx.fill();}
    }
    sparkCtx.globalAlpha=1;
    if(sparks.length) sparksFrame=requestAnimationFrame(drawSparks);else stopSparks();
  }
  function burst(x,y,colors=palette(),count=lite?8:15) {
    if (!enabled || document.hidden) return;
    if (!sparkCanvas) {
      sparkCanvas=document.createElement('canvas');
      sparkCanvas.className='spark-canvas';sparkCanvas.setAttribute('aria-hidden','true');
      sparkCtx=sparkCanvas.getContext('2d');if(!sparkCtx){sparkCanvas=null;return;}
      document.body.appendChild(sparkCanvas);resizeSparks();
    }
    for(let i=0;i<count;i++){
      const a=random()*Math.PI*2, speed=25+random()*92, life=.35+random()*.35;
      sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life,max:life,size:1.5+random()*2,color:colors[Math.floor(random()*colors.length)]});
    }
    if(sparks.length>60)sparks.splice(0,sparks.length-60);
    if(!sparksFrame){sparksLast=performance.now();sparksFrame=requestAnimationFrame(drawSparks);}
  }
  // Sparks decorate clicks/taps without intercepting interaction or replacing the cursor.
  document.addEventListener('pointerdown', e => {
    if(e.button!==0 || !e.isPrimary || e.target.closest('a,button,input,textarea,select,summary,video,dialog,[role="button"]'))return;
    if(document.getSelection()?.type==='Range')return;
    burst(e.clientX,e.clientY);
  },{passive:true});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    let lastMove=0;
    document.addEventListener('pointermove',e=>{
      if(!enabled || e.pointerType!=='mouse' || e.target.closest('a,button,input,textarea,select,dialog') || performance.now()-lastMove<(lite?150:85))return;
      lastMove=performance.now();burst(e.clientX,e.clientY,palette(),lite?1:2);
    },{passive:true});
  }
  document.addEventListener('social-hub-theme-change',e=>{
    theme=e.detail.theme;stopSparks();readPalette();
    if(enabled&&ctx){resizeHero();drawHero(performance.now());}else if(ctx){ctx.clearRect(0,0,w,h);}
    syncHero();
  });
  const targets = Array.from(document.querySelectorAll('.section-head,.feature,.story-card,.project,.christmas,.video-callout,.motto,.stat,.page-intro h1,.prose section,.event,.wallpaper,.release-box'));
  const revealed = new WeakSet();
  targets.forEach((el,i) => {el.style.setProperty('--reveal-delay',((i%3)*55)+'ms');});
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for (const e of entries) {
        e.target.classList.toggle('motion-visible',e.isIntersecting);
        if(e.target===hero)continue;
        if (e.isIntersecting && enabled && !revealed.has(e.target)) {
          revealed.add(e.target);e.target.classList.add('motion-enter');
          e.target.addEventListener('animationend',ev=>{if(ev.animationName==='rise-in'){e.target.classList.remove('motion-enter');}},{once:true});
        }
      }
    },{threshold:.08});
    targets.forEach(el=>observer.observe(el));if(hero)observer.observe(hero);
  } else {heroVisible=Boolean(hero);targets.forEach(el=>el.classList.add('motion-visible'));hero?.classList.add('motion-visible');}
  const img = document.querySelector('#theme-preview');
  img?.addEventListener('load',()=>{
    if(!enabled)return;
    img.classList.remove('theme-image-change');void img.offsetWidth;img.classList.add('theme-image-change');
  });
  function sync() {
    enabled=preference&&!reduced.matches;
    root.classList.toggle('motion-on',enabled);
    root.classList.toggle('motion-off',!enabled);
    root.classList.toggle('motion-paused',document.hidden);
    toggle.hidden=false;toggle.disabled=reduced.matches;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.setAttribute('aria-label',(english?'Animations: ':'Animazioni: ')+(enabled?'ON':'OFF')+(reduced.matches?(english?' (reduced motion preference)':' (movimento ridotto di sistema)'):''));
    toggle.title=toggle.getAttribute('aria-label');
    toggle.querySelector('.motion-state').textContent=enabled?'ON':'OFF';
    if(enabled&&canvas){resizeHero();}else if(canvas&&ctx){ctx.clearRect(0,0,w,h);w=0;h=0;}
    if(!enabled || document.hidden) {stopSparks();targets.forEach(el=>el.classList.remove('motion-enter'));}
    syncHero();
  }
  toggle.addEventListener('click',()=>{preference=!preference;try{localStorage.setItem(storageKey,preference?'on':'off');}catch{}sync();});
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
  window.addEventListener('storage',e=>{if(e.key===storageKey){preference=e.newValue!=='off';sync();}});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{if(heroFrame)cancelAnimationFrame(heroFrame);heroFrame=0;stopSparks();});
  window.addEventListener('pageshow',sync);
  window.addEventListener('resize',()=>{if(enabled)resizeHero();if(sparkCanvas)resizeSparks();},{passive:true});
  sync();
})();
