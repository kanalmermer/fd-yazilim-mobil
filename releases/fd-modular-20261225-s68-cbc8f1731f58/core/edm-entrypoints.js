// One workspace, two independent permission boundaries. Keep the price-only entry point.
window.fdPurchaseNavigation=function(nav,active,counts={}){
 const labels={product:'Ürünler',study:'Fiyat Araştırmaları',order:'Siparişler',vendor:'Tedarikçiler',alisfiyat:'Alış Fiyat Takibi'};
 nav.replaceChildren();
 for(const [key,label] of Object.entries(labels)){
  if(key==='alisfiyat'&&!anaMenuModulErisimiVar('alisfiyat'))continue;
  const button=document.createElement('button');
  button.type='button';button.textContent=label;
  button.setAttribute('aria-current',key===active?'page':'false');
  button.dataset.id=key;
  if(active==='alisfiyat'){
   if(key!=='alisfiyat')button.onclick=()=>window.openSatinAlmaApp({section:key});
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
 if(section==='alisfiyat'&&anaMenuModulErisimiVar('satinalma'))return FDModules.open('alisfiyat',[{supplier:options.supplier}],this);
 const source=options?.priceSource;
 const priceSource=section==='product'&&typeof source?.name==='string'&&/^\d{10,11}$/.test(source.vkn)?{vkn:source.vkn,name:source.name}:null;
 return FDModules.open('satinalma',[{section,priceSource}],this);
};
fdUygulamaSekmeTanimlari.satinalma={ad:'Satın Alma',ikon:'🛒',acilis:'openSatinAlmaApp'};
fdSekmeFonksiyonlari.openSatinAlmaApp='satinalma';
if(!fdSekmeAlanlari.includes('fdSatinAlmaApp'))fdSekmeAlanlari.push('fdSatinAlmaApp');
ANA_MENU_MODUL_KOKLERI.satinalma='#fdSatinAlmaApp';
fdSekmeSisteminiKur();
