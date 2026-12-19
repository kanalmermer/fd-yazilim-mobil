window.FDModules.define('cks',function(){

let fdCksWork;
let fdCksDisposed=false,tapuCksGenelAcik=false;
const fdCksInitial=fdCksContext(),fdCksListeners=[],fdCksTimers=new Set(),fdCksObservers=new Set(),fdCksUrls=new Set(),fdCksNodes=new Set();
function fdCksContext(){return JSON.stringify([fdCksDataContext(),anaMenuModulYetkisi('cks')])}
function fdCksValid(){return !fdCksDisposed&&fdCksInitial===fdCksContext()&&anaMenuModulErisimiVar('cks')}
function fdCksAssert(write=false){if(!fdCksValid())throw Error('Oturum değişti; ÇKS ekranını yeniden açın.');if(write&&!anaMenuModulYazmaYetkisiVar('cks'))throw Error('Bu modülde değişiklik yapma yetkiniz yok.')}
async function fdCksAwait(promise){fdCksAssert();const r=await promise;fdCksAssert();return r}
function fdCksListen(target,...args){target.addEventListener(...args);fdCksListeners.push([target,...args])}
function fdCksAppend(node){fdCksNodes.add(node);return document.body.appendChild(node)}
function setTimeout(fn,delay,...args){const id=window.setTimeout(()=>{fdCksTimers.delete(id);if(fdCksValid())fn(...args)},delay);fdCksTimers.add(id);return id}
class MutationObserver extends window.MutationObserver{constructor(fn){super((...args)=>{if(fdCksValid())fn(...args)});fdCksObservers.add(this)}}
const URL={createObjectURL(blob){const u=window.URL.createObjectURL(blob);fdCksUrls.add(u);return u},revokeObjectURL(u){fdCksUrls.delete(u);window.URL.revokeObjectURL(u)}};

let fdCksCiktiVerisi,cksParselDetayAc,cksListeyeDon,cksAktifParseleYeniKayit,cksFiltreDegisti,cksYilDegisti,cksFiltreTemizle,cksSayfaDegistir,cksSayfaBoyutuDegistir,cksTakipYenile,openCksTakipApp,cksYilBelgeSec,cksYilBelgeYukle,cksYilBelgeGoruntule,cksYilBelgeKapat,cksYilBelgeDriveAc,cksYilBelgeIndir,cksYilBelgeSil,cksBelgeSahipDegisti,fdCksSatirDahil,fdCksSatirTapuSec,fdCksTapuSecListele,fdCksTapuAta,fdCksPdfKontrolKapat,fdCksPdfOnayla,fdCksCokluKayitSec,fdCksCokluKayitDuzenle,fdCksCokluKayitSil,fdCksYetimPdfKayitlariniTemizle;
function tapuCksFiltreleriYenile(){
fdCksAssert(false);
const y=[...new Set(tapuCksKayitlari.map(x=>Number(x.yil)).filter(Boolean))].sort((a,b)=>b-a),sah=[...new Set(tapuCksKayitlari.map(x=>String(x.cksSahibi||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));const d=(id,l,ilk)=>{const s=document.getElementById(id);if(!s)return;const o=s.value;s.innerHTML='<option value="">'+ilk+'</option>'+l.map(v=>'<option value="'+tapuHtml(v)+'">'+tapuHtml(v)+'</option>').join('');if([...s.options].some(x=>x.value===o))s.value=o};d('tapuCksYilFiltre',y,'Tüm ÇKS yılları');d('tapuCksGenelYil',y,'Tüm yıllar');d('tapuCksGenelSahip',sah,'Tüm ÇKS sahipleri');const c=document.getElementById('tapuCksUstSayac');if(c)c.textContent=tapuCksKayitlari.length}
function tapuCksParseller(secili=''){
fdCksAssert(false);
const s=document.getElementById('tapuCksTapuSec'),l=tapuKayitlari.filter(t=>t.ada&&t.parsel&&!t.bagimsizBolum).sort((a,b)=>String(a.mahalle||'').localeCompare(String(b.mahalle||''),'tr')||String(a.ada||'').localeCompare(String(b.ada||''),undefined,{numeric:true})||String(a.parsel||'').localeCompare(String(b.parsel||''),undefined,{numeric:true}));s.innerHTML='<option value="">Tapu parselini seçin</option>'+l.map(t=>'<option value="'+tapuHtml(String(t.id))+'">'+tapuHtml(tapuCksEtiket(t))+'</option>').join('');s.value=String(secili||'')}
function fdCksDurumKaydi(c){return ['verilmeyecek','bekleniyor'].includes(c?.cksDurum)}
function fdCksKalici(c){return c?.cksDurum==='verilmeyecek'&&c?.cksKalici===true}
function fdCksDurumMetni(c){return c?.cksDurum==='verilmeyecek'?'ÇKS Verilmeyecek'+(fdCksKalici(c)?' · Süresiz':''):c?.urun}
function fdCksParselAnahtari(c){const t=tapuCksTapuBul(c.tapuId)||c;return tapuCksNorm([t.il,t.ilce,t.mahalle,fdCksAda(t.ada),t.parsel].join('|'))}
function fdCksDurumAlanlari(){fdCksAssert(true);const secim=document.getElementById('fdCksDurum').value,normal=secim==='kayitli',sure=document.getElementById('fdCksSure'),suresiz=secim==='verilmeyecek'&&sure.value==='suresiz',yil=document.getElementById('tapuCksYil');sure.closest('.tapu-form-group').style.display=secim==='verilmeyecek'?'':'none';sure.disabled=secim!=='verilmeyecek';yil.closest('.tapu-form-group').style.display=suresiz?'none':'';yil.disabled=suresiz;if(normal&&['cks verilmeyecek','cks verilmedi','hic cks verilmeyecek','cks verilmeyecek · suresiz'].includes(tapuCksNorm(document.getElementById('tapuCksUrun').value)))document.getElementById('tapuCksUrun').value='';for(const id of ['tapuCksUrun','tapuCksEken','tapuCksSahibi']){const el=document.getElementById(id);el.closest('.tapu-form-group').style.display=normal?'':'none';el.disabled=!normal;}}
function tapuCksFormuAc(tapuId='',id=''){
fdCksAssert(true);
if(!tapuYazabilir())return;const c=tapuCksKayitlari.find(x=>String(x.id)===String(id))||{};document.getElementById('tapuCksId').value=c.id||'';tapuCksParseller(tapuId||c.tapuId||'');document.getElementById('tapuCksYil').value=c.yil||new Date().getFullYear();document.getElementById('tapuCksUrun').value=c.urun||'';document.getElementById('tapuCksEken').value=fdCksEffectiveGrower(c,tapuCksTapuBul(c.tapuId));document.getElementById('tapuCksSahibi').value=c.cksSahibi||'';document.getElementById('tapuCksAciklama').value=c.aciklama||'';const durum=document.getElementById('fdCksDurum');durum.value=fdCksDurumKaydi(c)?c.cksDurum:'kayitli';const sure=document.getElementById('fdCksSure');sure.value=fdCksKalici(c)?'suresiz':'yillik';sure.onchange=fdCksDurumAlanlari;durum.onchange=fdCksDurumAlanlari;fdCksDurumAlanlari();document.getElementById('tapuCksFormBaslik').textContent=id?'ÇKS Kaydını Düzenle':'Yeni ÇKS Kaydı';document.getElementById('modalTapuCksKayit').style.display='flex'}
function tapuCksFormuKapat(){
fdCksAssert(false);
document.getElementById('modalTapuCksKayit').style.display='none'}
async function tapuCksKaydet(e){
try{
fdCksAssert(true);
e.preventDefault();const b=document.getElementById('tapuCksKaydetBtn'),tid=document.getElementById('tapuCksTapuSec').value,y=Number(document.getElementById('tapuCksYil').value),t=tapuCksTapuBul(tid);if(!t||(t.sirketId&&String(t.sirketId)!==String(activeUser.sirketId)))return alert('Tapu parselini seçin.');if(!(y>=2000&&y<=2100))return alert('Geçerli bir ÇKS yılı girin.');const secim=document.getElementById('fdCksDurum').value,sure=document.getElementById('fdCksSure').value;if(secim==='verilmeyecek'&&!['yillik','suresiz'].includes(sure))return alert('Geçerli bir süre seçin.');const durum=secim==='verilmeyecek'&&sure==='suresiz'?'kalici':secim;if(!['kayitli','verilmeyecek','bekleniyor'].includes(secim))return alert('Geçerli bir ÇKS durumu seçin.');const anahtar=fdCksParselAnahtari({tapuId:tid}),ayni=tapuCksKayitlari.filter(x=>Number(x.yil)===y&&fdCksParselAnahtari(x)===anahtar),gizliId=document.getElementById('tapuCksId').value,duzenlenen=tapuCksKayitlari.find(x=>String(x.id)===String(gizliId)),kaliciKayit=tapuCksKayitlari.find(x=>fdCksKalici(x)&&fdCksParselAnahtari(x)===anahtar);if(durum!=='kayitli'&&kaliciKayit&&String(kaliciKayit.id)!==String(gizliId))return alert('Bu parsel için kalıcı ÇKS kararı var. Listedeki ÇKS Verilmeyecek · Süresiz kaydını düzenleyin.');if(fdCksDurumKaydi(duzenlenen)&&(Number(duzenlenen.yil)!==y||fdCksParselAnahtari(duzenlenen)!==anahtar))return alert('Durum kaydının parseli ve yılı değiştirilemez. İlgili yıl ve parsel için yeni kayıt açın.');if(durum!=='kayitli'&&((duzenlenen&&!fdCksDurumKaydi(duzenlenen))||ayni.some(x=>!fdCksDurumKaydi(x))))return alert('Bu parselin seçilen yılda mevcut ÇKS kaydı var. Kayıt korunmuştur; verilmedi/verilmeyecek durumuna çevrilmedi.');const durumKaydi=ayni.find(fdCksDurumKaydi),id=gizliId||durumKaydi?.id||(durum==='kayitli'?tapuCksYeniId():'cks_durum_'+(durum==='kalici'?'kalici':y)+'_'+encodeURIComponent(anahtar).replace(/'/g,'%27')),eski=tapuCksKayitlari.find(x=>String(x.id)===String(id))||{};if(durum==='kayitli'&&fdCksDurumKaydi(eski)&&!document.getElementById('tapuCksUrun').value.trim())return alert('ÇKS kaydı için ürün/kullanım bilgisini girin. ÇKS henüz verilmediyse ÇKS Bekleniyor seçin.');const c={...eski,id,kayitTipi:'cks',tapuId:String(tid),eslesmeDurumu:'eslesti',ada:String(t.ada||''),parsel:String(t.parsel||''),il:String(t.il||''),ilce:String(t.ilce||''),mahalle:String(t.mahalle||''),malik:String(t.sahibi||''),toplamAlan:Number(t.toplamAlan||0),sahipOlunanAlan:Number(t.sahipOlunanAlan||0),hisseDurumu:String(t.hisseDurumu||''),yil:y,cksDurum:durum==='kalici'?'verilmeyecek':durum,cksKalici:durum==='kalici',urun:durum==='kalici'?'ÇKS Verilmeyecek · Süresiz':durum==='verilmeyecek'?'ÇKS Verilmeyecek':durum==='bekleniyor'?'ÇKS Verilmedi':document.getElementById('tapuCksUrun').value.trim().toLocaleUpperCase('tr-TR'),ekenNotu:durum==='kayitli'?document.getElementById('tapuCksEken').value.trim().toLocaleUpperCase('tr-TR'):'',cksSahibi:durum==='kayitli'?document.getElementById('tapuCksSahibi').value.trim().toLocaleUpperCase('tr-TR'):'',aciklama:document.getElementById('tapuCksAciklama').value.trim(),guncellemeTarihi:new Date().toISOString()};if(durum==='kayitli'&&c.ekenNotu!==fdCksEffectiveGrower(eski,t))c.ekenDuzenlemeTarihi=c.guncellemeTarihi;b.disabled=true;b.textContent='Kaydediliyor...';try{const{error}=await fdCksAwait(supabaseClient.from('portal_records').upsert({company_id:activeUser.sirketId,module:'taputakip',legacy_id:String(id),record_year:y,employee_legacy_id:null,data:c},{onConflict:'company_id,module,legacy_id'}));if(error)throw error;const i=tapuCksKayitlari.findIndex(x=>String(x.id)===String(id));if(i>=0)tapuCksKayitlari[i]=c;else tapuCksKayitlari.push(c);tapuCksFormuKapat();tapuCksFiltreleriYenile();if(document.getElementById('modalTapuDetay').style.display==='flex')tapuCksDetayCiz(fdTapuDetayKimligi());if(tapuCksGenelAcik)tapuCksGenelCiz();showToast?.('ÇKS kaydı kaydedildi.')}catch(error){
if(!fdCksValid())return;
alert('ÇKS kaydı kaydedilemedi: '+tapuHataMetni(error))}finally{
if(fdCksValid()){
b.disabled=false;b.textContent='Kaydet'
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
async function tapuCksSil(id){
try{
fdCksAssert(true);
if(!tapuYazabilir())return;const c=tapuCksKayitlari.find(x=>String(x.id)===String(id));if(!c||!confirm(c.yil+' yılı ÇKS kaydı silinsin mi?'))return;try{const{error}=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',activeUser.sirketId).eq('module','taputakip').eq('legacy_id',String(id)));if(error)throw error;tapuCksKayitlari=tapuCksKayitlari.filter(x=>String(x.id)!==String(id));tapuCksFiltreleriYenile();if(document.getElementById('modalTapuDetay').style.display==='flex')tapuCksDetayCiz(fdTapuDetayKimligi());if(tapuCksGenelAcik)tapuCksGenelCiz();showToast?.('ÇKS kaydı silindi.')}catch(error){
if(!fdCksValid())return;
alert('ÇKS kaydı silinemedi: '+tapuHataMetni(error))}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
function tapuCksGenelAc(){
fdCksAssert(false);
tapuCksGenelAcik=true;tapuCksFiltreleriYenile();tapuCksGenelCiz();document.getElementById('modalTapuCksGenel').style.display='flex'}
function tapuCksGenelKapat(){
fdCksAssert(false);
tapuCksGenelAcik=false;document.getElementById('modalTapuCksGenel').style.display='none'}
function tapuCksGenelCiz(){
fdCksAssert(false);
const q=tapuCksNorm(document.getElementById('tapuCksGenelArama')?.value),y=Number(document.getElementById('tapuCksGenelYil')?.value||0),s=document.getElementById('tapuCksGenelSahip')?.value||'',l=tapuCksKayitlari.filter(c=>(!y||Number(c.yil)===y)&&(!s||c.cksSahibi===s)&&(!q||tapuCksNorm([c.ada,c.parsel,c.ilce,c.mahalle,c.urun,c.ekenNotu,c.cksSahibi,c.malik].join(' ')).includes(q))).sort((a,b)=>Number(b.yil)-Number(a.yil)||String(a.mahalle||'').localeCompare(String(b.mahalle||''),'tr')||String(a.ada||'').localeCompare(String(b.ada||''),undefined,{numeric:true})||String(a.parsel||'').localeCompare(String(b.parsel||''),undefined,{numeric:true}));document.getElementById('tapuCksGenelGovde').innerHTML=l.length?l.map(c=>{const t=tapuCksTapuBul(c.tapuId),k=t?[t.mahalle,t.ilce].filter(Boolean).join(' / '):[c.mahalle,c.ilce].filter(Boolean).join(' / '),d=t?'<button style="all:unset;cursor:pointer;color:#15803d;font-weight:800" onclick="tapuCksGenelKapat();tapuDetayAc(\''+tapuHtml(String(t.id))+'\')">Tapuya bağlı</button>':'<span class="tapu-cks-eslesmedi">Eşleşme bekliyor</span>';return'<tr><td><strong>'+tapuHtml(c.ada||'-')+' / '+tapuHtml(c.parsel||'-')+'</strong><br><small>'+tapuHtml(t?.tasinmazNo||c.malik||'')+'</small></td><td>'+tapuHtml(k||'-')+'</td><td><span class="tapu-cks-yil">'+tapuHtml(c.yil)+'</span></td><td><strong>'+tapuHtml(fdCksDurumMetni(c)||'-')+'</strong></td><td>'+tapuHtml(c.ekenNotu||'-')+'</td><td>'+tapuHtml(c.cksSahibi||'-')+'</td><td>'+d+'</td><td>'+(tapuYazabilir()?'<button class="tapu-icon tapu-icon-edit" onclick="tapuCksFormuAc(\''+tapuHtml(String(c.tapuId||''))+'\',\''+tapuHtml(String(c.id))+'\')">✎</button><button class="tapu-icon tapu-icon-delete" onclick="tapuCksSil(\''+tapuHtml(String(c.id))+'\')">🗑</button>':'')+'</td></tr>'}).join(''):'<tr><td colspan="8" class="tapu-cks-empty">Filtreye uygun ÇKS kaydı bulunamadı.</td></tr>'}
function fdCksInitialize(){
(function(){
fdCksAssert(false);
const app=document.getElementById("cksTakipApp");app.style.display='none';let listed=false,listRequest=0,cksSeciliYil=0,cksSayfa=1,cksBoyut=50,cksAktifAnahtar='',cksAramaZamani=0,cksHizliVeri=null;
function cksHizliCalistir(fn){
fdCksAssert(false);
if(cksHizliVeri)return fn();
const tapular=new Map(tapuKayitlari.map(t=>[String(t.id),t])),anahtarlar=new WeakMap(),gecmis=new Map();
cksHizliVeri={tapular,anahtarlar,gecmis};
try{for(const c of tapuCksKayitlari){const k=anahtar(c);if(!gecmis.has(k))gecmis.set(k,[]);gecmis.get(k).push(c)}return fn()}finally{cksHizliVeri=null}
}
function cksTapuyuBul(id){return cksHizliVeri?cksHizliVeri.tapular.get(String(id)):tapuCksTapuBul(id)}
function cksSahipSecenekleri(gruplar){
const kur=(id,values,baslik)=>{const el=document.getElementById(id);if(!el)return;const onceki=el.value,m=new Map();for(const v of values){const ad=String(v||'').trim(),k=tapuCksNorm(ad);if(k&&!m.has(k))m.set(k,ad)}const html='<option value="">'+baslik+'</option>'+[...m].sort((a,b)=>a[1].localeCompare(b[1],'tr')).map(([k,ad])=>'<option value="'+esc(k)+'">'+esc(ad)+'</option>').join('');if(el.innerHTML!==html){el.innerHTML=html;if(m.has(onceki))el.value=onceki}};
kur('cksTapuSahibiFiltre',gruplar.map(g=>g.tapu?.sahibi||g.ornek.malik),'Tüm tapu sahipleri');
kur('cksEkenFiltre',gruplar.flatMap(g=>g.items.filter(c=>c.kayitTipi!=='cksBos'||!['Boşta','Yeni Alındı'].includes(c.ekenNotu)).map(c=>c.ekenNotu)),'Tüm kiralayanlar / ekenler');
kur('cksSahibiFiltre',gruplar.flatMap(g=>g.items.map(c=>c.cksSahibi)),'Tüm ÇKS sahipleri');
}
function esc(v){
if(!cksHizliVeri)fdCksAssert(false);
return tapuHtml(v)}function anahtar(c){
if(!cksHizliVeri)fdCksAssert(false);
if(cksHizliVeri?.anahtarlar.has(c))return cksHizliVeri.anahtarlar.get(c);const t=cksTapuyuBul(c.tapuId),x=t||c,k='s:'+tapuCksNorm([x.il,x.ilce,x.mahalle,fdCksAda(x.ada),x.parsel].join('|'));cksHizliVeri?.anahtarlar.set(c,k);return k}function kayitlar(key){
if(!cksHizliVeri)fdCksAssert(false);
if(!cksHizliVeri)return cksHizliCalistir(()=>kayitlar(key));return(cksHizliVeri.gecmis.get(key)||[]).map(c=>fdCksDurumKaydi(c)?{...c,urun:fdCksDurumMetni(c)}:c)}function grup(cListe){
if(!cksHizliVeri)fdCksAssert(false);
const m=new Map();cListe.forEach(c=>{const k=anahtar(c);if(!m.has(k))m.set(k,{key:k,items:[]});m.get(k).items.push(c)});return[...m.values()].map(g=>{g.tapu=cksTapuyuBul(g.items.find(x=>x.tapuId)?.tapuId);g.ornek=g.items[0];return g})}function birlesik(items,alan){
if(!cksHizliVeri)fdCksAssert(false);
const m=new Map();items.map(x=>String(x[alan]||'').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean).forEach(v=>{const k=tapuCksNorm(v);if(!m.has(k))m.set(k,v)});return[...m.values()]}function cksTarimsalTapuMu(t){
if(!cksHizliVeri)fdCksAssert(false);
return!t?.bagimsizBolum&&!!String(t?.parsel||'').trim()&&/tarla|arazi|bahce|bag|zeytinlik|cayir|tarim|sera|findik|fistik/.test(tapuCksNorm(t?.nitelik||''))}function seciliYilKayitlari(){
if(!cksHizliVeri)fdCksAssert(false);
const yilKayitlari=tapuCksKayitlari.filter(c=>Number(c.yil)===Number(cksSeciliYil)),gercek=yilKayitlari.filter(c=>!fdCksDurumKaydi(c)),varOlan=new Set(gercek.map(anahtar));for(const c of [...tapuCksKayitlari.filter(fdCksKalici),...yilKayitlari.filter(fdCksDurumKaydi)]){const k=anahtar(c);if(!varOlan.has(k)){gercek.push(c.cksDurum==='bekleniyor'?{...c,kayitTipi:'cksBos',urun:'ÇKS Verilmedi'}:fdCksKalici(c)?{...c,yil:Number(cksSeciliYil),urun:fdCksDurumMetni(c)}:c);varOlan.add(k)}}const sonuc=[...gercek];tapuKayitlari.filter(cksTarimsalTapuMu).forEach(t=>{const yMatch=String(t.alisTarihi||'').match(/\b(20\d{2})\b/),alisYili=yMatch?Number(yMatch[1]):0,yeni=alisYili&&alisYili>=Number(cksSeciliYil)-1,gecici={id:'',kayitTipi:'cksBos',cksDurum:'verilmedi',tapuId:String(t.id||''),ada:fdCksAda(t.ada),parsel:String(t.parsel||''),il:String(t.il||''),ilce:String(t.ilce||''),mahalle:String(t.mahalle||''),malik:String(t.sahibi||''),toplamAlan:Number(t.toplamAlan||0),sahipOlunanAlan:Number(t.sahipOlunanAlan||0),hisseDurumu:String(t.hisseDurumu||''),yil:Number(cksSeciliYil),urun:'ÇKS Verilmedi',ekenNotu:yeni?'Yeni Alındı':'Boşta',cksSahibi:'',aciklama:''},k=anahtar(gecici);if(!varOlan.has(k)){sonuc.push(gecici);varOlan.add(k)}});
const applied=fdCksWorkYears().get(cksSeciliYil)?.growers;if(applied){for(const row of tapuCksKayitlari){if(row.tapuId&&cksTapuyuBul(row.tapuId))continue;const k=anahtar(row);if(varOlan.has(k)||!applied[fdCksWorkKey(row)])continue;sonuc.push({...row,id:'',kayitTipi:'cksBos',yil:cksSeciliYil,urun:'ÇKS Verilmedi',cksSahibi:'',ekenNotu:''});varOlan.add(k)}}return sonuc.map(c=>({...c,ekenNotu:fdCksEffectiveGrower(c,cksTapuyuBul(c.tapuId))}))}function yillariKur(){
fdCksAssert(false);
const bu=new Date().getFullYear(),onceki=Number(document.getElementById('cksYil')?.value||cksSeciliYil||0),y=[...new Set([bu+1,bu,...tapuCksKayitlari.map(x=>Number(x.yil)).filter(Boolean),...(window.fdTapuTumSatirlari||[]).filter(x=>x?.data?.kayitTipi==='cksEkimDeseni').map(x=>Number(x.data.yil)).filter(Boolean)])].sort((a,b)=>b-a);for(const year of fdCksWorkYears().keys())if(!y.includes(year))y.push(year);y.sort((a,b)=>b-a);cksSeciliYil=y.includes(onceki)?onceki:bu;const s=document.getElementById('cksYil');s.innerHTML=y.map(v=>'<option value="'+v+'">'+v+' yılı</option>').join('');s.value=String(cksSeciliYil)}function stats(){
if(!cksHizliVeri)fdCksAssert(false);
const l=seciliYilKayitlari(),g=grup(l),alan=g.reduce((t,x)=>t+Number(x.tapu?.sahipOlunanAlan??x.ornek.sahipOlunanAlan??0),0),urun=new Set(l.filter(x=>x.kayitTipi!=='cksBos'&&!fdCksDurumKaydi(x)).map(x=>String(x.urun||'').trim()).filter(Boolean)).size,es=g.filter(x=>!x.tapu).length;document.getElementById('cksStats').innerHTML=[['Seçili Yıl',cksSeciliYil],['Parsel',g.length],['ÇKS Kaydı',l.filter(x=>x.kayitTipi!=='cksBos'&&!fdCksDurumKaydi(x)).length],['Toplam Alan',tapuAlan(alan)+' m²'],['Ürün / Kullanım',urun+(es?' · '+es+' eşleşmemiş':'')]].map(x=>'<div class="cks-stat"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('')}function filtreliGruplar(){
if(!cksHizliVeri)fdCksAssert(false);
const gruplar=grup(seciliYilKayitlari());cksSahipSecenekleri(gruplar);const q=tapuCksNorm(document.getElementById('cksArama')?.value||''),durum=document.getElementById('cksDurumFiltre')?.value||'',tapuSahibi=document.getElementById('cksTapuSahibiFiltre')?.value||'',cksSahibi=document.getElementById('cksSahibiFiltre')?.value||'';const renter=document.getElementById('cksEkenFiltre').value;return gruplar.filter(g=>{if(renter&&!g.items.some(c=>tapuCksNorm(c.ekenNotu)===renter))return false;if(tapuSahibi&&tapuCksNorm(g.tapu?.sahibi||g.ornek.malik)!==tapuSahibi)return false;if(cksSahibi&&!g.items.some(c=>tapuCksNorm(c.cksSahibi)===cksSahibi))return false;const verilmedi=g.items.every(x=>x.kayitTipi==='cksBos');if(durum==='verilmedi'&&!verilmedi)return false;const verilmeyecek=g.items.every(x=>x.cksDurum==='verilmeyecek');if(durum==='kayitli'&&(verilmedi||verilmeyecek))return false;if(durum==='verilmeyecek'&&!verilmeyecek)return false;return!q||tapuCksNorm([g.ornek.ada,g.ornek.parsel,g.ornek.il,g.ornek.ilce,g.ornek.mahalle,g.tapu?.sahibi,g.ornek.malik,...birlesik(g.items,'urun'),...birlesik(g.items,'ekenNotu'),...birlesik(g.items,'cksSahibi')].join(' ')).includes(q)}).sort((a,b)=>String(a.ornek.ada||'').localeCompare(String(b.ornek.ada||''),undefined,{numeric:true})||String(a.ornek.parsel||'').localeCompare(String(b.ornek.parsel||''),undefined,{numeric:true})||String(a.ornek.mahalle||'').localeCompare(String(b.ornek.mahalle||''),'tr'))}function ciz(){if(!listed)return;return cksHizliCalistir(cksListeCiz)}function cksListeCiz(){
if(!cksHizliVeri)fdCksAssert(false);
stats();const l=filtreliGruplar(),sayfa=Math.max(1,Math.ceil(l.length/cksBoyut));cksSayfa=Math.min(cksSayfa,sayfa);const bas=(cksSayfa-1)*cksBoyut,parca=l.slice(bas,bas+cksBoyut),body=document.getElementById('cksListeGovde');body.innerHTML=parca.length?parca.map(g=>{const c=g.ornek,t=g.tapu,gecmis=kayitlar(g.key).length,kod=encodeURIComponent(g.key).replace(/'/g,'%27'),urun=birlesik(g.items,'urun'),eken=birlesik(g.items,'ekenNotu'),sahip=birlesik(g.items,'cksSahibi');return'<tr><td><button class="cks-parsel-link" onclick="cksParselDetayAc(\''+kod+'\')">'+esc(c.ada||'-')+' / '+esc(c.parsel||'-')+'</button><br><small class="cks-muted">'+esc(t?.tasinmazNo||'')+'</small></td><td class="cks-location">'+fdCksLocation([c.mahalle,c.ilce,c.il].filter(Boolean).slice(0,2).join(' / ')||'-',t?.parselSorguUrl,[c.ada||'0',c.parsel].join(' / '))+'</td><td>'+esc(t?.sahibi||c.malik||'-')+'</td><td>'+esc(tapuAlan(t?.sahipOlunanAlan??c.sahipOlunanAlan))+' m²</td><td><div class="cks-stack">'+(urun.length?urun.map(x=>'<span class="cks-product">'+esc(x)+'</span>').join(''):'-')+'</div></td><td><div class="cks-stack">'+(eken.length?eken.map(x=>'<span>'+esc(x)+'</span>').join(''):'-')+'</div></td><td><div class="cks-stack">'+(sahip.length?sahip.map(x=>'<span>'+esc(x)+'</span>').join(''):'-')+'</div></td><td><button class="cks-parsel-link" onclick="cksParselDetayAc(\''+kod+'\')">'+gecmis+' yıl/kayıt →</button></td><td>'+(tapuYazabilir()?g.items.map(x=>'<button class="cks-icon-btn edit" title="Düzenle" onclick="tapuCksFormuAc(\''+esc(String(x.tapuId||''))+'\',\''+esc(String(x.id))+'\')">✎</button>').join(''):'')+'</td></tr>'}).join(''):'<tr><td colspan="9" class="cks-empty">Bu yıl için filtreye uygun kayıt yok.</td></tr>';document.getElementById('cksListeBilgi').textContent=l.length?`${l.length} parselden ${bas+1}-${Math.min(bas+cksBoyut,l.length)} arası gösteriliyor`:'Kayıt bulunamadı';document.getElementById('cksSayfaBilgi').textContent=cksSayfa+' / '+sayfa;document.getElementById('cksOncekiBtn').disabled=cksSayfa<=1;document.getElementById('cksSonrakiBtn').disabled=cksSayfa>=sayfa;document.getElementById('cksYeniKayitBtn').style.display=tapuYazabilir()?'inline-flex':'none'}function detay(key){
fdCksAssert(false);
cksAktifAnahtar=key;const raw=kayitlar(key),t=tapuCksTapuBul(raw.find(x=>x.tapuId)?.tapuId)||tapuKayitlari.find(t=>anahtar({...t,tapuId:t.id})===key),l=fdCksGrowerHistory(t||raw[0],raw).sort((a,b)=>Number(b.yil)-Number(a.yil)||String(b.id).localeCompare(String(a.id))),c=l[0]||t;if(!c)return;document.getElementById('cksListePanel').style.display='none';document.getElementById('cksDetayPanel').style.display='block';document.getElementById('cksDetayBaslik').innerHTML='<h3>'+esc(c.ada||'-')+' / '+esc(c.parsel||'-')+' Parsel</h3><p>'+esc([c.mahalle,c.ilce,c.il].filter(Boolean).join(' / '))+' · '+l.length+' geçmiş kayıt</p>';document.getElementById('cksDetayOzet').innerHTML=[['Tapu Sahibi',t?.sahibi||c.malik||'-'],['Taşınmaz No',t?.tasinmazNo||'-'],['Sahip Olunan Alan',tapuAlan(t?.sahipOlunanAlan??c.sahipOlunanAlan)+' m²'],['Hisse',t?.hisseDurumu||c.hisseDurumu||'-']].map(x=>'<div class="cks-detail-card"><span>'+x[0]+'</span><strong>'+esc(x[1])+'</strong></div>').join('');document.getElementById('cksDetayGovde').innerHTML=l.map(x=>'<tr><td><span class="cks-year">'+(fdCksKalici(x)?'Tüm yıllar':esc(x.yil))+'</span></td><td class="cks-product">'+esc(fdCksDurumMetni(x)||'-')+'</td><td>'+esc(x.ekenNotu||'-')+'</td><td>'+esc(x.cksSahibi||'-')+'</td><td>'+esc(t?.sahibi||x.malik||'-')+'</td><td>'+esc(tapuAlan(t?.sahipOlunanAlan??x.sahipOlunanAlan))+' m²</td><td class="cks-note">'+esc(x.aciklama||'-')+'</td><td>'+(tapuYazabilir()&&!x.yalnizEken?'<button class="cks-icon-btn edit" title="Düzenle" onclick="tapuCksFormuAc(\''+esc(String(x.tapuId||''))+'\',\''+esc(String(x.id))+'\')">✎</button><button class="cks-icon-btn delete" title="Sil" onclick="tapuCksSil(\''+esc(String(x.id))+'\')">🗑</button>':'')+'</td></tr>').join('')||'<tr><td colspan="8" class="cks-empty">Bu parsel için geçmiş ÇKS kaydı yok.</td></tr>';const b=document.getElementById('cksDetayYeniBtn');b.style.display=tapuYazabilir()?'inline-flex':'none';b.disabled=!t}fdCksCiktiVerisi=function(){fdCksAssert(false);return cksHizliCalistir(()=>{
fdCksAssert(false);
const sayilar=new Map();for(const c of tapuCksKayitlari){const k=anahtar(c);sayilar.set(k,(sayilar.get(k)||0)+1)}return{yil:cksSeciliYil,gruplar:(listed?filtreliGruplar():[]).map(g=>({...g,gecmisSayisi:sayilar.get(g.key)||0})),detayAnahtari:cksAktifAnahtar,detayKayitlari:cksAktifAnahtar?fdCksGrowerHistory(tapuKayitlari.find(t=>anahtar({...t,tapuId:t.id})===cksAktifAnahtar)||kayitlar(cksAktifAnahtar)[0],kayitlar(cksAktifAnahtar)).slice().sort((a,b)=>Number(b.yil)-Number(a.yil)||String(b.id).localeCompare(String(a.id))):[]}})};cksParselDetayAc=function(k){
fdCksAssert(false);
detay(decodeURIComponent(k))};cksListeyeDon=function(){
fdCksAssert(false);
cksAktifAnahtar='';if(fdCksWork?.back())return;document.getElementById('cksDetayPanel').style.display='none';document.getElementById('cksListePanel').style.display='block';ciz()};cksAktifParseleYeniKayit=function(){
fdCksAssert(true);
const l=kayitlar(cksAktifAnahtar),t=tapuCksTapuBul(l.find(x=>x.tapuId)?.tapuId);if(t)tapuCksFormuAc(t.id)};cksFiltreDegisti=function(gecikmeli=false){
fdCksAssert(false);
window.clearTimeout(cksAramaZamani);fdCksTimers.delete(cksAramaZamani);cksSayfa=1;if(gecikmeli){cksAramaZamani=setTimeout(ciz,180);return}ciz()};cksYilDegisti=function(){
fdCksAssert(false);
window.clearTimeout(cksAramaZamani);fdCksTimers.delete(cksAramaZamani);cksSeciliYil=Number(document.getElementById('cksYil').value);cksSayfa=1;cksListeyeDon()};cksFiltreTemizle=function(){
fdCksAssert(false);
window.clearTimeout(cksAramaZamani);fdCksTimers.delete(cksAramaZamani);for(const id of ['cksArama','cksDurumFiltre','cksTapuSahibiFiltre','cksSahibiFiltre','cksEkenFiltre']){const el=document.getElementById(id);if(el)el.value=''}cksSayfa=1;ciz()};cksSayfaDegistir=function(n){
fdCksAssert(false);
cksSayfa+=n;ciz()};cksSayfaBoyutuDegistir=function(){
fdCksAssert(false);
cksBoyut=Number(document.getElementById('cksSayfaBoyutu').value)||50;cksSayfa=1;ciz()};cksTakipYenile=async function(){
try{
fdCksAssert(false);
const request=++listRequest;showGlobalOverlay?.('ÇKS kayıtları yenileniyor','Güncel kayıtlar alınıyor...');try{await fdCksAwait(fdCksReadTitles(true));if(request!==listRequest||app.dataset.cksPage!=='list')return;listed=true;app.dataset.listed='yes';yillariKur();cksListeyeDon()}catch(e){if(fdCksValid())showToast?.('ÇKS kayıtları alınamadı: '+tapuHataMetni(e),'error');throw e}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};openCksTakipApp=async function(){
try{
fdCksAssert(false);
if(!anaMenuModulErisimiVar('cks'))return showToast('Bu modül bu kullanıcı için görünür değil.','warning');personelModuluYetkiGorunumunuUygula('cks');fdTumUygulamaAlanlariniGizle();document.getElementById('cksTakipApp').style.display='block';++listRequest;listed=false;app.dataset.listed='no';fdCksWork?.reset();cksSeciliYil=new Date().getFullYear();const initialYear=document.getElementById('cksYil');initialYear.replaceChildren(new Option(String(cksSeciliYil+1),String(cksSeciliYil+1)),new Option(String(cksSeciliYil),String(cksSeciliYil)));initialYear.value=String(cksSeciliYil);cksSayfa=1;document.getElementById('cksStats').replaceChildren();document.getElementById('cksListeGovde').innerHTML='<tr><td colspan="9" class="cks-empty">Kayıtları görmek için Listele’ye basın.</td></tr>';document.getElementById('cksArama').value='';cksListeyeDon();
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};/* Title-owned toolbar override moved to the lazy title module. *//* Title-owned toolbar override moved to the lazy title module. */tapuCksArayuzunuKur();const eskiKaydet=tapuCksKaydet;tapuCksKaydet=async function(e){
try{
fdCksAssert(true);
await fdCksAwait(eskiKaydet(e));if(document.getElementById('cksTakipApp').style.display!=='none'){ciz();if(cksAktifAnahtar)detay(cksAktifAnahtar)}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};const eskiSil=tapuCksSil;tapuCksSil=async function(id){
try{
fdCksAssert(true);
await fdCksAwait(eskiSil(id));if(document.getElementById('cksTakipApp').style.display!=='none'){if(cksAktifAnahtar&&kayitlar(cksAktifAnahtar).length)detay(cksAktifAnahtar);else cksListeyeDon()}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};anaMenuModulKartlariniUygula();fdSekmeSisteminiKur()})();

(function(){
fdCksAssert(false);
/* Shared Tapu-card CKS history component. *//* Shared Tapu-card CKS history component. *//* Shared Tapu-card CKS history component. */function secimAlanlariniKur(){
fdCksAssert(false);
const select=document.getElementById('tapuCksTapuSec');if(select&&!document.getElementById('tapuCksTapuAra')){const wrap=document.createElement('div');wrap.className='tapu-cks-search-wrap';const input=document.createElement('input');input.id='tapuCksTapuAra';input.className='tapu-field';input.type='search';input.required=true;input.setAttribute('list','tapuCksTapuDatalist');input.placeholder='Ada, parsel, mahalle, malik veya taşınmaz no yazın...';input.autocomplete='off';input.oninput=()=>{const m=(input._cksSecenekler||[]).find(x=>x.etiket===input.value);select.value=m?.id||''};const liste=document.createElement('datalist');liste.id='tapuCksTapuDatalist';wrap.append(input,liste);select.parentElement.insertBefore(wrap,select);select.style.display='none';select.required=false;const yardim=document.createElement('small');yardim.className='tapu-cks-search-help';yardim.textContent='Yazmaya başlayın ve çıkan listeden parseli seçin.';wrap.appendChild(yardim)}const urun=document.getElementById('tapuCksUrun'),sahip=document.getElementById('tapuCksSahibi');if(urun&&!document.getElementById('tapuCksUrunListe')){const d=document.createElement('datalist');d.id='tapuCksUrunListe';urun.setAttribute('list',d.id);urun.after(d)}if(sahip&&!document.getElementById('tapuCksSahipListe')){const d=document.createElement('datalist');d.id='tapuCksSahipListe';sahip.setAttribute('list',d.id);sahip.after(d)}}function gecmisOnerileriYenile(){
fdCksAssert(false);
const doldur=(id,alan)=>{const d=document.getElementById(id);if(!d)return;const l=[...new Set(tapuCksKayitlari.map(x=>String(x[alan]||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));d.innerHTML=l.map(x=>'<option value="'+tapuHtml(x)+'"></option>').join('')};doldur('tapuCksUrunListe','urun');doldur('tapuCksSahipListe','cksSahibi')}secimAlanlariniKur();const parsellerEski=tapuCksParseller;tapuCksParseller=function(secili=''){
fdCksAssert(false);
secimAlanlariniKur();const select=document.getElementById('tapuCksTapuSec'),input=document.getElementById('tapuCksTapuAra'),d=document.getElementById('tapuCksTapuDatalist'),l=tapuKayitlari.filter(t=>t.ada&&t.parsel&&!t.bagimsizBolum).sort((a,b)=>String(a.mahalle||'').localeCompare(String(b.mahalle||''),'tr')||String(a.ada||'').localeCompare(String(b.ada||''),undefined,{numeric:true})||String(a.parsel||'').localeCompare(String(b.parsel||''),undefined,{numeric:true})),o=l.map(t=>({id:String(t.id),etiket:tapuCksEtiket(t)+(t.tasinmazNo?' · No: '+t.tasinmazNo:'')}));select.innerHTML='<option value=""></option>'+o.map(x=>'<option value="'+tapuHtml(x.id)+'">'+tapuHtml(x.etiket)+'</option>').join('');d.innerHTML=o.map(x=>'<option value="'+tapuHtml(x.etiket)+'"></option>').join('');input._cksSecenekler=o;select.value=String(secili||'');input.value=o.find(x=>x.id===String(secili||''))?.etiket||'';gecmisOnerileriYenile()};const formEski=tapuCksFormuAc;tapuCksFormuAc=function(tapuId='',id=''){
fdCksAssert(true);
const r=formEski(tapuId,id);setTimeout(()=>{secimAlanlariniKur();gecmisOnerileriYenile();const s=document.getElementById('tapuCksTapuSec'),i=document.getElementById('tapuCksTapuAra');if(i&&s?.value){const o=(i._cksSecenekler||[]).find(x=>x.id===String(s.value));if(o)i.value=o.etiket}i?.focus()},0);return r};const kaydetV127=tapuCksKaydet;tapuCksKaydet=async function(e){
try{
fdCksAssert(true);
await fdCksAwait(kaydetV127(e));gecmisOnerileriYenile()
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}})();

(function(){
fdCksAssert(false);
function duzelt(){
fdCksAssert(false);
document.querySelectorAll('#cksListeGovde tr').forEach(tr=>{const td=tr.children[1];if(!td||td.dataset.konumSade||td.querySelector('[data-parcel-map]'))return;const p=td.textContent.split('/').map(x=>x.trim()).filter(Boolean);if(p.length>2)td.textContent=p.slice(0,2).join(' / ');td.dataset.konumSade='1'})}const g=document.getElementById('cksListeGovde');if(g)new MutationObserver(duzelt).observe(g,{childList:true});duzelt()})();

(function(){
fdCksAssert(false);
let belgeler=[];const bar=document.getElementById('cksYilBelgeBar');const input=document.getElementById('cksYilBelgeInput');input.onchange=()=>cksYilBelgeYukle(input.files?.[0]);const modal=document.getElementById("modalCksYilBelge");modal.style.cssText='display:none;z-index:10035';let onizlemeYil=0;function yil(){
fdCksAssert(false);
return Number(document.getElementById('cksYil')?.value||new Date().getFullYear())}function bul(y=yil()){
fdCksAssert(false);
return belgeler.find(x=>Number(x.yil)===Number(y))}async function yukle(){
try{
fdCksAssert(false);
const data=Array.isArray(window.fdTapuTumSatirlari)?window.fdTapuTumSatirlari:[];belgeler=data.filter(x=>x?.data?.kayitTipi==='cksBelge').map(x=>({...x.data,id:String(x.data.id||x.legacy_id)}));yilSecenekleri();ciz()
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}function yilSecenekleri(){
fdCksAssert(false);
const s=document.getElementById('cksYil');if(!s)return;const mevcut=new Set([...s.options].map(x=>Number(x.value))),ek=[new Date().getFullYear(),...belgeler.map(x=>Number(x.yil))].filter(Boolean);ek.forEach(y=>{if(!mevcut.has(y)){const o=document.createElement('option');o.value=String(y);o.textContent=y+' yılı';s.appendChild(o)}});[...s.options].sort((a,b)=>Number(b.value)-Number(a.value)).forEach(o=>s.appendChild(o))}function ciz(){
fdCksAssert(false);
const y=yil(),b=bul(y),yaz=tapuYazabilir();bar.innerHTML='<div class="cks-year-doc-main"><span class="cks-year-doc-icon">PDF</span><div class="cks-year-doc-text"><strong>'+y+' ÇKS Belgesi</strong><small>'+(b?.dosya?.ad?tapuHtml(b.dosya.ad):'Bu yıl için henüz PDF yüklenmedi.')+'</small></div></div><div class="cks-year-doc-actions">'+(b?'<button class="cks-doc-btn cks-doc-view" title="Görüntüle" aria-label="Görüntüle" onclick="cksYilBelgeGoruntule('+y+')">👁</button><button class="cks-doc-btn cks-doc-download" title="İndir" aria-label="İndir" onclick="cksYilBelgeIndir('+y+')">⬇</button>'+(yaz?'<button class="cks-doc-btn cks-doc-replace" title="Belgeyi değiştir" aria-label="Belgeyi değiştir" onclick="cksYilBelgeSec('+y+')">✎</button><button class="cks-doc-btn cks-doc-delete" title="Belgeyi sil" aria-label="Belgeyi sil" onclick="cksYilBelgeSil('+y+')">🗑</button>':''):(yaz?'<button class="cks-doc-btn cks-doc-upload" onclick="cksYilBelgeSec('+y+')">＋ PDF Yükle</button>':''))+'</div>'}cksYilBelgeSec=function(y){
fdCksAssert(true);
document.getElementById('cksYil').value=String(y);input.value='';input.click()};cksYilBelgeYukle=async function(dosya){
try{
fdCksAssert(true);
if(!dosya)return;if(dosya.type!=='application/pdf'&&!String(dosya.name).toLowerCase().endsWith('.pdf'))return alert('Yalnızca PDF dosyası yükleyebilirsiniz.');const max=ayarSayisi('pdfAzamiMb',10);if(dosya.size>max*1024*1024)return alert('PDF en fazla '+max+' MB olabilir.');const y=yil(),eski=bul(y),butonAlan=bar.querySelector('.cks-year-doc-actions');butonAlan.innerHTML='<div id="cksBelgeIlerleme" class="cks-doc-progress" style="--p:10%"><span>Yükleniyor %10</span></div>';try{const base64=await fdCksAwait(dosyayiBase64Oku(dosya)),p=document.getElementById('cksBelgeIlerleme');p.style.setProperty('--p','45%');p.querySelector('span').textContent='Yükleniyor %45';const ad='CKS_'+y+'_BELGESI.pdf',d=await fdCksAwait(fdYazilimDrivePdfYukle(base64,ad,eski?.dosya?.id||'','ÇKS TAKİP'));p.style.setProperty('--p','85%');p.querySelector('span').textContent='Kaydediliyor %85';const kayit={id:'cks_belge_'+y,kayitTipi:'cksBelge',yil:y,dosya:{id:d.id,url:d.url,ad:d.ad||ad,mimeType:'application/pdf'},guncellemeTarihi:new Date().toISOString()},{error}=await fdCksAwait(supabaseClient.from('portal_records').upsert({company_id:activeUser.sirketId,module:'taputakip',legacy_id:kayit.id,record_year:y,employee_legacy_id:null,data:kayit},{onConflict:'company_id,module,legacy_id'}));if(error)throw error;const i=belgeler.findIndex(x=>Number(x.yil)===y);if(i>=0)belgeler[i]=kayit;else belgeler.push(kayit);p.style.setProperty('--p','100%');p.querySelector('span').textContent='Tamamlandı %100';setTimeout(ciz,350);showToast?.(y+' ÇKS belgesi kaydedildi.')}catch(e){
if(!fdCksValid())return;
console.error(e);ciz();alert('ÇKS belgesi yüklenemedi: '+(e.message||e))}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};cksYilBelgeGoruntule=function(y=yil()){
fdCksAssert(false);
const b=bul(y);if(!b?.dosya?.id)return;onizlemeYil=Number(y);document.getElementById('cksBelgeModalBaslik').textContent=y+' ÇKS Belgesi';document.getElementById('cksBelgeFrame').src='https:\x2f\x2fdrive.google.com/file/d/'+encodeURIComponent(b.dosya.id)+'/preview';modal.style.display='flex'};cksYilBelgeKapat=function(){
fdCksAssert(false);
document.getElementById('cksBelgeFrame').src='about:blank';modal.style.display='none';onizlemeYil=0};cksYilBelgeDriveAc=function(){
fdCksAssert(false);
const b=bul(onizlemeYil||yil());if(b?.dosya?.url)window.open(b.dosya.url,'_blank','noopener');else if(b?.dosya?.id)window.open('https:\x2f\x2fdrive.google.com/open?id='+encodeURIComponent(b.dosya.id),'_blank','noopener')};cksYilBelgeIndir=async function(y=onizlemeYil||yil()){
try{
fdCksAssert(false);
const b=bul(y);if(!b?.dosya?.id)return;showGlobalOverlay?.('ÇKS belgesi indiriliyor',y+' yılı PDF hazırlanıyor...');try{const d=await fdCksAwait(fdYazilimDriveDosyaIndir(b.dosya.id,'ÇKS TAKİP')),blob=new Blob([base64DizisineCevir(d.base64)],{type:'application/pdf'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=d.ad||b.dosya.ad||('CKS_'+y+'_BELGESI.pdf');fdCksAppend(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(e){
if(!fdCksValid())return;
alert('Belge indirilemedi: '+(e.message||e))}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};cksYilBelgeSil=async function(y=yil()){
try{
fdCksAssert(true);
const b=bul(y);if(!b||!confirm(y+' yılı ÇKS belgesi tamamen silinsin mi?'))return;showGlobalOverlay?.('ÇKS belgesi siliniyor',y+' yılı belgesi kaldırılıyor...');try{const{error}=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',activeUser.sirketId).eq('module','taputakip').eq('legacy_id',String(b.id)));if(error)throw error;try{await fdCksAwait(fdYazilimDrivePdfSil(b.dosya?.id||''))}catch(e){
if(!fdCksValid())return;
console.warn(e)}belgeler=belgeler.filter(x=>Number(x.yil)!==Number(y));ciz();showToast?.(y+' ÇKS belgesi silindi.')}catch(e){
if(!fdCksValid())return;
alert('Belge silinemedi: '+(e.message||e))}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};const yilEski=cksYilDegisti;cksYilDegisti=function(){
fdCksAssert(false);
const r=yilEski.apply(this,arguments);ciz();return r};const yenileEski=cksTakipYenile;cksTakipYenile=async function(){
try{
fdCksAssert(false);
const r=await fdCksAwait(yenileEski.apply(this,arguments));await fdCksAwait(yukle());return r
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};ciz()})();

(function(){
fdCksAssert(false);
let kisiBelgeleri=[],seciliSahip='',kisiOnizleme=null;/* Shared Tapu-card CKS history component. *//* Shared Tapu-card CKS history component. */const bar=document.getElementById('cksYilBelgeBar'),input=document.getElementById('cksYilBelgeInput'),modal=document.getElementById('modalCksYilBelge');function yil(){
fdCksAssert(false);
return Number(document.getElementById('cksYil')?.value||new Date().getFullYear())}function norm(v){
fdCksAssert(false);
return tapuCksNorm(v)}function belgeBul(y,s){
fdCksAssert(false);
return kisiBelgeleri.find(x=>Number(x.yil)===Number(y)&&norm(x.cksSahibi||'')===norm(s||''))}function sahipListesi(y){
fdCksAssert(false);
const tum=[...tapuCksKayitlari.filter(x=>Number(x.yil)===Number(y)).map(x=>x.cksSahibi),...kisiBelgeleri.filter(x=>Number(x.yil)===Number(y)).map(x=>x.cksSahibi)].map(x=>String(x||'').trim()).filter(Boolean);if(!tum.length)tum.push(...tapuCksKayitlari.map(x=>x.cksSahibi).map(x=>String(x||'').trim()).filter(Boolean));const m=new Map();tum.forEach(x=>{if(!m.has(norm(x)))m.set(norm(x),x)});return[...m.values()].sort((a,b)=>a.localeCompare(b,'tr'))}function eskiAdsizVar(y){
fdCksAssert(false);
return kisiBelgeleri.some(x=>Number(x.yil)===Number(y)&&!String(x.cksSahibi||'').trim())}function secimiDuzelt(y){
fdCksAssert(false);
const l=sahipListesi(y);if(seciliSahip&&!l.some(x=>norm(x)===norm(seciliSahip)))seciliSahip='';if(!seciliSahip&&l.length)seciliSahip=l[0];return l}async function belgeleriYukle(){
try{
fdCksAssert(false);
const data=Array.isArray(window.fdTapuTumSatirlari)?window.fdTapuTumSatirlari:[];kisiBelgeleri=data.filter(x=>x?.data?.kayitTipi==='cksBelge').map(x=>({...x.data,id:String(x.data.id||x.legacy_id)}));ciz()
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}function ciz(){
fdCksAssert(false);
if(!bar)return;const y=yil(),belgeYillari=[...document.getElementById('cksYil').options].map(o=>'<option value="'+tapuHtml(o.value)+'"'+(Number(o.value)===y?' selected':'')+'>'+tapuHtml(o.textContent)+'</option>').join(''),liste=secimiDuzelt(y),adsiz=eskiAdsizVar(y),b=belgeBul(y,seciliSahip),yaz=tapuYazabilir(),secenek=(adsiz?'<option value=""'+(!seciliSahip?' selected':'')+'>Sahibi belirtilmemiş (eski belge)</option>':'')+liste.map(x=>'<option value="'+tapuHtml(x)+'"'+(norm(x)===norm(seciliSahip)?' selected':'')+'>'+tapuHtml(x)+'</option>').join('');bar.innerHTML='<div class="cks-year-doc-main"><span class="cks-year-doc-icon">PDF</span><div class="cks-year-doc-text"><strong>'+y+' ÇKS Belgesi</strong><small>'+(b?.dosya?.ad?tapuHtml(b.dosya.ad):(seciliSahip?tapuHtml(seciliSahip)+' için PDF yüklenmedi.':'Önce ÇKS sahibini seçin.'))+'</small></div></div><div class="cks-year-doc-year"><label for="cksBelgeYil">Belge yılı</label><select id="cksBelgeYil" class="cks-field">'+belgeYillari+'</select></div><div class="cks-year-doc-owner"><label for="cksBelgeSahip">ÇKS sahibi</label><select id="cksBelgeSahip" class="cks-field cks-owner-select" onchange="cksBelgeSahipDegisti(this.value)"><option value=""'+(!adsiz&&!seciliSahip?' selected':'')+'>Kişi seçin</option>'+secenek+'</select></div><div class="cks-year-doc-actions">'+(b?'<button class="cks-doc-btn cks-doc-view" title="Görüntüle" aria-label="Görüntüle" onclick="cksYilBelgeGoruntule()">👁</button><button class="cks-doc-btn cks-doc-download" title="İndir" aria-label="İndir" onclick="cksYilBelgeIndir()">⬇</button>'+(yaz&&seciliSahip?'<button class="cks-doc-btn cks-doc-replace" title="Belgeyi değiştir" aria-label="Belgeyi değiştir" onclick="cksYilBelgeSec()">✎</button>':'')+(yaz?'<button class="cks-doc-btn cks-doc-delete" title="Belgeyi sil" aria-label="Belgeyi sil" onclick="cksYilBelgeSil()">🗑</button>':''):(yaz&&seciliSahip?'<button class="cks-doc-btn cks-doc-upload" onclick="cksYilBelgeSec()">＋ PDF Yükle</button>':''))+'</div>'}cksBelgeSahipDegisti=function(v){
fdCksAssert(false);
seciliSahip=String(v||'');ciz()};cksYilBelgeSec=function(){
fdCksAssert(true);
const y=yil();if(!seciliSahip)return alert('Önce ÇKS sahibini seçin.');input.value='';input.dataset.yil=String(y);input.dataset.sahip=seciliSahip;input.click()};input.onchange=()=>cksYilBelgeYukle(input.files?.[0],Number(input.dataset.yil||yil()),input.dataset.sahip||seciliSahip);function dosyaAnahtari(v){
fdCksAssert(false);
return tapuCksNorm(v).replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').toUpperCase().slice(0,80)||'KISI'}cksYilBelgeYukle=async function(dosya,y=yil(),s=seciliSahip){
try{
fdCksAssert(true);
if(!dosya)return;if(!s)return alert('ÇKS sahibini seçin.');if(dosya.type!=='application/pdf'&&!String(dosya.name).toLowerCase().endsWith('.pdf'))return alert('Yalnızca PDF dosyası yükleyebilirsiniz.');const max=ayarSayisi('pdfAzamiMb',10);if(dosya.size>max*1024*1024)return alert('PDF en fazla '+max+' MB olabilir.');const eski=belgeBul(y,s),aks=bar.querySelector('.cks-year-doc-actions');aks.innerHTML='<div id="cksBelgeIlerleme" class="cks-doc-progress" style="--p:10%"><span>Yükleniyor %10</span></div>';try{const base64=await fdCksAwait(dosyayiBase64Oku(dosya)),p=document.getElementById('cksBelgeIlerleme');p.style.setProperty('--p','45%');p.querySelector('span').textContent='Yükleniyor %45';const anahtar=dosyaAnahtari(s),ad='CKS_'+y+'_'+anahtar+'_BELGESI.pdf',d=await fdCksAwait(fdYazilimDrivePdfYukle(base64,ad,eski?.dosya?.id||'','ÇKS TAKİP'));p.style.setProperty('--p','85%');p.querySelector('span').textContent='Kaydediliyor %85';const kayit={id:'cks_belge_'+y+'_'+anahtar.toLowerCase(),kayitTipi:'cksBelge',yil:Number(y),cksSahibi:String(s),dosya:{id:d.id,url:d.url,ad:d.ad||ad,mimeType:'application/pdf'},guncellemeTarihi:new Date().toISOString()},{error}=await fdCksAwait(supabaseClient.from('portal_records').upsert({company_id:activeUser.sirketId,module:'taputakip',legacy_id:kayit.id,record_year:Number(y),employee_legacy_id:null,data:kayit},{onConflict:'company_id,module,legacy_id'}));if(error)throw error;const i=kisiBelgeleri.findIndex(x=>Number(x.yil)===Number(y)&&norm(x.cksSahibi)===norm(s));if(i>=0)kisiBelgeleri[i]=kayit;else kisiBelgeleri.push(kayit);p.style.setProperty('--p','100%');p.querySelector('span').textContent='Tamamlandı %100';setTimeout(ciz,350);showToast?.(y+' '+s+' ÇKS belgesi kaydedildi.')}catch(e){
if(!fdCksValid())return;
console.error(e);ciz();alert('ÇKS belgesi yüklenemedi: '+(e.message||e))}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};cksYilBelgeGoruntule=function(){
fdCksAssert(false);
const b=belgeBul(yil(),seciliSahip);if(!b?.dosya?.id)return;kisiOnizleme=b;document.getElementById('cksBelgeModalBaslik').textContent=b.yil+' · '+(b.cksSahibi||'ÇKS')+' Belgesi';document.getElementById('cksBelgeFrame').src='https:\x2f\x2fdrive.google.com/file/d/'+encodeURIComponent(b.dosya.id)+'/preview';modal.style.display='flex'};cksYilBelgeKapat=function(){
fdCksAssert(false);
document.getElementById('cksBelgeFrame').src='about:blank';modal.style.display='none';kisiOnizleme=null};cksYilBelgeDriveAc=function(){
fdCksAssert(false);
const b=kisiOnizleme||belgeBul(yil(),seciliSahip);if(b?.dosya?.url)window.open(b.dosya.url,'_blank','noopener');else if(b?.dosya?.id)window.open('https:\x2f\x2fdrive.google.com/open?id='+encodeURIComponent(b.dosya.id),'_blank','noopener')};cksYilBelgeIndir=async function(){
try{
fdCksAssert(false);
const b=kisiOnizleme||belgeBul(yil(),seciliSahip);if(!b?.dosya?.id)return;showGlobalOverlay?.('ÇKS belgesi indiriliyor',(b.cksSahibi||b.yil)+' PDF hazırlanıyor...');try{const d=await fdCksAwait(fdYazilimDriveDosyaIndir(b.dosya.id,'ÇKS TAKİP')),blob=new Blob([base64DizisineCevir(d.base64)],{type:'application/pdf'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=d.ad||b.dosya.ad||('CKS_'+b.yil+'_'+dosyaAnahtari(b.cksSahibi)+'_BELGESI.pdf');fdCksAppend(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(e){
if(!fdCksValid())return;
alert('Belge indirilemedi: '+(e.message||e))}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};cksYilBelgeSil=async function(){
try{
fdCksAssert(true);
const b=belgeBul(yil(),seciliSahip);if(!b||!confirm(b.yil+' · '+(b.cksSahibi||'Sahibi belirtilmemiş')+'\n'+(b.dosya?.ad||'ÇKS belgesi')+'\n\nBu belge silinsin mi?'))return;showGlobalOverlay?.('ÇKS belgesi siliniyor',(b.cksSahibi||b.yil)+' belgesi kaldırılıyor...');try{const{error}=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',activeUser.sirketId).eq('module','taputakip').eq('legacy_id',String(b.id)));if(error)throw error;try{await fdCksAwait(fdYazilimDrivePdfSil(b.dosya?.id||''))}catch(e){
if(!fdCksValid())return;
console.warn(e)}kisiBelgeleri=kisiBelgeleri.filter(x=>String(x.id)!==String(b.id));ciz();showToast?.('ÇKS belgesi silindi.')}catch(e){
if(!fdCksValid())return;
alert('Belge silinemedi: '+(e.message||e))}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};fdCksListen(bar,'change',event=>{if(event.target.id!=='cksBelgeYil')return;fdCksAssert();const target=document.getElementById('cksYil'),value=String(event.target.value);if(![...target.options].some(o=>o.value===value))return;target.value=value;target.dispatchEvent(new Event('change',{bubbles:true}))});const yilDegisEski=cksYilDegisti;cksYilDegisti=function(){
fdCksAssert(false);
seciliSahip='';const r=yilDegisEski.apply(this,arguments);ciz();return r};const yenileV129=cksTakipYenile;cksTakipYenile=async function(){
try{
fdCksAssert(false);
const r=await fdCksAwait(yenileV129.apply(this,arguments));await fdCksAwait(belgeleriYukle());return r
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};ciz()})();


(function(){
fdCksAssert(false);

    const oncekiCksBelgeYukle=cksYilBelgeYukle;
    let aktarim=null,secimSatiri=-1;
    function esc(v){
fdCksAssert(false);
return typeof tapuHtml==='function'?tapuHtml(v):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
    function norm(v){
fdCksAssert(false);
return typeof tapuCksNorm==='function'?tapuCksNorm(v):String(v||'').toLocaleLowerCase('tr-TR').replace(/[^a-z0-9çğıöşü]+/gi,' ').trim()}
    function tarimsalTapular(){
fdCksAssert(false);
return tapuKayitlari.filter(t=>/tarla|arazi|bahce|bag|zeytinlik|cayir|tarim|sera|findik|fistik/.test(norm(t.nitelik||'')))}
    function kisiAnahtari(v){
fdCksAssert(false);
return norm(v).replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,80)||'kisi'}
    function sayi(v){
fdCksAssert(false);
const s=String(v||'').trim().replace(/\s/g,'').replace(',','.');const n=Number(s);return Number.isFinite(n)?n:0}
    function pdfSatirlariniGrupla(items){
fdCksAssert(false);
const sirali=items.filter(x=>String(x.str||'').trim()).map(x=>({s:String(x.str).trim(),x:Number(x.transform?.[4]||0),y:Number(x.transform?.[5]||0)})).sort((a,b)=>b.y-a.y||a.x-b.x),satirlar=[];sirali.forEach(it=>{let s=satirlar[satirlar.length-1];if(!s||Math.abs(s.y-it.y)>1.8){s={y:it.y,items:[]};satirlar.push(s)}s.items.push(it)});satirlar.forEach(s=>s.items.sort((a,b)=>a.x-b.x));return satirlar}
    function satirMetni(s){
fdCksAssert(false);
return s.items.map(x=>x.s).join(' ').replace(/\s+/g,' ').trim()}
    function baslangicNo(s){
fdCksAssert(false);
const no=s.items.find(x=>x.x<55&&/^\d{1,3}$/.test(x.s)),tapu=s.items.some(x=>x.x>=55&&x.x<88&&norm(x.s)==='tapu');return no&&tapu?Number(no.s):0}
    function sutun(block,min,max){
fdCksAssert(false);
return block.flatMap(s=>s.items.filter(x=>x.x>=min&&x.x<max)).map(x=>x.s).join(' ').replace(/\s+/g,' ').trim()}
    function urunTemizle(v){
fdCksAssert(false);
return String(v||'').replace(/\s*\/\s*/g,' ').replace(/\bMUHTEL[İI]F\b/gi,'').replace(/\s+/g,' ').trim().toLocaleUpperCase('tr-TR')}
    function konumAyir(v){
fdCksAssert(false);
const p=String(v||'').split('/').map(x=>x.trim()).filter(Boolean);return{il:p[0]||'',ilce:p[1]||'',mahalle:p.slice(2).join(' / ')||''}}
    function belgeSahibiniBul(metinler){
fdCksAssert(false);

        function adayTemizle(v){
fdCksAssert(false);

            const ad=String(v||'').replace(/^[\s:;,.\-]+/u,'').replace(/\s+(?:Doğum|Baba|Ana|Yerleşim|Adres|İkamet|Telefon|Veriliş|Vergi|ÇKS).*$/iu,'').replace(/\s+/g,' ').trim();
            const harf=ad.match(/\p{L}/gu)||[];
            return harf.length>=3?ad.toLocaleUpperCase('tr-TR'):'';
        }
        for(let i=0;i<metinler.length;i++){
            const satir=String(metinler[i]||''),n=norm(satir);
            if(!n.includes('adi soyadi'))continue;
            const m=satir.match(/Ad.\s*Soyad.\s*:?\s*(.*)$/iu),ad=adayTemizle(m?.[1]);
            if(ad)return ad;
        }
        for(let i=0;i<metinler.length;i++){
            const satir=String(metinler[i]||''),n=norm(satir);
            if(!n.includes('isletme adi'))continue;
            const m=satir.match(/İşletme\s+Ad.\s*:?\s*(.*)$/iu);
            let ad=adayTemizle(m?.[1]);
            if(!ad)ad=adayTemizle(metinler[i+1]);
            if(ad)return ad;
        }
        for(const satir0 of metinler){
            const satir=String(satir0||''),n=norm(satir),konum=n.indexOf(' isimli ciftci');
            if(konum<0)continue;
            const isimli=satir.search(/\s+isimli\b/iu),ad=adayTemizle(isimli>0?satir.slice(0,isimli):'');
            if(ad)return ad;
        }
        return'';
    }
    function belgeSahibiUyusuyor(secili,belgedeki){
fdCksAssert(false);
const a=norm(secili),b=norm(belgedeki);if(!a||!b)return false;if(a===b)return true;const ak=a.split(/\s+/).filter(Boolean),bk=b.split(/\s+/).filter(Boolean);if(ak.length<2||bk.length<2)return false;return b.startsWith(a+' ')||a.startsWith(b+' ')}
    async function cksPdfOku(dosya){
try{
fdCksAssert(false);

        if(typeof pdfjsLib==='undefined')throw new Error('PDF okuma bileşeni yüklenemedi. Sayfayı yenileyip tekrar deneyin.');
        if(pdfjsLib.GlobalWorkerOptions&&!pdfjsLib.GlobalWorkerOptions.workerSrc)pdfjsLib.GlobalWorkerOptions.workerSrc='https:\x2f\x2fcdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const pdf=await fdCksAwait(pdfjsLib.getDocument({data:new Uint8Array(await fdCksAwait(dosya.arrayBuffer()))}).promise),tumMetin=[],kayitlar=[];
        for(let p=1;p<=pdf.numPages;p++){
            const page=await fdCksAwait(pdf.getPage(p)),content=await fdCksAwait(page.getTextContent()),satirlar=pdfSatirlariniGrupla(content.items);tumMetin.push(...satirlar.map(satirMetni));
            const baslar=[];satirlar.forEach((s,i)=>{const no=baslangicNo(s);if(no)baslar.push({i,no,y:s.y})});
            baslar.forEach((b,bi)=>{const sonraki=baslar[bi+1]?.i??satirlar.length,block=satirlar.slice(b.i,sonraki).filter(s=>b.y-s.y<=24),ap=sutun(block,88,123).match(/([^\s/]+)\s*\/\s*([^\s/]+)/);if(!ap)return;const konum=konumAyir(sutun(block,385,435));kayitlar.push({sayfa:p,siraNo:b.no,ada:ap[1],parsel:ap[2],tapuAlaniDa:sayi(sutun(block,123,160)),tasarrufAlaniDa:sayi(sutun(block,160,196)),kullanilanAlanDa:sayi(sutun(block,196,232)),urun:urunTemizle(sutun(block,232,282)),suluKuru:sutun(block,329,354).replace(/\s+/g,' ').trim(),mulkiyet:sutun(block,354,385).replace(/\s+/g,' ').trim(),...konum})});
        }
        const tamam=tumMetin.join('\n'),ym=tamam.match(/\b(20\d{2})\s+Üretim\s+Yılı/iu)||norm(tamam).match(/\b(20\d{2})\s+uretim\s+yili/);return{yil:ym?Number(ym[1]):0,sahip:belgeSahibiniBul(tumMetin),kayitlar};
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
    function tapuEsle(k){
fdCksAssert(false);
let aday=tarimsalTapular().filter(t=>fdCksAdaEsit(t.ada,k.ada)&&norm(t.parsel)===norm(k.parsel));if(aday.length>1&&k.ilce){const a=aday.filter(t=>norm(t.ilce)===norm(k.ilce));if(a.length)aday=a}if(aday.length>1&&k.mahalle){const a=aday.filter(t=>norm(t.mahalle)===norm(k.mahalle));if(a.length)aday=a}if(aday.length>1&&k.tapuAlaniDa){const hedef=k.tapuAlaniDa*1000,a=aday.filter(t=>Math.abs(Number(t.toplamAlan||0)-hedef)<=5);if(a.length)aday=a}return{tapu:aday.length===1?aday[0]:null,durum:aday.length===1?'Eşleşti':(aday.length?'Birden fazla tapu bulundu':'Tapu bulunamadı'),adaySayisi:aday.length}}
    function oncekiYilBilgisi(t,y){
fdCksAssert(false);
if(!t)return{yil:Number(y)-1,ekenNotu:'',aciklama:''};const oncekiYil=Number(y)-1,liste=tapuCksKayitlari.filter(x=>Number(x.yil)===oncekiYil&&(String(x.tapuId||'')===String(t.id)||(fdCksAdaEsit(x.ada,t.ada)&&norm(x.parsel)===norm(t.parsel)&&norm(x.ilce)===norm(t.ilce)&&norm(x.mahalle)===norm(t.mahalle)))).sort((a,b)=>String(b.guncellemeTarihi||'').localeCompare(String(a.guncellemeTarihi||''))),eken=liste.find(x=>String(x.ekenNotu||'').trim()),acik=liste.find(x=>String(x.aciklama||'').trim()&&norm(x.kaynak||'')!==norm('ÇKS PDF'))||liste.find(x=>String(x.aciklama||'').trim());return{yil:oncekiYil,ekenNotu:fdCksEffectiveGrower(eken||{yil:oncekiYil},t),aciklama:String(acik?.aciklama||'')}}
    function modalleriKur(){
fdCksAssert(false);
if(document.getElementById('fdCksPdfKontrolModal'))return;const m=document.createElement('div');m.id='fdCksPdfKontrolModal';m.className='modal-overlay';m.style.zIndex='10060';m.innerHTML='<div class="modal-card fd-cks-review-card"><div class="modal-header"><h3>🌾 ÇKS Belgesi Kontrolü</h3><button class="modal-close" onclick="fdCksPdfKontrolKapat()">✕</button></div><div class="modal-body fd-cks-review-body"><div id="fdCksPdfOzet" class="fd-cks-review-summary"></div><div class="fd-cks-review-table-wrap"><table class="fd-cks-review-table"><thead><tr><th>Al</th><th>Sıra</th><th>Ada / Parsel</th><th>Konum</th><th>Ürün / Alan</th><th>Önceki Yıl Bilgisi</th><th>Tapu Eşleşmesi</th></tr></thead><tbody id="fdCksPdfGovde"></tbody></table></div><div class="fd-cks-review-footer"><span id="fdCksPdfNot" class="fd-cks-review-note"></span><div class="fd-cks-review-actions"><button class="fd-cks-cancel" onclick="fdCksPdfKontrolKapat()">Vazgeç</button><button id="fdCksPdfKaydetBtn" class="fd-cks-save" onclick="fdCksPdfOnayla()">Onayla ve Kaydet</button></div></div></div></div>';fdCksAppend(m);const s=document.createElement('div');s.id='fdCksTapuSecModal';s.className='modal-overlay';s.style.zIndex='10061';s.innerHTML='<div class="modal-card fd-cks-picker-card"><div class="modal-header"><h3>Tapu Parselini Seç</h3><button class="modal-close" onclick="modalKapat(\'fdCksTapuSecModal\')">✕</button></div><div class="modal-body"><input id="fdCksTapuAra" class="fd-cks-picker-search" type="search" placeholder="Ada, parsel, mahalle veya tapu sahibi ara..." oninput="fdCksTapuSecListele()"><div id="fdCksTapuSecListe" class="fd-cks-picker-list"></div></div></div>';fdCksAppend(s)}
    function kontrolCiz(){
fdCksAssert(false);
if(!aktarim)return;modalleriKur();const eslesen=aktarim.satirlar.filter(x=>x.tapu).length,secilen=aktarim.satirlar.filter(x=>x.dahil&&x.tapu).length,eksik=aktarim.satirlar.length-eslesen;document.getElementById('fdCksPdfOzet').innerHTML='<strong>'+esc(aktarim.sahip)+' · '+aktarim.yil+'</strong>'+(norm(aktarim.sahip)!==norm(aktarim.belgeSahibi)?'<span class="fd-cks-badge info" title="Belgedeki resmi unvan">Belge: '+esc(aktarim.belgeSahibi)+'</span>':'')+'<span class="fd-cks-badge info">'+aktarim.satirlar.length+' PDF satırı</span><span class="fd-cks-badge ok">'+eslesen+' tapu eşleşti</span>'+(eksik?'<span class="fd-cks-badge warn">'+eksik+' kontrol bekliyor</span>':'');document.getElementById('fdCksPdfGovde').innerHTML=aktarim.satirlar.map((r,i)=>'<tr data-ok="'+(r.tapu?'1':'0')+'"><td><input type="checkbox" '+(r.dahil&&r.tapu?'checked':'')+' '+(!r.tapu?'disabled':'')+' onchange="fdCksSatirDahil('+i+',this.checked)"></td><td>'+r.siraNo+'</td><td class="fd-cks-parcel">'+esc(r.ada)+' / '+esc(r.parsel)+'</td><td class="fd-cks-location">'+esc([r.mahalle,r.ilce].filter(Boolean).join(' / ')||'-')+'</td><td class="fd-cks-product"><strong>'+esc(r.urun||'-')+'</strong><small>'+Number(r.kullanilanAlanDa||0).toLocaleString('tr-TR',{maximumFractionDigits:3})+' da</small></td><td class="fd-cks-prev"><span>'+esc(r.onceki?.ekenNotu||'-')+'</span><small title="'+esc(r.onceki?.aciklama||'')+'">'+esc(r.onceki?.aciklama||'-')+'</small></td><td><div class="fd-cks-match"><span class="fd-cks-match-label '+(r.tapu?'ok':'warn')+'" title="'+esc(r.tapu?tapuCksEtiket(r.tapu):r.durum)+'">'+esc(r.tapu?tapuCksEtiket(r.tapu):r.durum)+'</span><button class="fd-cks-pick" title="Tapuyu seç veya değiştir" onclick="fdCksSatirTapuSec('+i+')">✎</button></div></td></tr>').join('');document.getElementById('fdCksPdfNot').textContent=eksik?eksik+' satır eşleşmedi. Tapu seçilmezse bu satırlar kaydedilmeyecek.':'Tüm satırlar tapu listesiyle eşleşti. Kontrol edip onaylayabilirsiniz.';const btn=document.getElementById('fdCksPdfKaydetBtn');btn.disabled=!secilen;btn.textContent=secilen+' Kaydı Onayla ve Kaydet';document.getElementById('fdCksPdfKontrolModal').style.display='flex'}
    fdCksSatirDahil=function(i,v){
fdCksAssert(false);
if(aktarim?.satirlar[i])aktarim.satirlar[i].dahil=!!v;kontrolCiz()};
    fdCksSatirTapuSec=function(i){
fdCksAssert(false);
if(!aktarim?.satirlar[i])return;secimSatiri=i;modalleriKur();document.getElementById('fdCksTapuAra').value=[aktarim.satirlar[i].ada,aktarim.satirlar[i].parsel].join(' / ');document.getElementById('fdCksTapuSecModal').style.display='flex';fdCksTapuSecListele()};
    fdCksTapuSecListele=function(){
fdCksAssert(false);
const q=norm(document.getElementById('fdCksTapuAra')?.value||''),liste=tarimsalTapular().filter(t=>!q||norm([t.ada,t.parsel,t.mahalle,t.ilce,t.sahibi,t.nitelik].join(' ')).includes(q.replace(/\s*\/\s*/g,' '))).slice(0,80);document.getElementById('fdCksTapuSecListe').innerHTML=liste.map(t=>'<button class="fd-cks-picker-item" onclick="fdCksTapuAta(\''+esc(String(t.id).replace(/'/g,"\\'"))+'\')"><span><strong>'+esc((t.ada||'-')+' / '+(t.parsel||'-')+' · '+(t.mahalle||'-'))+'</strong><small>'+esc([t.ilce,t.sahibi,t.nitelik].filter(Boolean).join(' · '))+'</small></span><b>Seç</b></button>').join('')||'<div class="dashboard-empty">Uygun tarla bulunamadı.</div>'};
    fdCksTapuAta=function(id){
fdCksAssert(false);
const r=aktarim?.satirlar[secimSatiri],t=tapuCksTapuBul(id);if(!r||!t)return;r.tapu=t;r.durum='Manuel eşleştirildi';r.dahil=true;modalKapat('fdCksTapuSecModal');kontrolCiz()};
    fdCksPdfKontrolKapat=function(){
fdCksAssert(false);
const m=document.getElementById('fdCksPdfKontrolModal');if(m)m.style.display='none';aktarim=null;secimSatiri=-1};
    async function belgeKaydiniDogrula(y,s,baslangic){
try{
fdCksAssert(false);
const id='cks_belge_'+Number(y)+'_'+kisiAnahtari(s),{data,error}=await fdCksAwait(supabaseClient.from('portal_records').select('legacy_id,data').eq('company_id',activeUser.sirketId).eq('module','taputakip').eq('legacy_id',id).maybeSingle());if(error)throw error;const tarih=Date.parse(data?.data?.guncellemeTarihi||'');if(!data||!Number.isFinite(tarih)||tarih<baslangic-3000)throw new Error('Belge yükleme işlemi tamamlanmadı. ÇKS kayıtları kaydedilmedi.');return data.data
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
    async function pdfKayitlariniKaydet(){
try{
fdCksAssert(false);
const secilen=aktarim.satirlar.filter(x=>x.dahil&&x.tapu),anahtar=kisiAnahtari(aktarim.sahip),prefix='cks_pdf_'+aktarim.yil+'_'+anahtar+'_',simdi=new Date().toISOString(),kayitlar=secilen.map((r,i)=>{const t=r.tapu,id=prefix+String(r.siraNo||i+1).padStart(3,'0');return{id,kayitTipi:'cks',tapuId:String(t.id),eslesmeDurumu:'eslesti',ada:String(t.ada||''),parsel:String(t.parsel||''),il:String(t.il||r.il||''),ilce:String(t.ilce||r.ilce||''),mahalle:String(t.mahalle||r.mahalle||''),malik:String(t.sahibi||''),toplamAlan:Number(t.toplamAlan||0),sahipOlunanAlan:Number(t.sahipOlunanAlan||0),hisseDurumu:String(t.hisseDurumu||''),yil:Number(aktarim.yil),urun:String(r.urun||'').toLocaleUpperCase('tr-TR'),ekenNotu:fdCksWorkYears().get(Number(aktarim.yil))?.growers?.[fdCksWorkKey(t)]?.name ?? String(r.onceki?.ekenNotu||''),cksSahibi:String(aktarim.sahip).toLocaleUpperCase('tr-TR'),belgedekiCksSahibi:String(aktarim.belgeSahibi||aktarim.sahip).toLocaleUpperCase('tr-TR'),aciklama:String(r.onceki?.aciklama||''),pdfAktarimNotu:'Belge sıra '+r.siraNo+' · Kullanılan alan '+Number(r.kullanilanAlanDa||0).toLocaleString('tr-TR',{maximumFractionDigits:3})+' da',oncekiYilBilgisi:Number(aktarim.yil)-1,kaynak:'ÇKS PDF',kaynakBelgeId:'cks_belge_'+aktarim.yil+'_'+anahtar,cksSiraNo:r.siraNo,pdfTapuAlaniDa:r.tapuAlaniDa,pdfTasarrufAlaniDa:r.tasarrufAlaniDa,pdfKullanilanAlanDa:r.kullanilanAlanDa,suluKuru:r.suluKuru,mulkiyetKodu:r.mulkiyet,guncellemeTarihi:simdi}}),rows=kayitlar.map(k=>({company_id:activeUser.sirketId,module:'taputakip',legacy_id:k.id,record_year:Number(k.yil),employee_legacy_id:null,data:k}));const del=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',activeUser.sirketId).eq('module','taputakip').like('legacy_id',prefix+'%'));if(del.error)throw del.error;for(let i=0;i<rows.length;i+=100){const{error}=await fdCksAwait(supabaseClient.from('portal_records').upsert(rows.slice(i,i+100),{onConflict:'company_id,module,legacy_id'}));if(error)throw error}tapuCksKayitlari=tapuCksKayitlari.filter(x=>!String(x.id||'').startsWith(prefix));tapuCksKayitlari.push(...kayitlar);return kayitlar.length
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
    fdCksPdfOnayla=async function(){
try{
fdCksAssert(true);
if(!aktarim)return;const secilen=aktarim.satirlar.filter(x=>x.dahil&&x.tapu),atlanacak=aktarim.satirlar.length-secilen.length;if(!secilen.length)return alert('Kaydedilecek eşleşmiş satır bulunmuyor.');if(atlanacak&&!confirm(atlanacak+' satır kaydedilmeyecek. Eşleşen '+secilen.length+' kayıtla devam edilsin mi?'))return;const btn=document.getElementById('fdCksPdfKaydetBtn'),durum={...aktarim};btn.disabled=true;btn.textContent='Belge yükleniyor...';showGlobalOverlay?.('ÇKS belgesi ve kayıtlar kaydediliyor',secilen.length+' parsel hazırlanıyor...');try{const baslangic=Date.now();await fdCksAwait(oncekiCksBelgeYukle(durum.dosya,durum.yil,durum.sahip));await fdCksAwait(belgeKaydiniDogrula(durum.yil,durum.sahip,baslangic));btn.textContent='Parseller kaydediliyor...';aktarim=durum;const adet=await fdCksAwait(pdfKayitlariniKaydet());document.getElementById('fdCksPdfKontrolModal').style.display='none';aktarim=null;tapuCksFiltreleriYenile?.();if(typeof cksTakipYenile==='function')await fdCksAwait(cksTakipYenile());else{if(typeof tapuCksGenelCiz==='function')tapuCksGenelCiz();if(document.getElementById('modalTapuDetay')?.style.display==='flex')tapuCksDetayCiz(fdTapuDetayKimligi())}showToast?.(adet+' ÇKS parsel kaydı onaylanıp kaydedildi.')}catch(e){
if(!fdCksValid())return;
console.error(e);alert('ÇKS aktarımı tamamlanamadı: '+(e.message||e));if(aktarim){btn.disabled=false;kontrolCiz()}}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
    cksYilBelgeYukle=async function(dosya,y=Number(document.getElementById('cksYil')?.value||new Date().getFullYear()),s=document.getElementById('cksBelgeSahip')?.value||''){
try{
fdCksAssert(true);
if(!dosya)return;if(!s)return alert('Önce ÇKS sahibini seçin.');if(dosya.type!=='application/pdf'&&!String(dosya.name).toLowerCase().endsWith('.pdf'))return alert('Yalnızca PDF dosyası yükleyebilirsiniz.');const max=ayarSayisi('pdfAzamiMb',10);if(dosya.size>max*1024*1024)return alert('PDF en fazla '+max+' MB olabilir.');showGlobalOverlay?.('ÇKS belgesi okunuyor','Kişi, yıl ve parsel kayıtları kontrol ediliyor...');try{const sonuc=await fdCksAwait(cksPdfOku(dosya)),belgeSahibi=String(sonuc.sahip||'').trim();if(!belgeSahibi)throw new Error('Belgedeki “Adı Soyadı” bilgisi okunamadı. Belge kaydedilmedi.');if(!belgeSahibiUyusuyor(s,belgeSahibi)){alert('Kişi / işletme uyuşmuyor.\n\nSeçilen kişi: '+s+'\nBelgede yazan kişi: '+belgeSahibi+'\n\nYanlış kişiye kayıt yapılmadı.');return}if(!sonuc.yil)throw new Error('Belgedeki üretim yılı okunamadı. Belge kaydedilmedi.');if(Number(sonuc.yil)!==Number(y)){alert('Yıl uyuşmuyor.\n\nSeçilen yıl: '+y+'\nBelgedeki üretim yılı: '+sonuc.yil+'\n\nKayıt yapılmadı.');return}if(!sonuc.kayitlar.length)throw new Error('Belgede parsel kaydı bulunamadı.');const satirlar=sonuc.kayitlar.map(r=>{const e=tapuEsle(r),onceki=oncekiYilBilgisi(e.tapu,sonuc.yil);return{...r,...e,onceki,dahil:!!e.tapu}});aktarim={dosya,yil:Number(sonuc.yil),sahip:String(s),belgeSahibi:belgeSahibi,satirlar};kontrolCiz()}catch(e){
if(!fdCksValid())return;
console.error(e);alert('ÇKS belgesi okunamadı: '+(e.message||e))}finally{
if(fdCksValid()){
hideGlobalOverlay?.()
}
}
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
    modalleriKur();
})();



(function(){
fdCksAssert(false);

    function norm(v){
fdCksAssert(false);
return tapuCksNorm(String(v||''))}
    function tarimsal(t){
fdCksAssert(false);
return /tarla|arazi|bahce|bag|zeytinlik|cayir|tarim|sera|findik|fistik/.test(norm(t?.nitelik||''))}
    function tarlaSahipleri(){
fdCksAssert(false);
const m=new Map();[...tapuKayitlari.filter(tarimsal).map(t=>t.sahibi),...tapuCksKayitlari.map(c=>c.cksSahibi)].map(s=>String(s||'').trim()).filter(Boolean).forEach(s=>{if(!m.has(norm(s)))m.set(norm(s),s)});return[...m.values()].sort((a,b)=>a.localeCompare(b,'tr'))}
    function sahipListeleriniDuzelt(){
fdCksAssert(false);

        const sahipler=tarlaSahipleri(),d=document.getElementById('tapuCksSahipListe');
        if(d)d.innerHTML=sahipler.map(s=>'<option value="'+tapuHtml(s)+'"></option>').join('');
        const select=document.getElementById('cksBelgeSahip');
        if(select){
            [...select.options].forEach(o=>{if(o.value&&!sahipler.some(s=>norm(s)===norm(o.value)))o.remove()});
            if(select.value&&!sahipler.some(s=>norm(s)===norm(select.value)))select.value='';
        }
    }
    function parselSeciminiEsitle(){
fdCksAssert(false);

        const input=document.getElementById('tapuCksTapuAra'),select=document.getElementById('tapuCksTapuSec');
        if(!input||!select)return null;
        const metin=String(input.value||'').trim(),liste=Array.isArray(input._cksSecenekler)?input._cksSecenekler:[];
        let secim=liste.find(x=>String(x.etiket)===metin)||liste.find(x=>norm(x.etiket)===norm(metin));
        if(!secim&&select.value)secim=liste.find(x=>String(x.id)===String(select.value));
        if(secim){select.value=String(secim.id);input.dataset.tapuId=String(secim.id);return secim}
        select.value='';delete input.dataset.tapuId;return null;
    }
    function parselOlaylariniKur(){
fdCksAssert(false);

        const input=document.getElementById('tapuCksTapuAra');if(!input||input.dataset.fdCksSync==='1')return;
        input.dataset.fdCksSync='1';['input','change','blur'].forEach(ad=>fdCksListen(input,ad,()=>setTimeout(parselSeciminiEsitle,0)));
    }
    const formEski=tapuCksFormuAc;
    tapuCksFormuAc=function(){
fdCksAssert(true);
const r=formEski.apply(this,arguments);setTimeout(()=>{parselOlaylariniKur();parselSeciminiEsitle();sahipListeleriniDuzelt()},0);return r};
    const kaydetEski=tapuCksKaydet;
    tapuCksKaydet=async function(e){
try{
fdCksAssert(true);

        const input=document.getElementById('tapuCksTapuAra'),select=document.getElementById('tapuCksTapuSec');
        if(input&&select&&!select.value){const secim=parselSeciminiEsitle();if(!secim){e?.preventDefault?.();return alert('Listeden geçerli bir tapu parseli seçin.')}}
        const r=await fdCksAwait(kaydetEski.apply(this,arguments));sahipListeleriniDuzelt();return r;
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
    const yenileEski=cksTakipYenile;
    cksTakipYenile=async function(){
try{
fdCksAssert(false);
const r=await fdCksAwait(yenileEski.apply(this,arguments));sahipListeleriniDuzelt();return r
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
    const yilEski=cksYilDegisti;
    cksYilDegisti=function(){
fdCksAssert(false);
const r=yilEski.apply(this,arguments);setTimeout(sahipListeleriniDuzelt,0);return r};
    sahipListeleriniDuzelt();
})();



(function(){
fdCksAssert(false);

    const palet=[
        {arka:'#dcfce7',yazi:'#166534',kenar:'#86efac',satir:'#22c55e'},
        {arka:'#dbeafe',yazi:'#1e40af',kenar:'#93c5fd',satir:'#3b82f6'},
        {arka:'#ede9fe',yazi:'#5b21b6',kenar:'#c4b5fd',satir:'#8b5cf6'},
        {arka:'#ffedd5',yazi:'#9a3412',kenar:'#fdba74',satir:'#f97316'},
        {arka:'#ffe4e6',yazi:'#9f1239',kenar:'#fda4af',satir:'#f43f5e'},
        {arka:'#ccfbf1',yazi:'#115e59',kenar:'#5eead4',satir:'#14b8a6'},
        {arka:'#fef3c7',yazi:'#92400e',kenar:'#fcd34d',satir:'#eab308'}
    ];
    function renk(yil){
fdCksAssert(false);
const fark=2026-Number(yil||0),i=((fark%palet.length)+palet.length)%palet.length;return palet[i]}
    function uygula(){
fdCksAssert(false);

        document.querySelectorAll('#cksDetayGovde .cks-year').forEach(rozet=>{
            const yil=Number(String(rozet.textContent||'').replace(/\D/g,''));if(!yil)return;
            const r=renk(yil),tr=rozet.closest('tr');
            rozet.classList.add('fd-cks-year-badge');
            rozet.style.setProperty('--fd-cks-yil-arka',r.arka);rozet.style.setProperty('--fd-cks-yil-yazi',r.yazi);rozet.style.setProperty('--fd-cks-yil-kenar',r.kenar);
            if(tr){tr.classList.add('fd-cks-year-row');tr.style.setProperty('--fd-cks-yil-renk',r.satir)}
        });
    }
    const govde=document.getElementById('cksDetayGovde');if(govde)new MutationObserver(uygula).observe(govde,{childList:true,subtree:true});
    uygula();
})();



(function(){
fdCksAssert(false);

    function modalKur(){
fdCksAssert(false);

        if(document.getElementById('fdCksCokluDuzenleModal'))return;
        const m=document.createElement('div');m.id='fdCksCokluDuzenleModal';m.className='modal-overlay';m.style.zIndex='10070';
        m.innerHTML='<div class="modal-card"><div class="modal-header"><h3>ÇKS Kaydını Düzenle</h3><button class="modal-close" onclick="modalKapat(\'fdCksCokluDuzenleModal\')">✕</button></div><div class="modal-body"><div id="fdCksCokluDuzenleListe"></div></div></div>';
        fdCksAppend(m);
    }
    function butonKaydi(btn){
fdCksAssert(false);

        const metin=String(btn.getAttribute('onclick')||'');
        const es=metin.match(/tapuCksFormuAc\('([^']*)','([^']*)'\)/);
        return es?{tapuId:es[1],id:es[2]}:null;
    }
    fdCksCokluKayitSec=function(btn){
fdCksAssert(false);

        modalKur();
        let secimler=[];try{secimler=JSON.parse(decodeURIComponent(btn.dataset.fdCksKayitlar||''))}catch(e){
if(!fdCksValid())return;
}
        const kayitlar=secimler.map(s=>tapuCksKayitlari.find(x=>String(x.id)===String(s.id))).filter(Boolean);
        if(!kayitlar.length)return;
        if(kayitlar.length===1)return tapuCksFormuAc(String(kayitlar[0].tapuId||''),String(kayitlar[0].id));
        document.getElementById('fdCksCokluDuzenleListe').innerHTML=kayitlar.map(k=>'<div class="fd-cks-edit-choice"><span class="year">'+tapuHtml(k.yil||'-')+'</span><div><strong>'+tapuHtml(k.urun||'Ürün bilgisi yok')+'</strong><small>'+tapuHtml(k.ekenNotu||k.aciklama||'Düzenlenecek kaydı seçin')+'</small></div><button title="Bu kaydı düzenle" onclick="fdCksCokluKayitDuzenle(\''+encodeURIComponent(String(k.tapuId||''))+'\',\''+encodeURIComponent(String(k.id))+'\')">✎</button></div>').join('');
        document.getElementById('fdCksCokluDuzenleModal').style.display='flex';
    };
    fdCksCokluKayitDuzenle=function(tapuId,id){
fdCksAssert(true);
modalKapat('fdCksCokluDuzenleModal');tapuCksFormuAc(decodeURIComponent(tapuId),decodeURIComponent(id))};
    function tekKalemYap(){
fdCksAssert(false);

        document.querySelectorAll('#cksListeGovde tr').forEach(tr=>{
            const kalemler=[...tr.querySelectorAll('td:last-child .cks-icon-btn.edit')];if(kalemler.length<2)return;
            const secimler=kalemler.map(butonKaydi).filter(Boolean),kalem=kalemler[0];
            kalemler.slice(1).forEach(b=>b.remove());
            kalem.setAttribute('onclick','fdCksCokluKayitSec(this)');
            kalem.dataset.fdCksKayitlar=encodeURIComponent(JSON.stringify(secimler));
            kalem.title='Bu yıldaki kaydı seçip düzenle';kalem.dataset.fdCksCoklu='1';
        });
    }
    const govde=document.getElementById('cksListeGovde');if(govde)new MutationObserver(tekKalemYap).observe(govde,{childList:true,subtree:true});
    tekKalemYap();
})();



(function(){
fdCksAssert(false);

    let duzenlenenKayitId='',kayitIslemde=false;
    const formAcEski=tapuCksFormuAc;
    tapuCksFormuAc=function(tapuId='',id=''){
fdCksAssert(true);

        const kayit=id?tapuCksKayitlari.find(x=>String(x.id)===String(id)):null;
        duzenlenenKayitId=kayit?String(kayit.id):'';
        const r=formAcEski.apply(this,arguments);
        const gizli=document.getElementById('tapuCksId');
        if(gizli){gizli.value=duzenlenenKayitId;gizli.dataset.fdDuzenlenenId=duzenlenenKayitId}
        if(id&&!duzenlenenKayitId){tapuCksFormuKapat();alert('Düzenlenecek ÇKS kaydı bulunamadı. Listeyi yenileyip tekrar deneyin.')}
        return r;
    };
    const kaydetEski=tapuCksKaydet;
    tapuCksKaydet=async function(e){
try{
fdCksAssert(true);

        e?.preventDefault?.();if(kayitIslemde)return;
        const gizli=document.getElementById('tapuCksId'),kilit=duzenlenenKayitId||String(gizli?.dataset.fdDuzenlenenId||'');
        if(kilit){
            if(!tapuCksKayitlari.some(x=>String(x.id)===String(kilit)))return alert('Düzenlenen eski kayıt bulunamadı. Yeni kayıt açılmadı. Listeyi yenileyip tekrar deneyin.');
            gizli.value=String(kilit);
        }
        kayitIslemde=true;
        try{return await fdCksAwait(kaydetEski.apply(this,arguments))}finally{
if(fdCksValid()){
kayitIslemde=false;duzenlenenKayitId='';if(gizli)delete gizli.dataset.fdDuzenlenenId
}
}
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
    fdCksCokluKayitSec=function(btn){
fdCksAssert(false);

        let secimler=[];try{secimler=JSON.parse(decodeURIComponent(btn.dataset.fdCksKayitlar||''))}catch(e){
if(!fdCksValid())return;
}
        const kayitlar=secimler.map(s=>tapuCksKayitlari.find(x=>String(x.id)===String(s.id))).filter(Boolean);
        if(!kayitlar.length)return;
        if(kayitlar.length===1)return tapuCksFormuAc(String(kayitlar[0].tapuId||''),String(kayitlar[0].id));
        const liste=document.getElementById('fdCksCokluDuzenleListe');if(!liste)return;
        liste.innerHTML=kayitlar.map(k=>'<div class="fd-cks-edit-choice"><span class="year">'+tapuHtml(k.yil||'-')+'</span><div><strong>'+tapuHtml(k.urun||'Ürün bilgisi yok')+'</strong><small>'+tapuHtml(k.ekenNotu||k.aciklama||'Kayıt bilgisi yok')+'</small></div><span class="fd-cks-choice-actions"><button title="Bu kaydı düzenle" onclick="fdCksCokluKayitDuzenle(\''+encodeURIComponent(String(k.tapuId||''))+'\',\''+encodeURIComponent(String(k.id))+'\')">✎</button><button class="delete" title="Bu kaydı sil" onclick="fdCksCokluKayitSil(\''+encodeURIComponent(String(k.id))+'\')">🗑</button></span></div>').join('');
        document.getElementById('fdCksCokluDuzenleModal').style.display='flex';
    };
    fdCksCokluKayitSil=async function(kodluId){
try{
fdCksAssert(true);

        const id=decodeURIComponent(kodluId),once=tapuCksKayitlari.some(x=>String(x.id)===String(id));
        if(!once)return;
        await fdCksAwait(tapuCksSil(id));
        if(!tapuCksKayitlari.some(x=>String(x.id)===String(id))){modalKapat('fdCksCokluDuzenleModal');showToast?.('Fazla ÇKS kaydı silindi.')}
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
})();



(function(){
fdCksAssert(false);

    if(document.getElementById('fdCksCokluDuzenleModal'))return;
    const m=document.createElement('div');m.id='fdCksCokluDuzenleModal';m.className='modal-overlay';m.style.zIndex='10070';
    m.innerHTML='<div class="modal-card"><div class="modal-header"><h3>ÇKS Kaydını Düzenle veya Sil</h3><button class="modal-close" onclick="modalKapat(\'fdCksCokluDuzenleModal\')">✕</button></div><div class="modal-body"><div id="fdCksCokluDuzenleListe"></div></div></div>';
    fdCksAppend(m);
})();



(function(){
fdCksAssert(false);

    function eksikleriIsaretle(){
fdCksAssert(false);

        document.querySelectorAll('#cksListeGovde tr').forEach(tr=>{
            const urun=[...tr.querySelectorAll('.cks-product')].find(x=>tapuCksNorm(x.textContent)==='cks verilmedi');
            if(!urun||tr.dataset.fdCksV147==='1')return;
            tr.dataset.fdCksV147='1';tr.classList.add('cks-missing-row');urun.classList.add('cks-missing-badge');
            const durum=[...tr.querySelectorAll('td:nth-child(6) span')].find(x=>/Yeni Alındı|Boşta/i.test(x.textContent||''));if(durum)durum.classList.add(durum.textContent.includes('Yeni')?'cks-new-badge':'cks-missing-badge');
            const edit=tr.querySelector('td:last-child button');if(edit){edit.textContent='＋';edit.title='Bu parsele ÇKS kaydı ekle'}
            const gecmis=tr.querySelector('td:nth-last-child(2) button');if(gecmis&&gecmis.textContent.startsWith('0 '))gecmis.textContent='Geçmişi aç'
        });
    }
    const govde=document.getElementById('cksListeGovde');if(govde)new MutationObserver(eksikleriIsaretle).observe(govde,{childList:true,subtree:true});
    const formEski=tapuCksFormuAc;
    tapuCksFormuAc=function(tapuId='',kayitId=''){
fdCksAssert(true);

        const r=formEski.apply(this,arguments);
        setTimeout(()=>{if(!kayitId&&document.getElementById('cksTakipApp')?.style.display!=='none'){const y=document.getElementById('cksYil')?.value,alan=document.getElementById('tapuCksYil');if(y&&alan)alan.value=y}},20);
        return r;
    };
    eksikleriIsaretle();
})();



(function(){
fdCksAssert(false);

    let temizlikCalisiyor=false,temizlikYapildi=false;
    async function tumCksSatirlariniAl(){
try{
fdCksAssert(false);

        const tum=[];
        for(let bas=0;;bas+=500){
            const {data,error}=await fdCksAwait(supabaseClient.from('portal_records').select('legacy_id,data').eq('company_id',activeUser.sirketId).eq('module','taputakip').like('legacy_id','cks_%').order('legacy_id').range(bas,bas+499));
            if(error)throw error;
            const parca=data||[];tum.push(...parca);if(parca.length<500)break;
        }
        return tum;
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
    async function yetimPdfKayitlariniTemizle(zorla=false){
try{
fdCksAssert(false);

        if(temizlikCalisiyor||(!zorla&&temizlikYapildi)||!tapuYazabilir?.())return 0;
        temizlikCalisiyor=true;
        try{
            const tum=!zorla&&Array.isArray(window.fdTapuTumSatirlari)?window.fdTapuTumSatirlari:await fdCksAwait(tumCksSatirlariniAl()),belgeler=new Set(tum.filter(x=>x?.data?.kayitTipi==='cksBelge').map(x=>String(x.legacy_id))),yetimler=tum.filter(x=>x?.data?.kayitTipi==='cks'&&x.data.kaynak==='ÇKS PDF'&&x.data.kaynakBelgeId&&!belgeler.has(String(x.data.kaynakBelgeId))),idler=yetimler.map(x=>String(x.legacy_id));
            for(let i=0;i<idler.length;i+=100){const {error}=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',activeUser.sirketId).eq('module','taputakip').in('legacy_id',idler.slice(i,i+100)));if(error)throw error}
            if(idler.length){const silinen=new Set(idler);tapuCksKayitlari=tapuCksKayitlari.filter(x=>!silinen.has(String(x.id)));cksFiltreDegisti?.();showToast?.(idler.length+' adet silinen ÇKS belgesine ait tekrar kayıt kaldırıldı.','success')}
            temizlikYapildi=true;return idler.length;
        }catch(e){
if(!fdCksValid())return;
console.error('Yetim ÇKS PDF kayıtları temizlenemedi',e);showToast?.('Silinen ÇKS belgesinin eski kayıtları temizlenemedi: '+(e.message||e),'warning');return 0}
        finally{
if(fdCksValid()){
temizlikCalisiyor=false
}
}
    
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
}
    fdCksYetimPdfKayitlariniTemizle=yetimPdfKayitlariniTemizle;

    const silEski=cksYilBelgeSil;
    cksYilBelgeSil=async function(){
try{
fdCksAssert(true);
const r=await fdCksAwait(silEski.apply(this,arguments));await fdCksAwait(yetimPdfKayitlariniTemizle(true));return r
}catch(fdCksError){if(!fdCksValid())return;throw fdCksError;}
};
})();


}
function fdCksEkimDeseniKur(){
const bar=document.getElementById('cksEkimDeseniBar'),input=document.getElementById('cksEkimDeseniInput');
let belgeler=[],yukleniyor=false,siliniyor=false,seciliYuklemeYili=0;
const turler={pdf:'application/pdf',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xls:'application/vnd.ms-excel',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',doc:'application/msword',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
const yil=()=>Number(document.getElementById('cksYil')?.value),bul=(y=yil())=>belgeler.find(x=>Number(x.yil)===y);
function ciz(){
if(!fdCksValid())return;const y=yil(),b=bul(y),yaz=anaMenuModulYazmaYetkisiVar('cks')&&tapuYazabilir(),busy=yukleniyor||siliniyor,disabled=busy?' disabled':'';
bar.innerHTML='<div class="cks-year-doc-main"><span class="cks-year-doc-icon">📄</span><div class="cks-year-doc-text"><strong>'+tapuHtml(y)+' Ekim Deseni</strong><small>'+tapuHtml(b?.dosya?.ad||'Bu yıl için ekim deseni dosyası eklenmedi.')+'</small></div></div><div class="cks-year-doc-actions cks-crop-actions">'+(b?'<button type="button" data-fd-output-own="true" data-cks-crop="open" class="cks-doc-btn cks-doc-view" title="Görüntüle" aria-label="Görüntüle"'+disabled+'>👁</button><button type="button" data-fd-output-own="true" data-cks-crop="download" class="cks-doc-btn cks-doc-download" title="İndir" aria-label="İndir"'+disabled+'>⬇</button>':'')+(yaz?(b?'<button type="button" data-fd-output-own="true" data-cks-crop="upload" class="cks-doc-btn cks-doc-replace" title="Belgeyi değiştir" aria-label="Belgeyi değiştir"'+disabled+'>✎</button><button type="button" data-fd-output-own="true" data-cks-crop="delete" class="cks-doc-btn cks-doc-delete" title="Belgeyi sil" aria-label="Belgeyi sil"'+disabled+'>🗑</button>':'<button type="button" data-fd-output-own="true" data-cks-crop="upload" class="cks-doc-btn cks-doc-upload"'+disabled+'>＋ Dosya ekle</button>'):'')+(busy?'<small class="cks-crop-status">'+(siliniyor?'Belge siliniyor…':tapuHtml(seciliYuklemeYili)+' dosyası yükleniyor…')+'</small>':'')+'</div>';
}
function yenile(){fdCksAssert();belgeler=(window.fdTapuTumSatirlari||[]).filter(x=>x?.data?.kayitTipi==='cksEkimDeseni').map(x=>({...x.data,id:String(x.data.id||x.legacy_id)}));ciz()}
async function kaydet(dosya){
if(!dosya||yukleniyor||siliniyor)return;fdCksAssert(true);if(!tapuYazabilir())return;
const y=seciliYuklemeYili,company=String(activeUser.sirketId),ext=String(dosya.name).split('.').pop().toLowerCase(),mime=turler[ext],max=ayarSayisi('pdfAzamiMb',10);
if(!Number.isInteger(y)||y<2000||y>2100)return alert('Geçerli bir yıl seçin.');if(!mime)return alert('PDF, Excel, Word veya JPG/PNG dosyası seçin.');if(!dosya.size||dosya.size>max*1024*1024)return alert('Dosya boş olmamalı ve en fazla '+max+' MB olmalı.');
yukleniyor=true;ciz();
try{
const base64=await fdCksAwait(dosyayiBase64Oku(dosya)),id='cks_ekim_deseni_'+y;
// A new Drive object preserves the existing file if metadata saving fails.
const d=await fdCksAwait(fdYazilimDriveDosyaYukle(base64,dosya.name,mime,'','ÇKS TAKİP'));
if(!d?.id)throw Error('Yüklenen dosyanın kimliği doğrulanamadı.');
const kayit={id,kayitTipi:'cksEkimDeseni',yil:y,dosya:{id:String(d.id),url:String(d.url||''),ad:String(dosya.name),mimeType:mime},guncellemeTarihi:new Date().toISOString()},row={company_id:company,module:'taputakip',legacy_id:id,record_year:y,employee_legacy_id:null,data:kayit};
const {error}=await fdCksAwait(supabaseClient.from('portal_records').upsert(row,{onConflict:'company_id,module,legacy_id'}));if(error)throw error;
const saved=await fdCksAwait(supabaseClient.from('portal_records').select('company_id,module,legacy_id,data').eq('company_id',company).eq('module','taputakip').eq('legacy_id',id).maybeSingle());if(saved.error)throw saved.error;
const actual=saved.data;if(String(actual?.company_id)!==company||actual?.module!=='taputakip'||actual?.legacy_id!==id||actual?.data?.kayitTipi!=='cksEkimDeseni'||Number(actual.data.yil)!==y||String(actual.data.dosya?.id)!==String(d.id)||actual.data.dosya?.ad!==dosya.name||actual.data.dosya?.mimeType!==mime)throw Error('Dosya yüklendi ancak kayıt doğrulanamadı. Listeyi yenileyip kontrol edin.');
const rows=Array.isArray(window.fdTapuTumSatirlari)?window.fdTapuTumSatirlari:[];window.fdTapuTumSatirlari=[...rows.filter(x=>!(x.data?.kayitTipi==='cksEkimDeseni'&&String(x.legacy_id)===id)),actual];yenile();showToast?.(y+' ekim deseni dosyası kaydedildi.','success');
}catch(e){if(fdCksValid())alert('Ekim deseni dosyası kaydedilemedi: '+(e.message||e))}finally{input.value='';yukleniyor=false;if(fdCksValid())ciz()}
}
async function sil(b){
fdCksAssert(true);if(!tapuYazabilir()||yukleniyor||siliniyor||!b?.dosya?.id)return;
const company=String(activeUser.sirketId),id=String(b.id),fileId=String(b.dosya.id),y=Number(b.yil);
if(!confirm(y+' Ekim Deseni\n'+b.dosya.ad+'\n\nBu belge silinsin mi?'))return;
siliniyor=true;ciz();let removed=false;
try{
const receipt=await fdCksAwait(supabaseClient.from('portal_records').delete().eq('company_id',company).eq('module','taputakip').eq('legacy_id',id).eq('data->dosya->>id',fileId).select('legacy_id'));
if(receipt.error)throw receipt.error;if(!Array.isArray(receipt.data)||!receipt.data.some(x=>String(x.legacy_id)===id))throw Error('Belge değişmiş olabilir. Listeyi yenileyip tekrar deneyin.');
const readback=await fdCksAwait(supabaseClient.from('portal_records').select('legacy_id,data').eq('company_id',company).eq('module','taputakip').eq('legacy_id',id).maybeSingle());if(readback.error)throw readback.error;if(readback.data)throw Error('Belge kaldırılması doğrulanamadı. Listeyi yenileyin.');
removed=true;window.fdTapuTumSatirlari=(window.fdTapuTumSatirlari||[]).filter(x=>!(x.data?.kayitTipi==='cksEkimDeseni'&&String(x.legacy_id)===id));yenile();
await fdCksAwait(fdYazilimDriveDosyaSil(fileId,'ÇKS TAKİP'));showToast?.(y+' ekim deseni belgesi silindi.','success');
}catch(error){if(fdCksValid())alert(removed?'Belge kaydı kaldırıldı ancak Drive dosyası silinemedi: '+(error.message||error):'Belge silinemedi: '+(error.message||error))}finally{siliniyor=false;if(fdCksValid())ciz()}
}

fdCksListen(input,'change',()=>{const dosya=input.files?.[0];void kaydet(dosya).catch(error=>{if(fdCksValid())alert(error.message||String(error))})});
fdCksListen(bar,'click',async e=>{const action=e.target.closest('[data-cks-crop]')?.dataset.cksCrop;if(!action)return;fdCksAssert();const b=bul();if(action==='upload'){fdCksAssert(true);if(!tapuYazabilir()||yukleniyor||siliniyor)return;seciliYuklemeYili=yil();input.value='';input.click();return}if(!b?.dosya?.id||yukleniyor||siliniyor)return;if(action==='delete'){await sil(b);return}if(action==='open'){window.open('https://drive.google.com/file/d/'+encodeURIComponent(b.dosya.id)+'/view','_blank','noopener');return}if(action==='download'){try{const d=await fdCksAwait(fdYazilimDriveDosyaIndir(b.dosya.id,'ÇKS TAKİP')),blob=new Blob([base64DizisineCevir(d.base64)],{type:b.dosya.mimeType||'application/octet-stream'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=b.dosya.ad;fdCksAppend(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(error){if(fdCksValid())alert('Ekim deseni dosyası indirilemedi: '+(error.message||error))}}});
fdCksListen(document.getElementById('cksYil'),'change',ciz);
const previous=cksTakipYenile;cksTakipYenile=async function(){const r=await fdCksAwait(previous.apply(this,arguments));yenile();return r};
}

function fdCksEkimPlanModel(input){
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').trim().replace(/\s+/g,' ');
const center=new Set(['cami','camii','camlik','eseler','hurriyet','karaman','zafer','barbaros','cafer','fatih','istiklal','pazar','yeni']);
const scope=x=>norm(x.il)==='burdur'&&norm(x.ilce)==='karamanli'&&center.has(norm(x.mahalle).replace(/ mahallesi$| mah\.$/,''));
const rules=[];
const rule=(ada,lo,hi,label,page)=>rules.push({ada,lo,hi,label,page});
const split=(a,r,page=4)=>r.forEach(([lo,hi,c])=>rule(a,lo,hi,c,page));
const dry='Kuru mahsul',wet='Yaş mahsul',hydrant='Yaş mahsul (hidrant)';
split(387,[[1,24,dry],[25,50,hydrant]],3);split(388,[[1,29,dry],[30,61,wet]],3);
split(390,[[1,28,dry],[29,37,wet]],3);split(392,[[1,20,wet],[21,31,dry]],3);
split(374,[[1,11,dry],[22,22,dry],[12,21,wet]],3);split(373,[[1,11,dry],[12,19,wet]],3);
split(372,[[1,6,wet],[7,16,dry]],3);split(371,[[1,9,wet],[10,17,dry]],3);
split(316,[[1,20,dry],[21,35,wet]]);split(318,[[1,9,wet],[10,16,dry]]);
split(319,[[1,11,wet],[11,18,dry]]);split(289,[[1,20,dry],[21,37,wet]]);
split(219,[[1,6,dry],[7,24,hydrant]]);split(348,[[1,16,hydrant],[17,29,dry]]);
split(349,[[1,9,hydrant],[10,21,dry]]);
// North/south is spatial, not an ordinal parcel-number range.
split(322,[[60,60,wet],[61,61,dry]]);
split(265,[[1,47,dry],[8,8,wet],[48,78,wet]]);split(252,[[1,16,dry],[17,24,wet]]);
split(251,[[1,18,dry],[19,38,wet]]);split(250,[[1,20,dry],[8,9,wet],[21,32,wet]]);
split(238,[[1,29,dry],[30,72,wet]]);split(237,[[1,18,dry],[19,33,wet]]);
// Only unambiguously whole-colour cadastral blocks visible on source page 1.
const mapDry=new Set([181,196,207,210,229,234,236,240,243,248,257,264,268,270,271,291,313,346,352,389,411,412,422,424]);
const mapWet=new Set([199,224,230,241,242,256,258,259,267,269,293,297,329,353,369,391,402,408,415]);
const mapHydrant=new Set([187,358]);
const duplicateMap=new Set([330,331,332,333,334,335,336,337,338,339]);
function classify(x){
 if(!scope(x))return{label:'Kapsam dışında',reason:'Karamanlı merkez mahalleleri dışında.',source:'Kullanıcının kapsam tanımı'};
 const a=Number(x.ada),p=Number(x.parsel);
 if(!Number.isInteger(a)||!Number.isInteger(p)||p<=0)return{label:'Kontrol gerekli',reason:'Ada/parsel bilgisi net değil.',source:''};
 const relevant=rules.filter(r=>r.ada===a);
 if(relevant.length){const matches=relevant.filter(r=>p>=r.lo&&p<=r.hi),labels=[...new Set(matches.map(r=>r.label))];if(labels.length===1)return{label:labels[0],reason:'Belgede açık parsel aralığı.',source:'2027 Ekim Deseni, s. '+matches[0].page};return{label:'Kontrol gerekli',reason:labels.length>1?'Belgede aynı parsel iki farklı sınıfta.':'Belgedeki parsel aralıklarında kesin eşleşme yok.',source:'2027 Ekim Deseni, s. '+relevant[0].page};}
 if(duplicateMap.has(a))return{label:'Kontrol gerekli',reason:'Haritada aynı ada numarası farklı renkli alanlarda tekrarlanıyor; konumsal teyit gerekli.',source:'2027 Ekim Deseni, s. 1'};
 const label=mapDry.has(a)?dry:mapWet.has(a)?wet:mapHydrant.has(a)?hydrant:null;
 return label?{label,reason:'Haritada tek sınıfla gösterilen ada.',source:'2027 Ekim Deseni, s. 1'}:{label:'Kontrol gerekli',reason:'Ada haritada kesin eşleştirilemedi; yeniden numaralandırılmış olabilir.',source:'2027 Ekim Deseni, s. 1'};
}

const year=Number(input.year);
if(!Number.isInteger(year)||year<2000||year>2100)throw Error('Geçerli bir yıl seçin.');
const titles=input.titles||[],records=input.records||[],byId=new Map(titles.map(t=>[String(t.id),t]));

const keys=new Map();
const key=t=>{if(!keys.has(t))keys.set(t,fdCksWorkKey(t));return keys.get(t)};
const recordKey=c=>key(byId.get(String(c.tapuId))||c);
const excluded=new Set(records.filter(c=>c.cksDurum==='verilmeyecek'&&(c.cksKalici===true||Number(c.yil)===year)).map(recordKey));
const groups=new Map();
for(const t of titles.filter(t=>!t.bagimsizBolum&&String(t.parsel||'').trim()&&/tarla|arazi|bahce|bag|zeytinlik|cayir|tarim|sera|findik|fistik/.test(norm(t.nitelik)))){const k=key(t);if(!groups.has(k))groups.set(k,{key:k,titles:[],history:[]});groups.get(k).titles.push(t)}
for(const c of records.filter(c=>[year-1,year].includes(Number(c.yil)))){const k=recordKey(c);if(!groups.has(k)&&!byId.has(String(c.tapuId))&&c.parsel&&c.cksDurum!=='verilmeyecek')groups.set(k,{key:k,titles:[],history:[]});}
for(const c of records){const g=groups.get(recordKey(c));if(g)g.history.push(c)}
const unique=(rows,field,sorted=false)=>{const values=[...new Map(rows.map(r=>String(r[field]||'').trim()).filter(Boolean).map(v=>[norm(v),v])).values()];if(sorted)values.sort((a,b)=>a.localeCompare(b,'tr'));return values.join(' / ')};
const rows=[...groups.values()].filter(g=>!excluded.has(g.key)).map(g=>{
 const t=g.titles[0]||g.history[0],prior=g.history.filter(c=>Number(c.yil)===year-1&&(!c.cksDurum||c.cksDurum==='kayitli')&&c.kayitTipi==='cks');
 const areaValues=[...new Set((g.titles.length?g.titles:[t]).map(x=>Number(x.sahipOlunanAlan)).filter(Number.isFinite))];
 const pattern=year===2027&&input.patternVerified?classify(t).label:scope(t)?'Kontrol gerekli':'Kapsam dışında';
 if(input.pendingPatterns && pattern==='Kontrol gerekli')input.pendingPatterns.set(g.key,()=>classify(t).label);
 const previousOwner=unique(prior,'cksSahibi',true);
 const history=fdCksGrowerHistory(t,g.history);
 const names = y => history.filter(c=>Number(c.yil)===y&&(!c.cksDurum||c.cksDurum==='kayitli'));
 const previousGrower=unique(names(year-1),'ekenNotu',true),currentGrower=unique(names(year),'ekenNotu',true);
 return{key:g.key,block:String(t.ada||'0'),parcelNo:String(t.parsel),historyKey:'s:'+tapuCksNorm([t.il,t.ilce,t.mahalle,fdCksAda(t.ada),t.parsel].join('|')),parcelUrl:g.titles.find(t=>tapuParselUrlDogrula(t.parselSorguUrl))?.parselSorguUrl||'',previousGrower,currentGrower,parcel:(t.ada||'0')+' / '+t.parsel,location:[String(t.mahalle||'').trim(),[t.ilce,t.il].filter(Boolean).join(' / ')].filter(Boolean).join('\n'),owner:unique(g.titles.length?g.titles:[{sahibi:t.malik}],'sahibi')||'Kayıt yok',area:areaValues.length===1?areaValues[0]:'Kontrol gerekli',previousCrop:unique(prior,'urun')||'Kayıt yok',previousOwner:previousOwner||'Kayıt yok',previousOwnerMissing:!previousOwner,pattern,nextCrop:''};
});
if(!input.parcelOrder)rows.sort((a,b)=>Number(a.previousOwnerMissing)-Number(b.previousOwnerMissing)||a.previousOwner.replace(/\s+/g,' ').toLocaleUpperCase('tr-TR').localeCompare(b.previousOwner.replace(/\s+/g,' ').toLocaleUpperCase('tr-TR'),'tr',{sensitivity:'base'})||a.location.localeCompare(b.location,'tr')||a.parcel.localeCompare(b.parcel,'tr',{numeric:true}));
rows.forEach((r,i)=>r.no=i+1);
return{title:year+' ÇKS Ekim Çalışma Listesi',subtitle:'',identifierKey:'parcel',columns:[{key:'no',label:'#',type:'integer'},{key:'parcel',label:'Ada / Parsel'},{key:'location',label:'Konum'},{key:'owner',label:'Tapu sahibi'},{key:'area',label:'Alan (m²)',type:'number'},{key:'previousCrop',label:(year-1)+' Ürün / Kullanım'},{key:'previousOwner',label:(year-1)+' ÇKS sahibi'},{key:'pattern',label:year+' Desen sınıfı'},{key:'nextCrop',label:year+' Ekilecek ürün'}],rows,printLayout:{kind:'handwriting',minRowHeight:34,weights:{no:44,parcel:65,location:150,owner:100,area:65,previousCrop:110,previousOwner:100,pattern:110,nextCrop:115}},footnotes:['Alan: sahip olunan m². Kayıt yok: önceki yıl kaydı bulunamadı. Seçili yıl veya süresiz ÇKS verilmeyecek işaretli parseller listede yer almaz.',input.patternVerified&&year===2027?'2027 ekim deseni yalnız Karamanlı merkez mahallelerinde kullanılır. Kesin eşleşmeyen parseller: Kontrol gerekli.':'Bu yılın ekim deseni doğrulanmadı; mahsul sınıfı için belgeyi kontrol edin.']};

}
// The same location link is available in the main list and the planting worksheet.
function fdCksMapAddress(value) {
    const href = tapuParselUrlDogrula(value);
    if (!href) return '';
    const url = new window.URL(href);
    return url.origin === 'https://parselsorgu.tkgm.gov.tr' && !url.username && !url.password ? url.href : '';
}
function fdCksLocation(label, source, parcel) {
    const href = fdCksMapAddress(source);
    if (!href) return tapuHtml(label);
    return '<a class="cks-parsel-link" data-parcel-map="'+tapuHtml(parcel)+'" href="'+tapuHtml(href)+'" aria-haspopup="dialog" title="Parseli haritada göster">'+tapuHtml(label)+'</a>';
}
function fdCksInstallMap() {
    const shell = document.getElementById('cksTakipApp');
    const dialog = document.createElement('dialog');
    dialog.className = 'cks-map-dialog';
    dialog.setAttribute('aria-labelledby','cksMapTitle');
    dialog.setAttribute('aria-describedby','cksMapLocation');
    dialog.innerHTML = '<div class="cks-map-header"><div class="cks-map-title"><strong id="cksMapTitle">TKGM Parsel Sorgu</strong><span id="cksMapLocation"></span></div>'+
        '<a target="_blank" rel="noopener noreferrer">TKGM’de aç ↗</a>'+
        '<button type="button" autofocus class="cks-btn cks-btn-soft" aria-label="Haritayı kapat" title="Kapat (Esc)">Kapat ×</button></div>';
    shell.appendChild(dialog);
    const close = dialog.querySelector('button'), external = dialog.querySelector('a');
    let origin, frame;
    // Cross-origin frames consume Esc, including when the map focuses itself on load.
    function restoreEscape() {
        if (!dialog.open) return;
        setTimeout(() => {
            if (dialog.open && document.activeElement === frame) close.focus({preventScroll:true});
        }, 10);
    }
    fdCksListen(window,'blur',restoreEscape);
    fdCksListen(close,'click',() => dialog.close());
    fdCksListen(dialog,'keydown',event => {
        if (event.key !== 'Escape') return;
        event.preventDefault(); event.stopPropagation(); dialog.close();
    });
    fdCksListen(dialog,'click',event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    fdCksListen(dialog,'close',() => {
        if (dialog.open) return;
        frame?.remove(); frame = null;
        external.removeAttribute('href');
        dialog.querySelector('span').textContent = '';
        if (origin?.isConnected && fdCksValid()) origin.focus({preventScroll:true});
        origin = null;
    });
    fdCksListen(shell,'click',event => {
        const link = event.target.closest('a[data-parcel-map]');
        if (!link || event.defaultPrevented || event.button !== 0) return;
        const href = fdCksMapAddress(link.href);
        if (!href || !fdCksValid()) { event.preventDefault(); return; }
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
        event.preventDefault();
        if (dialog.open) return;
        origin = link;
        external.href = href;
        dialog.querySelector('span').textContent = [link.textContent.replace(/\s+/g,' ').trim(),link.dataset.parcelMap].filter(Boolean).join(' · ');
        frame?.remove();
        frame = document.createElement('iframe');
        frame.title = 'TKGM parsel haritası';
        frame.referrerPolicy = 'no-referrer';
        frame.tabIndex = -1;
        frame.addEventListener('load',restoreEscape);
        frame.src = href;
        dialog.appendChild(frame);
        dialog.showModal();
        close.focus({preventScroll:true});
    });
    new MutationObserver(() => {
        if (dialog.open && (shell.hidden || shell.style.display === 'none' || !origin?.isConnected)) dialog.close();
    }).observe(shell,{attributes:true,attributeFilter:['hidden','style','data-cks-page']});
}
function fdCksWorkInstall() {
    const el = id => document.getElementById(id);
    const shell = el('cksTakipApp'), panel = el('cksWorkPanel'), yearBox = el('cksWorkYear');
    const body = el('cksWorkRows'), status = el('cksWorkStatus'), retry = el('cksWorkRetry');
    const writable = () => anaMenuModulYazmaYetkisiVar('cks') && tapuYazabilir();
    const company = String(activeUser.sirketId), contexts = new Map();
    const tab = () => shell.dataset.cksPage;
    let current = null, rows = [], generation = 0, busy = false, loadFailed = false;
    let titleRead = null, patternPending = false;
    const compareParcel = new Intl.Collator('tr',{numeric:true,sensitivity:'base'}).compare;
    const compareChoice = new Intl.Collator('tr',{numeric:true}).compare;
    const formatArea = new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format;
    function message(text, failed = false) {
        status.textContent = text;
        retry.hidden = !failed;
    }
    function setPage(page) {
        hideSuggestions();
        shell.dataset.cksPage = page;
        panel.hidden = page !== 'work';
        document.getElementById('cksDetayPanel').style.display = page === 'history' ? 'block' : 'none';
    }
    function state(year) {
        if (!contexts.has(year)) {
            const storageKey = 'fd.cks.work.' + fdCksInitial + '.' + year;
            let changes = {};
            try { changes = JSON.parse(sessionStorage.getItem(storageKey) || '{}'); } catch (_) {}
            contexts.set(year, {year, id:'cks_plan_' + year, storageKey, changes, running:null, problem:null});
        }
        return contexts.get(year);
    }
    function remember(s) {
        try {
            if (Object.keys(s.changes).length) sessionStorage.setItem(s.storageKey, JSON.stringify(s.changes));
            else sessionStorage.removeItem(s.storageKey);
        } catch (_) { /* Server autosave remains available when browser storage is full. */ }
    }
    const empty = s => ({kayitTipi:'cksEkimCalismasi', yil:s.year, drafts:{}, growers:{}});
    const cached = s => fdCksWorkYears().get(s.year) || empty(s);
    function cache(s, data) {
        window.fdTapuTumSatirlari = [...(window.fdTapuTumSatirlari || []).filter(r => r.legacy_id !== s.id), {legacy_id:s.id, data}];
    }
    function query(s) {
        return supabaseClient.from('portal_records').select('data').eq('company_id', company)
            .eq('module', 'taputakip').eq('legacy_id', s.id).maybeSingle();
    }
    async function read(s) {
        const {data, error} = await fdCksAwait(query(s));
        if (error) throw error;
        if (data && (data.data?.kayitTipi !== 'cksEkimCalismasi' || data.data.yil !== s.year || !data.data.rev)) throw Error('Çalışma kaydının yılı veya biçimi doğrulanamadı.');
        return data?.data || empty(s);
    }
    async function write(s, before, fields) {
        fdCksAssert(true);
        if (!writable()) throw Error('Çalışmayı kaydetme yetkiniz yok.');
        const data = {...before, ...fields, rev:crypto.randomUUID()};
        const table = supabaseClient.from('portal_records');
        const q = before.rev
            ? table.update({data}).eq('company_id',company).eq('module','taputakip').eq('legacy_id',s.id).eq('data->>rev',before.rev)
            : table.insert({company_id:company,module:'taputakip',legacy_id:s.id,record_year:s.year,employee_legacy_id:null,data});
        const answer = await fdCksAwait(q.select('data').maybeSingle());
        if (answer.error?.code === '23505' || (!answer.error && !answer.data)) throw Error('Çalışma başka bir ekranda değişti. Tekrar deneyin.');
        if (answer.error) throw answer.error;
        if (answer.data?.data?.rev !== data.rev) throw Error('Kayıt doğrulanamadı. Tekrar deneyin.');
        cache(s, answer.data.data);
    }
    async function flush(s) {
        if (s.running) return s.running;
        if (!Object.keys(s.changes).length) return true;
        s.running = (async () => {
            try {
                while (Object.keys(s.changes).length) {
                    const edits = Object.entries(s.changes), before = await read(s);
                    const drafts = {...before.drafts};
                    let dirty = false;
                    for (const [,edit] of edits) {
                        const value = drafts[edit.key]?.[edit.field] ?? null;
                        if (value === edit.value) continue;
                        if (value !== edit.base) {
                            s.conflict = {edit, value};
                            throw Error('Aynı parselin alanı başka bir ekranda değişti.');
                        }
                        drafts[edit.key] = {...drafts[edit.key], [edit.field]:edit.value};
                        dirty = true;
                    }
                    if (dirty) await write(s, before, {drafts}); else cache(s,before);
                    for (const [id, edit] of edits) {
                        if (s.changes[id] === edit) delete s.changes[id];
                        else if (s.changes[id]) s.changes[id].base = edit.value;
                    }
                    remember(s);
                }
                s.problem = null; s.conflict = null;
                if (fdCksValid() && s === current) message('Taslak kaydedildi.');
                return true;
            } catch (error) {
                s.problem = error.message || String(error);
                if (fdCksValid() && s === current) message('Taslak kaydedilemedi. ' + s.problem, true);
                return false;
            } finally { s.running = null; }
        })();
        return s.running;
    }
    function draftValue(s, row, field) {
        const id = JSON.stringify([row.key,field]);
        return s.changes[id]?.value ?? cached(s).drafts[row.key]?.[field] ??
            (field === 'renter' ? (cached(s).growers[row.key] ? row.currentGrower : row.currentGrower || row.previousGrower) : '');
    }
    const search = el('cksWorkSearch'), place = el('cksWorkPlace'), owner = el('cksWorkOwner');
    const grower = el('cksWorkGrower'), draft = el('cksWorkDraft'), count = el('cksWorkCount');
    const names = value => String(value || '').split(' / ').map(name => name.trim()).filter(Boolean);
    const normalize = value => tapuCksNorm(value).replace(/\s*\/\s*/g,'/');
    const suggestions = document.createElement('div');
    suggestions.id = 'cksWorkSuggestions';
    suggestions.setAttribute('role','listbox');
    suggestions.hidden = true;
    fdCksAppend(suggestions);
    let editing = null, choices = [], highlighted = -1;

    function suggestionValues(field) {
        const values = new Map(), renter = field === 'renter';
        function add(value) {
            if (typeof value !== 'string') return;
            const label = value.trim(), key = label.replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
            if (!label || label.length > 180 || /^[-–—]+$/.test(label) || values.has(key)) return;
            values.set(key, label);
        }
        for (const context of contexts.values()) {
            for (const change of Object.values(context.changes)) if (change.field === field) add(change.value);
        }
        for (const year of fdCksWorkYears().values()) {
            for (const item of Object.values(year.drafts || {})) add(item?.[field]);
            if (renter) for (const item of Object.values(year.growers || {})) add(item?.name);
        }
        for (const record of tapuCksKayitlari) {
            if (renter) add(record.ekenNotu);
            else if (!fdCksDurumKaydi(record) && tapuCksNorm(record.urun) !== 'cks verilmedi') add(record.urun);
        }
        return [...values.values()].sort((a,b) => a.localeCompare(b,'tr'));
    }
    function hideSuggestions() {
        suggestions.hidden = true;
        highlighted = -1;
        if (editing) {
            editing.setAttribute('aria-expanded','false');
            editing.removeAttribute('aria-activedescendant');
        }
    }
    function placeSuggestions() {
        const box = editing.getBoundingClientRect(), margin = 6;
        const w = Math.min(Math.max(box.width,210),document.documentElement.clientWidth - 2*margin);
        const above = box.top - margin, below = window.innerHeight - box.bottom - margin;
        const upwards = below < 180 && above > below;
        suggestions.style.width = w+'px';
        suggestions.style.left = Math.max(margin,Math.min(box.left,document.documentElement.clientWidth-w-margin))+'px';
        suggestions.style.maxHeight = Math.max(0,Math.min(240,(upwards ? above : below)-4))+'px';
        suggestions.style.top = (upwards ? box.top-suggestions.offsetHeight-3 : box.bottom+3)+'px';
    }
    function showSuggestions() {
        hideSuggestions();
        const query = tapuCksNorm(editing.value);
        if (!query || !fdCksValid() || !writable()) return;
        const matches = choices.filter(value => tapuCksNorm(value).startsWith(query));
        if (!matches.length) return;
        suggestions.replaceChildren(...matches.map((label,index) => {
            const option = document.createElement('div');
            option.id = 'cksWorkOption'+index;
            option.setAttribute('role','option');
            option.setAttribute('aria-selected','false');
            option.textContent = label;
            return option;
        }));
        suggestions.setAttribute('aria-label',editing.dataset.field === 'renter' ? 'Eken kişi önerileri' : 'Ürün önerileri');
        suggestions.hidden = false;
        suggestions.scrollTop = 0;
        editing.setAttribute('aria-expanded','true');
        placeSuggestions();
    }
    function chooseSuggestion(option) {
        if (!option || !editing || !fdCksValid() || !writable()) return;
        if (editing.value !== option.textContent) {
            editing.value = option.textContent;
            editing.dispatchEvent(new Event('input',{bubbles:true}));
        }
        hideSuggestions();
    }
    fdCksListen(body,'focusin',event => {
        const input = event.target;
        if (!input.matches('input[data-field]:not([readonly])') || !fdCksValid() || !writable()) return;
        editing = input;
        choices = suggestionValues(input.dataset.field);
    });
    fdCksListen(body,'focusout',event => {
        if (event.target === editing) { hideSuggestions(); editing = null; choices = []; }
    });
    fdCksListen(body,'input',event => {
        if (editing && event.target === editing && !event.isComposing) showSuggestions();
    });
    fdCksListen(suggestions,'pointerdown',event => { if (event.target.closest('[role="option"]')) event.preventDefault(); });
    fdCksListen(suggestions,'click',event => chooseSuggestion(event.target.closest('[role="option"]')));
    fdCksListen(window,'resize',hideSuggestions);
    fdCksListen(document,'scroll',event => {
        if (!suggestions.hidden && !suggestions.contains(event.target)) hideSuggestions();
    },true);
    fdCksListen(body,'keydown',event => {
        const input = event.target;
        if (!editing || input !== editing || event.isComposing || event.keyCode === 229 ||
            event.altKey || event.ctrlKey || event.metaKey) return;
        if (!suggestions.hidden) {
            const options = suggestions.children;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (highlighted >= 0) options[highlighted].setAttribute('aria-selected','false');
                highlighted = event.key === 'ArrowDown' ? Math.min(highlighted+1,options.length-1) :
                    (highlighted < 0 ? options.length-1 : Math.max(0,highlighted-1));
                const option = options[highlighted];
                option.setAttribute('aria-selected','true');
                input.setAttribute('aria-activedescendant',option.id);
                option.scrollIntoView({block:'nearest'});
                return;
            }
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); hideSuggestions(); return; }
            if (event.key === 'Enter') { event.preventDefault(); chooseSuggestion(options[Math.max(0,highlighted)]); return; }
            if (event.key === 'Tab' && highlighted >= 0) chooseSuggestion(options[highlighted]);
        }
        if (event.key !== 'Tab') return;
        hideSuggestions();
        // A finished edit can remove this row from an active filter.
        if (search.value || place.value || owner.value || grower.value || draft.value) applyFilters();
        const cells = Array.from(body.querySelectorAll('input[data-field]:not([readonly]):not(:disabled)'));
        const step = event.shiftKey ? -1 : 1;
        for (let i = cells.indexOf(input)+step; i >= 0 && i < cells.length; i += step) {
            if (cells[i].closest('tr').hidden) continue;
            event.preventDefault();
            cells[i].focus();
            return;
        }
    });
    function fillChoices(select, values) {
        const selected = select.value;
        const unique = [...new Set(values.filter(Boolean))].sort(compareChoice);
        select.replaceChildren(select.options[0], ...unique.map(value => new Option(value.replace(/\n/g,' · '), value)));
        select.value = unique.includes(selected) ? selected : '';
    }
    function refreshChoices() {
        fillChoices(place, rows.map(row => row.location));
        fillChoices(owner, rows.flatMap(row => names(row.owner)));
        fillChoices(grower, rows.flatMap(row => names(draftValue(current,row,'renter'))));
    }
    function applyFilters() {
        if (!current || !body.rows.length) return;
        const words = normalize(search.value).split(/\s+/).filter(Boolean);
        let shown = 0;
        for (const tr of body.querySelectorAll('tr[data-index]')) {
            const row = rows[Number(tr.dataset.index)];
            const renter = tr.querySelector('[data-field="renter"]').value;
            const crop = tr.querySelector('[data-field="crop"]').value.trim();
            const text = words.length ? normalize([row.location,row.parcel,row.owner,row.area,row.previousCrop,
                row.previousOwner,row.previousGrower,renter,row.pattern,crop].join(' ')) : '';
            const visible = (!place.value || row.location === place.value) &&
                (!owner.value || names(row.owner).includes(owner.value)) &&
                (!grower.value || names(renter).includes(grower.value)) &&
                (!draft.value || (draft.value === 'filled') === Boolean(crop)) &&
                words.every(word => text.includes(word));
            tr.hidden = !visible;
            if (visible) shown++;
        }
        const empty = body.querySelector('[data-work-no-match]');
        if (empty && shown) empty.remove();
        if (!shown && rows.length && !empty) {
            const tr = body.insertRow();
            tr.dataset.workNoMatch = '';
            const cell = tr.insertCell();
            cell.colSpan = 11; cell.className = 'cks-empty';
            cell.textContent = 'Bu filtrelerle eşleşen parsel bulunamadı.';
        }
        count.textContent = shown === rows.length ? shown+' parsel' : shown+' / '+rows.length+' parsel';
        el('cksWorkPrint').disabled = patternPending || !shown;
    }
    fdCksListen(search,'input',applyFilters);
    for (const select of [place,owner,grower,draft]) fdCksListen(select,'change',applyFilters);
    fdCksListen(el('cksWorkClear'),'click',() => {
        for (const field of [search,place,owner,grower,draft]) field.value='';
        applyFilters();
        search.focus();
    });
    function patternDocument(year) {
        if (year !== 2027) return null;
        return (window.fdTapuTumSatirlari || []).find(r => r.data?.kayitTipi === 'cksEkimDeseni' && Number(r.data.yil) === year);
    }
    async function pattern(doc) {
        try {
            const file = await fdCksAwait(fdYazilimDriveDosyaIndir(doc.data.dosya.id,'ÇKS TAKİP'));
            const bytes = base64DizisineCevir(file.base64);
            if (bytes.byteLength > 15*1024*1024) return false;
            const hash = new Uint8Array(await fdCksAwait(crypto.subtle.digest('SHA-256',bytes)));
            return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('') === 'dfa1be5c677f95cf13a9fa9c0bc2ef158523391e300e23109182977101262fea';
        } catch (_) { return false; }
    }
    const patternReads = new WeakMap();
    async function updatePatterns(doc, pending, seq) {
        // An in-flight PDF may outlive a year switch. Never replace edited inputs.
        if (!patternReads.has(doc)) patternReads.set(doc,pattern(doc).finally(()=>patternReads.delete(doc)));
        const verified = await patternReads.get(doc);
        if (!fdCksValid() || seq !== generation || !current) return;
        const latest = patternDocument(current.year);
        const matched = verified && latest?.data?.dosya?.id === doc.data.dosya.id && latest.updated_at === doc.updated_at;
        for (const tr of body.querySelectorAll('tr[data-index]')) {
            const row = rows[Number(tr.dataset.index)], classify = pending.get(row.key);
            if (!classify) continue;
            if (matched) row.pattern = classify();
            tr.querySelector('[data-work-pattern]').textContent = row.pattern;
        }
        patternPending = false;
        applyFilters();
    }
    function render(pending) {
        const s = current, edit = writable(), e = tapuHtml;
        const field = (r,i,k,label) => '<input class="cks-field" data-field="'+k+'" data-row="'+i+'" maxlength="180" aria-label="'+e(r.parcel+' '+label)+'" value="'+e(draftValue(s,r,k))+'"'+(edit?' role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="cksWorkSuggestions" autocomplete="off"':' readonly')+'>';
        const headings = Array.from(panel.querySelectorAll('.cks-work-table th'), th => th.textContent);
        body.innerHTML = rows.map((r,i) => {
            const location = fdCksLocation(r.location,r.parcelUrl,r.parcel);
            const cells = [location,e(r.block),'<button type="button" class="cks-parsel-link" data-history="'+i+'">'+e(r.parcelNo)+'</button>',
                e(r.owner), e(typeof r.area === 'number' ? formatArea(r.area) : r.area),e(r.previousCrop),e(r.previousOwner),e(r.previousGrower || '—'),
                field(r,i,'renter','Kiralayan / Eken'),pending?.has(r.key)?'<span data-work-pattern>Doğrulanıyor…</span>':e(r.pattern),field(r,i,'crop','Ekilecek ürün')];
            return '<tr data-index="'+i+'">'+cells.map((cell,index) => '<td data-label="'+e(headings[index])+'">'+cell+'</td>').join('')+'</tr>';
        }).join('') || '<tr><td colspan="11" class="cks-empty">Bu yıl için uygun parsel bulunamadı.</td></tr>';
        refreshChoices();
        el('cksWorkApply').hidden = !edit;
    }
    async function load(year, force = true) {
        const seq = ++generation;
        current = state(year); const s = current;
        rows = []; body.replaceChildren(); count.textContent=''; loadFailed = false; busy = true; patternPending = false;
        panel.querySelector('#cksWorkApply').disabled = true; el('cksWorkPrint').disabled = true;
        setPage('work'); message('Çalışma yükleniyor…');
        try {
            // Tapu and ÇKS use one all-years source. Check its signature on year changes.
            if (!titleRead) titleRead = fdCksReadTitles(force).finally(()=>{ titleRead=null; });
            await fdCksAwait(titleRead);
            if (seq !== generation || tab() !== 'work') return;
            const doc = patternDocument(year), pending = doc?.data?.dosya?.id ? new Map() : null;
            rows = fdCksEkimPlanModel({year, titles:tapuKayitlari, records:tapuCksKayitlari, parcelOrder:true, pendingPatterns:pending}).rows;
            rows.sort((a,b)=>compareParcel(a.location,b.location)||compareParcel(a.block,b.block)||compareParcel(a.parcelNo,b.parcelNo));
            el('cksWorkPriorCrop').textContent = (year-1)+' Ürün';
            el('cksWorkPriorOwner').textContent = (year-1)+' ÇKS sahibi';
            el('cksWorkPriorGrower').textContent = (year-1)+' Kiralayan / Eken';
            render(pending); message(writable() ? 'Değişiklikler taslağa otomatik kaydedilir.' : 'Salt okunur çalışma.');
            if (pending?.size) { patternPending = true; void updatePatterns(doc,pending,seq); }
            if (Object.keys(s.changes).length && writable()) await flush(s);
        } catch (error) {
            if (fdCksValid() && seq === generation) { loadFailed = true; message('Çalışma açılamadı. '+(error.message||error),true); }
        } finally {
            if (fdCksValid() && seq === generation) {
                busy = false; el('cksWorkApply').disabled = !rows.length; applyFilters();
            }
        }
    }
    fdCksListen(body,'change',event => {
        if (!current || !event.target.matches('input[data-field]')) return;
        refreshChoices(); applyFilters();
    });
    fdCksListen(body,'input',event => {
        const input = event.target, field = input.dataset.field, row = rows[Number(input.dataset.row)];
        if (!['crop','renter'].includes(field) || !row || busy || !writable() || !fdCksValid()) return;
        const s = current, id = JSON.stringify([row.key,field]);
        const base = s.changes[id] ? s.changes[id].base : cached(s).drafts[row.key]?.[field] ?? null;
        s.changes[id] = {key:row.key,field,value:input.value,base};
        remember(s); message('Taslak kaydediliyor…'); void flush(s);
    });
    fdCksListen(retry,'click',async () => {
        const s = current;
        if (loadFailed) return load(s.year);
        if (s.conflict) {
            const {edit,value} = s.conflict, id = JSON.stringify([edit.key,edit.field]);
            const row=rows.find(r=>r.key===edit.key);if(!s.changes[id]){s.conflict=null;return flush(s);}
            if (!confirm((row?.parcel || '')+' · '+(edit.field==='crop'?'Ekilecek ürün':'Kiralayan / Eken')+
                    '\nSunucudaki: '+(value??'—')+'\nSizin taslağınız: '+s.changes[id].value+'\nKendi taslağınızla kaydedilsin mi?')) return;
            s.changes[id].base = value; s.conflict = null; remember(s);
        }
        await flush(s);
    });
    function selectWorkYear(preferred) {
        const currentYear = Number(new Intl.DateTimeFormat('en', {year:'numeric', timeZone:'Europe/Istanbul'}).format(new Date()));
        const firstYear = 2020, lastYear = currentYear + 3;
        const selected = Number(preferred);
        const year = Number.isInteger(selected) && selected >= firstYear && selected <= lastYear ? selected : currentYear;
        yearBox.replaceChildren();
        for (let n = lastYear; n >= firstYear; n--) yearBox.add(new Option(String(n), String(n)));
        yearBox.value = String(year);
        return year;
    }
    fdCksListen(el('cksWorkOpen'),'click',async () => {
        await load(selectWorkYear(el('cksYil').value));
    });
    fdCksListen(yearBox,'change',async () => {
        const y = Number(yearBox.value), old = current;
        if (old && !(await flush(old))) {yearBox.value=String(old.year);return;}
        if (Number(yearBox.value) === y && current === old && tab()==='work') await load(y,false);
    });
    fdCksListen(el('cksWorkBack'),'click',async () => {
        if (current && !(await flush(current))) return;
        ++generation; current=null; setPage('list'); cksListeyeDon();
    });
    fdCksListen(body,'click',async event => {
        const button=event.target.closest('[data-history]'); if (!button) return;
        const row=rows[Number(button.dataset.history)], s=current;
        if (!row || !(await flush(s)) || current!==s || tab()!=='work') return;
        setPage('history'); cksParselDetayAc(encodeURIComponent(row.historyKey));
    });
    fdCksListen(el('cksWorkApply'),'click',async () => {
        if (busy || !writable() || !current || !rows.length) return;
        const s = current; busy = true; panel.inert = true;
        try {
            if (!(await flush(s))) return;
            const displayed=cached(s);
            await fdCksAwait(fdCksReadTitles(true));
            const fresh=fdCksEkimPlanModel({year:s.year,titles:tapuKayitlari,records:tapuCksKayitlari}).rows;
            const people=list=>JSON.stringify(list.map(r=>[r.key,r.previousGrower,r.currentGrower]).sort((a,b)=>a[0].localeCompare(b[0])));
            if (people(fresh)!==people(rows)) throw Error('Parsel veya eken bilgileri değişti. Güncel çalışmayı yeniden açın.');
            const before=await read(s);
            if ((before.rev||'') !== (displayed.rev||'')) throw Error('Taslak başka bir ekranda güncellendi. Çalışmayı yeniden açın.');
            const growers={...before.growers}, at=new Date().toISOString(); let count=0;
            for (const row of rows) {
                const name=(before.drafts[row.key]?.renter ?? (before.growers[row.key] ? row.currentGrower : row.currentGrower || row.previousGrower)).trim();
                if (name === (before.growers[row.key]?.name ?? row.currentGrower)) continue;
                growers[row.key]={name,at}; count++;
            }
            if (!count) {message('İşlenecek yeni kiralayan / eken bilgisi yok.');return;}
            if (!confirm(s.year+' yılı için '+count+' parselin kiralayan / eken bilgisi işlensin mi? Ekilecek ürünler taslakta kalır.')) return;
            await write(s,before,{growers});
            for (const row of rows) if (growers[row.key]) row.currentGrower=growers[row.key].name;
            message(count+' parselin kiralayan / eken bilgisi işlendi. Ürünler taslakta.');
        } catch(error) {if(fdCksValid())message('Bilgiler işlenemedi. '+(error.message||error));}
        finally {panel.inert=false;busy=false;}
    });
    fdCksListen(el('cksWorkPrint'),'click',async () => {
        const s=current;
        if (!s || busy || !(await flush(s)) || s!==current || tab()!=='work') return;
        const trigger=el('cksWorkPrint'), model=fdCksEkimPlanModel({year:s.year,titles:tapuKayitlari,records:tapuCksKayitlari});
        const visibleRows = Array.from(body.querySelectorAll('tr[data-index]:not([hidden])'), tr => rows[Number(tr.dataset.index)]);
        model.rows=visibleRows.map((r,i)=>({...r,no:i+1,renter:draftValue(s,r,'renter'),nextCrop:draftValue(s,r,'crop')}));
        model.columns.splice(-2,0,{key:'renter',label:'Kiralayan / Eken'});
        model.printLayout.weights.renter=110;
        model.footnotes=['Ekilecek ürünler çalışma taslağıdır. Alanlar sahip olunan m² üzerinden gösterilir.'];
        await fdUnifiedOutput.open({key:'cks-sowing-plan',title:model.title,parent:trigger.parentElement,trigger,items:[],models:[model],isCurrent:()=>fdCksValid()&&current===s&&tab()==='work'});
    });
    return {
        reset(){++generation;current=null;busy=false;for(const field of [search,place,owner,grower,draft])field.value='';setPage('list');},
        back(){if(tab()!=='history')return false;setPage('work');return true;}
    };
}


const api={get tapuCksFiltreleriYenile(){return tapuCksFiltreleriYenile},get tapuCksParseller(){return tapuCksParseller},get tapuCksFormuAc(){return tapuCksFormuAc},get tapuCksFormuKapat(){return tapuCksFormuKapat},get tapuCksKaydet(){return tapuCksKaydet},get tapuCksSil(){return tapuCksSil},get tapuCksGenelAc(){return tapuCksGenelAc},get tapuCksGenelKapat(){return tapuCksGenelKapat},get tapuCksGenelCiz(){return tapuCksGenelCiz},get fdCksCiktiVerisi(){return fdCksCiktiVerisi},get cksParselDetayAc(){return cksParselDetayAc},get cksListeyeDon(){return cksListeyeDon},get cksAktifParseleYeniKayit(){return cksAktifParseleYeniKayit},get cksFiltreDegisti(){return cksFiltreDegisti},get cksYilDegisti(){return cksYilDegisti},get cksFiltreTemizle(){return cksFiltreTemizle},get cksSayfaDegistir(){return cksSayfaDegistir},get cksSayfaBoyutuDegistir(){return cksSayfaBoyutuDegistir},get cksTakipYenile(){return cksTakipYenile},get openCksTakipApp(){return openCksTakipApp},get cksYilBelgeSec(){return cksYilBelgeSec},get cksYilBelgeYukle(){return cksYilBelgeYukle},get cksYilBelgeGoruntule(){return cksYilBelgeGoruntule},get cksYilBelgeKapat(){return cksYilBelgeKapat},get cksYilBelgeDriveAc(){return cksYilBelgeDriveAc},get cksYilBelgeIndir(){return cksYilBelgeIndir},get cksYilBelgeSil(){return cksYilBelgeSil},get cksBelgeSahipDegisti(){return cksBelgeSahipDegisti},get fdCksSatirDahil(){return fdCksSatirDahil},get fdCksSatirTapuSec(){return fdCksSatirTapuSec},get fdCksTapuSecListele(){return fdCksTapuSecListele},get fdCksTapuAta(){return fdCksTapuAta},get fdCksPdfKontrolKapat(){return fdCksPdfKontrolKapat},get fdCksPdfOnayla(){return fdCksPdfOnayla},get fdCksCokluKayitSec(){return fdCksCokluKayitSec},get fdCksCokluKayitDuzenle(){return fdCksCokluKayitDuzenle},get fdCksCokluKayitSil(){return fdCksCokluKayitSil},get fdCksYetimPdfKayitlariniTemizle(){return fdCksYetimPdfKayitlariniTemizle}};
return{init(){document.querySelector("[data-cks-frame-host]").outerHTML="<iframe id=\"cksBelgeFrame\" style=\"width:100%;height:100%;border:0;background:#f8fafc\"></iframe>";fdCksInitialize();fdCksEkimDeseniKur();window.fdVarlikKisiListesiniGuncelle?.();window.fdSupplementalOutputInstall?.();fdCksInstallMap();fdCksWork=fdCksWorkInstall();window.fdUnifiedOutput?.scan()},open(...args){fdCksAssert();if(args[0]?.fdCksAction)return api[args[0].fdCksAction](...args[0].args);return openCksTakipApp(...args)},api,dispose(){fdCksDisposed=true;const tab=typeof fdAcikUygulamaSekmeleri!=="undefined"?fdAcikUygulamaSekmeleri.find(t=>t.anahtar==="cks"):null;if(tab)tab.alanId="";for(const[t,...a]of fdCksListeners)t.removeEventListener(...a);for(const id of fdCksTimers)window.clearTimeout(id);for(const o of fdCksObservers)o.disconnect();for(const u of fdCksUrls)window.URL.revokeObjectURL(u);for(const n of fdCksNodes)n.remove();const f=document.getElementById("cksBelgeFrame");if(f)f.src="about:blank";document.querySelectorAll("[data-fd-module-root=cks] input[type=file]").forEach(f=>f.value="");document.getElementById("tapuCksForm")?.reset();}};
});
