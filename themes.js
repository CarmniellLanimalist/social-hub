(()=>{
 const root=document.documentElement;
 const en=root.lang==='en';
 const keys=['neon','metal','dark','game','sweety','retro','synthwave','gameboy','horror','christmas','amiga','biomechanical','japan','ice','steampunk'];
 const names=['Neon','Heavy Metal','Dark','Videogame','Sweety','Retro CRT','Synthwave','Game Boy','Horror',en?'Christmas':'Natale','Amiga / Demoscene','Biomechanical','Japan','Ice','Steampunk'];
 const storage='social-hub-preview-theme';
 const select=document.getElementById('site-theme');
 const applied=document.getElementById('theme-announcement');
 function applyTheme(key,save=true){
  if(!keys.includes(key))key='neon';
  const previous=root.dataset.theme;
  root.dataset.theme=key;
  if(select)select.value=key;
  document.querySelectorAll('.service-list img').forEach(img=>{
   if(!img.dataset.originalSrc)img.dataset.originalSrc=img.getAttribute('src');
   const original=img.dataset.originalSrc;
   const next=keys.indexOf(key)>=10?original.replace(/([^/]+\.png)$/i,key+'/$1'):original;
   if(img.getAttribute('src')!==next)img.setAttribute('src',next);
  });
  if(save)try{localStorage.setItem(storage,key)}catch{}
  document.querySelectorAll('[data-apply-theme]').forEach(button=>{
   const active=button.dataset.applyTheme===key;
   button.setAttribute('aria-pressed',String(active));button.closest('.theme-tile').classList.toggle('active',active);
   button.querySelector('.theme-tile-state').textContent=active?(en?'Active theme':'Tema attivo'):(en?'Apply theme':'Applica tema');
  });
  if(applied)applied.textContent=(en?'Active theme: ':'Tema attivo: ')+names[keys.indexOf(key)];
  if(previous!==key){
   root.classList.remove('theme-switched');void root.offsetWidth;root.classList.add('theme-switched');
   document.dispatchEvent(new CustomEvent('social-hub-theme-change',{detail:{theme:key}}));
  }
 }
 select?.addEventListener('change',()=>applyTheme(select.value));
 document.querySelectorAll('[data-apply-theme]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.applyTheme)));
 document.querySelectorAll('[data-enlarge-src]').forEach(b=>b.addEventListener('click',()=>{
  const dialog=document.getElementById('theme-modal');
  const img=document.getElementById('theme-modal-image');
  img.src=b.dataset.enlargeSrc;img.alt=b.dataset.enlargeTitle+' — splash screen';
  document.getElementById('theme-modal-caption').textContent=b.dataset.enlargeTitle;
  dialog.showModal();
 }));
 window.addEventListener('storage',e=>{if(e.key===storage)applyTheme(e.newValue,false);});
 applyTheme(root.dataset.theme,false);
})();
