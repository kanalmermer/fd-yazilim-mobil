// One navigation row for purchasing. The invoice-only role keeps its own workspace.
window.fdPurchasePricePages=Object.freeze({alisfiyat:'archive',compare:'compare',invoices:'invoices',basket:'basket'});
window.fdPurchaseNavigation=function(nav,active,counts={},priceTabs=null){
 const labels={product:'Ürünler',vendor:'Firmalar',study:'Fiyat araştırmaları',order:'Siparişler',alisfiyat:'Alış fiyatları',compare:'Fiyat karşılaştırma',invoices:'Faturalar',basket:'Gönderim sepeti'};
 nav.replaceChildren();
 for(const [key,label] of Object.entries(labels)){
  const page=window.fdPurchasePricePages[key];
  if(page&&!anaMenuModulErisimiVar('alisfiyat'))continue;
  const button=priceTabs&&page?priceTabs.querySelector('[data-edm-tab="'+page+'"]'):document.createElement('button');
  button.type='button';button.textContent=label;
  button.setAttribute('aria-current',key===active?'page':'false');
  button.dataset.id=key;
  if(priceTabs){
   if(!page)button.onclick=()=>window.openSatinAlmaApp({section:key});
   else {button.removeAttribute('role');button.removeAttribute('aria-selected')}
  }else{
   button.dataset.act='tab';
   if(Number.isSafeInteger(counts[key])){
    const count=document.createElement('span');count.textContent=counts[key];button.append(count);
   }
  }
  nav.append(button);
 }
};
window.openAlisFiyatApp=function(){return FDModules.open('alisfiyat',[],this);};
fdUygulamaSekmeTanimlari.alisfiyat={ad:'Alış Fiyat Takibi',ikon:'🧾',acilis:'openAlisFiyatApp'};
fdSekmeFonksiyonlari.openAlisFiyatApp='alisfiyat';
if(!fdSekmeAlanlari.includes('alisFiyatApp'))fdSekmeAlanlari.push('alisFiyatApp');
ANA_MENU_MODUL_KOKLERI.alisfiyat='#alisFiyatApp';
window.openSatinAlmaApp=function(options){
 const section=options?.section;
 if(Object.hasOwn(window.fdPurchasePricePages,section)&&anaMenuModulErisimiVar('satinalma')&&anaMenuModulErisimiVar('alisfiyat'))return FDModules.open('alisfiyat',[{page:window.fdPurchasePricePages[section],supplier:options.supplier}],this);
 const source=options?.priceSource;
 const priceSource=section==='product'&&typeof source?.name==='string'&&/^\d{10,11}$/.test(source.vkn)?{vkn:source.vkn,name:source.name}:null;
 const firmVkn=section==='vendor'&&/^\d{10,11}$/.test(options?.firmVkn)&&anaMenuModulErisimiVar('alisfiyat')?options.firmVkn:null;
 return FDModules.open('satinalma',[{section,priceSource,firmVkn}],this);
};
fdUygulamaSekmeTanimlari.satinalma={ad:'Satın Alma',ikon:'🛒',acilis:'openSatinAlmaApp'};
fdSekmeFonksiyonlari.openSatinAlmaApp='satinalma';
if(!fdSekmeAlanlari.includes('fdSatinAlmaApp'))fdSekmeAlanlari.push('fdSatinAlmaApp');
ANA_MENU_MODUL_KOKLERI.satinalma='#fdSatinAlmaApp';
fdSekmeSisteminiKur();
