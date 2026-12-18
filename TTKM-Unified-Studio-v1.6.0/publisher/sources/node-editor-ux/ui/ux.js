'use strict';
// Separate UX add-on for the existing editor graph state; no runtime changes.
(()=>{let focus=false,lastQuery='',matchIndex=-1;
 const search=$('nodeFind'),focusButton=$('focusCanvas');
 function toggle(){focus=!focus;document.body.classList.toggle('focus-canvas',focus);focusButton.setAttribute('aria-pressed',String(focus));focusButton.textContent=focus?'Exit focus':'Focus';$('fit').click()}
 function find(){const q=search.value.trim().toLowerCase();if(!q||!graph)return;const hits=(route()?.nodes||[]).filter(n=>[n.id,n.label,n.kind].some(v=>String(v||'').toLowerCase().includes(q)));if(!hits.length)return status('Không tìm thấy node trong route.',true);if(q!==lastQuery){lastQuery=q;matchIndex=-1}matchIndex=(matchIndex+1)%hits.length;const n=hits[matchIndex];selected=n.id;pending=null;render();document.querySelector('#nodes .selected')?.scrollIntoView({block:'center',inline:'center'});status('Node '+n.id+' · '+(matchIndex+1)+'/'+hits.length)}
 $('findNext').onclick=find;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find()}};focusButton.onclick=toggle;
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();search.focus();search.select()}else if(e.key==='Escape'&&focus){toggle()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}});
})();
