window.FDModules.define('alisfiyat',function(){
let disposed=false,controller=null,previousAccess=null,request=0;const initial=context();
function context(){return JSON.stringify([activeUser?.supabaseUserId||activeUser?.id||activeUser?.username||'',activeUser?.sirketId||'',activeUser?.rol||'',anaMenuModulYetkisi('alisfiyat')]);}
function current(){return !disposed&&initial===context()&&anaMenuModulErisimiVar('alisfiyat');}
function assert(write=false){if(!current())throw Error('Oturum değişti; Alış Fiyat Takibi ekranını yeniden açın.');if(write&&!anaMenuModulYazmaYetkisiVar('alisfiyat'))throw Error('Bu modülde değişiklik yapma yetkiniz yok.');}
return{
 async open(options){
  assert();
  const app=document.getElementById('alisFiyatApp'),integrated=anaMenuModulErisimiVar('satinalma');
  const heading=app.querySelector('[data-purchase-heading]');
  app.classList.toggle('sa-integrated',integrated);heading.hidden=!integrated;
  const ticket=++request;
  if(controller&&previousAccess!==integrated){controller.dispose();controller=null}
  previousAccess=integrated;
  window.personelModuluYetkiGorunumunuUygula?.('alisfiyat');
  fdTumUygulamaAlanlariniGizle();app.style.display='block';anaMenuDonusButonunuGoster();
  if(!controller)controller=window.FDEdmTracker.create({view:window.FDEdmTracker.workspaceView,assert,current,
   navigation:integrated?heading.querySelector('nav'):null,
   linkProduct:source=>{if(current()&&anaMenuModulYazmaYetkisiVar('satinalma'))return window.openSatinAlmaApp({section:'product',priceSource:source})},
   canWrite:()=>anaMenuModulYazmaYetkisiVar('alisfiyat')});
  controller.mount(document.getElementById('fdAlisFiyatHost'));
  await controller.refresh();
  if(integrated&&current()&&ticket===request&&app.getClientRects().length&&anaMenuModulErisimiVar('satinalma')){
   if(options?.page)controller.showPage(options.page);
   if(options?.supplier)await controller.showSupplier(options.supplier);
  }
 },
 api:{},
 dispose(){
  disposed=true;controller?.dispose();controller=null;
  const tab=fdAcikUygulamaSekmeleri.find(t=>t.alanId==='alisFiyatApp');if(tab)tab.alanId='';
 }
};
});
