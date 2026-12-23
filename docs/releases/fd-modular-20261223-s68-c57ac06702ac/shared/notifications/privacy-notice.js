(function(){
    const FONKSIYON='kvkk-notice';
    const el=id=>document.getElementById(id);
    const kimlik=()=>JSON.stringify([activeUser?.supabaseUserId,activeUser?.sirketId,activeUser?.rol,activeUser?.sifreDegismeli]);
    let cikisBekleniyor=false;
    let kapsam, kontrolSozu, yenilemeSozu, aktifBelge, kaydediliyor;
    function hataMetni(error,varsayilan='İşlem tamamlanamadı.'){
        return String(error?.message||error?.context?.body?.message||varsayilan);
    }
    // Sunucu yanıt verene kadar arka yüzü kilitle. Teyit penceresi
    // yalnızca okunacak bir metin veya işlem gerektiren hata varsa açılır.
    function beklemeyiBitir(k){
        if(!k?.bekleme)return;
        const {pencere,gecikme}=k.bekleme;
        clearTimeout(gecikme);
        if(pencere.open)pencere.close();
        pencere.remove();
        k.bekleme=null;
    }
    function beklemeyiBaslat(k){
        const pencere=document.createElement('dialog');
        pencere.id='fdOturumBekleme';
        pencere.setAttribute('aria-label','Oturum kontrol ediliyor');
        pencere.setAttribute('aria-busy','true');
        pencere.addEventListener('cancel',e=>e.preventDefault());
        const stil=document.createElement('style');
        stil.textContent=`
            #fdOturumBekleme::backdrop{background:transparent}
            #fdOturumBekleme{border:0;padding:0;outline:0;background:transparent;box-shadow:none;cursor:progress}
            #fdOturumBekleme>div{display:flex;align-items:center;gap:12px;padding:12px 16px;
                border-radius:12px;background:#0f263b;color:#fff;font:500 14px/1.4 system-ui}
            #fdOturumBekleme button{color:inherit;font:inherit;background:transparent;
                border:1px solid #ffffff80;border-radius:7px;padding:6px 10px;cursor:pointer}
        `;
        pencere.append(stil);
        document.body.append(pencere);
        try{pencere.showModal()}catch{
            // Yerleşik dialog desteği olmayan eski tarayıcıda mevcut kilidi koru.
            pencere.remove();
            el('modalKvkkAydinlatma').style.display='flex';
            return;
        }
        const gecikme=setTimeout(()=>{
            if(!guncel(k)||!pencere.open)return;
            const durum=document.createElement('div'),cikis=document.createElement('button');
            durum.setAttribute('role','status');
            cikis.type='button';
            cikis.textContent='Oturumu Kapat';
            cikis.onclick=()=>{if(guncel(k))logout()};
            durum.append('Oturum kontrol ediliyor…',cikis);
            pencere.append(durum);
        },600);
        k.bekleme={pencere,gecikme};
    }
    function temizle(){
        aktifBelge=null;
        el('kvkkModalSurum').textContent='Metin yükleniyor...';
        for(const id of ['kvkkModalIcerik','kvkkModalHata']){
            el(id).textContent='';
            el(id).style.display='none';
        }
        el('kvkkOnaySatiri').style.display='none';
        el('kvkkOkudum').checked=false;
        el('kvkkOnaylaBtn').disabled=true;
        el('kvkkOnaylaBtn').textContent='Okudum, Devam Et';
    }
    // Aynı kullanıcı tekrar giriş yapsa bile önceki isteğin sonucu geçersizdir.
    function sifirla(kapaniyor=false){
        cikisBekleniyor=kapaniyor;
        beklemeyiBitir(kapsam);
        kapsam=null;
        kontrolSozu=yenilemeSozu=null;
        kaydediliyor=false;
        if(el('modalKvkkAydinlatma')){
            temizle();
            if(kapaniyor)el('kvkkModalYukleniyor').style.display='block';
            else el('modalKvkkAydinlatma').style.display='none';
        }
    }
    window.fdKvkkOturumunuSifirla=sifirla;
    function mevcutKapsam(){
        if(kapsam?.kimlik!==kimlik()){
            sifirla();
            kapsam={kimlik:kimlik()};
        }
        return kapsam;
    }
    const guncel=k=>k===kapsam && k.kimlik===kimlik();
    function oturumBitti(){
        return Object.assign(new Error('Oturumunuz sona erdi. Lütfen yeniden giriş yapın.'),{oturumBitti:true});
    }
    function tokenAl(sonuc){
        const {data,error}=sonuc;
        if(error){
            if(error.name==='AuthSessionMissingError'||['session_not_found','refresh_token_not_found','refresh_token_already_used','session_expired'].includes(error.code))throw oturumBitti();
            throw error;
        }
        const session=data?.session;
        if(session?.user?.id && session.user.id!==activeUser?.supabaseUserId)throw oturumBitti();
        return session?.access_token;
    }
    async function cagir(body,contextCheck=()=>{}){
        if(cikisBekleniyor)throw Error('Oturum kapatılıyor.');
        const k=mevcutKapsam();
        function kontrol(){
            if(!guncel(k)||!activeUser)throw Error('Oturum değişti.');
            contextCheck();
        }
        kontrol();
        if(!SUPABASE_MODE||!supabaseClient)throw new Error('KVKK kaydı için güvenli oturum gerekli.');
        const auth=supabaseClient.auth;
        async function oku(){
            kontrol();
            const sonuc=await auth.getSession();
            kontrol();
            return tokenAl(sonuc);
        }
        let token=await oku();
        if(!token){
            await new Promise(resolve=>setTimeout(resolve,250));
            token=await oku();
            if(!token)throw oturumBitti();
        }
        // Yalnızca metni okurken geçici bağlantı hatasını bir kez yeniden dene.
        let tekrar=body.action==='get-active', yenilendi=false;
        for(;;){
            kontrol();
            let yanit, data;
            const iptal=new AbortController();
            const sure=setTimeout(()=>iptal.abort(),15000);
            try{
                yanit=await fetch(SUPABASE_URL+'/functions/v1/'+FONKSIYON,{
                    method:'POST',signal:iptal.signal,
                    headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'apikey':SUPABASE_PUBLISHABLE_KEY},
                    body:JSON.stringify(body)
                });
                kontrol();
                if(yanit.status!==401 && ![502,503,504].includes(yanit.status))data=await yanit.json();
            }catch(error){
                kontrol();
                if(!tekrar||error.name==='SyntaxError')throw Error('KVKK sunucusundan geçerli yanıt alınamadı. Lütfen yeniden deneyin.');
                yanit=null;
            }finally{clearTimeout(sure)}
            kontrol();
            if(!yanit||[502,503,504].includes(yanit.status)){
                if(!tekrar)throw Error('KVKK sunucusuna ulaşılamadı. Lütfen yeniden deneyin.');
                tekrar=false;
                await new Promise(resolve=>setTimeout(resolve,400));
                token=await oku();
                if(!token)throw oturumBitti();
                continue;
            }
            if(yanit.status===401){
                if(yenilendi)throw Error('Oturum şu anda doğrulanamadı. Yeniden deneyin veya oturumu kapatıp giriş yapın.');
                yenilendi=true;
                const son=await oku();
                if(!son)throw oturumBitti();
                if(son!==token){token=son;continue}
                // Eşzamanlı kontrollerde aynı yenileme anahtarını iki kez kullanma.
                kontrol();
                if(!yenilemeSozu){
                    yenilemeSozu=auth.refreshSession().finally(()=>{if(guncel(k))yenilemeSozu=null});
                }
                const sonuc=await yenilemeSozu;
                kontrol();
                if(sonuc.error){
                    const yeni=await oku();
                    if(yeni && yeni!==token){token=yeni;continue}
                }
                token=tokenAl(sonuc);
                if(!token)throw oturumBitti();
                continue;
            }
            if(!yanit.ok||!data?.success)throw Error(data?.message||('KVKK sunucusu hatası: '+yanit.status));
            return data;
        }
    }

    async function kontrolEt(k){
        temizle();
        const modal=el('modalKvkkAydinlatma');
        modal.style.display='none';
        el('kvkkModalYukleniyor').style.display='block';
        beklemeyiBaslat(k);
        try{
            const sonuc=await cagir({action:'get-active'});
            if(!guncel(k))return false;
            if(sonuc.acknowledged===true){
                modal.style.display='none';
                return true;
            }
            if(sonuc.acknowledged!==false||!sonuc.document?.content?.trim())throw Error('Aydınlatma metni alınamadı.');
            aktifBelge=sonuc.document;
            el('kvkkModalIcerik').textContent=aktifBelge.content;
            el('kvkkModalIcerik').style.display='block';
            el('kvkkModalSurum').textContent=(aktifBelge.title||'KVKK Aydınlatma Metni')+' · Sürüm '+(aktifBelge.version||'-');
            el('kvkkOnaySatiri').style.display='flex';
            modal.style.display='flex';
        }catch(error){
            if(!guncel(k))return false;
            if(error.oturumBitti){
                fdGirisEkraninaDon(error.message);
                return false;
            }
            el('kvkkModalSurum').textContent='Kontrol tamamlanamadı';
            const alan=el('kvkkModalHata');
            alan.textContent=hataMetni(error,'Aydınlatma metni alınamadı.');
            const tekrar=document.createElement('button');
            tekrar.type='button';
            tekrar.className='btn-modern btn-detail-modern';
            tekrar.style.marginTop='10px';
            tekrar.textContent='Yeniden Dene';
            tekrar.onclick=()=>window.fdKvkkErisimKontrolu(true);
            alan.append(document.createElement('br'),tekrar);
            alan.style.display='block';
            modal.style.display='flex';
        }finally{
            beklemeyiBitir(k);
            if(guncel(k))el('kvkkModalYukleniyor').style.display='none';
        }
        return false;
    }
    window.fdKvkkErisimKontrolu=async function(){
        if(cikisBekleniyor)return false;
        if(!activeUser||!SUPABASE_MODE){sifirla();return true}
        if(['Personel','Yonetici','IsgUzmani','IsyeriHekimi'].includes(activeUser.rol)&&activeUser.sifreDegismeli){sifirla();return false}
        const k=mevcutKapsam();
        if(kaydediliyor)return false;
        if(!kontrolSozu)kontrolSozu=kontrolEt(k).finally(()=>{if(guncel(k))kontrolSozu=null});
        return kontrolSozu;
    };
    window.kvkkAydinlatmayiOnayla=async function(){
        const k=kapsam;
        if(!k||!guncel(k)||!aktifBelge||kaydediliyor||!el('kvkkOkudum').checked)return;
        kaydediliyor=true;
        const dugme=el('kvkkOnaylaBtn');
        dugme.disabled=true;
        dugme.textContent='Kaydediliyor...';
        try{
            await cagir({action:'accept',userAgent:navigator.userAgent});
            if(!guncel(k))return;
            temizle();
            el('modalKvkkAydinlatma').style.display='none';
            showToast('KVKK aydınlatma teyidiniz kaydedildi.','success');
        }catch(error){
            if(!guncel(k))return;
            if(error.oturumBitti){fdGirisEkraninaDon(error.message);return}
            showToast(hataMetni(error,'KVKK teyidi kaydedilemedi.'),'error');
            dugme.disabled=!el('kvkkOkudum').checked;
        }finally{
            if(guncel(k)){kaydediliyor=false;dugme.textContent='Okudum, Devam Et'}
        }
    };
    /* Settings UI moved to modules/ayarlar. */
    window.kvkkPersonelDurumunuYukle=async function(employeeId,fdIsCurrent=null){
        const fdCurrent=()=>typeof fdIsCurrent!=='function'||fdIsCurrent();if(!fdCurrent())return;
        const alan=document.getElementById('personelKvkkDurumu');if(!alan)return;alan.textContent='Onay kaydı kontrol ediliyor...';
        try{const sonuc=await cagir({action:'employee-status',employeeId:String(employeeId||'')},()=>{if(!fdCurrent())throw Error('Personel kartı değişti.');}),durum=sonuc.status;if(!durum){alan.innerHTML='<span style="color:#b45309;font-weight:800;">Yürürlükte bir aydınlatma metni bulunmuyor.</span>';return}if(durum.acknowledged){alan.innerHTML='<span class="badge" style="background:#dcfce7;color:#166534;">✓ Teyit Edildi</span><div style="margin-top:7px;"><strong>Sürüm '+escapeDashboardText(durum.version||'-')+'</strong> · '+new Date(durum.acceptedAt).toLocaleString('tr-TR')+'</div>'}else alan.innerHTML='<span class="badge" style="background:#fee2e2;color:#b91c1c;">Teyit Edilmedi</span><div style="margin-top:7px;">Personel, yürürlükteki '+escapeDashboardText(durum.version||'-')+' sürümünü henüz teyit etmedi.</div>'}
        catch(error){if(!fdCurrent())return;alan.innerHTML='<span style="color:#b91c1c;">'+escapeDashboardText(hataMetni(error,'Onay kaydı alınamadı.'))+'</span>'}
    };
    const oncekiShowHub=window.showHub;
    if(typeof oncekiShowHub==='function')window.showHub=function(){const sonuc=oncekiShowHub.apply(this,arguments);if(!(['Personel','Yonetici'].includes(activeUser?.rol)&&activeUser?.sifreDegismeli))fdKvkkErisimKontrolu();return sonuc};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(activeUser&&!(['Personel','Yonetici'].includes(activeUser.rol)&&activeUser.sifreDegismeli))fdKvkkErisimKontrolu()});else if(activeUser&&!(['Personel','Yonetici'].includes(activeUser.rol)&&activeUser.sifreDegismeli))fdKvkkErisimKontrolu();
window.fdKvkkSettingsTransport=Object.freeze({cagir,hataMetni});
})();

