(function(root){
 'use strict';
 let epoch=0,pending=null;
 const fields=['magicpassAy','magicpassPersonel','magicTopluBaslangic','magicTopluBitis','magicTopluVardiya','magicTopluSadeceBos'];
 const clone=x=>JSON.parse(JSON.stringify(x)),signature=x=>JSON.stringify(x);
 const identity=()=>signature([activeUser?.supabaseUserId||activeUser?.id||activeUser?.username||'',activeUser?.sirketId||'',activeUser?.rol||'',anaMenuModulAyarlariniDuzelt().map(x=>[x.anahtar,anaMenuModulYetkisi(x.anahtar)])]);
 root.fdVardiyaAtamaYetkisi=()=>Boolean(activeUser?.sirketId&&isManagerUser()&&!isPersonelUser()&&anaMenuModulYazmaYetkisiVar('personel'));
 root.fdVardiyaAtamaIptalEt=()=>{epoch++;pending?.request.cancel();pending=null;};
 // Keep an unconfirmed assignment out of both the UI and the shared cache.
 // The monthly list is a partial read. Do not flush unrelated local drafts here.
 root.fdVardiyaAtamaBekliyor=()=>Boolean(pending);
 async function saveSelected(request,prior,staged,apply){
  const {company,selected,values,arg}=request,person=String(values.magicpassPersonel.value);
  const days=new Set(selected),own=row=>!row.sirketId||String(row.sirketId)===company;
  const match=row=>own(row)&&row.kayitTipi==='vardiyaAtama'&&String(row.pId)===person&&days.has(row.tarih);
  const sort=rows=>rows.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  const equal=(a,b)=>fdVardiyaJsonAyniMi(sort(a),sort(b));
  const previous=prior.filter(match),next=staged.filter(match);
  const change=staged.at(-1);
  const check=()=>{if(!request.current())throw Error('Vardiya oturumu değişti.');};
  check();
  if(!person||!days.size||days.size>31||[...days].some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d)||d.slice(0,7)!==values.magicpassAy.value)||
     change?.kayitTipi!=='vardiyaIslem'||change.sirketId!==company||change.degisiklikler?.length!==days.size||
     next.length!==(arg?days.size:0)||new Set(next.map(x=>x.tarih)).size!==next.length||
     next.some(x=>x.vardiya!==arg||x.sirketId!==company))throw Error('Vardiya günleri doğrulanamadı.');
  const session=identity();
  const stillAuthorized=()=>session===identity()&&company===String(aktifSirketId())&&root.fdVardiyaAtamaYetkisi();
  const before=()=>JSON.parse(veriSonKayitGoruntuleri.get('vardiya')||'[]');
  const scope=q=>q.eq('company_id',company).eq('module','vardiya').eq('employee_legacy_id',person)
    .eq('data->>kayitTipi','vardiyaAtama').in('data->>tarih',[...days]);
  const read=async()=>{
   check();
   const {data,error}=await scope(supabaseClient.from('portal_records').select('legacy_id,data')).order('legacy_id').range(0,499);
   check();
   if(error)throw error;
   if(!Array.isArray(data)||data.length>=500||data.some(r=>!r.data||!match(r.data)||String(r.legacy_id)!==String(r.data.id)))throw Error('Vardiya doğrulanamadı.');
   return data.map(r=>r.data);
  };
  const persist=async()=>{
   check();
   if(!equal(previous,before().filter(match))||!equal(previous,await read()))throw Error('Vardiya değişmiş. Listeyi yenileyin.');
   check();
   const added=[...next,change],ids=new Set(added.map(r=>r.id));
   if(ids.size!==added.length||prior.some(r=>ids.has(r.id)))throw Error('Vardiya kimliği çakıştı.');
   const payload=added.map(data=>({company_id:company,module:'vardiya',legacy_id:data.id,
     record_year:supabaseKayitYili('vardiya',data),employee_legacy_id:supabasePersonelKimligi(data,'vardiya')||null,data}));
   // Insert only new IDs. A lost reply must not cause a second write or a notification.
   const {error}=await supabaseClient.from('portal_records').insert(payload);
   if(error)throw error;
   // A navigation after submission must not leave a replacement half-finished.
   // Use only captured IDs, never the new selection. A session switch stops all work.
   if(!stillAuthorized())throw Error('Vardiya oturumu değişti.');
   if(previous.length){
    const removed=await scope(supabaseClient.from('portal_records').delete()).in('legacy_id',previous.map(r=>String(r.id)));
    if(removed.error)throw removed.error;
   }
   const verified=await read();
   check();
   if(!equal(verified,next)||!equal(previous,before().filter(match)))throw Error('Sunucu vardiyayı doğrulamadı.');
   const replace=rows=>[...rows.filter(row=>!match(row)),...verified,change];
   const baseline=signature(replace(before()));
   apply(replace(vardiyaKayitlari));
   veriSonKayitGoruntuleri.set('vardiya',baseline);
   root.fdAttendanceFast?.signalChange?.();
   veriOnbelleginiKaydet();
  };
  supabaseKaydetmeBekleyen++;
  const work=supabaseKaydetmeKuyrugu.catch(()=>{}).then(persist).finally(()=>{supabaseKaydetmeBekleyen=Math.max(0,supabaseKaydetmeBekleyen-1);});
  supabaseKaydetmeKuyrugu=work;
  await work;
 }
 root.fdVardiyaAtamaCagir=function(action,arg){
  if(!root.fdVardiyaAtamaYetkisi())return Promise.resolve(null);
  if(pending?.request.current())return pending.promise;
  root.fdVardiyaAtamaIptalEt();const generation=epoch,key=identity(),company=String(aktifSirketId()),workspace=document.getElementById('magicpassApp'),table=document.getElementById('magicpassAylikTablo'),bulk=document.getElementById('modalMagicpassTopluPlan');
  const selected=[...magicpassSeciliGunler],nodes=Object.fromEntries(fields.map(id=>[id,document.getElementById(id)])),values=Object.fromEntries(fields.map(id=>[id,{value:nodes[id]?.value||'',checked:Boolean(nodes[id]?.checked)}])),checks=[...document.querySelectorAll('#magicTopluPersoneller input:checked')].map(x=>x.value),settings=uygulamaAyarlari,settingsKey=signature(settings);
  const native={save:root.supabaseVerileriKaydet,render:root.magicpassAylikCizelgeyiCiz,close:root.magicpassTopluPlanlamaKapat,confirm:root.fdYuzerOnaySor,prompt:root.fdYuzerDegerSor,toast:root.showToast,alert:root.alert,prepareNotice:root.personelVardiyaBildirimiHazirla,notices:root.personelVardiyaBildirimleriniPlanla};
  let active=true,committed=false,ownClose=false,ownRender=false;const records=vardiyaKayitlari,recordsKey=signature(records),leaves=izinler,leavesKey=signature(leaves);
  const inputsCurrent=()=>fields.filter(id=>action==='bulk'||!id.startsWith('magicToplu')).every(id=>nodes[id]===document.getElementById(id)&&values[id].value===(nodes[id]?.value||'')&&values[id].checked===Boolean(nodes[id]?.checked));
  const periodCurrent=()=>['magicpassAy','magicpassPersonel'].every(id=>nodes[id]===document.getElementById(id)&&values[id].value===(nodes[id]?.value||''));
  const selectionCurrent=()=>ownRender||action==='bulk'?ownRender||signature(checks)===signature([...document.querySelectorAll('#magicTopluPersoneller input:checked')].map(x=>x.value)):signature(selected)===signature([...magicpassSeciliGunler]);
  const scoped=action==='selected'&&typeof SUPABASE_MODE!=='undefined'&&SUPABASE_MODE;
  let staged;
  const request={action,arg,company,selected,values,checks,records:clone(records),leaves:clone(leaves),native,
   current:()=>active&&epoch===generation&&key===identity()&&root.fdVardiyaAtamaYetkisi()&&company===String(aktifSirketId())&&settings===uygulamaAyarlari&&(committed||settingsKey===signature(settings))&&workspace===document.getElementById('magicpassApp')&&workspace?.style.display!=='none'&&table===document.getElementById('magicpassAylikTablo')&&native.save===root.supabaseVerileriKaydet&&native.notices===root.personelVardiyaBildirimleriniPlanla&&periodCurrent()&&(committed||records===vardiyaKayitlari&&recordsKey===signature(vardiyaKayitlari)&&leaves===izinler&&leavesKey===signature(izinler))&&(ownClose||inputsCurrent()&&selectionCurrent()&&(action!=='bulk'||bulk===document.getElementById('modalMagicpassTopluPlan')&&bulk?.style.display!=='none')),
   commit(rows){if(!request.current())throw Error('Vardiya atama oturumu değişti.');if(scoped){staged=rows;return;}const belongs=k=>!k.sirketId||String(k.sirketId)===company;vardiyaKayitlari=[...records.filter(k=>!belongs(k)),...rows];yuklenenVeriler.add('vardiya');committed=true;},
   close(){if(!request.current())return;ownClose=true;native.close();},
   render(){if(!request.current())return;ownRender=true;native.render();},
   cancel(){active=false;}
  };
  if(scoped)request.native={...native,save:async()=>{
   try{
    await saveSelected(request,records,staged,rows=>{vardiyaKayitlari=rows;committed=true;});
   }catch(error){
    if(request.current()){
     request.render();
     native.toast('Vardiya kaydı sunucudan doğrulanamadı. Listele ile kontrol edin.','error');
    }
    request.cancel();
    throw error;
   }
  }};
  let promise;try{promise=Promise.resolve(root.FDModules.embedded('vardiyaatama',[request],this)).finally(()=>{request.cancel();if(pending?.request===request)pending=null;});}catch(error){request.cancel();throw error;}
  pending={request,promise};return promise;
 };
})(window);
