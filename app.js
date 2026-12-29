const nav=document.querySelector('.nav-links'), menu=document.querySelector('.menu-button');
if(menu&&nav){menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}
document.querySelectorAll('[data-dialog]').forEach(button=>{button.addEventListener('click',()=>{const d=document.getElementById(button.dataset.dialog);if(d){if(d.id==='video-modal'){const v=d.querySelector('video');if(v&&!v.src)v.src=v.dataset.src;}d.showModal();}})});
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('[data-close]').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.querySelector('video')?.pause()})});
const preview=document.querySelector('#theme-preview'), themeCaption=document.querySelector('#theme-caption');
document.querySelectorAll('[data-theme-file]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-theme-file]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');preview.src=b.dataset.themeFile;preview.alt=b.dataset.themeAlt;themeCaption.textContent=b.textContent;}));

document.querySelectorAll('[data-copy-checksum]').forEach(b=>b.addEventListener('click',async()=>{
 const hash=b.closest('.checksum').querySelector('code').textContent.trim();
 const en=document.documentElement.lang==='en';
 try{await navigator.clipboard.writeText(hash);b.nextElementSibling.textContent=en?'Copied!':'Copiato!';}
 catch{window.prompt(en?'Copy SHA-256:':'Copia SHA-256:',hash);}
}));
