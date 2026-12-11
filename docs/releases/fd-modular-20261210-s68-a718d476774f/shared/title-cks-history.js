// ÇKS planında yalnız onaylanan kiralayan/eken bilgisi diğer ekranlara yansır.
function fdCksWorkKey(t) {
    const token = v => String(v ?? '').trim().replace(/^0+(?=\d)/, '').replace(/^-$/, '0');
    return [t.il, t.ilce, t.mahalle].map(tapuCksNorm).concat(token(fdCksAda(t.ada)), token(t.parsel)).join('|');
}
const fdCksWorkYearIndex = new WeakMap();
function fdCksWorkYears() {
    const source = window.fdTapuTumSatirlari;
    if (!Array.isArray(source)) return new Map();
    if (!fdCksWorkYearIndex.has(source)) {
        const years = new Map();
        for (const {legacy_id, data} of source) {
            if (data?.kayitTipi === 'cksEkimCalismasi' && legacy_id === 'cks_plan_' + data.yil) years.set(Number(data.yil), data);
        }
        fdCksWorkYearIndex.set(source, years);
    }
    return fdCksWorkYearIndex.get(source);
}
function fdCksEffectiveGrower(record, title) {
    const applied = fdCksWorkYears().get(Number(record.yil))?.growers?.[fdCksWorkKey(title || record)];
    if (!applied || (record.ekenDuzenlemeTarihi && record.ekenDuzenlemeTarihi > applied.at)) return record.ekenNotu || '';
    return applied.name;
}
function fdCksGrowerHistory(title, records) {
    if (!title) return records;
    const key = fdCksWorkKey(title), years = new Set(records.map(r => Number(r.yil)));
    const result = records.map(r => ({...r, ekenNotu: fdCksEffectiveGrower(r, title)}));
    for (const [yil, plan] of fdCksWorkYears()) {
        const applied = plan.growers?.[key];
        if (applied && !years.has(yil)) result.push({...title, id:'', tapuId:title.id || '', yil, urun:'', cksSahibi:'', ekenNotu:applied.name, yalnizEken:true, aciklama:'Ekim çalışmasından işlenen kiralayan / eken'});
    }
    return result;
}


function tapuCksDetayCiz(tapuId){const a=document.getElementById('tapuDetayIcerik'),t=tapuCksTapuBul(tapuId);if(!a||!t)return;a.querySelector('.tapu-cks-section')?.remove();const l=tapuCksKayitlari.filter(x=>String(x.tapuId)===String(tapuId)).sort((x,y)=>Number(y.yil)-Number(x.yil)),s=document.createElement('section');s.className='tapu-cks-section';s.innerHTML='<div class="tapu-cks-section-head"><h4>🌾 ÇKS Geçmişi <span class="tapu-cks-count">'+l.length+'</span></h4>'+(tapuYazabilir()?'<button class="tapu-btn tapu-save" onclick="tapuCksFormuAc(\''+tapuHtml(String(tapuId))+'\')">＋ ÇKS Kaydı</button>':'')+'</div><div style="overflow:auto"><table class="tapu-cks-table"><thead><tr><th>Yıl</th><th>Ürün / Kullanım</th><th>Kiralayan / Eken</th><th>ÇKS Sahibi</th><th>Açıklama</th><th>İşlem</th></tr></thead><tbody>'+(l.length?l.map(c=>'<tr><td><span class="tapu-cks-yil">'+tapuHtml(c.cksDurum==='verilmeyecek'&&c.cksKalici===true?'Süresiz':c.yil)+'</span></td><td><strong>'+tapuHtml(c.cksDurum==='verilmeyecek'?'ÇKS Verilmeyecek'+(c.cksKalici===true?' · Süresiz':''):(c.urun||'-'))+'</strong></td><td>'+tapuHtml(c.ekenNotu||'-')+'</td><td>'+tapuHtml(c.cksSahibi||'-')+'</td><td>'+tapuHtml(c.aciklama||'-')+'</td><td>'+(tapuYazabilir()&&!c.yalnizEken?'<button class="tapu-icon tapu-icon-edit" onclick="tapuCksFormuAc(\''+tapuHtml(String(tapuId))+'\',\''+tapuHtml(String(c.id))+'\')">✎</button><button class="tapu-icon tapu-icon-delete" onclick="tapuCksSil(\''+tapuHtml(String(c.id))+'\')">🗑</button>':'')+'</td></tr>').join(''):'<tr><td colspan="6" class="tapu-cks-empty">Bu parsel için henüz ÇKS kaydı yok.</td></tr>')+'</tbody></table></div>';a.appendChild(s)}
(function(){
function parselAyni(c,t){return fdCksAdaEsit(c.ada,t.ada)&&tapuCksNorm(c.parsel)===tapuCksNorm(t.parsel)&&tapuCksNorm(c.ilce)===tapuCksNorm(t.ilce)&&tapuCksNorm(c.mahalle)===tapuCksNorm(t.mahalle)}
const detayEski=tapuCksDetayCiz;
tapuCksDetayCiz=function(tapuId){const t=tapuCksTapuBul(tapuId);if(!t)return detayEski(tapuId);const asil=tapuCksKayitlari,ilgili=asil.filter(c=>String(c.tapuId)===String(tapuId)||parselAyni(c,t));tapuCksKayitlari=fdCksGrowerHistory(t,ilgili).map(c=>({...c,tapuId:String(tapuId)}));try{return detayEski(tapuId)}finally{tapuCksKayitlari=asil}};
})();
(function(){
const tarimDetayEski=tapuCksDetayCiz;
tapuCksDetayCiz=function(id){const t=tapuCksTapuBul(id),n=tapuCksNorm(t?.nitelik||''),tarimsal=/tarla|arazi|bahce|bag|zeytinlik|cayir|tarim|sera|findik|fistik/.test(n);if(!tarimsal){document.querySelector('#tapuDetayIcerik .tapu-cks-section')?.remove();return}return tarimDetayEski(id)};
})();
