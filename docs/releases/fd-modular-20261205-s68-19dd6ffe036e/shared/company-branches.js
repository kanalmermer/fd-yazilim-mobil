// Shared company text, branch picker and personnel Word contracts; original bodies unchanged.
const SUBE_PERSONEL_BELGELERI = [
        { key:'calisanElKitabi', baslik:'Çalışan El Kitabı', otomatik:false, aciklama:'Şubeye özel el kitabı; personel alanı değiştirilmeden hazırlanır.' },
        { key:'fazlaMesaiOnayi', baslik:'Fazla Mesai Onay Belgesi', otomatik:true, aciklama:'Kırmızı alanlara personel, şirket, şube ve tarih bilgileri yazılır.' },
        { key:'vardiyaliCalismaOnayi', baslik:'Vardiyalı Çalışma Onay Belgesi', otomatik:true, aciklama:'Kırmızı alanlara personel, şirket, şube ve tarih bilgileri yazılır.' }
    ];

function sirketText(value) {
        return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
    }

function base64DizisineCevir(base64) {
        const temiz = String(base64 || '').replace(/^data:[^,]+,/, '');
        const ikili = atob(temiz);
        const sonuc = new Uint8Array(ikili.length);
        for (let i = 0; i < ikili.length; i++) sonuc[i] = ikili.charCodeAt(i);
        return sonuc;
    }

function subeBelgeDriveDosyaAdi(subeAdi, belgeBasligi) {
        const temizle = deger => String(deger || '').trim().toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ0-9]+/g, '_').replace(/^_+|_+$/g, '');
        return temizle(subeAdi) + '_PERSONEL_' + temizle(belgeBasligi) + '.docx';
    }

function syncSubeDatalist() {
        const select = document.getElementById('pSube'); if (!select) return;
        const currentValue = select.value;
        const savedNames = subeler
            .filter(item => item.durum !== 'Pasif')
            .filter(item => !activeUser?.sirketId || String(item.sirketId) === String(activeUser.sirketId))
            .map(item => item.ad).filter(Boolean);
        const legacyNames = personeller.map(item => item.sube).filter(Boolean);
        const names = [...new Set([...savedNames, ...legacyNames])].sort((a, b) => String(a).localeCompare(String(b), 'tr'));
        select.innerHTML = '<option value="">Şube seçin</option>' + names.map(name => `<option value="${sirketText(name)}">${sirketText(name)}</option>`).join('');
        if (currentValue && names.includes(currentValue)) select.value = currentValue;
    }

// One identity can have several closed employment periods; gaps are never attendance days.
function fdPersonelTarihIstihdami(personel,tarih){
 const date=String(tarih||'').slice(0,10),valid=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v||'')))return false;const d=new Date(v+'T12:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v;};
 if(!valid(date))return null;
 const start=String(personel?.fdYenidenGirisTarihi||personel?.girisTarihi||'').slice(0,10),end=String(personel?.cikisTarihi||'').slice(0,10);
 if((!valid(start)||date>=start)&&(!valid(end)||date<=end))return {...personel,girisTarihi:start,cikisTarihi:valid(end)?end:null};
 const periods=(Array.isArray(personel?.fdCalismaDonemleri)?personel.fdCalismaDonemleri:[]).filter(d=>d&&valid(d.girisTarihi)&&valid(d.cikisTarihi)&&d.girisTarihi<=date&&date<=d.cikisTarihi).slice().sort((a,b)=>b.girisTarihi.localeCompare(a.girisTarihi));
 return periods.length?{...personel,...periods[0],subeNakilleri:periods[0].subeNakilleri||[]}:null;
}
function fdPersonelAydaCalisiyor(personel,ilk,son){
 const from=String(personel?.fdYenidenGirisTarihi||personel?.girisTarihi||''),to=String(personel?.cikisTarihi||'');
 return ((!from||from<=son)&&(!to||to==='null'||to>=ilk))||(Array.isArray(personel?.fdCalismaDonemleri)?personel.fdCalismaDonemleri:[]).some(d=>d&&/^\d{4}-\d{2}-\d{2}$/.test(d.girisTarihi)&&/^\d{4}-\d{2}-\d{2}$/.test(d.cikisTarihi)&&d.girisTarihi<=d.cikisTarihi&&d.girisTarihi<=son&&d.cikisTarihi>=ilk);
}
// A transfer keeps company service continuous; past rosters belong to their original branch.
function fdPersonelTarihSubesi(personel, tarihKey) {
    if(personel?.fdYenidenGirisTarihi){const period=fdPersonelTarihIstihdami(personel,tarihKey);if(period)personel=period;}
    let sube = String(personel?.sube || '');
    const tarih = String(tarihKey || '').slice(0,10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return sube;
    const nakiller = (Array.isArray(personel?.subeNakilleri) ? personel.subeNakilleri : [])
        .filter(n => n && /^\d{4}-\d{2}-\d{2}$/.test(String(n.yeniGirisTarihi || '')))
        .slice().sort((a,b) => String(b.yeniGirisTarihi).localeCompare(String(a.yeniGirisTarihi)));
    for (const nakil of nakiller) {
        if (tarih >= nakil.yeniGirisTarihi) return String(nakil.yeniSube || sube);
        sube = String(nakil.eskiSube || sube);
    }
    return sube;
}

// Branch membership is effective per day; the first hire date stays continuous.
function fdPersonelAySubeleri(personel,ay,yil){const names=new Set(),last=new Date(Number(yil),Number(ay)+1,0).getDate(),month=String(yil)+'-'+String(Number(ay)+1).padStart(2,'0'),from=tarihInputDegeri(personel?.girisTarihi),to=tarihInputDegeri(personel?.cikisTarihi);for(let day=1;day<=last;day++){const date=month+'-'+String(day).padStart(2,'0');if(!fdPersonelTarihIstihdami(personel,date))continue;const branch=fdPersonelTarihSubesi(personel,date);if(branch)names.add(branch)}return [...names];}
