window.FDModules.define('satinalma',function(){
'use strict';
const MOD='satinalma', scope=()=>JSON.stringify([activeUser?.supabaseUserId||activeUser?.id||activeUser?.username,activeUser?.sirketId,activeUser?.rol,anaMenuModulYetkisi(MOD)]);
const session=scope(), company=activeUser?.sirketId, events=new AbortController();
let disposed=false, root, modal, paper, comparison, saving=false, loading=false, loaded=false, dirty=false, tab='product', search='', filter='', editor=null, preview=null;
const selected=new Set(), records=new Map();
const valid=()=>!disposed&&company&&session===scope()&&anaMenuModulErisimiVar(MOD);
const write=()=>valid()&&anaMenuModulYazmaYetkisiVar(MOD);
const check=(edit=false)=>{if(!valid())throw Error('Oturum değişti. Satın Alma’yı yeniden açın.');if(edit&&!write())throw Error('Satın Alma için yazma yetkisi gerekiyor.')};
const $=(sel,base=root)=>base.querySelector(sel), all=(sel,base=root)=>Array.from(base.querySelectorAll(sel));
const part=name=>$('[data-sa="'+name+'"]'), on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
const date=v=>v?esc(v.split('-').reverse().join('.')):'—';
const id=()=>crypto.randomUUID();
const num=(n,min=0,max=6)=>Number(n).toLocaleString('tr-TR',{minimumFractionDigits:min,maximumFractionDigits:max});
const price=(v,c)=>v==null||v===''?'—':num(v,2)+' '+esc(c);
function totalCents(rows){
 return rows.reduce((sum,l)=>{
  const q=rational(l.qty),p=rational(l.price),den=q.d*p.d;
  return sum+(200n*q.n*p.n+den)/(2n*den);
 },0n);
}
function total(rows,c){
 const cents=totalCents(rows);
 return (cents/100n).toLocaleString('tr-TR')+','+String(cents%100n).padStart(2,'0')+' '+esc(c);
}
const asInput=v=>esc(String(v??'').replace('.',','));
function decimal(v,name,optional=false){
 const s=String(v??'').trim().replace(',','.');
 if(optional&&!s)return null;
 if(!/^\d{1,10}(?:\.\d{1,6})?$/.test(s)||Number(s)<=0||s.replace('.','').length>15)throw Error(name+' pozitif olmalı. Binlik ayırıcı kullanmayın.');
 return Number(s);
}
const val=(f,k)=>String(f.elements.namedItem(k)?.value??'').trim();
function field(label,name,value='',opts=''){
 return `<label>${esc(label)}<input name="${name}" value="${esc(value)}" maxlength="160" ${opts}></label>`;
}
const opt=(v,t,sel)=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`;
const currency=(name,c='TRY')=>`<select name="${name}" aria-label="Para birimi">${['TRY','USD','EUR','GBP'].map(v=>opt(v,v==='TRY'?'TL':v,c)).join('')}</select>`;
const btn=(a,t,key='',cls='')=>`<button type="button" class="${cls}" data-act="${a}" data-id="${esc(key)}">${esc(t)}</button>`;
const closeBtn=()=>btn('close','Kapat');
const table=(headers,rows,extra="")=>`<div class="sa-scroll${extra?" "+extra:""}"><table><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const hint=t=>`<p class="sa-hint">${esc(t)}</p>`;
const badge=(s,c='')=>`<span class="sa-chip ${c}">${esc(s)}</span>`;
const list=(kind,deleted=false)=>[...records.values()].filter(x=>x.kind===kind&&(kind!=='study'||Boolean(x.deletedAt)===deleted)).sort((a,b)=>a.name?.localeCompare(b.name,'tr',{numeric:true})||b.date?.localeCompare(a.date)||b.saved.localeCompare(a.saved));
const orders=()=>[...records.values()].flatMap(x=>(x.orders||[]).map(o=>({...o,parent:x.id}))).sort((a,b)=>b.date.localeCompare(a.date)||b.number.localeCompare(a.number));
const specification=p=>[p.brand,p.model,p.size,p.spec].filter(Boolean).join(' · ');
const productCopy=({id,code,name,brand,model,size,spec,unit,photoKey,packSize})=>({id,code,name,brand,model,size,spec,unit,photoKey,...(packSize?{packSize}:{})});
const vendorCopy=({id,name,vkn,person,email,phone})=>({id,name,vkn,person,email,phone});
const safePhoto=data=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data||'')?data:'';
// Retain only Drive receipts on purchase records. Older JPEGs remain readable
// until an authenticated, byte-verified migration replaces the corresponding keys.
const receipt=x=>x&&typeof x==='object'&&/^[\w-]{10,200}$/.test(x.driveId)&&/^[a-f0-9]{64}$/.test(x.sha256);
const imageCache=new Map(),pendingImages=new Map();
const mimeByExt={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',xml:'application/xml',
 doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
async function fingerprint(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function encodeFile(bytes){
 const chunks=[];
 for(let i=0;i<bytes.length;i+=24576)chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
 return chunks.join('');
}
async function driveCall(payload){
 const edit=payload.islem==='yukle';
 check(edit);
 const {data,error}=await supabaseClient.auth.getSession();
 check(edit);
 const auth=data?.session;
 if(error||!auth?.access_token||!activeUser.supabaseUserId||auth.user?.id!==activeUser.supabaseUserId)throw Error('Belge işlemi için oturumunuzu yenileyin.');
 const timer=new AbortController(),timeout=setTimeout(()=>timer.abort(),95000);
 const dismiss=()=>timer.abort();events.signal.addEventListener('abort',dismiss,{once:true});
 let result;
 try{
  const res=await fetch(GOOGLE_SCRIPT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',redirect:'follow',
   referrerPolicy:'no-referrer',signal:timer.signal,body:JSON.stringify({...payload,modul:'SATIN ALMA',sirketId:company,oturum:auth.access_token})});
  if(!res.ok)throw Error();
  result=await res.json();
 }catch(_){throw Error('Drive’a ulaşılamadı. Bağlantıyı kontrol edip yeniden deneyin.')}
 finally{clearTimeout(timeout);events.signal.removeEventListener('abort',dismiss)}
 check(edit);
 if(!result?.success)throw Error(result?.message||result?.error||'Drive dosyası doğrulanamadı.');
 if(!receipt(result)||payload.sha256!==result.sha256||(!edit&&payload.driveId!==result.driveId))throw Error('Drive dosyası beklenen içerikle eşleşmiyor.');
 return result;
}
const cleanName=s=>String(s).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().replace(/^\.+/,'').replace(/\s+/g,' ');
async function uploadFile(kategori,file,label,destination={}){
 check(true);
 if(!file?.size||file.size>12*1024**2)throw Error('Boş olmayan, en fazla 12 MB boyutunda bir dosya seçin.');
 const ext=file.name.split('.').pop().toLowerCase(),mimeType=mimeByExt[ext];
 if(!Object.hasOwn(mimeByExt,ext)||!file.name.includes('.')||kategori==='photos'&&!mimeType.startsWith('image/'))throw Error('Dosya uzantısı desteklenmiyor.');
 const bytes=new Uint8Array(await file.arrayBuffer()),sha256=await fingerprint(bytes);
 const stem=cleanName(file.name.slice(0,-ext.length-1)).slice(0,70)||'Belge';
 const dosyaAdi=[cleanName(label).slice(0,68),stem,sha256.slice(0,12)].filter(Boolean).join(' - ')+'.'+ext;
 const fileData=await driveCall({islem:'yukle',kategori,dosyaAdi,mimeType,base64:encodeFile(bytes),sha256,...destination});
 if(fileData.mimeType!==mimeType||fileData.name!==dosyaAdi)throw Error('Drive dosya adı veya türü doğrulanamadı.');
 return {driveId:fileData.driveId,name:dosyaAdi,mimeType,sha256,size:file.size};
}
async function readFileRef(kategori,ref){
 if(!receipt(ref))throw Error('Belge bağlantısı bulunamadı.');
 const {mimeType,base64}=await driveCall({islem:'indir',kategori,driveId:ref.driveId,sha256:ref.sha256});
 if(mimeType!==ref.mimeType||!base64||base64.length>16*1024**2)throw Error('Dosya içeriği okunamadı.');
 const raw=atob(base64),bytes=new Uint8Array(raw.length);
 for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n);
 if(await fingerprint(bytes)!==ref.sha256)throw Error('İndirilen dosya doğrulanamadı.');
 check();return new Blob([bytes],{type:mimeType});
}
function cacheImage(ref,image){
 if(imageCache.size>=48)imageCache.delete(imageCache.keys().next().value);
 imageCache.set(ref.driveId,image);
}
async function photoSrc(ref){
 if(safePhoto(ref))return ref;
 if(!receipt(ref))return '';
 if(imageCache.has(ref.driveId))return imageCache.get(ref.driveId);
 if(!pendingImages.has(ref.driveId)){
  const work=(async()=>{
   const blob=await readFileRef('photos',ref);
   const img=await jpegPreview(blob);check();cacheImage(ref,img);return img;
  })().finally(()=>pendingImages.delete(ref.driveId));
  pendingImages.set(ref.driveId,work);
 }
 return pendingImages.get(ref.driveId);
}
const photoQueue=new Set();
let photoActive=false;
async function loadVisible(){
 if(photoActive)return;
 photoActive=true;
 try{
  while(valid()&&photoQueue.size){
   const node=photoQueue.values().next().value;
   photoQueue.delete(node);
   if(!node.isConnected)continue;
   const p=records.get(node.dataset.saThumb);
   if(!receipt(p?.photo)||p.photoKey!==node.dataset.version)continue;
   try{
    const src=await photoSrc(p.photo);
    if(src&&valid()&&node.isConnected){
     const img=document.createElement('img');img.className='sa-photo';img.alt=p.name;img.src=src;node.replaceWith(img);
    }
   }catch(_){node.title='Fotoğraf alınamadı. Tekrar denemek için listeyi yenileyin.'}
  }
 }finally{photoActive=false}
}
const visiblePhotos=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){visiblePhotos.unobserve(target);photoQueue.add(target)}
 loadVisible();
},{rootMargin:'80px'}):null;
function observePhotos(){
 visiblePhotos?.disconnect();photoQueue.clear();
 for(const el of all('[data-sa-thumb]'))if(visiblePhotos)visiblePhotos.observe(el);else photoQueue.add(el);
 if(!visiblePhotos)loadVisible();
}

const docGroups={orders:'Sipariş belgeleri',prices:'Fiyat ve teklif belgeleri',invoices:'Gelen faturalar'};
function fileOptions(category){
 if(category==='orders')return orders().map(o=>[o.id,o.number+' · '+o.vendor.name]);
 if(category==='prices')return list('study').map(r=>[r.id,r.title+' · '+date(r.date)]);
 if(category==='invoices')return directory().map(v=>[v.card.id,v.card.name]);
 return [];
}
function showFiles(category='orders',related=''){
 if(!Object.hasOwn(docGroups,category))return;
 if(modal.open&&dirty)throw Error('Belgeleri açmadan önce değişiklikleri kaydedin.');
 const picker=write()?'<label class="sa-upload">Dosya seçin<input name="attachment" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,.xls,.xlsx,.doc,.docx,.xml"><small>PDF, görsel, Excel, Word veya XML · En fazla 12 MB</small></label>':'';
 show('files','Satın Alma Belgeleri','<div class="sa-doc-form"><label>Belge türü<select name="category">'+
  Object.entries(docGroups).map(([k,v])=>opt(k,v,category)).join('')+'</select></label><label><span data-link-title></span><select name="related" required></select></label><div data-doc-firm style="grid-column:1/-1" hidden></div>'+picker+
  '</div><div data-doc-list></div>',write()?submit('Drive’a kaydet'):'');
 updateFiles(true,related);
}
function updateFiles(reset=false,selected=''){
 const f=$('form',modal),cat=f.elements.category.value,select=f.elements.related;
 if(reset){
  $('[data-link-title]',f).textContent=({orders:'Sipariş',prices:'Fiyat araştırması',invoices:'Firma'})[cat];
  select.innerHTML=opt('','Tümü')+fileOptions(cat).map(([k,v])=>opt(k,v,selected)).join('');
  if(f.elements.attachment)f.elements.attachment.value='';dirty=false;
 }
 const current=select.value;
 const section=$('[data-doc-firm]',f),study=cat==='prices'&&current?records.get(current):null;
 if(study?.kind==='study'&&!study.deletedAt){
  const vendors=study.offers.map(o=>o.vendor),previous=section.dataset.study===current?f.elements.firm?.value:'';
  const choice=section.dataset.study===current?previous:vendors.length===1?vendors[0].id:'';
  section.hidden=false;section.dataset.study=current;
  section.innerHTML='<label>Teklifi veren firma<select name="firm" required>'+opt('',write()?'Tüm firmalar · Yüklemek için firma seçin':'Tüm firmalar',choice)+
   vendors.map(v=>opt(v.id,v.name,choice)).join('')+'</select></label>';
 }else{section.hidden=true;section.replaceChildren();delete section.dataset.study}
 const firm=f.elements.firm?.value;
 const rows=list('attachment').filter(x=>x.category===cat&&(!current||current===x.related)&&(!firm||firm===x.firmaId));
 const caption=x=>{
  if(x.category!=='prices')return esc(x.label);
  const owner=x.comparison?'Teklif karşılaştırması':records.get(x.related)?.offers?.find(o=>o.vendor.id===x.firmaId)?.vendor.name;
  return esc(x.label)+(owner?hint(owner):'');
 };
 $('[data-doc-list]',f).innerHTML='<h3>'+esc(docGroups[cat])+' · '+rows.length+'</h3>'+
  (rows.length?table(['Tarih','Kayıt','Belge','İşlem'],rows.map(x=>'<tr><td>'+date(x.date)+'</td><td>'+caption(x)+'</td><td>'+esc(x.name)+'</td><td>'+btn('openAttachment','İndir',x.id)+'</td></tr>')):hint('Bu seçimde eklenmiş belge yok.'));
 if(write()&&cat!=='invoices'&&current){
  const caption=cat==='prices'?'Araştırmanın Excel kopyalarını Drive’a kaydet':'Excel kopyasını Drive’a kaydet';
  $('[data-doc-list]',f).insertAdjacentHTML('beforeend','<button type="button" data-act="copySheet" data-fd-output-own="true" data-id="'+esc(current)+'">'+caption+'</button>');
 }
 mobileLabels(f);
}
function attachmentTarget(category,related,request){
 if(category==='invoices'&&fileOptions(category).some(([key])=>key===related))return {firmaId:related};
 if(category==='orders'){
  const firmaId=orders().find(o=>o.id===related)?.vendor?.id;
  if(firmaId&&(!request.firmaId||request.firmaId===firmaId))return {firmaId};
 }
 if(category==='prices'){
  const study=records.get(related);
  if(study?.kind==='study'&&!study.deletedAt){
   if(request.comparison===true&&!request.firmaId&&study.offers.length>1)return {comparison:true};
   if(!request.comparison&&request.firmaId&&study.offers.some(o=>o.vendor.id===request.firmaId))return {firmaId:request.firmaId};
  }
 }
 throw Error('Belge için ilgili kaydı ve firmayı seçin.');
}
async function keepAttachment(category,related,label,file,request={}){
 check(true);
 const destination=attachmentTarget(category,related,request);
 const doc=await uploadFile(category,file,label,destination);
 check(true);
 const prev=list('attachment').find(x=>x.category===category&&x.related===related&&x.file.driveId===doc.driveId);
 if(prev)return prev;
 return save({id:id(),kind:'attachment',date:today(),name:cleanName(file.name),label,category,related,file:doc,...destination,...(request.revision?{revision:request.revision}:{})});
}
async function saveAttachment(f){
 const category=f.elements.category.value,related=f.elements.related.value,file=f.elements.attachment.files[0];
 const link=fileOptions(category).find(x=>x[0]===related);
 if(!link||!file)throw Error('Dosyayı ve bağlı olduğu kaydı seçin.');
 const state=editor;
 await keepAttachment(category,related,link[1],file,{firmaId:f.elements.firm?.value});
 if(editor!==state)return;
 dirty=false;f.elements.attachment.value='';updateFiles();
 message('Belge Drive’a kaydedildi ve doğrulandı.');
}
async function openAttachment(obj){
 if(obj?.kind!=='attachment'||!Object.hasOwn(docGroups,obj.category))throw Error('Belgeyi açmak için listeyi yenileyin.');
 const state=editor;
 message('Belge alınıyor…');
 const data=await readFileRef(obj.category,obj.file);
 if(editor===state){download(data,cleanName(obj.name));message()}
}

// Write a human-readable copy on save, independently of later export choices.
function archiveRows(category,r){
 const order=category==='orders',rows=[order?['Sipariş','Tarih','Firma','Ürün kodu','Ürün','Miktar','Birim','Net birim fiyat','Para birimi','Açıklama']:
  ['Araştırma','Tarih','Firma','Ürün kodu','Ürün','Talep miktarı','Talep birimi','Fiyat birimi','Net fiyat','Para birimi','Teklif koşulları']];
 if(order)for(const line of r.lines)rows.push([r.number,r.date,r.vendor.name,line.code,line.name,line.qty,line.unit,line.price,r.currency,r.note]);
 else for(const o of r.offers)r.lines.forEach((line,i)=>{
  if(o.prices[i]==null)return;
  const hist=historicalQty(line,o,i);
  rows.push([r.title,o.date||r.date,o.vendor.name,line.code,line.name,line.qty,line.unit,hist.basis||line.unit,o.prices[i],o.currency,o.terms]);
 });
 return rows;
}
// Keep cross-supplier data out of each individual supplier's folder.
function* archiveCopies(category,r){
 if(category==='orders'){
  yield {rows:archiveRows(category,r),firmaId:r.vendor.id};
  return;
 }
 const offers=r.offers.filter(o=>o.prices.some(p=>p!=null));
 for(const offer of offers)yield {rows:archiveRows(category,{...r,offers:[offer]}),firmaId:offer.vendor.id};
 if(offers.length>1)yield {rows:archiveRows(category,r),comparison:true};
}
async function archiveSaved(entries){
 for(const [category,r] of entries)for(const {rows,...destination} of archiveCopies(category,r)){
  if(rows.length===1)continue;
  const label=category==='orders'?r.number:r.title,revision=await fingerprint(new TextEncoder().encode(JSON.stringify(rows)));
  if(list('attachment').some(x=>x.category===category&&x.related===r.id&&x.revision===revision&&
    x.firmaId===destination.firmaId&&Boolean(x.comparison)===Boolean(destination.comparison)))continue;
  if(!window.XLSX?.utils)throw Error('Excel bileşeni yüklenemedi.');
  const lib=window.XLSX,book=lib.utils.book_new(),sheet=lib.utils.aoa_to_sheet(rows);
  sheet['!cols']=rows[0].map((col,i)=>({wch:Math.min(56,Math.max(...rows.map(row=>String(row[i]??'').length),12)+3)}));
  sheet['!autofilter']={ref:sheet['!ref']};
  const type=category==='orders'?'Sipariş':destination.comparison?'Teklif karşılaştırması':'Fiyat teklifi';
  lib.utils.book_append_sheet(book,sheet,type);
  const file=new File([lib.write(book,{bookType:'xlsx',type:'array',compression:true})],type+' '+r.date+'.xlsx',{type:mimeByExt.xlsx});
  await keepAttachment(category,r.id,label,file,{...destination,revision});
 }
}
async function archiveAfter(entries,success){
 message(success+' Drive kopyası hazırlanıyor…');
 try{await archiveSaved(entries);message(success)}
 catch(e){
  message(success+' Drive kopyası tamamlanamadı. Belgeler bölümünden yeniden deneyin. '+e.message,true);
 }
}

function thumbnail(p){
 const product=records.get(p.id);
 const image=p.photo||(p.photoKey&&product?.photoKey===p.photoKey?product.photo:'');
 const src=receipt(image)?imageCache.get(image.driveId):safePhoto(image);
 if(!src&&receipt(image))return '<span class="sa-photo sa-initial" data-sa-thumb="'+esc(p.id)+'" data-version="'+esc(p.photoKey)+'" title="Fotoğraf yükleniyor">'+esc(p.name.slice(0,1))+'</span>';
 if(!src&&p.photoKey)return `<span class="sa-photo sa-initial" title="Belgede kayıt tarihindeki görsel kullanılır">${esc(p.name.slice(0,1).toLocaleUpperCase('tr-TR'))}</span>`;
 return src?`<img class="sa-photo" loading="lazy" src="${src}" alt="${esc(p.name)}">`:`<span class="sa-photo sa-initial" aria-hidden="true">${esc(p.name.slice(0,1).toLocaleUpperCase('tr-TR'))}</span>`;
}
function productCell(p,link=false){
 return `<div class="sa-item">${thumbnail(p)}<div>${link?btn('history',p.name,p.id,'sa-link'):'<strong>'+esc(p.name)+'</strong>'}<small>${esc([p.code,p.brand,p.model].filter(Boolean).join(' · '))}</small></div></div>`;
}
function mobileLabels(target){
 for(const grid of all('.sa-scroll table',target)){
  const heads=Array.from(grid.tHead.rows[0].cells,h=>(h.querySelector('strong')||h).textContent);
  for(const row of grid.tBodies[0].rows){
   let column=0;
   for(const cell of row.cells){
    if(cell.colSpan===1)cell.dataset.label=heads[column];
    column+=cell.colSpan;
   }
  }
 }
}
function message(t='',error=false){
 const el=modal.open?$('[role=status]',modal):part('status');
 if(el){el.hidden=!t;el.textContent=t;el.className=error?'sa-alert':'sa-ok'}
}
function fail(err){if(valid())message(err.message||'İşlem tamamlanamadı.',true)}
// One company-scoped row per card, study or direct order. Study orders and their
// selected lines commit together, preventing a partial split between suppliers.
async function readRecords(onlyOrders=false){
 check();
 const result=new Map();
 for(let from=0;;from+=50){
  let q=supabaseClient.from('portal_records').select('legacy_id,data:data->record,updated_at').eq('company_id',company).eq('module',MOD);
  if(onlyOrders)q=q.in('data->record->>kind',['study','direct','invoiceMatch']);
  const {error,data}=await q.order('legacy_id').range(from,from+49);
  check();if(error||!Array.isArray(data))throw Error('Satın alma kayıtları alınamadı. Bağlantıyı kontrol edip yeniden deneyin.');
  for(const row of data){
   if(row.data?.id!==row.legacy_id||!row.updated_at)throw Error('Beklenmeyen kayıt biçimi. Listeyi yenileyin.');
   result.set(row.legacy_id,{...row.data,stamp:row.updated_at});
  }
  if(data.length<50)break;
 }
 return result;
}
async function reload(){
 if(loading||saving)return;
 loading=true;message('Kayıtlar yükleniyor…');draw();
 try{
  const next=await readRecords();if(tab==='vendor')await refreshFirms();check();records.clear();next.forEach((v,k)=>records.set(k,v));
  for(const k of selected)if(!records.has(k))selected.delete(k);
  loaded=true;message();return true;
 }catch(e){loaded=false;fail(e)}finally{loading=false;if(valid())draw()}
}
// Keep every original photo version referenced by past documents.
async function pictures(keys){
 const sets=new Map();check();
 for(let offset=0;offset<keys.length;offset+=15){
  const ids=keys.slice(offset,offset+15);
  const {data,error}=await supabaseClient.from('portal_records').select('legacy_id,images:data->images')
   .eq('company_id',company).eq('module',MOD).in('legacy_id',ids).range(0,ids.length-1);
  check();
  if(error||data?.length!==ids.length)throw Error('Ürün görselleri okunamadı. Yeniden deneyin.');
  for(const row of data)sets.set(row.legacy_id,row.images||{});
 }
 return sets;
}
async function save(obj,images){
 check(true);
 const {stamp,...data}=obj;data.saved=new Date().toISOString();
 data.rev=id();
 const body={record_year:data.date?Number(data.date.slice(0,4)):null,data:{record:data,...(images?{images}:{})}};
 const store=supabaseClient.from('portal_records');
 const request=stamp?store.update(body).eq('company_id',company).eq('module',MOD).eq('legacy_id',data.id).eq('updated_at',stamp).eq('data->record->>rev',obj.rev):
 store.insert({...body,company_id:company,module:MOD,legacy_id:data.id,employee_legacy_id:null});
 const result=await request.select('legacy_id,updated_at').maybeSingle();
 check(true);
 if(result.error)throw Error(result.error.code==='23505'?'Kayıt zaten var. Listeyi yenileyin.':'Kayıt doğrulanamadı. Yeniden denemeden önce listeyi kontrol edin.');
 if(!result.data?.updated_at||result.data.legacy_id!==data.id)throw Error('Kayıt değişmiş olabilir. Listeyi yenileyin ve son halini kontrol edin.');
 const row={...data,stamp:result.data.updated_at};records.set(row.id,row);return row;
}
const tabs={product:'Ürünler',study:'Fiyat Araştırmaları',order:'Siparişler',vendor:'Firmalar'};
const createLabels={product:'Yeni ürün',study:'Yeni araştırma',order:'Yeni sipariş',vendor:'Yeni firma'};
const statuses=['Sipariş verildi','Kısmen teslim','Teslim alındı','İptal edildi'];
// A single directory. Only an exact tax number in this company connects the two
// sources. Price-only entries can be quoted without writing a second vendor.
const taxKey=v=>/^\d{10,11}$/.test(String(v||'').trim())?String(v).trim():'';
const priceWrite=()=>priceAccess()&&anaMenuModulYazmaYetkisiVar('alisfiyat');
const firmConfig=()=>priceAccess()?(uygulamaAyarlari.edmAlisTakibi||{}):{};
function directory(){
 const cfg=firmConfig(),byKey=new Map(),rows=[];
 for(const v of list('vendor')){
  const k=taxKey(v.vkn),row={card:v,contact:v,firm:null};
  rows.push(row);
  if(k)byKey.set(k,byKey.has(k)?null:row);
 }
 for(const firm of cfg.suppliers||[]){
  const k=taxKey(firm.vkn);if(!k)continue;
  const row=byKey.get(k);
  if(row){row.firm=firm;continue}
  if(byKey.has(k))continue;
  const tracked={firm,card:{kind:'vendor',id:'edm-'+k,name:firm.name,vkn:k}};
  rows.push(tracked);byKey.set(k,tracked);
 }
 return rows.sort((a,b)=>a.card.name.localeCompare(b.card.name,'tr',{numeric:true}));
}
function sameFirm(a,b){
 if(!a||!b)return false;
 const k=taxKey(a.vkn),n=taxKey(b.vkn);
 return k&&n?k===n:!!a.id&&a.id===b.id;
}
function firmActivity(v){
 return {studies:list('study').filter(r=>r.offers.some(o=>sameFirm(v,o.vendor))),
  purchases:orders().filter(o=>sameFirm(v,o.vendor))};
}
function firmRows(){
 const cfg=firmConfig(),prices=priceAccess(),edit=!loading&&write(),report=priceWrite();
 const query=norm(search);
 const rows=directory().map(row=>{
  const {card:v,firm}=row,k=taxKey(v.vkn);
  const linked=firm?(cfg.rules||[]).filter(r=>r.vkn===k&&r.enabled):[];
  const send=firm&&(firm.whatsappReportEnabled??!!linked.length);
  const names=send?(cfg.recipients||[]).filter(r=>r.enabled&&linked.some(l=>l.recipientId===r.id)).map(r=>r.name):[];
  const tags=[firm?.enabled?'Takip açık':'Takip kapalı',...(send?['WhatsApp açık']:[])];
  if(filter&&!tags.includes(filter))return '';
  if(!norm([v.name,v.vkn,v.phone,v.person,v.email,v.address,firm?.name,...names].join(' ')).includes(query))return '';
  const {studies,purchases}=firmActivity(v);
  const label=price=>price?badge('Açık','good'):badge('Kapalı','off');
  const settings=prices?`<td>${label(firm?.enabled)}${firm?.motorinComparisonEnabled?'<small>Motorin</small>':''}</td>
   <td>${send?esc(names.join(', ')||'Aktif alıcı yok'):'—'}</td>`:'';
  const total=studies.length+purchases.length;
  return `<tr data-firm-row="${esc(v.id)}"><td>${btn('firmPast',v.name,v.id,'sa-link sa-firm-name')}
    <small>${esc(k||'Vergi no yok')}</small>${firm&&firm.name!==v.name?'<small>'+esc(firm.name)+'</small>':''}</td>
    <td>${esc(v.person||v.phone||v.email||'—')}<small>${esc(v.person?v.phone||v.email:v.phone?v.email:'')}</small></td>
    <td>${total?btn('firmPast',studies.length+' araştırma · '+purchases.length+' sipariş',v.id,'sa-link'):'—'}</td>
    ${settings}<td><div class="sa-actions">
    ${firm?btn('supplierHistory','Alış fiyatları',v.id):''}
    ${btn('firmCard',edit||report?'Düzenle':'Görüntüle',v.id)}
    ${edit?btn('firmBuy','Teklif / Sipariş',v.id,'sa-firm-buy'):''}</div></td></tr>`;
 }).filter(Boolean);
 part('bulk').textContent=rows.length+' firma';
 part('rows').innerHTML=rows.length?table(['Firma / Vergi no','İletişim','Satın alma',...(prices?['Fatura takibi','WhatsApp alıcıları']:[]),'İşlem'],rows):
 `<div class="sa-empty"><h3>${query||filter?'Sonuç bulunamadı':'Henüz firma yok'}</h3>${query||filter?btn('reset','Aramayı temizle'):hint('Teklif, sipariş ve fatura takibi için bir firma ekleyin.')}</div>`;
 mobileLabels(part('rows'));
}
function firmPast(v){
 const {studies,purchases}=firmActivity(v);
 const tabs=write()?btn('firmStudy','Fiyat araştır',v.id)+btn('firmOrder','Sipariş oluştur',v.id,'sa-primary'):'';
 const items=[
  ...studies.map(s=>({day:s.date,label:'Fiyat araştırması',title:s.title,action:btn('study','Teklifler',s.id)})),
  ...purchases.map(o=>({day:o.date,label:'Sipariş',title:o.number,extra:total(o.lines,o.currency),action:btn('order','Sipariş',o.id)}))
 ].sort((a,b)=>b.day.localeCompare(a.day));
 show('firmPast',v.name,`<div class="sa-actions">${tabs}${priceAccess()&&firmConfig().suppliers?.some(f=>f.vkn===v.vkn)?btn('supplierHistory','Alış fiyatları',v.id):''}</div>
  <h3>Satın alma geçmişi</h3>`+(items.length?table(['Tarih','İşlem','Belge','KDV hariç','Detay'],items.map(x=>`<tr><td>${date(x.day)}</td><td>${x.label}</td><td>${esc(x.title)}</td><td>${x.extra||'—'}</td><td>${x.action}</td></tr>`)):hint('Bu firmaya ait fiyat araştırması veya sipariş yok.')),'',v);
}
async function refreshFirms(){
 if(!priceAccess()||!SUPABASE_MODE)return;
 const {data,error}=await supabaseClient.from('companies').select('data').eq('id',company).maybeSingle();
 check();
 if(!priceAccess()||error||!data)throw Error('Firma ayarları alınamadı. Listeyi yeniden yükleyin.');
 uygulamaAyarlari.edmAlisTakibi=structuredClone(data.data?.uygulamaAyarlari?.edmAlisTakibi||{});
}
function cardHistory(v,firm){
 if(!v)return '';
 const {studies,purchases}=firmActivity(v);
 const last=purchases[0];
 return `<div class="sa-card-history"><h3>Satın alma geçmişi</h3>
  <p>${studies.length} araştırma · ${purchases.length} sipariş</p>
  ${last?'<small>Son sipariş · '+date(last.date)+' · '+esc(last.number)+' · '+total(last.lines,last.currency)+'</small>':''}
  <div class="sa-actions">${btn('firmPast',write()?'Geçmiş, teklif ve sipariş':'Geçmiş',v.id)}${firm?btn('supplierHistory','Alış fiyatları',v.id):''}</div></div>`;
}
function vendorCard(row){
 const firm=row?.firm,v=row?.card,contact=row?.contact;
 const prices=priceAccess(),contactEdit=write(),trackEdit=priceWrite(),newRow=!row;
 const editable=contactEdit||trackEdit;
 const r=contact||{kind:'vendor',id:id(),name:v?.name||'',vkn:v?.vkn||''};
 const info=`<div class="sa-grid">
 ${field('Firma adı *','name',r.name,'required')}${field('VKN veya TCKN','vkn',r.vkn,'inputmode="numeric" pattern="[0-9]{10,11}"'+(firm?' readonly':''))}
 ${contactEdit||contact?field('Yetkili','person',r.person)+field('Telefon','phone',r.phone,'type="tel"')+field('E-posta','email',r.email,'type="email"')+field('Adres','address',r.address):''}
 </div>`;
 const settings=prices?`<section class="sa-track"><h3>Fatura ve rapor ayarları</h3>
 ${firm&&firm.name!==v.name?hint('Faturadaki firma adı · '+firm.name):''}
 <div data-sa-preferences></div></section>`:'';
 show('vendor',newRow?'Yeni firma':'Firma kartı',`<div class="sa-vendor-card"><section><h3>Firma bilgileri</h3>${info}
 ${prices?hint(firm?'Fatura bağlantısı vergi numarasıyla korunur.':'Fatura takibi için VKN veya TCKN girin.'):''}${cardHistory(v,firm)}</section>${settings}</div>`,editable?submit('Kaydet'):'',r,prices);
 for(const el of all('.sa-grid input',modal))el.dataset.casePreserve='true';
 const current=editor;
 Object.assign(current,{firm,contact,newRow,originalName:r.name,originalKey:r.vkn,canContact:contactEdit,canTrack:trackEdit});
 if(!contactEdit&&!newRow)for(const el of all('.sa-grid input',modal))el.readOnly=true;
 if(!prices)return;
 const allowed=()=>editor===current&&modal.open&&priceAccess();
 const tracker=window.FDEdmTracker.create({
  current:allowed,canWrite:()=>allowed()&&trackEdit&&priceWrite(),
  assert(edit=false){if(!allowed()||edit&&(!trackEdit||!priceWrite()))throw Error('Fatura ayarları için yetkinizi kontrol edin.')}
 });
 current.preferences=tracker.mountFirm($('[data-sa-preferences]',modal),firm);
}
async function saveVendor(f){
 const state=editor,base=state.item,fields=['name','vkn','person','phone','email','address'];
 const next={...base,...Object.fromEntries(fields.map(k=>[k,val(f,k)]))};
 if(!next.name)throw Error('Firma adını girin.');
 if(state.firm&&next.vkn!==state.originalKey)throw Error('Takip edilen firmanın vergi numarası değiştirilemez.');
 const contactChanged=state.canContact&&(state.newRow||fields.some(k=>(base[k]??'')!==next[k]));
 if(contactChanged)check(true);
 if(!state.canContact&&!state.newRow&&(next.name!==base.name||next.vkn!==base.vkn))throw Error('Firma bilgilerini değiştirme yetkiniz yok.');
 if(state.preferences){
  if(!priceAccess()||state.canTrack!==priceWrite())throw Error('Yetkiler değişti. Firma kartını yeniden açın.');
  await refreshFirms();
 }
 if(next.vkn&&list('vendor').some(v=>v.id!==base.id&&taxKey(v.vkn)===next.vkn))throw Error('Bu vergi numarası başka bir firma kartında kayıtlı.');
 const match=!state.firm&&next.vkn&&firmConfig().suppliers?.find(v=>String(v.vkn)===next.vkn);
 if(match&&state.newRow){
  throw Error('Bu firma zaten listede. Yeni kart açmadan listedeki firmayı düzenleyin.');
 }
 const renamed=!!state.firm&&next.name!==state.originalName;
 const saveTracking=state.preferences?.prepare(next.vkn,renamed?next.name:state.firm?.name||next.name,renamed);
 if(match){
  if(saveTracking)throw Error('Önce vergi numarasını kaydedin. Ardından firmanın mevcut takip ayarlarını düzenleyebilirsiniz.');
  if(!confirm('Bu vergi numarası '+match.name+' adına kayıtlı. Mevcut fatura ayarları korunarak bu kartla bağlansın mı?'))return;
 }
 if(!state.canContact&&state.newRow&&!saveTracking)throw Error('Firma eklemek için fatura takibini açın.');
 if(contactChanged){
  state.item=await save(next);
  state.newRow=false;
  state.contactSaved=true;
 }
 if(saveTracking)try{await saveTracking()}catch(e){
  throw Error((state.contactSaved?'Firma bilgileri kaydedildi. ':'')+'Fatura ayarları doğrulanamadı. '+e.message);
 }
 close(true);tab='vendor';draw();message('Firma kartı kaydedildi.');
}

// Show recent supplier invoices in purchasing too, even when the user never opens the invoice list.
let invoiceRequest=0,invoiceTimer=0,invoiceLoadedAt=0;
async function checkIncoming(force=false){
 const panel=part('checks');if(!panel)return;
 if(!priceAccess()||!loaded||!SUPABASE_MODE){invoiceRequest++;panel.hidden=true;delete panel.dataset.snapshot;panel.replaceChildren();return}
 if(loading||document.hidden||!root.getClientRects().length||(!force&&Date.now()-invoiceLoadedAt<25000))return;
 const run=++invoiceRequest;
 const current=()=>run===invoiceRequest&&valid()&&priceAccess()&&panel.isConnected;
 const days=Math.min(365,Math.max(1,Number(uygulamaAyarlari.edmAlisTakibi?.lookbackDays)||30));
 try{
  const allOrders=orders().filter(o=>o.vendor&&o.status!=='İptal edildi');
  const firms=[...new Set(allOrders.map(o=>String(o.vendor.vkn||'').trim()).filter(x=>/^\d{10,11}$/.test(x)))];
  const links=indexReferences(records.values()),rows=[];
  const since=new Date(Date.now()-days*86400000).toISOString();
  const check=window.FDEdmTracker.orderCheck;
  for(let offset=0;offset<firms.length;offset+=50){
   for(let start=0;;start+=50){
    let query=supabaseClient.from('fd_edm_invoices')
      .select('uuid,number,invoice_date,supplier_vkn,received_at,supplier:metadata->>supplier,currency,lines:metadata->lines,type:metadata->>type,review:metadata->review')
      .eq('company_id',company).in('supplier_vkn',firms.slice(offset,offset+50)).gte('received_at',since)
      .order('received_at',{ascending:false}).order('uuid').range(start,start+49);
    if(typeof query.abortSignal==='function'&&typeof AbortSignal.timeout==='function')query=query.abortSignal(AbortSignal.timeout(15000));
    const {data,error}=await query;
    if(!current())return;
    if(error||!Array.isArray(data))throw Error('Okunamadı');
    for(const item of data){
     const invoice={...item,metadata:{supplier:item.supplier,currency:item.currency,lines:item.lines,type:item.type,review:item.review}};
     const result=check.evaluate(invoice,check.candidates(allOrders,invoice),links);
     if(result)rows.push({invoice,result});
    }
    if(data.length<50)break;
   }
  }
  if(!current())return;
  let summaries=null;
  try{summaries=await recentProgress(rows,allOrders,links,since,current)}catch{ /* Show price results even if history is unavailable. */ }
  if(!current())return;
  const fragment=document.createDocumentFragment(),seen=new Set();
  for(const {invoice,result:r} of rows.sort((a,b)=>b.invoice.received_at.localeCompare(a.invoice.received_at))){
   if(seen.has(invoice.uuid))continue;
   seen.add(invoice.uuid);
   const qty=summaries?amountNotices(r,summaries):['Önceki faturalar okunamadı. Miktarı sipariş detayında kontrol edin.'],priceAlert=r.higher||r.lower,warning=priceAlert||r.pending||qty.length;
   if(!warning&&tab!=='order')continue;
   const labels=[priceAlert?'Fiyat farkı':r.pending?'Kontrol gerekli':'Birim fiyatlar uygun',
    !summaries?'Miktar kontrol edilemedi':qty.length?'Miktar farkı':!r.pending?'Miktar uygun':''].filter(Boolean);
   const line=document.createElement('button');line.type='button';line.className='sa-invoice-check';
   line.dataset.state=warning?'warn':'ok';
   const heading=document.createElement('strong');heading.textContent=invoice.number+' · '+(invoice.metadata.supplier||invoice.supplier_vkn)+' · '+labels.join(' · ');
   line.append(heading);
   const details=qty;
   for(const x of r.lines){
    if(x.delta)details.push(x.name+' · Birim fiyat farkı '+(x.delta>0?'+':'')+num(x.delta,2)+' '+x.currency);
    else if(x.issue)details.push([x.name,x.issue].filter(Boolean).join(' · '));
   }
   for(const msg of details){const detail=document.createElement('span');detail.textContent=msg;line.append(detail)}
   const link=document.createElement('b');link.textContent='Karşılaştırmayı aç ›';line.append(link);
   line.onclick=()=>{if(line.isConnected&&!comparison.open&&valid()&&priceAccess())compareInvoice({invoice,current:()=>valid()&&priceAccess()})};
   fragment.append(line);
  }
  const hash=JSON.stringify([tab,days,fragment.textContent]);
  if(panel.dataset.snapshot!==hash){
   panel.dataset.snapshot=hash;panel.replaceChildren();panel.hidden=!fragment.childElementCount;
   if(!panel.hidden){
    const header=document.createElement('summary');header.textContent='Sipariş ve fatura kontrolü · '+fragment.childElementCount+' fatura · Son '+days+' gün';
    panel.open=true;panel.append(header,fragment);
   }
  }
  invoiceLoadedAt=Date.now();
 }catch{
  if(current()){panel.hidden=false;panel.open=true;delete panel.dataset.snapshot;panel.textContent='Sipariş ve fatura kontrolü tamamlanamadı. Yenile ile tekrar deneyin.'}
 }
}

function draw(){
 closeStudyMenu();
 const editable=loaded&&!loading&&write();
 part('actions').innerHTML=(loaded&&!loading?btn('files','Belgeler'):'')+btn('reload',loading?'Yükleniyor…':'Yenile')+(editable||tab==='vendor'&&loaded&&!loading&&priceWrite()?btn('new','+ '+createLabels[tab],tab,'sa-primary'):'');
 void checkIncoming(true);
 const data=tab==='order'?orders():tab==='vendor'?directory():list(tab);
 window.fdPurchaseNavigation(part('tabs'),tab,loaded?Object.fromEntries(Object.keys(tabs).map(k=>[k,k===tab?data.length:k==='order'?orders().length:k==='vendor'?directory().length:list(k).length])):{});
 if(!loaded||loading&&tab==='vendor'){part('body').innerHTML=loading?'':btn('reload','Tekrar dene');return}
 const filters=tab==='vendor'&&priceAccess()?['Takip açık','Takip kapalı','WhatsApp açık']:tab==='product'?[...new Set(data.map(p=>p.category).filter(Boolean))]:tab==='study'?['Fiyat bekleniyor','Birim bilgisi eksik','Fiyatlar tamam','Sipariş oluşturuldu',...(write()?['Silinenler']:[])]:tab==='order'?statuses:[];
 part('body').innerHTML=`<div class="sa-tools"><input type="search" name="search" value="${esc(search)}" placeholder="${({product:priceAccess()?'Ürün, fatura adı, kod veya firma ara':'Ürün, kod, marka veya ölçü ara',vendor:'Firma, vergi no, yetkili veya alıcı ara',study:'Araştırma, ürün veya firma ara',order:'Sipariş no, ürün veya firma ara'})[tab]}" aria-label="Listede ara">${filters.length?'<select name="filter" aria-label="Listeyi filtrele">'+opt('',tab==='product'?'Tüm kategoriler':'Tüm durumlar',filter)+filters.map(v=>opt(v,v,filter)).join('')+'</select>':''}<div class="sa-actions" data-sa="bulk"></div></div><section data-sa="rows"></section>`;
 drawRows();
}
// Keep the menu attached to its row so action IDs and keyboard order are preserved.
const studyIcons={
 study:'M3 6h18v12H3z M3 10h18 M8 10v8 M14 10v8 M3 14h18',
 requests:'M4 3h12l4 4v14H4z M15 3v5h5 M8 12h8 M8 16h6',
 editStudy:'M14 5l5 5 M4 20l1-5L17 3l4 4L9 19z',
 trashStudy:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7'
};
function studyActions(r,index,edit){
 const menuId='saStudyActions'+index;
 const item=(act,title)=>`<button type="button" role="menuitem" tabindex="-1" data-act="${act}" data-id="${esc(r.id)}">
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${studyIcons[act]}"/></svg>${title}</button>`;
 return `<button type="button" data-act="studyMenu" data-id="${esc(r.id)}" aria-haspopup="menu" aria-expanded="false" aria-controls="${menuId}" aria-label="İşlemler · ${esc(r.title)}">İşlemler</button>
 <div hidden popover="manual" role="menu" class="sa-study-menu" id="${menuId}" aria-label="${esc(r.title)}">
  ${item('study',edit?'Fiyat girişi':'Fiyatlar')}${item('requests','Teklif talebi')}
  ${edit?item('editStudy','Düzenle')+'<hr>'+item('trashStudy','Sil'):''}
 </div>`;
}
let openStudyMenu=null;
function closeStudyMenu(restoreFocus=false){
 if(!openStudyMenu)return;
 const {toggle,menu,listeners}=openStudyMenu;
 openStudyMenu=null;listeners.abort();
 if(menu.isConnected)menu.hidePopover?.();
 menu.hidden=true;toggle.setAttribute('aria-expanded','false');
 if(restoreFocus)toggle.focus({preventScroll:true});
}
function toggleStudyMenu(toggle,last=false){
 const same=openStudyMenu?.toggle===toggle;
 closeStudyMenu();
 if(same)return;
 const menu=toggle.nextElementSibling,listeners=new AbortController(),{signal}=listeners;
 openStudyMenu={toggle,menu,listeners};
 toggle.setAttribute('aria-expanded','true');
 menu.hidden=false;
 // The top layer avoids clipping inside short tables and mobile cards.
 menu.showPopover?.();
 function position(){
  const box=toggle.getBoundingClientRect(),gap=6,pad=10;
  const w=document.documentElement.clientWidth,h=window.innerHeight;
  if(!box.width||box.bottom<=0||box.top>=h)return closeStudyMenu();
  const above=box.top-gap-pad,below=h-box.bottom-gap-pad;
  menu.style.maxHeight=Math.max(60,above,below)+'px';
  const up=below<menu.offsetHeight&&above>below;
  menu.style.left=Math.max(pad,Math.min(box.right-menu.offsetWidth,w-menu.offsetWidth-pad))+'px';
  menu.style.top=Math.max(pad,up?box.top-gap-menu.offsetHeight:box.bottom+gap)+'px';
 }
 const outside=e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))closeStudyMenu()};
 document.addEventListener('pointerdown',outside,{signal,capture:true});
 document.addEventListener('focusin',outside,{signal});
 window.addEventListener('resize',position,{signal});
 window.addEventListener('scroll',position,{signal,capture:true,passive:true});
 position();
 const items=all('button',menu);
 items[last?items.length-1:0].focus({preventScroll:true});
}
function studyMenuKey(e){
 const toggle=e.target.closest('[data-act=studyMenu]');
 if(toggle&&['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();
  if(valid()&&!loading&&!saving)toggleStudyMenu(toggle,e.key==='ArrowUp');
  return;
 }
 if(!openStudyMenu?.menu.contains(e.target))return;
 if(e.key==='Tab'){closeStudyMenu(true);return}
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeStudyMenu(true);return}
 const items=all('button',openStudyMenu.menu),i=items.indexOf(e.target);
 const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1};
 if(Object.hasOwn(next,e.key)){e.preventDefault();items[next[e.key]].focus()}
}

function studyStatus(r){
 if(r.deletedAt)return 'Silinenler';
 if(r.orders?.some(o=>o.status!==statuses[3]))return 'Sipariş oluşturuldu';
 if(r.offers.some(o=>r.lines.some((l,i)=>isBox(l)&&o.prices[i]!=null&&!offerBasis(o,i))))return 'Birim bilgisi eksik';
 return r.offers.every(f=>f.prices.every(n=>n!=null))?'Fiyatlar tamam':'Fiyat bekleniyor';
}
function drawRows(){
 closeStudyMenu();
 if(tab==='vendor')return firmRows();
 const edit=write()&&!loading;
 const aliases=tab==='product'?productReferences():new Map();
 const trashed=tab==='study'&&filter==='Silinenler'&&write();
 const entries=(tab==='order'?orders():list(tab,trashed)).filter(r=>{
  const fields=[...(aliases.get(r.id)||[]).flatMap(m=>[m.supplier,m.vkn,m.name,m.code]),r.name,r.number,r.category,r.code,r.title,r.vkn,r.phone,r.person,r.email,specification(r),r.vendor?.name,...(r.lines||[]).flatMap(l=>[l.name,l.code]),...(r.offers||[]).map(f=>f.vendor.name)];
  return (!filter||filter===(tab==='product'?r.category:tab==='study'?studyStatus(r):r.status))&&norm(fields.join(' ')).includes(norm(search));
 });
 part('bulk').innerHTML=tab==='product'&&edit?`${selected.size?btn('clear',selected.size+' seçili ×','','sa-link'):''}${btn('new','Fiyat araştır','study')}${btn('new','Sipariş oluştur','order')}`:'';
 if(!entries.length){
  const empty={product:['İlk ürünü tanımlayın','Fotoğraf, ölçü ve teknik bilgileri bir kez girip tüm tekliflerde kullanın.'],study:['Henüz fiyat araştırması yok','Ürünleri ve teklif isteyeceğiniz firmaları seçin.'],order:['Henüz sipariş yok','Tekliflerden seçim yapın veya doğrudan sipariş oluşturun.'],vendor:['Tedarikçilerinizi ekleyin','Fatura eşleştirmesi için firmanın vergi numarasını da kaydedin.']}[tab];
  part('rows').innerHTML=`<div class="sa-empty"><h3>${trashed&&!search?'Silinmiş araştırma yok':search||filter?'Sonuç bulunamadı':empty[0]}</h3>${search||filter?btn('reset','Aramayı temizle'):hint(empty[1])+(edit?btn('new','+ '+createLabels[tab],tab,'sa-primary'):'')}</div>`;return;
 }
 if(tab==='product')part('rows').innerHTML=table([...(edit?['Seç']:[]),'Ürün / Kod','Kategori','Ölçü ve özellikler','Birim','İşlem'],entries.map(p=>`<tr>${edit?`<td><input type="checkbox" data-product="${esc(p.id)}" aria-label="${esc(p.name)} seç" ${selected.has(p.id)?'checked':''}></td>`:''}<td>${productCell(p,true)}</td><td>${esc(p.category||'—')}</td><td class="sa-spec">${esc([p.size,p.spec].filter(Boolean).join(' · ')||'—')}</td><td>${esc(p.unit)}</td><td><div class="sa-actions">${btn('history','Geçmiş',p.id)}${priceAccess()&&(edit||aliases.has(p.id))?btn('aliases','Fatura adları'+(aliases.has(p.id)?' · '+aliases.get(p.id).length:''),p.id):''}${edit?btn('edit','Düzenle',p.id):''}</div></td></tr>`));
 if(tab==='study')part('rows').innerHTML=table(['Tarih','Araştırma','Ürün','Girilen fiyat','Durum','İşlem'],entries.map((r,index)=>{
  const actions=trashed?btn('restoreStudy','Geri al',r.id):studyActions(r,index,edit);
  return `<tr><td>${date(r.date)}</td><td><strong>${esc(r.title)}</strong><small>${esc(r.offers.map(f=>f.vendor.name).join(' · '))}</small></td><td>${r.lines.length}</td><td>${r.offers.flatMap(f=>f.prices).filter(n=>n!=null).length} / ${r.lines.length*r.offers.length}</td><td>${badge(trashed?'Silindi':studyStatus(r),trashed?'bad':'')}</td><td>${actions}</td></tr>`;
 }),'sa-studies');
 if(tab==='order')part('rows').innerHTML=table(['Tarih','Sipariş no','Firma','Ürün','KDV hariç toplam','Durum','İşlem'],entries.map(o=>`<tr><td>${date(o.date)}</td><td>${esc(o.number)}</td><td>${esc(o.vendor.name)}</td><td>${esc(o.lines.map(l=>l.name).join(', '))}</td><td>${total(o.lines,o.currency)}</td><td>${badge(o.status,o.status===statuses[3]?'bad':'')}</td><td>${btn('order','Aç',o.id)}</td></tr>`));
 mobileLabels(part('rows'));observePhotos();
}

function show(type,title,content,buttons='',item=null,wide=false){
 editor?.disposeBills?.();editor?.preferences?.dispose();editor={type,item};dirty=false;
 modal.classList.toggle('sa-wide',wide);
 modal.classList.remove('sa-quote');
 modal.innerHTML=`<form autocomplete="off"><header><h2 id="saTitle">${esc(title)}</h2>${btn('close','×','','sa-x')}</header><div class="sa-inner">${content}</div><p hidden role="status"></p><footer>${closeBtn()}${buttons}</footer></form>`;
 mobileLabels(modal);
 if(!modal.open)modal.showModal();observePhotos();
 $('.sa-inner',modal).scrollTop=0;
}
const submit=t=>`<button type="submit" class="sa-primary">${esc(t)}</button>`;
function close(force=false){
 if(!force&&(saving||editor?.uploading||((dirty||editor?.pending?.size)&&!confirm('Kaydedilmeyen değişiklikler kapatılsın mı?'))))return;
 editor?.disposeBills?.();editor?.preferences?.dispose();modal.close();modal.replaceChildren();editor=null;dirty=false;
}

// One company-scoped row per confirmed invoice identity. The deterministic key
// prevents two sessions from creating competing links. Updates reuse save's CAS.
const {unit,reference,refKey,indexReferences,resolve,pairsPerBox}=window.FDEdmTracker.orderCheck;
const refUnit=m=>unit(m.unit)==='cift'?'Çift':m.unit;
// Offer this equivalence only during explicit matching. Never infer it from the product name.
function matchOption(p,m){
 if(!p?.id)return null;
 const {pairAsPiece,productId,...base}=m;
 if(invoiceFactor(p,m.unit))return base;
 if(unit(m.unit)==='cift'&&pairsPerBox(p))return {...base,pairAsPiece:true};
 return null;
}
function pairLabel(p,m){
 if(!m?.pairAsPiece)return '';
 const size=pairsPerBox(p);
 return size?'1 Koli = '+num(size)+' Çift · 1 Adet = 1 Çift':'Koli içi adet eksik';
}
const validLink=(p,m)=>invoiceFactor(p,m.unit,{...m,productId:p.id});
const canLink=()=>write()&&anaMenuModulErisimiVar('alisfiyat');
async function remember(ref,productId,prior,active){
 check(true);
 const key=refKey(ref.vkn,ref);
 if(!key||!canLink())throw Error('Firma ve ürün bilgilerini kontrol edin.');
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
 const linkId='invoice-match-'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 if(prior&&(prior.kind!=='invoiceMatch'||prior.id!==linkId||!prior.stamp||!prior.rev||
    refKey(prior.mapping.vkn,prior.mapping)!==key))throw Error('Eşleştirme değişti. Listeyi yenileyin.');
 if(!canLink()||!active())throw Error('Ekranı yeniden açıp yetkinizi kontrol edin.');
 const row=await save({...(prior||{}),id:linkId,kind:'invoiceMatch',mapping:{...ref,productId}});
 window.dispatchEvent(new CustomEvent('fd:purchase-reference',{detail:company}));
 return row;
}
const description=p=>[p.code,p.name,p.size,p.unit].filter(Boolean).join(' · ');
const priceAccess=()=>valid()&&anaMenuModulErisimiVar('alisfiyat');
function productReferences(){
 const byProduct=new Map();
 if(priceAccess())for(const row of records.values()){
  const key=row.kind==='invoiceMatch'&&row.mapping?.productId;
  if(!key)continue;
  if(!byProduct.has(key))byProduct.set(key,[]);
  byProduct.get(key).push(row.mapping);
 }
 return byProduct;
}
function invoiceSuppliers(){
 const names=new Map();
 const add=(vkn,name)=>{
  const key=String(vkn||'').trim();
  if(/^\d{10,11}$/.test(key)&&name)names.set(key,String(name));
 };
 for(const row of records.values())if(row.kind==='invoiceMatch')add(row.mapping?.vkn,row.mapping?.supplier);
 for(const v of list('vendor'))add(v.vkn,v.name);
 for(const v of uygulamaAyarlari?.edmAlisTakibi?.suppliers||[])add(v.vkn,v.name);
 return [...names].sort((a,b)=>a[1].localeCompare(b[1],'tr'));
}
// The picker and product timeline both use original lines, never grouped averages.
// Read only the requested firms, one page at a time, for the current company.
async function invoiceLines(vkn,current,visit){
 if(!/^\d{10,11}$/.test(vkn))throw Error('Firma vergi numarasını kontrol edin.');
 const seen=new Set();
 for(let start=0;current();start+=50){
  const query=supabaseClient.from('fd_edm_invoices')
   .select('uuid,number,invoice_date,supplier_vkn,currency,supplier:metadata->>supplier,lines:metadata->lines,review:metadata->review,type:metadata->>type')
   .eq('company_id',company).eq('supplier_vkn',vkn)
   .order('invoice_date',{ascending:false}).order('uuid',{ascending:false}).range(start,start+49);
  const {data,error}=await (typeof query.abortSignal==='function'&&typeof AbortSignal.timeout==='function'?query.abortSignal(AbortSignal.timeout(20000)):query);
  if(!current())return;
  if(error||!Array.isArray(data))throw Error('Fatura satırları alınamadı.');
  for(const inv of data){
   if(String(inv.supplier_vkn)!==vkn||!inv.uuid||seen.has(inv.uuid))throw Error('Fatura listesi değişti. Yeniden deneyin.');
   seen.add(inv.uuid);
   if(!Array.isArray(inv.lines))continue;
   for(const line of inv.lines){
    const ref=reference(vkn,line);
    if(ref)visit(ref,inv,line);
   }
  }
  if(data.length<50)return;
 }
}
const refTitle=m=>[m.name,m.code,refUnit(m)].filter(Boolean).join(' · ');
function refPanel(state){
 const firms=invoiceSuppliers();
 return `<details data-sa-picker ${state.pickerOpen?'open':''}>
  <summary>+ Faturadan ürün adı seç</summary>
  <p class="sa-hint">Firma seçip faturadaki adı işaretleyin. Birden çok firmadan seçim yapabilirsiniz.</p>
  <div class="sa-grid">
   <label>Fatura firması<select data-ref-firm>${opt('','Firma seçin')}${firms.map(([id,name])=>opt(id,name+' · '+id,state.vkn)).join('')}</select></label>
   <label>Faturadaki ürün adı veya kodu<input data-ref-search type="search" data-case-preserve="true" placeholder="Ad veya kod ara" value="${esc(state.query)}"></label>
  </div>
  ${firms.length?'':hint('Önce Tedarikçiler bölümünde vergi numaralı bir firma tanımlayın.')}
  <div data-ref-options aria-live="polite"></div>
 </details><div data-ref-pending></div>`;
}
function cardUnit(){
 if(editor.aliasOnly)return editor.item;
 const form=$('form',modal),name=val(form,'unit');
 return {id:editor.item.id,unit:name,packSize:unit(name)==='koli'?positiveCount(val(form,'packSize')):null};
}
function drawPicker(state){
 const host=$('[data-ref-options]',modal);
 if(!host||editor!==state||!canLink())return;
 const product=cardUnit();
 if(state.aliasOnly)$('button[type=submit]',modal).disabled=!state.pending.size;
 $('[data-ref-pending]',modal).innerHTML=state.pending.size?
  '<p class="sa-hint">Kaydet ile eklenecek fatura adları</p>'+[...state.pending].map(([key,m])=>
   `<div class="sa-ref-choice sa-picked"><div><strong>${esc(m.supplier)}</strong><small>${esc(refTitle(m))}</small>${m.pairAsPiece?'<small><strong>'+esc(pairLabel(product,m))+'</strong></small>':''}</div>${btn('unpickRef','Vazgeç',key)}</div>`).join(''):'';
 if(!state.vkn){host.replaceChildren();return}
 if(state.waiting){host.innerHTML=hint('Fatura adları yükleniyor…');return}
 if(state.failed){host.innerHTML=hint('Faturalar alınamadı. Seçimleriniz korunuyor.')+btn('retryRef','Tekrar dene');return}
 const links=indexReferences(records.values());
 const choices=[...state.choices].filter(([,m])=>norm(m.name+' '+m.code).includes(norm(state.query)));
 if(!choices.length){host.innerHTML=hint(state.query?'Bu aramada sonuç yok.':'Bu firmada adı ve birimi olan fatura satırı bulunamadı.');return}
 host.innerHTML=`<p class="sa-hint">${choices.length} fatura adı</p><div class="sa-ref-list">`+
  choices.slice(0,state.limit).map(([key,m])=>{
   const linked=links.get(key)?.mapping.productId,option=matchOption(product,m);
   const action=linked?(linked===state.item.id?badge('Eşleşti'):badge('Bağlı · '+(records.get(linked)?.name||'Başka ürün'),'warn')):
    state.pending.has(key)?badge('Seçildi'):option?btn('pickRef','Seç',key):
    badge(isBox(product)&&['adet','cift'].includes(m.unit)?'Koli içi adet girin':'Birim farklı','warn');
   return `<div class="sa-ref-choice"><div><strong>${esc(m.name)}</strong><small>${esc([m.code,refUnit(m)].filter(Boolean).join(' · '))}</small>${!linked&&option?.pairAsPiece?'<small><strong>'+esc(pairLabel(product,option))+'</strong></small>':''}</div>${action}</div>`;
  }).join('')+(choices.length>state.limit?btn('moreRef','Daha fazla göster'):'')+'</div>';
}
async function loadChoices(state,vkn,query=''){
 const stamp=++state.request;
 const current=()=>editor===state&&state.request===stamp&&modal.open&&canLink();
 state.vkn=vkn;state.query=query;state.limit=40;state.choices=new Map();state.failed=false;state.waiting=!!vkn;
 $('[data-ref-search]',modal).value=query;drawPicker(state);
 if(!vkn)return;
 const firm=invoiceSuppliers().find(([id])=>id===vkn);
 try{
  if(!firm)throw Error('Firma bulunamadı.');
  await invoiceLines(vkn,current,ref=>{
   const key=refKey(vkn,ref);
   if(!state.choices.has(key))state.choices.set(key,{...ref,supplier:firm[1]});
  });
 }catch{if(current())state.failed=true}
 finally{if(current()){state.waiting=false;drawPicker(state)}}
}
function changePick(act,key){
 const state=editor;
 if(!canLink()||state?.type!=='product')return;
 if(act==='retryRef')return loadChoices(state,state.vkn);
 if(act==='moreRef')state.limit+=40;
 if(act==='unpickRef')state.pending.delete(key);
 if(act==='pickRef'){
  const m=state.choices.get(key);
  const option=m&&matchOption(cardUnit(),m);
  if(!option||resolve(m,m.vkn,indexReferences(records.values())))return;
  state.pending.set(key,option);
 }
 drawPicker(state);
}
// The price history can aggregate names. It supplies a search hint only.
// A user always chooses the exact supplier line before saving a link.
function fromHistory(source){
 const firm=invoiceSuppliers().find(([vkn])=>vkn===source.vkn);
 if(!firm||!canLink())return;
 const products=list('product');
 const rows=products.map(p=>`<div class="sa-ref-choice" data-pick="${esc(norm(description(p)))}">
   <div><strong>${esc(p.name)}</strong><small>${esc([p.code,p.size,p.unit].filter(Boolean).join(' · '))}</small></div>
   ${btn('chooseCard','Kartı aç',p.id)}
  </div>`).join('');
 show('chooseCard','Ürün kartı seç',`<div class="sa-picked sa-ref-choice"><div><strong>${esc(source.name)}</strong><small>${esc(firm[1])} · ${esc(firm[0])}</small></div></div>
 ${hint('Kartı açın ve firmaya ait fatura adını seçip kaydedin.')}
 ${rows?'<label>Ürünlerde ara<input type="search" data-case-preserve="true" name="picker" placeholder="Ürün, kod veya ölçü"></label><div class="sa-ref-list">'+rows+'</div>':hint('Henüz ürün yok. Fatura adından yeni bir kart oluşturabilirsiniz.')}`,btn('chooseCard','+ Yeni ürün','','sa-primary'),source);
}
async function chooseCard(p){
 if(editor?.type!=='chooseCard'||!canLink()||p&&p.kind!=='product')return;
 const {vkn,name}=editor.item;
 card('product',p,true);
 const state=editor;
 if(!p)$('[name=name]',modal).value=name.slice(0,160);
 const firm=$('[data-ref-firm]',modal);
 firm.value=vkn;
 await loadChoices(state,vkn,name);
}
function cardReferences(product){
 const host=$('[data-sa-links]',modal);
 if(!host||!anaMenuModulErisimiVar('alisfiyat'))return;
 const linked=[...records.values()].filter(r=>r.kind==='invoiceMatch'&&r.mapping?.productId===product.id);
 const state=editor;
 state.pickerOpen=$('details[data-sa-picker]',host)?.open??state.pickerOpen;
 host.innerHTML='<h3>Kayıtlı eşleştirmeler · '+linked.length+'</h3>'+(canLink()?refPanel(state):'');
 if(canLink())drawPicker(state);
 if(!linked.length)return;
 const products=list('product').filter(p=>p.id!==product.id);
 for(const row of linked){
  const m=row.mapping;
  const choices=products.filter(p=>matchOption(p,m));
  host.insertAdjacentHTML('beforeend',`<div class="sa-reference">
   <strong>${esc(m.supplier||'Tedarikçi')} · ${esc(m.vkn)}</strong>
   <span>${esc(refTitle(m))}</span>${m.pairAsPiece?badge(pairLabel(product,m),'good'):''}
   ${canLink()?`<div class="sa-actions">${choices.length?`<select data-transfer aria-label="Yeni ürün">${opt('','Başka ürüne taşı…')}${choices.map(p=>opt(p.id,description(p))).join('')}</select>${btn('moveRef','Taşı',row.id)}`:''}
    ${btn('clearRef','Eşleştirmeyi kaldır',row.id)}</div>`:''}
  </div>`);
 }
}
async function editReference(button,row){
 check(true);
 const state=editor,product=state?.item;
 if(!canLink()||state?.type!=='product'||!row?.mapping||row.mapping.productId!==product.id)return;
 const move=button.dataset.act==='moveRef',m=row.mapping;
 const next=move?records.get($('[data-transfer]',button.parentElement).value):null;
 const option=move?matchOption(next,m):reference(m.vkn,m);
 if(move&&(!option||next.kind!=='product'))throw Error('Taşımak için uygun bir ürün seçin.');
 const question=move?`“${description(next)}” ürününe taşınsın mı? ${pairLabel(next,option)}`:'eşleştirmesi kaldırılsın mı?';
 if(!confirm(`${m.supplier||m.vkn} · ${m.name} ${question}`))return;
 saving=true;
 const form=$('form',modal);
 form.inert=true;
 try{
  await remember({...option,supplier:m.supplier},next?.id||'',row,()=>editor===state&&modal.open);
  if(editor===state){
   cardReferences(product);drawRows();
   message(next?'Eşleştirme taşındı.':'Eşleştirme kaldırıldı.');
  }
 }finally{saving=false;form.inert=false}
}
function card(kind,obj,pick=false){
 if(kind==='vendor')return vendorCard(obj?directory().find(row=>row.card.id===obj.id):null);
 const r=obj||{kind,id:id()};
 if(pick&&obj&&priceAccess()){
  show('product','Fatura adları',productCell(obj)+hint([obj.size,obj.unit,obj.packSize?obj.packSize+' Adet / Koli':''].filter(Boolean).join(' · '))+'<section data-sa-links></section>',
   canLink()?submit('Eşleştirmeleri kaydet'):'',obj);
  Object.assign(editor,{aliasOnly:true,request:0,pickerOpen:true,pending:new Map(),query:'',vkn:''});
  cardReferences(r);
  return;
 }
 let html='<div class="sa-grid">'+field('Ürün adı *','name',r.name,'required');
  const categories=[...new Set(list('product').map(p=>p.category).filter(Boolean))];
  html+=field('Ürün kodu','code',r.code)+field('Birim *','unit',r.unit||'Adet','required list="saUnits"')+field('Kategori','category',r.category,'list="saCategories"')+
    field('Marka','brand',r.brand)+field('Model','model',r.model)+field('Ölçüler ve birimi','size',r.size,'placeholder="Örn. 50 × 30 × 2 mm"')+
    `<datalist id="saUnits">${['Adet','Kg','Ton','Litre','Metre','m²','m³','Takım','Koli','Paket','Kutu','Çift'].map(x=>opt(x,x)).join('')}</datalist>
     <label data-pack-size ${isBox(r)?'':'hidden'}>Koli içi adet<input name="packSize" inputmode="numeric" maxlength="9" placeholder="İsteğe bağlı" value="${esc(r.packSize||'')}"></label>
     <datalist id="saCategories">${categories.map(x=>opt(x,x)).join('')}</datalist>
     <label class="sa-full">Teknik özellikler<textarea name="spec" maxlength="1500" rows="3" placeholder="Malzeme, standart, bağlantı tipi…">${esc(r.spec)}</textarea></label>
     <div class="sa-full sa-item"><div data-photo>${r.photo?thumbnail(r):''}</div><label>Ürün fotoğrafı<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG veya WebP · En fazla 12 MB</small></label>${btn('removePhoto','Kaldır')}</div>`;
 show(kind,obj?'Ürün kartı':createLabels[kind],html+'</div>'+(priceAccess()?'<section data-sa-links></section>':''),write()?submit('Kaydet'):'',r);
 editor.photo=r.photo||'';
 if(priceAccess()){
  Object.assign(editor,{request:0,pickerOpen:pick,pending:new Map(),query:'',vkn:''});
  cardReferences(r);
  if(pick&&!obj)$('[name=name]',modal).focus();
 }
 if(!write())all('input,textarea,select,[data-act="removePhoto"]',modal).forEach(el=>el.disabled=true);
}
async function jpegPreview(file){
 const bitmap=await createImageBitmap(file);
 try{
  const canvas=document.createElement('canvas');
  for(const max of [960,760,540,360]){
   const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const data=canvas.toDataURL('image/jpeg',0.84);
   if(safePhoto(data)&&data.length<=255000)return data;
  }
  throw Error('Fotoğraf küçültülemedi.');
 }finally{bitmap.close()}
}
async function photo(input){
 const file=input.files[0],state=editor;
 if(!file)return;
 check(true);state.uploading=true;
 try{
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024**2)throw Error('12 MB altında JPG, PNG veya WebP seçin.');
  const data=await jpegPreview(file);
  check(true);if(state!==editor)return;
  state.upload=file;state.localPreview=data;
  $('[data-photo]',modal).innerHTML=thumbnail({photo:data,name:'Önizleme'});message();
 }catch(e){input.value='';state.upload=null;$('[data-photo]',modal).innerHTML=state.photo?thumbnail(state.item):'';throw Error(e.name==='InvalidStateError'?'Görsel okunamadı. Farklı bir fotoğraf seçin.':e.message)}
 finally{state.uploading=false}
}
async function saveCard(f){
 const {item,type}=editor;
 const fields=['name','code','unit','category','brand','model','size','spec'];
 const linkOnly=editor.aliasOnly||(!dirty&&item.stamp&&editor.pending?.size);
 const r=linkOnly?item:{...item,...Object.fromEntries(fields.map(k=>[k,val(f,k)]))};
 if(editor.aliasOnly&&!editor.pending.size)return close(true);
 if(!r.name||type==='product'&&!r.unit)throw Error('Zorunlu alanları doldurun.');
 if(type==='product'&&!linkOnly){
  r.photo=editor.photo;
  if(isBox(r)&&val(f,'packSize')){
   r.packSize=positiveCount(val(f,'packSize'));
   if(!r.packSize)throw Error('Koli içi adet pozitif bir tam sayı olmalı.');
  }else delete r.packSize;
 }
 const key=type==='product'?'code':'vkn';
 if(r[key]&&list(type).some(a=>a.id!==r.id&&norm(a[key])===norm(r[key])))throw Error('Bu '+(key==='code'?'ürün kodu':'vergi numarası')+' zaten kayıtlı.');
 const state=editor,pending=state.pending;
 if(pending?.size){
  if(!canLink())throw Error('Eşleştirme yetkinizi kontrol edin.');
  for(const m of pending.values())if(!validLink(r,m))throw Error('Seçilen fatura birimini ve koli içi adedi kontrol edin.');
 }
 if(type==='product'&&item.stamp&&(unit(item.unit)!==unit(r.unit)||item.packSize!==r.packSize)){
  const linked=productReferences().get(item.id)||[];
  if(linked.some(m=>validLink(item,m)&&!validLink(r,m)))throw Error('Bu değişiklik mevcut bir fatura eşleştirmesini geçersiz kılıyor. Önce bağlantıyı kontrol edin.');
 }
 // An alias-only change does not rewrite the card, photo or any invoice.
 const cardChanged=!item.stamp||fields.some(k=>(item[k]??'')!==r[k])||
  (type==='product'&&(item.packSize!==r.packSize||(item.photo||'')!==r.photo||state.upload));
 if(!linkOnly&&(cardChanged||!pending?.size)){
  let images;
  if(type==='product'){
   images=item.stamp?(await pictures([item.id])).get(item.id):{};
   if(state.upload){
    message('Ürün fotoğrafı Drive’a kaydediliyor…');
    const ref=await uploadFile('photos',state.upload,[r.code,r.name].filter(Boolean).join(' - '));
    r.photoKey=id();images[r.photoKey]=r.photo=ref;cacheImage(ref,state.localPreview);
   }else if(!r.photo)r.photoKey=null;
  }
  state.item=await save(r,images);state.upload=null;state.photo=r.photo;dirty=false;
 }
 const count=pending?.size||0;
 if(count){
  // Each successful CAS removes only its own selection. Keep failures editable.
  const active=()=>editor===state&&modal.open&&canLink();
  try{
   const links=indexReferences(records.values());
   for(const [k,m] of pending){
    const prior=links.get(k);
    if(prior?.mapping.productId)throw Error('Bu ad zaten başka bir karta bağlı. Listeyi yenileyin.');
    await remember(m,r.id,prior,active);
    pending.delete(k);
   }
  }catch(error){
   if(active()){
    cardReferences(state.item);drawRows();
    throw Error('Ürün kayıtlı. '+pending.size+' eşleştirme doğrulanamadı. '+error.message);
   }
   throw error;
  }
 }
 close(true);tab=type;filter=search='';draw();
 message(count?count+' fatura adı ürünle eşleştirildi.':'Kart kaydedildi.');
}
// Keep the product and supplier snapshots used when the study was created.
// Active orders keep their quantities and suppliers even if the cards change.
function activeOrders(r){
 return (r?.orders||[]).filter(o=>o.status!==statuses[3]);
}
function studyLocks(r){
 const active=activeOrders(r);
 return {products:new Set(active.flatMap(o=>o.lines.map(p=>p.id))),vendors:new Set(active.map(o=>o.vendor.id))};
}
async function trashStudy(r,restore){
 check(true);
 if(r?.kind!=='study'||Boolean(r.deletedAt)!==restore)return;
 const text=restore?'“'+r.title+'” geri alınsın mı?':
  '“'+r.title+'” Silinenler’e taşınsın mı? '+(r.orders.length?'Bağlı siparişler korunacak. ':'')+'Araştırmayı geri alabilirsiniz.';
 if(!confirm(text))return;
 saving=true;
 try{
  const next={...r};
  if(restore)delete next.deletedAt;else next.deletedAt=new Date().toISOString();
  await save(next);
  filter=search='';draw();
  message(restore?'Araştırma geri alındı.':'Araştırma Silinenler’e taşındı. Geri almak için durum filtresinden Silinenler’i seçin.');
 }finally{saving=false}
}
function setup(kind,existing=null,preset=null){
 const direct=kind==='order',locked=studyLocks(existing);
 if(existing&&(existing.kind!=='study'||existing.deletedAt))throw Error('Önce araştırmayı geri alın.');
 const current=new Map((existing?.lines||[]).map(l=>[l.id,l]));
 const firms=new Map((existing?.offers||[]).map(o=>[o.vendor.id,o.vendor]));
 const products=[...current.values(),...list('product').filter(p=>!current.has(p.id))];
 const vendors=[...firms.values(),...directory().map(x=>x.card).filter(v=>!firms.has(v.id)&&![...firms.values()].some(f=>sameFirm(f,v)))];
 if(!products.length||!vendors.length){
  show('missing',createLabels[kind],hint('Önce en az bir ürün ve firma ekleyin.'),(!products.length?btn('new','Ürün ekle','product','sa-primary'):'')+(!vendors.length?btn('new','Firma ekle','vendor','sa-primary'):''));return;
 }
 const chosen=existing?products:products.slice().sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id)));
 show('setup',existing?'Araştırmayı düzenle':createLabels[kind],`<div class="sa-grid">
  ${field(direct?'Sipariş tarihi':'Araştırma tarihi','date',existing?.date||today(),'type="date" required')}
  ${direct?'<label>Para birimi'+currency('currency')+'</label>':field('Araştırma adı *','title',existing?.title,'required placeholder="Örn. Atölye sarf malzemeleri"')}
  ${field('Belgede görünecek not','note',existing?.note,'placeholder="Teslim yeri, vade veya teklif süresi"')}
  ${locked.products.size?'<p class="sa-hint sa-full">Sipariş verilmiş ürünlerin miktarı ve bağlı firmalar korunur. Mevcut siparişler değişmez.</p>':''}
  <label class="sa-full">${direct?'Tedarikçi':'Teklif istenecek firmalar'}</label></div>
  <div class="sa-vendors">${vendors.map(v=>`<label class="sa-choice"><input type="${direct?'radio':'checkbox'}" name="vendors" value="${esc(v.id)}" ${firms.has(v.id)||preset===v.id?'checked':''} ${locked.vendors.has(v.id)?'disabled':''}>${esc(v.name)} <small>${esc(v.vkn)}</small></label>`).join('')}</div>
  <div class="sa-tools"><input type="search" name="picker" placeholder="Ürün adı, kod veya markayla ara" aria-label="Ürün bul"></div>
  ${table(['Ürün','Miktar','Birim',...(direct?['Net birim fiyat']:[])],chosen.map(p=>{
   const fixed=locked.products.has(p.id);
   return `<tr data-pick="${esc(norm([p.code,p.name,p.brand,p.model].join(' ')))}"><td><label class="sa-choice"><input type="checkbox" name="items" value="${esc(p.id)}" ${(existing?current:selected).has(p.id)?'checked':''} ${fixed?'disabled':''}>${esc(p.name)} <small>${esc(p.code)}</small></label></td>
   <td><input class="sa-value" name="qty-${esc(p.id)}" value="${asInput(current.get(p.id)?.qty??1)}" inputmode="decimal" aria-label="${esc(p.name)} miktarı" ${fixed?'readonly':''}></td><td>${esc(p.unit)}</td>${direct?`<td><input class="sa-value" name="price-${esc(p.id)}" inputmode="decimal" aria-label="${esc(p.name)} net fiyatı"></td>`:''}</tr>`;
  }))}
  ${hint(direct?'Fiyatları indirim sonrası, KDV hariç girin. Sipariş kaydedilir, firmaya otomatik gönderilmez.':existing?'Kalan ürün ve firmaların fiyatları korunur. Çıkardığınız teklifleri ürün geçmişinden görebilirsiniz.':'Kaydettikten sonra her firma için ayrı bir teklif talebi hazırlayabilirsiniz.')}`,
  submit(direct?'Siparişi kaydet':existing?'Değişiklikleri kaydet':'Teklif tablosunu oluştur'),existing||{kind:direct?'direct':'study',id:id()},true);
 editor.options=new Map(vendors.map(v=>[v.id,v]));
}
function orderRecord(vendor,lines,day,curr,note){
 const key=id();return {id:key,number:'SA-'+day.replaceAll('-','')+'-'+key.slice(0,8).toUpperCase(),date:day,status:statuses[0],vendor:vendorCopy(vendor),lines,currency:curr,note};
}
function pastOffer(o,l,price,i){
 return {date:o.date,product:l.id,vendor:o.vendor.name,price,currency:o.currency,...historicalQty(l,o,i)};
}
function revisedStudy(r,lines,vendors,day,title,note){
 const at=new Map((r.lines||[]).map((l,i)=>[l.id,i]));
 const old=new Map((r.offers||[]).map(o=>[o.vendor.id,o]));
 const keep=new Map(lines.map(l=>[l.id,l])),firms=new Set(vendors.map(v=>v.id)),locked=studyLocks(r);
 for(const k of locked.products)if(keep.get(k)?.qty!==r.lines[at.get(k)].qty)throw Error('Siparişe bağlı ürün ve miktarı korunmalı.');
 for(const k of locked.vendors)if(!firms.has(k))throw Error('Siparişe bağlı firma kaldırılamaz.');
 const prior=[...(r.prior||[])];
 let removed=0;
 for(const [id,o] of old)o.prices.forEach((v,i)=>{
  if(v==null)return;
  const l=r.lines[i],next=keep.get(l.id);
  if(!next||!firms.has(id))removed++;
  else if(next.qty===l.qty)return;
  prior.push(pastOffer(o,l,v,i));
 });
 const offers=vendors.map(v=>{
  const o=old.get(v.id);
  if(!o)return {vendor:vendorCopy(v),date:day,currency:'TRY',prices:lines.map(()=>null),terms:''};
  return {...o,prices:lines.map(l=>o.prices[at.get(l.id)]??null),...(o.priceUnits?{priceUnits:lines.map(l=>offerBasis(o,at.get(l.id)))}:{})};
 });
 if(removed&&!confirm(removed+' fiyat araştırmadan çıkarılıp ürün geçmişine alınacak. Devam edilsin mi?'))return null;
 return {...r,date:day,lines,title,note,offers,orders:r.orders||[],prior};
}
async function create(f){
 const r=editor.item,direct=r.kind==='direct',editing=!!r.stamp;
 const existing=new Map((r.lines||[]).map(l=>[l.id,l]));
 const previous=new Map((r.offers||[]).map(o=>[o.vendor.id,o.vendor]));
 const vendors=all('[name=vendors]:checked',f).map(el=>previous.get(el.value)||editor.options.get(el.value));
 const items=all('[name=items]:checked',f).map(el=>existing.get(el.value)||records.get(el.value));
 if(vendors.some(v=>!v||v.id?.startsWith('edm-')&&!priceAccess()))throw Error('Firma seçimini yenileyin.');
 if(!vendors.length||!items.length)throw Error('En az bir ürün ve bir firma seçin.');
 const day=val(f,'date'),note=val(f,'note');
 const lines=items.map(p=>({...(existing.get(p.id)||productCopy(p)),qty:decimal(val(f,'qty-'+p.id),p.name+' miktarı'),...(direct?{price:decimal(val(f,'price-'+p.id),p.name+' fiyatı')}:{})}));
 if(!direct&&!val(f,'title'))throw Error('Araştırma adı girin.');
 const draft=direct?{...r,date:day,orders:[orderRecord(vendors[0],lines,day,val(f,'currency'),note)]}:revisedStudy(r,lines,vendors,day,val(f,'title'),note);
 if(!draft){message();return}
 const row=await save(draft);
 if(!editing)selected.clear();
 filter=search='';tab=direct?'order':'study';draw();
 if(direct){orderDetail(row.orders[0].id);return archiveAfter([['orders',row.orders[0]]],'Sipariş kaydedildi.')}else study(row);
 message(direct?'Sipariş kaydedildi.':editing?'Araştırma güncellendi.':'Araştırma kaydedildi. Birim fiyatları aşağıya girebilirsiniz.');
}
const isBox=p=>unit(p.unit)==='koli';
const positiveCount=v=>/^[1-9]\d{0,8}$/.test(String(v))?Number(v):null;
const packLabel=l=>l.boxQty?num(l.boxQty)+' Koli × '+num(l.packSize)+' Adet':isBox(l)&&l.packSize?num(l.packSize)+' Adet / Koli':'';
function pricingLine(line,value,basis,packSize){
 if(!isBox(line))return {...line,price:value};
 if(basis!=='box'&&basis!=='piece')throw Error(line.name+' için fiyat birimini seçin.');
 if(basis==='box')return {...line,packSize,price:value};
 if(!positiveCount(packSize))throw Error(line.name+' için koli içi adedi girin.');
 const q=rational(line.qty),count=q.n*BigInt(packSize);
 if(count%q.d||count/q.d>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Toplam adet tam sayı olmalı.');
 return {...line,boxQty:line.qty,qty:Number(count/q.d),unit:'Adet',packSize,price:value};
}
function offerBasis(o,i){
 const basis=o.priceUnits?.[i];
 return basis==='piece'||basis==='box'?basis:'';
}
function historicalQty(l,o,i){
 if(!isBox(l))return {qty:l.qty,unit:l.unit};
 const basis=offerBasis(o,i);
 return {qty:l.qty,unit:l.unit,basis:basis==='piece'?'Adet':basis==='box'?'Koli':'Birim belirtilmedi',packSize:l.packSize};
}
function requestList(r){
 if(!r||r.deletedAt)throw Error('Bu araştırma kullanılamıyor. Listeyi yenileyin.');
 const firms=r.offers.map((o,j)=>`<div class="sa-recipient"><div><strong>${esc(o.vendor.name)}</strong>
  ${hint([o.vendor.person,o.vendor.phone,o.vendor.email].filter(Boolean).join(' · '))}</div>
  ${btn('request','Teklif talebi hazırla',j,'sa-primary')}</div>`).join('');
 const rows=r.lines.map(l=>`<tr><td>${productCell(l)}</td><td>${num(l.qty)} ${esc(l.unit)}${hint(packLabel(l))}</td><td>${esc([l.size,l.spec].filter(Boolean).join(' · ')||'—')}</td></tr>`);
 show('requests','Teklif talebi',`<div class="sa-request-view">
  <strong>${esc(r.title)}</strong> · ${date(r.date)} · ${r.lines.length} ürün
  ${hint('Belge yalnızca seçtiğiniz firma için hazırlanır. Fiyatlar ve diğer firmalar görünmez.')}
  <div class="sa-recipients">${firms}</div>
  <h3>Talep edilen ürünler</h3>${table(['Ürün','Miktar','Ölçü ve özellikler'],rows)}
  ${r.note?hint(r.note):''}</div>`,btn('toPricing',write()?'Fiyat girişine geç':'Fiyatları gör',r.id,'sa-dark'),r,true);
}
function bidQuantity(l,i,locked){
 const quantity=`<div class="sa-bid-qty"><span>Miktar <strong>${num(l.qty)} ${esc(l.unit)}</strong></span>${isBox(l)?'<small data-quantity></small>':''}</div>`;
 if(!isBox(l))return quantity;
 const size=l.packSize===undefined?records.get(l.id)?.packSize:l.packSize;
 return quantity+`<div class="sa-pack"><label>Koli içi adet<input name="pack${i}" inputmode="numeric" maxlength="9" placeholder="Adet" value="${esc(size||'')}" ${locked?'readonly':''}></label>
  <label>Tüm firmalar<select data-all-basis="${i}" aria-label="${esc(l.name)} tüm firma fiyat birimleri">${opt('','Birim seç')+opt('piece','Adet')+opt('box','Koli')}</select></label></div>`;
}
function packValue(f,i){
 const raw=val(f,'pack'+i);
 if(!raw)return null;
 if(!positiveCount(raw))throw Error('Koli içi adet pozitif bir tam sayı olmalı.');
 return Number(raw);
}
function study(r){
 if(!r||r.deletedAt)throw Error('Bu araştırma kullanılamıyor. Listeyi yenileyin.');
 const edit=write(),single=r.offers.length===1;
 const placed=new Map(activeOrders(r).flatMap(o=>o.lines.map(l=>[l.id,o])));
 const open=r.lines.some(l=>!placed.has(l.id));
 const firms=r.offers.map((o,j)=>`<div class="sa-bid-firm">
  <div class="sa-firm-title">${single?'':`<span>${j+1}</span>`}<strong>${esc(o.vendor.name)}</strong></div>
  ${field('Teklif tarihi','day'+j,o.date,'type="date" required')}
  <label>Para birimi${currency('currency'+j,o.currency)}</label>
  ${field('Vade ve teslimat','terms'+j,o.terms,'placeholder="Örn. 30 gün, depoya teslim"')}
 </div>`).join('');
 const headers=['Ürün',...(single?['Birim fiyat','Satır tutarı',...(edit&&open?['Sipariş']:[])]:r.offers.map((o,j)=>`<span>${j+1} · ${esc(o.vendor.name)}</span>`))];
 function cell(l,i,j){
  const o=r.offers[j],who=esc(l.name+' · '+o.vendor.name);
  const input=`<div class="sa-price-input"><input name="p${i}_${j}" aria-label="${who} birim fiyatı" autocomplete="off" inputmode="decimal" placeholder="0,00" value="${asInput(o.prices[i])}"><span data-curr="${j}"></span></div>`;
  const basis=isBox(l)?`<select data-price-unit name="basis${i}_${j}" aria-label="${who} fiyat birimi">${opt('','Birim seç',offerBasis(o,i))+opt('piece','Adet',offerBasis(o,i))+opt('box','Koli',offerBasis(o,i))}</select>`:'';
  const sum=`<span class="sa-line-total" data-rank="${j}"></span>`;
  const pick=edit&&!placed.has(l.id)?`<label class="sa-pick"><input type="radio" name="award${i}" value="${j}" aria-label="${who} sipariş için seç"><span>Siparişe seç</span></label>`:'';
  if(single)return `<td>${input}${basis}</td><td>${sum}</td>${edit&&open?'<td>'+pick+'</td>':''}`;
  return `<td><div class="sa-price-option"><span data-best></span>${input}${basis}${sum}${pick}</div></td>`;
 }
 const rows=r.lines.map((l,i)=>`<tr data-line="${i}"><td><div>${productCell(l)}${placed.has(l.id)?badge('Sipariş · '+placed.get(l.id).number,'dark'):''}</div>
  ${bidQuantity(l,i,placed.has(l.id)&&!!l.packSize)}</td>${r.offers.map((o,j)=>cell(l,i,j)).join('')}</tr>`);
 const sumField=j=>`<strong data-sum="${j}"></strong>`;
 rows.push(`<tr class="sa-bid-sums"><td colspan="${single?2:1}">KDV hariç toplam</td>${single?`<td colspan="${edit&&open?2:1}">${sumField(0)}</td>`:r.offers.map((o,j)=>`<td>${sumField(j)}</td>`).join('')}</tr>`);
 const about=`<div class="sa-bid-info"><span>${date(r.date)} · ${r.lines.length} ürün · ${r.offers.length} firma</span><div class="sa-actions">${btn('showRequests','Teklif talebi',r.id)}${edit?btn('editStudy','Araştırmayı düzenle',r.id,'sa-link'):''}</div></div>`;
 const selections=edit&&open?`<div class="sa-picked"><strong data-selected aria-live="polite"></strong>${btn('clearAward','Seçimleri kaldır','','sa-link')}</div>`:'';
 show('quote',r.title,`${about}${r.note?hint(r.note):''}
  <details class="sa-bid-firms"><summary>Teklif tarihi, para birimi ve teslim koşulları</summary>${firms}</details>
  <section class="sa-bids ${single?'sa-one':'sa-many'}"><div class="sa-bid-heading"><h3>${single?esc(r.offers[0].vendor.name):'Teklif karşılaştırması'}</h3><div class="sa-actions"><span data-progress></span><button type="button" data-act="quoteOutput" data-fd-output-own="true" class="sa-quote-output" title="Teklif karşılaştırmasını PDF, Excel veya görsel olarak al">${window.fdUnifiedOutput?.iconHtml?.()||''} Çıktı</button></div></div>
  ${hint(edit?'KDV hariç birim fiyatları girin.'+(single?'':' En düşük fiyat aynı para biriminde gösterilir.')+(open?' Sipariş vermek için '+(single?'ürünü':'her ürün için bir firmayı')+' seçin.':''):'Fiyatlar KDV hariçtir.')}
  ${table(headers,rows)}</section>`,
  edit?submit('Fiyatları kaydet')+(open?btn('review','Siparişi kontrol et','','sa-dark'):''):'',r,true);
 modal.classList.add('sa-quote');
 if(selections)$('footer',modal).insertAdjacentHTML('afterbegin',selections);
 if(!edit)all('input,select',modal).forEach(el=>el.disabled=true);
 refreshQuotes();
}
function refreshQuotes(report=null){
 const r=editor.item,f=$('form',modal),sums=r.offers.map(()=>[]),curr=r.offers.map((_,j)=>val(f,'currency'+j));
 const picked=new Map(),editable=write(),multi=r.offers.length>1;
 const money=(lines,c)=>total(lines,c==='TRY'?'TL':c);
 let count=0,entered=0;
 for(const el of all('[data-curr]',f)){
  const code=curr[el.dataset.curr];el.textContent=code==='TRY'?'TL':code;
 }
 const unresolved=new Set();
 r.lines.forEach((l,i)=>{
  const row=$('[data-line="'+i+'"]',modal),box=isBox(l);
  let size=null,sizeError='';
  if(box){
   try{size=packValue(f,i)}catch(e){sizeError=e.message}
   const choices=all('[data-price-unit]',row),common=choices[0].value;
   const bulk=$('[data-all-basis]',row),same=choices.every(c=>c.value===common);
   bulk.options[0].textContent=same?'Birim seç':'Farklı';
   bulk.value=same?common:'';
   $('[data-quantity]',row).textContent=sizeError||(size?num(l.qty*size)+' Adet':'');

  }
  const item=report&&{name:l.name,spec:[l.code,l.brand,l.model,l.size].filter(Boolean).join(' · '),
   qty:l.qty,unit:l.unit,pack:box&&size?num(size)+' Adet / Koli':'',cells:[]};
  if(report)report.rows.push(item);
  const values=r.offers.map((o,j)=>{
   const input=f.elements.namedItem('p'+i+'_'+j),basis=box?val(f,'basis'+i+'_'+j):'';
   let v;
   try{v=decimal(input.value,'Fiyat',true);input.removeAttribute('aria-invalid')}
   catch{input.setAttribute('aria-invalid','true');return {problem:'Fiyatı kontrol edin'}}
   if(v==null)return {};
   entered++;
   let line;
   try{
    if(sizeError)throw Error(sizeError);
    line=pricingLine(l,v,basis,size);
   }catch(e){
    unresolved.add(j);
    return {value:v,unit:basis==='piece'?'Adet':basis==='box'?'Koli':'',problem:!basis?'Fiyat birimi seçin':!size?'Koli içi adet gerekli':e.message};
   }
   sums[j].push(line);
   const p=rational(v);
   return {line,rate:p.n*BigInt(basis==='piece'?size:1)*(1000000n/p.d)};
  });
  values.forEach(({line,rate,problem},j)=>{
   const rank=$('[data-rank="'+j+'"]',row),peers=values.filter((x,k)=>x.line&&curr[j]===curr[k]);
   const low=!!line&&peers.length>1&&peers.every(x=>rate<=x.rate);
   if(report)item.cells.push({
    value:line?.price??values[j].value,unit:line?.unit||values[j].unit,low,problem,
    amount:line?money([line],curr[j]):null,cents:line?totalCents([line]):null
   });
   rank.closest('td').classList.toggle('sa-low',low);
   if(multi)$('[data-best]',rank.parentNode).textContent=low?(box?'En düşük koli fiyatı':'En düşük birim fiyat'):'';
   rank.classList.toggle('sa-incomplete',!!problem);
   rank.textContent=problem||(!line?'—':(multi?'Tutar · ':'')+money([line],curr[j]));
   const radio=$('input[type=radio][value="'+j+'"]',row);
   if(!radio)return;
   radio.disabled=!line||!editable;
   if(radio.disabled)radio.checked=false;
   radio.nextElementSibling.textContent=radio.checked?'Seçildi':'Siparişe seç';
   if(!radio.checked)return;
   count++;
   if(!picked.has(curr[j]))picked.set(curr[j],[]);
   picked.get(curr[j]).push(line);
  });
 });
 sums.forEach((lines,j)=>{
  const summary=unresolved.has(j)?'Birim bilgisi eksik':lines.length===r.lines.length?money(lines,curr[j]):lines.length?lines.length+' / '+r.lines.length+' fiyat girildi':'Fiyat bekleniyor';
  $('[data-sum="'+j+'"]',modal).textContent=summary;
  if(report)report.vendors.push({name:r.offers[j].vendor.name,day:date(val(f,'day'+j)),code:curr[j]==='TRY'?'TL':curr[j],
   total:summary,cents:lines.length===r.lines.length?totalCents(lines):null});
 });
 const max=r.lines.length*r.offers.length;
 $('[data-progress]',modal).textContent=unresolved.size?'Fiyat birimini ve koli içi adedi kontrol edin':entered===max?'Tüm fiyatlar girildi':(max-entered)+' fiyat bekleniyor';
 const selection=$('[data-selected]',f);
 if(selection){
  selection.textContent=count?count+' ürün seçildi · '+[...picked].map(([c,lines])=>money(lines,c)).join(' + '):'Sipariş için ürün seçilmedi';
  $('[data-act=clearAward]',f).hidden=!count;
  $('[data-act=review]',f).disabled=!count;
 }
}
function quoteValues(f){
 const r=editor.item,prior=r.prior.slice();
 const lines=r.lines.map((l,i)=>isBox(l)?{...l,packSize:packValue(f,i)}:l);
 const offers=r.offers.map((o,j)=>{
  const prices=r.lines.map((l,i)=>decimal(val(f,'p'+i+'_'+j),l.name+' fiyatı',true));
  const priceUnits=lines.map((l,i)=>isBox(l)?val(f,'basis'+i+'_'+j):'');
  const day=val(f,'day'+j),curr=val(f,'currency'+j);
  if(!day)throw Error('Teklif tarihi girin.');
  prices.forEach((v,i)=>{
   const line=lines[i];
   if(v!=null&&isBox(line))pricingLine(line,v,priceUnits[i],line.packSize);
  });
  o.prices.forEach((v,i)=>{
   const l=r.lines[i],changed=isBox(l)&&(offerBasis(o,i)!==priceUnits[i]||(l.packSize||null)!==lines[i].packSize);
   if(v!=null&&(prices[i]!==v||o.date!==day||o.currency!==curr||changed))prior.push(pastOffer(o,l,v,i));
  });
  return {...o,prices,date:day,currency:curr,terms:val(f,'terms'+j),...(lines.some(isBox)?{priceUnits}:{})};
 });
 return {...r,lines,offers,prior};
}
async function saveQuotes(f){
 const picks=all('input[type=radio]:checked',f).map(el=>[el.name,el.value]);
 const r=await save(quoteValues(f));draw();study(r);
 for(const [k,v] of picks){const node=$('input[name="'+k+'"][value="'+v+'"]',modal);if(node)node.checked=true}
 refreshQuotes();await archiveAfter([['prices',r]],'Teklif fiyatları kaydedildi.');
}
function review(){
 const f=$('form',modal);if(!f.reportValidity())return;
 const r=quoteValues(f),groups=[];
 r.offers.forEach((o,j)=>{
  const lines=[];
  r.lines.forEach((l,i)=>{
   if(val(f,'award'+i)!==String(j))return;
   if(o.prices[i]==null)throw Error('Seçtiğiniz '+l.name+' için fiyat girin.');
   lines.push(pricingLine(l,o.prices[i],offerBasis(o,i),l.packSize));
  });
  if(lines.length)groups.push({...o,lines});
 });
 if(!groups.length)throw Error('Siparişe çevirmek istediğiniz ürünlerde firma seçin.');
 editor.pending={r,groups};
 paper.innerHTML=`<form><header><h2>Siparişi kontrol edin</h2>${btn('back','Geri')}</header><div class="sa-inner">${field('Sipariş tarihi','date',today(),'type="date" required')}
  ${groups.map(g=>'<h3>'+esc(g.vendor.name)+'</h3>'+orderTable(g)+hint(g.terms)).join('')}
  ${field('Siparişlere eklenecek not','note')}${hint('Teklif fiyatları da kaydedilir. Firmalara otomatik mesaj gönderilmez.')}</div>
  <footer>${btn('back','Vazgeç')}${submit(groups.length+' siparişi kaydet')}</footer></form>`;
 mobileLabels(paper);paper.showModal();
}
async function place(f){
 const {r,groups}=editor.pending;
 const added=groups.map(g=>orderRecord(g.vendor,g.lines,val(f,'date'),g.currency,[g.terms,val(f,'note')].filter(Boolean).join(' · ')));
 await save({...r,orders:r.orders.concat(added)});
 paper.close();close(true);tab='order';search=filter='';draw();await archiveAfter([...added.map(o=>['orders',o]),['prices',r]],added.length+' sipariş oluşturuldu.');
}
// The table is a projection of invoice lines. No receipt, stock or order status is written.
// Preserve all 12 decimal places accepted by rational(). Box fractions cancel when
// expressed in the order's packed units, before division.
const qtyScale=10n**12n;
function scaledQty(value,pieces,factor={n:1n,d:1n}){
 const q=rational(value);
 if(!q?.n||!factor)return null;
 const n=q.n*pieces*factor.n*qtyScale,d=q.d*factor.d;
 return n%d?null:n/d;
}
function qtyText(n){
 const part=(n%qtyScale).toString().padStart(12,'0').replace(/0+$/,'');
 return (n/qtyScale).toLocaleString('tr-TR')+(part?','+part:'');
}
function orderProgress(order,links){
 const rows=new Map(),seen=new Set();
 const pairIds=new Set();
 for(const {mapping:m} of links.values()){
  if(m.vkn===order.vendor.vkn&&m.pairAsPiece===true&&unit(m.unit)==='cift')pairIds.add(m.productId);
 }
 for(const item of order.lines){
  const size=pairsPerBox(item),pieces=size&&isBox(item)?BigInt(size):1n;
  const label=size?(pairIds.has(item.id)?'Çift':'Adet'):item.unit;
  const ordered=scaledQty(item.qty,pieces);
  rows.set(item.id,{item,size,pieces,label,ordered,received:0n,pending:ordered===null||rows.has(item.id)});
 }
 function include(invoice,result){
  if(!result||seen.has(invoice.uuid))return [];
  seen.add(invoice.uuid);
  const matched=[],meta=invoice.metadata;
  for(const x of result.lines){
   const line=meta.lines[x.index];
   if(!line)continue;
   const mapping=links.get(refKey(invoice.supplier_vkn,line))?.mapping;
   if(x.orderId!==order.id){
    // An unresolved choice between orders is not a zero delivery.
    if(!x.orderId&&x.issue){
     const possible=matchLine(line,order,mapping?.productId);
     if(possible)rows.get(possible.id).pending=true;
    }
    continue;
   }
   const row=rows.get(x.itemId);if(!row)continue;
   matched.push(line);
   const confirmedNoCode=mapping?.productId===row.item.id&&!String(line.code||'').trim();
   const factor=invoiceFactor(row.item,line.unit,mapping);
   const value=scaledQty(line.quantity,row.pieces,factor);
   // Price differences and rounding do not change how many units were billed.
   if(value===null||meta.review?.length||/IADE|İADE/i.test(meta.type||'')||(line.review===true&&!confirmedNoCode)){
    row.pending=true;continue;
   }
   row.received+=value;
  }
  return matched;
 }
 return {rows,include};
}
function progressCell(row,value,detail=''){
 const size=row.size?BigInt(row.size)*qtyScale:null;
 const boxes=size&&value>=size?(value/size).toLocaleString('tr-TR')+' Koli'+
  (value%size?' + '+qtyText(value%size)+' '+row.label:''):'';
 return '<strong>'+qtyText(value)+' '+esc(row.label)+'</strong>'+(boxes?'<small>'+esc(boxes)+'</small>':'')+detail;
}
function progressTable(o,progress){
 const body=o.lines.map(item=>{
  const row=progress?.rows.get(item.id);
  let ordered=num(item.qty)+' '+esc(item.unit),received='—',remaining='—',tone='';
  if(row&&row.ordered!==null){
   ordered=progressCell(row,row.ordered);
   received=progressCell(row,row.received);
   const diff=row.ordered-row.received;
   if(row.pending){
    tone='review';remaining=badge('Kontrol gerekli','warn');
   }else{
    tone=diff<0n?'over':!diff?'done':row.received?'partial':'waiting';
    const status=diff<0n?qtyText(-diff)+' '+row.label+' fazla':!diff?'Tamamlandı':row.received?'Kısmi':'Bekleniyor';
    remaining=progressCell(row,diff>0n?diff:0n,'<small>'+badge(status,diff<0n?'bad':!diff?'good':'warn')+'</small>');
   }
  }
  const pack=row?.size?num(row.size)+' '+row.label+' / Koli':packLabel(item);
  return '<tr data-progress="'+tone+'"><td><strong>'+esc(item.name)+'</strong><small>'+esc([specification(item),pack].filter(Boolean).join(' · '))+'</small></td>'+
   '<td data-ordered>'+ordered+'</td><td data-received>'+received+'</td><td data-remaining>'+remaining+'</td>'+
   '<td>'+price(item.price,o.currency)+(row?.size?'<small>/ '+esc(isBox(item)?'Koli':row.label)+'</small>':'')+'</td>'+
   '<td>'+total([item],o.currency)+'</td></tr>';
 });
 const pending=progress&&[...progress.rows.values()].some(row=>row.pending);
 return table(['Ürün','Sipariş edilen','Gelen','Kalan','Net birim fiyat','Tutar'],body,'sa-progress')+
  '<div class="sa-progress-foot">'+hint('Gelen miktar, eşleşen faturalardaki doğrulanmış miktarların toplamıdır.')+
  '<p class="sa-total">KDV hariç toplam <strong>'+total(o.lines,o.currency)+'</strong></p></div>'+
  (pending?'<p class="sa-alert">Bazı satırların siparişi, birimi veya miktarı doğrulanamadı ya da iade var. Bu satırlar toplama alınmadı. İlgili ürünün kalan miktarı kontrol bekliyor.</p>':'');
}
// Backfill only the suppliers with a recent matching invoice and an older order.
// The dashboard keeps its date filter. Per-line price comparisons remain independent.
async function recentProgress(rows,allOrders,links,since,current){
 const summaries=new Map(),wanted=new Set();
 for(const {result} of rows)for(const line of result.lines)if(line.orderId)wanted.add(line.orderId);
 const older=new Map();
 for(const o of allOrders){
  if(!wanted.has(o.id))continue;
  const vkn=o.vendor.vkn;
  summaries.set(o.id,{order:o,balance:orderProgress(o,links),bills:0});
  if(Date.parse(o.date+'T00:00:00+03:00')<Date.parse(since)){
   if(!older.has(vkn)||o.date<older.get(vkn))older.set(vkn,o.date);
  }
 }
 function include(invoice,result){
  if(!result)return;
  for(const id of new Set(result.lines.map(x=>x.orderId))){
   const s=summaries.get(id);
   if(s&&s.balance.include(invoice,result).length)s.bills++;
  }
 }
 for(const {invoice,result} of rows)include(invoice,result);
 const firms=[...older.keys()];
 for(let offset=0;offset<firms.length;offset+=50){
  const group=firms.slice(offset,offset+50),startDay=group.map(v=>older.get(v)).sort()[0];
  for(let start=0;;start+=50){
   const q=supabaseClient.from('fd_edm_invoices')
    .select('uuid,invoice_date,supplier_vkn,currency,lines:metadata->lines,type:metadata->>type,review:metadata->review')
    .eq('company_id',company).in('supplier_vkn',group).gte('invoice_date',startDay)
    .lt('received_at',since).order('invoice_date').order('uuid').range(start,start+49);
   const {data,error}=await (typeof q.abortSignal==='function'&&typeof AbortSignal.timeout==='function'?q.abortSignal(AbortSignal.timeout(15000)):q);
   if(!current())return;
   if(error||!Array.isArray(data))throw Error('Önceki faturalar okunamadı.');
   for(const row of data){
    if(!row.uuid||!group.includes(row.supplier_vkn))continue;
    const invoice={...row,metadata:row};
    include(invoice,orderEvaluation(invoice,orderCandidates(allOrders,invoice),links));
   }
   if(data.length<50)break;
  }
 }
 return summaries;
}
function amountNotices(result,summaries){
 const notices=[];
 for(const key of new Set(result.lines.map(x=>x.orderId))){
  const s=summaries.get(key);
  if(!s)continue;
  if(s.bills===1){
   for(const q of result.quantities||[])if(q.orderId===key)notices.push(window.FDEdmTracker.orderCheck.quantityText(q));
   continue;
  }
  for(const row of s.balance.rows.values()){
   const name=row.item.name+' · '+s.bills+' fatura';
   if(row.pending){notices.push(name+' · Miktarı kontrol edin');continue}
   const d=row.received-row.ordered;
   if(d)notices.push(name+' · Toplam '+qtyText(row.received)+' '+row.label+' · '+qtyText(d<0n?-d:d)+' '+row.label+(d>0n?' fazla':' kaldı'));
  }
 }
 return notices;
}

function orderTable(o){
 return table(['Ürün','Miktar','Net birim fiyat','Tutar'],o.lines.map(l=>`<tr><td>${esc(l.name)}<small>${esc([specification(l),packLabel(l)].filter(Boolean).join(' · '))}</small></td><td>${num(l.qty)} ${esc(l.unit)}</td><td>${price(l.price,o.currency)}</td><td>${total([l],o.currency)}</td></tr>`))+`<p class="sa-total">KDV hariç toplam <strong>${total(o.lines,o.currency)}</strong></p>`;
}
// Each order sees only invoices with a line assigned by the common purchase matcher.
// Start from the order date, independent of the recent-invoices dashboard window.
async function orderBills(state){
 const host=$('[data-order-bills]',modal),o=state.item;
 if(!host||!priceAccess())return;
 const current=()=>state===editor&&modal.open&&host.isConnected&&priceAccess();
 const summary=$('[data-order-progress]',modal);
 const drawProgress=value=>{summary.innerHTML=progressTable(o,value);mobileLabels(summary)};
 const vkn=String(o.vendor.vkn||'').trim();
 const body=$('[data-bill-body]',host),refresh=$('[data-bill-refresh]',host),count=$('[data-bill-count]',host);
 if(!/^\d{10,11}$/.test(vkn)){
  body.textContent='Fatura eşleştirmesi için siparişte firma vergi numarası gerekli.';refresh.hidden=true;return;
 }
 let task=null,render=null,request=0;
 function release(){
  ++request;
  render?.cancel();render=null;
  if(task){void task.destroy().catch(()=>{});task=null}
 }
 state.disposeBills=release;
 async function openFile(bill){
  if(!current()||paper.open)return;
  release();
  const run=request,active=()=>run===request&&current();
  const main=$('.sa-bill-preview',body);
  for(const button of all('[data-bill]',body))button.setAttribute('aria-pressed',String(button.dataset.bill===bill.uuid));
  main.innerHTML='<div class="sa-bill-message" role="status">Fatura yükleniyor…</div>';
  try{
   const sha=bill.digest;
   if(!/^[a-f0-9]{64}$/.test(sha)||!/^[a-zA-Z0-9_-]+$/.test(bill.uuid)||
      bill.pdf_path!==company+'/'+bill.uuid+'/'+sha+'/invoice.pdf'){
    main.textContent='Faturaya ait doğrulanmış bir PDF bulunamadı.';return;
   }
   const lib=window.pdfjsLib;
   if(!lib)throw Error();
   const {data,error}=await supabaseClient.storage.from('fd-edm-private').download(bill.pdf_path);
   if(!active())return;
   if(error||!data?.size)throw Error();
   const bytes=new Uint8Array(await data.arrayBuffer());
   if(!active())return;
   if(!lib.GlobalWorkerOptions.workerSrc)lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   task=lib.getDocument({data:bytes,isEvalSupported:false});
   const pdf=await task.promise;
   if(!active())return;
   main.innerHTML='<div class="sa-bill-tools"><strong></strong><div class="sa-actions"><button type="button" data-prev>Önceki</button><span aria-live="polite"></span><button type="button" data-next>Sonraki</button><button type="button" data-zoom>Büyüt</button></div></div><div class="sa-bill-sheet"></div>';
   const sheet=$('.sa-bill-sheet',main),prev=$('[data-prev]',main),next=$('[data-next]',main),zoom=$('[data-zoom]',main);
   $('strong',main).textContent=bill.number;
   prev.hidden=next.hidden=pdf.numPages<2;
   async function paint(n){
    if(!active()||n<1||n>pdf.numPages)return;
    prev.disabled=next.disabled=zoom.disabled=true;
    $('span',main).textContent=n+' / '+pdf.numPages;
    sheet.textContent='Sayfa yükleniyor…';
    try{
     const page=await pdf.getPage(n);
     if(!active())return;
     const shape=page.getViewport({scale:1});
     const viewport=page.getViewport({scale:Math.min(1700/shape.width,2450/shape.height)});
     const canvas=document.createElement('canvas');
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     canvas.setAttribute('role','img');canvas.setAttribute('aria-label',bill.number+' · '+n+'. sayfa');
     render=page.render({canvasContext:canvas.getContext('2d'),viewport});
     await render.promise;
     if(!active())return;
     render=null;page.cleanup();sheet.replaceChildren(canvas);sheet.scrollTop=0;
     zoom.disabled=false;
    }catch(_){if(active())sheet.textContent='Bu sayfa görüntülenemedi. Faturayı yeniden seçin.'}
    if(active()){
     prev.disabled=n===1;next.disabled=n===pdf.numPages;
     prev.onclick=()=>paint(n-1);next.onclick=()=>paint(n+1);
    }
   }
   zoom.onclick=()=>{
    if(!active()||paper.open)return;
    paper.innerHTML='<header><h2>Fatura görseli</h2>'+btn('back','Kapat')+'</header>';
    zoom.hidden=true;paper.append(main);paper.showModal();
    paper.addEventListener('close',()=>{
     if(!active())return;
     zoom.hidden=false;body.append(main);zoom.focus({preventScroll:true});
    },{once:true});
   };
   await paint(1);
  }catch(_){
   if(!active())return;
   release();main.innerHTML='<div class="sa-bill-message" role="alert">Fatura görüntülenemedi. <button type="button">Tekrar dene</button></div>';
   $('button',main).onclick=()=>openFile(bill);
  }
 }
 async function load(){
  if(!current()||paper.open||refresh.disabled)return;
  release();refresh.disabled=true;count.textContent='';drawProgress(null);
  body.textContent='Siparişe ait faturalar aranıyor…';
  try{
   const items=new Map(),links=indexReferences(records.values()),allOrders=orders(),progress=orderProgress(o,links);
   for(let start=0;;start+=50){
    const query=supabaseClient.from('fd_edm_invoices')
     .select('uuid,number,invoice_date,supplier_vkn,currency,pdf_path,digest:metadata->>sha256,lines:metadata->lines,type:metadata->>type,review:metadata->review')
     .eq('company_id',company).eq('supplier_vkn',vkn).gte('invoice_date',o.date)
     .order('invoice_date',{ascending:false}).order('uuid',{ascending:false}).range(start,start+49);
    const {data,error}=await (typeof query.abortSignal==='function'&&typeof AbortSignal.timeout==='function'?query.abortSignal(AbortSignal.timeout(20000)):query);
    if(!current())return;
    if(error||!Array.isArray(data))throw Error();
    for(const row of data){
     if(!row.uuid||items.has(row.uuid)||row.supplier_vkn!==vkn||!Array.isArray(row.lines))continue;
     const invoice={...row,metadata:{lines:row.lines,currency:row.currency,type:row.type,review:row.review}};
     const result=orderEvaluation(invoice,orderCandidates(allOrders,invoice),links);
     const matched=progress.include(invoice,result);
     if(matched?.length)items.set(row.uuid,{...row,matched});
    }
    if(data.length<50)break;
   }
   drawProgress(progress);count.textContent=items.size;
   if(!items.size){body.textContent='Bu siparişle eşleşen fatura bulunamadı.';return}
   body.innerHTML='<div class="sa-bill-list" role="group" aria-label="Faturalar"></div><div class="sa-bill-preview"></div>';
   const list=$('.sa-bill-list',body);
   for(const bill of items.values()){
    const b=document.createElement('button');b.type='button';b.dataset.bill=bill.uuid;
    b.innerHTML='<small>'+date(bill.invoice_date)+'</small><strong>'+esc(bill.number)+'</strong>'+
     bill.matched.map(l=>'<span>'+esc(l.name)+' · '+esc(l.quantity)+' '+esc(refUnit(l))+'</span>').join('');
    b.onclick=()=>openFile(bill);list.append(b);
   }
   void openFile(items.values().next().value);
  }catch(_){if(current())body.textContent='Sipariş faturaları alınamadı. Yenile ile tekrar deneyin.'}
  finally{if(current())refresh.disabled=false}
 }
 refresh.onclick=load;
 await load();
}

function orderDetail(key){
 const o=orders().find(x=>x.id===key),owner=records.get(o.parent);
 const edit=write()&&o.status!==statuses[3];
 const canReadBills=priceAccess()&&o.status!==statuses[3];
 show('status',o.number,`<h3>${esc(o.vendor.name)}</h3>${hint([date(o.date),owner.title,o.note].filter(Boolean).join(' · '))}${canReadBills?`<div data-order-progress aria-live="polite">${progressTable(o,null)}</div>`:orderTable(o)}
  ${edit?'<label>Sipariş durumu<select name="status">'+statuses.map(s=>opt(s,s,o.status)).join('')+'</select></label>':badge(o.status)}
  ${canReadBills?`<section data-order-bills><div class="sa-bill-title"><h3>Sipariş faturaları</h3><span data-bill-count class="sa-chip good"></span><button type="button" data-bill-refresh>Yenile</button></div><div data-bill-body></div></section>`:''}`,
  (o.status!==statuses[3]?btn('document','Sipariş formu'):'')+(edit?submit('Durumu kaydet'):''),o,true);
 if(canReadBills)void orderBills(editor);
}
async function changeStatus(f){
 const o=editor.item,r=records.get(o.parent),status=val(f,'status');
 if(status===statuses[3]&&!confirm('Sipariş iptal edilsin mi? Geçmişte görünmeye devam edecek.'))return;
 await save({...r,orders:r.orders.map(x=>x.id===o.id?{...x,status}:x)});
 close(true);draw();message('Sipariş durumu güncellendi.');
}
function priceHistory(p){
 if(!priceAccess())return '';
 const linked=productReferences().get(p.id)||[];
 const actions=(linked.length?btn('loadPrices','Fatura fiyatlarını getir',p.id,'sa-primary'):'')+
   (write()?btn('aliases','Fatura adlarını eşleştir',p.id):'');
 return `<section class="sa-bills"><div class="sa-actions"><h3>Alış fiyat geçmişi</h3>${actions}</div>
  <div data-bills aria-live="polite">${linked.length?hint(new Set(linked.map(m=>m.vkn)).size+' firma · '+linked.length+' eşleştirilmiş fatura adı'):hint('Bu ürünle eşleştirilmiş fatura adı yok.')}</div></section>`;
}
async function loadPrices(p){
 const state=editor,host=$('[data-bills]',modal);
 const current=()=>state===editor&&state?.type==='history'&&state.item.id===p.id&&host?.isConnected&&modal.open&&priceAccess();
 if(!current()||state.reading)return;
 const groups=new Map();
 for(const m of productReferences().get(p.id)||[]){
  if(!groups.has(m.vkn))groups.set(m.vkn,new Map());
  groups.get(m.vkn).set(refKey(m.vkn,m),m);
 }
 state.reading=true;host.innerHTML=hint('Eşleşen faturalar yükleniyor…');
 const rows=[];
 try{
  for(const [vkn,links] of groups){
   if(!current())return;
   await invoiceLines(vkn,current,(ref,inv,line)=>{
    const linked=links.get(refKey(vkn,ref));
    if(!linked)return;
    const amount=rational(line.amount),qty=rational(line.quantity);
    const net=amount&&qty?.n?Number(amount.n*qty.d)/Number(amount.d*qty.n):null;
    const review=inv.review?.length||/İADE|IADE/i.test(inv.type||'')||line.review===true&&ref.code;
    rows.push({ref,day:inv.invoice_date||'',number:inv.number,supplier:inv.supplier||linked.supplier||vkn,
     qty:qty?Number(line.quantity):null,currency:inv.currency,net,review});
   });
  }
  if(!current())return;
  state.bills=rows.sort((x,y)=>y.day.localeCompare(x.day));state.billCount=0;morePrices();
 }catch{
  if(current())host.innerHTML=hint('Faturalar yüklenemedi. Tekrar deneyin.');
 }finally{state.reading=false}
}
function morePrices(){
 const host=$('[data-bills]',modal),rows=editor?.bills;
 if(!priceAccess()||!host||!rows)return;
 if(!rows.length){host.innerHTML=hint('Bu adlarla eşleşen fatura satırı bulunamadı.');return}
 editor.billCount+=20;
 host.innerHTML=hint(rows.length+' fatura satırı · KDV hariç, faturadaki birime göre')+
 table(['Tarih','Firma / Fatura','Faturadaki ürün','Miktar','Net birim fiyat'],rows.slice(0,editor.billCount).map(x=>
  `<tr><td>${date(x.day)}</td><td>${esc(x.supplier)}<small>${esc(x.number)}</small></td>
  <td>${esc(x.ref.name)}<small>${esc(x.ref.code)}</small></td>
  <td>${x.qty==null?'—':num(x.qty)} ${esc(refUnit(x.ref))}</td>
  <td>${x.review||x.net==null||!x.currency?badge('Kontrol gerekli','warn'):price(x.net,x.currency)}</td></tr>`))+
 (rows.length>editor.billCount?btn('morePrices','Daha fazla göster'):'');
 mobileLabels(host);
}
function history(p){
 const items=[];
 for(const r of list('study')){
  const i=r.lines.findIndex(x=>x.id===p.id);
  if(i>=0)for(const o of r.offers)items.push({date:o.date,type:o.prices[i]==null?'Fiyat bekleniyor':'Teklif',firm:o.vendor.name,...historicalQty(r.lines[i],o,i),price:o.prices[i],currency:o.currency,label:r.title,action:'study',key:r.id});
  for(const x of r.prior.filter(x=>x.product===p.id))items.push({...x,type:'Önceki teklif',firm:x.vendor,label:r.title,action:'study',key:r.id});
 }
 for(const o of orders())for(const l of o.lines.filter(l=>l.id===p.id))items.push({date:o.date,type:o.status,firm:o.vendor.name,qty:l.qty,unit:l.unit,price:l.price,currency:o.currency,label:o.number,action:'order',key:o.id});
 items.sort((a,b)=>b.date.localeCompare(a.date));
 show('history',p.name,`<div class="sa-item">${p.photo?thumbnail(p):''}<div><strong>${esc([p.code,p.category,p.unit].filter(Boolean).join(' · '))}</strong>${hint(specification(p))}</div></div>
  ${priceHistory(p)}<h3>Teklif ve sipariş geçmişi</h3>${items.length?table(['Tarih','İşlem','Firma','Miktar','Net birim fiyat','Belge'],items.map(x=>`<tr><td>${date(x.date)}</td><td>${badge(x.type,x.action==='order'?'dark':'')}</td><td>${esc(x.firm)}</td><td>${num(x.qty)} ${esc(x.unit)}</td><td>${price(x.price,x.currency)}${x.basis?hint(x.basis+(x.packSize?' · '+x.packSize+' Adet / Koli':'')):''}</td><td>${btn(x.action,x.label,x.key,'sa-link')}</td></tr>`)):hint('Bu ürün için henüz teklif veya sipariş yok.')}`,write()?btn('edit','Ürünü düzenle',p.id):'',p,true);
}

function comparePreview(){
 if(editor?.type!=='quote'||!modal.open||paper.open)return;
 const r=editor.item;
 // Take prices, quantities, rounded totals and winners from the same pass as the screen.
 const report={title:'Teklif karşılaştırması',study:r.title,day:date(r.date),draft:dirty,rows:[],vendors:[]};
 refreshQuotes(report);
 if($('input[aria-invalid=true]',modal))throw Error('Çıktı almadan önce geçersiz fiyatı düzeltin.');
 const sender=typeof sirketler!=='undefined'?sirketler.find(s=>s.id===company):null;
 report.sender=sender?.unvan||sender?.kisaAd||activeUser.sirketAdi||'';
 report.legend='KDV hariç · Fiyatlar aynı para biriminde karşılaştırılır.'+
  (r.lines.some(isBox)?' Koliyle alınan ürünlerde bir koli fiyatı esas alınır.':'');
 report.filename=('Teklif-karsilastirma-'+r.title+'-'+r.date).replace(/[^\p{L}\d-]+/gu,'-').slice(0,110);
 report.html=compareHtml(report);report.archive={category:'prices',related:r.id,label:r.title,...(r.offers.length>1?{comparison:true}:{firmaId:r.offers[0]?.vendor.id})};
 showPaper(report);
}
function comparisonQuantity(p){
 return ['Miktar '+num(p.qty)+' '+p.unit,p.pack].filter(Boolean).join(' · ');
}
function compareHtml(s){
 const sections=[],count=s.vendors.length,limit=5;
 // Split wide sheets only after computing the lowest price across ALL suppliers.
 const groupSize=Math.ceil(count/Math.ceil(count/limit));
 for(let start=0;start<count;start+=groupSize){
  const firms=s.vendors.slice(start,start+groupSize);
  const columns=`<colgroup><col style="width:${firms.length>=4?'26%':'34%'}">${'<col>'.repeat(firms.length)}</colgroup>`;
  const heads=firms.map(v=>`<th scope="col">${esc(v.name)}<small>${v.day} · ${esc(v.code)}</small></th>`).join('');
  const rows=s.rows.map(p=>{
   const cells=firms.map((v,k)=>{
    const c=p.cells[start+k];
    const rate=c.value==null?'—':price(c.value,v.code)+(c.unit?' / '+esc(c.unit):'');
    return `<td class="${c.low?'best':''}"><span class="firm">${esc(v.name)}<small>${v.day}</small></span>
     <div><strong>${rate}</strong>${c.problem?'<small class="warn">'+esc(c.problem)+'</small>':c.amount?'<small>Tutar · '+c.amount+'</small>':''}
     ${c.low?'<b>En düşük</b>':''}</div></td>`;
   }).join('');
   return `<tr><th scope="row">${esc(p.name)}${p.spec?'<small>'+esc(p.spec)+'</small>':''}
    <small class="qty">${esc(comparisonQuantity(p))}</small></th>${cells}</tr>`;
  }).join('');
  const totals=firms.map(v=>`<td><span class="firm">${esc(v.name)}</span><strong>${v.total}</strong></td>`).join('');
  const range=count>limit?' · Firmalar '+(start+1)+'–'+(start+firms.length)+' / '+count:'';
  sections.push(`<article><header><div><small>${esc(s.sender)}</small><h1>${esc(s.study)}</h1></div>
   <div class="meta"><strong>${s.title}</strong><small>${s.day} · ${s.rows.length} ürün · ${count} firma${range}</small></div></header>
   <p>${s.legend}${s.draft?' <span class="warn">Kaydedilmemiş değişiklikler var.</span>':''}</p>
   <table>${columns}
    <thead><tr><th>Ürün</th>${heads}</tr></thead><tbody>${rows}</tbody></table>
   <footer><table>${columns}<tbody><tr><th>KDV hariç toplam</th>${totals}</tr></tbody></table></footer></article>`);
 }
 return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${s.title} · ${esc(s.study)}</title><style>
 @page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;padding:24px;font:14px/1.38 Arial,sans-serif;color:#172f46;overflow-wrap:anywhere}
 article+article{margin-top:28px;break-before:page}header{display:flex;align-items:center;justify-content:space-between;gap:18px;border-top:5px solid #09776c;padding-top:12px}
 h1{font-size:23px;margin:3px 0 0}.meta{text-align:right;min-width:28%;color:#075f56}small{display:block;font-weight:400;color:#49647b;margin-top:4px;font-size:12px}
 p{color:#415c72;font-size:13px;margin:10px 0 14px}.warn{color:#9b4607;font-weight:bold}
 table{width:100%;border-collapse:collapse;table-layout:fixed;font-variant-numeric:tabular-nums}td,th{padding:10px 9px;vertical-align:middle;text-align:right;border:1px solid #d4e0e8}
 th:first-child{text-align:left}.qty{color:#0a645e;font-weight:600}thead th{color:white;background:#193e58}thead small{color:#d4eaf2}tr,footer{break-inside:avoid}
 tbody tr:nth-child(even){background:#f6f9fc}.best{background:#dcf5ea;color:#055848}.best small{color:#245e53}b{display:inline-block;font-size:12px;border-radius:4px;color:white;background:#087665;padding:2px 7px;margin-top:5px}
 footer{color:#133c52;background:#e6eff5}footer td,footer th{border-top:2px solid #7794a7}.firm{display:none}
 @media screen and (max-width:1050px){body{padding:16px;font-size:13px}td,th{padding:8px 6px}small{font-size:11px}}
 @media screen and (max-width:770px){
 body{padding:12px}header{display:block}.meta{text-align:left;margin-top:5px}h1{font-size:19px}
 colgroup,thead{display:none}table,tbody,tr,th,td{display:block;width:100%}tr{margin-bottom:12px;border:1px solid #c7d9e3;border-radius:9px;overflow:hidden}
 td,th{border:0;background:white;padding:9px}th{background:#ebf3f8}td{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #d4e0e8}
 .firm{display:block;text-align:left;width:46%}footer th{background:#193e58;color:white}
 }
 @media print{body{padding:0;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}article+article{margin:0}td,th{padding:6px}small{font-size:8.5pt}thead{display:table-header-group}}
 </style></head><body>${sections.join('')}</body></html>`;
}
async function documentPreview(order,index){
 const source=editor,r=source.item,firm=order?r.vendor:r.offers[index].vendor;
 const sets=await pictures([...new Set(r.lines.filter(p=>p.photoKey).map(p=>p.id))]);
 if(source!==editor||paper.open||!modal.open)return;
 const sender=typeof sirketler!=='undefined'?sirketler.find(s=>s.id===company):null;
 const name=sender?.unvan||sender?.kisaAd||activeUser.sirketAdi||'';
 const title=order?'Satın alma siparişi':'Fiyat teklif talebi';
 // The snapshot contains only data visible to this recipient, even for editable spreadsheets.
 const contact=[firm.person,firm.email,firm.phone].filter(Boolean).join(' · ');
 const intro=order?'':'Aşağıdaki ürünler için KDV hariç net birim fiyatınızı, para birimini, teklif geçerlilik süresini, ödeme ve teslim koşullarını bildirmenizi rica ederiz.';
 for(const p of r.lines)if(p.photoKey){
  const set=sets.get(p.id);
  if(set)set[p.photoKey]=await photoSrc(set[p.photoKey]);
  if(source!==editor||paper.open||!modal.open)return;
 }
 const items=r.lines.map(p=>{
  const img=p.photoKey?safePhoto(sets.get(p.id)?.[p.photoKey]):'';
  if(p.photoKey&&!img)throw Error('Ürün fotoğrafına erişilemedi. Belgeyi tekrar açın.');
  const details=[[p.code,p.brand,p.model].filter(Boolean).join(' · '),p.size,p.spec].filter(Boolean);
  if(packLabel(p))details.push(packLabel(p));
  return {name:p.name,img,details,qty:p.qty,unit:p.unit,...(order?{price:p.price}:{})};
 });
 const rows=items.map((p,i)=>`<tr><td>${i+1}</td><td>${p.img?'<img src="'+p.img+'" alt="Ürün fotoğrafı">':'—'}</td>
  <td><b>${esc(p.name)}</b>${p.details.map(s=>'<div>'+esc(s)+'</div>').join('')}</td>
  <td data-label="Miktar">${num(p.qty)} ${esc(p.unit)}</td><td data-label="Net birim fiyat">${order?price(p.price,r.currency):''}</td>${order?'<td data-label="Tutar">'+total([p],r.currency)+'</td>':''}</tr>`).join('');
 const closing=order?'KDV hariç toplam':'Bu belge fiyat talebidir. Sipariş niteliği taşımaz.';
 const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ${esc(firm.name)}</title>
 <style>@page{size:A4;margin:13mm}*{box-sizing:border-box}body{font:14px/1.5 Arial,sans-serif;color:#172e46;margin:0;padding:28px;overflow-wrap:anywhere}header{border-top:5px solid #087c73;padding:14px 0 8px}h1{font-size:25px;color:#075c58;margin:10px 0}aside{float:right;text-align:right}section{border:1px solid #cfdae3;padding:12px 16px;margin-bottom:16px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;border:1px solid #c5d3df;padding:9px;vertical-align:middle}th{color:#075c58;background:#edf7f6}tr,footer,section{break-inside:avoid}td div{white-space:pre-wrap;color:#40586c}td:nth-child(3){width:40%}td:nth-child(5){min-width:90px}img{display:block;max-width:92px;max-height:86px;margin:auto}footer{margin-top:24px;border-top:1px solid #aec0d1;color:#385568;padding-top:12px}p{white-space:pre-wrap}@media screen and (max-width:640px){
 body{padding:14px;font-size:13px}h1{font-size:20px;clear:both}aside{font-size:12px}section{padding:10px 12px;margin-bottom:12px}
 table,tbody{display:block}thead{display:none}tr{display:grid;grid-template-columns:auto 1fr;gap:0;border:1px solid #c5d3df;border-radius:8px;overflow:hidden;margin:0 0 12px}
 td{display:block;border:none;min-width:0}td:first-child{grid-row:1;grid-column:1;font-weight:bold;color:#075c58;background:#edf7f6}
 td:nth-child(2){grid-row:2;grid-column:1/-1;justify-self:center;padding:6px}
 td:nth-child(2):not(:has(img)){display:none}
 td:nth-child(3){width:auto;grid-row:1;grid-column:2;background:#edf7f6}
 td:nth-child(n+4){grid-column:1/-1;border-top:1px solid #dce6ea;display:flex;justify-content:space-between;gap:10px}
 td:nth-child(n+4)::before{content:attr(data-label);color:#40586c;font-weight:bold}
 footer{margin-top:16px}
}
 @media print{body{padding:0;font-size:10pt}td,th{padding:6px;font-size:9pt}img{max-width:22mm;max-height:21mm}thead{display:table-header-group}}</style></head>
 <body><header><aside>${date(r.date)}<br>${esc(order?r.number:'')}</aside><strong>${esc(name)}</strong><h1>${title}</h1></header>
 <section>Sayın <b>${esc(firm.name)}</b><br>${esc(contact)}</section>
 ${intro?'<p>'+intro+'</p>':''}
 <table><thead><tr><th>#</th><th>Görsel</th><th>Ürün ve teknik bilgiler</th><th>Miktar</th><th>Net birim fiyat</th>${order?'<th>Tutar</th>':''}</tr></thead><tbody>${rows}</tbody></table>
 <footer>${order?'<b>'+closing+' &nbsp; '+total(items,r.currency)+'</b>':closing}${r.note?'<p>'+esc(r.note)+'</p>':''}</footer></body></html>`;
 const filename=((order?r.number:'Teklif-talebi')+'-'+firm.name).replace(/[^\p{L}\d-]+/gu,'-').slice(0,90);
 showPaper({archive:{category:order?'orders':'prices',related:r.id,label:order?r.number:r.title,firmaId:firm.id},html,filename,title,sender:name,vendor:firm.name,contact,day:date(r.date),intro,items,closing,note:r.note,
  ...(order?{number:r.number,currency:r.currency}:{})});
}
function showPaper(state){
 const {title,html}=state;
 preview=state;
 paper.innerHTML=`<header><h2>${title}</h2>${btn('back','Kapat')}</header><iframe title="${title}" sandbox="allow-same-origin allow-modals"></iframe>
 <footer class="sa-exports">
  <button type="button" data-act="print" data-fd-output-own="true" aria-label="Yazdır" title="Yazdır">${window.fdUnifiedOutput?.iconHtml?.()||''}<span>Yazdır</span></button>
  <span data-export-status role="status" aria-live="polite"></span>
  <div role="group" aria-label="Belgeyi indir">
   <button type="button" data-act="pdf" data-fd-output-own="true" class="fd-output-pdf" title="PDF indir">PDF</button>
   <button type="button" data-act="excel" data-fd-output-own="true" class="fd-output-excel" title="Excel indir (.xlsx)">Excel</button>
   <button type="button" data-act="png" data-fd-output-own="true" class="fd-output-image" title="Görsel indir (.png)">Görsel</button>
  </div>
 </footer>`;
 $('iframe',paper).srcdoc=html;paper.showModal();
}
function download(blob,filename){
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function comparisonSheet(s,sheet,paint,band){
 const navy='FF193E58',ink='FF17314C',green='FF055848',white='FFFFFFFF',soft='FFE6EFF5',best='FFDCF5EA';
 sheet.pageSetup.orientation='landscape';
 sheet.pageSetup.printTitlesColumn='A:A';
 sheet.pageSetup.fitToWidth=Math.ceil(s.vendors.length/4);
 band(s.title+'   ·   '+s.study+'   ·   '+s.day,44,navy,true,white,15);
 band([s.sender,s.rows.length+' ürün',s.vendors.length+' firma',s.draft?'Kaydedilmemiş değişiklikler var':''].filter(Boolean).join('   ·   '),32,soft,true);
 band(s.legend+' Yeşil hücreler en düşük fiyatları gösterir.',44);
 const firms=sheet.addRow(['Talep edilen ürünler']);
 const group=(first,text)=>{
  sheet.mergeCells(firms.number,first,firms.number,first+2);
  const c=firms.getCell(first);c.value=text;paint(c,navy,true,'center',white);
 };
 paint(firms.getCell(1),navy,true,'left',white);
 const firstVendorColumn=k=>2+3*k;
 s.vendors.forEach((v,k)=>group(firstVendorColumn(k),v.name+'\n'+v.day+' · '+v.code));
 firms.height=22+17*Math.max(...s.vendors.map(v=>Math.ceil(v.name.length/42)));
 const head=sheet.addRow(['Ürün',...s.vendors.flatMap(()=>['Birim fiyat','Fiyat birimi','Tutar'])]);
 head.height=27;head.eachCell(c=>paint(c,soft,true,'center'));
 sheet.pageSetup.printTitlesRow=firms.number+':'+head.number;
 sheet.views=[{state:'frozen',xSplit:1,ySplit:head.number,showGridLines:false}];
 const fmt=(v,rate=false)=>'#,##0.00'+(rate?'####':'')+' "'+v.code+'"';
 // Beyond Excel's 15 digits preserve the exact displayed amount as text.
 const amount=(cents,text)=>cents>999999999999999n?text:Number(cents)/100;
 for(const [i,p] of s.rows.entries()){
  const details=[p.name,p.spec,comparisonQuantity(p)].filter(Boolean);
  const row=sheet.addRow([details.join('\n')]);
  const bg=i%2?'FFF5F9FC':white;
  row.height=Math.min(409,Math.max(58,16*details.reduce((n,t)=>n+Math.ceil(t.length/31),0)+14));
  paint(row.getCell(1),bg,true,'left');
  p.cells.forEach((c,k)=>{
   const v=s.vendors[k],first=firstVendorColumn(k);
   const values=[c.value??'—',c.unit||'',c.problem||(c.amount?amount(c.cents,c.amount):'—')];
   values.forEach((value,n)=>{
    const cell=row.getCell(first+n);cell.value=value;
    paint(cell,c.low?best:bg,c.low,n===1?'center':'right',c.low?green:ink);
    if(n!==1&&typeof value==='number')cell.numFmt=fmt(v,n===0);
   });
   if(c.low)row.getCell(first+1).value=c.unit+'\nEn düşük';
  });
 }
 const totals=sheet.addRow(['KDV hariç toplam']);
 totals.height=36;
 paint(totals.getCell(1),soft,true);
 s.vendors.forEach((v,k)=>{
  const first=firstVendorColumn(k);
  sheet.mergeCells(totals.number,first,totals.number,first+2);
  const cell=totals.getCell(first);
  cell.value=v.cents==null?v.total:amount(v.cents,v.total);
  cell.numFmt=fmt(v);paint(cell,soft,true,'right');
 });
}
async function documentExcel(s){
 if(!window.ExcelJS?.Workbook)throw Error('Excel bileşeni yüklenemedi. Sayfayı yenileyip tekrar deneyin.');
 const book=new window.ExcelJS.Workbook(),order=!!s.currency;
 const sheet=book.addWorksheet(s.title,{pageSetup:{paperSize:9,fitToPage:true,fitToHeight:0,fitToWidth:1,horizontalCentered:true}});
 const widths=s.vendors?[42,...s.vendors.flatMap(()=>[23,16,23])]:[6,17,48,14,12,21,...(order?[22]:[])],last=widths.length;
 sheet.columns=widths.map(width=>({width}));
 sheet.views=[{showGridLines:false}];
 const ink='FF17314C',green='FF08766B',white='FFFFFFFF',tint='FFEAF6F4';
 function paint(cell,bg=white,bold=false,align='left',color=ink,size=11){
  cell.font={name:'Calibri',size,color:{argb:color},bold};
  cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:bg}};
  cell.alignment={vertical:'middle',horizontal:align,wrapText:true,indent:align==='center'?0:1};
  cell.border={bottom:{style:'thin',color:{argb:'FFD6E3EC'}}};
 }
 function band(text,height,bg=white,bold=false,color=ink,size=11){
  if(!text)return;
  const row=sheet.addRow([text]);sheet.mergeCells(row.number,1,row.number,last);
  row.height=height;paint(row.getCell(1),bg,bold,'left',color,size);
 }
 if(s.vendors){
  comparisonSheet(s,sheet,paint,band);
  return workbookBlob(book);
 }
 band(s.title+'   ·   '+s.day+(order?'   ·   '+s.number:''),34,green,true,white,15);
 band(s.sender,32,white,true);
 band('Sayın '+s.vendor,34,tint,true);
 band(s.contact,26);
 band(s.intro,42);
 const head=sheet.addRow(['#','Görsel','Ürün ve teknik bilgiler','Miktar','Birim','Net birim fiyat',...(order?['Tutar']:[])]);
 head.height=30;head.eachCell(cell=>paint(cell,tint,true,'center',green));
 sheet.pageSetup.printTitlesRow=head.number+':'+head.number;
 const fmt='#,##0.00####'+(order?' "'+s.currency+'"':'');
 const amount=lines=>Number(totalCents(lines))/100;
 for(const [i,p] of s.items.entries()){
  const text=[p.name,...p.details].join('\n');
  const row=sheet.addRow([i+1,null,text,Number(p.qty),p.unit,order?Number(p.price):null,...(order?[amount([p])]:[])]);
  row.height=Math.min(409,Math.max(80,16*text.split('\n').reduce((n,x)=>n+Math.max(1,Math.ceil(x.length/38)),0)+12));
  for(let c=1;c<=last;c++)paint(row.getCell(c),!order&&c===6?'FFFFF7DF':i%2?'FFF5F9FC':white,false,c===3?'left':c===4||c>5?'right':'center');
  row.getCell(4).numFmt='General';
  row.getCell(6).numFmt=fmt;
  if(order)row.getCell(7).numFmt='#,##0.00 "'+s.currency+'"';
  if(p.img){
   const img=new Image();img.src=p.img;await img.decode();
   const ratio=Math.min(94/img.naturalWidth,86/img.naturalHeight);
   const width=Math.round(img.naturalWidth*ratio),height=Math.round(img.naturalHeight*ratio);
   const id=book.addImage({base64:p.img,extension:'jpeg'});
   // Excel uses EMU offsets. Two markers preserve the aspect ratio in other XLSX readers too.
   const anchor=(x,y)=>({nativeCol:1,nativeRow:row.number-1,nativeColOff:Math.round(x*9525),nativeRowOff:Math.round(y*9525)});
   const x=(116-width)/2,y=(row.height*4/3-height)/2;
   sheet.addImage(id,{tl:anchor(x,y),br:anchor(x+width,y+height),editAs:'oneCell'});
  }
 }
 if(order){
  const row=sheet.addRow([s.closing]);sheet.mergeCells(row.number,1,row.number,last-1);
  row.height=30;paint(row.getCell(1),tint,true,'right',green);
  const sum=row.getCell(last);sum.value=amount(s.items);sum.numFmt='#,##0.00 "'+s.currency+'"';paint(sum,tint,true,'right',green);
 }else band(s.closing,28,tint,true,green);
 band(s.note,42);
 return workbookBlob(book);
}
async function workbookBlob(book){
 return new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
async function documentImage(s,pdf,ensure){
 if(!window.html2canvas)throw Error('Görsel bileşeni yüklenemedi. Lütfen tekrar deneyin.');
 const JsPDF=window.jspdf?.jsPDF;
 if(pdf&&!JsPDF)throw Error('PDF bileşeni yüklenemedi. Yazdır seçeneğini kullanabilirsiniz.');
 const frame=document.createElement('iframe'),width=s.vendors?1240:950;
 frame.style.cssText='position:fixed;left:-1500px;top:0;width:'+width+'px;height:800px;border:0;pointer-events:none';
 frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
 try{
  const ready=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc=s.html;paper.appendChild(frame);await ready;
  const doc=frame.contentDocument,body=doc.body;
  await Promise.all(Array.from(doc.images,img=>img.decode()));
  const height=()=>Math.ceil(body.getBoundingClientRect().height);
  const capture=async(scale=2)=>{
   ensure();
   const canvas=await window.html2canvas(body,{scale,backgroundColor:'#fff',logging:false,windowWidth:width,width,height:height()});
   ensure();return canvas;
  };
  if(!pdf){
   const scale=s.vendors?Math.min(2,Math.floor(14800/height()*100)/100):2;
   if(scale<1||height()*scale>14800)throw Error('Bu belge tek görsele sığmıyor. Çok sayfalı çıktı için PDF’yi seçin.');
   const canvas=await capture(scale);
   return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }
  const landscape=!!s.vendors;
  const file=new JsPDF({unit:'mm',format:'a4',orientation:landscape?'landscape':'portrait',compress:true});
  file.setProperties({title:s.title+' · '+(s.study||s.vendor)});
  const pageW=file.internal.pageSize.getWidth(),maxW=pageW-10,maxH=file.internal.pageSize.getHeight()-10;
  const limit=Math.floor(width*maxH/maxW);
  let page=0;
  async function addPage(){
   const canvas=await capture();
   const w=Math.min(maxW,maxH*canvas.width/canvas.height);
   if(page++)file.addPage();
   file.addImage(canvas,'PNG',(pageW-w)/2,5,w,w*canvas.height/canvas.width,undefined,'FAST');
   canvas.width=0;
  }
  // Each horizontal group repeats its own supplier headings. Never split a product row.
  const panels=landscape?Array.from(body.querySelectorAll('article')):[body];
  for(const panel of panels){
   if(landscape)body.replaceChildren(panel);
   const table=panel.querySelector('tbody'),footer=panel.querySelector('footer');
   const rows=Array.from(table.rows);
   table.replaceChildren();footer.remove();
   for(const [i,row] of rows.entries()){
    table.append(row);
    const last=i===rows.length-1;
    if(last)panel.append(footer);
    if(height()>limit&&table.rows.length>1){
     row.remove();footer.remove();
     await addPage();
     if(!landscape)body.querySelector('p')?.remove();
     table.replaceChildren(row);
     if(last)panel.append(footer);
    }
   }
   await addPage();
  }
  return file.output('blob');
 }finally{frame.remove()}
}
async function exportDocument(act){
 const state=preview;
 if(!state||!paper.open||paper.hasAttribute('aria-busy'))return;
 const status=$('[data-export-status]',paper),buttons=all('.sa-exports button',paper);
 const ensure=()=>{check();if(!paper.open||preview!==state)throw Error('Belge kapatıldı.')};
 paper.setAttribute('aria-busy','true');buttons.forEach(b=>b.disabled=true);
 status.textContent='Hazırlanıyor…';
 try{
  if(act==='print'){
   const frame=$('iframe',paper);
   await Promise.all(Array.from(frame.contentDocument.images,img=>img.decode()));
   ensure();frame.contentWindow.print();
  }else{
   const blob=act==='excel'?await documentExcel(state):await documentImage(state,act==='pdf',ensure);
   ensure();if(!blob?.size)throw Error('Belge oluşturulamadı. Tekrar deneyin.');
   const name=state.filename+'.'+(act==='excel'?'xlsx':act);
   download(blob,name);
   if(write()&&state.archive&&!state.draft){
    const {category,related,label}=state.archive;
    status.textContent='Drive’a kaydediliyor…';
    try{await keepAttachment(category,related,label,new File([blob],name,{type:blob.type}),state.archive)}
    catch(e){throw Error('Dosya indirildi. Drive kopyası oluşturulamadı. '+e.message)}
    status.textContent='Drive’a kaydedildi.';return;
   }
  }
  status.textContent='';
 }catch(e){
  status.textContent=e.message||'Çıktı hazırlanamadı. Tekrar deneyin.';
 }finally{
  if(preview===state){paper.removeAttribute('aria-busy');buttons.forEach(b=>b.disabled=false)}
 }
}
const {rational,compare,invoiceFactor,matchLine,candidates:orderCandidates,evaluate:orderEvaluation}=window.FDEdmTracker.orderCheck;
async function compareInvoice({invoice,current}){
 const allowed=()=>valid()&&anaMenuModulErisimiVar('alisfiyat')&&current();
 if(!allowed())return;
 const host=comparison;
 host.innerHTML=`<header><h2 id="saCompareTitle">Sipariş kontrolü · ${esc(invoice.number)}</h2>${btn('exitCompare','Kapat')}</header><div class="sa-inner" aria-live="polite">Siparişler kontrol ediliyor…</div>`;
 host.showModal();const inner=$('.sa-inner',host),meta=invoice.metadata||{};
 try{
  if(!Array.isArray(meta.lines)||!meta.lines.length){inner.textContent='Bu faturada ayrıntılı satır verisi yok. Fiyat kontrolü yapılamadı.';return}
  const rows=await readRecords(true);
  if(!allowed()||!host.open||!inner.isConnected)return;
  const links=indexReferences(rows.values());
  const candidates=orderCandidates([...rows.values()].flatMap(r=>r.orders||[]),invoice);
  if(!candidates.length){inner.textContent='Bu firmaya ait, fatura tarihinde veya öncesinde verilmiş bir sipariş bulunamadı. Tedarikçi kartındaki VKN bilgisini kontrol edin.';return}
  const exact=candidates.length===1&&candidates[0].vendor.vkn&&invoice.supplier_vkn;
  const preferred=exact?candidates[0].id:orderEvaluation(invoice,candidates,links)?.preferred;
  inner.innerHTML=`<strong>${esc(meta.supplier)} · ${date(invoice.invoice_date)}</strong>
   <label>Sipariş<select name="compareOrder">${opt('','Sipariş seçin')}${candidates.map(o=>opt(o.id,date(o.date)+' · '+o.number+' · '+o.vendor.name+' · '+o.currency+(o.vendor.vkn&&invoice.supplier_vkn?'':' · Yalnız unvan eşleşti'),preferred||'')).join('')}</select></label>
   ${hint('KDV hariç net birim fiyatlar karşılaştırılır. Fark, fatura fiyatından sipariş fiyatı çıkarılarak hesaplanır.')}<div data-result></div>`;
  const target=$('[data-result]',inner),picker=$('select',inner);
  function render(){
   if(!allowed())return;
   const o=candidates.find(o=>o.id===picker.value);if(!o){target.replaceChildren();return}

   const source=String(invoice.supplier_vkn||'').trim();
   const verified=source&&source===String(o.vendor.vkn||'').trim();
   const refs=meta.lines.map(l=>verified?reference(source,l):null);
   const keys=refs.map(ref=>ref?refKey(source,ref):'');
   const savedId=i=>keys[i]?resolve(meta.lines[i],source,links):'';
   const map=meta.lines.map((l,i)=>matchLine(l,o,savedId(i))?.id||'');
   function linkUI(i,p){
    const ref=refs[i],prior=savedId(i);
    const saved=prior&&prior===p?.id?links.get(keys[i])?.mapping:null;
    const label=saved?.pairAsPiece?hint(pairLabel(p,saved)):'';
    if(!canLink())return prior?hint('Kayıtlı firma eşleştirmesi')+label:'';
    if(!ref)return hint(verified?'Fatura adı ve birimi gerekli.':'Eşleştirme için vergi numarası doğrulanmalı.');
    if(!p)return prior?hint('Kayıtlı ürün bu siparişte yok veya seçim kaldırıldı.'):'';
    if(prior===p.id)return badge('Eşleştirme kayıtlı','good')+label;
    const option=matchOption(p,ref);
    if(!option)return '';
    if(!option.pairAsPiece&&!prior&&matchLine(meta.lines[i],o)?.id===p.id&&meta.lines[i].review!==true)return '';
    return (option.pairAsPiece?hint(pairLabel(p,option)):'')+`<button class="sa-remember" type="button" data-remember="${i}">${prior?'Eşleştirmeyi değiştir':'Eşleştirmeyi kaydet'}</button>`;
   }

   target.innerHTML=table(['Fatura satırı','Sipariş ürünü','Sipariş birim','Fatura birim','Birim farkı','Satır farkı','Sonuç'],meta.lines.map((l,i)=>`<tr><td>${i+1} · ${esc(l.name)}<small>${esc(l.code)} · ${esc(l.quantity)} ${esc(refUnit(l))}</small></td>
    <td><select data-index="${i}" aria-label="${i+1}. satır sipariş ürünü">${opt('','Ürün seçin')}${o.lines.map(p=>opt(p.id,[p.code,p.name,p.size,p.unit].filter(Boolean).join(' · '),map[i])).join('')}</select><div class="sa-link-slot"></div></td><td></td><td></td><td></td><td></td><td></td></tr>`))+`<div data-summary></div>`;
   mobileLabels(target);
   function update(){
    if(!allowed())return;
    let higher=0,lower=0,ok=0;
    const quantities=new Map(),pairs=new Set();
    all('tbody tr',target).forEach((tr,i)=>{
     const l=meta.lines[i],p=o.lines.find(x=>x.id===map[i]);
     $('.sa-link-slot',tr).innerHTML=linkUI(i,p);
     const mapping=links.get(keys[i])?.mapping;
     const result=p?compare(l,p,meta,o,savedId(i),mapping):{issue:'Eşleştirme gerekli'};
     const {issue,actual,delta,amount,match}=result,c=tr.cells;
     const ratio=p&&invoiceFactor(p,l.unit,mapping),factor=ratio?Number(ratio.n)/Number(ratio.d):1;
     c[2].textContent=ratio?price(p.price*factor,o.currency)+(factor!==1||mapping?.pairAsPiece?' / '+refUnit(l):''):'—';
     c[3].textContent=issue?'—':price(actual,o.currency);
     const diff=n=>n===0?'0,00':Math.abs(n)<0.000001?(n<0?'−':'+')+'<0,000001':(n>0?'+':'')+num(n,2);
     c[4].textContent=issue?'—':diff(delta);c[5].textContent=issue?'—':diff(amount);
     const reason=issue==='Birim farklı veya eksik'&&refs[i]&&canLink()&&matchOption(p,refs[i])?.pairAsPiece?'Eşleştirmeyi kaydedin':issue;
     c[6].innerHTML=issue?badge(reason,'warn'):match?badge('Fiyat uygun'):delta>0?badge('Yüksek','bad'):badge('Düşük','dark');
     if(issue)return;
     if(match)ok++;else if(delta>0)higher++;else lower++;
     if(unit(l.unit)==='cift'&&unit(p.unit)==='adet')pairs.add(p.id);
     quantities.set(p.id,(quantities.get(p.id)||0)+Number(l.quantity)*factor);
    });
    const missing=meta.lines.length-higher-lower-ok;
    $('[data-summary]',target).innerHTML=`<p><strong>${ok} uygun · ${higher} yüksek · ${lower} düşük · ${missing} kontrol bekliyor</strong></p>`+
     o.lines.map(p=>{
      const qty=quantities.get(p.id);
      if(qty==null)return hint(p.name+' için doğrulanmış fatura satırı yok.');
      const u=pairs.has(p.id)?'çift':p.unit;
      return Math.abs(qty-p.qty)>0.0000001?hint(p.name+' miktarı bu faturada '+num(qty)+', siparişte '+num(p.qty)+' '+u+'. '+num(Math.abs(qty-p.qty))+' '+u+(qty>p.qty?' fazla.':' eksik. Kısmi teslimatı kontrol edin.')):hint(p.name+' · Miktar uygun · '+num(qty)+' '+u);
     }).join('');
   }

   const notice=document.createElement('p');notice.hidden=true;notice.setAttribute('role','status');
   target.prepend(notice);
   const active=()=>allowed()&&host.open&&notice.isConnected&&picker.value===o.id;
   target.onclick=async e=>{
    const button=e.target.closest('[data-remember]');
    if(!button||saving||!active()||!canLink())return;
    const i=Number(button.dataset.remember),ref=refs[i],p=o.lines.find(x=>x.id===map[i]);
    const option=ref&&matchOption(p,ref);
    if(!option)return;
    const prior=links.get(keys[i]);
    if(prior?.mapping.productId&&prior.mapping.productId!==p.id&&
       !confirm(`${o.vendor.name} · ${ref.name} bundan sonra “${description(p)}” ile eşleşsin mi?`))return;
    const supplier=o.vendor.name||meta.supplier||source;
    saving=true;inner.inert=true;notice.hidden=false;notice.className='sa-hint';notice.textContent='Eşleştirme kaydediliyor…';
    try{
     const row=await remember({...option,supplier},p.id,prior,active);
     if(!active())return;
     links.set(keys[i],row);
     keys.forEach((k,n)=>{
      if(k===keys[i]){
       map[n]=p.id;
       $('select[data-index="'+n+'"]',target).value=p.id;
      }
     });
     update();
     notice.className='sa-ok';notice.textContent=`${supplier} için kaydedildi. Sonraki faturalarda bu ürün otomatik seçilecek.`;
    }catch(err){
     if(active()){notice.className='sa-alert';notice.textContent=err.message||'Eşleştirme doğrulanamadı. Karşılaştırmayı tekrar açın.'}
    }finally{saving=false;inner.inert=false}
   };
   target.onchange=e=>{if(e.target.hasAttribute('data-index')){notice.hidden=true;map[Number(e.target.dataset.index)]=e.target.value;update()}};
   update();
  }
  picker.onchange=render;render();
 }catch(e){if(allowed()&&inner.isConnected)inner.textContent=e.message}
}

async function action(e){
 const button=e.target.closest('button[data-act]');if(!button||saving)return;
 const {act,id:key}=button.dataset;
 try{
  check();const obj=records.get(key);
  if(act==='files'&&loaded)return showFiles(tab==='study'?'prices':tab==='vendor'?'invoices':'orders');
  if(act==='openAttachment')return await openAttachment(obj);
  if(act==='copySheet'){
   check(true);const cat=$('[name=category]',modal).value,linked=cat==='orders'?orders().find(o=>o.id===key):obj;
   if(!linked||!fileOptions(cat).some(([id])=>id===key))throw Error('Kayıt bulunamadı.');
   saving=true;
   try{message('Kopya hazırlanıyor…');await archiveSaved([[cat,linked]]);updateFiles();message('Drive kopyası güncel.')}
   finally{saving=false}return;
  }
  if(act==='studyMenu')return toggleStudyMenu(button);
  closeStudyMenu(true);
  if(act==='close')return close();
  if(act==='back')return paper.close();
  if(['pdf','excel','png','print'].includes(act))return await exportDocument(act);
  if(act==='reload')return await reload();
  if(act==='tab'&&Object.hasOwn(window.fdPurchasePricePages,key)){
   if(anaMenuModulErisimiVar('alisfiyat'))await window.openSatinAlmaApp({section:key});
   return;
  }
  if(loading)return;
  if(!loaded&&act==='tab'&&Object.hasOwn(tabs,key)){tab=key;filter=search='';return reload()}
  if(!loaded)return;
  if(act==='tab'&&key==='vendor'&&priceAccess()){
   tab='vendor';search=filter='';await reload();return;
  }
  if(['firmCard','firmPast','firmBuy','firmStudy','firmOrder','supplierHistory'].includes(act)){
   const row=directory().find(r=>r.card.id===key);
   if(!row)throw Error('Firma bulunamadı. Listeyi yenileyin.');
   if(modal.open&&editor?.type==='vendor'){
    close();
    if(modal.open)return;
   }
   if(act==='firmCard')return vendorCard(row);
   if(act==='supplierHistory'){
    if(row.firm&&priceAccess()){
     if(modal.open)close(true);
     await window.openSatinAlmaApp({section:'alisfiyat',supplier:row.card.vkn});
    }
    return;
   }
   if(act==='firmPast'||act==='firmBuy')return firmPast(row.card);
   check(true);return setup(act==='firmStudy'?'study':'order',null,key);
  }
  switch(act){
   case 'reset': case 'tab': if(act==='tab'&&Object.hasOwn(tabs,key))tab=key;filter=search='';message();draw();break;
   case 'clear':selected.clear();drawRows();break;
   case 'new':if(key==='vendor'&&priceWrite())return vendorCard();check(true);if(['product','vendor'].includes(key))card(key);else setup(key);break;
   case 'edit':card(obj.kind,obj);break;
   case 'chooseCard':await chooseCard(obj);break;
   case 'aliases':if(priceAccess()&&obj?.kind==='product')card('product',obj,true);break;
   case 'pickRef':case 'unpickRef':case 'moreRef':case 'retryRef':await changePick(act,key);break;
   case 'moveRef': case 'clearRef':await editReference(button,obj);break;
   case 'history':history(obj);break;
   case 'loadPrices':await loadPrices(obj);break;
   case 'morePrices':morePrices();break;
   case 'toPricing':study(obj);break;
   case 'showRequests':
    if(dirty)throw Error('Önce girdiğiniz teklif fiyatlarını kaydedin.');
    if($('input[type=radio]:checked',modal)&&!confirm('Kaydedilmemiş sipariş seçimleri temizlenecek. Devam edilsin mi?'))return;
    requestList(obj);break;
   case 'requests':requestList(obj);break;
   case 'quoteOutput':comparePreview();break;
   case 'study':study(obj);break;
   case 'editStudy':
    check(true);
    if(modal.open&&dirty)throw Error('Önce girdiğiniz teklif fiyatlarını kaydedin.');
    setup('study',obj);break;
   case 'trashStudy': case 'restoreStudy':await trashStudy(obj,act==='restoreStudy');break;
   case 'order':orderDetail(key);break;
   case 'document':await documentPreview(true);break;
   case 'request':await documentPreview(false,Number(key));break;
   case 'removePhoto':check(true);if(!editor.uploading){editor.photo='';editor.upload=null;dirty=true;$('[data-photo]',modal).replaceChildren();$('input[name=photo]',modal).value=''}break;
   case 'clearAward':all('input[type=radio]',modal).forEach(el=>el.checked=false);refreshQuotes();break;
   case 'review':check(true);review();break;
  }
 }catch(err){fail(err)}
}
async function submitForm(e){
 e.preventDefault();if(saving||!editor)return;
 const f=e.target;
 try{
  check(editor.type!=='vendor'||!priceWrite());
  if(editor.uploading)throw Error('Fotoğrafın hazırlanmasını bekleyin.');
  saving=true;message('Kaydediliyor…');
  f.inert=true;
  if(paper.contains(f))await place(f);
  else if(editor.type==='vendor')await saveVendor(f);
  else if(editor.type==='files')await saveAttachment(f);
  else if(editor.type==='product')await saveCard(f);
  else if(editor.type==='setup')await create(f);
  else if(editor.type==='quote')await saveQuotes(f);
  else if(editor.type==='status')await changeStatus(f);
  else message();
 }catch(err){if(paper.open)paper.close();fail(err)}
 finally{saving=false;f.inert=false}
}
function init(){
 root=document.getElementById('fdSatinAlmaApp');modal=$('.sa-modal');paper=$('.sa-paper');comparison=document.getElementById('fdSaInvoice');
 invoiceTimer=setInterval(()=>checkIncoming(),30000);
 on(window,'focus',()=>checkIncoming());on(window,'online',()=>checkIncoming(true));
 on(root,'keydown',studyMenuKey);on(root,'click',action);on(root,'submit',submitForm);
 on(modal,'keydown',e=>{
  if(e.key==='Enter'&&e.target.hasAttribute('data-ref-search'))e.preventDefault();
 });
 on(root,'input',e=>{
  if(!valid())return;const el=e.target;
  if(el.name==='search'){search=el.value;drawRows();return}
  if(!modal.contains(el)||el.hasAttribute('data-transfer'))return;
  if(editor?.type==='files'){dirty=!!$('input[name=attachment]',modal)?.files.length;message();return}
  if(el.hasAttribute('data-ref-firm'))return;
  if(el.hasAttribute('data-ref-search')){editor.query=el.value;editor.limit=40;drawPicker(editor);return}
  if(editor.type==='product'&&['unit','packSize'].includes(el.name))drawPicker(editor);
  if(el.name==='picker'){all('[data-pick]',modal).forEach(tr=>tr.hidden=!tr.dataset.pick.includes(norm(el.value)));return}
  if(editor.type==='product'&&el.name==='unit')$('[data-pack-size]',modal).hidden=!isBox({unit:el.value});
  if(el.hasAttribute('data-all-basis')){
   if(!el.value){refreshQuotes();return;}
   for(const choice of all('[data-price-unit]',el.closest('tr')))choice.value=el.value;
  }
  if(el.type!=='radio'){dirty=true;message()}
  if(editor.type==='quote')refreshQuotes();
 });
 on(root,'change',async e=>{
  try{
   check();const el=e.target;
   if(el.hasAttribute('data-ref-firm')&&canLink())return await loadChoices(editor,el.value);
   if(el.name==='filter'){filter=el.value;drawRows()}
   if(el.dataset.product){
    if(el.checked)selected.add(el.dataset.product);else selected.delete(el.dataset.product);
    drawRows();
   }
   if(editor?.type==='files'&&el.name==='category')updateFiles(true);
   if(editor?.type==='files'&&['related','firm'].includes(el.name)){
    const input=el.form?.elements.attachment;
    if(input)input.value='';
    dirty=false;updateFiles();
   }
   if(el.name==='photo')await photo(el);
  }catch(err){fail(err)}
 });
 on(modal,'cancel',e=>{e.preventDefault();close()});
 on(paper,'cancel',e=>{if(saving)e.preventDefault()});
 on(paper,'close',()=>{if(!paper.open){preview=null;paper.removeAttribute("aria-busy");paper.replaceChildren()}});
 on(comparison,'cancel',e=>{if(saving)e.preventDefault()});
 on(comparison,'click',e=>{if(!saving&&e.target.closest('[data-act=exitCompare]'))comparison.close()});
 on(comparison,'close',()=>{if(!comparison.open)comparison.replaceChildren()});
}
return {
 init,
 async open(option){
  check();
  if(option?.invoice)return compareInvoice(option);
  if(Object.hasOwn(tabs,option?.section)&&tab!==option.section){tab=option.section;filter=search=''}
  window.personelModuluYetkiGorunumunuUygula?.(MOD);
  fdTumUygulamaAlanlariniGizle();root.style.display='block';anaMenuDonusButonunuGoster();
  const fresh=await reload();
  if(fresh&&tab==='vendor'&&priceAccess()&&option?.firmVkn&&root.getClientRects().length&&!modal.open){
   const row=directory().find(r=>r.firm&&r.card.vkn===option.firmVkn);
   if(row)vendorCard(row);else message('Firma artık listede görünmüyor.',true);
  }
  if(fresh&&option?.priceSource&&canLink()&&root.getClientRects().length&&!modal.open&&tab==='product')fromHistory(option.priceSource);
 },
 api:{},
 dispose(){
  clearInterval(invoiceTimer);invoiceRequest++;closeStudyMenu();disposed=true;editor?.disposeBills?.();editor?.preferences?.dispose();events.abort();for(const dlg of [paper,modal,comparison])if(dlg?.open)dlg.close();
  visiblePhotos?.disconnect();photoQueue.clear();imageCache.clear();pendingImages.clear();
  records.clear();selected.clear();editor=preview=null;
  const t=typeof fdAcikUygulamaSekmeleri!=='undefined'&&fdAcikUygulamaSekmeleri.find(x=>x.anahtar===MOD);
  if(t?.alanId==='fdSatinAlmaApp')t.alanId='';
 }
};
});
