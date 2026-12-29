'use strict'
// Only used by the local paired rehearsal. One customer product ID per merchant SKU.
const localTypes={
  furniture:[0,0], electronics:[3,3], fashion:[1,1], general:[6,5], hardware:[4,4]
}
let tag='',reading=false
function installCatalogue(rows){
  const products=[]
  const categories=[0,1,2,3,0,4,0,1,0,3,1,5,0,3,0,1]
  for(const {kind,name,products:items,mark,tagline,color,hours,open,status} of rows){
    const [m,fallback]=localTypes[kind]
    seller(m).name=name
    seller(m).localProfile={mark,tagline,color,hours,open,status}
    for(const x of items){
      const c=kind==='fashion'?1:kind==='electronics'?3:kind==='furniture'&&x.image!==2?0:
        kind==='hardware'?4:categories[x.image]??fallback
      products[x.id]={id:x.id,sku:x.sku,name:x.name,m,c,img:x.image,price:x.cents,
        options:[x.variant],stock:x.available,used:false,size:'Ask the shop for packing details.',desc:x.variant+' · '+x.sku,
        large:c===0||c===2}
    }
  }
  S.products=products
  S.sharedCatalogue=true
}
function relatedSkus(p){
  const normalize=name=>name.trim().replace(/\s+/g,' ').toLowerCase()
  const list=publicList().filter(x=>x.m===p.m && normalize(x.name)===normalize(p.name))
  if(list.length<2)return ''
  const differentPrices=list.some(x=>x.price!==p.price)
  return select('sharedSku','Variant',list.map(x=>[x.id,x.options[0]+
    (x.stock?' · '+x.stock+' left':' · Sold out')+(differentPrices?' · '+price(x.price):'')]),p.id)
}
document.addEventListener('change',e=>{
  if(e.target.name!=='sharedSku')return
  const p=prod(e.target.value)
  if(!visible(p))return
  const qty=$('#add [name=qty]')?.value
  const destination='product/'+p.id
  scrolls[destination]=scrollY
  history.replaceState(null,'','#'+destination)
  render()
  const input=$('#add [name=qty]')
  if(input && qty){input.value=qty;input.dispatchEvent(new Event('input',{bubbles:true}))}
  const selector=$('[name=sharedSku]')
  selector?.focus({preventScroll:true})
  selector?.scrollIntoView({block:'nearest'})
})
if(!S.sharedCatalogue)S.products=[]
function refreshCustomer(){
  if(dlg.open || !['home','search','shop','category','product','saved','recent','cart','fulfilment','checkout'].includes(page))return
  const qty=$('#add [name=qty]')?.value
  const focused=document.activeElement
  const field=focused?.name
  const value=focused?.value
  render()
  const next=$('#add [name=qty]')
  if(next && qty!=null){next.value=qty;next.dispatchEvent(new Event('input',{bubbles:true}))}
  if(field && ['term','shopterm','qty'].includes(field)){
    const input=document.querySelector('[name='+field+']')
    if(input){input.value=value;input.focus({preventScroll:true})}
  }
}
async function loadCatalogue(){
  if(dlg.open || reading || !online() || !navigator.onLine)return
  reading=true
  try{
    const res=await fetch('/api/catalogue',{headers:tag?{'If-None-Match':tag}:{},signal:AbortSignal.timeout(5000)})
    if(res.status===304)return
    if(!res.ok)throw Error()
    const rows=await res.json()
    if(dlg.open)return
    installCatalogue(rows)
    tag=res.headers.get('ETag')
    persist()
    refreshCustomer()
  }catch{if(!tag)toast('Local catalogue unavailable. Retrying…')}
  finally{reading=false}
}
window.addEventListener('online',loadCatalogue)
window.addEventListener('focus',loadCatalogue)
window.addEventListener('load',loadCatalogue)
setInterval(loadCatalogue,2000)

// Live storefront data is local to this paired browser session.
function storefront(m){
  const s=seller(m)
  if(!s?.localProfile)return ''
  const info=s.localProfile
  const day=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
  const schedule=info.hours?'<details><summary>Weekly hours · South Africa</summary>'+
    info.hours.map((pair,i)=>'<div class="between">'+day[i]+'<b>'+(pair?pair.join(' – '):'Closed')+'</b></div>').join('')+'</details>':''
  return '<section class="box local-brand" style="--shop-color:'+info.color+'"><div class="row">'+
    '<b class="local-mark">'+(esc(info.mark)||ic('store',24))+'</b><div><h2>'+esc(s.name)+'</h2>'+
    (info.tagline?'<small>'+esc(info.tagline)+'</small>':'')+'</div></div><strong>'+
    esc(info.status)+'</strong>'+schedule+
    (!info.open?'<small>Browse and save items now. Start checkout when the shop reopens.</small>':'')+'</section>'
}
function closedShops(){
  return groups().filter(g=>seller(g.m)?.localProfile?.open===false).map(g=>seller(g.m).name)
}
;(()=>{
  const shopPage=views.shop,productPage=views.product
  const dropHours=html=>html.replace(/<p>Collection hours · Mon–Fri 09:00–17:00 SAST\. Wait for a ready notice\.<\/p>/g,'')
  views.shop=()=>{
    const info=storefront(id)
    return info?dropHours(shopPage()).replace(title(seller(id).name),()=>title('Shop')+info):shopPage()
  }
  views.product=()=>{
    const item=prod(id),info=item&&storefront(item.m)
    return info?dropHours(productPage()).replace('<h3>Before you buy</h3>',()=>info+'<h3>Before you buy</h3>'):productPage()
  }
  for(const k of ['cart','fulfilment']){
    const original=views[k]
    views[k]=()=>{
      const closed=closedShops()
      const html=original()
      if(!closed.length||S.hold)return html
      const content=document.createElement('template')
      content.innerHTML=html
      content.content.querySelectorAll('a[href="#fulfilment"],[data-do="begin"]').forEach(el=>{
        el.replaceWith(Object.assign(document.createElement('button'),{className:'btn wide',disabled:true,textContent:'Shop closed'}))
      })
      return note(esc(closed.join(', '))+' closed. Your cart is saved. Try again during opening hours.')+content.innerHTML
    }
  }
})()
