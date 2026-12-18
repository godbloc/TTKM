'use strict';
(function(root){
 const el=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
 function asset(ref,cls){if(!ref||ref.format!=='TTKM.media.ref'||!/^([a-f0-9]{64})$/.test(ref.assetId||''))return null;const m=el(ref.mime.startsWith('image/')?'img':ref.mime.startsWith('audio/')?'audio':'video',undefined,cls||'game-preview-media');m.src='/api/platform/media/content?'+new URLSearchParams({project:ref.projectId,id:ref.assetId});if(m.tagName==='IMG'){m.alt=ref.name;m.loading='lazy'}else{m.controls=true;m.preload='metadata'}return m}
 function attachments(card,links){if(!links?.length)return;const row=el('div',undefined,'content-media-list');for(const l of links){const p=el('div',undefined,'content-media-entry'),m=asset(l.asset);if(m)p.append(m);p.append(el('small',l.role+' · '+(l.label||l.asset.name)));row.append(p)}card.append(row)}
 function item(v,quantity){const card=el('div',undefined,'content-item');const icon=asset(v.icon,'item-icon');if(icon)card.append(icon);else card.append(el('div',(v.category==='weapon'?'⚔':'◇'),'item-placeholder'));const title=el('div',undefined,'item-info');title.append(el('strong',v.name),el('small',v.category+' · '+v.rarity));if(quantity!==undefined)title.append(el('span','× '+quantity,'quantity'));
 if(v.weapon)title.append(el('small','ATK '+v.weapon.attack+' · DUR '+v.weapon.durability+' · '+v.weapon.slot));else title.append(el('small','Stack '+v.stackLimit+' · Value '+v.value));card.append(title);if(v.description)card.append(el('p',v.description,'muted'));attachments(card,v.media);return card}
 function inventory(v){const card=el('section',undefined,'content-card');const icon=asset(v.icon,'item-icon');if(icon)card.append(icon);card.append(el('h3','Inventory'),el('p',v.slots.length+' / '+v.capacity+' ô · '+v.ownerId,'muted'));const grid=el('div',undefined,'inventory-grid');for(const slot of v.slots)grid.append(item(slot.item,slot.quantity));if(!v.slots.length)grid.append(el('p','Túi đồ trống','muted'));card.append(grid);attachments(card,v.media);return card}
 function character(v){const card=el('section',undefined,'content-card');const row=el('div',undefined,'profile-header'),avatar=asset(v.avatar,'profile-avatar');if(avatar)row.append(avatar);else row.append(el('div','◇','profile-avatar avatar-placeholder'));const txt=el('div',undefined,'profile-title');txt.append(el('h3',v.displayName),el('small',v.id,'muted'),el('p',v.state?.identity?.birthDate||'','muted'));row.append(txt);card.append(row);if(v.biography)card.append(el('p',v.biography,'profile-bio'));attachments(card,v.media);return card}
 function render(v,box){if(!v||typeof v!=='object')return false;switch(v.format){
 case 'TTKM.game.character-record':box.append(character(v.character),inventory(v.inventory));return true;
 case 'TTKM.game.character':box.append(character(v));return true;
 case 'TTKM.game.inventory':box.append(inventory(v));return true;
 case 'TTKM.game.item':{const card=el('section',undefined,'content-card');card.append(el('h3','Item definition'),item(v));box.append(card);return true}
 case 'TTKM.media.ref':{const m=asset(v);if(m)box.append(m);return !!m}
 default:return false;
 }}
 root.TTKMContentPreview={render};
})(globalThis);
