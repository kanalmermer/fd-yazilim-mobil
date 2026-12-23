function fdPuantajYenilemeAnligi(yil) {
    const clone=x=>JSON.parse(JSON.stringify(x));
    return {oturum:fdPortalVeriOturumu(),personelId:String(activeUser?.tcNo||''),yil,local:clone(puantajVerileri),baseline:JSON.parse(veriSonKayitGoruntuleri.get('puantaj')||'[]')};
}
function fdPuantajYenilemeyiUygula(rows,before) {
    if(!fdPortalVeriOturumuGecerli(before.oturum)||before.personelId!==String(activeUser?.tcNo||''))return false;
    const clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),scope=r=>String(r.tarih||'').slice(0,4)===String(before.yil),map=xs=>new Map(xs.filter(scope).map(r=>[String(r.id),r]));
    const baseline=JSON.parse(veriSonKayitGoruntuleri.get('puantaj')||'[]'),initial=map(before.local),initialBase=map(before.baseline),current=map(puantajVerileri),currentBase=map(baseline),remote=map(rows);
    const preview=window.fdPuantajOnbellekOnizlemesi,eligible=preview?.oturum===before.oturum&&preview.personelId===before.personelId,cached=eligible?map(preview.kayitlar):new Map(),reconciled=new Set();
    const local=puantajVerileri.filter(r=>!scope(r)),nextBase=baseline.filter(r=>!scope(r));
    for(const id of new Set([...remote.keys(),...current.keys(),...currentBase.keys(),...cached.keys()])){
        const value=current.get(id),expected=currentBase.get(id),start=initial.get(id),startBase=initialBase.get(id);
        const changed=!same(value,start)||!same(expected,startBase),dirty=startBase===undefined&&cached.has(id)?!same(start,cached.get(id)):!same(start,startBase);
        if(changed||dirty){if(value!==undefined)local.push(value);if(expected!==undefined)nextBase.push(expected);}
        else{reconciled.add(id);if(remote.has(id)){const r=remote.get(id),normalized={...r,pId:String(r.pId||''),tarih:String(r.tarih||'').split('T')[0],durum:String(r.durum||'').toUpperCase()};local.push(clone(normalized));nextBase.push(clone(normalized));}}
    }
    puantajVerileri=local;veriSonKayitGoruntuleri.set('puantaj',JSON.stringify(nextBase));yuklenenVeriler.add('puantaj');
    if(eligible)preview.kayitlar=preview.kayitlar.filter(r=>!reconciled.has(String(r.id)));return true;
}

function supabaseKayitAnahtari(modul, kayit, index) {
        if (kayit?.id !== undefined && kayit?.id !== null && String(kayit.id)) return String(kayit.id);
        if (modul === 'puantaj') return [kayit?.pId || '', kayit?.tarih || '', kayit?.kayitTipi || kayit?.durum || ''].join('|');
        if (modul === 'ekOdemeler') return [kayit?.pId || '', kayit?.ay || '', kayit?.kalem || ''].join('|');
        if (modul === 'izinler') return [kayit?.pId || '', kayit?.baslangic || '', kayit?.bitis || '', kayit?.tur || '', index].join('|');
        return String(kayit?.pId || kayit?.username || kayit?.ad || index);
    }

function supabaseKayitYili(modul, kayit) {
        const kaynak = modul === 'kiratakip'
            ? (kayit?.giderYili || kayit?.baslangic || kayit?.baslangicAy || kayit?.ay || kayit?.donem || kayit?.tarih)
            : (modul === 'ekOdemeler' ? kayit?.ay : (modul === 'izinler' ? kayit?.baslangic : (modul === 'vardiya' ? kayit?.haftaBaslangic : kayit?.tarih)));
        const eslesme = String(kaynak || '').match(/^(\d{4})/);
        return eslesme ? Number(eslesme[1]) : Number(aktifKayitYili || new Date().getFullYear());
    }

function supabasePersonelKimligi(kayit, modul = '') {
        if (modul === 'personeller') return String(kayit?.id || kayit?.tcNo || '');
        return String(kayit?.pId || kayit?.personelId || kayit?.tcNo || '');
    }

function supabaseKapaliDonemHatasiMi(error) {
        return /20\d{2}-(0[1-9]|1[0-2]) d[oö]nemi kapal[ıi]d[ıi]r/i.test(String(error?.message || error || ''));
    }

function supabaseKapaliDonemAyiniBul(error) {
        return String(error?.message || error || '').match(/20\d{2}-(?:0[1-9]|1[0-2])/)?.[0] || '';
    }

function supabaseYerelKaydiGeriAl(anahtar, legacyId, eskiJson) {
        const liste = veriDizisiniGetir(anahtar);
        const index = liste.findIndex((kayit, sira) => supabaseKayitAnahtari(anahtar, kayit, sira) === legacyId);
        if (eskiJson === undefined) {
            if (index !== -1) liste.splice(index, 1);
            return;
        }
        const eskiKayit = JSON.parse(eskiJson);
        if (index === -1) liste.push(eskiKayit);
        else liste[index] = eskiKayit;
    }

function supabaseKullaniciEpostalari(kullaniciAdi) {
        const temiz = String(kullaniciAdi || '').trim().toLocaleLowerCase('tr-TR')
            .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
            .replace(/[^a-z0-9._-]/g, '');
        return [`${temiz}@fd-yazilim.local`, `${temiz}@kanalportal.local`];
    }

function fdPortalVeriOturumu() { return String(activeUser?.supabaseUserId || '') + '|' + String(activeUser?.sirketId || '') + '|' + String(activeUser?.rol || ''); }

function fdPortalVeriOturumuGecerli(oturum) { return oturum === fdPortalVeriOturumu() && !!activeUser?.sirketId && !['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol); }

function supabaseDiziAta(anahtar, kayitlar) {
        if (['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol)) return false;
        if (anahtar === 'personeller') personeller = kayitlar.map(item => ({ ...item, id: String(item.id) }));
        if (anahtar === 'izinler') {
            const sunucuIdleri = new Set(kayitlar.map(item => String(item.id)));
            const sirketId = aktifSirketId();
            const bekleyenler = izinBekleyenKayitlariOku().filter(item => String(item.sirketId || '') === String(sirketId));
            const onbellekYeniMi = izinYerelOnbellekZamani > 0 && Date.now() - izinYerelOnbellekZamani < 14 * 24 * 60 * 60 * 1000;
            const onbellektekiler = onbellekYeniMi ? izinYerelOnbellekKopyasi.filter(item => !item.sirketId || String(item.sirketId) === String(sirketId)) : [];
            const adayHaritasi = new Map([...bekleyenler, ...onbellektekiler]
                .filter(item => item?.id !== undefined && !sunucuIdleri.has(String(item.id)))
                .map(item => [String(item.id), item]));
            izinKurtarmaAdaylari = [...adayHaritasi.values()];
            izinler = kayitlar;
        }
        if (anahtar === 'kullanicilar') kullanicilar = kayitlar;
        if (anahtar === 'puantaj') puantajVerileri = kayitlar.map(item => ({ ...item, pId: String(item.pId || ''), tarih: String(item.tarih || '').split('T')[0], durum: String(item.durum || '').toUpperCase() }));
        if (anahtar === 'avanslar') avanslar = kayitlar;
        if (anahtar === 'ekOdemeler') ekOdemeler = kayitlar;
        if (anahtar === 'kkd') kkdKayitlari = kayitlar;
        if (anahtar === 'vardiya') vardiyaKayitlari = kayitlar;
        if (anahtar === 'irsaliyeler') tasimaIrsaliyeleri = kayitlar;
        if (anahtar === 'kiratakip') kiraKayitlari = kayitlar;
        if (anahtar === 'ihracat') ihracatFirmalari = kayitlar.map(item=>({ ...item, yuklemeler:Array.isArray(item.yuklemeler)?item.yuklemeler:[] }));
        if (anahtar === 'icralar') icralar = kayitlar.map(item => ({ ...item, kesintiler: Array.isArray(item.kesintiler) ? item.kesintiler : [] }));
        if (anahtar === 'araclar') araclar = kayitlar.map(item => ({ ...item, bakimlar:Array.isArray(item.bakimlar) ? item.bakimlar : [], mtvOdemeleri:Array.isArray(item.mtvOdemeleri) ? item.mtvOdemeleri : [], sigortaGecmisi:Array.isArray(item.sigortaGecmisi) ? item.sigortaGecmisi : [], vizeGecmisi:Array.isArray(item.vizeGecmisi) ? item.vizeGecmisi : [], trafikCezalari:Array.isArray(item.trafikCezalari) ? item.trafikCezalari : [] }));
        if (anahtar === 'akaryakit') akaryakitKayitlari = kayitlar;
        if (anahtar === 'subeler') subeler = kayitlar;
        yuklenenVeriler.add(anahtar);
        veriKayitGoruntusunuYenile(anahtar);
    }

// Only callers with a cancellation signal own their reads. A cancelled request
// must not keep the next report (or a different screen) waiting on a shared job.
function fdIptalliOkuma(sorgu, signal) {
        if (!signal) return sorgu;
        if (signal.aborted) return Promise.reject(signal.reason);
        if (typeof sorgu.abortSignal === 'function') sorgu = sorgu.abortSignal(signal);
        return new Promise((resolve, reject) => {
            const iptal = () => reject(signal.reason);
            signal.addEventListener('abort', iptal, { once:true });
            Promise.resolve(sorgu).then(resolve, reject).finally(() => signal.removeEventListener('abort', iptal));
        });
    }

async function supabaseSirketiYukle(signal) {
        if (!activeUser?.sirketId) return;
        const fdVeriOturumu = fdPortalVeriOturumu();
        if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
        const { data, error } = await fdIptalliOkuma(supabaseClient.from('companies').select('id,short_name,title,data').eq('id', activeUser.sirketId).maybeSingle(), signal);
        if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
        if (error) throw error;
        const sirket = data ? { ...(data.data || {}), id: data.id, kisaAd: data.short_name || data.data?.kisaAd || '', unvan: data.title || data.data?.unvan || '' } : null;
        sirketler = sirket ? [sirket] : [];
        uygulamaAyarlari = { ...VARSAYILAN_UYGULAMA_AYARLARI, ...(data?.data?.uygulamaAyarlari || {}) };
        if (['Admin','Yonetici'].includes(activeUser?.rol)) {
            try {
                const { data:ortakYedek } = await fdIptalliOkuma(supabaseClient.from('portal_settings').select('value').eq('company_id',activeUser.sirketId).eq('setting_key','bulut_yedekleme').maybeSingle(), signal);
                if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
                if (ortakYedek?.value && !data?.data?.uygulamaAyarlari?.yedekleme) uygulamaAyarlari.yedekleme = { ...VARSAYILAN_UYGULAMA_AYARLARI.yedekleme, ...ortakYedek.value };
            } catch (error) { if (signal?.aborted) throw error; console.warn('Ortak yedekleme ayarı okunamadı:', error); }
        }
        try {
            const { data:ortakRenk, error:renkHatasi } = await fdIptalliOkuma(supabaseClient.from('portal_settings').select('value').eq('company_id',activeUser.sirketId).eq('setting_key','puantaj_renkleri').maybeSingle(), signal);
            if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
            if (renkHatasi) throw renkHatasi;
            if (ortakRenk?.value) uygulamaAyarlari.puantajRenkleri = ortakRenk.value;
        } catch (error) { if (signal?.aborted) throw error; console.warn('Puantaj renk ayarı ayrı kayıttan okunamadı:', error); }
        if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
        if (typeof fdPuantajRenkleriniUygula === 'function') fdPuantajRenkleriniUygula();
        izinAyarEtiketleriniGuncelle();
        const izinSebepAlani = document.getElementById('izinSebep');
        if (izinSebepAlani && (!izinSebepAlani.value || izinSebepAlani.value === VARSAYILAN_UYGULAMA_AYARLARI.varsayilanIzinSebebi)) izinSebepAlani.value = varsayilanIzinSebebi();
        yuklenenVeriler.add('sirketler');
        veriKayitGoruntusunuYenile('sirketler');
        await fdIptalliOkuma(alanAdiTescilBelgesiniGoster(uygulamaAyarlari.alanAdiTescilBelgesi), signal);
    }

async function supabaseKullanicilariYukle() {
        if (!SUPABASE_MODE || !activeUser?.sirketId || !['Admin', 'Yonetici'].includes(activeUser.rol)) {
            kullanicilar = [];
            return;
        }
        const fdVeriOturumu = fdPortalVeriOturumu();
        const tumKayitlar = [];
        const paketBoyutu = 1000;
        for (let baslangic = 0; ; baslangic += paketBoyutu) {
            const { data, error } = await supabaseClient.from('user_directory')
                .select('legacy_username, role, data')
                .eq('company_id', activeUser.sirketId)
                .order('legacy_username')
                .range(baslangic, baslangic + paketBoyutu - 1);
            if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) return;
            if (error) throw error;
            const paket = data || [];
            tumKayitlar.push(...paket);
            if (paket.length < paketBoyutu) break;
        }
        kullanicilar = tumKayitlar.map(kayit => ({
            username: String(kayit.legacy_username || ''),
            rol: String(kayit.role || 'Personel'),
            tcNo: String(kayit.data?.tcNo || ''),
            ad: String(kayit.data?.fullName || ''),
            sifreDegismeli: Boolean(kayit.data?.mustChangePassword),
            sifreKaynagi: String(kayit.data?.passwordSource || ''),
            sirketId: activeUser.sirketId
        }));
    }

function fdUzakImzaAnahtari(anahtar, yil) {
        const yilEki = anahtar === 'puantaj' ? String(yil || '') : 'tum';
        return `${String(activeUser?.sirketId || '')}|${anahtar}|${yilEki}`;
    }

function fdUzakImzayiSatirlardanKaydet(anahtar, yil, satirlar) {
        if (!Array.isArray(satirlar) || (satirlar.length && !satirlar.every(satir => satir?.updated_at))) return;
        const sonGuncelleme = satirlar.reduce((son, satir) => String(satir?.updated_at || '') > son ? String(satir.updated_at) : son, '');
        fdUzakVeriImzalari.set(fdUzakImzaAnahtari(anahtar, yil), `${satirlar.length}:${sonGuncelleme}`);
    }

async function fdUzakAnahtarImzasiniGetir(anahtar, yil, signal) {
        const fdVeriOturumu = fdPortalVeriOturumu();
        let sorgu = supabaseClient.from('portal_records')
            .select('updated_at', { count:'exact' })
            .eq('company_id', activeUser.sirketId)
            .eq('module', anahtar)
            .order('updated_at', { ascending:false })
            .limit(1);
        if (anahtar === 'puantaj') sorgu = sorgu.eq('record_year', Number(yil));
        const { data, error, count } = await fdIptalliOkuma(sorgu, signal);
        if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) throw new Error('Oturum değişti; veri kontrolü iptal edildi.');
        if (error) throw error;
        return `${Number(count || 0)}:${String(data?.[0]?.updated_at || '')}`;
    }

async function fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil) {
        const imzaAnahtari = fdPortalVeriOturumu() + '|' + fdUzakImzaAnahtari(anahtar, yil);
        const devamEden = fdUzakImzaKontrolSozleri.get(imzaAnahtari);
        if (devamEden) return devamEden;
        const kontrolSozu = fdUzakAnahtarImzasiniGetir(anahtar, yil);
        fdUzakImzaKontrolSozleri.set(imzaAnahtari, kontrolSozu);
        try { return await kontrolSozu; }
        finally { if (fdUzakImzaKontrolSozleri.get(imzaAnahtari) === kontrolSozu) fdUzakImzaKontrolSozleri.delete(imzaAnahtari); }
    }

async function fdUzakDegisenAnahtarlariGetir(anahtarlar, yil, signal) {
        const sonuclar = await Promise.all(anahtarlar.map(async anahtar => ({
            anahtar,
            imza:signal ? await fdUzakAnahtarImzasiniGetir(anahtar, yil, signal) : await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil)
        })));
        const degisenler = [];
        sonuclar.forEach(({ anahtar, imza }) => {
            const imzaAnahtari = fdUzakImzaAnahtari(anahtar, yil);
            const onceki = fdUzakVeriImzalari.get(imzaAnahtari);
            if (onceki === undefined || onceki !== imza) degisenler.push(anahtar);
            if (onceki === undefined || onceki === imza) fdUzakVeriImzalari.set(imzaAnahtari, imza);
        });
        return degisenler;
    }

async function fdUzakModuldeDegisiklikVarMi(anahtarlar, yil) { return (await fdUzakDegisenAnahtarlariGetir(anahtarlar, yil)).length > 0; }

async function fdUzakModulImzalariniYenile(anahtarlar, yil) {
        const sonuclar = await Promise.all(anahtarlar.map(async anahtar => ({ anahtar, imza:await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil) })));
        sonuclar.forEach(({ anahtar, imza }) => fdUzakVeriImzalari.set(fdUzakImzaAnahtari(anahtar, yil), imza));
    }

async function supabasePortalModulKayitlariniTumunuGetir(anahtar, yil, secenekler = {}) {
        const fdVeriOturumu = fdPortalVeriOturumu();
        const fdOkumaGecerli = () => fdPortalVeriOturumuGecerli(fdVeriOturumu) && (typeof secenekler.fdIsCurrent !== 'function' || secenekler.fdIsCurrent());
        if (!fdOkumaGecerli()) return [];
        const tumKayitlar = [];
        const paketBoyutu = 1000;
        const sayfayiOku = async baslangic => {
            if (!fdOkumaGecerli()) return [];
            let sorgu;
            if (activeUser?.rol === 'Personel') {
                sorgu = supabaseClient.rpc('portal_my_module_records', { requested_module:anahtar })
                    .order('id', { ascending:true })
                    .range(baslangic, baslangic + paketBoyutu - 1);
            } else {
                sorgu = supabaseClient.from('portal_records')
                    .select('id,legacy_id,data,record_year,updated_at')
                    .eq('company_id', activeUser.sirketId)
                    .eq('module', anahtar)
                    .order('id', { ascending:true })
                    .range(baslangic, baslangic + paketBoyutu - 1);
            }
            if (anahtar === 'puantaj') sorgu = sorgu.eq('record_year', yil);
            const { data, error } = await fdIptalliOkuma(sorgu, secenekler.fdReadSignal);
            if (!fdOkumaGecerli()) return [];
            if (error) throw error;
            return data || [];
        };
        if (anahtar === 'vardiya' && secenekler.vardiyaHizliOkuma && window.fdAttendanceFast?.readArchive) {
            const imza = activeUser?.rol === 'Personel' ? null : await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil);
            if (!fdOkumaGecerli()) return [];
            const kayitlar = await window.fdAttendanceFast.readArchive(sayfayiOku, paketBoyutu, fdOkumaGecerli);
            if (!fdOkumaGecerli()) return [];
            if (imza !== null) {
                const sonrakiImza = await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil);
                if (!fdOkumaGecerli()) return [];
                if (imza !== sonrakiImza || Number(imza.split(':', 1)[0]) !== kayitlar.length) throw Error('Giriş–çıkış kayıtları yükleme sırasında değişti. Tekrar deneyin.');
            }
            return kayitlar;
        }
        for (let baslangic = 0; ; baslangic += paketBoyutu) {
            const paket = await sayfayiOku(baslangic);
            if (!fdOkumaGecerli()) return [];
            tumKayitlar.push(...paket);
            if (paket.length < paketBoyutu) break;
        }
        return tumKayitlar;
    }

async function supabaseVerileriniYukle(modul = 'giris', kayitYili = '', secenekler = {}) {
        if (!activeUser?.sirketId) return false;
        // Dedicated ISG accounts use the branch-filtered projection endpoint, never payroll/portal records.
        if (['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol)) return false;
        const fdVeriOturumu = fdPortalVeriOturumu();
        const fdYuklemeGecerli = () => fdPortalVeriOturumuGecerli(fdVeriOturumu) && (typeof secenekler.fdIsCurrent !== 'function' || secenekler.fdIsCurrent());
        if (!fdYuklemeGecerli()) return false;
        let veriDegisti = false;
        let onbellekDegisti = false;
        const yil = Number(kayitYili || kayitYiliniSeciliEkrandanBul(modul) || new Date().getFullYear());
        aktifKayitYili = String(yil);
        const puantajKapsamAnahtari = fdVeriOturumu + '|puantaj-yuklu-yil', puantajIstekAnahtari = fdVeriOturumu + '|puantaj-istenen-yil';
        if ((SUPABASE_MODULLERI[modul] || Object.values(SUPABASE_MODULLERI).flat()).includes('puantaj') && (!Array.isArray(secenekler.anahtarlar) || secenekler.anahtarlar.includes('puantaj'))) fdUzakAnahtarSonYukleme.set(puantajIstekAnahtari, yil);
        const sirketOnbellekAnahtari = String(activeUser.sirketId);
        const sirketIstekAnahtari = secenekler.fdReadSignal || fdVeriOturumu + '|' + sirketOnbellekAnahtari;
        const sirketYuklemeZamani = Number(fdSirketSonYukleme.get(sirketOnbellekAnahtari) || 0);
        if (secenekler.sirketYukle !== false && (secenekler.onbellekKullan === false || Date.now() - sirketYuklemeZamani >= FD_SIRKET_AYARI_ONBELLEK_SURESI)) {
            let sirketYuklemeSozu = fdSirketYuklemeSozleri.get(sirketIstekAnahtari);
            if (!sirketYuklemeSozu) {
                sirketYuklemeSozu = supabaseSirketiYukle(secenekler.fdReadSignal).then(() => { if (fdPortalVeriOturumuGecerli(fdVeriOturumu)) { fdSirketSonYukleme.set(sirketOnbellekAnahtari, Date.now()); onbellekDegisti = true; } });
                fdSirketYuklemeSozleri.set(sirketIstekAnahtari, sirketYuklemeSozu);
            }
            try { await sirketYuklemeSozu; veriDegisti = true; }
            finally { if (fdSirketYuklemeSozleri.get(sirketIstekAnahtari) === sirketYuklemeSozu) fdSirketYuklemeSozleri.delete(sirketIstekAnahtari); }
        }
        if (!fdYuklemeGecerli()) return false;
        const anahtarlar = SUPABASE_MODULLERI[modul] || Object.values(SUPABASE_MODULLERI).flat();
        const benzersiz = [...new Set(anahtarlar)].filter(anahtar => !Array.isArray(secenekler.anahtarlar) || secenekler.anahtarlar.includes(anahtar));
        await Promise.all(benzersiz.map(async anahtar => {
            const yuklemeAnahtari = fdUzakImzaAnahtari(anahtar, yil);
            const istekAnahtari = secenekler.fdReadSignal ? Symbol(anahtar) : fdVeriOturumu + '|' + yuklemeAnahtari;
            const devamEden = fdUzakAnahtarYuklemeSozleri.get(istekAnahtari);
            if (devamEden) { if (await devamEden) veriDegisti = true; return; }
            const sonYukleme = Number(fdUzakAnahtarSonYukleme.get(yuklemeAnahtari) || 0);
            const yilUygun = anahtar !== 'puantaj' || fdUzakAnahtarSonYukleme.get(puantajKapsamAnahtari) === yil;
            if (secenekler.onbellekKullan !== false && yilUygun && yuklenenVeriler.has(anahtar) && Date.now() - sonYukleme < FD_AYNI_VERI_YUKLEME_KORUMASI) return;
            const yuklemeSozu = (async () => {
                let dogrulananUzakImza = '';
                if (secenekler.onbellekKullan !== false && yilUygun && fdUzakAnahtarSonYukleme.has(yuklemeAnahtari) && !(activeUser?.rol === 'Personel' && anahtar === 'vardiya')) {
                    dogrulananUzakImza = await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar, yil);
                    if (!fdYuklemeGecerli()) return false;
                    const oncekiImza = fdUzakVeriImzalari.get(yuklemeAnahtari);
                    if (oncekiImza !== undefined && oncekiImza === dogrulananUzakImza) {
                        fdUzakAnahtarSonYukleme.set(yuklemeAnahtari, Date.now());
                        return false;
                    }
                }
                const yerelJson = JSON.stringify(veriDizisiniGetir(anahtar));
                const puantajBirlesim = anahtar === 'puantaj' && secenekler.puantajBirlesimliYenile ? fdPuantajYenilemeAnligi(yil) : null;
                const kismiVardiya = anahtar === 'vardiya' ? window.fdVardiyaArsivBirlesimAnligi?.(Boolean(secenekler.vardiyaBirlesimliYenile)) : null;
                if (anahtar === 'vardiya' && secenekler.vardiyaBirlesimliYenile && !kismiVardiya) throw Error('Giriş–çıkış yenileme anlık görüntüsü hazırlanamadı.');
                if (!puantajBirlesim && veriSonKayitGoruntuleri.has(anahtar) && veriSonKayitGoruntuleri.get(anahtar) !== yerelJson && !(kismiVardiya && (secenekler.vardiyaBirlesimliYenile || window.fdVardiyaKismiYuklemeAktifMi?.()))) return false;
                const data = await supabasePortalModulKayitlariniTumunuGetir(anahtar, yil, { vardiyaHizliOkuma: Boolean(secenekler.vardiyaHizliOkuma), fdIsCurrent: secenekler.fdIsCurrent, fdReadSignal: secenekler.fdReadSignal });
                if (!fdYuklemeGecerli()) return false;
                const vardiyaBirlestir = kismiVardiya && (secenekler.vardiyaBirlesimliYenile || window.fdVardiyaKismiYuklemeAktifMi?.());
                if (!puantajBirlesim && !vardiyaBirlestir && (JSON.stringify(veriDizisiniGetir(anahtar)) !== yerelJson || (secenekler.yerelDegisiklikleriKoru && supabaseKaydetmeBekleyen > 0))) return false;
                if (anahtar === 'puantaj' && fdUzakAnahtarSonYukleme.get(puantajIstekAnahtari) !== yil) return false;
                const kayitlar = data.map(kayit => ({ ...(kayit.data || {}), id: kayit.data?.id ?? kayit.legacy_id }));
                if (vardiyaBirlestir) {
                    if (secenekler.vardiyaBirlesimliYenile) {
                        if (!window.fdAttendanceFast?.validateMerge) throw Error('Giriş–çıkış yenileme koruması yüklenemedi.');
                        window.fdAttendanceFast.validateMerge(kayitlar, kismiVardiya);
                    }
                    if (!window.fdVardiyaTamArsiviUygula(kayitlar, kismiVardiya)) return false;
                }
                else if (puantajBirlesim) { if (!fdPuantajYenilemeyiUygula(kayitlar, puantajBirlesim)) return false; }
                else supabaseDiziAta(anahtar, kayitlar);
                veriDegisti = true;
                onbellekDegisti = true;
                fdUzakImzayiSatirlardanKaydet(anahtar, yil, data);
                if (dogrulananUzakImza) fdUzakVeriImzalari.set(yuklemeAnahtari, dogrulananUzakImza);
                fdUzakAnahtarSonYukleme.set(yuklemeAnahtari, Date.now());
                if (anahtar === 'puantaj') fdUzakAnahtarSonYukleme.set(puantajKapsamAnahtari, yil);
                return true;
            })();
            fdUzakAnahtarYuklemeSozleri.set(istekAnahtari, yuklemeSozu);
            try { await yuklemeSozu; }
            finally { if (fdUzakAnahtarYuklemeSozleri.get(istekAnahtari) === yuklemeSozu) fdUzakAnahtarYuklemeSozleri.delete(istekAnahtari); }
        }));
        if (!fdYuklemeGecerli()) return false;
        if (onbellekDegisti) veriOnbelleginiKaydet();
        return veriDegisti;
    }

function fdModulVerisiTazeMi(modul, kayitYili = '') {
        if (!SUPABASE_MODE || !activeUser?.sirketId) return false;
        const yil = Number(kayitYili || kayitYiliniSeciliEkrandanBul(modul) || new Date().getFullYear());
        const anahtarlar = [...new Set(SUPABASE_MODULLERI[modul] || [])];
        if (!anahtarlar.length) return true;
        return anahtarlar.every(anahtar => {
            const yuklemeAnahtari = fdUzakImzaAnahtari(anahtar, yil);
            const sonYukleme = Number(fdUzakAnahtarSonYukleme.get(yuklemeAnahtari) || 0);
            return (anahtar !== 'puantaj' || fdUzakAnahtarSonYukleme.get(fdPortalVeriOturumu() + '|puantaj-yuklu-yil') === yil) && yuklenenVeriler.has(anahtar) && Date.now() - sonYukleme < FD_AYNI_VERI_YUKLEME_KORUMASI;
        });
    }

function supabaseVerileriKaydet(kapsam = null) {
        const puantajKapsami=kapsam?.modul==='puantaj'&&Array.isArray(kapsam.anahtarlar);
        const kayitKapsami = kapsam == null ? null : puantajKapsami ? {modul:'puantaj',personelId:String(kapsam.personelId||''),anahtarlar:[...new Set(kapsam.anahtarlar.map(String))],icraAnahtarlari:Array.isArray(kapsam.icraAnahtarlari)?[...new Set(kapsam.icraAnahtarlari.map(String))]:[]} : { modul:String(kapsam.modul||''), personelId:String(kapsam.personelId||''), tarih:String(kapsam.tarih||''), tarihler:Array.isArray(kapsam.tarihler)?[...new Set(kapsam.tarihler.map(String))]:null };
        if(puantajKapsami&&(!kayitKapsami.personelId||kayitKapsami.personelId.length>100||!kayitKapsami.anahtarlar.length||kayitKapsami.anahtarlar.length>1000||kayitKapsami.icraAnahtarlari.length>100||[...kayitKapsami.anahtarlar,...kayitKapsami.icraAnahtarlari].some(id=>!id||id.length>240)))return Promise.reject(new Error('Puantaj kayıt kapsamı geçersiz.'));
        if (kayitKapsami && !puantajKapsami && (kayitKapsami.modul !== 'vardiya' || !kayitKapsami.personelId || !(kayitKapsami.tarihler ? kayitKapsami.tarihler.length>0&&kayitKapsami.tarihler.length<=1000&&kayitKapsami.tarihler.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(new Date(d+'T12:00:00Z').getTime())&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d) : /^\d{4}-\d{2}-\d{2}$/.test(kayitKapsami.tarih)))) return Promise.reject(new Error('Giriş–çıkış kayıt kapsamı geçersiz.'));
        const fdVeriOturumu = fdPortalVeriOturumu();
        supabaseKaydetmeBekleyen++;
        const islem = supabaseKaydetmeKuyrugu.catch(() => {}).then(() => { if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) throw new Error('Oturum değişti; önceki kayıt işlemi iptal edildi.'); return supabaseVerileriKaydetGercek(fdVeriOturumu,kayitKapsami); }).finally(() => { supabaseKaydetmeBekleyen = Math.max(0, supabaseKaydetmeBekleyen - 1); });
        supabaseKaydetmeKuyrugu = islem;
        return islem;
    }

async function supabaseVerileriKaydetGercek(fdVeriOturumu = fdPortalVeriOturumu(), kayitKapsami = null) {
        if (!activeUser?.sirketId) throw new Error('Şirket oturumu bulunamadı.');
        const kapsamDogrula = () => { if (!fdPortalVeriOturumuGecerli(fdVeriOturumu)) throw new Error('Oturum değişti; önceki kayıt işlemi iptal edildi.'); };
        kapsamDogrula();
        const sirketId = String(activeUser.sirketId);
        if (activeUser?.rol === 'Personel') { veriOnbelleginiKaydet(); return; }
        if (!kayitKapsami && yuklenenVeriler.has('sirketler') && veriDegistiMi('sirketler')) {
            const sirketlerJson = JSON.stringify(sirketler), sirket = JSON.parse(sirketlerJson).find(item => String(item.id) === sirketId);
            if (sirket) {
                const { error } = await supabaseClient.from('companies').update({ short_name:sirket.kisaAd || sirket.ad || null, title:sirket.unvan || sirket.kisaAd || sirket.ad || null, data:sirket }).eq('id', sirketId);
                kapsamDogrula(); if (error) throw error;
            }
            veriSonKayitGoruntuleri.set('sirketler', sirketlerJson);
        }
        const anahtarlar = ['personeller', 'izinler', 'kullanicilar', 'puantaj', 'subeler', 'avanslar', 'ekOdemeler', 'kkd', 'vardiya', 'irsaliyeler', 'kiratakip', 'ihracat', 'icralar', 'araclar', 'akaryakit'];
        const atlananKapaliDonemler = new Set(); let basariliKayitSayisi = 0;
        const kayitKapsaminda = (kayit,modul,id) => !kayitKapsami || (String(kayit.pId)===kayitKapsami.personelId&&String(kayit.sirketId||sirketId)===sirketId&&(kayitKapsami.modul==='puantaj' ? (modul==='puantaj'?kayitKapsami.anahtarlar.includes(id):modul==='icralar'&&kayitKapsami.icraAnahtarlari.includes(id)) : kayit.kayitTipi==='magicpassDuzeltme'&&(kayitKapsami.tarihler?kayitKapsami.tarihler.includes(String(kayit.tarih)):String(kayit.tarih)===kayitKapsami.tarih)));
        const paketler=list=>{if(!kayitKapsami)return[list];const out=[];for(let i=0;i<list.length;i+=25)out.push(list.slice(i,i+25));return out;};
        const kapsamliIstegiCalistir = async olustur => {
            kapsamDogrula();let sonuc=await olustur();kapsamDogrula();
            // SQL 57014 explicitly aborts the statement. Retry this day's stable-ID
            // operation once only; never retry ambiguous network/permission errors.
            if(kayitKapsami && sonuc.error?.code==='57014' && /statement timeout/i.test(sonuc.error.message||'')){
                kapsamDogrula();sonuc=await olustur();kapsamDogrula();
            }
            return sonuc;
        };
        for (const anahtar of anahtarlar) {
            kapsamDogrula(); if ((kayitKapsami && anahtar !== kayitKapsami.modul && !(kayitKapsami.modul==='puantaj'&&anahtar==='icralar'&&kayitKapsami.icraAnahtarlari.length)) || !yuklenenVeriler.has(anahtar)) continue;
            // Snapshot the values sent, not mutable local data after an awaited reply.
            const yeniJson = JSON.stringify(veriDizisiniGetir(anahtar));
            if (veriSonKayitGoruntuleri.get(anahtar) === yeniJson) continue;
            const yeni = JSON.parse(yeniJson); let eski = [];
            try { eski = JSON.parse(veriSonKayitGoruntuleri.get(anahtar) || '[]'); } catch (_) {}
            const eskiHarita = new Map(eski.map((kayit,index) => [supabaseKayitAnahtari(anahtar,kayit,index),JSON.stringify(kayit)]));
            const yeniHarita = new Map(yeni.map((kayit,index) => [supabaseKayitAnahtari(anahtar,kayit,index),kayit]));
            const sunucuHaritasi = new Map(eski.map((kayit,index) => [supabaseKayitAnahtari(anahtar,kayit,index),kayit]));
            const uygulandi = (satirlar, sunucuSatirlari) => {
                const donen = new Map((sunucuSatirlari || []).map(s => [String(s.legacy_id),s.data]));
                for (const satir of satirlar) sunucuHaritasi.set(satir.legacy_id, donen.get(satir.legacy_id) || satir.data);
            };
            const degismediyseGeriAl = (legacyId, gonderilen) => {
                const guncel = veriDizisiniGetir(anahtar).find((kayit,index) => supabaseKayitAnahtari(anahtar,kayit,index) === legacyId);
                // Do not overwrite an edit/re-add made while the rejected request was pending.
                if (gonderilen === undefined ? !guncel : JSON.stringify(guncel) === JSON.stringify(gonderilen)) supabaseYerelKaydiGeriAl(anahtar,legacyId,eskiHarita.get(legacyId));
            };
            const degisenler = [];
            yeniHarita.forEach((kayit,legacyId) => { if (kayitKapsaminda(kayit,anahtar,legacyId) && eskiHarita.get(legacyId) !== JSON.stringify(kayit)) degisenler.push({company_id:sirketId,module:anahtar,legacy_id:legacyId,record_year:supabaseKayitYili(anahtar,kayit),employee_legacy_id:supabasePersonelKimligi(kayit,anahtar)||null,data:kayit}); });
            try {
                if (anahtar === 'avanslar') {
                    // Never send a blind bulk upsert/delete of financial records.
                    for (const satir of degisenler) {
                        kapsamDogrula();
                        try {
                            const beklenen = eskiHarita.has(satir.legacy_id) ? JSON.parse(eskiHarita.get(satir.legacy_id)) : null;
                            const sonuc = await avansGuvenliSunucuKaydi(sirketId, satir.data, beklenen); kapsamDogrula();
                            avansSunucuKaydiniUygula(sonuc, satir.data, false);
                            uygulandi([satir], [sonuc]); basariliKayitSayisi++;
                        } catch (hata) {
                            kapsamDogrula(); if (!supabaseKapaliDonemHatasiMi(hata)) throw hata;
                            atlananKapaliDonemler.add(supabaseKapaliDonemAyiniBul(hata)); degismediyseGeriAl(satir.legacy_id,satir.data);
                        }
                    }
                    for (const id of [...eskiHarita.keys()].filter(id => !yeniHarita.has(id))) {
                        kapsamDogrula();
                        try { await avansGuvenliSunucuSil(sirketId,id,JSON.parse(eskiHarita.get(id))); kapsamDogrula(); sunucuHaritasi.delete(id); basariliKayitSayisi++; }
                        catch(hata){kapsamDogrula();if(!supabaseKapaliDonemHatasiMi(hata))throw hata;atlananKapaliDonemler.add(supabaseKapaliDonemAyiniBul(hata));degismediyseGeriAl(id);}
                    }
                    continue;
                }
                if (anahtar === 'vardiya') {
                    // Weekly rosters must never enter a blind bulk upsert. Other attendance types keep their existing transport.
                    for (const satir of [...degisenler].filter(s => fdHaftalikVardiyaKaydiMi(s.data))) {
                        kapsamDogrula();
                        const beklenen = eskiHarita.has(satir.legacy_id) ? JSON.parse(eskiHarita.get(satir.legacy_id)) : null;
                        const sonuc = await fdVardiyaGuvenliSunucuKaydi(sirketId,satir.data,beklenen,()=>fdPortalVeriOturumuGecerli(fdVeriOturumu)&&fdVardiyaYazmaYetkisi());
                        kapsamDogrula(); fdVardiyaYerelKaydiniDogrula(sonuc,satir.data,false);
                        uygulandi([satir],[sonuc]);basariliKayitSayisi++;degisenler.splice(degisenler.indexOf(satir),1);
                    }
                }
                for(const degisenGrup of paketler(degisenler)) if (degisenGrup.length) {
                    const {error,data:kaydedilenSatirlar} = await kapsamliIstegiCalistir(()=>{
                        let istek = supabaseClient.from('portal_records').upsert(degisenGrup,{onConflict:'company_id,module,legacy_id'});
                        if (anahtar === 'personeller') istek = istek.select('module,legacy_id,data');
                        return istek;
                    });
                    if (!error) {
                        if (anahtar === 'personeller') fdUcretDonemleriniYereldeGuncelle(kaydedilenSatirlar);
                        uygulandi(degisenGrup,kaydedilenSatirlar); basariliKayitSayisi += degisenGrup.length;
                    } else {
                        if (!supabaseKapaliDonemHatasiMi(error)) throw error;
                        for (const satir of degisenGrup) {
                            kapsamDogrula(); let satirIstegi = supabaseClient.from('portal_records').upsert(satir,{onConflict:'company_id,module,legacy_id'});
                            if (anahtar === 'personeller') satirIstegi = satirIstegi.select('module,legacy_id,data');
                            const {error:satirHatasi,data:kaydedilenSatir} = await satirIstegi; kapsamDogrula();
                            if (!satirHatasi) { if (anahtar === 'personeller') fdUcretDonemleriniYereldeGuncelle(kaydedilenSatir); uygulandi([satir],kaydedilenSatir); basariliKayitSayisi++; continue; }
                            if (!supabaseKapaliDonemHatasiMi(satirHatasi)) throw satirHatasi;
                            atlananKapaliDonemler.add(supabaseKapaliDonemAyiniBul(satirHatasi));
                            degismediyseGeriAl(satir.legacy_id,satir.data);
                        }
                    }
                }
                const silinenler = [...eskiHarita.keys()].filter(id => !yeniHarita.has(id) && kayitKapsaminda(JSON.parse(eskiHarita.get(id)),anahtar,id));
                if (anahtar === 'vardiya') {
                    for (const id of [...silinenler].filter(id=>fdHaftalikVardiyaKaydiMi(JSON.parse(eskiHarita.get(id))))) {
                        kapsamDogrula();await fdVardiyaGuvenliSunucuSil(sirketId,id,JSON.parse(eskiHarita.get(id)),()=>fdPortalVeriOturumuGecerli(fdVeriOturumu)&&fdVardiyaYazmaYetkisi());
                        kapsamDogrula();sunucuHaritasi.delete(id);basariliKayitSayisi++;silinenler.splice(silinenler.indexOf(id),1);
                    }
                }
                for(const silinenGrup of paketler(silinenler)) if (silinenGrup.length) {
                    const {error} = await kapsamliIstegiCalistir(()=>supabaseClient.from('portal_records').delete().eq('company_id',sirketId).eq('module',anahtar).in('legacy_id',silinenGrup));
                    if (!error) { silinenGrup.forEach(id=>sunucuHaritasi.delete(id)); basariliKayitSayisi += silinenGrup.length; }
                    else {
                        if (!supabaseKapaliDonemHatasiMi(error)) throw error;
                        for (const legacyId of silinenGrup) {
                            kapsamDogrula(); const {error:satirHatasi} = await supabaseClient.from('portal_records').delete().eq('company_id',sirketId).eq('module',anahtar).eq('legacy_id',legacyId); kapsamDogrula();
                            if (!satirHatasi) { sunucuHaritasi.delete(legacyId); basariliKayitSayisi++; continue; }
                            if (!supabaseKapaliDonemHatasiMi(satirHatasi)) throw satirHatasi;
                            atlananKapaliDonemler.add(supabaseKapaliDonemAyiniBul(satirHatasi)); degismediyseGeriAl(legacyId);
                        }
                    }
                }
                if(anahtar==='vardiya'&&(degisenler.length||silinenler.length)&&!atlananKapaliDonemler.size&&fdPortalVeriOturumuGecerli(fdVeriOturumu)){
                    window.fdAttendanceFast?.signalChange?.();
                }
            } finally {
                // A partial success is acknowledged individually. Later edits remain dirty.
                if (fdPortalVeriOturumuGecerli(fdVeriOturumu)) {
                    const sirali = [...yeniHarita.keys()].filter(id=>sunucuHaritasi.has(id)).map(id=>sunucuHaritasi.get(id));
                    for (const [id,kayit] of sunucuHaritasi) if (!yeniHarita.has(id)) sirali.push(kayit);
                    veriSonKayitGoruntuleri.set(anahtar,JSON.stringify(sirali));
                }
            }
        }
        kapsamDogrula(); veriOnbelleginiKaydet();
        if (atlananKapaliDonemler.size) {
            const aylar = [...atlananKapaliDonemler].filter(Boolean).join(', ');
            showToast(basariliKayitSayisi ? 'İşleminiz kaydedildi. '+(aylar||'Kapalı dönem')+' kapalı dönemine ait cihazdaki eski bir değişiklik aktarılmadan temizlendi.' : (aylar||'Kapalı dönem')+' kapalı olduğu için bu döneme ait değişiklik kaydedilmedi ve ekrandaki eski değer geri getirildi.','warning');
        }
    }

async function fdUzakKayitlariOtomatikEsitle(oncelikli=false){
        if(fdGorunenUygulamaId()==='puantajApp'&&window.fdPayrollReadUI?.owns())return window.fdPayrollReadUI.background();
        if(fdGorunenUygulamaId()==='aracTakipApp'&&window.fdVehiclePageActive)return window.fdVehiclePageActive.refresh({priority:oncelikli});
        if(fdGorunenUygulamaId()==='magicpassApp'&&window.fdAttendanceFast)return window.fdAttendanceFast.refresh({priority:oncelikli});
        if(fdOtomatikEsitlemeCalisiyor||fdOtomatikEsitlemeEngelliMi())return;
        const simdi=Date.now(),bekleme=oncelikli?FD_ODAK_KONTROL_ARALIGI:FD_OTOMATIK_KONTROL_ARALIGI;
        if(simdi-fdOtomatikEsitlemeSon<bekleme)return;
        const bilgi=fdOtomatikEsitlemeBilgisi();if(!bilgi.modul)return;
        fdOtomatikEsitlemeCalisiyor=true;fdOtomatikEsitlemeSon=simdi;
        try{
            const anahtarlar=[...new Set(bilgi.id==='personelApp'?['personeller','subeler']:bilgi.id==='personelDashboardApp'?['personeller','izinler','subeler']:SUPABASE_MODULLERI[bilgi.modul]||[])];
            const yil=Number(kayitYiliniSeciliEkrandanBul(bilgi.modul)||new Date().getFullYear());
            if(!anahtarlar.length)return;
            const fdVeriOturumu=fdPortalVeriOturumu(),degisenler=await fdUzakDegisenAnahtarlariGetir(anahtarlar,yil);
            if(!fdPortalVeriOturumuGecerli(fdVeriOturumu)||!degisenler.length||fdOtomatikEsitlemeEngelliMi())return;
            const once=JSON.stringify(degisenler.map(k=>veriDizisiniGetir(k)));
            await supabaseVerileriniYukle(bilgi.modul,yil,{sirketYukle:false,onbellekKullan:false,anahtarlar:degisenler,yerelDegisiklikleriKoru:true});
            if(!fdPortalVeriOturumuGecerli(fdVeriOturumu))return;
            const sonra=JSON.stringify(degisenler.map(k=>veriDizisiniGetir(k)));
            if(once!==sonra&&fdOtomatikEsitlemeBilgisi().id===bilgi.id&&!fdOtomatikEsitlemeEngelliMi()){fdOtomatikEsitlemeEkraniniCiz(bilgi.id);showToast('Yeni kay\u0131tlar otomatik g\u00fcncellendi.','success');}
        }catch(error){console.warn('Otomatik veri e\u015fitleme:',error);}
        finally{fdOtomatikEsitlemeCalisiyor=false;}
    }

function supabasePdfDosyaAdiTemizle(dosyaAdi = 'belge.pdf') {
        const nokta = String(dosyaAdi).lastIndexOf('.');
        const govde = (nokta > 0 ? String(dosyaAdi).slice(0, nokta) : String(dosyaAdi))
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 70) || 'belge';
        return `${govde}.pdf`;
    }

async function driveVerileriniYukleBaslangicta(modul = 'giris', kayitYili = '') {
        if (SUPABASE_MODE) return supabaseVerileriniYukle(modul, kayitYili);
        try {
            const yil = String(kayitYili || kayitYiliniSeciliEkrandanBul(modul));
            const res = await fetch(`${GOOGLE_SCRIPT_URL}?modul=${encodeURIComponent(modul)}&yil=${encodeURIComponent(yil)}&_=${Date.now()}`, { cache: 'no-store' });
            const data = await res.json();
            if (data) {
                if (data.yil) aktifKayitYili = String(data.yil);
                if (data.personeller) { personeller = data.personeller; yuklenenVeriler.add('personeller'); }
                if (data.izinler) { izinler = data.izinler; yuklenenVeriler.add('izinler'); }
                if (data.kullanicilar) { kullanicilar = data.kullanicilar; yuklenenVeriler.add('kullanicilar'); }
                if (data.sirketler) {
                    sirketler = data.sirketler;
                    yuklenenVeriler.add('sirketler');
                    localStorage.setItem('loginSirketOnbellegi', JSON.stringify(sirketler));
                }
                if (data.subeler) { subeler = data.subeler; yuklenenVeriler.add('subeler'); }
                if (data.avanslar) { avanslar = data.avanslar; yuklenenVeriler.add('avanslar'); }
                if (data.ekOdemeler) { ekOdemeler = data.ekOdemeler; yuklenenVeriler.add('ekOdemeler'); }
                if (data.kkd) { kkdKayitlari = data.kkd; yuklenenVeriler.add('kkd'); }
                if (data.vardiya) { vardiyaKayitlari = data.vardiya; yuklenenVeriler.add('vardiya'); }
                if (data.araclar) { araclar = data.araclar; yuklenenVeriler.add('araclar'); }
                if (data.akaryakit) { akaryakitKayitlari = data.akaryakit; yuklenenVeriler.add('akaryakit'); }
                if (data.icralar) {
                    icralar = data.icralar.map(i => {
                        if (typeof i.kesintiler === 'string') {
                            try { i.kesintiler = JSON.parse(i.kesintiler); } catch (e) { i.kesintiler = []; }
                        }
                        if (!Array.isArray(i.kesintiler)) i.kesintiler = [];
                        return i;
                    });
                    yuklenenVeriler.add('icralar');
                }
                
                if (data.puantaj) {
                    puantajVerileri = data.puantaj.map(item => ({
                        ...item,
                        pId: String(item.pId),
                        tarih: String(item.tarih).split('T')[0],
                        durum: String(item.durum).toUpperCase()
                    }));
                }
                if (data.puantaj) yuklenenVeriler.add('puantaj');
                
                personeller.forEach(p => p.id = String(p.id));
                izinler.forEach(i => { i.id = Number(i.id); i.pId = String(i.pId); i.gun = Number(i.gun); });

                eksikSirketKimlikleriniTamamla();
                localStorage.setItem('loginSirketOnbellegi', JSON.stringify(sirketler));
                veriOnbelleginiKaydet();
                Object.keys(data).filter(anahtar => ['personeller', 'izinler', 'kullanicilar', 'puantaj', 'avanslar', 'ekOdemeler', 'kkd', 'icralar', 'sirketler', 'subeler'].includes(anahtar)).forEach(veriKayitGoruntusunuYenile);
                populateLoginCompanySelect();
            }
        } catch (e) { console.error("İlk yükleme hatası:", e); }
    }

async function driveVerileriniYukle() {
        if (SUPABASE_MODE) {
            showGlobalOverlay('FD YAZILIM', 'Bulut kayıtları yükleniyor...');
            try { await supabaseVerileriniYukle('personel'); }
            finally { initUI(); hideGlobalOverlay(); }
            return;
        }
        showGlobalOverlay("FD YAZILIM", "Veriler E-Tablo'dan yükleniyor...");
        try {
            const res = await fetch(GOOGLE_SCRIPT_URL);
            const data = await res.json();
            if (data) {
                if (data.personeller) personeller = data.personeller;
                if (data.izinler) izinler = data.izinler;
                if (data.kullanicilar) kullanicilar = data.kullanicilar;
                if (data.sirketler) sirketler = data.sirketler;
                if (data.subeler) subeler = data.subeler;
                if (data.avanslar) avanslar = data.avanslar;
                
                if (data.puantaj && data.puantaj.length > 0) {
                    puantajVerileri = data.puantaj.map(item => ({
                        ...item,
                        pId: String(item.pId),
                        tarih: String(item.tarih).split('T')[0],
                        durum: String(item.durum).toUpperCase()
                    }));
                }
                
                personeller.forEach(p => p.id = String(p.id));
                izinler.forEach(i => { i.id = Number(i.id); i.pId = String(i.pId); i.gun = Number(i.gun); });

            }
        } catch (e) { console.error("İlk yükleme hatası:", e); }
        finally { initUI(); hideGlobalOverlay(); }
    }

/* Shared data and file APIs. Original lexical state remains in the main runtime. */
function veriDizisiniGetir(anahtar) {
        return ({ personeller, izinler, kullanicilar, puantaj: puantajVerileri, avanslar, ekOdemeler, kkd: kkdKayitlari, vardiya: vardiyaKayitlari, irsaliyeler:tasimaIrsaliyeleri, kiratakip:kiraKayitlari, ihracat:ihracatFirmalari, icralar, araclar, akaryakit:akaryakitKayitlari, sirketler, subeler })[anahtar] || [];
    }

function veriKayitGoruntusunuYenile(anahtar) {
        veriSonKayitGoruntuleri.set(anahtar, JSON.stringify(veriDizisiniGetir(anahtar)));
    }

function veriDegistiMi(anahtar) {
        return veriSonKayitGoruntuleri.get(anahtar) !== JSON.stringify(veriDizisiniGetir(anahtar));
    }

function fdOtomatikEsitlemeBilgisi(){
        const id=fdGorunenUygulamaId(),moduller={personelApp:'personel',personelDashboardApp:'personel',izinTakipApp:'izin',puantajApp:'puantaj',avansApp:'avans',icraApp:'icra',ekOdemeApp:'ekodeme',kkdApp:'kkd',vardiyaApp:'vardiya',magicpassApp:'vardiya',irsaliyeTakipApp:'irsaliye',kiraTakipApp:'kira',ihracatApp:'ihracat',aracTakipApp:'arac',policeTakipApp:'police',sirketApp:'sirket'};return{id,modul:moduller[id]||''};
    }

function fdOtomatikEsitlemeEngelliMi(){
        if(document.hidden||!activeUser?.sirketId||!SUPABASE_MODE||!supabaseClient||supabaseKaydetmeBekleyen>0)return true;
        if(fdGorunenUygulamaId()==='vardiyaApp')return true;
        const aktif=document.activeElement;if(aktif&&['INPUT','TEXTAREA','SELECT'].includes(aktif.tagName))return true;
        if([...document.querySelectorAll('.modal-overlay')].some(el=>getComputedStyle(el).display!=='none'))return true;
        const overlay=document.getElementById('globalOverlay');return Boolean(overlay&&getComputedStyle(overlay).display!=='none');
    }

function fdOtomatikEsitlemeEkraniniCiz(id){
        try{
            if(['personelApp','personelDashboardApp','izinTakipApp'].includes(id))initUI();
            else if(id==='puantajApp')renderPuantajMatrisi();
            else if(id==='avansApp'){renderAvansKayitListesi();renderAvansKesintiListesi();}
            else if(id==='icraApp')renderIcraListesi();
            else if(id==='ekOdemeApp')ekOdemeCizelgesiniHazirla();
            else if(id==='kkdApp')kkdCizelgesiniHazirla();
            else if(id==='vardiyaApp')vardiyaCiz();
            else if(id==='magicpassApp'){magicpassPersonelListesiCiz();magicpassAylikCizelgeyiCiz();magicpassGunlukRaporuCiz();}
            else if(id==='irsaliyeTakipApp')irsaliyeListele();
            else if(id==='kiraTakipApp')kiraTumunuCiz();
            else if(id==='ihracatApp')ihracatFirmalariniCiz();
            else if(id==='aracTakipApp')aracTumTakipListeleriniCiz();
            else if(id==='policeTakipApp')policeListesiniCiz();
            else if(id==='sirketApp')renderSirketYonetimi();
        }catch(error){console.warn('Otomatik ekran yenileme:',error);}
    }

async function fdYazilimDrivePdfYukle(base64, dosyaAdi, eskiDosyaId = '', modul = 'GENEL BELGELER') {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method:'POST',
            headers:{ 'Content-Type':'text/plain;charset=utf-8' },
            body:JSON.stringify({ islem:'pdfYukle', base64, dosyaAdi, eskiDosyaId, modul })
        });
        if (!response.ok) throw new Error(`Drive PDF servisi yanıt vermedi (${response.status}).`);
        const sonuc = await response.json();
        if (!sonuc?.basarili || !sonuc?.dosya?.id) throw new Error(sonuc?.hata || 'PDF Drive’a yüklenemedi.');
        return sonuc.dosya;
    }

async function fdYazilimDriveDosyaYukle(base64, dosyaAdi, mimeType, eskiDosyaId = '', modul = 'GENEL BELGELER') {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method:'POST',
            headers:{ 'Content-Type':'text/plain;charset=utf-8' },
            body:JSON.stringify({ islem:'dosyaYukle', base64, dosyaAdi, mimeType, eskiDosyaId, modul })
        });
        if (!response.ok) throw new Error(`Drive dosya servisi yanıt vermedi (${response.status}).`);
        const sonuc = await response.json();
        if (!sonuc?.basarili || !sonuc?.dosya?.id) throw new Error(sonuc?.hata || 'Dosya Drive’a yüklenemedi.');
        return sonuc.dosya;
    }

// The file service checks company settings with the caller's RLS session.
// No refresh token, password, or arbitrary destination is accepted.
async function fdEvrakIstekYetkisi(kimlik) {
    const {data,error}=await supabaseClient.auth.getSession();
    if(error||!data?.session?.access_token||!activeUser?.supabaseUserId||
       data.session.user?.id!==activeUser.supabaseUserId||kimlik!==fdDocDataContext())
        throw Error('Evrak işlemi için oturumunuzu yenileyin.');
    return {sirketId:activeUser.sirketId,oturum:data.session.access_token};
}
const FD_EVRAK_PARCA=3*1024*1024;

async function fdYazilimDriveEvrakYukle(base64, dosyaAdi, mimeType, ilerleme, modul = 'EVRAK TAKİP') {
        const ilerlet = yuzde => { if (typeof ilerleme === 'function') ilerleme(Math.max(0,Math.min(100,Math.round(yuzde)))); };
        const bekle = ms => new Promise(resolve => setTimeout(resolve, ms));
        const parcaBoyutu = 2 * 1024 * 1024;
        const yuklemeId = 'evrak_' + Date.now() + '_' + Math.random().toString(36).slice(2,10);
        const evrak=modul==='EVRAK TAKİP',buyuk=evrak&&typeof base64?.oku==='function';
        const kimlik=evrak?fdDocDataContext():null;
        const parcaSayisi=buyuk?0:Math.ceil(base64.length/parcaBoyutu);
        const istek = async veri => {
            let sonHata;
            for (let deneme=1; deneme<=5; deneme++) {
                try {
                    if(evrak&&(kimlik!==fdDocDataContext()||!anaMenuModulYazmaYetkisiVar('evrak')))throw Error('Evrak oturumu değişti.');
                    const onay=evrak&&(veri.islem==='dosyaYukle'||veri.islem==='evrakParcalariBirlestir'||
                        (buyuk&&(veri.ilk===0||veri.ilk+FD_EVRAK_PARCA>=veri.toplam)));
                    const yetki=onay?await fdEvrakIstekYetkisi(kimlik):{};
                    const response = await fetch(GOOGLE_SCRIPT_URL, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({...veri, modul, yuklemeId,...yetki}) });
                    const metin = await response.text();
                    if (!response.ok) {
                        const gecici = [404,408,425,429,500,502,503,504].includes(response.status);
                        const hata = new Error('Dosya servisi yanıt vermedi (' + response.status + ').');
                        hata.gecici = gecici;
                        throw hata;
                    }
                    let sonuc;
                    try { sonuc = JSON.parse(metin); } catch (_) {
                        const hata = new Error('Dosya servisinden geçersiz yanıt alındı.');
                        hata.gecici = true;
                        throw hata;
                    }
                    if (!sonuc?.basarili) throw Object.assign(new Error(sonuc?.hata || 'Dosya parçası yüklenemedi.'),{gecici:sonuc?.gecici===true});
                    return sonuc;
                } catch (hata) {
                    sonHata = hata;
                    const agHatasi = hata?.name === 'TypeError' || hata?.gecici;
                    if (!agHatasi || deneme === 5) break;
                    await bekle(deneme * 1200);
                }
            }
            throw sonHata || new Error('Dosya parçası yüklenemedi.');
        };
        try {
            ilerlet(0);
            if(buyuk){
                if(!Number.isSafeInteger(base64.boyut)||base64.boyut<=20*1024*1024||base64.boyut>1024*1024*1024)
                    throw Error('Evrak dosyasının boyutu geçersiz.');
                const aktarim=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
                const toplam=base64.boyut;
                let ilk=0;
                while(ilk<toplam){
                    const son=Math.min(ilk+FD_EVRAK_PARCA,toplam);
                    const parca=await base64.oku(ilk,son);
                    const cevap=await istek({islem:'evrakBuyukParca',aktarim,ilk,toplam,dosyaAdi,mimeType,base64:parca});
                    if(cevap.dosya?.id&&son===toplam&&cevap.dosya.boyut===toplam){
                        ilerlet(100);
                        return cevap.dosya;
                    }
                    if(!Number.isSafeInteger(cevap.sonraki)||cevap.sonraki<=ilk||cevap.sonraki>son||cevap.sonraki>=toplam)
                        throw Error('Drive yükleme sırası doğrulanamadı.');
                    ilk=cevap.sonraki;
                    ilerlet(Math.min(99,100*ilk/toplam));
                }
            }
            if (base64.length <= parcaBoyutu) {
                ilerlet(15);
                const dogrudan = await istek({islem:'dosyaYukle', base64, dosyaAdi, mimeType});
                if (!dogrudan?.dosya?.id) throw new Error('Dosya yüklenemedi.');
                ilerlet(100);
                return dogrudan.dosya;
            }
            for (let parcaNo=0; parcaNo<parcaSayisi; parcaNo++) {
                await istek({islem:'evrakParcaYukle', parcaNo, parcaSayisi, base64:base64.slice(parcaNo*parcaBoyutu,(parcaNo+1)*parcaBoyutu)});
                ilerlet(((parcaNo + 1) / parcaSayisi) * 90);
            }
            ilerlet(95);
            const sonuc = await istek({islem:'evrakParcalariBirlestir', parcaSayisi, dosyaAdi, mimeType});
            if (!sonuc?.dosya?.id) throw new Error('Dosya parçaları birleştirilemedi.');
            ilerlet(100);
            return sonuc.dosya;
        } catch (hata) {
            if(!buyuk&&parcaSayisi>1){try { await istek({islem:'evrakParcalariTemizle'}); } catch (_) {}}
            throw hata;
        }
    }

async function fdEvrakIndirmeParcasi(dosyaId,ilk,kimlik){
    for(let deneme=1;deneme<=4;deneme++){
        const yetki=await fdEvrakIstekYetkisi(kimlik);
        try{
            const response=await fetch(GOOGLE_SCRIPT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
                body:JSON.stringify({islem:'dosyaIndir',modul:'EVRAK TAKİP',dosyaId,ilk,...yetki})});
            if(!response.ok)throw Object.assign(Error('Evrak indirme bağlantısı kesildi.'),
                {gecici:[408,425,429,500,502,503,504].includes(response.status)});
            const json=await response.json();
            if(!json?.basarili)throw Object.assign(Error(json?.hata||'Evrak indirilemedi.'),{gecici:json?.gecici===true});
            return json.dosya;
        }catch(hata){
            if(deneme===4||!(hata?.gecici||hata?.name==='TypeError'||hata?.name==='SyntaxError'))throw hata;
            await new Promise(resolve=>setTimeout(resolve,deneme*1200));
        }
    }
}

async function fdBuyukEvrakIndir(dosyaId,toplam,kimlik,ilerleme){
    if(!Number.isSafeInteger(toplam)||toplam<=20*1024*1024||toplam>1024*1024*1024)throw Error('Evrak boyutu geçersiz.');
    const parcalar=[];
    let surum,ad,mimeType;
    for(let ilk=0;ilk<toplam;ilk+=FD_EVRAK_PARCA){
        const parca=await fdEvrakIndirmeParcasi(dosyaId,ilk,kimlik);
        if(kimlik!==fdDocDataContext()||parca?.ilk!==ilk||parca.id!==dosyaId||parca.boyut!==toplam||
           !Number.isSafeInteger(parca.surum)||!parca.base64)throw Error('İndirilen evrak parçası doğrulanamadı.');
        if(ilk===0)({surum,ad,mimeType}=parca);
        if(parca.surum!==surum||parca.ad!==ad||parca.mimeType!==mimeType)
            throw Error('İndirme sırasında evrak değişti. Yeniden deneyin.');
        const veri=atob(parca.base64);
        if(veri.length!==Math.min(toplam-ilk,FD_EVRAK_PARCA))throw Error('Dosya eksik indirildi.');
        const baytlar=new Uint8Array(veri.length);
        for(let i=0;i<veri.length;i++)baytlar[i]=veri.charCodeAt(i);
        parcalar.push(new Blob([baytlar]));
        if(typeof ilerleme==='function')ilerleme(Math.floor(100*(ilk+veri.length)/toplam));
    }
    return {id:dosyaId,ad,mimeType,blob:new Blob(parcalar,{type:mimeType})};
}

async function fdYazilimDriveDosyaIndir(dosyaId, modul = 'PERSONEL ŞUBE BELGELERİ', boyut = 0, ilerleme) {
        if(modul==='EVRAK TAKİP'&&boyut>20*1024*1024)
            return fdBuyukEvrakIndir(dosyaId,Number(boyut),fdDocDataContext(),ilerleme);
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method:'POST',
            headers:{ 'Content-Type':'text/plain;charset=utf-8' },
            body:JSON.stringify({ islem:'dosyaIndir', dosyaId, modul })
        });
        if (!response.ok) throw new Error('Drive dosya servisi yanıt vermedi (' + response.status + ').');
        const sonuc = await response.json();
        if (!sonuc?.basarili || !sonuc?.dosya?.base64) throw new Error(sonuc?.hata || 'Word belgesi Drive’dan indirilemedi.');
        return sonuc.dosya;
    }

async function fdYazilimDriveDosyaSil(dosyaId, modul = 'PERSONEL ŞUBE BELGELERİ') {
        if (!dosyaId) return true;
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method:'POST',
            headers:{ 'Content-Type':'text/plain;charset=utf-8' },
            body:JSON.stringify({ islem:'dosyaSil', dosyaId, modul })
        });
        if (!response.ok) throw new Error('Drive dosya servisi yanıt vermedi (' + response.status + ').');
        const sonuc = await response.json();
        if (!sonuc?.basarili) throw new Error(sonuc?.hata || 'Word belgesi Drive’dan silinemedi.');
        return true;
    }

async function fdYazilimDriveDosyaYenidenAdlandir(dosyaId,dosyaAdi,modul='KİRA TAKİP',beklenenAd='') {
        const response=await fetch(GOOGLE_SCRIPT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({islem:'dosyaYenidenAdlandir',dosyaId,dosyaAdi,modul,...(beklenenAd?{beklenenAd}:{})})});
        if(!response.ok)throw new Error('Drive yeniden adlandırma servisi yanıt vermedi ('+response.status+').');const sonuc=await response.json();if(!sonuc?.basarili||!sonuc?.dosya?.id)throw new Error(sonuc?.hata||'Belge yeniden adlandırılamadı.');return sonuc.dosya;
    }

async function fdYazilimDrivePdfSil(dosyaId = '') {
        if (!dosyaId) return true;
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method:'POST',
            headers:{ 'Content-Type':'text/plain;charset=utf-8' },
            body:JSON.stringify({ islem:'pdfSil', dosyaId })
        });
        if (!response.ok) throw new Error(`Drive PDF silme servisi yanıt vermedi (${response.status}).`);
        const sonuc = await response.json();
        if (!sonuc?.basarili) throw new Error(sonuc?.hata || 'PDF Drive’dan silinemedi.');
        return true;
    }

function driveBelgeDosyaAdi(personelAdi, modul, belgeTuru) {
        const temizle = deger => String(deger || '')
            .trim()
            .toLocaleUpperCase('tr-TR')
            .replace(/[^A-ZÇĞİÖŞÜ0-9]+/g, '_')
            .replace(/^_+|_+$/g, '');
        return `${temizle(personelAdi)}_${temizle(modul)}_${temizle(belgeTuru)}.pdf`;
    }

async function fdYazilimSupabasePdfYukle(dosya, personelId, kayitId, tur, eskiYol = '') {
        if (!SUPABASE_MODE || !supabaseClient) throw new Error('Supabase PDF servisi hazır değil.');
        const sirketId = aktifSirketId();
        if (!sirketId) throw new Error('Şirket bilgisi bulunamadı.');
        const yol = `${sirketId}/${personelId}/${kayitId}/${tur}_${Date.now()}_${supabasePdfDosyaAdiTemizle(dosya.name)}`;
        const { error } = await supabaseClient.storage.from('icra-pdf').upload(yol, dosya, { contentType:'application/pdf', upsert:false });
        if (error) throw error;
        if (eskiYol && String(eskiYol).includes('/')) {
            await supabaseClient.storage.from('icra-pdf').remove([String(eskiYol)]);
        }
        return { id:yol, url:`supabase:${yol}`, ad:dosya.name };
    }

async function fdYazilimSupabasePdfSil(yol = '') {
        if (!yol || !String(yol).includes('/')) return true;
        const { error } = await supabaseClient.storage.from('icra-pdf').remove([String(yol)]);
        if (error) throw error;
        return true;
    }

// Lossless, versioned UTF-8/LZW cache. No business records or draft keys are removed.
function fdVeriOnbellekPaketle(text) {
    if (text.length < 131072) return text;
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > 67108864) return text;
    const dictionary = new Map(), codes = [];
    let next = 256, prefix = bytes[0], checksum = 2166136261;
    for (const byte of bytes) checksum = Math.imul(checksum ^ byte, 16777619) >>> 0;
    for (let i = 1; i < bytes.length; i++) {
        const byte = bytes[i], key = prefix * 256 + byte, known = dictionary.get(key);
        if (known !== undefined) prefix = known;
        else {
            codes.push(prefix);
            if (next < 65536) dictionary.set(key, next++);
            prefix = byte;
        }
    }
    codes.push(prefix);
    let packed = 'FD-CACHE-LZW1:' + bytes.length + ':' + checksum + ':';
    for (let i = 0; i < codes.length; i += 8192) packed += String.fromCharCode(...codes.slice(i, i + 8192));
    return packed.length < text.length ? packed : text;
}

function fdVeriOnbellekCoz(text) {
    if (!text.startsWith('FD-CACHE-LZW1:')) return text;
    const header = /^FD-CACHE-LZW1:(\d+):(\d+):/.exec(text);
    if (!header) throw new Error('Geçersiz önbellek biçimi.');
    const length = Number(header[1]), expected = Number(header[2]), start = header[0].length;
    if (!Number.isSafeInteger(length) || length < 1 || length > 67108864 || start >= text.length || expected > 4294967295) throw new Error('Geçersiz önbellek boyutu.');
    const output = new Uint8Array(length), prefixes = new Uint16Array(65536), suffixes = new Uint8Array(65536), stack = new Uint8Array(65536);
    let next = 256, offset = 0, previous = text.charCodeAt(start), first = previous;
    if (previous > 255) throw new Error('Geçersiz önbellek kodu.');
    output[offset++] = previous;
    for (let i = start + 1; i < text.length; i++) {
        const code = text.charCodeAt(i);
        let current = code, count = 0;
        if (code === next && next < 65536) { stack[count++] = first; current = previous; }
        else if (code >= next) throw new Error('Geçersiz önbellek sözlüğü.');
        while (current >= 256) {
            if (count >= 65535 || current >= next) throw new Error('Geçersiz önbellek zinciri.');
            stack[count++] = suffixes[current]; current = prefixes[current];
        }
        first = current; stack[count++] = first;
        if (offset + count > length) throw new Error('Önbellek boyutu uyuşmuyor.');
        while (count) output[offset++] = stack[--count];
        if (next < 65536) { prefixes[next] = previous; suffixes[next++] = first; }
        previous = code;
    }
    if (offset !== length) throw new Error('Eksik önbellek.');
    let checksum = 2166136261;
    for (const byte of output) checksum = Math.imul(checksum ^ byte, 16777619) >>> 0;
    if (checksum !== expected) throw new Error('Önbellek bütünlüğü doğrulanamadı.');
    return new TextDecoder('utf-8', {fatal:true}).decode(output);
}

function fdVeriOnbellekYaz(text) {
    const packed = fdVeriOnbellekPaketle(text);
    const quota = error => error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error.code === 22 || error.code === 1014);
    let lastError;
    for (const storage of ['localStorage', 'sessionStorage']) {
        try { window[storage].setItem(VERI_ONBELLEK_ANAHTARI, packed); return true; }
        catch (error) { if (!quota(error)) lastError = error; }
    }
    // The cache is optional. Leave other local keys and all in-memory/server data intact.
    if (lastError) console.warn('Veri önbelleğe yazılamadı:', lastError);
    return false;
}

function fdVeriOnbellekOku() {
    const candidates = [];
    for (const key of [VERI_ONBELLEK_ANAHTARI, ESKI_VERI_ONBELLEK_ANAHTARI]) {
        for (const storage of ['localStorage', 'sessionStorage']) {
            try {
                const text = window[storage].getItem(key);
                if (!text) continue;
                const data = JSON.parse(fdVeriOnbellekCoz(text));
                if (SUPABASE_MODE && (!activeUser?.supabaseUserId || data.oturum !== fdPortalVeriOturumu())) continue;
                candidates.push(data);
            } catch (_) { /* A damaged/blocked preview must not hide another valid cache. */ }
        }
        if (candidates.length) break;
    }
    return candidates.sort((a,b) => (Number(b.zaman) || 0) - (Number(a.zaman) || 0))[0] || null;
}

function veriOnbelleginiYukle() {
        try {
            const veri = fdVeriOnbellekOku();
            if (!veri) return;
            if (Array.isArray(veri.personeller)) personeller = veri.personeller;
            if (Array.isArray(veri.izinler)) {
                izinYerelOnbellekKopyasi = veri.izinler.map(item => ({ ...item }));
                izinYerelOnbellekZamani = Number(veri.zaman || 0);
                izinler = veri.izinler;
            }
            if (!SUPABASE_MODE && Array.isArray(veri.kullanicilar)) kullanicilar = veri.kullanicilar;
            if (Array.isArray(veri.puantaj)) {
                puantajVerileri = veri.puantaj;
                if (SUPABASE_MODE) window.fdPuantajOnbellekOnizlemesi = {oturum:fdPortalVeriOturumu(),personelId:String(activeUser?.tcNo||''),kayitlar:JSON.parse(JSON.stringify(veri.puantaj))};
            }
            if (Array.isArray(veri.avanslar)) avanslar = veri.avanslar;
            if (Array.isArray(veri.ekOdemeler)) ekOdemeler = veri.ekOdemeler;
            if (Array.isArray(veri.kkd)) kkdKayitlari = veri.kkd;
            if (Array.isArray(veri.vardiya)) {
                vardiyaKayitlari = veri.vardiya;
                if (SUPABASE_MODE) fdVardiyaOnbellekOnizlemesi = {
                    oturum:fdPortalVeriOturumu(), personelId:String(activeUser?.tcNo || ''),
                    kayitlar:JSON.parse(JSON.stringify(veri.vardiya))
                };
            }
            if (Array.isArray(veri.irsaliyeler)) tasimaIrsaliyeleri = veri.irsaliyeler;
            if (Array.isArray(veri.kiratakip)) kiraKayitlari = veri.kiratakip;
            if (Array.isArray(veri.ihracat)) ihracatFirmalari = veri.ihracat.map(f=>({ ...f,yuklemeler:Array.isArray(f.yuklemeler)?f.yuklemeler:[] }));
            if (Array.isArray(veri.araclar)) araclar = veri.araclar.map(a => ({ ...a, bakimlar:Array.isArray(a.bakimlar) ? a.bakimlar : [], mtvOdemeleri:Array.isArray(a.mtvOdemeleri) ? a.mtvOdemeleri : [], sigortaGecmisi:Array.isArray(a.sigortaGecmisi) ? a.sigortaGecmisi : [], vizeGecmisi:Array.isArray(a.vizeGecmisi) ? a.vizeGecmisi : [] }));
            if (Array.isArray(veri.akaryakit)) akaryakitKayitlari = veri.akaryakit;
            if (Array.isArray(veri.icralar)) {
                icralar = veri.icralar.map(i => {
                    if (typeof i.kesintiler === 'string') {
                        try { i.kesintiler = JSON.parse(i.kesintiler); } catch (e) { i.kesintiler = []; }
                    }
                    if (!Array.isArray(i.kesintiler)) i.kesintiler = [];
                    return i;
                });
            }
            if (Array.isArray(veri.sirketler)) sirketler = veri.sirketler;
            if (Array.isArray(veri.subeler)) subeler = veri.subeler;
            [
                ['personeller', veri.personeller],
                ['izinler', veri.izinler],
                ['kullanicilar', SUPABASE_MODE ? null : veri.kullanicilar],
                ['puantaj', veri.puantaj],
                ['avanslar', veri.avanslar],
                ['ekOdemeler', veri.ekOdemeler],
                ['kkd', veri.kkd],
                ['vardiya', veri.vardiya],
                ['irsaliyeler', veri.irsaliyeler],
                ['ihracat', veri.ihracat],
                ['icralar', veri.icralar],
                ['araclar', veri.araclar],
                ['akaryakit', veri.akaryakit],
                ['sirketler', veri.sirketler],
                ['subeler', veri.subeler]
            // Server mode treats cache rows as previews, not acknowledged server data.
            // Only an actual scoped load may make a module eligible for saving/deletion.
            ].forEach(([anahtar, dizi]) => { if (!SUPABASE_MODE && Array.isArray(dizi)) yuklenenVeriler.add(anahtar); });
            personeller.forEach(p => p.id = String(p.id));
            izinler.forEach(i => { i.id = Number(i.id); i.pId = String(i.pId); i.gun = Number(i.gun); });
        } catch (error) {
            console.warn('Veri önbelleği okunamadı:', error);
        }
    }

function veriOnbelleginiKaydet() {
        if (['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol)) return;
        const veri = {
            zaman: Date.now(),
            oturum: SUPABASE_MODE ? fdPortalVeriOturumu() : '',
            personeller,
            izinler,
            kullanicilar: SUPABASE_MODE ? [] : kullanicilar,
            puantaj: puantajVerileri,
            avanslar,
            ekOdemeler,
            kkd: kkdKayitlari,
            vardiya: vardiyaKayitlari,
            irsaliyeler: tasimaIrsaliyeleri,
            kiratakip: kiraKayitlari,
            ihracat: ihracatFirmalari,
            icralar,
            araclar,
            akaryakit:akaryakitKayitlari,
            sirketler,
            subeler: subeler.map(item => ({
                ...item,
                iskur: item.iskur ? { ...item.iskur, sifre:'' } : item.iskur,
                sgkErisim: item.sgkErisim ? { ...item.sgkErisim, sistemSifresi:'', isyeriSifresi:'' } : item.sgkErisim
            }))
        };
        fdVeriOnbellekYaz(JSON.stringify(veri));
    }

function kayitYiliniSeciliEkrandanBul(modul) {
        if (modul === 'puantaj') return document.getElementById('puanYilSec')?.value || aktifKayitYili;
        if (modul === 'ekodeme') return String(document.getElementById('ekOdemeAySec')?.value || '').slice(0, 4) || aktifKayitYili;
        return aktifKayitYili || String(new Date().getFullYear());
    }

function eksikSirketKimlikleriniTamamla() {
        const mevcutKimlikler = new Set(sirketler.map(s => String(s.id || '')).filter(Boolean));
        const adayKimlikler = [...personeller, ...kullanicilar, ...subeler]
            .map(kayit => String(kayit?.sirketId || ''))
            .filter(id => id && !mevcutKimlikler.has(id));
        const benzersizAdaylar = [...new Set(adayKimlikler)];
        const kimliksizSirketler = sirketler.filter(s => !String(s.id || ''));
        if (kimliksizSirketler.length === 1 && benzersizAdaylar.length === 1) {
            kimliksizSirketler[0].id = benzersizAdaylar[0];
        }
    }

function dosyayiBase64Oku(dosya) {
        return new Promise((resolve, reject) => {
            const okuyucu = new FileReader();
            okuyucu.onload = () => resolve(String(okuyucu.result || '').split(',')[1] || '');
            okuyucu.onerror = () => reject(new Error('PDF okunamadı.'));
            okuyucu.readAsDataURL(dosya);
        });
    }

async function zamanAsimliBekle(islem, sure = 15000, mesaj = 'Veritabanı zamanında yanıt vermedi.') {
        let timer;
        try{return await Promise.race([Promise.resolve(islem),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(mesaj)),sure)})]);}
        finally{clearTimeout(timer);}
    }

async function verileriKaydet(kapsam = null) {
        if (SUPABASE_MODE) {
            try { await supabaseVerileriKaydet(kapsam); }
            catch (e) {
                console.error('Supabase kaydetme hatası:', e);
                showToast('Kayıt buluta yazılamadı: ' + (e.message || 'Bağlantıyı kontrol edin.'), 'error');
                throw e;
            }
            return;
        }
        try {
            veriOnbelleginiKaydet();
            const payload = { kayitYili: aktifKayitYili };
            const anahtarlar = ['personeller', 'izinler', 'kullanicilar', 'puantaj', 'sirketler', 'subeler', 'avanslar', 'ekOdemeler', 'kkd', 'vardiya', 'irsaliyeler', 'icralar', 'araclar', 'akaryakit'];
            anahtarlar.forEach(anahtar => {
                if (yuklenenVeriler.has(anahtar) && veriDegistiMi(anahtar)) payload[anahtar] = veriDizisiniGetir(anahtar);
            });
            if (Object.keys(payload).length === 1) return;
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST', mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload)
            });
            Object.keys(payload).filter(anahtar => anahtar !== 'kayitYili').forEach(veriKayitGoruntusunuYenile);
        } catch (e) { console.error("Kaydetme hatası:", e); }
    }

/* Ordered setup is invoked at its original source positions. */
window.FDDataRuntimeStep = (function(__fdDataSteps64){
 return function(__fdDataStep64){ return __fdDataSteps64[__fdDataStep64].call(window); };
})([
function(){
['pData', 'iData', 'kData', 'puanData', 'avansData', 'sirketData', 'subeData'].forEach(key => localStorage.removeItem(key));
},
function(){
window.addEventListener('focus',()=>setTimeout(()=>fdUzakKayitlariOtomatikEsitle(true),350));
},
function(){
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>fdUzakKayitlariOtomatikEsitle(true),350);});
},
function(){
setInterval(()=>fdUzakKayitlariOtomatikEsitle(false),FD_OTOMATIK_KONTROL_ARALIGI);
},
function(){
veriOnbelleginiYukle();
},
function(){
if (SUPABASE_MODE) {
        kullanicilar = [];
        yuklenenVeriler.delete('kullanicilar');
    }
}
]);

// Reuse unchanged document/quotation rows only after a fresh server revision check.
// A shared read is scoped to the actor; each caller still validates its own lifecycle.
const fdKontrolluOkumaOnbellegi=new Map(),fdKontrolluOkumaIstekleri=new Map();let fdKontrolluOkumaOturumu='';
async function fdModulSatirlariniKontrolluOku(anahtar,{check=()=>{},force=false}={}){
 if(!['evraktakip','insaatfiyat'].includes(anahtar))throw Error('Kontrollü okuma modülü geçersiz.');
 const identity=()=>JSON.stringify([activeUser?.supabaseUserId||activeUser?.id||activeUser?.username||'',activeUser?.sirketId||'',activeUser?.rol||'',activeUser?.tcNo||'']),initial=identity(),company=activeUser?.sirketId;
 const guard=()=>{if(!SUPABASE_MODE||!company||!fdPortalVeriOturumuGecerli(fdPortalVeriOturumu())||identity()!==initial)throw Error('Oturum değişti; kayıt yanıtı kullanılmadı.')};guard();check();
 if(fdKontrolluOkumaOturumu!==initial){fdKontrolluOkumaOnbellegi.clear();fdKontrolluOkumaIstekleri.clear();fdKontrolluOkumaOturumu=initial;}
 const key=initial+'|'+anahtar;let work=fdKontrolluOkumaIstekleri.get(key);
 if(!work){work=(async()=>{const before=await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar);guard();const cached=fdKontrolluOkumaOnbellegi.get(key);if(!force&&cached?.signature===before)return cached.rows;
 const rows=[];for(let offset=0;;offset+=1000){guard();const r=await supabaseClient.from('portal_records').select('legacy_id,data,record_year,updated_at').eq('company_id',company).eq('module',anahtar).order('id',{ascending:true}).range(offset,offset+999);guard();if(r.error)throw r.error;const page=r.data||[];rows.push(...page);if(page.length<1000)break;}
 const after=await fdUzakAnahtarImzasiniPaylasimliGetir(anahtar);guard();if(before!==after||Number(after.split(':',1)[0])!==rows.length)throw Error('Kayıtlar okunurken değişti. Mevcut veriler korunuyor; yeniden deneyin.');
 const latest=rows.reduce((last,row)=>String(row.updated_at||'')>last?String(row.updated_at):last,'');if(rows.every(row=>typeof row.updated_at==='string'&&row.updated_at)&&after===rows.length+':'+latest)fdKontrolluOkumaOnbellegi.set(key,{signature:after,rows:structuredClone(rows)});else fdKontrolluOkumaOnbellegi.delete(key);return rows;
 })();fdKontrolluOkumaIstekleri.set(key,work);}
 try{const rows=await work;guard();check();return structuredClone(rows);}finally{if(fdKontrolluOkumaIstekleri.get(key)===work)fdKontrolluOkumaIstekleri.delete(key);}
}
