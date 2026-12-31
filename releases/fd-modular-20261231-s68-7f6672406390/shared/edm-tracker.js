(function(root){'use strict';
const settingsView="<section id=\"fdEdmConnectionSettings\" class=\"fd-edm-tracker\"><div class=\"ayarlar-panel-baslik\"><div><h3>EDM Bağlantısı ve Otomatik Fatura Takibi</h3><p>EDM faturaları ve WhatsApp raporları mevcut Günlük WhatsApp Raporu aracı tarafından işlenir.</p></div></div><p>Günlük grup raporu ve EDM fatura takibi aynı araçta iki ayrı görevdir. Bu bilgisayar açık ve Windows oturumu açılmış olmalıdır. EDM portalını veya Chrome’u açık tutmanız gerekmez. Hazırlanan raporlar sepette bekler; her akşam saat 20:00’de toplu gönderilir.</p><p class=\"fd-edm-muted\">Kontrol ve duraklatma işlemlerini Alış Fiyat Takibi → Gönderim sepeti ekranından yapabilirsiniz.</p><div class=\"form-row\"><div class=\"form-group\"><label for=\"fdEdmDays\">Her kontrolde geriye taranacak gün</label><input id=\"fdEdmDays\" data-edm=\"days\" type=\"number\" min=\"14\" max=\"365\"></div><div class=\"form-group\"><label for=\"fdEdmInterval\">Kontrol aralığı (dakika)</label><input id=\"fdEdmInterval\" data-edm=\"interval\" type=\"number\" min=\"5\" max=\"1440\"></div></div><p>Geçmiş tarihli kesilen faturalar da kontrol edilir. İlk tanımlanan firmanın son bir yıllık fiyat geçmişi alınır; ilk bildirimde yalnız son faturası gönderilir.</p><button type=\"button\" class=\"btn-submit\" data-edm=\"saveTiming\" data-edm-write>Tarama tercihlerini kaydet</button><p data-edm=\"status\" role=\"status\"></p></section>",workspaceView="<section id=\"fdAlisFiyatPanel\" class=\"card fd-edm-tracker fd-edm-workspace\" aria-label=\"EDM Alış Fiyat Takibi\">\n<header class=\"fd-edm-workspace-head\"><div><h2>Alış Fiyat Takibi</h2><p>Firmalarınızın ürün fiyatlarını ve akşam gönderimlerini izleyin.</p></div></header>\n\n<nav class=\"fd-edm-tabs\" role=\"tablist\" aria-label=\"Alış fiyat takibi bölümleri\"><button type=\"button\" role=\"tab\" id=\"fdEdmTabArchive\" data-edm-tab=\"archive\" aria-selected=\"true\" aria-controls=\"fdEdmPageArchive\">Ürün fiyat geçmişi</button><button type=\"button\" role=\"tab\" id=\"fdEdmTabCompare\" data-edm-tab=\"compare\" aria-selected=\"false\" aria-controls=\"fdEdmPageCompare\">Fiyat karşılaştırma</button><button type=\"button\" role=\"tab\" id=\"fdEdmTabFirms\" data-edm-tab=\"firms\" aria-selected=\"false\" aria-controls=\"fdEdmPageFirms\">Firmalar ve alıcılar</button><button type=\"button\" role=\"tab\" id=\"fdEdmTabInvoices\" data-edm-tab=\"invoices\" aria-selected=\"false\" aria-controls=\"fdEdmPageInvoices\">Fatura arşivi</button><button type=\"button\" role=\"tab\" id=\"fdEdmTabBasket\" data-edm-tab=\"basket\" aria-selected=\"false\" aria-controls=\"fdEdmPageBasket\">Gönderim sepeti</button></nav>\n<div role=\"tabpanel\" id=\"fdEdmPageArchive\" data-edm-page=\"archive\" aria-labelledby=\"fdEdmTabArchive\"><div class=\"fd-edm-history-layout\"><aside class=\"fd-edm-picker\"><h3>Firma seçin</h3><label class=\"fd-edm-sr-only\" for=\"fdEdmHistoryFirmSearch\">Firma ara</label><input id=\"fdEdmHistoryFirmSearch\" data-edm=\"historyFirmSearch\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Firma adı veya vergi no\"><div data-edm=\"historyFirmChoices\" class=\"fd-edm-choice-list\" aria-label=\"Fiyat geçmişi firmaları\"></div><select data-edm=\"historyFirm\" hidden aria-hidden=\"true\" tabindex=\"-1\"><option value=\"\">Firma seçin</option></select></aside><section class=\"fd-edm-history-content\"><h3 data-edm=\"historyTitle\">Ürün fiyat geçmişi</h3><label for=\"fdEdmProductSearch\">Ürün veya hizmet ara</label><input id=\"fdEdmProductSearch\" data-edm=\"productSearch\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Önce soldan firma seçin\" disabled><div data-edm=\"productChoices\" class=\"fd-edm-product-choices\" aria-label=\"Ürün seçimi\"></div><p data-edm=\"historyStatus\" class=\"fd-edm-muted\" role=\"status\">Başlamak için firma seçin.</p><div data-edm=\"productHistory\" class=\"fd-edm-product-history\"><div class=\"fd-edm-empty\">Soldan bir firma seçin, ardından ürün adını arayın.</div></div></section></div></div>\n<div role=\"tabpanel\" id=\"fdEdmPageCompare\" data-edm-page=\"compare\" aria-labelledby=\"fdEdmTabCompare\" hidden><div class=\"fd-edm-section-head\"><div><h3>Fiyat karşılaştırma</h3><p class=\"fd-edm-muted\">Üç ürünün son 10 faturasını yan yana inceleyin.</p></div><span class=\"fd-output-menu\" data-fd-output-own=\"true\"><button type=\"button\" class=\"fd-output-trigger\" data-fd-output-own=\"true\" data-edm=\"comparePrint\" disabled></button></span></div><div class=\"fd-edm-compare-grid\"><section class=\"fd-edm-compare-picker\"><h4>A · Firma ve ürün</h4><label for=\"fdEdmCompareFirm0\">Firma</label><select id=\"fdEdmCompareFirm0\" data-edm=\"compareFirm0\"><option value=\"\">Firma seçin</option></select><label for=\"fdEdmCompareSearch0\">Ürün ara</label><input id=\"fdEdmCompareSearch0\" data-edm=\"compareSearch0\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Ürün veya hizmet adı\" disabled><label for=\"fdEdmCompareProduct0\">Ürün / hizmet</label><select id=\"fdEdmCompareProduct0\" data-edm=\"compareProduct0\" disabled><option value=\"\">Ürün seçin</option></select><p data-edm=\"compareStatus0\" class=\"fd-edm-muted\" role=\"status\">Firma ve ürün seçin.</p></section><section class=\"fd-edm-compare-picker\"><h4>B · Firma ve ürün</h4><label for=\"fdEdmCompareFirm1\">Firma</label><select id=\"fdEdmCompareFirm1\" data-edm=\"compareFirm1\"><option value=\"\">Firma seçin</option></select><label for=\"fdEdmCompareSearch1\">Ürün ara</label><input id=\"fdEdmCompareSearch1\" data-edm=\"compareSearch1\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Ürün veya hizmet adı\" disabled><label for=\"fdEdmCompareProduct1\">Ürün / hizmet</label><select id=\"fdEdmCompareProduct1\" data-edm=\"compareProduct1\" disabled><option value=\"\">Ürün seçin</option></select><p data-edm=\"compareStatus1\" class=\"fd-edm-muted\" role=\"status\">Firma ve ürün seçin.</p></section><section class=\"fd-edm-compare-picker\"><h4>C · Firma ve ürün</h4><label for=\"fdEdmCompareFirm2\">Firma</label><select id=\"fdEdmCompareFirm2\" data-edm=\"compareFirm2\"><option value=\"\">Firma seçin</option></select><label for=\"fdEdmCompareSearch2\">Ürün ara</label><input id=\"fdEdmCompareSearch2\" data-edm=\"compareSearch2\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Ürün veya hizmet adı\" disabled><label for=\"fdEdmCompareProduct2\">Ürün / hizmet</label><select id=\"fdEdmCompareProduct2\" data-edm=\"compareProduct2\" disabled><option value=\"\">Ürün seçin</option></select><p data-edm=\"compareStatus2\" class=\"fd-edm-muted\" role=\"status\">Firma ve ürün seçin.</p></section></div><div data-edm=\"compareResults\" class=\"fd-edm-compare-grid\" aria-live=\"polite\"></div></div><div role=\"tabpanel\" id=\"fdEdmPageFirms\" data-edm-page=\"firms\" aria-labelledby=\"fdEdmTabFirms\" hidden><div class=\"fd-edm-firm-layout\"><aside class=\"fd-edm-picker\"><div class=\"fd-edm-section-head\"><h3>Kayıtlı firmalar</h3><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"refreshFirms\" aria-label=\"Kayıtlı firmaları yenile\">Listele</button></div><label class=\"fd-edm-sr-only\" for=\"fdEdmFirmFilter\">Kayıtlı firmalarda ara</label><input id=\"fdEdmFirmFilter\" data-edm=\"firmFilter\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Firma adı veya vergi no\"><button type=\"button\" class=\"btn-submit fd-edm-new-firm\" data-edm=\"newFirm\" data-edm-write>+ Yeni firma ekle</button><div data-edm=\"firms\" class=\"fd-edm-choice-list\"></div></aside><div><div data-edm=\"firmEmpty\" class=\"fd-edm-empty\">Ayarlarını görmek için listeden bir firma seçin.<br>Yeni bir kayıt için “Yeni firma ekle” düğmesini kullanın.</div><section data-edm=\"firmEditor\" class=\"fd-edm-editor\" hidden><div class=\"fd-edm-section-head\"><div><h3 data-edm=\"firmEditorTitle\">Firma ayarları</h3><p class=\"fd-edm-muted\"></p></div><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"cancelFirm\">Kapat</button></div><div class=\"form-row\"><div class=\"form-group\"><label for=\"fdEdmFirmName\">Firma adı</label><input id=\"fdEdmFirmName\" data-edm=\"firmName\" data-case-preserve=\"true\"></div><div class=\"form-group\"><label for=\"fdEdmVkn\">Vergi / T.C. kimlik numarası</label><input id=\"fdEdmVkn\" data-edm=\"vkn\" inputmode=\"numeric\" maxlength=\"11\"></div></div><div class=\"fd-edm-firm-preferences\"><section class=\"fd-edm-preference-section\"><label class=\"fd-edm-check fd-edm-setting-toggle\"><input type=\"checkbox\" data-edm=\"trackEnabled\" checked><span><strong>Fatura takibi</strong><small>Faturaları ve fiyat geçmişini kaydet.</small></span></label><details data-edm=\"currencyOptions\" class=\"fd-edm-currency-options\"><summary>Döviz ayarları</summary><label class=\"fd-edm-check\"><input type=\"checkbox\" data-edm=\"foreignCurrencyEnabled\"><span>Döviz bazında karşılaştır</span></label><div data-edm=\"foreignCurrencyPanel\" hidden><label for=\"fdEdmForeignCurrency\">Para birimi</label><select id=\"fdEdmForeignCurrency\" data-edm=\"foreignCurrency\"><option value=\"auto\">Faturadaki döviz</option><option value=\"USD\">USD</option><option value=\"EUR\">EUR</option><option value=\"GBP\">GBP</option></select><small>Kur: önce fatura, yoksa Kur Geçmişi.</small></div></details></section><section class=\"fd-edm-preference-section\"><label class=\"fd-edm-check fd-edm-setting-toggle\"><input type=\"checkbox\" data-edm=\"whatsappEnabled\" aria-controls=\"fdEdmFirmRecipients\"><span><strong>WhatsApp gönderimi</strong><small>Her gün 20:00’de toplu gönder.</small></span></label><div id=\"fdEdmFirmRecipients\" data-edm=\"firmRecipientsPanel\" hidden><label class=\"fd-edm-format-field\" for=\"fdEdmReportContent\"><span>Rapor içeriği</span><select id=\"fdEdmReportContent\" data-edm=\"includePriceHistory\"><option value=\"invoice\">Yalnız fatura · Tam sayfa</option><option value=\"history\" selected>Fatura + fiyat geçmişi</option></select><small></small></label><div class=\"fd-edm-section-head fd-edm-recipient-head\"><h4>Alıcılar</h4><button type=\"button\" data-edm=\"newRecipient\" data-edm-write>+ Numara ekle</button></div><div data-edm=\"firmRecipients\" class=\"fd-edm-unified-recipients\"></div><div data-edm=\"recipientEditor\" class=\"fd-edm-recipient-editor\" hidden><h4 data-edm=\"recipientEditorTitle\">Yeni numara</h4><div class=\"form-row\"><div class=\"form-group\"><label for=\"fdEdmRecipientName\">Alıcı adı</label><input id=\"fdEdmRecipientName\" data-edm=\"recipientName\" data-case-preserve=\"true\"></div><div class=\"form-group\"><label for=\"fdEdmPhone\">WhatsApp numarası</label><input id=\"fdEdmPhone\" data-edm=\"phone\" type=\"tel\" placeholder=\"+90...\"></div></div><label class=\"fd-edm-check\"><input type=\"checkbox\" data-edm=\"recipientEnabled\" checked>Alıcı aktif</label><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"saveRecipient\" data-edm-write>Numarayı kaydet</button><button type=\"button\" data-edm=\"cancelRecipient\">Vazgeç</button></div></div></section></div><p data-edm=\"firmNotice\" role=\"status\" aria-live=\"polite\"></p><div class=\"fd-edm-editor-actions\"><button type=\"button\" class=\"btn-submit\" data-edm=\"saveFirm\" data-edm-write>Firmayı kaydet</button></div></section></div></div></div>\n<div role=\"tabpanel\" id=\"fdEdmPageInvoices\" data-edm-page=\"invoices\" aria-labelledby=\"fdEdmTabInvoices\" hidden><div class=\"fd-edm-invoice-archive\"><h3>Fatura arşivi</h3><p class=\"fd-edm-muted\">Firma ve tarih aralığını seçip Listele düğmesine basın.</p><div class=\"fd-edm-archive-toolbar\"><label>Arama<input id=\"fdEdmArchiveSearch\" data-edm=\"archiveSearch\" type=\"search\" data-case-preserve=\"true\" placeholder=\"Fatura no veya firma\"></label><label>Firma<select data-edm=\"archiveFirm\"><option value=\"\">Tüm firmalar</option></select></label><label>Başlangıç<input data-edm=\"archiveFrom\" type=\"date\" lang=\"tr\" aria-label=\"Başlangıç tarihi\"></label><label>Bitiş<input data-edm=\"archiveTo\" type=\"date\" lang=\"tr\" aria-label=\"Bitiş tarihi\"></label><label>Sıralama<select data-edm=\"archiveSort\"><option value=\"newest\">Tarih · yeniden eskiye</option><option value=\"oldest\">Tarih · eskiden yeniye</option><option value=\"firm\">Firma adı · A–Z</option><option value=\"number\">Fatura no · A–Z</option></select></label><button type=\"button\" class=\"btn-submit\" data-edm=\"listArchive\">Listele</button></div><p data-edm=\"archiveCount\" class=\"fd-edm-muted\"></p><div data-edm=\"invoiceList\" class=\"fd-edm-archive-list\"></div><nav class=\"fd-edm-pagination\" aria-label=\"Fatura sayfaları\"><label>Sayfa başına<select data-edm=\"archivePageSize\"><option value=\"25\" selected>25</option><option value=\"50\">50</option><option value=\"100\">100</option></select></label><span data-edm=\"archivePageInfo\" aria-live=\"polite\"></span><button type=\"button\" data-edm=\"archivePrevious\">Önceki</button><button type=\"button\" data-edm=\"archiveNext\">Sonraki</button></nav><dialog data-edm=\"invoiceDialog\" class=\"fd-edm-invoice-dialog\" aria-labelledby=\"fdEdmInvoiceTitle\"><header class=\"fd-edm-section-head\"><h3 id=\"fdEdmInvoiceTitle\" data-edm=\"invoiceTitle\">Fatura detayı</h3><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"closeInvoice\" aria-label=\"Fatura detayını kapat\" autofocus>Kapat</button></header><div data-edm=\"invoiceDetails\" class=\"fd-edm-invoice-content\" aria-live=\"polite\"></div></dialog></div></div>\n<div role=\"tabpanel\" id=\"fdEdmPageBasket\" data-edm-page=\"basket\" aria-labelledby=\"fdEdmTabBasket\" hidden><div class=\"fd-edm-operation\"><div><p data-edm=\"runtimeStatus\" role=\"status\" aria-live=\"polite\">Görev durumu yükleniyor…</p><p data-edm=\"serviceNote\" class=\"fd-edm-muted\"></p></div><div class=\"fd-edm-tabs\"><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"checkNow\" data-edm-write>Şimdi kontrol et</button><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"pauseTracking\" data-edm-write>Takibi duraklat</button><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"resumeTracking\" data-edm-write>Takibe devam et</button><button type=\"button\" class=\"btn-modern btn-detail-modern\" data-edm=\"refreshRuntime\">Durumu yenile</button></div></div><p data-edm=\"status\" role=\"status\" aria-live=\"polite\"></p><h3>20:00 gönderim sepeti</h3><p>İptal ve geri alma yalnızca seçtiğiniz alıcılar için geçerlidir. Fatura ve fiyat geçmişi korunur.</p><div data-edm=\"basketList\">Sepet yükleniyor…</div></div></section>";
const fdEdmPreviousOutputAdapter=root.fdOutputAdapters.get;root.fdOutputAdapters.get=async function(group){if(group.edmPriceHistoryModels)return group.edmPriceHistoryModels;return fdEdmPreviousOutputAdapter.call(this,group)};
// Shared by the invoice list and the on-demand order details. No writes or side effects.
const fdEdmOrderCheck=(()=>{
 const norm=s=>String(s??'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');

 // Invoice amounts are net line amounts. Compare exact decimal ratios before presentation.
 // No fallback to list price, supplier history or an average across repeated lines.
 const unit=v=>({c62:'adet',ad:'adet',pce:'adet',h87:'adet',kgm:'kg',tne:'ton',ltr:'litre',lt:'litre',mtr:'metre',m:'metre',mtk:'m²',m2:'m²',mtq:'m³',m3:'m³',pr:'cift',set:'takim'})[norm(v)]||norm(v);
 function rational(value){
  const s=String(value??'');
  if(!/^\d{1,20}(\.\d{1,12})?$/.test(s))return null;
  const [a,b='']=s.split('.');return {n:BigInt(a+b),d:10n**BigInt(b.length)};
 }
 // An explicit supplier link can identify a packed piece as one pair.
 // The count always comes from this order, never a later product-card change.
 function pairsPerBox(item){
  const from=unit(item?.unit),size=item?.packSize;
  return Number.isSafeInteger(size)&&size>0&&(from==='koli'||(from==='adet'&&item.boxQty>0))?size:null;
 }
 function invoiceFactor(item,invoiceUnit,mapping){
  const from=unit(item.unit),to=unit(invoiceUnit);
  if(!to)return null;
  if(from===to)return {n:1n,d:1n};
  if(!Number.isSafeInteger(item.packSize)||item.packSize<1)return null;
  if(to==='cift'&&mapping?.pairAsPiece===true&&unit(mapping.unit)==='cift'&&
     item.id&&mapping.productId===item.id&&pairsPerBox(item)){
   return {n:1n,d:from==='koli'?BigInt(item.packSize):1n};
  }
  if(from==='koli'&&to==='adet')return {n:1n,d:BigInt(item.packSize)};
  if(from==='adet'&&item.boxQty>0&&to==='koli')return {n:BigInt(item.packSize),d:1n};
  return null;
 }
 function compare(line,item,meta,o,linked,mapping){
  // A manual match resolves only the no-code flag, never invoice-level review.
  const confirmedNoCode=linked&&linked===item.id&&!identity(line.code);
  if(meta.review?.length||(line.review===true&&!confirmedNoCode)||/IADE|İADE/i.test(meta.type||''))return {issue:'Fatura inceleme gerektiriyor'};
  if(!meta.currency||meta.currency!==o.currency)return {issue:'Para birimi farklı veya eksik'};
  const confirmed=mapping?.pairAsPiece===true&&linked===item.id&&
   refKey(mapping.vkn,mapping)&&refKey(mapping.vkn,mapping)===refKey(o.vendor?.vkn,line);
  const factor=invoiceFactor(item,line.unit,confirmed?mapping:null);
  if(!factor)return {issue:'Birim farklı veya eksik'};
  const a=rational(line.amount),q=rational(line.quantity),p=rational(item.price);
  if(!a||!q?.n||!p?.n)return {issue:'Net tutar veya miktar eksik'};
  p.n*=factor.n;p.d*=factor.d;
  const diff=a.n*q.d*p.d-p.n*q.n*a.d;
  const delta=Number(diff)/Number(a.d*q.n*p.d);
  const wholeCents=a.n*100n%a.d===0n;
  const roundedLine=(200n*p.n*q.n+p.d*q.d)/(2n*p.d*q.d);
  if(diff!==0n&&wholeCents&&roundedLine===a.n*100n/a.d)return {issue:'Kuruş yuvarlaması · kontrol edin'};
  return {actual:Number(a.n*q.d)/Number(a.d*q.n),delta,amount:Number(diff)/Number(a.d*q.d*p.d),match:diff===0n};
 }
 function matchVendor(v,inv){
  const key=String(inv.supplier_vkn||'').trim();
  if(key&&v.vkn)return key===v.vkn;
  return Boolean(norm(v.name))&&norm(v.name)===norm(inv.metadata?.supplier);
 }
 const identity=value=>String(value??'').trim().normalize('NFC').toLocaleUpperCase('tr-TR').replace(/\s+/g,' ');

 // The supplier's invoice identity is separate from our product and all order snapshots.
 // A confirmed supplier reference always takes precedence over a coincidental name.
 function reference(vkn,line){
  const ref={vkn:String(vkn??'').trim(),name:String(line?.name??'').trim(),code:String(line?.code??'').trim(),unit:unit(line?.unit??'')};
  return /^\d{10,11}$/.test(ref.vkn)&&ref.name&&ref.unit?ref:null;
 }
 function refKey(vkn,line){
  const ref=reference(vkn,line);
  return ref?JSON.stringify([ref.vkn,identity(ref.name),identity(ref.code),ref.unit]):'';
 }
 function indexReferences(rows){
  const result=new Map();
  for(const row of rows){
   const ref=row.mapping;
   if(!ref)continue;
   const key=refKey(ref.vkn,ref);
   if(!key||result.has(key)||typeof ref.productId!=='string')throw Error('Firma eşleştirmelerini kontrol edin.');
   result.set(key,row);
  }
  return result;
 }
 function resolve(line,vkn,links){
  return links?.get(refKey(vkn,line))?.mapping.productId||'';
 }
 function sameProduct(l,p,linked){
  if(linked)return linked===p?.id;
  return Boolean(identity(l?.name))&&identity(l.name)===identity(p?.name)&&
   (!identity(l.code)||!identity(p.code)||identity(p.code)===identity(l.code));
 }
 function matchLine(l,order,linked){
  const found=order.lines.filter(p=>sameProduct(l,p,linked));
  return found.length===1?found[0]:null;
 }
 function candidates(orders,invoice){
  return orders.filter(o=>o?.vendor&&o.date&&o.date<=invoice.invoice_date&&o.status!=='İptal edildi'&&
   Array.isArray(o.lines)&&matchVendor(o.vendor,invoice)).sort((a,b)=>b.date.localeCompare(a.date));
 }
 // Never choose an order on price similarity, list position or date alone.
 // Quantities are invoice-specific. Never sum prices or assume a missing line was not delivered.
 function quantities(invoice,orders,links,lines,used){
  const result=[],meta=invoice.metadata;
  if(!meta||meta.review?.length||/IADE|İADE/i.test(meta.type||''))return result;
  for(const order of orders){
   if(!used.has(order.id))continue;
   for(const item of order.lines){
    const chosen=lines.filter(x=>x.orderId===order.id&&x.itemId===item.id);
    if(!item?.id||!rational(item.qty)?.n||chosen.some(x=>x.issue))continue;
    const expected=rational(item.qty);
    let n=0n,d=1n,pair=false,valid=true;
    for(const x of chosen){
     const line=meta.lines[x.index],q=rational(line.quantity);
     const mapping=links?.get(refKey(invoice.supplier_vkn,line))?.mapping;
     const factor=invoiceFactor(item,line.unit,mapping);
     if(!q?.n||!factor){valid=false;break}
     pair=pair||unit(line.unit)==='cift';
     const den=q.d*factor.d,piece=q.n*factor.n;
     n=n*den+piece*d;d*=den;
     // All supported scales are decimal numbers times the order pack size.
     let a=n,b=d;while(b){const t=a%b;a=b;b=t}n/=a;d/=a;
    }
    if(!valid)continue;
    const diff=n*expected.d-expected.n*d;
    if(!diff)continue;
    // With unresolved items only report a missing line as unverified.
    const orderUnit=unit(item.unit),asPairs=pair&&orderUnit==='adet';
    const amount=Number(n)/Number(d);
    const entry={order:order.number,orderId:order.id,itemId:item.id,name:item.name,ordered:Number(item.qty),billed:amount,
     unit:asPairs?'çift':item.unit,missing:!chosen.length,delta:Number(diff)/Number(d*expected.d)};
    result.push(entry);
   }
  }
  return result;
 }
 function quantityText(row){
  const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:8});
  return row.name+' · Sipariş '+fmt(row.ordered)+' '+row.unit+(row.missing?' · Bu faturada eşleşen satır yok':
   ' · Bu faturada '+fmt(row.billed)+' '+row.unit+' · '+fmt(Math.abs(row.delta))+' '+row.unit+(row.delta>0?' fazla':' eksik'));
 }
 function evaluate(invoice,orders,links){
  if(!orders.length)return null;
  const meta=invoice.metadata||{},vkn=String(invoice.supplier_vkn||'').trim();
  const exact=orders.filter(o=>vkn&&String(o.vendor.vkn||'').trim()===vkn);
  const review=reason=>({higher:0,lower:0,pending:1,lines:[{issue:reason}],preferred:''});
  if(!exact.length)return review('Firma bilgisi doğrulanmalı');
  if(!Array.isArray(meta.lines)||!meta.lines.length)return review('Satır bilgisi eksik');
  const used=new Set();
  const lines=meta.lines.map((line,index)=>{
   const info={index,name:line?.name||'Ürün'};
   const mapping=links?.get(refKey(vkn,line))?.mapping;
   const linked=mapping?.productId||'';
   const hits=exact.filter(o=>o.lines.some(p=>sameProduct(line,p,linked)));
   if(!hits.length)return {...info,issue:linked?'Eşleştirilen ürün siparişte yok':'Ürün eşleştirmesi gerekli'};
   const open=hits.filter(o=>o.status==='Sipariş verildi'||o.status==='Kısmen teslim');
   const pool=open.length?open:hits;
   if(pool.length!==1)return {...info,issue:'Birden fazla sipariş eşleşti'};
   const order=pool[0],item=matchLine(line,order,linked);
   if(!item)return {...info,issue:'Birden fazla sipariş satırı eşleşti'};
   used.add(order.id);
   return {...info,orderId:order.id,itemId:item.id,order:order.number,currency:order.currency,...compare(line,item,meta,order,linked,mapping)};
  });
  const higher=lines.filter(x=>x.delta>0).length,lower=lines.filter(x=>x.delta<0).length,pending=lines.filter(x=>x.issue).length;
  return {higher,lower,pending,lines,quantities:quantities(invoice,exact,links,lines,used),preferred:used.size===1?[...used][0]:''};
 }
 return Object.freeze({quantityText,rational,compare,invoiceFactor,pairsPerBox,matchLine,candidates,evaluate,unit,reference,refKey,indexReferences,resolve});
})();
root.FDEdmTracker=Object.freeze({settingsView,workspaceView,orderCheck:fdEdmOrderCheck,create(options){const fdAyarDogrula=options.assert,fdAyarGecerli=options.current;async function fdAyarBekle(p){fdAyarDogrula();const v=await p;fdAyarDogrula();return v;}
// EDM first phase lives inside the existing Settings module and shares its lifecycle.
let fdEdmPanel=null,fdEdmEvents=null,fdEdmInvoices=[],fdEdmPdf=null,fdEdmBusy=false,fdEdmEditingVkn=null,fdEdmLoading=null,fdEdmRecipientId=null,fdEdmHistoryRows=[],fdEdmHistoryRequest=0,fdEdmSelectedProduct=null,fdEdmSaving=false,fdEdmArchiveRows=[],fdEdmInvoiceRequest=0,fdEdmArchivePage=1,fdEdmArchiveRequest=0,fdEdmArchiveCriteria=null,fdEdmExportData=null;
const fdEdmNs={b:'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',a:'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2'};
function fdEdmNode(node,path){return path.split('/').reduce((p,part)=>{const [prefix,name]=part.split(':');return p&&Array.from(p.children).find(e=>e.namespaceURI===fdEdmNs[prefix]&&e.localName===name)},node)}
function fdEdmText(node,path,fallback=''){return fdEdmNode(node,path)?.textContent.trim()||fallback}
function fdEdmDecimal(value){const s=String(value);if(!/^-?\d{1,20}(?:\.\d{1,12})?$/.test(s))throw Error('Geçersiz fatura sayısı.');const [a,b='']=s.split('.');return {n:BigInt(a+b),s:10n**BigInt(b.length)}}
function fdEdmDivide(a,b){a=fdEdmDecimal(a);b=fdEdmDecimal(b);if(b.n<=0n)throw Error('Fatura miktarı pozitif olmalı.');const n=a.n*b.s*100000000n/(a.s*b.n);return String(n/100000000n)+'.'+String(n%100000000n).padStart(8,'0')}
function fdEdmParse(xml){
    if(xml.length>20000000||/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml))throw Error('XML boyutu veya DTD/entity içeriği uygun değil.');
    const doc=new DOMParser().parseFromString(xml,'application/xml'),r=doc.documentElement;
    if(doc.querySelector('parsererror')||r.localName!=='Invoice'||r.namespaceURI!=='urn:oasis:names:specification:ubl:schema:xsd:Invoice-2')throw Error('Geçerli UBL fatura XML dosyası seçin.');
    const invoice={id:fdEdmText(r,'b:UUID'),number:fdEdmText(r,'b:ID'),date:fdEdmText(r,'b:IssueDate'),currency:fdEdmText(r,'b:DocumentCurrencyCode'),type:fdEdmText(r,'b:InvoiceTypeCode'),supplier:fdEdmText(r,'a:AccountingSupplierParty/a:Party/a:PartyName/b:Name'),vkn:'',lines:[]};
    const party=fdEdmNode(r,'a:AccountingSupplierParty/a:Party');
    for(const el of Array.from(party?.children||[]).filter(x=>x.localName==='PartyIdentification'&&x.namespaceURI===fdEdmNs.a)){const id=fdEdmNode(el,'b:ID');if(['VKN','TCKN'].includes(id?.getAttribute('schemeID')))invoice.vkn=id.textContent.trim()}
    if(!invoice.id||!invoice.number||!/^\d{10,11}$/.test(invoice.vkn)||!/^\d{4}-\d{2}-\d{2}$/.test(invoice.date))throw Error('Fatura numarası, ETTN, tarih veya vergi numarası eksik.');
    if(invoice.type!=='SATIS')throw Error('İade/istisna faturaları bu ilk aşamada ayrıca incelenmelidir.');
    if(Array.from(r.children).some(x=>x.namespaceURI===fdEdmNs.a&&x.localName==='AllowanceCharge'))throw Error('Belge düzeyi iskonto/masraf bulunan fatura için ayrı dağıtım kontrolü gerekiyor.');
    for(const line of Array.from(r.children).filter(e=>e.namespaceURI===fdEdmNs.a&&e.localName==='InvoiceLine')){
        const quantity=fdEdmText(line,'b:InvoicedQuantity'),amount=fdEdmText(line,'b:LineExtensionAmount'),unit=fdEdmNode(line,'b:InvoicedQuantity')?.getAttribute('unitCode')||'',code=fdEdmText(line,'a:Item/a:SellersItemIdentification/b:ID');
        if(fdEdmDecimal(amount).n<0n)throw Error('Negatif satır tutarı ayrıca incelenmelidir.');
        for(const node of [fdEdmNode(line,'b:LineExtensionAmount'),fdEdmNode(line,'a:Price/b:PriceAmount')])if(node?.getAttribute('currencyID')!==invoice.currency)throw Error('Satır ve fatura para birimi uyuşmuyor.');
        const net=fdEdmDivide(amount,quantity),name=fdEdmText(line,'a:Item/b:Name');
        invoice.lines.push({id:fdEdmText(line,'b:ID'),name,code,unit,quantity,amount,net,key:JSON.stringify([invoice.vkn,code||'REVIEW:'+name,unit,invoice.currency]),review:!code});
    }
    if(!invoice.lines.length||invoice.lines.length>300)throw Error('Fatura satır sayısı uygun değil.');
    invoice.payable=fdEdmText(r,'a:LegalMonetaryTotal/b:PayableAmount');
    fdEdmDecimal(invoice.payable);
    return invoice;
}
function fdEdmScope(){fdAyarDogrula();return JSON.stringify([activeUser.supabaseUserId||activeUser.id||activeUser.username,activeUser.sirketId])}
function fdEdmDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open('fd-edm-private-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('connections',{keyPath:'scope'});request.onerror=()=>reject(Error('Şifreli tarayıcı kasası açılamadı.'));request.onsuccess=()=>resolve(request.result)})}
async function fdEdmVaultGet(){const scope=fdEdmScope(),db=await fdEdmDb();try{fdAyarDogrula();return await new Promise((resolve,reject)=>{const tx=db.transaction('connections'),r=tx.objectStore('connections').get(scope);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Bağlantı kaydı okunamadı.'))})}finally{db.close()}}
async function fdEdmVaultSave(username,password){
    fdAyarDogrula(true);const scope=fdEdmScope(),existing=await fdEdmVaultGet();fdAyarDogrula(true);
    if(!password){if(!existing||existing.username!==username)throw Error('Yeni bağlantı için parola girin.');return}
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),iv=crypto.getRandomValues(new Uint8Array(12));fdAyarDogrula(true);
    const bytes=new TextEncoder().encode(password);let cipher;
    try{cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(scope)},key,bytes)}finally{bytes.fill(0)}
    fdAyarDogrula(true);const db=await fdEdmDb();try{
        fdAyarDogrula(true);if(scope!==fdEdmScope())throw Error('Oturum değişti.');
        await new Promise((resolve,reject)=>{const tx=db.transaction('connections','readwrite');tx.objectStore('connections').put({scope,username,key,iv,cipher,updatedAt:new Date().toISOString()});tx.oncomplete=resolve;tx.onerror=()=>reject(Error('Bağlantı kaydedilemedi.'));tx.onabort=()=>reject(Error('Bağlantı kaydı iptal edildi.'))});
        fdAyarDogrula(true);
    }finally{db.close()}
}
let firmDraft=null;
function fdEdmConfig(draft=true){if(draft&&firmDraft)return structuredClone(firmDraft);const source=uygulamaAyarlari.edmAlisTakibi||{};return {...structuredClone(source),lookbackDays:source.lookbackDays||30,intervalMinutes:source.intervalMinutes||15,suppliers:structuredClone(source.suppliers||[]),recipients:structuredClone(source.recipients||[]),rules:structuredClone(source.rules||[]),automaticImportEnabled:source.automaticImportEnabled===true}}
function fdEdmTargets(cfg,vkn){if(!cfg.suppliers.some(f=>f.vkn===vkn&&f.enabled&&f.whatsappReportEnabled!==false))return [];return cfg.rules.filter(r=>r.vkn===vkn&&r.enabled).flatMap(r=>cfg.recipients.filter(p=>p.id===r.recipientId&&p.enabled))}
function fdEdmStable(value){if(Array.isArray(value))return '['+value.map(fdEdmStable).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+fdEdmStable(value[k])).join(',')+'}';return JSON.stringify(value);}
async function fdEdmPersist(cfg){fdAyarDogrula(true);const saved=await fdAyarBekle(sirketUygulamaAyarParcasiKaydet({edmAlisTakibi:cfg}));if(fdEdmStable(saved.edmAlisTakibi)!==fdEdmStable(cfg))throw Error('EDM ayarları sunucuda doğrulanamadı.');fdEdmRenderLists()}
function fdEdmEl(id){return fdEdmPanel?.querySelector('[data-edm="'+id+'"]')}
function fdEdmMessage(message,error=false){const local=fdEdmEl('firmNotice'),editor=fdEdmEl('firmEditor'),page=firmDraft?fdEdmPanel:fdEdmPanel?.querySelector('[data-edm-page="firms"]'),inline=Boolean(local&&editor&&!editor.hidden&&page&&!page.hidden);for(const id of ['status','firmNotice']){const e=fdEdmEl(id);if(e){e.textContent=(id==='firmNotice')===inline?message:'';e.dataset.error=String(error)}}}
function fdEdmBind(el,event,callback){if(!el)return;el.addEventListener(event,async e=>{const write=el.hasAttribute('data-edm-write');let claimed=false;try{fdAyarDogrula();if(write){if(fdEdmSaving)return;if(fdEdmLoading)throw Error('Kayıtlı firmalar yükleniyor; lütfen bekleyin.');fdEdmSaving=true;claimed=true;if(['saveFirm','saveRecipient'].includes(el.dataset.edm))fdEdmMessage('Kaydediliyor…');for(const b of fdEdmPanel.querySelectorAll('[data-edm-write]'))b.disabled=true;el.setAttribute('aria-busy','true')}await callback(e)}catch(error){if(fdAyarGecerli()){fdEdmMessage(error.message,true);if(typeof showToast==='function')showToast(error.message,'error')}}finally{if(write&&claimed&&fdAyarGecerli()){fdEdmSaving=false;el.removeAttribute('aria-busy');for(const b of fdEdmPanel.querySelectorAll('[data-edm-write]'))b.disabled=!options.canWrite()||Boolean(fdEdmLoading)}}},{signal:fdEdmEvents.signal})}
async function fdEdmRefresh(){fdAyarDogrula();if(fdEdmSaving){fdEdmMessage('Kaydetme tamamlanmasını bekleyin.');return}if(fdEdmLoading)return fdEdmLoading;fdEdmLoading=(async()=>{const buttons=Array.from(fdEdmPanel.querySelectorAll('[data-edm-write]'));for(const b of buttons)b.disabled=true;try{fdEdmMessage('Kayıtlı firma ve rapor tercihleri yükleniyor...');if(SUPABASE_MODE){const companyId=activeUser.sirketId,{data,error}=await fdAyarBekle(supabaseClient.from('companies').select('data').eq('id',companyId).maybeSingle());if(error)throw error;if(!data)throw Error('Şirket ayarları yüklenemedi.');fdAyarDogrula();uygulamaAyarlari.edmAlisTakibi=structuredClone(data.data?.uygulamaAyarlari?.edmAlisTakibi||{});}fdEdmRenderLists();if(fdOrderAllowed()){fdOrderWatch??=fdOrderMonitor();fdOrderWatch.refresh(true)}fdEdmMessage('Kayıtlı firma ve rapor tercihleri güncellendi.');}catch(e){if(fdAyarGecerli())fdEdmMessage(e.message,true);throw e}finally{if(fdAyarGecerli())for(const b of buttons)b.disabled=!options.canWrite();}})();try{return await fdEdmLoading}finally{fdEdmLoading=null}}
function fdEdmFirmWhatsApp(cfg,firm){return firm.whatsappReportEnabled===undefined?cfg.rules.some(r=>r.vkn===firm.vkn&&r.enabled):firm.whatsappReportEnabled===true;}
function fdEdmEditRecipient(r){fdAyarDogrula(true);fdEdmRecipientId=r.id;fdEdmEl('recipientEditor').hidden=false;fdEdmEl('recipientEditorTitle').textContent='Numarayı düzenle';fdEdmEl('recipientName').value=r.name;fdEdmEl('phone').value=r.phone;fdEdmEl('recipientEnabled').checked=r.enabled;fdEdmEl('saveRecipient').textContent='Numarayı güncelle';fdEdmEl('recipientName').focus({preventScroll:true})}
function fdEdmRenderFirmRecipients(selected){const host=fdEdmEl('firmRecipients');if(!host)return;const ids=new Set(selected||Array.from(host.querySelectorAll('input:checked')).map(e=>e.value));host.replaceChildren();const cfg=fdEdmConfig();for(const r of cfg.recipients){const row=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span'),name=document.createElement('strong'),phone=document.createElement('small'),edit=document.createElement('button');row.className='fd-edm-recipient-row';label.className='fd-edm-recipient-select';input.type='checkbox';input.value=r.id;input.checked=ids.has(r.id);input.disabled=!r.enabled||!options.canWrite();input.setAttribute('aria-label',r.name+' rapor alıcısı');name.textContent=r.name;phone.textContent=r.phone+(r.enabled?'':' · Pasif');text.append(name,phone);label.append(input,text);edit.type='button';edit.textContent='Düzenle';edit.setAttribute('aria-label',r.name+' numarasını düzenle');edit.disabled=!options.canWrite();fdEdmBind(edit,'click',()=>fdEdmEditRecipient(r));row.append(label,edit);host.append(row)}if(!cfg.recipients.length)host.textContent='Numara ekleyip bu firmanın alıcısını seçin.';}

function fdEdmEditFirm(firm){fdAyarDogrula();if(!fdEdmEl('vkn'))return;fdEdmEl('firmEditor').hidden=false;fdEdmEl('firmEmpty').hidden=true;fdEdmEl('firmEditorTitle').textContent=firm?firm.name:'Yeni firma';const cfg=fdEdmConfig();fdEdmEditingVkn=firm?.vkn||null;fdEdmEl('vkn').value=firm?.vkn||'';fdEdmEl('vkn').readOnly=Boolean(firm);fdEdmEl('firmName').value=firm?.name||'';fdEdmEl('trackEnabled').checked=firm?Boolean(firm.enabled):true;fdEdmEl('motorinComparisonEnabled').checked=firm?.motorinComparisonEnabled===true;fdEdmEl('foreignCurrencyEnabled').checked=firm?.foreignCurrencyEnabled===true;fdEdmEl('foreignCurrency').value=firm?.foreignCurrency||'auto';fdEdmEl('includePriceHistory').value=firm?.includePriceHistory===false?'invoice':'history';fdEdmEl('currencyOptions').open=firm?.foreignCurrencyEnabled===true;fdEdmRecipientId=null;fdEdmEl('recipientEditor').hidden=true;fdEdmEl('whatsappEnabled').checked=firm?fdEdmFirmWhatsApp(cfg,firm):false;fdEdmEl('firmRecipientsPanel').hidden=!fdEdmEl('whatsappEnabled').checked;fdEdmRenderFirmRecipients(firm?cfg.rules.filter(r=>r.vkn===firm.vkn&&r.enabled).map(r=>r.recipientId):[]);fdEdmEl('saveFirm').textContent=firm?'Değişiklikleri kaydet':'Firmayı kaydet';fdEdmEl('foreignCurrencyPanel').hidden=!fdEdmEl('foreignCurrencyEnabled').checked;fdEdmRenderFirmList();}
function fdEdmRenderLists(){fdAyarDogrula();const cfg=fdEdmConfig(),note=fdEdmEl('serviceNote');if(note)note.textContent=cfg.automaticImportEnabled?'Fatura takibi açık · Her '+cfg.intervalMinutes+' dakikada bir · Son '+cfg.lookbackDays+' gün taranır.':'Fatura takibi duraklatılmış. Günlük grup raporu ayrı görevinde devam eder.';fdEdmRenderFirmList();fdEdmArchiveFirms();if(fdEdmEl('pauseTracking'))fdEdmEl('pauseTracking').hidden=!cfg.automaticImportEnabled;if(fdEdmEl('resumeTracking'))fdEdmEl('resumeTracking').hidden=cfg.automaticImportEnabled;fdEdmRenderFirmRecipients();fdEdmHistoryFirms();fdEdmCompareFirms();if(fdEdmHistoryRows.length)fdEdmSearchHistory();}
function fdEdmChoice(title,sub,active,onClick){const button=document.createElement('button');button.type='button';button.className='fd-edm-choice';button.setAttribute('aria-pressed',String(active));const name=document.createElement('strong'),description=document.createElement('span');name.textContent=title;description.textContent=sub;button.append(name,description);fdEdmBind(button,'click',onClick);return button;}
function fdEdmRenderFirmList(){const host=fdEdmEl('firms');if(!host)return;const query=(fdEdmEl('firmFilter')?.value||'').trim().toLocaleLowerCase('tr-TR');host.replaceChildren();for(const f of fdEdmConfig().suppliers.filter(f=>(f.name+' '+f.vkn).toLocaleLowerCase('tr-TR').includes(query))){const button=fdEdmChoice(f.name,f.vkn+' · Takip '+(f.enabled?'açık':'kapalı')+' · WhatsApp '+(fdEdmFirmWhatsApp(fdEdmConfig(),f)?'açık':'kapalı'),fdEdmEditingVkn===f.vkn,()=>fdEdmEditFirm(f));button.setAttribute('aria-label',f.name+' firmasını düzenle');host.append(button)}if(!host.childElementCount)host.textContent=query?'Aramaya uygun firma bulunamadı.':'Henüz firma tanımlanmadı.';}
function fdEdmHistoryFirms(){const el=fdEdmEl('historyFirm');if(!el)return;const selected=el.value;el.replaceChildren(new Option('Firma seçin',''));for(const f of fdEdmConfig().suppliers)el.add(new Option(f.name+' · '+f.vkn,f.vkn));el.value=selected;if(selected&&!el.value){fdEdmHistoryRequest++;fdEdmHistoryRows=[];fdEdmSelectedProduct=null;fdEdmSearchHistory()}fdEdmRenderHistoryFirms();}
function fdEdmRenderHistoryFirms(){const host=fdEdmEl('historyFirmChoices');if(!host)return;const selected=fdEdmEl('historyFirm').value,query=(fdEdmEl('historyFirmSearch').value||'').trim().toLocaleLowerCase('tr-TR');host.replaceChildren();for(const f of fdEdmConfig().suppliers.filter(f=>(f.name+' '+f.vkn).toLocaleLowerCase('tr-TR').includes(query)))host.append(fdEdmChoice(f.name,f.vkn,selected===f.vkn,async()=>{fdEdmEl('historyFirm').value=f.vkn;fdEdmRenderHistoryFirms();await fdEdmLoadHistory()}));if(!host.childElementCount)host.textContent=query?'Firma bulunamadı.':'Önce Firmalar bölümünden firma ekleyin.';}
function fdEdmRoundQuote(q){const sign=q.n<0n?-1n:1n,n=q.n*sign;return sign*((n*200n+q.s)/(q.s*2n));}
function fdEdmFormatQuote(q){const cents=fdEdmRoundQuote(q),sign=cents<0n?'-':'',abs=cents<0n?-cents:cents;return sign+(abs/100n).toLocaleString('tr-TR')+','+(abs%100n).toString().padStart(2,'0')+' '+q.currency;}
function fdEdmBaseQuote(row){try{return{...fdEdmDecimal(row.price),currency:row.currency}}catch(_){return null}}
function fdEdmRate(row,currency,chosen='auto'){const source=(!currency&&chosen==='auto')?(row.exchangeRates||[]):(row.effectiveExchangeRates||row.exchangeRates||[]),rates=source.filter(r=>(currency?r.currency===currency:chosen==='auto'||r.currency===chosen));if(rates.length!==1)return null;try{const d=fdEdmDecimal(rates[0].tryPerUnit);return d.n>0n?{...d,currency:rates[0].currency}:null}catch(_){return null}}
function fdEdmForeignQuote(row,firm){const price=fdEdmBaseQuote(row);if(!price)return null;if(row.currency!=='TRY')return price;const rate=fdEdmRate(row,null,firm?.foreignCurrency||'auto');return rate?{n:price.n*rate.s,s:price.s*rate.n,currency:rate.currency}:null;}
function fdEdmRising(row,older,firm){if(!older)return false;const a=firm?.foreignCurrencyEnabled?fdEdmForeignQuote(row,firm):fdEdmBaseQuote(row),b=firm?.foreignCurrencyEnabled?fdEdmForeignQuote(older,firm):fdEdmBaseQuote(older);return Boolean(a&&b&&a.currency===b.currency&&fdEdmRoundQuote(a)>fdEdmRoundQuote(b));}
function fdEdmPriceColumns(row,firm){const base=fdEdmBaseQuote(row);if(!base)return [row.unverifiedLinePrice?'Satır fiyatı doğrulanamadı':'Geçersiz fiyat','-'];if(!firm?.foreignCurrencyEnabled)return [fdEdmFormatQuote(base),'-'];if(row.currency!=='TRY'){const rate=fdEdmRate(row,row.currency);return [rate?fdEdmFormatQuote({n:base.n*rate.n,s:base.s*rate.s,currency:'TRY'}):'Kur bulunamadı',fdEdmFormatQuote(base)]}const fx=fdEdmForeignQuote(row,firm);return [fdEdmFormatQuote(base),fx?fdEdmFormatQuote(fx):'Kur bulunamadı'];}
async function fdEdmLoadHistory(){const firm=fdEdmEl('historyFirm').value,request=++fdEdmHistoryRequest;fdEdmSelectedProduct=null;fdEdmExportData=null;fdEdmHistoryRows=[];fdEdmEl('productSearch').disabled=!firm;fdEdmEl('productSearch').placeholder=firm?'Ürün veya hizmet adı yazın':'Önce soldan firma seçin';const heading=fdEdmEl('historyTitle');
 heading.textContent=fdEdmConfig().suppliers.find(f=>f.vkn===firm)?.name||'Ürün fiyat geçmişi';
 if(firm&&options.navigation&&fdOrderAllowed()){
  const open=document.createElement('button');open.type='button';open.dataset.edmOpenFirm='';open.textContent='Firma kartı';
  open.onclick=()=>{if(fdOrderAllowed()&&fdEdmEl('historyFirm').value===firm)window.openSatinAlmaApp({section:'vendor',firmVkn:firm})};
  heading.append(open);
 }
 fdEdmRenderHistoryFirms();fdEdmSearchHistory();if(!firm){fdEdmEl('historyStatus').textContent='Geçmiş kayıtlar için firma seçin.';return}fdEdmEl('historyStatus').textContent='Firmanın fiyat kayıtları yükleniyor…';try{for(let offset=0;;offset+=100){const {data,error}=await fdAyarBekle(supabaseClient.from('fd_edm_invoices').select('uuid,number,invoice_date,supplier_vkn,metadata').eq('company_id',activeUser.sirketId).eq('supplier_vkn',firm).order('invoice_date',{ascending:false}).order('uuid',{ascending:false}).range(offset,offset+99));if(error)throw error;if(request!==fdEdmHistoryRequest)return;fdEdmHistoryRows.push(...(data||[]));if(!data||data.length<100)break;}if(request!==fdEdmHistoryRequest)return;if(typeof FDCurrencyHistory!=='undefined'&&fdEdmConfig().suppliers.find(f=>f.vkn===firm)?.foreignCurrencyEnabled){const enriched=await fdAyarBekle(FDCurrencyHistory.enrichInvoices(fdEdmHistoryRows,{check:()=>{fdAyarDogrula();if(request!==fdEdmHistoryRequest)throw Error('Firma seçimi değişti.')}}));if(request!==fdEdmHistoryRequest)return;fdEdmHistoryRows=enriched;}fdEdmSearchHistory();}catch(e){if(request===fdEdmHistoryRequest&&fdAyarGecerli()){fdEdmHistoryRows=[];fdEdmSearchHistory();fdEdmEl('historyStatus').textContent='Fiyat geçmişi yüklenemedi: '+e.message}}}
function fdEdmHistoryKey(key){
 try{const parts=JSON.parse(key);if(!Array.isArray(parts)||parts.length!==4||!String(parts[1]).startsWith('name:'))return key;
 parts[1]=String(parts[1]).normalize('NFKC').replace(/(^|[^\p{L}\p{N}_])(\d+(?:[.,]\d+)?(?:\s*[xX×]\s*\d+(?:[.,]\d+)?){1,5})(?=$|[^\p{N}])/gu,(all,prefix,dimension,offset,text)=>prefix+dimension.replace(/\s*[xX×]\s*/g,'x')+(/\p{L}/u.test(text.slice(offset+all.length,offset+all.length+1))?' ':''));return JSON.stringify(parts);}catch(_){return key;}
}
function fdEdmHistoryIdentity(row){return String(row.uuid||row.date+'|'+row.number)+'|'+String(row.lineId??row.line_id??'legacy');}
function fdEdmLimitHistory(rows,limit=10){
 const sorted=rows.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.number).localeCompare(String(a.number))||String(a.lineId??'').localeCompare(String(b.lineId??''),'en',{numeric:true})),seen=new Set();
 return sorted.filter(row=>{const id=row.uuid||row.date+'|'+row.number;if(seen.has(id))return true;if(seen.size>=limit)return false;seen.add(id);return true;});
}
function fdEdmPreviousInvoice(rows,index){const current=rows[index];return rows.slice(index+1).find(row=>String(row.uuid||row.date+'|'+row.number)!==String(current.uuid||current.date+'|'+current.number));}
function fdEdmHistoryProducts(invoices,vkn){
 const source=invoices.filter(i=>i.supplier_vkn===vkn),aliases=new Map(),descriptors=new Map(),products=new Map();
 for(const invoice of source){const meta=invoice.metadata||{};for(const p of meta.products||[]){const key=p.key||JSON.stringify([p.code||p.name,p.unit,meta.currency]);descriptors.set(key,{...p,key});aliases.set(fdEdmHistoryKey(key),key);
  const original=(meta.lines||[]).find(l=>String(l.id)===String(p.id));if(original?.key)aliases.set(fdEdmHistoryKey(original.key),key);
  if(p.identity?.sourceName){const raw=JSON.stringify([vkn,'name:'+p.identity.sourceName,p.unit,meta.currency]);aliases.set(fdEdmHistoryKey(raw),key);}
 }}
 const ensure=(key,p)=>{if(!products.has(key))products.set(key,{...p,key,rows:new Map()});return products.get(key);};
 for(const invoice of source){const meta=invoice.metadata||{};
  if(Array.isArray(meta.lines)){
   for(const [index,line]of meta.lines.entries()){
    const raw=line.key||JSON.stringify([vkn,line.code?'code:'+line.code:'name:'+line.name,line.unit,meta.currency]),key=aliases.get(fdEdmHistoryKey(raw))||raw,descriptor=descriptors.get(key)||line,group=ensure(key,descriptor);
    if((meta.review||[]).length)continue;
    const old=(meta.products||[]).flatMap(p=>p.history||[]).find(r=>r.uuid===invoice.uuid)||(descriptor.history||[]).find(r=>r.uuid===invoice.uuid),row={uuid:invoice.uuid,date:invoice.invoice_date||meta.date,number:invoice.number||meta.number,currency:meta.currency||old?.currency,exchangeRates:meta.exchangeRates||old?.exchangeRates||[],effectiveExchangeRates:old?.effectiveExchangeRates||meta.effectiveExchangeRates,exchangeIssues:meta.exchangeIssues||[],currencyHistory:meta.currencyHistory,unit:line.unit,quantity:line.quantity,amount:line.amount,price:line.price,lineId:String(line.id??index+1),lineCount:1};
    if(!fdEdmBaseQuote(row)){try{const a=fdEdmDecimal(line.amount),q=fdEdmDecimal(line.quantity);if(q.n<=0n)throw Error('Miktar');const value=a.n*q.s*100000000n/(a.s*q.n);row.price=(value/100000000n)+'.'+(value%100000000n).toString().padStart(8,'0');}catch(_){row.price=null;row.unverifiedLinePrice=true;}}
    group.rows.set(fdEdmHistoryIdentity(row),row);
   }
  }else{
   for(const p of meta.products||[]){const key=p.key||JSON.stringify([p.code||p.name,p.unit,meta.currency]),group=ensure(key,p);for(const h of p.history||[]){const row=h.lineCount>1&&h.lineId==null?{...h,price:null,unverifiedLinePrice:true}:h;const id=fdEdmHistoryIdentity(row);if(!group.rows.has(id))group.rows.set(id,row);}}
  }
 }
 return products;
}

function fdEdmSearchHistory(){const host=fdEdmEl('productHistory'),choices=fdEdmEl('productChoices');if(!host||!choices)return;fdEdmExportData=null;host.replaceChildren();choices.replaceChildren();const query=(fdEdmEl('productSearch').value||'').trim().toLocaleLowerCase('tr-TR'),vkn=fdEdmEl('historyFirm').value,firm=fdEdmConfig().suppliers.find(f=>f.vkn===vkn),products=new Map();for(const [key,product]of fdEdmHistoryProducts(fdEdmHistoryRows,vkn)){if(!product.name.toLocaleLowerCase('tr-TR').includes(query))continue;products.set(key,product)}if(!products.has(fdEdmSelectedProduct))fdEdmSelectedProduct=products.keys().next().value||null;fdEdmEl('historyStatus').textContent=vkn?fdEdmHistoryRows.length+' fatura · '+products.size+' ürün / hizmet'+(query?' · Arama: '+query:''):'Başlamak için soldan firma seçin.';if(!products.size){const empty=document.createElement('div');empty.className='fd-edm-empty';empty.textContent=!vkn?'Soldan bir firma seçin, ardından ürün adını arayın.':fdEdmHistoryRows.length?'Bu aramaya uygun ürün bulunamadı.':'Bu firmanın işlenmiş fiyat kaydı henüz yok.';host.append(empty);return}for(const p of products.values()){const rows=fdEdmLimitHistory([...p.rows.values()]),latest=rows[0],price=latest?fdEdmPriceColumns(latest,firm)[firm?.foreignCurrencyEnabled?1:0]:'İnceleme bekliyor';choices.append(fdEdmChoice(p.name,(options.linkProduct&&p.code?p.code+' · ':'')+fdEdmUnit(p.unit)+' · '+rows.length+' kayıt · '+price,p.key===fdEdmSelectedProduct,()=>{fdEdmSelectedProduct=p.key;fdEdmSearchHistory()}));if(p.key!==fdEdmSelectedProduct)continue;const section=document.createElement('section'),heading=document.createElement('h4'),note=document.createElement('p');heading.textContent=p.name+' · '+fdEdmUnit(p.unit);note.className='fd-edm-muted';note.textContent='Son '+new Set(rows.map(r=>r.uuid||r.date+'|'+r.number)).size+' fatura · '+rows.length+' satır · KDV hariç net birim fiyat. Kırmızı: önceki alıma göre '+(firm?.foreignCurrencyEnabled?'döviz':'birim')+' fiyat artışı.';fdEdmExportData={firm:firm?.name||vkn,product:p.name,unit:fdEdmUnit(p.unit),key:p.key,vkn,rows:rows.map(row=>[fdEdmDate(row.date),row.number,...fdEdmPriceColumns(row,firm)])};const titleBar=document.createElement('header');titleBar.className='fd-edm-product-head';const actions=document.createElement('span');actions.className='fd-output-menu';actions.dataset.fdOutputOwn='true';const printer=document.createElement('button');printer.type='button';printer.className='fd-output-trigger';printer.dataset.fdOutputOwn='true';printer.dataset.edmOutput='history';root.fdUnifiedOutput.decorateButton(printer);const selection=fdEdmExportData;fdEdmBind(printer,'click',()=>{fdAyarDogrula();return root.fdUnifiedOutput.open({title:selection.firm+' · '+selection.product+' · '+selection.unit,parent:actions,trigger:printer,items:[],edmPriceHistoryModels:[{title:selection.firm+' · '+selection.product+' · '+selection.unit,columns:['Tarih','Fatura no','Fiyat','Döviz fiyatı'].map((label,i)=>({key:'c'+i,label,type:'text'})),rows:selection.rows.map(row=>row.slice()),footnotes:[]}],isCurrent:()=>Boolean(fdAyarGecerli()&&fdEdmExportData===selection&&printer.isConnected&&fdEdmPanel?.isConnected&&fdEdmPanel.offsetParent&&!printer.closest('[data-edm-page]')?.hidden)})});actions.append(printer);titleBar.append(heading,actions);section.append(titleBar,note);
 if(options.linkProduct&&fdOrderAllowed()&&anaMenuModulYazmaYetkisiVar('satinalma')){
  const link=document.createElement('button');
  link.type='button';link.dataset.edmLinkProduct='';link.textContent='Ürün kartıyla eşleştir';
  fdEdmBind(link,'click',()=>{
   if(fdEdmExportData===selection&&link.isConnected&&fdOrderAllowed()&&anaMenuModulYazmaYetkisiVar('satinalma'))
    return options.linkProduct({vkn,name:selection.product});
  });
  section.append(link);
 }
 const table=document.createElement('table'),header=table.createTHead().insertRow();for(const label of ['Tarih','Fatura no','Fiyat','Döviz fiyatı']){const th=document.createElement('th');th.textContent=label;header.append(th)}const rateNotes=[...new Set(rows.flatMap(row=>(row.effectiveExchangeRates||[]).filter(r=>r.origin==='currency-history'&&r.currency===firm?.foreignCurrency).map(r=>fdEdmDate(r.recordDate)+' → '+fdEdmDate(r.sourceDate))))];if(firm?.foreignCurrencyEnabled&&rateNotes.length)note.textContent+=' Kur Geçmişi (fatura tarihi → TCMB kur tarihi): '+rateNotes.join(', ')+'.';const body=table.createTBody();for(const [i,row]of rows.entries()){const tr=body.insertRow();if(fdEdmRising(row,fdEdmPreviousInvoice(rows,i),firm)){tr.className='fd-edm-price-rise';tr.title=firm?.foreignCurrencyEnabled?'Önceki alıma göre döviz fiyat artışı':'Önceki alıma göre fiyat artışı'}const date=/^\d{4}-\d{2}-\d{2}$/.test(row.date)?row.date.slice(8)+'.'+row.date.slice(5,7)+'.'+row.date.slice(0,4):row.date;for(const text of [date,row.number,...fdEdmPriceColumns(row,firm)])tr.insertCell().textContent=text;fdOrderWatch?.attach(tr.cells[1],fdEdmHistoryRows.find(inv=>inv.uuid===row.uuid),row.lineId)}section.append(table);host.append(section)}}
function fdEdmDate(value){const text=String(value||'');return /^\d{4}-\d{2}-\d{2}$/.test(text)?text.slice(8,10)+'.'+text.slice(5,7)+'.'+text.slice(0,4):text}
function fdEdmMoney(n){return Number(n).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function fdEdmUnit(unit){return {NT:'net ton',KGM:'kg',C62:'adet',TNE:'ton',LTR:'litre'}[unit]||unit}
function fdEdmRenderReport(){
    const host=fdEdmEl('report'),images=Array.from(host.querySelectorAll('[data-edm="pdfCanvas"]'));host.replaceChildren();const latest=fdEdmInvoices.at(-1);if(!latest)return;
    const heading=document.createElement('h3');heading.textContent='Fatura '+latest.number+' · '+fdEdmDate(latest.date);host.append(heading);
    const supplier=document.createElement('p');supplier.textContent=latest.supplier+' · VKN '+latest.vkn;host.append(supplier);
    const note=document.createElement('p');note.textContent='GÖNDERİLMEMİŞ ÖNİZLEME · KDV hariç net birim fiyatlar';host.append(note);
    host.append(...images);
    for(const line of latest.lines.filter((line,index,list)=>list.findIndex(x=>x.key===line.key)===index)){
        const title=document.createElement('h4');title.textContent=line.name+' · '+fdEdmMoney(line.net)+' '+latest.currency+'/'+fdEdmUnit(line.unit);host.append(title);
        const matches=fdEdmInvoices.filter(i=>i.date<=latest.date&&(!line.review||i===latest)).flatMap(i=>i.lines.filter(l=>l.key===line.key).map(l=>({invoice:i,line:l})));
        // Limit by invoices, retaining every same-product line price within each invoice.
        const grouped=new Map();for(const match of matches){const key=match.invoice.vkn+'|'+match.invoice.id;if(!grouped.has(key))grouped.set(key,{invoice:match.invoice,lines:[]});grouped.get(key).lines.push(match.line)}
        const history=Array.from(grouped.values()).sort((a,b)=>b.invoice.date.localeCompare(a.invoice.date)||b.invoice.number.localeCompare(a.invoice.number)).slice(0,10);
        const table=document.createElement('table'),head=table.createTHead().insertRow();for(const t of ['Tarih','Fatura no','Fiyat','Döviz fiyatı']){const th=document.createElement('th');th.textContent=t;head.append(th)}
        const body=table.createTBody();for(const h of history)for(const l of h.lines){const row=body.insertRow();for(const value of [fdEdmDate(h.invoice.date),h.invoice.number,fdEdmMoney(l.net)+' '+h.invoice.currency,'-'])row.insertCell().textContent=value}host.append(table);
        const info=document.createElement('p');info.textContent=line.review?'Ürün kodu yok; otomatik eşleştirme için inceleme gerekiyor.':history.length===1?'1/10 fatura mevcut. İlk kayıt; geçmiş fiyat olmadığı için değişim hesaplanmadı.':history.length+'/10 fatura mevcut.';host.append(info);
    }
    const targets=fdEdmTargets(fdEdmConfig(),latest.vkn),footer=document.createElement('p');footer.textContent=targets.length?'Bu firma için '+targets.length+' bildirim alıcısı tanımlı. Bu aşamada gönderim yapılmaz.':'Bu firma için WhatsApp bildirimi kapalı. Takip tanımı gönderim izni oluşturmaz.';host.append(footer);
}
async function fdEdmImport(){
    if(fdEdmBusy)return;fdEdmBusy=true;const button=fdEdmEl('read');button.disabled=true;
    let loading=null;
    try{
        fdAyarDogrula();const xml=fdEdmEl('xml').files[0],pdf=fdEdmEl('pdf').files[0];if(!xml)throw Error('XML dosyasını seçin.');if(xml.size>20000000||pdf?.size>20000000)throw Error('Dosya en fazla 20 MB olabilir.');
        const raw=await fdAyarBekle(xml.text()),invoice=fdEdmParse(raw),digest=await fdAyarBekle(crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)));invoice.hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
        const old=fdEdmInvoices.find(i=>i.id===invoice.id&&i.vkn===invoice.vkn);
        if(old&&old.hash!==invoice.hash)throw Error('Aynı ETTN için farklı XML bulundu; otomatik üzerine yazılmaz.');
        let canvases=[];
        if(pdf){
            if(typeof pdfjsLib==='undefined')throw Error('PDF görüntüleyici yüklenemedi.');
            pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            loading=pdfjsLib.getDocument({data:new Uint8Array(await fdAyarBekle(pdf.arrayBuffer())),isEvalSupported:false});fdEdmPdf=loading;
            const document=await fdAyarBekle(loading.promise);if(document.numPages>20)throw Error('En fazla 20 sayfalı örnek PDF seçin.');
            let fullText='';
            for(let n=1;n<=document.numPages;n++){
                const page=await fdAyarBekle(document.getPage(n)),content=await fdAyarBekle(page.getTextContent());fullText+=content.items.map(i=>i.str).join(' ')+'\n';
                const viewport=page.getViewport({scale:1.5}),canvas=window.document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;canvas.dataset.edm='pdfCanvas';
                await fdAyarBekle(page.render({canvasContext:canvas.getContext('2d'),viewport}).promise);
                const ctx=canvas.getContext('2d'),pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let bottom=0;
                for(let y=canvas.height-1;y>=0&&!bottom;y--)for(let x=0;x<canvas.width;x++){const p=(y*canvas.width+x)*4;if(pixels[p]<245||pixels[p+1]<245||pixels[p+2]<245){bottom=y+1;break}}
                if(bottom&&bottom+24<canvas.height){const cropped=window.document.createElement('canvas');cropped.width=canvas.width;cropped.height=Math.min(canvas.height,bottom+24);cropped.dataset.edm='pdfCanvas';cropped.getContext('2d').drawImage(canvas,0,0);canvases.push(cropped);canvas.width=canvas.height=0}else canvases.push(canvas);
            }
            for(const expected of [invoice.id,invoice.number,invoice.vkn])if(!fullText.includes(expected))throw Error('PDF ve XML fatura numarası/ETTN/VKN eşleşmiyor.');
        }
        if(!old)fdEdmInvoices.push(invoice);else fdEdmInvoices=fdEdmInvoices.filter(i=>i!==old).concat(old);
        fdEdmEl('report').replaceChildren(...canvases);fdEdmRenderReport();fdEdmMessage((old?'Aynı fatura yeniden eklenmedi. ':'Fatura okundu. ')+(pdf?'PDF ve XML kimlikleri eşleşti. ':'PDF seçilmedi. ')+'Bu oturumda '+fdEdmInvoices.length+' fatura var; arşive veya WhatsApp’a yazılmadı.');
    }finally{if(loading){await loading.destroy();if(fdEdmPdf===loading)fdEdmPdf=null}fdEdmBusy=false;if(fdAyarGecerli())button.disabled=false}
}

let fdEdmRuntimeTimer=null;
async function fdEdmReadRuntime(){
 fdAyarDogrula();if(!SUPABASE_MODE){if(fdEdmEl('runtimeStatus'))fdEdmEl('runtimeStatus').textContent='Görev durumu için çevrimiçi FD oturumu gerekir.';return}
 const company=activeUser.sirketId,{data,error}=await fdAyarBekle(supabaseClient.from('fd_edm_status').select('state,message,checked_at,next_check_at,counters').eq('company_id',company).maybeSingle());if(error)throw error;
 const el=fdEdmEl('runtimeStatus');if(el){if(!data)el.textContent='EDM görevi henüz durum bildirmedi.';else{
  const labels={running:'Çalışıyor',ready:'Kontrol tamamlandı',paused:'Duraklatıldı',error:'Kontrol tamamlanamadı',login_required:'EDM bağlantısı kontrol edilmeli',partial:'Raporlar hazırlanıyor'},c=data.counters||{};
  const date=value=>new Date(value).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  el.replaceChildren();const title=document.createElement('strong');title.textContent=labels[data.state]||data.state;el.append(title);const fields=document.createElement('dl');fields.className='fd-edm-runtime-grid';for(const [label,value]of [['Sepette',(c.queued||0)+' rapor'],['Son kontrol',date(data.checked_at)],['Sonraki kontrol',data.next_check_at?date(data.next_check_at):'Planlanıyor']]){const group=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;group.append(dt,dd);fields.append(group)}el.append(fields);if(data.state!=='ready'&&data.message){const detail=document.createElement('small');detail.textContent=data.message;el.append(detail)}if(Date.now()-Date.parse(data.checked_at)>Math.max(10,fdEdmConfig().intervalMinutes*2)*60000){const warning=document.createElement('small');warning.textContent='İşleyici uzun süredir durum bildirmedi.';el.append(warning)}
 }}
 if(fdEdmEl('runtimeStatus')?.closest('[data-edm-page]')?.hidden===false)await fdEdmReadBasket();
}

let basketMode="pending",basketEpoch=0,basketBusy=false,basketSelection=new Set(),basketView=null;
function basketCanEdit(){
 return options.canWrite()&&anaMenuModulYazmaYetkisiVar('alisfiyat')&&['Admin','Yonetici'].includes(activeUser?.rol);
}
function basketNode(tag,cls,label){
 const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;
}
function basketGroup(rows){
 const groups=new Map();
 for(const r of rows){
  const k=JSON.stringify([r.invoice_uuid,r.recipient]);
  if(!groups.has(k))groups.set(k,{invoice_uuid:r.invoice_uuid,recipient:r.recipient,parts:0,ids:[],ready:true});
  const g=groups.get(k);
  g.parts++;g.ids.push(r.id);
  if(r.state==='cancelled'){
   if(g.cancelId&&g.cancelId!==r.basket_cancel_id)g.ready=false;
   g.cancelId=r.basket_cancel_id;
  }
  if((r.state!=='pending'&&!(r.state==='cancelled'&&r.basket_cancel_id))||r.message_id!==null||r.error!==null||!/^[0-9a-f]{64}$/.test(r.id))g.ready=false;
 }
 for(const g of groups.values()){
  g.key=JSON.stringify([g.invoice_uuid,g.recipient,g.ids.sort(),g.cancelId]);
  if(new Set(g.ids).size!==g.parts)g.ready=false;
 }
 return [...groups.values()];
}
async function fdEdmReadBasket(){
 const host=fdEdmEl('basketList');if(!host||basketBusy)return;
 const panel=fdEdmPanel,company=activeUser.sirketId,epoch=++basketEpoch;
 const current=()=>fdAyarGecerli()&&fdEdmPanel===panel&&panel?.isConnected&&activeUser.sirketId===company&&host.isConnected;
 const jobs=[];
 for(let offset=0;;offset+=500){
  const {data,error}=await fdAyarBekle(supabaseClient.from('fd_edm_deliveries')
   .select('id,invoice_uuid,recipient,part,state,message_id,error,basket_cancel_id').eq('company_id',company)
   .in('state',['pending','uncertain','cancelled']).order('invoice_uuid').order('recipient').order('part').range(offset,offset+499));
  if(!current()||epoch!==basketEpoch)return;
  if(error)throw error;
  jobs.push(...(data||[]).filter(r=>r.state!=='cancelled'||r.basket_cancel_id));if((data||[]).length<500)break;
 }
 const ids=[...new Set(jobs.map(x=>x.invoice_uuid))],invoices=[];
 for(let offset=0;offset<ids.length;offset+=100){
  const r=await fdAyarBekle(supabaseClient.from('fd_edm_invoices').select('uuid,number,invoice_date,supplier_vkn,metadata,report_paths')
   .eq('company_id',company).in('uuid',ids.slice(offset,offset+100)));
  if(!current()||epoch!==basketEpoch)return;
  if(r.error)throw r.error;
  invoices.push(...(r.data||[]));
 }
 const waiting=basketGroup(jobs.filter(r=>r.state!=='cancelled')),withdrawn=basketGroup(jobs.filter(r=>r.state==='cancelled'));
 render();
 function render(){
 const restoring=basketMode==='cancelled',groups=restoring?withdrawn:waiting,cfg=fdEdmConfig(),edit=basketCanEdit();
 for(const g of groups){
  const inv=g.invoice=invoices.find(i=>i.uuid===g.invoice_uuid);
  g.recipientName=cfg.recipients.find(r=>r.phone===g.recipient)?.name||g.recipient;
  g.number=inv?.number||g.invoice_uuid;
  g.label=g.number+' · '+g.recipientName;
  g.supplier=inv?.metadata?.supplier||cfg.suppliers.find(f=>f.vkn===inv?.supplier_vkn)?.name||'';
 }
 const eligible=groups.filter(g=>g.ready&&edit);
 basketSelection=new Set(eligible.filter(g=>basketSelection.has(g.key)).map(g=>g.key));
 const signature=JSON.stringify([basketMode,waiting.length,withdrawn.length,edit,groups.map(g=>[g.key,g.ready,g.label,g.supplier,g.invoice?.report_paths])]);
 if(basketView?.host===host&&basketView.signature===signature)return;
 const view=basketView={host,signature};
 const fragment=document.createDocumentFragment(),bar=basketNode('div','fd-basket-tools'),
  pick=basketNode('label','fd-basket-pick'),all=basketNode('input'),count=basketNode('span','fd-basket-count'),
  cancel=basketNode('button','fd-basket-cancel','Gönderimi iptal et');
 all.type='checkbox';cancel.type='button';count.setAttribute('aria-live','polite');
 pick.append(all,document.createTextNode('Tümünü seç'));bar.append(pick,count,cancel);
 const nav=basketNode('div','fd-basket-mode');
 nav.setAttribute('role','group');nav.setAttribute('aria-label','Gönderim durumu');
 for(const [mode,text] of [['pending','Bekleyenler ('+waiting.length+')'],['cancelled','İptal edilenler ('+withdrawn.length+')']]){
  const tab=basketNode('button','',text);tab.type='button';tab.dataset.basketMode=mode;
  tab.setAttribute('aria-pressed',String(mode===basketMode));
  tab.onclick=()=>{
   if(!current()||basketBusy||basketView!==view||mode===basketMode)return;
   basketMode=mode;basketSelection.clear();basketView=null;render();
   host.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  nav.append(tab);
 }
 fragment.append(nav);
 if(restoring)cancel.className='fd-basket-restore';
 if(eligible.length)fragment.append(bar);
 const controls=new Map();
 function paint(){
  all.checked=eligible.length>0&&basketSelection.size===eligible.length;
  all.indeterminate=basketSelection.size>0&&!all.checked;all.disabled=basketBusy;
  count.textContent=basketSelection.size?basketSelection.size+' gönderim seçildi':eligible.length+' gönderim bekliyor';
  cancel.disabled=basketBusy||!basketSelection.size;
  for(const tab of nav.children)tab.disabled=basketBusy;
  cancel.textContent=restoring?(basketBusy?'Ekleniyor…':'Tekrar sepete ekle'):basketBusy?'İptal ediliyor…':basketSelection.size>1?'Gönderimleri iptal et':'Gönderimi iptal et';
  for(const [key,box] of controls){
   box.checked=basketSelection.has(key);box.disabled=basketBusy;
   box.closest('article').classList.toggle('fd-basket-selected',box.checked);
  }
 }
 all.addEventListener('change',()=>{
  if(basketBusy||basketView!==view)return;
  basketSelection=new Set(all.checked?eligible.map(g=>g.key):[]);paint();
 });
 cancel.addEventListener('click',async()=>{
  if(basketBusy||!current()||basketView!==view||!basketSelection.size)return;
  const selected=eligible.filter(g=>basketSelection.has(g.key)),keys=selected.flatMap(g=>g.ids);
  if(!keys.length||keys.length>1000){fdEdmMessage('Lütfen daha az gönderim seçin.',true);return}
  const summary=selected.slice(0,8).map(g=>g.label).join('\n')+(selected.length>8?'\n… ve '+(selected.length-8)+' gönderim daha':'');
  if(restoring){
   if(!confirm(summary+'\n\nSeçilen '+selected.length+' gönderim tekrar sepete eklensin mi?\nBir sonraki planlı gönderim saatini bekleyecek.'))return;
  }else if(!confirm(summary+'\n\nSeçilen '+selected.length+' WhatsApp gönderimi iptal edilsin mi?\nFatura kayıtları, belgeler ve fiyat geçmişi korunacak.'))return;
  if(!current()||basketView!==view||!basketCanEdit())return;
  basketBusy=true;++basketEpoch;paint();
  let done=false,warning='';
  try{
   fdAyarDogrula(true);
   const params={p_company_id:company,p_ids:keys};
   if(restoring)params.p_cancellations=selected.flatMap(g=>g.ids.map(()=>g.cancelId));
   const r=await fdAyarBekle(supabaseClient.rpc(restoring?'fd_restore_edm_basket':'fd_cancel_edm_basket',params));
   if(r.error||r.data!==keys.length){
    if(r.error?.code==='42501')warning='Bu işlem için yetkiniz yok.';
    else if(r.error?.message==='FD_BASKET_CHANGED')warning='Sepet değişti. İşlem yapılmadı. Güncel listeyi kontrol edin.';
    else warning=(restoring?'Sepete ekleme':'İptal')+' doğrulanamadı. Yeniden denemeden önce sepeti kontrol edin.';
   }else done=true;
  }catch{warning=(restoring?'Sepete ekleme':'İptal')+' doğrulanamadı. Yeniden denemeden önce sepeti kontrol edin.'}
  finally{if(basketView===view)basketBusy=false}
  if(!current()||basketView!==view)return;
  if(done){basketSelection.clear();if(restoring)basketMode='pending'}
  basketView=null;host.textContent='Sepet yenileniyor…';
  try{await fdEdmReadBasket()}catch{if(current())host.textContent='Sepet yenilenemedi. Durumu yenile düğmesine basın.'}
  if(current())fdEdmMessage(done?selected.length+(restoring?' gönderim sepete geri eklendi. Planlı saatte gönderilecek.':' gönderim iptal edildi. Fatura kayıtları korundu.'):warning,!done);
 });
 for(const item of groups){
  const {invoice}=item,card=basketNode('article','fd-edm-basket-card'),head=basketNode('div','fd-basket-head'),
   p=basketNode('p','fd-basket-title'),label=basketNode('label','fd-basket-pick');
  if(edit&&item.ready){
   const box=basketNode('input');box.type='checkbox';box.setAttribute('aria-label',item.label+' gönderimini seç');
   controls.set(item.key,box);label.append(box);
   box.addEventListener('change',()=>{
    if(basketBusy||basketView!==view)return;
    if(box.checked)basketSelection.add(item.key);else basketSelection.delete(item.key);
    paint();
   });
  }
  label.append(basketNode('span','',item.label));p.append(label);
  const meta=[item.supplier,invoice&&fdEdmDate(invoice.invoice_date),item.parts+' görsel'].filter(Boolean).join(' · ');
  const badge=basketNode('span',restoring?'fd-basket-held':item.ready?'fd-basket-ready':'fd-basket-held',restoring?'İptal edildi':item.ready?'Gönderim bekliyor':'Gönderim sonucu doğrulanacak');
  head.append(p,badge);card.append(head,basketNode('p','fd-basket-meta',meta));
  if(invoice){
   fdOrderWatch?.attach(p,invoice);
   const details=document.createElement('details'),summary=document.createElement('summary'),images=document.createElement('div');
   summary.textContent=restoring?'Raporu görüntüle':'Gönderilecek raporu görüntüle';images.className='fd-edm-basket-images';
   details.append(summary,images);let loaded=false;
   fdEdmBind(details,'toggle',async()=>{
    if(!details.open||loaded)return;loaded=true;images.textContent='Rapor görselleri yükleniyor…';
    try{
     const nodes=[];
     for(const object of invoice.report_paths||[]){
      if(!object.startsWith(activeUser.sirketId+'/'))throw Error('Şirket raporu eşleşmiyor.');
      const {data,error}=await fdAyarBekle(supabaseClient.storage.from('fd-edm-private').createSignedUrl(object,300));
      if(error)throw error;if(!details.isConnected)return;
      const a=document.createElement('a'),img=document.createElement('img');a.href=data.signedUrl;a.target='_blank';a.rel='noopener noreferrer';
      img.src=data.signedUrl;img.alt=invoice.number+' gönderilecek rapor';img.loading='lazy';a.append(img);nodes.push(a);
     }
     images.replaceChildren(...nodes);if(!nodes.length)images.textContent='Rapor görseli henüz yüklenmedi. Durumu yenileyin.';
    }catch(e){loaded=false;if(details.isConnected)images.textContent='Rapor açılamadı: '+e.message}
   });
   card.append(details);
  }
  fragment.append(card);
 }
 if(!groups.length)fragment.append(document.createTextNode(restoring?'Geri alınabilecek iptal edilmiş gönderim yok.':'Sepet boş. Yeni fatura raporları hazırlandıkça burada görünecek.'));
 host.replaceChildren(fragment);paint();
 }
}


// Watch only the visible Alış Fiyat Takibi workspace. Keep comparisons in this
// session, outside the invoice, delivery queue and order records.
const fdOrderAllowed=()=>options.view===workspaceView&&fdAyarGecerli()&&
 typeof anaMenuModulErisimiVar==='function'&&anaMenuModulErisimiVar('alisfiyat')&&anaMenuModulErisimiVar('satinalma');
let fdOrderWatch=null;
function fdOrderMonitor(){
 const panel=fdEdmPanel,company=activeUser.sirketId,signal=fdEdmEvents.signal;
 const valid=()=>!signal.aborted&&panel===fdEdmPanel&&panel.isConnected&&fdOrderAllowed()&&company===activeUser.sirketId;
 const visible=()=>!document.hidden&&panel.getClientRects().length>0;
 const banner=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('div');
 banner.className='fd-order-alerts';banner.hidden=true;banner.open=true;
 summary.setAttribute('aria-live','polite');list.className='fd-order-list';
 banner.append(summary,list);panel.querySelector('.fd-edm-tabs').after(banner);
 const filter=document.createElement('button');filter.type='button';filter.className='fd-order-filter';filter.hidden=true;
 filter.setAttribute('aria-pressed','false');fdEdmEl('archiveCount').after(filter);
 const refs=new WeakMap();
 let orders=[],links=new Map(),recent=new Map(),lookup=new WeakMap(),busy=null,again=false,ready=false,failed=false,stopped=false;
 let orderStamp='',arrivalStamp='',lastReceived=0,windowDays=0;
 const qty=r=>r?.quantities?.length||0;
 const diff=result=>Boolean(result&&(result.higher||result.lower));
 const label=r=>[r.higher&&r.higher+' yüksek',r.lower&&r.lower+' düşük',r.pending&&r.pending+' kontrol bekliyor',qty(r)&&'Miktar farkı · '+qty(r)+' ürün'].filter(Boolean).join(' · ');
 const money=n=>Math.abs(n)<0.000001?(n<0?'−':'+')+'<0,000001':(n>0?'+':'')+n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:6});
 const currency=v=>v==='TRY'?'TL':v;
 function change(r){
  const lines=r.lines.filter(x=>x.delta);
  if(lines.length!==1)return '';
  return ' · '+money(lines[0].delta)+' '+currency(lines[0].currency)+'/birim';
 }
 function detail(r){
  return (r.quantities||[]).map(fdEdmOrderCheck.quantityText).concat(r.lines.filter(x=>!x.match).map(x=>[x.name,x.order,x.issue||('Birim farkı '+money(x.delta)+' '+currency(x.currency))].filter(Boolean).join(' · '))).join('\n');
 }
 function result(invoice){
  if(!ready||failed||!invoice)return null;
  if(!lookup.has(invoice)){
   const possible=fdEdmOrderCheck.candidates(orders,invoice);
   lookup.set(invoice,fdEdmOrderCheck.evaluate(invoice,possible,links));
  }
  return lookup.get(invoice);
 }
 function paint(slot){
  const {invoice,lineId}=refs.get(slot),r=result(invoice);
  let tone='',text='';
  if(failed)text='Sipariş kontrol edilemedi';
  else if(!ready)text='Kontrol ediliyor…';
  else if(r){
   const i=lineId==null?-1:invoice.metadata?.lines?.findIndex((l,n)=>String(l.id??n+1)===lineId);
   const row=r.lines.find(x=>x.index===i);
   if(row){
    if(row.issue)text='Kontrol gerekli';
    else if(row.match&&r.quantities?.some(x=>x.itemId===row.itemId&&x.orderId===row.orderId)){text='Miktar farkı';tone='high'}
    else if(!row.match){tone=row.delta>0?'high':'low';text='Sipariş farkı '+money(row.delta)+' '+currency(row.currency)}
   }else if(diff(r)){
    tone=r.higher?'high':'low';text='Fiyat farkı · '+label(r)+change(r);
   }else if(qty(r)){text=label(r);tone='high'}else if(r.pending)text='Kontrol gerekli · '+r.pending+' satır';
  }
  slot.hidden=!text;slot.dataset.level=tone||'review';slot.textContent=text;slot.title=r&&text?detail(r):'';
 }
 function attach(parent,invoice,lineId){
  if(!invoice||!valid())return;
  const slot=document.createElement('span');slot.className='fd-order-flag';refs.set(slot,{invoice,lineId});
  parent.append(slot);paint(slot);
 }
 function drawBanner(){
  const warnings=[];
  for(const invoice of recent.values()){
   const r=result(invoice);
   if(diff(r)||qty(r)||r?.pending)warnings.push({invoice,r});
  }
  warnings.sort((a,b)=>Number(diff(b.r))-Number(diff(a.r))||b.invoice.received_at.localeCompare(a.invoice.received_at));
  const count=warnings.filter(w=>diff(w.r)).length,amounts=warnings.filter(w=>qty(w.r)).length,pending=warnings.filter(w=>w.r.pending&&!qty(w.r)&&!diff(w.r)).length;
  const title=failed?'Sipariş kontrolü yapılamadı. Tekrar denenecek.':
   [count&&count+' faturada fiyat farkı',amounts&&amounts+' faturada miktar farkı',pending&&pending+' fatura kontrol bekliyor'].filter(Boolean).join(' · ');
  const stamp=JSON.stringify([title,windowDays,warnings.map(({invoice:i,r})=>[i.uuid,i.number,i.metadata?.supplier,label(r),detail(r)])]);
  if(bannerStamp===stamp)return;
  bannerStamp=stamp;
  banner.hidden=!title;banner.dataset.level=count||amounts?'high':'review';
  summary.textContent=failed?title:title+' · Son '+windowDays+' günde gelenler';
  list.replaceChildren();
  for(const {invoice,r}of warnings){
   const b=document.createElement('button'),name=document.createElement('strong'),info=document.createElement('span');
   b.type='button';b.className='fd-order-jump';b.title=detail(r);
   name.textContent=invoice.number+' · '+(invoice.metadata?.supplier||invoice.supplier_vkn);
   const date=document.createElement('small');date.textContent=fdEdmDate(invoice.invoice_date);name.prepend(date);
   info.dataset.level=r.higher?'high':r.lower?'low':'review';
   const reason=r.lines.find(x=>x.issue)?.issue;
   info.textContent=diff(r)||qty(r)?label(r)+change(r)+(qty(r)&&!diff(r)&&!r.pending?' · Birim fiyatlar uygun':''):(reason||'Kontrol gerekli');
   for(const q of r.quantities||[]){const amount=document.createElement('small');amount.textContent=fdEdmOrderCheck.quantityText(q);name.append(amount)}
   b.append(name,info);
   b.onclick=async()=>{
    if(!valid()||b.disabled)return;
    b.disabled=true;
    try{await root.FDModules.embedded('satinalma',[{invoice,current:()=>valid()&&recent.has(invoice.uuid)}]);}
    finally{b.disabled=false}
   };
   list.append(b);
  }
 }
 let bannerStamp='';
 function subset(rows){
  const matches=rows.filter(i=>diff(result(i)));
  filter.hidden=!matches.length;
  if(!matches.length)filter.setAttribute('aria-pressed','false');
  filter.textContent='Yalnız fiyat farkları ('+matches.length+')';
  return filter.getAttribute('aria-pressed')==='true'?matches:rows;
 }
 function resetFilter(){filter.hidden=true;filter.setAttribute('aria-pressed','false')}
 filter.onclick=()=>{
  if(!valid())return;
  filter.setAttribute('aria-pressed',String(filter.getAttribute('aria-pressed')!=='true'));
  fdEdmArchivePage=1;fdEdmRenderArchive();
 };
 function redraw(){
  lookup=new WeakMap();
  drawBanner();
  if(fdEdmArchiveCriteria)fdEdmRenderArchive();
  for(const slot of panel.querySelectorAll('.fd-order-flag'))if(refs.has(slot))paint(slot);
 }
 const orderQuery=fields=>supabaseClient.from('portal_records').select(fields).eq('company_id',company)
  .eq('module','satinalma').in('data->record->>kind',['study','direct','invoiceMatch']).order('updated_at',{ascending:false}).order('legacy_id');
 const incoming=(fields,since)=>supabaseClient.from('fd_edm_invoices').select(fields).eq('company_id',company)
  .gte('received_at',new Date(since).toISOString()).order('received_at',{ascending:false}).order('uuid');
 async function read(q){
  if(typeof q.abortSignal==='function'&&typeof AbortSignal.timeout==='function')q=q.abortSignal(AbortSignal.timeout(20000));
  const {data,error}=await q;
  if(stopped||!valid()||error||!Array.isArray(data))throw Error('Sipariş kontrolü tamamlanamadı.');
  return data;
 }
 async function pages(query){
  const all=[];
  for(let start=0;;start+=50){
   const rows=await read(query().range(start,start+49));
   all.push(...rows);
   if(rows.length<50)return all;
  }
 }
 const stamp=(r,key,date)=>r.length?String(r[0][key])+'|'+r[0][date]:'empty';
 async function sync(force){
  const days=Number(fdEdmConfig().lookbackDays)||30,cutoff=Date.now()-days*86400000;
  let nextOrders=orders,nextLinks=links,nextStamp=orderStamp;
  const refresh=force||!ready||failed||orderStamp!==stamp(await read(orderQuery('legacy_id,updated_at').range(0,0)),'legacy_id','updated_at');
  if(refresh){
   const rows=await pages(()=>orderQuery('legacy_id,updated_at,orders:data->record->orders,mapping:data->record->mapping'));
   nextLinks=fdEdmOrderCheck.indexReferences(rows);
   nextOrders=rows.flatMap(row=>Array.isArray(row.orders)?row.orders:[]).filter(o=>o?.vendor&&o.status!=='İptal edildi');
   nextStamp=stamp(rows,'legacy_id','updated_at');
  }
  let changed=refresh||days!==windowDays;
  const next=days!==windowDays||!nextOrders.length||failed?new Map():new Map(recent);
  for(const [key,i] of next)if(Date.parse(i.received_at)<cutoff){next.delete(key);changed=true}
  let arrival=arrivalStamp,latest=lastReceived;
  if(!nextOrders.length){arrival='';latest=0}
  else{
   // Only read the small arrival marker while idle. New arrivals may have old invoice dates.
   const head=await read(incoming('uuid,received_at',cutoff).range(0,0));
   arrival=stamp(head,'uuid','received_at');
   if(arrival!==arrivalStamp||days!==windowDays||!ready||failed){
    changed=true;
    const since=days!==windowDays||failed?cutoff:Math.max(cutoff,lastReceived-60000);
    const fields='uuid,number,invoice_date,supplier_vkn,received_at,currency,supplier:metadata->>supplier,lines:metadata->lines,review:metadata->review,type:metadata->>type';
    const rows=head.length?await pages(()=>incoming(fields,since)):[];
    for(const r of rows){
     const time=Date.parse(r.received_at);
     if(!Number.isFinite(time)||time<cutoff)continue;
     latest=Math.max(latest,time);
     next.set(r.uuid,{uuid:r.uuid,number:r.number,invoice_date:r.invoice_date,supplier_vkn:r.supplier_vkn,received_at:r.received_at,
      metadata:{supplier:r.supplier,currency:r.currency,lines:r.lines,type:r.type,review:r.review}});
    }
   }
  }
  if(stopped||!valid()||!changed)return;
  const arrivals=arrivalStamp&&arrival!==arrivalStamp&&fdEdmArchiveCriteria&&[...next.values()].some(i=>{
   const {firm,from,to}=fdEdmArchiveCriteria;
   return !recent.has(i.uuid)&&(!firm||i.supplier_vkn===firm)&&from<=i.invoice_date&&i.invoice_date<=to;
  });
  orders=nextOrders;links=nextLinks;orderStamp=nextStamp;recent=next;arrivalStamp=arrival;lastReceived=latest;windowDays=days;
  ready=true;failed=false;redraw();
  if(arrivals&&fdEdmEl('invoiceList').getClientRects().length)fdEdmLoadArchive(true);
 }
 function refresh(force=false){
  if(stopped)return;
  if(!valid()){stop();return}
  if(!force&&!visible())return;
  if(busy){again=again||force;return busy}
  busy=sync(force).catch(()=>{if(!stopped&&valid()){failed=true;ready=false;redraw()}}).finally(()=>{
   busy=null;if(again){again=false;refresh(true)}
  });
  return busy;
 }
 function stop(){
  if(stopped)return;
  for(const type of wakeEvents)root.removeEventListener(type,wake);
  root.removeEventListener('fd:purchase-reference',onReference);
  stopped=true;recent.clear();links.clear();orders=[];lookup=new WeakMap();clearInterval(timer);
  banner.remove();filter.remove();panel.querySelectorAll('.fd-order-flag').forEach(el=>el.remove());
  if(fdOrderWatch===api)fdOrderWatch=null;
 }
 const onReference=e=>{if(e.detail===company&&valid())refresh(true)};
 root.addEventListener('fd:purchase-reference',onReference);
 const api={attach,subset,refresh,resetFilter,stop};
 const timer=setInterval(()=>refresh(),30000);
 const wake=()=>refresh(),wakeEvents=['visibilitychange','online','focus'];
 for(const type of wakeEvents)root.addEventListener(type,wake);
 signal.addEventListener('abort',stop,{once:true});
 return api;
}

function fdEdmArchiveDay(value){if(!value)return '';const text=value.trim(),m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text),iso=m?m[3]+'-'+m[2]+'-'+m[1]:text;if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))throw Error('Takvimden geçerli bir tarih seçin.');const day=new Date(iso+'T12:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==iso)throw Error('Geçerli bir tarih seçin.');return iso}
function fdEdmArchiveReset(){fdOrderWatch?.resetFilter();fdEdmArchiveRequest++;fdEdmArchiveCriteria=null;fdEdmArchiveRows=[];fdEdmArchivePage=1;const host=fdEdmEl('invoiceList');if(!host)return;host.textContent='Firma ve tarih aralığını seçip Listele düğmesine basın.';fdEdmEl('archiveCount').textContent='';fdEdmEl('archivePageInfo').textContent='';for(const name of ['archivePrevious','archiveNext'])fdEdmEl(name).disabled=true;fdEdmEl('listArchive').disabled=false;}
function fdEdmArchiveFirms(){const select=fdEdmEl('archiveFirm');if(!select)return;const selected=select.value,firms=fdEdmConfig().suppliers;select.replaceChildren(new Option('Tüm firmalar',''));for(const firm of [...firms].sort((a,b)=>a.name.localeCompare(b.name,'tr')))select.add(new Option(firm.name,firm.vkn));if(firms.some(f=>f.vkn===selected))select.value=selected;else if(selected)fdEdmArchiveReset();}
async function fdEdmLoadArchive(background=false){
 fdAyarDogrula();
 const button=fdEdmEl('listArchive');
 if(!button)return;
 const quiet=background===true,request=++fdEdmArchiveRequest,panel=fdEdmPanel,company=activeUser.sirketId;
 const current=()=>fdAyarGecerli()&&fdEdmPanel===panel&&panel?.isConnected&&request===fdEdmArchiveRequest&&activeUser.sirketId===company;
 if(!quiet){
  fdEdmArchiveRows=[];fdEdmArchiveCriteria=null;fdEdmArchivePage=1;fdOrderWatch?.resetFilter();
  fdEdmEl('invoiceList').replaceChildren();fdEdmEl('archivePageInfo').textContent='';
  fdEdmEl('archivePrevious').disabled=true;fdEdmEl('archiveNext').disabled=true;
 }
 try{
  const from=fdEdmArchiveDay(fdEdmEl('archiveFrom').value),to=fdEdmArchiveDay(fdEdmEl('archiveTo').value),firm=fdEdmEl('archiveFirm').value,query=fdEdmEl('archiveSearch').value.trim().toLocaleLowerCase('tr-TR');
  if(!from||!to)throw Error('Başlangıç ve bitiş tarihlerini seçin.');
  if(from>to)throw Error('Başlangıç tarihi bitişten sonra olamaz.');
  if(!quiet){
   button.disabled=true;fdEdmEl('archiveCount').textContent='Faturalar yükleniyor…';
   fdOrderWatch?.refresh(true);
  }
  const rows=[];
  for(let offset=0;;offset+=100){
   let q=supabaseClient.from('fd_edm_invoices').select('uuid,number,invoice_date,supplier_vkn,metadata,pdf_path,report_paths').eq('company_id',company).gte('invoice_date',from).lte('invoice_date',to);
   if(firm)q=q.eq('supplier_vkn',firm);
   const r=await fdAyarBekle(q.order('invoice_date',{ascending:false}).order('uuid',{ascending:false}).range(offset,offset+99));
   if(!current())return;
   if(r.error)throw r.error;
   rows.push(...(r.data||[]));if(!r.data||r.data.length<100)break;
  }
  if(!current())return;
  fdEdmArchiveRows=rows;fdEdmArchiveCriteria={from,to,firm,query};fdEdmRenderArchive();
 }catch(e){
  if(current()){
   fdEdmEl('archiveCount').textContent=quiet?'Faturalar güncellenemedi. Yeniden listeleyin.':e.message;
   if(!quiet)fdEdmEl('invoiceList').textContent='Liste hazırlanamadı. Filtreleri kontrol edip yeniden Listele düğmesine basın.';
  }
 }finally{if(current())button.disabled=false}
}
function fdEdmRenderArchive(){const host=fdEdmEl('invoiceList');if(!host)return;if(!fdEdmArchiveCriteria)return;const {query,firm,from,to}=fdEdmArchiveCriteria;host.replaceChildren();const filtered=fdEdmArchiveRows.filter(i=>(!firm||i.supplier_vkn===firm)&&(!from||i.invoice_date>=from)&&(!to||i.invoice_date<=to)&&(i.number+' '+i.invoice_date+' '+fdEdmDate(i.invoice_date)+' '+(i.metadata?.supplier||i.supplier_vkn)).toLocaleLowerCase('tr-TR').includes(query)),sort=fdEdmEl('archiveSort').value;const rows=fdOrderWatch?.subset(filtered)||filtered;rows.sort((a,b)=>{const order=sort==='oldest'?a.invoice_date.localeCompare(b.invoice_date):sort==='firm'?(a.metadata?.supplier||a.supplier_vkn).localeCompare(b.metadata?.supplier||b.supplier_vkn,'tr'):sort==='number'?a.number.localeCompare(b.number,'tr'):b.invoice_date.localeCompare(a.invoice_date);return order||a.uuid.localeCompare(b.uuid)});const size=Number(fdEdmEl('archivePageSize').value)||25,pages=Math.max(1,Math.ceil(rows.length/size));fdEdmArchivePage=Math.max(1,Math.min(fdEdmArchivePage,pages));const start=(fdEdmArchivePage-1)*size;fdEdmEl('archiveCount').textContent=rows.length+' fatura';fdEdmEl('archivePageInfo').textContent=(rows.length?start+1:0)+'–'+Math.min(start+size,rows.length)+' / '+rows.length+' · Sayfa '+fdEdmArchivePage+' / '+pages;fdEdmEl('archivePrevious').disabled=fdEdmArchivePage===1;fdEdmEl('archiveNext').disabled=fdEdmArchivePage===pages;for(const invoice of rows.slice(start,start+size)){const b=fdEdmChoice(invoice.number,fdEdmDate(invoice.invoice_date)+' · '+(invoice.metadata?.supplier||invoice.supplier_vkn),false,()=>fdEdmShowInvoice(invoice));b.setAttribute('aria-label',invoice.number+' faturasını aç');fdOrderWatch?.attach(b,invoice);host.append(b)}if(!rows.length)host.textContent=query||firm||from||to?'Filtrelere uygun fatura bulunamadı.':'Henüz işlenmiş fatura yok.';}

function fdEdmCloseInvoice(){fdEdmInvoiceRequest++;const dialog=fdEdmEl('invoiceDialog');if(dialog?.open)dialog.close();fdEdmEl('invoiceDetails')?.replaceChildren();}
async function fdEdmShowInvoice(invoice){
 fdAyarDogrula();const host=fdEdmEl('invoiceDetails'),dialog=fdEdmEl('invoiceDialog'),request=++fdEdmInvoiceRequest;host.replaceChildren();fdEdmEl('invoiceTitle').textContent=invoice.number+' · '+fdEdmDate(invoice.invoice_date);if(!dialog.open)dialog.showModal();
 const supplier=document.createElement('p');supplier.className='fd-edm-muted';supplier.textContent=invoice.metadata?.supplier||invoice.supplier_vkn;host.append(supplier);
 const current=()=>fdAyarGecerli()&&request===fdEdmInvoiceRequest&&dialog.open;
 if(fdOrderAllowed()){
  const check=document.createElement('button');check.type='button';check.textContent='Siparişle karşılaştır';
  check.addEventListener('click',async()=>{
   if(!current()||check.disabled)return;
   check.disabled=true;
   try{await root.FDModules.embedded('satinalma',[{invoice,current}]);}
   finally{check.disabled=false;}
  });
  host.append(check);
 }
 try{
 if(invoice.pdf_path){if(!invoice.pdf_path.startsWith(activeUser.sirketId+'/'))throw Error('Şirket faturası eşleşmiyor.');const {data,error}=await fdAyarBekle(supabaseClient.storage.from('fd-edm-private').createSignedUrl(invoice.pdf_path,300));if(!current())return;if(error)throw error;const a=document.createElement('a');a.href=data.signedUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Faturanın PDF dosyasını aç';host.append(a)}
 for(const object of invoice.report_paths||[]){if(!object.startsWith(activeUser.sirketId+'/'))throw Error('Şirket raporu eşleşmiyor.');const {data,error}=await fdAyarBekle(supabaseClient.storage.from('fd-edm-private').createSignedUrl(object,300));if(!current())return;if(error)throw error;const img=document.createElement('img');img.src=data.signedUrl;img.alt=invoice.number+' fatura görseli ve fiyat raporu';host.append(img)}
 const firm=fdEdmConfig().suppliers.find(f=>f.vkn===invoice.supplier_vkn);
 for(const product of invoice.metadata?.products||[]){const section=document.createElement('section'),h=document.createElement('h4');h.textContent=product.name+' · '+fdEdmUnit(product.unit);section.append(h);const table=document.createElement('table'),tr=table.createTHead().insertRow();for(const text of ['Tarih','Fatura no','Fiyat','Döviz fiyatı']){const th=document.createElement('th');th.textContent=text;tr.append(th)}const body=table.createTBody(),history=product.history||[];for(const [i,price]of history.entries()){const r=body.insertRow();if(fdEdmRising(price,history[i+1],firm)){r.className='fd-edm-price-rise';r.title='Önceki alıma göre fiyat artışı'}for(const text of [fdEdmDate(price.date),price.number,...fdEdmPriceColumns(price,firm)])r.insertCell().textContent=text}section.append(table);host.append(section)}
 }catch(e){if(current()){const error=document.createElement('p');error.dataset.error='true';error.setAttribute('role','alert');error.textContent='Fatura detayı yüklenemedi: '+e.message;host.append(error)}}
}
async function fdEdmExport(type){fdAyarDogrula();if(!fdEdmExportData)throw Error('Önce bir ürün seçin.');const selected=fdEdmExportData,key=selected.key,vkn=selected.vkn,check=()=>{fdAyarDogrula();if(fdEdmExportData?.key!==key||fdEdmExportData?.vkn!==vkn||!fdEdmPanel?.isConnected)throw Error('Ürün seçimi değişti; çıktıyı yeniden hazırlayın.')},name=(selected.firm+' - '+selected.product).replace(/[<>:"/\\|?*]/g,' ').slice(0,160),rows=[[selected.firm],[selected.product+' · '+selected.unit],['Tarih','Fatura no','Fiyat','Döviz fiyatı'],...selected.rows];if(type==='excel'){if(!window.XLSX)throw Error('Excel kitaplığı yüklenemedi.');const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=[{wch:18},{wch:30},{wch:24},{wch:24}];XLSX.utils.book_append_sheet(wb,ws,'Fiyat geçmişi');check();fdCiktiExcelOnizle(wb,name+'.xlsx');return}if(!window.html2canvas||!window.jspdf)throw Error('Görsel çıktı kitaplığı yüklenemedi.');const sheet=document.createElement('section');sheet.className='fd-edm-export-sheet';sheet.style.cssText='position:fixed;left:-20000px;top:0;width:1060px;padding:30px;background:white;color:#153247;font:16px Arial;';const title=document.createElement('h2'),sub=document.createElement('h3');title.textContent=selected.firm;sub.textContent=selected.product+' · '+selected.unit;sheet.append(title,sub,fdCiktiTablo(rows.slice(2)));document.body.append(sheet);let canvas;try{canvas=await html2canvas(sheet,{scale:2,backgroundColor:'#ffffff',logging:false});check()}finally{sheet.remove()}if(type==='pdf'){const pdf=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'}),w=277,h=Math.min(190,canvas.height*w/canvas.width);pdf.addImage(canvas.toDataURL('image/png'),'PNG',10,10,w,h);check();fdCiktiPdfOnizle(pdf.output('blob'),name+'.pdf');return}const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));check();if(!blob)throw Error('Görsel hazırlanamadı.');const modal=fdCiktiOnizlemeAc('image',name+'.png');modal.querySelector('[data-cikti-baslik]').textContent='Görsel Önizleme';modal.querySelector('[data-cikti-yazdir]').hidden=true;fdCiktiBlobBagla(modal,blob,name+'.png');const img=document.createElement('img');img.src=modal._url;img.alt=selected.product+' fiyat geçmişi';img.style.cssText='display:block;max-width:100%;margin:auto';modal.querySelector('[data-cikti-icerik]').replaceChildren(img);}
async function fdEdmCommand(action){fdAyarDogrula(true);const c=fdEdmConfig();if(action==='pause')c.automaticImportEnabled=false;else if(action==='resume'){c.automaticImportEnabled=true;c.checkRequestedAt=new Date().toISOString()}else c.checkRequestedAt=new Date().toISOString();await fdEdmPersist(c);fdEdmRenderLists();fdEdmMessage(action==='pause'?'Fatura takibi duraklatıldı. Günlük grup raporu etkilenmez.':'Komut kaydedildi; mevcut WhatsApp aracındaki EDM görevi en geç bir dakika içinde alacak.');}

const fdEdmCompareStates=[0,1,2].map(()=>({firm:'',selected:'',invoices:[],products:new Map(),request:0,error:'',loading:false}));
let fdEdmCompareVersion=0;
function fdEdmCompareReset(){fdEdmCompareVersion++;for(const state of fdEdmCompareStates){state.request++;state.firm='';state.selected='';state.invoices=[];state.products.clear();state.loading=false;state.error='';}}
function fdEdmCompareFirms(){
 if(!fdEdmEl('compareFirm0'))return;
 fdEdmCompareVersion++;const firms=[...fdEdmConfig().suppliers].sort((a,b)=>a.name.localeCompare(b.name,'tr'));
 for(const [i,state]of fdEdmCompareStates.entries()){
  const select=fdEdmEl('compareFirm'+i);select.replaceChildren(new Option('Firma seçin',''));
  for(const firm of firms)select.add(new Option(firm.name,firm.vkn));
  if(state.firm&&!firms.some(f=>f.vkn===state.firm)){state.request++;state.firm='';state.selected='';state.invoices=[];state.products.clear();fdEdmCompareVersion++;fdEdmCompareChoices(i);}
  select.value=state.firm;
 }
 fdEdmCompareDraw();
}
function fdEdmCompareChoices(i){
 const state=fdEdmCompareStates[i],select=fdEdmEl('compareProduct'+i),search=fdEdmEl('compareSearch'+i);if(!select||!search)return;
 const query=search.value.trim().toLocaleLowerCase('tr-TR');select.replaceChildren(new Option('Ürün seçin',''));
 const products=[...state.products.values()].filter(p=>p.name.toLocaleLowerCase('tr-TR').includes(query)).sort((a,b)=>a.name.localeCompare(b.name,'tr'));
 for(const p of products)select.add(new Option(p.name+' · '+fdEdmUnit(p.unit),p.key));
 if(!products.some(p=>p.key===state.selected)){state.selected='';fdEdmCompareVersion++;}
 select.value=state.selected;select.disabled=!state.firm||state.loading||!products.length;search.disabled=!state.firm||state.loading;
 const status=fdEdmEl('compareStatus'+i);status.textContent=state.loading?'Ürünler yükleniyor…':state.error?'Fiyat geçmişi yüklenemedi: '+state.error:!state.firm?'Firma ve ürün seçin.':!state.products.size?'Bu firmanın işlenmiş ürün kaydı yok.':!products.length?'Aramaya uygun ürün bulunamadı.':state.products.size+' ürün / hizmet';
 fdEdmCompareDraw();
}
async function fdEdmCompareLoad(i){
 const state=fdEdmCompareStates[i],vkn=fdEdmEl('compareFirm'+i).value,request=++state.request,panel=fdEdmPanel,scope=fdEdmScope(),company=activeUser.sirketId;
 state.firm=vkn;state.selected='';state.invoices=[];state.products.clear();state.error='';state.loading=Boolean(vkn);fdEdmCompareVersion++;fdEdmEl('compareSearch'+i).value='';fdEdmCompareChoices(i);
 if(!vkn)return;
 const current=()=>fdAyarGecerli()&&fdEdmPanel===panel&&panel?.isConnected&&state.request===request&&state.firm===vkn&&fdEdmScope()===scope;
 try{
  let invoices=[];
  for(let offset=0;;offset+=100){const {data,error}=await fdAyarBekle(supabaseClient.from('fd_edm_invoices').select('uuid,number,invoice_date,supplier_vkn,metadata').eq('company_id',company).eq('supplier_vkn',vkn).order('invoice_date',{ascending:false}).order('uuid',{ascending:false}).range(offset,offset+99));if(!current())return;if(error)throw error;invoices.push(...(data||[]));if(!data||data.length<100)break;}
  if(typeof FDCurrencyHistory!=='undefined'&&fdEdmConfig().suppliers.find(f=>f.vkn===vkn)?.foreignCurrencyEnabled){invoices=await fdAyarBekle(FDCurrencyHistory.enrichInvoices(invoices,{check:()=>{if(!current())throw Error('Firma seçimi değişti.')}}));if(!current())return;}
  state.products=fdEdmHistoryProducts(invoices,vkn);
  state.invoices=invoices;state.loading=false;fdEdmCompareVersion++;fdEdmCompareChoices(i);
 }catch(error){if(current()){state.invoices=[];state.products.clear();state.selected='';state.loading=false;state.error=error.message;fdEdmCompareVersion++;fdEdmCompareChoices(i);}}
}
function fdEdmCompareSelection(i){const state=fdEdmCompareStates[i],product=state.products.get(state.selected),firm=fdEdmConfig().suppliers.find(f=>f.vkn===state.firm);if(!product||state.loading||!firm)return null;const rows=fdEdmLimitHistory([...product.rows.values()]);return{firm,product,rows,title:firm.name+' · '+product.name+' · '+fdEdmUnit(product.unit)};}
function fdEdmCompareDraw(){
 const host=fdEdmEl('compareResults'),printer=fdEdmEl('comparePrint');if(!host||!printer)return;
 host.replaceChildren();const selected=[0,1,2].map(fdEdmCompareSelection);printer.disabled=selected.some(s=>!s||!s.rows.length);
 for(const [i,s]of selected.entries()){
  const section=document.createElement('section');section.className='fd-edm-compare-result';
  const title=document.createElement('h4');title.textContent=s?s.firm.name:'ABC'[i]+' · Firma ve ürün seçin';section.append(title);
  if(!s){const p=document.createElement('p');p.className='fd-edm-muted';p.textContent='Seçtiğiniz ürünün son 10 fiyat kaydı burada görünür.';section.append(p);host.append(section);continue;}
  const product=document.createElement('p');product.className='fd-edm-compare-product';product.textContent=s.product.name+' · '+fdEdmUnit(s.product.unit);section.append(product);
  const note=document.createElement('p');note.className='fd-edm-muted';note.textContent='Son '+new Set(s.rows.map(r=>r.uuid||r.date+'|'+r.number)).size+' fatura · '+s.rows.length+' satır · KDV hariç net birim fiyat';section.append(note);
  const table=document.createElement('table'),header=table.createTHead().insertRow();for(const label of ['Tarih','Fatura no','Fiyat','Döviz fiyatı']){const th=document.createElement('th');th.textContent=label;header.append(th)}
  const body=table.createTBody();for(const [n,row]of s.rows.entries()){const tr=body.insertRow();if(fdEdmRising(row,fdEdmPreviousInvoice(s.rows,n),s.firm))tr.className='fd-edm-price-rise';for(const value of [fdEdmDate(row.date),row.number,...fdEdmPriceColumns(row,s.firm)])tr.insertCell().textContent=value;fdOrderWatch?.attach(tr.cells[1],fdEdmCompareStates[i].invoices.find(inv=>inv.uuid===row.uuid),row.lineId);}
  section.append(table);host.append(section);
 }
}
function fdEdmComparePrint(){
 fdAyarDogrula();const selected=[0,1,2].map(fdEdmCompareSelection);if(selected.some(s=>!s||!s.rows.length))throw Error('Üç tarafta da firma ve ürün seçin.');
 const version=fdEdmCompareVersion,panel=fdEdmPanel,scope=fdEdmScope(),printer=fdEdmEl('comparePrint'),models=[{title:'Fiyat karşılaştırması',subtitle:selected.map((s,i)=>'ABC'[i]+': '+s.title).join('\n'),printLayout:{kind:'price-comparison',weights:Object.fromEntries(Array.from({length:12},(_,i)=>['c'+i,[23,29,27,21][i%4]]))},columns:['A · Tarih','A · Fatura no','A · Fiyat','A · Döviz fiyatı','B · Tarih','B · Fatura no','B · Fiyat','B · Döviz fiyatı','C · Tarih','C · Fatura no','C · Fiyat','C · Döviz fiyatı'].map((label,i)=>({key:'c'+i,label,type:'text'})),rows:Array.from({length:Math.max(...selected.map(s=>s.rows.length))},(_,i)=>selected.flatMap(s=>{const row=s.rows[i];return row?[fdEdmDate(row.date),row.number,...fdEdmPriceColumns(row,s.firm)]:['','','','']})),footnotes:[]}];
 return root.fdUnifiedOutput.open({title:'Fiyat karşılaştırması',parent:printer.parentElement,trigger:printer,items:[],edmPriceHistoryModels:models,isCurrent:()=>Boolean(fdAyarGecerli()&&fdEdmPanel===panel&&panel?.isConnected&&fdEdmScope()===scope&&fdEdmCompareVersion===version&&printer.isConnected&&!printer.closest('[data-edm-page]')?.hidden)});
}
function fdEdmCompareMount(){
 const printer=fdEdmEl('comparePrint');if(!printer)return;root.fdUnifiedOutput.decorateButton(printer);fdEdmBind(printer,'click',fdEdmComparePrint);
 for(const i of [0,1,2]){fdEdmBind(fdEdmEl('compareFirm'+i),'change',()=>fdEdmCompareLoad(i));fdEdmBind(fdEdmEl('compareSearch'+i),'input',()=>fdEdmCompareChoices(i));fdEdmBind(fdEdmEl('compareProduct'+i),'change',()=>{fdEdmCompareStates[i].selected=fdEdmEl('compareProduct'+i).value;fdEdmCompareVersion++;fdEdmCompareDraw();});}
 fdEdmCompareFirms();
}

function fdEdmUnmount(){basketEpoch++;basketSelection.clear();basketBusy=false;basketView=null;options.navigation?.replaceChildren();fdEdmCompareReset();fdEdmCloseInvoice();fdEdmArchiveRequest++;fdEdmArchiveCriteria=null;fdEdmArchiveRows=[];clearInterval(fdEdmRuntimeTimer);fdEdmRuntimeTimer=null;fdEdmEvents?.abort();fdEdmEvents=null;fdEdmPdf?.destroy();fdEdmPdf=null;fdEdmInvoices=[];fdEdmHistoryRequest++;fdEdmHistoryRows=[];fdEdmBusy=false;if(fdEdmPanel){fdEdmPanel.querySelectorAll('input').forEach(e=>e.value='');fdEdmPanel.remove()}fdEdmPanel=null}
function fdEdmMotorinMount(){
 const editor=fdEdmEl('firmEditor'),label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');label.className='fd-edm-check';input.type='checkbox';input.dataset.edm='motorinComparisonEnabled';input.dataset.edmWrite='';text.textContent='Motorin — Shell pompa fiyatıyla karşılaştır';label.append(input,text);const hint=document.createElement('small');hint.className='fd-edm-muted';hint.textContent='Yalnız motorin satırları: %20 KDV dahil alış, fatura tarihindeki Karamanlı pompa fiyatı, TL/L indirim ve iskonto yüzdesi. Diğer ürünler normal raporda kalır.';editor?.querySelector('.fd-edm-firm-preferences')?.before(label,hint);

}



// The restricted price workspace and the purchasing card share one set of rules.
function fdEdmFirmDraft(){
 fdAyarDogrula(true);
 if(fdEdmLoading)throw Error('Kayıtlı firmaların yüklenmesini bekleyin.');
 const c=fdEdmConfig(),vkn=fdEdmEl('vkn').value.trim(),name=fdEdmEl('firmName').value.trim(),whatsapp=fdEdmEl('whatsappEnabled').checked;
 if(!/^\d{10,11}$/.test(vkn)||!name)throw Error('10 haneli vergi numarası veya 11 haneli T.C. kimlik numarası ve firma adı girin.');
 if(fdEdmEditingVkn&&vkn!==fdEdmEditingVkn)throw Error('Düzenlenen firmanın vergi numarası değiştirilemez.');
 if(!fdEdmEditingVkn&&c.suppliers.some(f=>f.vkn===vkn))throw Error('Bu firma zaten kayıtlı. Listedeki Düzenle düğmesini kullanın.');
 const selected=Array.from(fdEdmEl('firmRecipients').querySelectorAll('input:checked')).map(e=>e.value);
 if(whatsapp&&!c.recipients.some(r=>r.enabled&&selected.includes(r.id)))throw Error('WhatsApp raporu için en az bir aktif alıcı seçin.');
 const old=c.suppliers.find(f=>f.vkn===vkn);
 c.suppliers=c.suppliers.filter(f=>f.vkn!==vkn).concat({...old,vkn,name,enabled:fdEdmEl('trackEnabled').checked,whatsappReportEnabled:whatsapp,motorinComparisonEnabled:fdEdmEl('motorinComparisonEnabled').checked,includePriceHistory:fdEdmEl('includePriceHistory').value==='history',foreignCurrencyEnabled:fdEdmEl('foreignCurrencyEnabled').checked,foreignCurrency:fdEdmEl('foreignCurrency').value});
 const previous=c.rules.filter(r=>r.vkn===vkn);
 c.rules=c.rules.filter(r=>r.vkn!==vkn).concat(previous.map(r=>({...r,enabled:whatsapp&&selected.includes(r.recipientId)})));
 for(const id of selected)if(whatsapp&&!previous.some(r=>r.recipientId===id))c.rules.push({vkn,recipientId:id,enabled:true});
 
 return c;
}
function fdEdmBindPreferences(){
 const resetRecipient=()=>{fdEdmRecipientId=null;fdEdmEl('recipientName').value='';fdEdmEl('phone').value='';fdEdmEl('recipientEnabled').checked=true;fdEdmEl('saveRecipient').textContent='Numarayı kaydet';fdEdmEl('recipientEditorTitle').textContent='Yeni numara'};fdEdmBind(fdEdmEl('newRecipient'),'click',()=>{resetRecipient();fdEdmEl('recipientEditor').hidden=false;fdEdmEl('recipientName').focus()});fdEdmBind(fdEdmEl('cancelRecipient'),'click',()=>{resetRecipient();fdEdmEl('recipientEditor').hidden=true});
 fdEdmBind(fdEdmEl('whatsappEnabled'),'change',()=>{fdEdmEl('firmRecipientsPanel').hidden=!fdEdmEl('whatsappEnabled').checked;});
 fdEdmBind(fdEdmEl('foreignCurrencyEnabled'),'change',()=>{fdEdmEl('foreignCurrencyPanel').hidden=!fdEdmEl('foreignCurrencyEnabled').checked});
 fdEdmBind(fdEdmEl('saveRecipient'),'click',async()=>{const isNew=!fdEdmRecipientId,c=fdEdmConfig(),phone=fdEdmEl('phone').value.trim(),name=fdEdmEl('recipientName').value.trim();if(!/^\+[1-9]\d{7,14}$/.test(phone)||!name)throw Error('Alıcı adı ve +90... biçiminde numara girin.');const id=fdEdmRecipientId||phone;if(c.recipients.some(r=>r.phone===phone&&r.id!==id))throw Error('Bu numara zaten kayıtlı.');c.recipients=c.recipients.filter(r=>r.id!==id).concat({id,phone,name,enabled:fdEdmEl('recipientEnabled').checked});if(firmDraft){firmDraft=c;fdEdmRenderFirmRecipients()}else await fdEdmPersist(c);fdEdmRecipientId=null;fdEdmEl('recipientName').value='';fdEdmEl('phone').value='';fdEdmEl('saveRecipient').textContent='Numarayı kaydet';fdEdmEl('recipientEditor').hidden=true;fdEdmEl('recipientEnabled').checked=true;if(isNew){const selected=Array.from(fdEdmEl('firmRecipients').querySelectorAll('input:checked')).map(e=>e.value);fdEdmRenderFirmRecipients([...selected,id])}fdEdmMessage(firmDraft?'Alıcı seçildi. Firma kaydedildiğinde uygulanır.':'Numara kaydedildi. Firma ayarlarını kaydedin.')});
}
// The contact card owns the identity fields. No archive, timer or service operations run here.
function mountFirm(host,firm){
 fdAyarDogrula();
 const template=document.createElement('template');template.innerHTML=workspaceView;
 const editor=template.content.querySelector('[data-edm="firmEditor"]');
 fdEdmEvents=new AbortController();fdEdmPanel=host;
 host.dataset.edmPage='firms';
 const blank=document.createElement('div');blank.dataset.edm='firmEmpty';blank.hidden=true;
 host.replaceChildren(blank,editor);
 editor.querySelector('.fd-edm-section-head').hidden=true;
 editor.querySelector('.form-row').hidden=true;
 editor.querySelector('.fd-edm-editor-actions').hidden=true;
 editor.querySelector('[data-edm="firmNotice"]').removeAttribute('role');
 fdEdmMotorinMount();fdEdmBindPreferences();
 const motor=fdEdmEl('motorinComparisonEnabled').closest('label');
 const track=fdEdmEl('trackEnabled').closest('.fd-edm-preference-section');
 track.append(motor,motor.nextElementSibling);
 for(const el of editor.querySelectorAll('input'))el.dataset.casePreserve='true';
 const baseline=fdEdmConfig();firmDraft=structuredClone(baseline);
 fdEdmEditFirm(firm);
 if(!firm)fdEdmEl('trackEnabled').checked=false;
 if(!options.canWrite())for(const el of editor.querySelectorAll('input,select,button'))el.disabled=true;
 const values=()=>Array.from(editor.querySelectorAll('input,select'),el=>el.type==='checkbox'?el.checked:el.value);
 const initial=fdEdmStable(values());
 return {prepare(vkn,name,rename=false){
   fdAyarDogrula();
   if(!options.canWrite())return;
   if(!fdEdmEl('recipientEditor').hidden)throw Error('Alıcıyı kaydedin veya numara girişini iptal edin.');
   if(!rename&&initial===fdEdmStable(values())&&fdEdmStable(baseline)===fdEdmStable(firmDraft))return;
   if(!firm&&!fdEdmEl('trackEnabled').checked&&!fdEdmEl('whatsappEnabled').checked&&!fdEdmEl('motorinComparisonEnabled').checked&&!fdEdmEl('foreignCurrencyEnabled').checked&&fdEdmStable(baseline)===fdEdmStable(firmDraft))return;
   fdEdmEl('vkn').value=vkn;fdEdmEl('firmName').value=name;
   if(fdEdmStable(baseline)!==fdEdmStable(fdEdmConfig(false)))throw Error('Firma ayarları değişti. Listeyi yenileyin.');
   const cfg=fdEdmFirmDraft();
   return async()=>{
    fdAyarDogrula(true);
    if(fdEdmStable(baseline)!==fdEdmStable(fdEdmConfig(false)))throw Error('Firma ayarları değişti. Listeyi yenileyin.');
    await fdEdmPersist(cfg);
   };
  },dispose:()=>{fdEdmEvents.abort();fdEdmPanel=null;firmDraft=null}};
}
function showPage(key){
 fdAyarDogrula();
 const nav=options.navigation||fdEdmPanel;
 const buttons=nav.querySelectorAll('[data-edm-tab]');
 if(!Array.from(buttons).some(b=>b.dataset.edmTab===key))return;
 for(const b of buttons){
  const active=b.dataset.edmTab===key;
  if(options.navigation)b.setAttribute('aria-current',active?'page':'false');
  else b.setAttribute('aria-selected',String(active));
 }
 for(const panel of fdEdmPanel.querySelectorAll('[data-edm-page]'))panel.hidden=panel.dataset.edmPage!==key;
 if(key==='invoices')fdEdmArchiveReset();
 if(key==='basket')fdEdmReadRuntime().catch(e=>{if(fdAyarGecerli())fdEdmMessage(e.message,true)});
}
function fdEdmMount(host){
    fdAyarDogrula();if(fdEdmPanel?.isConnected){fdEdmArchiveReset();fdEdmRenderLists();return;}
    fdEdmEvents=new AbortController();const template=document.createElement('template');template.innerHTML=options.view;fdEdmPanel=template.content.firstElementChild;
    if(options.navigation){
     const tabs=fdEdmPanel.querySelector('.fd-edm-tabs');
     window.fdPurchaseNavigation(options.navigation,'alisfiyat',{},tabs);
     // Keep the anchor for incoming price alerts, without a second navigation bar.
     const anchor=document.createElement('div');anchor.className='fd-edm-tabs';anchor.hidden=true;tabs.replaceWith(anchor);
     fdEdmPanel.querySelector('[data-edm-page="firms"]').remove();
     fdEdmPanel.querySelector('.fd-edm-workspace-head').remove();
     for(const page of fdEdmPanel.querySelectorAll('[data-edm-page]'))page.setAttribute('role','region');
    }else fdEdmBindPreferences();
    host.append(fdEdmPanel);fdEdmMotorinMount();fdEdmCompareMount();for(const name of ['archiveSearch','archiveFirm','archiveFrom','archiveTo'])fdEdmBind(fdEdmEl(name),['archiveSearch','archiveFrom','archiveTo'].includes(name)?'input':'change',fdEdmArchiveReset);for(const name of ['archiveSort','archivePageSize'])fdEdmBind(fdEdmEl(name),'change',()=>{fdEdmArchivePage=1;fdEdmRenderArchive()});fdEdmBind(fdEdmEl('listArchive'),'click',fdEdmLoadArchive);fdEdmArchiveReset();fdEdmBind(fdEdmEl('archivePrevious'),'click',()=>{fdEdmArchivePage--;fdEdmRenderArchive()});fdEdmBind(fdEdmEl('archiveNext'),'click',()=>{fdEdmArchivePage++;fdEdmRenderArchive()});fdEdmBind(fdEdmEl('closeInvoice'),'click',fdEdmCloseInvoice);fdEdmBind(fdEdmEl('invoiceDialog'),'close',()=>{if(!fdEdmEl('invoiceDialog')?.open){fdEdmInvoiceRequest++;fdEdmEl('invoiceDetails')?.replaceChildren()}});
    fdEdmBind(fdEdmEl('checkNow'),'click',()=>fdEdmCommand('check'));fdEdmBind(fdEdmEl('pauseTracking'),'click',()=>fdEdmCommand('pause'));fdEdmBind(fdEdmEl('resumeTracking'),'click',()=>fdEdmCommand('resume'));fdEdmBind(fdEdmEl('refreshRuntime'),'click',fdEdmReadRuntime);fdEdmRuntimeTimer=setInterval(()=>{if(fdAyarGecerli()&&fdEdmPanel?.isConnected&&fdEdmPanel.getClientRects().length&&fdEdmEl('runtimeStatus')?.closest('[data-edm-page]')?.hidden===false)fdEdmReadRuntime().catch(e=>{if(fdAyarGecerli())fdEdmMessage(e.message,true)})},30000);
    for(const button of (options.navigation||fdEdmPanel).querySelectorAll('[data-edm-tab]'))fdEdmBind(button,'click',()=>showPage(button.dataset.edmTab));
    const cfg=fdEdmConfig();if(fdEdmEl('days'))fdEdmEl('days').value=cfg.lookbackDays;if(fdEdmEl('interval'))fdEdmEl('interval').value=cfg.intervalMinutes;
    if(fdEdmEl('username'))fdEdmVaultGet().then(row=>{if(fdAyarGecerli()&&fdEdmPanel){fdEdmEl('username').value=row?.username||'';fdEdmEl('vaultStatus').textContent=row?'EDM bilgileri bu tarayıcıda şifreli kayıtlı. Portal bağlantısı henüz doğrulanmadı.':'EDM bilgileri henüz kaydedilmedi.'}}).catch(e=>{if(fdAyarGecerli())fdEdmMessage(e.message,true)});
    fdEdmBind(fdEdmEl('saveConnection'),'click',async()=>{fdAyarDogrula(true);const name=fdEdmEl('username').value.trim(),pass=fdEdmEl('password').value;try{if(!name)throw Error('Kullanıcı adı gerekli.');await fdEdmVaultSave(name,pass);fdEdmEl('vaultStatus').textContent='EDM bilgileri bu tarayıcıda şifreli kayıtlı. Portal bağlantısı henüz doğrulanmadı.';fdEdmMessage('Bağlantı bilgileri şifreli kaydedildi; EDM’ye giriş veya otomatik tarama yapılmadı.')}finally{if(fdAyarGecerli()&&fdEdmEl('password'))fdEdmEl('password').value=''}});
    fdEdmBind(fdEdmEl('saveTiming'),'click',async()=>{const c=fdEdmConfig(),days=Number(fdEdmEl('days').value),interval=Number(fdEdmEl('interval').value);if(!Number.isInteger(days)||days<14||days>365||!Number.isInteger(interval)||interval<5||interval>1440)throw Error('Geriye tarama 14-365 gün; aralık 5-1440 dakika olmalı.');c.lookbackDays=days;c.intervalMinutes=interval;await fdEdmPersist(c);fdEdmMessage(c.automaticImportEnabled?'Tarama tercihleri kaydedildi; sonraki kontrolde uygulanır.':'Tarama tercihleri kaydedildi. Takibi Alış Fiyat Takibi ekranından başlatabilirsiniz.')});
    
    fdEdmBind(fdEdmEl('historyFirm'),'change',fdEdmLoadHistory);fdEdmBind(fdEdmEl('historyFirmSearch'),'input',fdEdmRenderHistoryFirms);fdEdmBind(fdEdmEl('firmFilter'),'input',fdEdmRenderFirmList);fdEdmBind(fdEdmEl('cancelFirm'),'click',()=>{fdEdmEditingVkn=null;fdEdmEl('firmEditor').hidden=true;fdEdmEl('firmEmpty').hidden=false;fdEdmRenderFirmList()});fdEdmBind(fdEdmEl('productSearch'),'input',fdEdmSearchHistory);
    fdEdmBind(fdEdmEl('refreshFirms'),'click',fdEdmRefresh);
    fdEdmBind(fdEdmEl('newFirm'),'click',()=>{fdEdmEditFirm(null);fdEdmMessage('Yeni firma ekleyebilirsiniz.');});
    fdEdmBind(fdEdmEl('saveFirm'),'click',async()=>{
     const c=fdEdmFirmDraft(),vkn=fdEdmEl('vkn').value.trim();
     await fdEdmPersist(c);fdEdmEditFirm(c.suppliers.find(f=>f.vkn===vkn));fdEdmMessage('Firma kaydedildi.');
    });
    
    fdEdmRenderLists();
    if(!options.canWrite())for(const e of fdEdmPanel.querySelectorAll('[data-edm-write]'))e.disabled=true;
}


async function showSupplier(vkn){
 fdAyarDogrula();
 if(!fdOrderAllowed()||!/^\d{10,11}$/.test(vkn))return;
 const picker=fdEdmEl('historyFirm');
 showPage('archive');
 fdEdmEl('historyFirmSearch').value='';fdEdmEl('productSearch').value='';
 picker.value=vkn;
 await fdEdmLoadHistory();
 if(fdAyarGecerli()&&!picker.value)fdEdmMessage('Firma artık alış fiyat takibinde bulunmuyor.',true);
}
return Object.freeze({mountFirm,showPage,mount:fdEdmMount,refresh:fdEdmRefresh,dispose:fdEdmUnmount,showSupplier});}});
})(window);
