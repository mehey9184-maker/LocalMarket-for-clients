// Preview-only customer experience helpers: no network, GPS, real merchant verification or provider integration.
const searchAliases = {
  refrigerator:'fridge', refrigerators:'fridge', freezer:'fridge', couch:'sofa', couches:'sofa', settee:'sofa',
  shoes:'sneakers', trainers:'sneakers', takkies:'sneakers', cellphone:'phone',
   mobile:'phone', smartphone:'phone', mobiles:'phone', wardrobe:'cupboard',
  cabinet:'cupboard', cabinets:'cupboard', earphones:'headphones', headset:'headphones', headsets:'headphones',
  mattress:'bed', coat:'jacket', handbag:'tote', purse:'tote', drill:'drill',
}
const normSearch = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function editDistance(a,b) {
  let prev=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+ +(a[i-1]!==b[j-1]));prev=next}
  return prev[b.length]
}
function productSearchScore(p,term) {
  const q=normSearch(term).split(' ').filter(Boolean), text=normSearch([p.name,cats[p.c],p.desc,seller(p.m).name,p.sku||''].join(' ')), ws=text.split(' ')
  let score=0
  for(const word of q){
    if(text.includes(word))continue
    const synonym=searchAliases[word]
    if(synonym && text.includes(synonym)){score+=1;continue}
    if(word.length>=4&&ws.some(w=>w.length>=4&&Math.abs(w.length-word.length)<=1&&editDistance(w,word)<=1)){score+=2;continue}
    return Infinity
  }
  return score
}
const galleryIndex = new Map()
const failedPhotos = new Set()
function galleryKeys(p) {
  const idx=Number.isInteger(+p.id)&&+p.id>=0&&+p.id<16?+p.id:p.img
  return ['p'+idx+'.webp','g'+idx+'.webp'].filter(k=>media[k] && !failedPhotos.has(k))
}
const galleryLabel=(p,i)=>esc(p.name)+' · illustrative view '+(i+1)
function galleryMarkup(p,zoom=false) {
  const keys=galleryKeys(p);if(!keys.length)return '<p>Photo unavailable</p>'
  const index=Math.min(galleryIndex.get(+p.id)||0,keys.length-1)
  const prevNext=keys.length>1?'<div class="gallery-controls">'+B('galleryStep:'+p.id+':-1',ic('previous',22),'icon gallery-prev','aria-label="Previous picture"')+'<span class="gallery-count" aria-live="polite">'+(index+1)+' / '+keys.length+'</span>'+B('galleryStep:'+p.id+':1',ic('next',22),'icon gallery-next','aria-label="Next picture"')+'</div>':''
  const thumbnails=keys.length>1?'<div class="gallery-thumbs">'+keys.map((k,i)=>B('galleryPick:'+p.id+':'+i,'<img src="'+media[k]+'" alt="">','gallery-thumb','aria-label="Picture '+(i+1)+'" aria-pressed="'+(i===index)+'"')).join('')+'</div>':''
  const picture='<img class="gallery-photo" src="'+media[keys[index]]+'" alt="'+galleryLabel(p,index)+'">'
  return '<div class="product-gallery '+(zoom?'zoom-gallery':'')+'" data-gallery="'+p.id+'" role="region" aria-label="Product picture gallery"><div class="gallery-frame">'+(zoom?'<div class="gallery-stage" tabindex="0" aria-label="Swipe or use arrow keys to view more pictures">'+picture+'</div>':B('zoom:'+p.id,picture+'<span class="expand-photo">'+ic('expand',18)+'</span>','gallery-stage wide','aria-label="Enlarge product photo"'))+prevNext+'</div>'+thumbnails+'<small class="gallery-disclaimer">Demo photos · Confirm condition with the shop.</small></div>'
}
function paintGallery(pid,index,step) {
  const p=prod(pid);if(!p)return
  const keys=galleryKeys(p);if(!keys.length)return
  const next=(+index+keys.length)%keys.length
  const oldIndex=galleryIndex.get(+pid)||0
  galleryIndex.set(+pid,next)
  for(const g of document.querySelectorAll('[data-gallery="'+pid+'"]')){
    const im=g.querySelector('.gallery-photo')
    if(im){
      g.querySelector('.leaving-photo')?.remove()
      im.getAnimations().forEach(a=>a.cancel())
      if(oldIndex!==next&&!reduceMotion.matches){
        const sign=Math.sign(step||next-oldIndex)
        const old=im.cloneNode()
        old.classList.add('leaving-photo')
        old.alt=''
        im.after(old)
        const timing={duration:310,easing:'cubic-bezier(.2,.78,.22,1)'}
        old.animate([{transform:'none'},{transform:'translateX('+(-100*sign)+'%)'}],timing).onfinish=()=>old.remove()
        im.animate([{transform:'translateX('+(100*sign)+'%)'},{transform:'none'}],timing)
      }
      im.src=media[keys[next]]
      im.alt=p.name+' · illustrative view '+(next+1)
    }
    const n=g.querySelector('.gallery-count');if(n)n.textContent=(next+1)+' / '+keys.length
    g.querySelectorAll('.gallery-thumb').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===next)))
  }
}
// If an embedded image fails, keep both the detail and enlarged views usable.
document.addEventListener('error', ({target}) => {
  if (!target.matches?.('.gallery-photo, .gallery-thumb img')) return
  const gallery = target.closest('[data-gallery]')
  if (!gallery || !gallery.isConnected) return
  const p = prod(gallery.dataset.gallery)
  const key = galleryKeys(p).find(k => media[k] === target.getAttribute('src'))
  if (!key) return
  failedPhotos.add(key)
  galleryIndex.set(+p.id, 0)
  for (const view of document.querySelectorAll('[data-gallery="' + p.id + '"]')) {
    view.outerHTML = galleryMarkup(p, view.classList.contains('zoom-gallery'))
  }
}, true)
function stepGallery(pid,step) {paintGallery(pid,(galleryIndex.get(+pid)||0)+ +step,+step)}
let gesture,ignoreGalleryClickUntil=0
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.gallery-stage');if(g)gesture={id:g.closest('[data-gallery]').dataset.gallery,x:e.clientX,y:e.clientY,pointer:e.pointerId}})
document.addEventListener('pointerup',e=>{if(!gesture||gesture.pointer!==e.pointerId)return;const delta=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.abs(delta)>36&&Math.abs(delta)>Math.abs(dy)*1.2){stepGallery(gesture.id,delta<0?1:-1);ignoreGalleryClickUntil=performance.now()+450;e.preventDefault()}gesture=null})
document.addEventListener('pointercancel',()=>{gesture=null})
document.addEventListener('click',e=>{if(performance.now()<ignoreGalleryClickUntil&&e.target.closest('.gallery-stage')){e.preventDefault();e.stopImmediatePropagation();ignoreGalleryClickUntil=0}},true)
document.addEventListener('keydown',e=>{const g=e.target.closest('[data-gallery]');if(!g||!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();stepGallery(g.dataset.gallery,e.key==='ArrowRight'?1:-1)})
const actualShopAddress=m=>seller(m)?.area===0?(12+Number(m)*4)+' Sample Market Lane, Aloe Park, GP':'Sample Harbour Walk, Sunbird Bay, KZN'
function schematicMap(m=null,mode='shop') {
  const title=m==null?areas[S.area]:seller(m)?.name
  // Deliberately a schematic, never a navigable geographic map or live courier location.
  return '<div class="mock-map"><svg viewBox="0 0 320 160" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="320" height="160" fill="#edf3ea"/><path d="M-20 144L105 35 170 92 340 14M42 -10L138 90 205 160M-10 90L330 125M226 -10L247 162" stroke="#c5d6ca" stroke-width="15" fill="none"/><path d="M-20 144L105 35 170 92 340 14M42 -10L138 90 205 160M-10 90L330 125M226 -10L247 162" stroke="#fff" stroke-width="10" fill="none"/><rect x="8" y="14" width="52" height="38" rx="7" fill="#d5ead8"/><rect x="263" y="24" width="48" height="39" rx="7" fill="#d5ead8"/><rect x="17" y="100" width="37" height="21" rx="5" fill="#d2e4d6"/><rect x="256" y="133" width="57" height="24" rx="5" fill="#d2e4d6"/>'+(mode==='delivery'?'<path d="M90 76Q150 115 225 82" stroke="#00634e" stroke-width="4" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/><circle cx="225" cy="82" r="8" fill="#ffce59" stroke="#00634e" stroke-width="3"/>':'')+'<g transform="translate(90 57)"><path d="M0 -18a14 14 0 0 1 14 14C14 6 0 17 0 17S-14 6 -14 -4A14 14 0 0 1 0 -18" fill="#00634e"/><circle cx="0" cy="-4" r="5" fill="#fff"/></g></svg><div class="map-caption"><b>'+esc(title||'Sample location')+'</b><small>'+(mode==='delivery'?'Illustrative LocalRide route · no GPS or live ETA':m==null?'Selected demo area · not a real map':esc(actualShopAddress(m))+' · fictional collection address')+'</small><small>Demo schematic · not for navigation</small></div></div>'
}
function shareProduct(pid) {
  // In the mock, show the copyable local link; no external share or messaging is sent.
  const u=(location.protocol==='file:'?'https://review.localmarket-client-preview.pages.dev/':location.href.split('#')[0])+'#product/'+pid
  modal('Share this product','<div class="stack"><p>Copy this preview link. It contains only the product ID; no personal details.</p>'+txt('shareLink','Product link',u,'readonly')+B('copyShare','Copy link','btn wide')+'<small>Preview link is fictional; do not advertise availability as real.</small></div>')
}
function trustSummary(p) {
 const used=p.used, shop=seller(p.m)
 return box('<h3>Before you buy</h3><div class="trust-lines">'+
 '<p><b>Seller:</b> '+esc(shop.name)+' · independent demo shop</p>'+
 '<details><summary>Shop information</summary><p>'+esc(shop.type)+' · '+esc(areas[shop.area])+'</p>'+
 '<p>Collection hours · Mon–Fri 09:00–17:00 SAST. Wait for a ready notice.</p>'+
 A('shop/'+shop.id,'View shop and policies','link')+'</details>'+
 '<p><b>Condition:</b> '+(used?'Pre-owned · seller needs actual defect photos and working-condition evidence.':'New · details and inclusions should be verified with the seller.')+'</p>'+
 '<p><b>Collection:</b> '+(local(p.m)?'Free · readiness to be confirmed.':'Browse-only for your selected area.')+'</p>'+
 '<p><b>LocalRide:</b> '+(local(p.m)?(p.large?'Estimated demo fee R 350.00 for ground-floor bulky load; quote at checkout.':'Estimated demo fee R 69.00; quote at checkout.'):'Not available in this area.')+'</p>'+
 '<p><b>Returns and warranty:</b> No verified policy or warranty supplied. Ask the shop before paying; real terms are not approved in this preview. '+A('policies','Shopping and buyer help','link')+'</p></div>')
}
function shopTrust(m) {
 return box('<h3>About this shop</h3><p>Independent merchant · fictional storefront. Identity, trading and payout requirements are simulated only. No verified purchase reviews yet.</p><p><b>Collection location:</b> '+esc(actualShopAddress(m.id))+' (fictional).</p>'+schematicMap(m.id)+'<p>Collection after ready notice. LocalRide delivery is offered only in the enabled area, with a suitable quote. Real opening hours, policies, payment settlement and authenticity still require verification.</p>')
}
const mobileSummary=(label,amount,action='')=>'<aside class="mob mobile-commerce-bar" aria-label="'+esc(label)+'"><div><b>'+esc(amount)+'</b><small>'+esc(label)+'</small></div>'+action+'</aside>'
function amountDisplay(g){return g.some(x=>x.fee===null)?'Quote required':price(sum(g,totalFor))}
