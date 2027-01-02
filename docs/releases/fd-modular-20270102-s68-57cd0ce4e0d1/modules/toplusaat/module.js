window.FDModules.define('toplusaat',function(){
let disposed=false,busy=false,generation=0,ownedStyle=null,ownedOverlay=null,observer=null;const initial=context(),dialogs=new Set();
function context(){return JSON.stringify([activeUser?.supabaseUserId||activeUser?.id||activeUser?.username||'',activeUser?.sirketId||'',activeUser?.rol||'',activeUser?.tcNo||'',anaMenuModulYetkisi('personel')])}
function current(){return !disposed&&Boolean(activeUser)&&isManagerUser()&&anaMenuModulErisimiVar('personel')&&context()===initial}
function assertCurrent(write=false){if(!current()||(write&&!anaMenuModulYazmaYetkisiVar('personel')))throw Error('Oturum veya yetki değişti; toplu saat ekranını yeniden açın.')}
function visible(){const modal=document.getElementById('modalMagicpassTopluSaat');return modal?.isConnected&&modal.style.display==='flex'}
function cancel(){generation++;for(const node of dialogs)if(node.isConnected)node.querySelector('[data-fd-iptal]')?.click();dialogs.clear()}
function fdTopluSaatKapat(){cancel();modalKapat('modalMagicpassTopluSaat')}
function showGlobalOverlay(...args){assertCurrent(true);window.showGlobalOverlay(...args);ownedOverlay=[document.getElementById('overlayTitle')?.textContent,document.getElementById('overlaySub')?.textContent]}
function hideGlobalOverlay(){if(ownedOverlay&&ownedOverlay[0]===document.getElementById('overlayTitle')?.textContent&&ownedOverlay[1]===document.getElementById('overlaySub')?.textContent)window.hideGlobalOverlay();ownedOverlay=null}
function fdBulkConfirm(...args){assertCurrent(true);const old=document.getElementById('fdYuzerOnayKatmani'),promise=window.fdYuzerOnaySor(...args),node=document.getElementById('fdYuzerOnayKatmani');if(node&&node!==old)dialogs.add(node);return promise}
function stylesInOriginalOrder(){const verified=document.querySelector('style[data-fd-module-style="toplusaat"]'),anchor=document.querySelector('[data-fd-personnel-style-slot="00.css"]');if(!verified||!anchor)throw Error('Toplu saat stili yüklenemedi.');verified.media='not all';ownedStyle=document.createElement('style');ownedStyle.dataset.fdBulkHoursStyle='00.css';ownedStyle.textContent=verified.textContent;anchor.after(ownedStyle)}
function magicpassTopluSaatAktifPersonelleri() {
        return personeller.filter(personel => {
            const cikis=String(personel?.cikisTarihi??'').trim().toLocaleLowerCase('tr-TR');
            return aktifSirketeAit(personel)&&(!cikis||['null','undefined','-','0000-00-00'].includes(cikis));
        }).sort((a,b)=>String(a.ad||'').localeCompare(String(b.ad||''),'tr'));
    }
function magicpassTopluSaatDoldurmaAc() {
        if(!isManagerUser())return;
        hoursSwitch('fill',true);
        const aktifler=magicpassTopluSaatAktifPersonelleri(),subeSelect=document.getElementById('magicTopluSaatSube');
        const subeAdlari=[...new Set(aktifler.map(p=>String(p.sube||'Merkez')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
        const mevcutSube=String(document.getElementById('magicpassSubeFiltre')?.value||'');
        subeSelect.innerHTML=subeAdlari.map(ad=>`<option value="${escapeDashboardText(ad)}">${escapeDashboardText(ad)}</option>`).join('');
        subeSelect.value=subeAdlari.includes(mevcutSube)?mevcutSube:(subeAdlari[0]||'');
        const vardiyaSelect=document.getElementById('magicTopluSaatVardiya');
        vardiyaSelect.innerHTML='<option value="gunluk">Günlük vardiya</option>'+magicpassVardiyaTanimlariniDuzelt().map(v=>`<option value="${escapeDashboardText(v.id)}">${escapeDashboardText(v.ad)} · ${escapeDashboardText(v.baslangic+'-'+v.bitis)}</option>`).join('');
        vardiyaSelect.value='gunluk';
        const ay=String(document.getElementById('magicpassAy')?.value||magicpassTarihAnahtari(new Date()).slice(0,7)),parca=ay.split('-').map(Number),sonGun=new Date(parca[0],parca[1],0).getDate();
        document.getElementById('magicTopluSaatBaslangic').value=ay+'-01';
        document.getElementById('magicTopluSaatBitis').value=ay+'-'+String(sonGun).padStart(2,'0');
        document.getElementById('magicTopluSaatGiris').value='';document.getElementById('magicTopluSaatCikis').value='';
        document.getElementById('magicTopluSaatCihazsiz').checked=true;document.getElementById('magicTopluSaatTumPersoneller').checked=true;
        document.getElementById('magicTopluSaatIzinAtla').checked=true;document.getElementById('magicTopluSaatTatilAtla').checked=true;document.getElementById('magicTopluSaatSadeceBos').checked=true;
        magicpassTopluSaatPersonelleriniCiz();
        document.getElementById('modalMagicpassTopluSaat').style.display='flex';
    }
function magicpassTopluSaatPersonelleriniCiz() {
        const alan=document.getElementById('magicTopluSaatPersoneller');if(!alan)return;
        const sube=String(document.getElementById('magicTopluSaatSube')?.value||''),sadeceCihazsiz=document.getElementById('magicTopluSaatCihazsiz')?.checked;
        const onceki=new Set([...alan.querySelectorAll('input[name="magicTopluSaatPersonel"]:checked')].map(input=>input.value));
        const tumSecili=hoursMode==='fill'&&document.getElementById('magicTopluSaatTumPersoneller')?.checked;
        const liste=magicpassTopluSaatAktifPersonelleri().filter(p=>String(p.sube||'Merkez')===sube&&(!sadeceCihazsiz||!String(p.cihazPersonelNo||'').trim()));
        alan.innerHTML=liste.length?liste.map(p=>`<label><input type="checkbox" name="magicTopluSaatPersonel" value="${escapeDashboardText(p.id)}" ${(tumSecili||onceki.has(String(p.id)))?'checked':''} onchange="magicpassTopluSaatSecimOzetiniGuncelle()"><span><strong>${escapeDashboardText(p.ad||'Personel')}</strong><small>${escapeDashboardText(p.gorev||'-')} · ${p.cihazPersonelNo?'Cihaz '+escapeDashboardText(p.cihazPersonelNo):'Cihaz no yok'}</small></span></label>`).join(''):'<div style="grid-column:1/-1;padding:18px;text-align:center;color:#64748b;">Bu filtreye uygun personel bulunmuyor.</div>';
        magicpassTopluSaatSecimOzetiniGuncelle();
    }
function magicpassTopluSaatTumunuSec(secili) {
        document.querySelectorAll('input[name="magicTopluSaatPersonel"]').forEach(input=>input.checked=Boolean(secili));
        magicpassTopluSaatSecimOzetiniGuncelle();
    }
function magicpassTopluSaatSecimOzetiniGuncelle() {
        const tum=[...document.querySelectorAll('input[name="magicTopluSaatPersonel"]')],secili=tum.filter(input=>input.checked).length;
        const ozet=document.getElementById('magicTopluSaatSecimOzeti');if(ozet)ozet.textContent=secili+' personel seçili';
        const tumSec=document.getElementById('magicTopluSaatTumPersoneller');if(tumSec)tumSec.checked=Boolean(tum.length&&secili===tum.length);
    }
function magicpassTopluSaatVardiyaDegisti() {
        const id=String(document.getElementById('magicTopluSaatVardiya')?.value||'gunluk');
        const giris=document.getElementById('magicTopluSaatGiris'),cikis=document.getElementById('magicTopluSaatCikis');
        if(id==='gunluk'){giris.value='';cikis.value='';return;}
        const tanim=magicpassVardiyaTanimiBul(id);giris.value=tanim?.baslangic||'';cikis.value=tanim?.bitis||'';
    }
async function magicpassTopluSaatKaydet(event,fdBulkValid) {
        event.preventDefault();if(!isManagerUser())return;
        if(hoursMode!=='fill')return;
        const pIdler=[...document.querySelectorAll('input[name="magicTopluSaatPersonel"]:checked')].map(input=>String(input.value));
        const bas=String(document.getElementById('magicTopluSaatBaslangic').value||''),bit=String(document.getElementById('magicTopluSaatBitis').value||'');
        const vardiyaSecimi=String(document.getElementById('magicTopluSaatVardiya').value||'gunluk'),girisOverride=String(document.getElementById('magicTopluSaatGiris').value||''),cikisOverride=String(document.getElementById('magicTopluSaatCikis').value||'');
        const tatilAtla=document.getElementById('magicTopluSaatTatilAtla').checked,sadeceBos=document.getElementById('magicTopluSaatSadeceBos').checked;
        if(!pIdler.length)return showToast('En az bir personel seçin.','warning');if(!bas||!bit||bit<bas)return showToast('Geçerli bir başlangıç ve bitiş tarihi seçin.','warning');
        const seciliPersoneller=pIdler.map(id=>personeller.find(p=>String(p.id)===id&&aktifSirketeAit(p))).filter(Boolean),islemler=[];
        const atlanan={izin:0,tatil:0,dolu:0,istihdam:0,saat:0};
        for(const d=new Date(bas+'T12:00:00'),son=new Date(bit+'T12:00:00');d<=son;d.setDate(d.getDate()+1)){
            const tarih=magicpassTarihAnahtari(d);
            for(const personel of seciliPersoneller){
                const girisTarihi=String(personel.girisTarihi||'').slice(0,10),cikisTarihi=String(personel.cikisTarihi||'').slice(0,10);
                if(!fdPersonelTarihIstihdami(personel,tarih)){atlanan.istihdam++;continue;}
                const izin=izinler.some(i=>aktifSirketeAit(i)&&String(i.pId)===String(personel.id)&&tarih>=String(i.baslangic)&&tarih<=String(i.bitis));
                if(izin){atlanan.izin++;continue;}
                const vardiya=vardiyaSecimi==='gunluk'?magicpassGunVardiyasi(personel,tarih):vardiyaSecimi,tanim=magicpassVardiyaTanimiBul(vardiya),gunTuru=magicpassGunTuruBul(personel,tarih);
                if(tatilAtla&&(gunTuru||vardiya==='izin'||tanim?.tatil||tanim?.resmiTatil||tanim?.girisCikisYasak)){atlanan.tatil++;continue;}
                const girisSaat=girisOverride||tanim?.baslangic||'',cikisSaat=cikisOverride||tanim?.bitis||'';
                if(!girisSaat||!cikisSaat){atlanan.saat++;continue;}
                const mevcutDuzeltmeler=magicpassKayitlari('magicpassDuzeltme').filter(k=>String(k.pId)===String(personel.id)&&String(k.tarih)===tarih);
                const hareketler=String(personel.cihazPersonelNo||'').trim()?magicpassGunHareketleri(personel,tarih,vardiya):[];
                if(sadeceBos&&(mevcutDuzeltmeler.length||hareketler.length)){atlanan.dolu++;continue;}
                const girisZamani=magicpassSaatliTarih(tarih,girisSaat),cikisZamani=magicpassSaatliTarih(tarih,cikisSaat,cikisSaat<=girisSaat);
                islemler.push({personel,tarih,vardiya,tanim,girisSaat,cikisSaat,girisZamani,cikisZamani,mevcutDuzeltmeler});
            }
        }
        if(!islemler.length)return showToast('Seçilen aralıkta doldurulacak uygun boş gün bulunamadı.','warning');
        const mesaj=`${seciliPersoneller.length} personel için ${islemler.length} günlük giriş–çıkış kaydı oluşturulacak.\n\nGiriş: ${girisOverride||'günlük vardiyadan'} · Çıkış: ${cikisOverride||'günlük vardiyadan'}${atlanan.izin?`\n${atlanan.izin} izinli gün atlandı.`:''}${atlanan.tatil?`\n${atlanan.tatil} tatil/çalışma olmayan gün atlandı.`:''}${atlanan.dolu?`\n${atlanan.dolu} dolu gün korundu.`:''}\n\nDevam edilsin mi?`;
        if(!(await fdBulkConfirm(mesaj,'Tarih Aralığını Doldur','Doldur'))||!fdBulkValid())return;
        assertCurrent(true);
        const oncekiKayitlar=[...vardiyaKayitlari],zaman=Date.now(),company=aktifSirketId();
        const adaylar=islemler.map((islem,index)=>({id:'mduz_toplu_'+islem.personel.id+'_'+islem.tarih,kayitTipi:'magicpassDuzeltme',sirketId:company,pId:String(islem.personel.id),tarih:islem.tarih,girisZamani:islem.girisZamani.toISOString(),cikisZamani:islem.cikisZamani.toISOString(),giris:islem.girisSaat,cikis:islem.cikisSaat,aciklama:'Tarih aralığı toplu doldurma · '+(vardiyaSecimi==='gunluk'?'Günlük vardiya planı':String(islem.tanim?.ad||islem.vardiya)),kaynak:'topluSaat',zaman:zaman+index}));
        const ayni=(a,b)=>a&&b&&['id','kayitTipi','sirketId','pId','tarih','giris','cikis','aciklama','zaman'].every(k=>String(a[k]??'')===String(b[k]??''))&&['girisZamani','cikisZamani'].every(k=>+new Date(a[k])===+new Date(b[k]));
        const eskiSaatler=oncekiKayitlar.filter(k=>k.kayitTipi==='magicpassDuzeltme'&&aktifSirketeAit(k)&&adaylar.some(a=>String(k.pId)===a.pId&&k.tarih===a.tarih));
        const eskidenKayitli=JSON.parse(veriSonKayitGoruntuleri.get('vardiya')||'[]').filter(k=>k.kayitTipi==='magicpassDuzeltme'&&String(k.sirketId||company)===String(company)&&adaylar.some(a=>String(k.pId)===a.pId&&k.tarih===a.tarih));
        const anahtarlar=[...new Set([...adaylar,...eskiSaatler,...eskidenKayitli].map(a=>String(a.id)))],dogrulanan=new Map();let kayitHatasi=null,dogrulamaHatasi=null;
        showGlobalOverlay('Giriş–çıkış saatleri kaydediliyor',adaylar.length+' günlük kayıt hazırlanıyor...');
        try{
            for(const aday of adaylar){vardiyaKayitlari=vardiyaKayitlari.filter(k=>!(k.kayitTipi==='magicpassDuzeltme'&&aktifSirketeAit(k)&&String(k.pId)===aday.pId&&String(k.tarih)===aday.tarih));vardiyaKayitlari.push(aday);}
            yuklenenVeriler.add('vardiya');const kisiler=[...new Set(adaylar.map(a=>a.pId))];let tamam=0;
            try{for(const pId of kisiler){const gunler=adaylar.filter(a=>a.pId===pId).map(a=>a.tarih);for(let i=0;i<gunler.length;i+=25){if(!fdBulkValid())return;assertCurrent(true);showGlobalOverlay('Giriş–çıkış saatleri kaydediliyor',tamam+' / '+adaylar.length+' gün');const parca=gunler.slice(i,i+25);await supabaseVerileriKaydet({modul:'vardiya',personelId:pId,tarihler:parca});if(!fdBulkValid())return;assertCurrent(true);tamam+=parca.length;}}}catch(error){if(!fdBulkValid())return;kayitHatasi=error;}
            try{for(let i=0;i<anahtarlar.length;i+=25){if(!fdBulkValid())return;assertCurrent(true);const ids=anahtarlar.slice(i,i+25),r=await supabaseClient.from('portal_records').select('legacy_id,data').eq('company_id',company).eq('module','vardiya').in('legacy_id',ids);if(!fdBulkValid())return;assertCurrent(true);if(r.error)throw r.error;if(!Array.isArray(r.data)||r.data.length>ids.length||r.data.some(x=>!ids.includes(String(x.legacy_id))))throw Error('Sunucu kayıtları doğrulanamadı.');for(const x of r.data)dogrulanan.set(String(x.legacy_id),x.data);}}catch(error){if(!fdBulkValid())return;dogrulamaHatasi=error;}
            if(!fdBulkValid())return;assertCurrent(true);
            const ack=JSON.parse(veriSonKayitGoruntuleri.get('vardiya')||'[]');if(dogrulamaHatasi)for(const x of ack)if(!dogrulanan.has(String(x.id)))dogrulanan.set(String(x.id),x);
            const basarili=adaylar.filter(a=>ayni(a,dogrulanan.get(a.id))&&![...eskiSaatler,...eskidenKayitli].some(k=>String(k.id)!==a.id&&String(k.pId)===a.pId&&k.tarih===a.tarih&&dogrulanan.has(String(k.id)))),basariliIds=new Set(basarili.map(a=>a.id));
            for(const aday of adaylar)if(!basariliIds.has(aday.id)){vardiyaKayitlari=vardiyaKayitlari.filter(k=>!(String(k.id)===aday.id&&ayni(k,aday)));for(const eski of eskiSaatler.filter(k=>String(k.pId)===aday.pId&&k.tarih===aday.tarih))if(!vardiyaKayitlari.some(k=>String(k.id)===String(eski.id)))vardiyaKayitlari.push(eski);}
            if(!dogrulamaHatasi){const ackMap=new Map(ack.map(x=>[String(x.id),x]));for(const id of anahtarlar){if(dogrulanan.has(id))ackMap.set(id,dogrulanan.get(id));else ackMap.delete(id);}veriSonKayitGoruntuleri.set('vardiya',JSON.stringify([...ackMap.values()]));}
            if(basarili.length===adaylar.length&&!dogrulamaHatasi){modalKapat('modalMagicpassTopluSaat');magicpassAylikCizelgeyiCiz();showToast(basarili.length+' günlük giriş–çıkış kaydı kaydedildi ve sunucudan doğrulandı.');}
            else showToast(basarili.length+' / '+adaylar.length+' gün kaydedildi. '+(dogrulamaHatasi?'Kayıtların tamamı doğrulanamadı; Listele ile güncel kayıtları kontrol edin.':kayitHatasi?.message||'Kalan günler kaydedilmedi; dönem kilidini kontrol edin.'),'error');
        }finally{hideGlobalOverlay();}
    }


// Doldurma, düzeltme ve silme aynı tarih/personel seçimini kullanır.
// Değiştirme ve silmede yerel liste kısmi olabilir. Kaynak sunucudaki kayıttır.
let hoursMode='fill',hoursPlan=null,revision=0;
const hoursForm=()=>legacyEl('magicpassTopluSaatForm');
const clockPattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const hoursKey=r=>JSON.stringify([String(r.pId),r.tarih]);
const hoursDate=s=>s.split('-').reverse().join('.');
const hoursCaption=r=>r.giris+' – '+r.cikis+(r.cikis<=r.giris?' (+1)':'');
const selectedHours=()=>[...legacyEl('fdHoursResult').querySelectorAll('[data-hours-row]:checked')].map(el=>Number(el.dataset.hoursRow));
function hoursStatus(message='',error=false){
 const el=legacyEl('fdHoursStatus');el.textContent=message;el.dataset.error=String(error);
}
function invalidateHours(){
 revision++;hoursPlan=null;hoursStatus();
 legacyEl('fdHoursResult').replaceChildren();legacyEl('fdHoursResult').hidden=true;
 legacyEl('fdHoursApply').disabled=true;legacyEl('fdHoursApply').hidden=true;
}
function hoursSwitch(mode,opening=false){
 if(busy||(!opening&&mode===hoursMode))return;
 const fill=mode==='fill',wasFill=hoursMode==='fill',form=hoursForm();
 hoursMode=mode;form.dataset.mode=mode;invalidateHours();
 for(const id of ['Fill','Edit','Delete'])legacyEl('fdHours'+id).setAttribute('aria-pressed',String(id.toLowerCase()===mode));
 for(const el of form.querySelectorAll('#fdLegacyPanel,.magicpass-toplu-saat-bilgi,#fdHoursSource,.magicpass-toplu-saat-secenekler,#fdHoursSubmit'))el.hidden=!fill;
 for(const id of ['fdHoursFilters','fdHoursHint','fdHoursPreview'])legacyEl(id).hidden=fill;
 legacyEl('fdHoursNew').hidden=mode==='delete';legacyEl('fdHoursNewTitle').hidden=mode!=='edit';
 legacyEl('fdHoursApply').textContent=mode==='delete'?'Seçilenleri sil':'Seçilenleri değiştir';
 legacyEl('fdHoursSubmit').disabled=!fill;
 if(opening||fill||wasFill){
   legacyEl('fdHoursFromIn').value='';legacyEl('fdHoursFromOut').value='';
   legacyEl('magicTopluSaatVardiya').value='gunluk';
 }
 legacyEl('magicTopluSaatGiris').value='';legacyEl('magicTopluSaatCikis').value='';
 if(!opening&&fill!==wasFill){
   // Doldur ekranının "tümü" seçimini silme veya güncellemeye taşımayın.
   const selected=legacyEl('magicpassPersonel')?.value;
   const person=magicpassTopluSaatAktifPersonelleri().find(p=>String(p.id)===selected);
   if(!fill&&person)legacyEl('magicTopluSaatSube').value=String(person.sube||'Merkez');
   legacyEl('magicTopluSaatCihazsiz').checked=fill;
   legacyEl('magicTopluSaatTumPersoneller').checked=fill;
   magicpassTopluSaatPersonelleriniCiz();
   if(!fill){
     for(const input of form.querySelectorAll('[name=magicTopluSaatPersonel]'))input.checked=input.value===selected;
     magicpassTopluSaatSecimOzetiniGuncelle();
   }
 }
 form.scrollTop=0;
}
function hoursInputs(){
 const value=id=>legacyEl(id).value;
 return {mode:hoursMode,company:aktifSirketId(),branch:value('magicTopluSaatSube'),
   ids:[...hoursForm().querySelectorAll('[name=magicTopluSaatPersonel]:checked')].map(i=>i.value),
   start:value('magicTopluSaatBaslangic'),end:value('magicTopluSaatBitis'),
   fromIn:value('fdHoursFromIn'),fromOut:value('fdHoursFromOut'),
   entry:value('magicTopluSaatGiris'),exit:value('magicTopluSaatCikis')};
}
function validateHours(opts){
 const {company,mode,ids,start,end,fromIn,fromOut,entry,exit}=opts;
 if(!company||!['edit','delete'].includes(mode))throw Error('İşlemi yeniden seçin.');
 if(!ids.length)throw Error('En az bir personel seçin.');
 const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!validDate(start)||!validDate(end)||start>end)throw Error('Geçerli bir tarih aralığı seçin.');
 if([fromIn,fromOut,entry,exit].some(t=>t&&!clockPattern.test(t)))throw Error('Saatleri saat ve dakika olarak girin.');
 if(mode==='edit'&&!entry&&!exit)throw Error('Yeni giriş veya çıkış saatini yazın.');
 if(mode==='edit'&&entry&&entry===exit)throw Error('Giriş ve çıkış aynı olamaz.');
 const employees=new Map(magicpassTopluSaatAktifPersonelleri().filter(p=>String(p.sube||'Merkez')===opts.branch).map(p=>[String(p.id),p]));
 if(ids.some(id=>!employees.has(id))||new Set(ids).size!==ids.length)throw Error('Personel listesi değişti. Seçimi yenileyin.');
 return employees;
}
function hoursScope(opts){
 const ticket=generation,version=revision,stamp=JSON.stringify(opts),session=fdPortalVeriOturumu();
 const sameSession=()=>current()&&fdPortalVeriOturumuGecerli(session)&&anaMenuModulYazmaYetkisiVar('personel');
 const valid=()=>sameSession()&&visible()&&ticket===generation&&version===revision&&JSON.stringify(hoursInputs())===stamp;
 const guard=()=>{if(!valid())throw Error('Seçim veya oturum değişti. Yeniden önizleyin.');};
 return {valid,guard,sameSession};
}
async function readHours(opts,module,guard){
 const rows=[],corrections=module==='vardiya',seen=new Set();
 for(let i=0;i<opts.ids.length;i+=30){
  const ids=opts.ids.slice(i,i+30);
  for(let offset=0;;offset+=500){
   guard();
   let query=supabaseClient.from('portal_records').select('legacy_id,data,updated_at')
      .eq('company_id',opts.company).eq('module',module).in('employee_legacy_id',ids);
   query=corrections?query.eq('data->>kayitTipi','magicpassDuzeltme').gte('data->>tarih',opts.start).lte('data->>tarih',opts.end)
     :query.lte('data->>baslangic',opts.end).gte('data->>bitis',opts.start);
   const {data,error}=await query.order('legacy_id').range(offset,offset+499);
   guard();
   if(error||!Array.isArray(data))throw Error('Güncel saatler ve izinler okunamadı. Önizlemeyi yenileyin.');
   for(const row of data){
    const r=row.data;
    if(!r||!ids.includes(String(r.pId||r.personelId))||String(r.sirketId||opts.company)!==opts.company||
       !row.legacy_id||seen.has(row.legacy_id)||(corrections&&(row.legacy_id!==String(r.id)||
       r.kayitTipi!=='magicpassDuzeltme'||!r.tarih||r.tarih<opts.start||r.tarih>opts.end))){
       throw Error('Kayıt kapsamı doğrulanamadı. Yeniden listeleyin.');
    }
    seen.add(row.legacy_id);rows.push(row);
   }
   if(data.length<500)break;
  }
 }
 return rows;
}
// Tekil düzenleyici id ve kaynak alanlarını devralır ama denetim kaydı ve
// çalışma aralıkları ekler. Bu kayıtlar bir daha toplu işleme girmez.
function originalFill(row,company){
 const r=row.data;
 return r.sirketId===company&&r.kayitTipi==='magicpassDuzeltme'&&r.kaynak==='topluSaat'&&
   r.id==='mduz_toplu_'+r.pId+'_'+r.tarih&&!('denetimOnceki' in r)&&!('calismaAraliklari' in r)&&
   /^\d{4}-\d{2}-\d{2}$/.test(r.tarih)&&clockPattern.test(r.giris)&&clockPattern.test(r.cikis)&&
   Number.isFinite(Date.parse(r.girisZamani))&&Number.isFinite(Date.parse(r.cikisZamani))&&
   !!r.zaman&&!!row.updated_at;
}
function calculateHours(opts,old){
 if(opts.mode==='delete')return null;
 const giris=opts.entry||old.giris,cikis=opts.exit||old.cikis;
 if(giris===cikis||giris===old.giris&&cikis===old.cikis)return;
 const localTime=clock=>Date.parse(old.tarih+'T'+clock+':00+03:00');
 const girisZamani=new Date(localTime(giris)).toISOString(),
       cikisZamani=new Date(localTime(cikis)+(cikis<giris?86400000:0)).toISOString();
 return {...old,giris,cikis,girisZamani,cikisZamani};
}
async function planHours(opts,guard){
 const employees=validateHours(opts);
 const [server,leaves]=await Promise.all(['vardiya','izinler'].map(m=>readHours(opts,m,guard)));
 guard();
 const index=new Map(),saved=new Map(),local=new Map(),absent=new Map(),rows=[];
 const add=(map,r)=>{const key=hoursKey(r);if(!map.has(key))map.set(key,[]);map.get(key).push(r);};
 for(const row of server)add(index,row.data);
 const collect=(list,map)=>{for(const r of list)if(r.kayitTipi==='magicpassDuzeltme'&&aktifSirketeAit(r)&&index.has(hoursKey(r)))add(map,r);};
 collect(vardiyaKayitlari,local);collect(JSON.parse(veriSonKayitGoruntuleri.get('vardiya')||'[]'),saved);
 for(const leave of [...leaves.map(x=>x.data),...izinler.filter(aktifSirketeAit)]){
   const id=String(leave.pId||leave.personelId);if(!absent.has(id))absent.set(id,[]);
   absent.get(id).push(leave);
 }
 let kept=0,unchanged=0,invalid=0;
 for(const row of server){
   const r=row.data,p=employees.get(String(r.pId)),key=hoursKey(r);
   if(r.kaynak!=='topluSaat'||opts.fromIn&&opts.fromIn!==r.giris||opts.fromOut&&opts.fromOut!==r.cikis)continue;
   const prior=saved.get(key)||[],currentRows=local.get(key)||[];
   if(!originalFill(row,opts.company)||index.get(key).length!==1||
      !fdVardiyaJsonAyniMi(prior,currentRows)||currentRows.length>1||
      currentRows.length&&!fdVardiyaJsonAyniMi(currentRows[0],r)||
      !fdPersonelTarihIstihdami(p,r.tarih)||(absent.get(String(r.pId))||[]).some(l=>l.baslangic<=r.tarih&&l.bitis>=r.tarih)){
       kept++;continue;
   }
   const next=calculateHours(opts,r);
   if(next===undefined){if((opts.entry||r.giris)===(opts.exit||r.cikis))invalid++;else unchanged++;continue;}
   rows.push({old:r,version:row.updated_at,next,name:p.ad||'Personel'});
 }
 rows.sort((a,b)=>a.name.localeCompare(b.name,'tr')||a.old.tarih.localeCompare(b.old.tarih));
 return {opts,rows,kept,unchanged,invalid};
}

function updateHoursSelection(){
 const n=selectedHours().length,all=legacyEl('fdHoursAllRows');
 all.checked=n===hoursPlan.rows.length;all.indeterminate=n>0&&!all.checked;
 legacyEl('fdHoursApply').disabled=!n;
 hoursStatus(n+' / '+hoursPlan.rows.length+' kayıt seçili');
}
function renderHours(plan){
 const target=legacyEl('fdHoursResult'),deleting=plan.opts.mode==='delete',esc=escapeDashboardText;
 const details=[plan.kept&&plan.kept+' korunan kayıt',plan.unchanged&&plan.unchanged+' aynı saat',plan.invalid&&plan.invalid+' eşit giriş ve çıkış'].filter(Boolean).join(' · ');
 if(!plan.rows.length){
   hoursStatus('Bu seçimde işleme uygun toplu kayıt yok.'+(details?' '+details:''),true);
   return;
 }
 const body=plan.rows.map(({old,name,next},i)=>{
   const day=hoursDate(old.tarih),label=esc(name+' '+day);
   return '<tr><td><input type="checkbox" data-hours-row="'+i+'" aria-label="'+label+'" checked></td><td>'+esc(name)+'</td><td>'+day+'</td><td>'+hoursCaption(old)+'</td><td>'+(deleting?'Silinecek':hoursCaption(next))+'</td></tr>';
 }).join('');
 const overnight=plan.rows.some(({old,next})=>old.cikis<=old.giris||next&&next.cikis<next.giris);
 target.innerHTML='<h4>Önizleme</h4><div class="fd-hours-table"><table><thead><tr><th><input type="checkbox" id="fdHoursAllRows" aria-label="Önizlemedeki tüm kayıtları seç" checked></th><th>Personel</th><th>Tarih</th><th>Mevcut saatler</th><th>'+(deleting?'İşlem':'Yeni saatler')+'</th></tr></thead><tbody>'+body+'</tbody></table></div>'+
   (overnight?'<p>(+1) Çıkış ertesi gün.</p>':'')+(details?'<p>Atlananlar · '+details+'</p>':'');
 hoursPlan=plan;target.hidden=false;legacyEl('fdHoursApply').hidden=false;
 updateHoursSelection();target.scrollIntoView({block:'nearest'});
}
async function previewHours(){
 if(busy||!current()||!visible()||hoursMode==='fill')return;
 invalidateHours();
 const opts=hoursInputs(),scope=hoursScope(opts);
 busy=true;legacyEl('fdHoursPreview').disabled=true;
 try{
   assertCurrent(true);hoursStatus('Kayıtlar okunuyor…');
   const plan=await planHours(opts,scope.guard);scope.guard();renderHours(plan);
 }catch(e){if(current()&&visible()&&JSON.stringify(opts)===JSON.stringify(hoursInputs()))hoursStatus(e.message,true);}
 finally{busy=false;if(!disposed)legacyEl('fdHoursPreview').disabled=false;}
}
// Each mutation is conditional on the exact cloud version reviewed by the user.
// No upsert: a deleted entry must not be recreated by a concurrent edit.
async function writeHoursRow(row,stamp){
 const {old,next,version}=row;
 const table=supabaseClient.from('portal_records');
 const data=next?{...next,zaman:stamp}:null;
 const reply=await (data?table.update({data}):table.delete())
   .eq('company_id',old.sirketId).eq('module','vardiya').eq('employee_legacy_id',String(old.pId))
   .eq('legacy_id',old.id).eq('updated_at',version)
   .eq('data->>kayitTipi','magicpassDuzeltme').eq('data->>kaynak','topluSaat')
   .eq('data->>tarih',old.tarih).eq('data->>zaman',String(old.zaman))
   .select('legacy_id,data').maybeSingle();
 if(reply.error){
   if(supabaseKapaliDonemHatasiMi(reply.error))throw Error(old.tarih.slice(0,7)+' dönemi kapalı.');
   throw Error('Kayıt işlemi doğrulanamadı. Listeyi yenileyin.');
 }
 if(reply.data?.legacy_id!==old.id||!fdVardiyaJsonAyniMi(reply.data.data,data||old))throw Error('Bir kayıt değişmiş veya işlem yetkiniz yok. Tekrar listeleyin.');
 return data;
}
async function commitHours(opts,selected,scope){
 const {guard,sameSession}=scope;
 guard();
 const fresh=await planHours(opts,guard),byId=new Map(fresh.rows.map(r=>[r.old.id,r]));
 guard();
 if(!selected.every(r=>fdVardiyaJsonAyniMi(r,byId.get(r.old.id))))throw Error('Kayıtlar değişti. Listeyi yenileyip tekrar önizleyin.');
 const before=window.fdVardiyaArsivBirlesimAnligi(true),confirmed=new Map(),now=Date.now();
 let failure='';
 for(let i=0;i<selected.length&&!failure;i+=3){
   if(!scope.valid()){failure='İşlem durdu. Listeyi yenileyin.';break;}
   showGlobalOverlay('Giriş–çıkış saatleri kaydediliyor',confirmed.size+' / '+selected.length+' kayıt');
   const chunk=selected.slice(i,i+3);
   const replies=await Promise.allSettled(chunk.map((row,j)=>writeHoursRow(row,now+i+j)));
   if(!sameSession())return;
   replies.forEach((result,index)=>{
      if(result.status==='fulfilled')confirmed.set(chunk[index].old.id,result.value);
      else failure=failure||result.reason?.message||'Bağlantı kesildi. Listeyi yenileyin.';
   });
 }
 if(confirmed.size&&sameSession()){
   // Reconcile only rows returned by Supabase, retaining drafts for all other dates.
   const matches=r=>r.kayitTipi==='magicpassDuzeltme'&&r.sirketId===opts.company&&confirmed.has(r.id);
   const rows=[...confirmed.values()].filter(Boolean);
   if(!window.fdVardiyaKapsamliArsiviUygula(rows,before,matches))throw Error('Liste yenilenemedi. Tekrar listeleyin.');
   window.fdAttendanceFast?.signalChange?.();veriOnbelleginiKaydet();
   if(current())magicpassAylikCizelgeyiCiz();
 }
 return {count:confirmed.size,failure};
}
async function applyHours(){
 if(busy||!current()||!visible()||!hoursPlan)return;
 const {opts,rows}=hoursPlan,scope=hoursScope(opts),deleting=opts.mode==='delete';
 const selected=selectedHours().map(i=>rows[i]);
 if(!selected.length||selected.some(r=>!r)||new Set(selected).size!==selected.length)return;
 const names=[...new Set(selected.map(r=>String(r.old.pId)))];
 const subject=names.length===1?selected[0].name+' için':names.length+' personel için';
 const message=subject+' '+hoursDate(opts.start)+' – '+hoursDate(opts.end)+' aralığında seçtiğiniz '+selected.length+
   (deleting?' toplu saat kaydı silinecek. Cihaz hareketleri korunacak.':' kaydın saatleri önizlemedeki gibi değiştirilecek.')+'\n\nDevam edilsin mi?';
 busy=true;legacyEl('fdHoursApply').disabled=true;
 try{
   scope.guard();
   if(!(await fdBulkConfirm(message,deleting?'Toplu saat kayıtlarını sil':'Saatleri değiştir',deleting?'Seçilenleri sil':'Değiştir')))return;
   scope.guard();
   showGlobalOverlay('Giriş–çıkış saatleri kontrol ediliyor',selected.length+' kayıt');
   supabaseKaydetmeBekleyen++;
   const work=supabaseKaydetmeKuyrugu.catch(()=>{}).then(()=>commitHours(opts,selected,scope))
    .finally(()=>{supabaseKaydetmeBekleyen=Math.max(0,supabaseKaydetmeBekleyen-1);});
   supabaseKaydetmeKuyrugu=work;
   const result=await work;
   if(!result||!scope.valid())return;
   if(result.failure)throw Error(result.count+' / '+selected.length+' kayıt tamamlandı. '+result.failure);
   invalidateHours();fdTopluSaatKapat();
   showToast(result.count+(deleting?' toplu saat kaydı silindi.':' giriş–çıkış kaydı güncellendi.'));
 }catch(e){
   if(scope.valid()){invalidateHours();hoursStatus(e.message,true);showToast(e.message,'error');}
 }finally{
   busy=false;hideGlobalOverlay();if(scope.valid()&&hoursPlan)updateHoursSelection();
 }
}
function initHours(){
 const on=(id,event,fn)=>legacyEl(id).addEventListener(event,fn,{signal:legacyEvents.signal});
 for(const id of ['Fill','Edit','Delete'])on('fdHours'+id,'click',()=>hoursSwitch(id.toLowerCase()));
 on('fdHoursPreview','click',previewHours);
 on('fdHoursApply','click',applyHours);
 on('fdHoursResult','change',event=>{
   if(!hoursPlan||busy)return;
   if(event.target.id==='fdHoursAllRows')for(const el of legacyEl('fdHoursResult').querySelectorAll('[data-hours-row]'))el.checked=event.target.checked;
   updateHoursSelection();
 });
 for(const type of ['input','change'])on('magicpassTopluSaatForm',type,event=>{
   if(hoursMode!=='fill'&&!event.target.closest('#fdHoursResult'))invalidateHours();
 });
}

let legacyPreview=null;const legacyEvents=new AbortController();
const legacyEl=id=>document.getElementById(id);
function legacyInvalidate(){legacyPreview=null;if(legacyEl('fdLegacySave'))legacyEl('fdLegacySave').disabled=true;}
function legacyOpen(){legacyInvalidate();const select=legacyEl('fdLegacyPerson');select.replaceChildren(new Option('Personel seçin',''));for(const p of personeller.filter(aktifSirketeAit).sort((a,b)=>String(a.ad).localeCompare(String(b.ad),'tr')))select.add(new Option(p.ad,String(p.id)));select.value=String(legacyEl('magicpassPersonel')?.value||'');legacyEl('fdLegacyText').value='';legacyEl('fdLegacyResult').replaceChildren();}
function legacyParse(text){
 const lines=String(text).trim().split(/\r?\n/).filter(x=>x.trim());if(!lines.length||lines.length>1001)throw Error('1–1000 günlük tarih, giriş ve çıkış satırı girin.');const rows=[],seen=new Set();
 for(const [i,line]of lines.entries()){if(i===0&&/^tarih[\t; ]/i.test(line))continue;const cells=line.trim().split(/[\t;]+| +/);if(cells.length!==3)throw Error((i+1)+'. satır: tarih, giriş ve çıkış olmak üzere üç alan gerekli.');let[date,entry,exit]=cells;const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(date);if(m)date=m[3]+'-'+m[2]+'-'+m[1];const dt=new Date(date+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(dt.getTime())||dt.toISOString().slice(0,10)!==date||Number(date.slice(0,4))<2017)throw Error((i+1)+'. satırın tarihi geçersiz.');if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(entry)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(exit)||exit===entry)throw Error((i+1)+'. satırın saatleri geçersiz.');if(seen.has(date))throw Error(date+' birden fazla yazılmış.');seen.add(date);const next=new Date(date+'T12:00:00Z');if(exit<entry)next.setUTCDate(next.getUTCDate()+1);rows.push({date,entry,exit,exitDate:next.toISOString().slice(0,10)});}
 if(rows.length>1000)throw Error('En fazla 1000 gün aktarılabilir.');if(!rows.length)throw Error('Aktarılacak saat bulunamadı.');return rows.sort((a,b)=>a.date.localeCompare(b.date));
}
async function legacyRead(module,pId,valid){const out=[];for(let offset=0;offset<20000;offset+=500){assertCurrent(true);if(!valid())throw Error('Aktarım seçimi değişti.');const{data,error}=await supabaseClient.from('portal_records').select('legacy_id,data').eq('company_id',aktifSirketId()).eq('module',module).eq('employee_legacy_id',pId).order('legacy_id').range(offset,offset+499);assertCurrent(true);if(!valid())throw Error('Aktarım seçimi değişti.');if(error)throw error;out.push(...(data||[]));if(!data||data.length<500)return out;}throw Error('Bu personelin kayıt sayısı aktarım sınırını aşıyor.');}
function legacyClock(value){if(!value)return '';const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',hour12:false}).format(d):'';}
function legacyLocalDate(value){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));}
function legacySame(record,row){const endDate=row.exitDate||row.date;return String(record.giris||legacyClock(record.girisZamani))===row.entry&&String(record.cikis||legacyClock(record.cikisZamani))===row.exit&&(record.cikisZamani?legacyLocalDate(record.cikisZamani)===endDate:endDate===row.date);}
async function legacyPlan(pId,rows,valid){
 const person=personeller.find(p=>String(p.id)===pId&&aktifSirketeAit(p));if(!person)throw Error('Personel seçin.');const remote=await legacyRead('vardiya',pId,valid),leaves=await legacyRead('izinler',pId,valid),local=magicpassKayitlari('magicpassDuzeltme').filter(r=>String(r.pId)===pId);vardiyaKayitlari=vardiyaKayitlari.filter(r=>!(r.kaynak==='legacyScreenshot'&&String(r.pId)===pId&&rows.some(x=>x.date===r.tarih&&legacySame(r,x))&&!remote.some(x=>String(x.legacy_id)===String(r.id))));const planned=rows.map(row=>{
  const leave=leaves.find(x=>x.data.baslangic<=row.date&&x.data.bitis>=row.date);if(leave)return{...row,status:'leave',label:'İzinli — korunacak'};
  if(!fdPersonelTarihIstihdami(person,row.date))return{...row,status:'employment',label:'Çalışma dönemi dışında — atlandı'};
  const manual=remote.filter(x=>x.data.kayitTipi==='magicpassDuzeltme'&&x.data.tarih===row.date).map(x=>x.data),draft=local.filter(x=>x.tarih===row.date&&x.kaynak!=='legacyScreenshot'&&!manual.some(r=>String(r.id)===String(x.id)));if(manual.length||draft.length){if(draft.length)return{...row,status:'conflict',label:'Kaydedilmemiş yerel saat — önce kaydı kontrol edin'};const all=manual;return{...row,status:all.every(x=>legacySame(x,row))?'same':'conflict',label:all.every(x=>legacySame(x,row))?'Zaten kayıtlı':'Farklı mevcut saat — korunacak'};}
  const exitDate=row.exitDate||row.date,overnight=exitDate!==row.date,startBound=row.date+(overnight?'T12:00:00':'T00:00:00'),endBound=exitDate+(overnight?'T12:00:00':'T23:59:59'),raw=remote.filter(x=>x.data.kayitTipi==='magicpassHareket').map(x=>String(x.data.zamanDamgasi||'')).filter(t=>t>=startBound&&t<=endBound).sort(),entryStamp=row.date+'T'+row.entry,exitStamp=exitDate+'T'+row.exit;
  if(raw.length>=2){const same=raw[0].slice(0,16)===entryStamp&&raw.at(-1).slice(0,16)===exitStamp;return{...row,status:same?'same':'conflict',label:same?'Zaten kayıtlı':'Farklı cihaz saatleri — korunacak'};}if(raw.length===1&&![entryStamp,exitStamp].includes(raw[0].slice(0,16)))return{...row,status:'conflict',label:'Farklı cihaz saati — korunacak'};
  return{...row,status:'new',label:'Yeni kayıt'};
 });return{pId,name:person.ad,rows:planned,remoteSignature:JSON.stringify(remote),leaveSignature:JSON.stringify(leaves)};
}
function legacyRender(plan,message=''){
 const host=legacyEl('fdLegacyResult');host.replaceChildren();const counts={};for(const row of plan.rows)counts[row.status]=(counts[row.status]||0)+1;const p=document.createElement('p');p.textContent=message||plan.name+' · '+(counts.new||0)+' yeni gün · '+(counts.same||0)+' zaten kayıtlı · '+(counts.leave||0)+' izinli · '+(counts.conflict||0)+' farklı kayıt';p.setAttribute('role','status');host.append(p);
 const wrap=document.createElement('div');wrap.style.cssText='max-height:240px;overflow:auto';const table=document.createElement('table');table.style.width='100%';const header=table.createTHead().insertRow();for(const label of ['Tarih','Giriş','Çıkış','Durum']){const th=document.createElement('th');th.textContent=label;header.append(th);}const body=table.createTBody();for(const row of plan.rows){const tr=body.insertRow();for(const text of [row.date.slice(8)+'.'+row.date.slice(5,7)+'.'+row.date.slice(0,4),row.entry,row.exit+(row.exitDate&&row.exitDate!==row.date?' ('+row.exitDate.slice(8)+'.'+row.exitDate.slice(5,7)+'.'+row.exitDate.slice(0,4)+')':''),row.label])tr.insertCell().textContent=text;}wrap.append(table);host.append(wrap);legacyEl('fdLegacySave').disabled=!(counts.new>0)||Boolean(counts.conflict);return counts;
}
async function legacyPreviewClick(){assertCurrent(true);if(busy||!visible())return;legacyInvalidate();busy=true;const ticket=generation,pId=legacyEl('fdLegacyPerson').value,text=legacyEl('fdLegacyText').value,valid=()=>current()&&visible()&&ticket===generation&&pId===legacyEl('fdLegacyPerson').value&&text===legacyEl('fdLegacyText').value;try{const rows=legacyParse(text),plan=await legacyPlan(pId,rows,valid);if(!valid())return;legacyPreview={...plan,text,ticket};legacyRender(plan);}catch(error){if(current()&&visible())legacyEl('fdLegacyResult').textContent=error.message;}finally{busy=false;}}
async function legacySaveClick(){
 assertCurrent(true);if(busy||!visible()||!legacyPreview)return;const plan=legacyPreview,pId=plan.pId,ticket=generation,text=legacyEl('fdLegacyText').value,valid=()=>current()&&visible()&&ticket===generation&&pId===legacyEl('fdLegacyPerson').value&&text===legacyEl('fdLegacyText').value;busy=true;legacyEl('fdLegacySave').disabled=true;let candidates=[];
 try{
  if(!valid()||text!==plan.text)throw Error('Seçim değişti; önizlemeyi yenileyin.');const fresh=await legacyPlan(pId,plan.rows,valid);if(JSON.stringify(fresh.rows)!==JSON.stringify(plan.rows)||fresh.remoteSignature!==plan.remoteSignature||fresh.leaveSignature!==plan.leaveSignature)throw Error('Kayıtlar değişti; önizlemeyi yenileyin.');const adds=fresh.rows.filter(x=>x.status==='new');if(!adds.length||fresh.rows.some(x=>x.status==='conflict'))throw Error('Kaydedilecek uygun kayıt yok.');
  if(!(await fdBulkConfirm(plan.name+' için '+adds.length+' günün giriş–çıkış saatleri kaydedilecek. Mevcut kayıtlar ve izinler korunacak.','Geçmiş Saatleri Aktar','Toplu Kaydet'))||!valid())return;assertCurrent(true);const now=Date.now(),company=aktifSirketId();candidates=adds.map((r,i)=>{const start=new Date(r.date+'T'+r.entry+':00+03:00').toISOString(),end=new Date((r.exitDate||r.date)+'T'+r.exit+':00+03:00').toISOString();return{id:'mduz_legacy_'+pId+'_'+r.date,kayitTipi:'magicpassDuzeltme',sirketId:company,pId,tarih:r.date,giris:r.entry,cikis:r.exit,girisZamani:start,cikisZamani:end,calismaAraliklari:[{girisZamani:start,cikisZamani:end}],aciklama:'Akınsoft geçmiş kayıt aktarımı · kullanıcı ekran görüntüsünden toplu aktarım',kaynak:'legacyScreenshot',zaman:now+i};});
  const existingIds=new Set(vardiyaKayitlari.map(x=>String(x.id)));if(candidates.some(x=>existingIds.has(x.id)))throw Error('Aktarım kimliği zaten mevcut; önizlemeyi yenileyin.');vardiyaKayitlari.push(...candidates);yuklenenVeriler.add('vardiya');let saveError=null;try{await supabaseVerileriKaydet({modul:'vardiya',personelId:pId,tarihler:adds.map(x=>x.date)});}catch(error){saveError=error;}if(!valid())return;
  const server=await legacyRead('vardiya',pId,valid),confirmed=candidates.filter(x=>server.some(r=>r.legacy_id===x.id&&magicpassDuzeltmeKayitlariAyniMi(r.data,x))),confirmedIds=new Set(confirmed.map(x=>x.id));vardiyaKayitlari=vardiyaKayitlari.filter(x=>!candidates.some(c=>c.id===x.id&&!confirmedIds.has(c.id)&&magicpassDuzeltmeKayitlariAyniMi(x,c)));
  if(confirmed.length!==candidates.length)throw Error(confirmed.length+'/'+candidates.length+' gün sunucuda doğrulandı. Kalanları yeniden önizleyin.'+(saveError?' '+saveError.message:''));legacyInvalidate();legacyRender(fresh,confirmed.length+' gün kaydedildi ve sunucudan doğrulandı. Mevcut kayıtlar ve izinler korundu.');legacyEl('fdLegacySave').disabled=true;magicpassAylikCizelgeyiCiz();
 }catch(error){if(current()&&visible()){legacyInvalidate();legacyEl('fdLegacyResult').textContent=error.message+' Kaydetmeden önce yeniden önizleyin.';}}
 finally{busy=false;}
}
function legacyInit(){initHours();for(const id of ['fdLegacyText','fdLegacyPerson'])legacyEl(id).addEventListener(id==='fdLegacyText'?'input':'change',legacyInvalidate,{signal:legacyEvents.signal});legacyEl('fdLegacyPreview').addEventListener('click',()=>legacyPreviewClick(),{signal:legacyEvents.signal});legacyEl('fdLegacySave').addEventListener('click',()=>legacySaveClick(),{signal:legacyEvents.signal});}

return{init(){assertCurrent();legacyInit();stylesInOriginalOrder();observer=new MutationObserver(()=>{if(!visible()||document.getElementById('magicpassApp')?.style.display==='none')cancel()});observer.observe(document.getElementById('modalMagicpassTopluSaat'),{attributes:true,attributeFilter:['style']});const app=document.getElementById('magicpassApp');if(app)observer.observe(app,{attributes:true,attributeFilter:['style']})},open(){assertCurrent();if(busy)return false;cancel();const result=magicpassTopluSaatDoldurmaAc();legacyOpen();return result},api:{magicpassTopluSaatAktifPersonelleri(...args){assertCurrent();return magicpassTopluSaatAktifPersonelleri(...args)},magicpassTopluSaatPersonelleriniCiz(...args){assertCurrent();return magicpassTopluSaatPersonelleriniCiz(...args)},magicpassTopluSaatTumunuSec(...args){assertCurrent();return magicpassTopluSaatTumunuSec(...args)},magicpassTopluSaatSecimOzetiniGuncelle(...args){assertCurrent();return magicpassTopluSaatSecimOzetiniGuncelle(...args)},magicpassTopluSaatVardiyaDegisti(...args){assertCurrent();return magicpassTopluSaatVardiyaDegisti(...args)},fdTopluSaatKapat,async magicpassTopluSaatKaydet(event){event.preventDefault();assertCurrent(true);if(busy||!visible())return;busy=true;const ticket=generation,valid=()=>current()&&ticket===generation&&visible();try{return await magicpassTopluSaatKaydet(event,valid)}finally{busy=false;hideGlobalOverlay()}}},dispose(){legacyEvents.abort();legacyPreview=null;disposed=true;observer?.disconnect();cancel();hideGlobalOverlay();ownedStyle?.remove();document.getElementById('magicpassTopluSaatForm')?.reset();document.getElementById('magicTopluSaatPersoneller')?.replaceChildren()}};
});
