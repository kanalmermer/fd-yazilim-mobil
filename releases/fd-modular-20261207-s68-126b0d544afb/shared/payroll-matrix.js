// Common Puantaj / Prim table and opener remain eager for payroll and cold daily reports.
function openPuantajGorunumu(gorunum, fdIsCurrent) {
        if(typeof fdIsCurrent==='function'&&!fdIsCurrent())return;
        anaMenuDonusButonunuGoster();
        icraEkraniniKapat();
        document.getElementById('appHub').style.display = 'none';
        document.getElementById('personelApp').style.display = 'none';
        document.getElementById('izinTakipApp').style.display = 'none';
        document.getElementById('sirketApp').style.display = 'none';
        document.getElementById('avansApp').style.display = 'none';
        document.getElementById('puantajApp').style.display = 'block';
        document.getElementById('ekOdemeApp').style.display = 'none';
        document.getElementById('kkdApp').style.display = 'none';
        const isPrim = gorunum === 'prim';
        workspaceSekmesiniAktifEt(isPrim ? 'prim' : 'puantaj');
        puantajGorunumu = gorunum;
        const puanSube=document.getElementById('puanSubeFiltre');if(puanSube)puanSube.dataset.fabrikaVarsayilan='1';
        const fdBonusFilter=document.getElementById('puanPrimFiltre');if(fdBonusFilter)fdBonusFilter.value = 'tum';
        document.getElementById('puanPrimFiltreWrap').style.display = isPrim ? 'grid' : 'none';
        document.getElementById('puanPrimTutarWrap').style.display = 'none';
        document.getElementById('puanSubeFiltreWrap').style.display = isPrim ? 'none' : 'grid';
        document.getElementById('puanGunToggle').style.display = isPrim ? 'none' : 'inline-flex';
        document.getElementById('puanExcelMesaiBtn').style.display = isPrim ? 'none' : 'inline-flex';
        document.getElementById('puanBaslik').textContent = isPrim ? '💰 Aylık Prim Hakediş Çizelgesi' : '📅 Aylık Personel Puantaj Çizelgesi';
        document.getElementById('btnWorkspacePuantaj').classList.toggle('active', !isPrim);
        document.getElementById('btnWorkspacePrim').classList.toggle('active', isPrim);
        hideGlobalOverlay();
        return window.fdPayrollReadUI.open();
    }
function renderPuantajMatrisi(secenekler = {}) {
        if(window.fdPayrollReadUI&&!window.fdPayrollReadUI.beforeRender())return;
        const oncekiOnbellek = fdPuantajHesapOnbelleginiBaslat();
        try {
        const ay = parseInt(document.getElementById('puanAySec').value);
        const yil = parseInt(document.getElementById('puanYilSec').value);
        const primFiltre = document.getElementById('puanPrimFiltre')?.value || 'tum';
        const primGorunumu = puantajGorunumu === 'prim';
        const primSabitTutar = primSabitTutariniGetir();
        const primTutarInput = document.getElementById('puanPrimSabitTutar');
        if (primTutarInput) primTutarInput.value = primSabitTutar.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
        const gunToggle = document.getElementById('puanGunToggle');
        if (gunToggle) gunToggle.textContent = puantajGunlerGizli ? '📅 Günleri Göster' : '📅 Günleri Gizle';
        puantajSubeFiltresiniDoldur();
        const seciliSube = document.getElementById('puanSubeFiltre')?.value || '';
        const personelArama = String(document.getElementById('puanPersonelAra')?.value || '').trim().toLocaleLowerCase('tr-TR');
        const daysInMonth = new Date(yil, ay + 1, 0).getDate();
        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0);
        const izinlerByPersonel = fdPuantajIzinlerByPersonelCache;
        const manuelPuantajByGun = fdPuantajManuelByGunCache;

        const thead = document.querySelector('#puantajTablosu thead');
        const tbody = document.querySelector('#puantajTablosu tbody');
        const puantajTablosu = document.getElementById('puantajTablosu');
        puantajTablosu.classList.toggle('prim-cizelgesi', primGorunumu);
        puantajTablosu.style.setProperty('--prim-gun-sayisi', daysInMonth);
        thead.innerHTML = ''; tbody.innerHTML = '';

        const fdPuantajTatilSutunNitelikleri = tarih => {
            const tur = magicpassGunTuruBul(null, tarih);
            const tip = tur === 'yarimResmiTatil' ? 'half' : tur === 'resmiTatil' ? 'full' : '';
            return 'data-fd-date="' + escapeHtml(tarih) + '"' + (tip ? ' data-fd-holiday="' + tip + '" aria-description="' + (tip === 'half' ? 'Yarım gün resmî tatil' : 'Resmî tatil') + '"' : '');
        };
        let headHtml = '<tr><th style="width:40px;">#</th><th style="min-width:140px;">Personel Adı</th>';
        if (primGorunumu || !puantajGunlerGizli) {
            for (let d = 1; d <= daysInMonth; d++) headHtml += `<th class="p-gun-baslik" ${fdPuantajTatilSutunNitelikleri(`${yil}-${String(ay + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`)}>${d}</th>`;
        }
        const ozetBasliklari = primGorunumu
            ? ['Ücretsiz<br>İzin', 'Rapor', 'Gelmedi /<br>Mazeretsiz', 'Toplam<br>Gelmediği', 'Prim Hakkı']
            : ['Çalışma', 'Pazar', 'Resmi<br>Tatil', 'Yıllık<br>İzin', 'Ücretsiz<br>İzin', 'Ücretli<br>İzin', 'Gelmedi /<br>Mazeretsiz', 'Sıhhi<br>İzin', 'Ücret<br>Günü', 'Günlük<br>Ücret', 'Toplam<br>Ücret', 'Fazla Mesai<br>Saati', 'Fazla Mesai<br>Ücreti', 'Pazar Mesai<br>Saati', 'Pazar Mesai<br>Ücreti', 'Resmi Tatil<br>Mesai Saati', 'Resmi Tatil<br>Mesai Ücreti', 'Prim', 'Avans<br>Kesintisi', 'İcra<br>Kesintisi', 'BES<br>Kesintisi', 'Toplam<br>Maaş'];
        headHtml += ozetBasliklari
            .map((baslik, index) => `<th class="p-ozet ${index >= 9 ? 'p-finans' : ''}">${baslik}</th>`).join('') + '</tr>';
        thead.innerHTML = headHtml;


        const primDurumlari = new Map();
        const primDurumuAl = p => {
            const anahtar = String(p.id);
            if (!primDurumlari.has(anahtar)) primDurumlari.set(anahtar, personelPrimDurumu(p, ay, yil));
            return primDurumlari.get(anahtar);
        };
        let aktifPersoneller = personeller.filter(p => {
            if (!aktifSirketeAit(p)) return false;
            const ayBaslangic = `${yil}-${String(ay + 1).padStart(2, '0')}-01`;
            const ayBitis = `${yil}-${String(ay + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
            const girisTarihi = tarihInputDegeri(p.girisTarihi);
            const cikisTarihi = tarihInputDegeri(p.cikisTarihi);
            if (!fdPersonelAydaCalisiyor(p,ayBaslangic,ayBitis)) return false;
            if (isPersonelUser() && String(p.id) !== String(activeUser.tcNo)) return false;
            if (personelArama && !String(p.ad || '').toLocaleLowerCase('tr-TR').includes(personelArama)) return false;
            if (!primGorunumu && seciliSube && !fdPersonelAySubeleri(p,ay,yil).includes(seciliSube)) return false;
            if (primGorunumu && p.primVar !== 'Evet') return false;
            if (primGorunumu) {
                const primDurumu = primDurumuAl(p);
                if (primFiltre === 'hak-eden' && !primDurumu.hakkiVar) return false;
                if (primFiltre === 'hak-etmeyen' && primDurumu.hakkiVar) return false;
            }
            return true;
        }).sort((a, b) => {
            const subeSirasi = String(a.sube || '').localeCompare(String(b.sube || ''), 'tr', { sensitivity:'base' });
            return subeSirasi || String(a.ad || '').localeCompare(String(b.ad || ''), 'tr', { sensitivity:'base' });
        });

        const mobilPersonelSecimi = document.getElementById('puanMobilPersonel');
        const mobilTekPersonel = !secenekler.tumPersoneller && !isPersonelUser() && window.matchMedia('(max-width:760px)').matches;
        if (mobilPersonelSecimi && mobilTekPersonel) {
            const oncekiSecim = String(mobilPersonelSecimi.value || '');
            mobilPersonelSecimi.innerHTML = aktifPersoneller.map(p => `<option value="${escapeHtml(String(p.id))}">${escapeHtml(p.ad || 'Personel')} · ${escapeHtml((!primGorunumu&&seciliSube)||fdPersonelTarihSubesi(p,`${yil}-${String(ay+1).padStart(2,'0')}-${String(daysInMonth).padStart(2,'0')}`)||'Merkez')}</option>`).join('');
            const seciliId = aktifPersoneller.some(p => String(p.id) === oncekiSecim) ? oncekiSecim : String(aktifPersoneller[0]?.id || '');
            mobilPersonelSecimi.value = seciliId;
            aktifPersoneller = seciliId ? aktifPersoneller.filter(p => String(p.id) === seciliId) : [];
        }

        if (aktifPersoneller.length === 0) {
            tbody.innerHTML = '<tr><td colspan="36" style="text-align:center; color:#64748b;">Kayıtlı aktif personel bulunmuyor.</td></tr>';
            return;
        }

        const bodyRows = [];

        aktifPersoneller.forEach((p, index) => {
            const subeKapsami=primGorunumu?'':seciliSube,nakilAyindaSube=subeKapsami&&fdPersonelAySubeleri(p,ay,yil).length>1;
            const personelAdiHtml = primGorunumu
                ? `<strong>${escapeHtml(p.ad || '')}</strong>`
                : `<button type="button" class="bordro-puantaj-personel-btn" title="${escapeHtml(p.ad || '')} - bu ayın ücret pusulasını aç" onclick="bordroPersonelPusulasiGoruntule('${String(p.id).replace(/'/g, "\\'")}')">${escapeHtml(p.ad || '')}</button>`;
            let rowHtml = `<tr><td>${index + 1}</td><td>${personelAdiHtml}</td>`;
            
            let toplamX = 0, toplamPazar = 0, toplamResmiTatil = 0, toplamY = 0, toplamR = 0, toplamU = 0, toplamZ = 0, toplamM = 0, pazarCalisma = 0, resmiTatilCalisma = 0;
            const iseGirisTarihi = tarihInputDegeri(p.girisTarihi);
            const isCikisTarihi = tarihInputDegeri(p.cikisTarihi);
            const pIzinleri = izinlerByPersonel.get(String(p.id)) || [];
            const izinKoduBul = tarih => {
                const izin = pIzinleri.find(i => tarih >= i.baslangic && tarih <= i.bitis);
                if (!izin) return '';
                if (izin.tur === 'Yıllık İzin') return 'Y';
                if (izin.tur === 'Sağlık / Rapor') return 'R';
                if (['Ücretli İzin', 'Düğün İzni', 'Ölüm İzni', 'Doğum İzni', 'Evlenme İzni'].includes(izin.tur)) return 'Ü';
                if (izin.tur === 'Ücretsiz İzin') return 'Z';
                if (izin.tur === 'Mazeretsiz İzin') return 'M';
                return '';
            };

            for (let d = 1; d <= daysInMonth; d++) {
                let currDate = new Date(yil, ay, d);
                let m = String(ay + 1).padStart(2, '0');
                let dayStr = String(d).padStart(2, '0');
                let dateKey = `${yil}-${m}-${dayStr}`;
                const primBugunTamamlanmadi = primGorunumu && dateKey === magicpassTarihAnahtari(new Date()) && !primGunuTamamlandiMi(p, dateKey);

                const baskaSube=subeKapsami&&fdPersonelTarihSubesi(p,dateKey)!==subeKapsami;
                const calismaDisiTarih = baskaSube || !fdPersonelTarihIstihdami(p,dateKey);
                let harf = calismaDisiTarih ? '-' : '';

                if (!calismaDisiTarih) {
                    if (currDate.getDay() === 0) harf = 'HS';
                    const mm_dd = `${m}-${dayStr}`;
                    if (sabitResmiTatiller.includes(mm_dd)) harf = 'RT';

                    const izinKodu = izinKoduBul(dateKey);
                    const pazarVeyaResmiTatil = harf === 'HS' || harf === 'RT';
                    if (izinKodu === 'Y' || izinKodu === 'Ü') {
                        if (!pazarVeyaResmiTatil) harf = izinKodu;
                    } else if (['R', 'Z', 'M'].includes(izinKodu)) {
                        harf = izinKodu;
                    } else if (harf === 'HS' || harf === 'RT') {
                        const oncekiGun = new Date(yil, ay, d - 1);
                        const oncekiTarih = `${oncekiGun.getFullYear()}-${String(oncekiGun.getMonth() + 1).padStart(2, '0')}-${String(oncekiGun.getDate()).padStart(2, '0')}`;
                        const oncekiGunIzinKodu = izinKoduBul(oncekiTarih);
                        if (['R', 'Z', 'M'].includes(oncekiGunIzinKodu) && !(oncekiTarih >= '2026-10-01' && ['Z','M'].includes(oncekiGunIzinKodu) && magicpassYarimGunResmiTatilMi(oncekiTarih))) harf = oncekiGunIzinKodu;
                    }

                    const cihazGunTuru = typeof magicpassGunTuruBul === 'function' ? magicpassGunTuruBul(p, dateKey) : '';
                    if (!izinKodu && cihazGunTuru === 'pazar') harf = 'HS';
                    else if (!izinKodu && cihazGunTuru === 'resmiTatil') harf = 'RT';
                    else if (!izinKodu && cihazGunTuru === 'yarimResmiTatil') harf = 'X';
                    if (!izinKodu && currDate <= bugun && !primBugunTamamlanmadi) {
                        const cihazGunu = magicpassGunHesapla(p, dateKey);
                        const cihazdaHareketVar = Boolean(cihazGunu.giris || cihazGunu.cikis);
                        if (cihazGunTuru === 'yarimResmiTatil') {
                            harf = 'X';
                        } else if (cihazdaHareketVar) {
                            harf = harf === 'HS' ? 'PZ' : (harf === 'RT' ? 'RC' : 'X');
                        } else if (cihazGunu.pazarHakkiYok) {
                            harf = 'M';
                        } else if (cihazGunu.durum === 'Gelmedi' && harf !== 'HS' && harf !== 'RT') {
                            harf = 'M';
                        } else if (harf !== 'HS' && harf !== 'RT') {
                            harf = '';
                        }
                    }

                    const foundObj = manuelPuantajByGun.get(`${String(p.id)}|${dateKey}`);
                    if (foundObj && foundObj.durum && !(primGorunumu && izinKodu)) harf = String(foundObj.durum).toUpperCase();
                    if (primGorunumu && izinKodu && currDate > bugun && (['R', 'Z', 'M'].includes(izinKodu) || !pazarVeyaResmiTatil)) harf = izinKodu;
                    if (primBugunTamamlanmadi && !izinKodu && harf !== 'HS' && harf !== 'RT') harf = '';
                }

                const yarimSabahDevamsiz = !calismaDisiTarih && !izinKoduBul(dateKey) && (!manuelPuantajByGun.get(String(p.id)+'|'+dateKey)?.durum || String(manuelPuantajByGun.get(String(p.id)+'|'+dateKey)?.durum).toUpperCase()==='M') && fdYarimTatilSabahDevamsizMi(p,dateKey);
                if(yarimSabahDevamsiz)harf='M';
                if (harf === 'X') {
                    const yarimTatilPayi = dateKey >= '2026-10-01' && currDate <= bugun && !izinKoduBul(dateKey) && magicpassYarimGunResmiTatilMi(dateKey) ? 0.5 : 0;
                    toplamX += 1 - yarimTatilPayi;
                    toplamResmiTatil += yarimTatilPayi;
                }
                else if (harf === 'HS' || harf === 'PZ') { if(currDate <= bugun){ toplamPazar++; if (harf === 'PZ') pazarCalisma++; } }
                else if (harf === 'RT' || harf === 'RC') { if(currDate <= bugun){ toplamResmiTatil++; if (harf === 'RC') resmiTatilCalisma++; } }
                else if (harf === 'Y') toplamY++;
                else if (harf === 'R') toplamR++;
                else if (harf === 'Ü') toplamU++;
                else if (harf === 'Z') toplamZ++;
                else if (harf === 'M') toplamM++;

                if (primGorunumu) {
                    const gosterim = primGunTatilGosterimi(p, dateKey, harf);
                    const cellClass = getPuantajCellClass(gosterim.kod);
                    rowHtml += `<td class="p-gun-hucresi" ${fdPuantajTatilSutunNitelikleri(dateKey)} title="${escapeHtml(gosterim.aciklama)}"><input type="text" maxlength="2" class="${cellClass}" value="${gosterim.kod}" title="${escapeHtml(gosterim.aciklama)}" disabled></td>`;
                } else if (!puantajGunlerGizli) {
                    const cellClass = getPuantajCellClass(harf);
                    rowHtml += `<td class="p-gun-hucresi" ${fdPuantajTatilSutunNitelikleri(dateKey)}><input type="text" maxlength="2" class="${cellClass}" value="${harf}" title="${yarimSabahDevamsiz ? 'Sabah gelmedi: işyeri muhasebe kuralına göre 1 gün devamsızlık ve 1 gün ücret kesintisi.' : ''}" ${calismaDisiTarih || isPersonelUser() ? 'disabled' : `oninput="puantajHucreDegisti('${p.id}', '${dateKey}', this)" oncontextmenu="openContextMenu(event, this, '${p.id}', '${dateKey}')"`}></td>`;
                }
            }

            const toplamCalisilmayan = personelPrimCalisilmayanGunSayisi(p, ay, yil);
            const toplamCalisilmayanMetni = toplamCalisilmayan.toLocaleString('tr-TR', { minimumFractionDigits:0, maximumFractionDigits:1 });
            const yarimGunEksikligi = Math.max(0, toplamCalisilmayan - toplamZ - toplamR - toplamM);
            const mazeretsizToplam = Math.round((toplamM + yarimGunEksikligi) * 2) / 2;
            const mazeretsizToplamMetni = mazeretsizToplam.toLocaleString('tr-TR', { minimumFractionDigits:0, maximumFractionDigits:1 });
            const primDurumu = primDurumuAl(p);
            const primHakkiYok = !primDurumu.hakkiVar;
            if (primGorunumu) {
                rowHtml = rowHtml.replace('<tr>', `<tr class="${primHakkiYok ? 'puantaj-no-prime' : ''}">`);
                rowHtml += `<td class="p-ozet">${toplamZ}</td><td class="p-ozet">${toplamR}</td><td class="p-ozet">${mazeretsizToplamMetni}</td><td class="p-ozet">${toplamCalisilmayanMetni}</td><td class="p-ozet p-prim-sonuc ${primHakkiYok ? 'p-prim-yok' : 'p-prim-var'}" title="Prim hakkını manuel değiştirmek için sağ tıklayın" oncontextmenu="openPrimHakkiDuzenleme(event, '${p.id}')">${primHakkiYok ? 'Prim Yok' : 'Prim Var'}${primDurumu.manuel ? ' ✦' : ''}</td></tr>`;
                bodyRows.push(rowHtml);
                return;
            }
            if(nakilAyindaSube){
                // Keep the single monthly payroll intact: branch views show days only.
                rowHtml+=[toplamX,toplamPazar,toplamResmiTatil,toplamY,toplamZ,toplamU,toplamM,toplamR,toplamX+toplamPazar+toplamResmiTatil+toplamY+toplamU].map(n=>'<td class="p-ozet">'+Number(n).toLocaleString('tr-TR')+'</td>').join('');
                rowHtml+='<td colspan="13" class="p-ozet p-finans" data-fd-transfer-payroll-note="true" style="white-space:normal;min-width:240px;">Bu ay şube nakli var. Aylık maaş ve kesintiler <strong>Tüm Şubeler</strong> görünümündedir.</td></tr>';bodyRows.push(rowHtml);return;
            }
            const ozet = maasOzetKaydiBul(p.id, ay, yil) || {};
            const gunlukYevmiye = personelGunlukUcretiniGetir(p);
            const toplamUcretGunu = toplamX + toplamPazar + toplamResmiTatil + toplamY + toplamU;
            const gunlukCalismaSaati = ayarSayisi('gunlukCalismaSaati', 7.5);
            const {fazlaMesaiSaati,pazarMesaiSaati,resmiTatilMesaiSaati}=fdPuantajMesaiAlanlari(p,ay,yil,{ozet,gunlukCalismaSaati,pazarCalisma,resmiTatilCalisma});
            const primVar = p.primVar === 'Evet' && primDurumu.hakkiVar;
            const primTutari = String(ozet.primTutariManuel) === 'true' ? Number(ozet.primTutari || 0) : (primVar ? primSabitTutar : 0);
            const avansKesintisi = personelAylikAvansKesintisi(p.id, ay, yil);
            const aktifIcra = aktifIcraBul(p.id);
            const icraKesintisi = personelIcraKayitlari(p.id).length
                ? personelAylikIcraKesintisi(p.id, ay, yil)
                : Number(ozet.icraKesintisi || 0);
            const besKesintisi = Math.max(0, Number(ozet.besKesintisi || 0));
            const saatlikMesai = gunlukYevmiye / gunlukCalismaSaati * ayarSayisi('mesaiKatsayisi', 1.5);
            const toplamUcret = toplamUcretGunu * gunlukYevmiye;
            const fazlaMesaiUcreti = fazlaMesaiSaati * saatlikMesai;
            const pazarMesaiUcreti = pazarMesaiSaati * saatlikMesai;
            const resmiTatilMesaiUcreti = resmiTatilMesaiSaati * saatlikMesai;
            const toplamMaas = toplamUcret + fazlaMesaiUcreti + pazarMesaiUcreti + resmiTatilMesaiUcreti + primTutari - avansKesintisi - icraKesintisi - besKesintisi;
            const sayisalInput = (alan, deger, bosBirak = false, sinif = '') => `<input class="${sinif}" data-maas-alan="${alan}" type="text" inputmode="decimal" value="${bosBirak ? '' : Number(deger || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}" ${isPersonelUser() ? 'disabled' : `oninput="paraGirisiFormatla(this); maasSatiriniOnizle(this)" onchange="maasOzetAlaniniKaydet('${p.id}', '${alan}', this)"`}>`;
            rowHtml = rowHtml.replace('<tr>', `<tr class="${primGorunumu && primHakkiYok ? 'puantaj-no-prime' : ''}" data-gunluk="${gunlukYevmiye}" data-ucret-gunu="${toplamUcretGunu}" data-avans="${avansKesintisi}">`);
            rowHtml += `
                <td class="p-ozet">${toplamX}</td><td class="p-ozet">${toplamPazar}</td><td class="p-ozet">${toplamResmiTatil.toLocaleString('tr-TR')}</td><td class="p-ozet">${toplamY}</td><td class="p-ozet">${toplamZ}</td><td class="p-ozet">${toplamU}</td><td class="p-ozet">${toplamM.toLocaleString('tr-TR')}</td><td class="p-ozet">${toplamR}</td><td class="p-ozet">${toplamUcretGunu.toLocaleString('tr-TR')}</td>
                <td class="p-ozet p-finans">${paraFormatla(gunlukYevmiye)}</td><td class="p-ozet p-finans" data-maas-sonuc="toplamUcret">${paraFormatla(toplamUcret)}</td>
                <td class="p-ozet p-finans">${sayisalInput('fazlaMesaiSaati', fazlaMesaiSaati)}</td><td class="p-ozet p-finans" data-maas-sonuc="fazlaMesaiUcreti">${paraFormatla(fazlaMesaiUcreti)}</td>
                <td class="p-ozet p-finans">${sayisalInput('pazarMesaiSaati', pazarMesaiSaati)}</td><td class="p-ozet p-finans" data-maas-sonuc="pazarMesaiUcreti">${paraFormatla(pazarMesaiUcreti)}</td>
                <td class="p-ozet p-finans">${sayisalInput('resmiTatilMesaiSaati', resmiTatilMesaiSaati)}</td><td class="p-ozet p-finans" data-maas-sonuc="resmiTatilMesaiUcreti">${paraFormatla(resmiTatilMesaiUcreti)}</td>
                <td class="p-ozet p-finans">${sayisalInput('primTutari', primTutari)}</td><td class="p-ozet p-finans">${paraFormatla(avansKesintisi)}</td>
                <td class="p-ozet p-finans">${sayisalInput('icraKesintisi', icraKesintisi, !!aktifIcra && String(ozet.icraKesintisiManuel) !== 'true' && !icraKesintisi, aktifIcra && String(ozet.icraKesintisiManuel) !== 'true' && !icraKesintisi ? 'icra-eksik' : '')}</td>
                <td class="p-ozet p-finans">${sayisalInput('besKesintisi', besKesintisi)}</td>
                <td class="p-ozet p-finans" data-maas-sonuc="toplamMaas">${paraFormatla(toplamMaas)}</td>
            </tr>`;

            bodyRows.push(rowHtml);
        });
        tbody.innerHTML = bodyRows.join('');
        puantajMobilEtiketleriniUygula();
        window.fdPayrollStickyHeader?.refresh();
        } finally {
            fdPuantajHesapOnbelleginiGeriYukle(oncekiOnbellek);
        }
    }

(function(root){
    let active=false,epoch=0,metaEpoch=0,ready='',job=null,applying=false,filtersReady=false,metadataJob=null,owner='';
    const locks=new Map(),el=id=>document.getElementById(id),visible=()=>el('puantajApp')?.style.display==='block';
    const selection=()=>JSON.stringify([root.fdPersonnelScopedRead?.identity(),el('puanYilSec')?.value,el('puanAySec')?.value,puantajGorunumu,el('puanSubeFiltre')?.value||'',el('puanPersonelAra')?.value||'',el('puanPrimFiltre')?.value||'tum']);
    function controls(ok){
        for(const node of el('puanFiltreCubugu')?.querySelectorAll('.puan-filtre-islemler button')||[]){if(node.id==='fdPayrollListele')continue;if(!ok){if(!locks.has(node))locks.set(node,node.disabled);node.disabled=true;}}
        if(ok){for(const[node,disabled]of locks)if(node.isConnected)node.disabled=disabled;locks.clear();}
        const table=el('puantajTablosu');if(table)table.inert=!ok;const docs=el('bordroBelgeleriPanel');if(docs)docs.inert=!ok;
    }
    function status(text){
        let box=el('fdPayrollLoadStatus');if(!box){box=document.createElement('div');box.id='fdPayrollLoadStatus';box.className='fd-personnel-load';box.setAttribute('role','status');box.setAttribute('aria-live','polite');el('puantajTablosu')?.closest('.table-wrapper')?.before(box);}if(box){box.textContent=text;box.hidden=!text;}
    }
    function clear(message,busy=false){const table=el('puantajTablosu');table?.tHead?.replaceChildren();table?.tBodies[0]?.replaceChildren();el('puanMobilPersonel')?.replaceChildren();controls(false);status(message);el('puantajApp')?.setAttribute('aria-busy',String(busy));}
    function button(){let b=el('fdPayrollListele');if(!b){b=document.createElement('button');b.id='fdPayrollListele';b.type='button';b.className='btn-export';b.style.cssText='background:#0f766e;color:#fff';b.textContent='Listele';b.onclick=()=>refresh(true);}const branch=el('puanSubeFiltreWrap');if(branch&&branch.nextElementSibling!==b)branch.after(b);return b;}
    function invalidate(){if(!visible())return false;epoch++;job=null;ready='';if(active&&filtersReady)puantajSubeFiltresiniDoldur();clear('Ay, yıl ve şube seçip Listele düğmesine basın.');button();return false;}
    function prepare(){
        if(metadataJob)return metadataJob;const ticket=++metaEpoch,id=root.fdPersonnelScopedRead.identity(),current=()=>active&&visible()&&ticket===metaEpoch&&id===root.fdPersonnelScopedRead.identity();
        button().disabled=true;clear('Şube ve personel seçenekleri hazırlanıyor…',true);
        let promise;promise=(async()=>{try{if(SUPABASE_MODE){await supabaseVerileriniYukle('personel','',{anahtarlar:['personeller','subeler'],fdIsCurrent:current});if(!current())return false;if(!['personeller','subeler'].every(k=>yuklenenVeriler.has(k)))throw Error('Filtreler tamamen yüklenemedi.');}
            if(!current())return false;const year=el('puanYilSec')?.value;puantajYilSecenekleriniGuncelle();if(year)el('puanYilSec').value=year;puantajSubeFiltresiniDoldur();filtersReady=true;clear('Ay, yıl ve şube seçip Listele düğmesine basın.');return true;
        }catch(error){if(current()){filtersReady=false;clear('Şube seçenekleri yüklenemedi. Listele düğmesine basarak tekrar deneyin.');console.warn('Puantaj filtreleri yüklenemedi:',error);}return false;}finally{if(current())button().disabled=false;if(metadataJob===promise)metadataJob=null;}})();metadataJob=promise;return promise;
    }
    function refresh(explicit=false){
        if(!visible()||!owner||owner!==root.fdPersonnelScopedRead.identity())return Promise.resolve(false);
        if(!active)return explicit?root.fdPayrollReadUI.open().then(ok=>ok?refresh(true):false):Promise.resolve(false);
        if(!explicit)return Promise.resolve(invalidate());if(!filtersReady)return prepare().then(ok=>ok?refresh(true):false);
        button();const key=selection();if(job?.key===key)return job.promise;
        const ticket=++epoch,current=()=>active&&visible()&&ticket===epoch&&selection()===key;ready='';clear('Puantaj kayıtları yükleniyor…',true);
        const year=Number(el('puanYilSec')?.value),month=Number(el('puanAySec')?.value);let promise;
        promise=(async()=>{try{if(!Number.isInteger(year)||year<1900||year>2200||!Number.isInteger(month)||month<0||month>11)throw Error('Geçerli bir dönem seçin.');
            if(SUPABASE_MODE)await root.fdPersonnelScopedRead.load({person:isPersonelUser()?String(activeUser.tcNo||''):'',month:year+'-'+String(month+1).padStart(2,'0'),branch:puantajGorunumu==='prim'?'':el('puanSubeFiltre')?.value||'',search:el('puanPersonelAra')?.value||'',bonus:puantajGorunumu==='prim',current});else await driveVerileriniYukleBaslangicta('puantaj',String(year));
            if(!current())return false;ready=key;applying=true;try{renderPuantajMatrisi();}finally{applying=false;}controls(true);status('');el('puantajApp')?.setAttribute('aria-busy','false');return true;
        }catch(error){if(current()){ready='';clear('Liste yüklenemedi. Listele düğmesine basarak tekrar deneyin.');console.warn('Puantaj listesi yüklenemedi:',error);}return false;}finally{if(job?.promise===promise)job=null;}})();job={key,promise};return promise;
    }
    root.fdPayrollReadUI={open(){owner=root.fdPersonnelScopedRead.identity();active=true;epoch++;ready='';job=null;filtersReady=false;metadataJob=null;return prepare()},refresh,invalidate,owns:()=>visible()&&owner===root.fdPersonnelScopedRead.identity(),isReady:()=>!visible()||(active&&owner===root.fdPersonnelScopedRead.identity()&&ready===selection()),beforeRender(){if(!visible())return true;if(!active||owner!==root.fdPersonnelScopedRead.identity())return invalidate();if(applying||ready===selection())return true;return invalidate()},cancel(){active=false;epoch++;metaEpoch++;ready='';job=null;metadataJob=null;filtersReady=false;controls(true)},background:()=>Promise.resolve(false),filter:()=>invalidate()};
})(window);
// Visual header only: original table, inputs, calculations and output targets stay untouched.
(function(root){
 let table=null,wrapper=null,app=null,layer=null,frame=0,dirty=true,owner='',sizeWatch=null,mutationWatch=null;
 const identity=()=>String(root.fdPersonnelScopedRead?.identity?.()||root.fdPortalVeriOturumu?.()||'');
 const properties=['display','position','left','right','top','bottom','z-index','background-color','background-image','background-size','color','font-family','font-size','font-weight','font-style','letter-spacing','line-height','text-align','text-transform','vertical-align','white-space','overflow-wrap','word-break','padding-top','padding-right','padding-bottom','padding-left','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','border-top-color','border-right-color','border-bottom-color','border-left-color','box-shadow'];
 function hide(){if(layer)layer.hidden=true;}
 function remove(){layer?.remove();layer=null;}
 function schedule(){if(!frame)frame=root.requestAnimationFrame(update);}
 function rebuild(head,height){
  remove();layer=document.createElement('div');layer.className='fd-payroll-fixed-head';layer.setAttribute('aria-hidden','true');layer.hidden=true;
  const space=document.createElement('div');space.style.cssText='position:relative;height:'+height+'px;width:'+wrapper.scrollWidth+'px';
  const copy=document.createElement('table');copy.className=table.className;copy.setAttribute('data-fd-payroll-header-copy','');copy.inert=true;
  const width=table.getBoundingClientRect().width,offset=table.getBoundingClientRect().left-(wrapper.getBoundingClientRect().left+wrapper.clientLeft)+wrapper.scrollLeft;
  for(const[k,v]of Object.entries({position:'absolute',left:offset+'px',top:'0px',width:width+'px','min-width':width+'px','max-width':width+'px','table-layout':'fixed','border-collapse':getComputedStyle(table).borderCollapse,'border-spacing':getComputedStyle(table).borderSpacing,margin:'0'}))copy.style.setProperty(k,v,'important');
  const cloned=head.cloneNode(true),originalCells=[...head.querySelectorAll('th,td')],clonedCells=[...cloned.querySelectorAll('th,td')],columns=document.createElement('colgroup');
  for(const node of [cloned,...cloned.querySelectorAll('*')])for(const attribute of [...node.attributes])if(!['class','colspan','rowspan'].includes(attribute.name))node.removeAttribute(attribute.name);
  cloned.querySelectorAll('input,select,textarea,button,a').forEach(n=>n.replaceWith(document.createTextNode(n.textContent||'')));
  cloned.style.height=height+'px';cloned.style.display='table-header-group';
  originalCells.forEach((source,i)=>{const target=clonedCells[i],style=getComputedStyle(source),rect=source.getBoundingClientRect(),col=document.createElement('col');col.style.width=rect.width+'px';if(style.display==='none')col.style.display='none';columns.append(col);for(const p of properties)target.style.setProperty(p,style.getPropertyValue(p),'important');if(style.position==='sticky'&&style.left!=='auto')target.style.setProperty('left',(parseFloat(style.left)+offset)+'px','important');for(const p of ['width','min-width','max-width'])target.style.setProperty(p,rect.width+'px','important');target.style.setProperty('height',rect.height+'px','important');target.style.setProperty('box-sizing','border-box','important');});
  copy.append(columns,cloned);space.append(copy);layer.append(space);layer.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();});layer.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});layer.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){wrapper.scrollLeft+=e.deltaX;e.preventDefault();schedule();}},{passive:false});document.body.append(layer);dirty=false;
 }
 function update(){
  frame=0;if(!table?.isConnected||!wrapper?.isConnected||!app?.isConnected||owner!==identity()){remove();return;}
  const head=table.tHead;if(document.hidden||app.hidden||getComputedStyle(app).display==='none'||table.inert||!head?.rows.length||!table.tBodies[0]?.rows.length||getComputedStyle(head).display==='none'||getComputedStyle(table).display!=='table'){hide();return;}
  const tr=table.getBoundingClientRect(),hr=head.getBoundingClientRect(),wr=wrapper.getBoundingClientRect(),height=hr.height;
  if(height<=0||hr.top>=0||tr.bottom<=0||wr.right<=0||wr.left>=root.innerWidth){hide();return;}
  if(dirty||!layer)rebuild(head,height);
  const origin=wr.left+wrapper.clientLeft,left=Math.max(0,origin),right=Math.min(root.innerWidth,origin+wrapper.clientWidth),top=Math.min(0,tr.bottom-height);
  layer.style.left=left+'px';layer.style.top=top+'px';layer.style.width=Math.max(0,right-left)+'px';layer.style.height=height+'px';layer.hidden=false;layer.scrollLeft=wrapper.scrollLeft+(left-origin);
 }
 function refresh(){
  const next=document.getElementById('puantajTablosu');if(!next)return;
  if(table!==next){sizeWatch?.disconnect();mutationWatch?.disconnect();remove();table=next;wrapper=table.closest('.table-wrapper');app=document.getElementById('puantajApp');if(!wrapper||!app)return;
   sizeWatch=new ResizeObserver(()=>{dirty=true;schedule();});for(const node of [table,wrapper,table.tHead])if(node)sizeWatch.observe(node);
   mutationWatch=new MutationObserver(records=>{if(records.some(r=>r.target===app)){hide();schedule();}else{dirty=true;schedule();}});mutationWatch.observe(table,{attributes:true,attributeFilter:['class','style','inert']});if(table.tHead)mutationWatch.observe(table.tHead,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});mutationWatch.observe(app,{attributes:true,attributeFilter:['style','hidden','aria-busy']});
  }
  owner=identity();dirty=true;hide();schedule();
 }
 root.fdPayrollStickyHeader={refresh,clear(){hide();owner='';},dispose(){if(frame)root.cancelAnimationFrame(frame);frame=0;sizeWatch?.disconnect();mutationWatch?.disconnect();remove();table=wrapper=app=null;owner='';root.removeEventListener('scroll',schedule,true);root.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',pagehide);}};
 function resize(){dirty=true;schedule();}function visibility(){if(document.hidden)hide();else schedule();}function pagehide(){hide();}
 root.addEventListener('scroll',schedule,{capture:true,passive:true});root.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',pagehide);
})(window);
