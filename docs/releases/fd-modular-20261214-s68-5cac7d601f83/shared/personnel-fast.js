'use strict';
(function(root){
    // Only the list's read dependencies change. Shared full-record transport,
    // snapshots, dirty-edit guards and authorization remain authoritative.
    const listKeys=['personeller','subeler'];
    const exitKeys=['personeller','subeler','izinler','avanslar','icralar','ekOdemeler'];
    let listRequest=0,detailRequest=0,editRequest=0;
    const blocked=new WeakMap();
    const identity=()=>fdPortalVeriOturumu()+'|'+String(activeUser?.id||activeUser?.username||'')+'|'+anaMenuModulYetkisi('personel');
    const valid=key=>key===identity()&&!!activeUser?.sirketId&&anaMenuModulErisimiVar('personel')&&!['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol);
    const visible=el=>el&&el.style.display!=='none'&&el.isConnected;
    function status(host,message,retry){
        let box=host.querySelector(':scope > .fd-personnel-load');
        if(!box){box=document.createElement('div');box.className='fd-personnel-load';box.setAttribute('role','status');box.setAttribute('aria-live','polite');host.prepend(box)}
        box.replaceChildren();box.hidden=!message;
        if(message){const text=document.createElement('span');text.textContent=message;box.append(text)}
        if(retry){const button=document.createElement('button');button.type='button';button.textContent='Tekrar dene';button.onclick=retry;box.append(button)}
        return box;
    }
    function block(host,busy){
        host.setAttribute('aria-busy',String(busy));
        if(busy){if(!blocked.has(host))blocked.set(host,new Map());const state=blocked.get(host);for(const el of host.children){if(el.classList.contains('fd-personnel-load'))continue;if(!state.has(el))state.set(el,el.inert);el.inert=true}}
        else {for(const [el,inert]of blocked.get(host)||[])el.inert=inert;blocked.delete(host)}
    }
    async function load(keys){
        if(!SUPABASE_MODE)return driveVerileriniYukleBaslangicta('personel');
        await supabaseVerileriniYukle('personel','',{anahtarlar:keys});
        if(!keys.every(key=>yuklenenVeriler.has(key)))throw Error('Personel bilgileri tamamen yüklenemedi.');
    }
    root.fdPersonelListeyiHazirla=async function(){
        const host=document.getElementById('personelApp'),key=identity(),request=++listRequest;
        if(!host||!valid(key))return false;
        const current=()=>request===listRequest&&valid(key)&&visible(host);
        status(host,'Personel listesi yükleniyor…');block(host,true);
        try{
            await load(listKeys);
            if(!current())return false;
            fdPersonelArayuzunuYenile(true);status(host,'');block(host,false);
            if(isPersonelUser())await root.openPersonelDetayModal(String(activeUser.tcNo||''));
            return current();
        }catch(error){
            if(current()){status(host,'Personel listesi yüklenemedi. Kayıtlarınız değiştirilmedi.',()=>root.fdPersonelListeyiHazirla());console.warn('Personel listesi yüklenemedi:',error)}
            return false;
        }
    };
    // Wrap AFTER the original detail/preference adapters so none runs on
    // unloaded history, and stale/cancelled reads never mount a different card.
    const originalDetail=root.openPersonelDetayModal;
    root.openPersonelDetayModal=async function(id){
        const key=identity(),request=++detailRequest;
        if(!valid(key)||(isPersonelUser()&&String(id)!==String(activeUser.tcNo||'')))return false;
        if(!personeller.some(p=>String(p.id)===String(id)&&aktifSirketeAit(p)))return false;
        if(typeof root.fdPersonelDetayKaynaklariniHazirla==='function'){const prepared=await root.fdPersonelDetayKaynaklariniHazirla(id);if(!prepared||request!==detailRequest||!valid(key))return false;}
        const modal=document.getElementById('modalPersonelDetay'),host=modal.querySelector('.modal-content')||modal.firstElementChild;
        const current=()=>request===detailRequest&&valid(key)&&visible(modal);
        modal.style.display='flex';host.classList.add('fd-personnel-detail-loading');status(host,'Personel kartı ve geçmiş bilgileri yükleniyor…');
        try{
            if(SUPABASE_MODE){const now=new Date();await root.fdPersonnelScopedRead.load({person:String(id),month:now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0'),detail:true,current});}else await load(SUPABASE_MODULLERI.personel);
            if(!current())return false;
            status(host,'');host.classList.remove('fd-personnel-detail-loading');
            return originalDetail.call(this,id);
        }catch(error){if(current())status(host,'Personel kartı yüklenemedi. Geçmiş bilgiler henüz hazır değil.',()=>root.openPersonelDetayModal(id));return false}
    };
    const originalClose=root.closePersonelDetayModal;
    root.closePersonelDetayModal=function(...args){++detailRequest;const modal=document.getElementById('modalPersonelDetay');modal?.querySelector('.fd-personnel-detail-loading')?.classList.remove('fd-personnel-detail-loading');return originalClose.apply(this,args)};
    const originalEdit=root.personelDuzenle;
    root.personelDuzenle=async function(id){
        const host=document.getElementById('personelApp'),key=identity(),request=++editRequest,listGeneration=listRequest;
        if(!host||!valid(key))return false;
        const current=()=>request===editRequest&&listGeneration===listRequest&&valid(key)&&visible(host);
        status(host,'Personel düzenleme bilgileri hazırlanıyor…');block(host,true);
        try{
            // Existing exit/debt/leave warnings read these arrays on submit.
            await load(exitKeys);
            if(!current())return false;
            status(host,'');block(host,false);return originalEdit.call(this,id);
        }catch(error){if(current())status(host,'Düzenleme bilgileri yüklenemedi. Kayıtlarınız değiştirilmedi.',()=>root.personelDuzenle(id));return false}
    };
})(window);

'use strict';
(function(root){
    const clone=v=>JSON.parse(JSON.stringify(v));
    const identity=()=>JSON.stringify([fdPortalVeriOturumu(),activeUser?.id||activeUser?.username||'',activeUser?.rol||'',activeUser?.tcNo||'',anaMenuModulYetkisi('personel')]);
    const allowed=id=>id===identity()&&Boolean(activeUser?.sirketId)&&anaMenuModulErisimiVar('personel')&&!['IsgUzmani','IsyeriHekimi'].includes(activeUser?.rol);
    function bounds(month){
        if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month||''))throw Error('Geçerli bir ay seçin.');
        const start=new Date(month+'-01T12:00:00Z'),end=new Date(start);end.setUTCMonth(end.getUTCMonth()+1);start.setUTCDate(start.getUTCDate()-8);end.setUTCDate(end.getUTCDate()+8);
        return{month,start:start.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};
    }
    const dated=(r,b)=>[r.tarih,String(r.zamanDamgasi||'').slice(0,10),r.haftaBaslangic].some(d=>d&&d>=b.start&&d<b.end);
    function belongs(r,module,company){return !r.sirketId||String(r.sirketId)===company||(module==='puantaj'&&/^sirket-\d+$/.test(String(r.sirketId)));}
    function predicate(module,person,range,weekly=false){const company=String(activeUser.sirketId);return r=>belongs(r,module,company)&&(weekly?(!r.pId&&!r.personelId&&Boolean(r.haftaBaslangic)):(!person||String(r.pId||r.personelId||'')===person))&&(!range||dated(r,range));}
    async function read(module,person,range,current,weekly=false,shared=false,signal=null){
        const company=String(activeUser.sirketId),staff=isPersonelUser();if(staff&&person&&person!==String(activeUser.tcNo||''))throw Error('Personel kapsamı geçersiz.');
        const scope=predicate(module,person,range,weekly),seen=new Set();let expected=null;
        const page=async(a,b)=>{
            if(!current())throw Error('Liste seçimi değişti.');
            if(a>0&&expected!==null&&a>=expected)return [];
            let q=staff?supabaseClient.rpc('portal_my_module_records',{requested_module:module},{count:'exact'}):supabaseClient.from('portal_records').select('id,legacy_id,data,company_id',{count:'exact'}).eq('company_id',company).eq('module',module);
            if(weekly){if(!staff)q=q.is('employee_legacy_id',null);q=q.not('data->>haftaBaslangic','is',null);}
            else if(person&&!staff)q=q.eq('employee_legacy_id',person);else if(shared&&!staff)q=q.is('employee_legacy_id',null);
            let dates='';if(range){dates=module==='puantaj'?'and(data->>tarih.gte.'+range.start+',data->>tarih.lt.'+range.end+')':'and(data->>tarih.gte.'+range.start+',data->>tarih.lt.'+range.end+'),and(data->>zamanDamgasi.gte.'+range.start+'T00:00:00,data->>zamanDamgasi.lt.'+range.end+'T00:00:00),and(data->>haftaBaslangic.gte.'+range.start+',data->>haftaBaslangic.lt.'+range.end+')';}
            if(staff&&person){if(!/^[A-Za-z0-9_-]{1,100}$/.test(person))throw Error('Personel kimliği geçersiz.');const own='data->>pId.eq.'+person+',data->>personelId.eq.'+person;q=q.or(dates?'and(or('+own+'),or('+dates+'))':own);}else if(shared){q=q.or('and(data->>pId.is.null,data->>personelId.is.null'+(dates?',or('+dates+')':'')+')');}else if(dates)q=q.or(dates);

            const query=q.order('legacy_id',{ascending:true}).range(a,b);
            const{data,error,count}=await (signal?fdIptalliOkuma(query,signal):query);if(!current())throw Error('Liste seçimi değişti.');if(error)throw error;if(!Array.isArray(data)||data.length>b-a+1||!Number.isSafeInteger(count)||count<0)throw Error('Liste yanıtı geçersiz.');if(expected===null)expected=count;else if(expected!==count)throw Error('Liste yüklenirken kayıtlar değişti. Tekrar listeleyin.');
            return data.map(row=>{const r={...(row.data||{}),id:row.data?.id??row.legacy_id};if(!r.id||!scope(r)||(!staff&&String(row.company_id||'')!==company))throw Error('Liste kayıt kapsamı doğrulanamadı.');if(seen.has(String(r.id)))throw Error('Listede yinelenen kayıt var.');seen.add(String(r.id));if(module==='puantaj'){r.pId=String(r.pId||'');r.tarih=String(r.tarih||'').split('T')[0];r.durum=String(r.durum||'').toUpperCase();}if(module==='icralar')r.kesintiler=Array.isArray(r.kesintiler)?r.kesintiler:[];return r;});
        };
        const rows=await root.fdAttendanceFast.readArchive(page,1000,current);if(rows.length!==expected)throw Error('Liste kayıtlarının tamamı yüklenemedi.');return rows;
    }
    const capture=k=>({local:clone(veriDizisiniGetir(k)),baseline:JSON.parse(veriSonKayitGoruntuleri.get(k)||'[]')});
    function assign(key,result){
        if(key==='puantaj')puantajVerileri=result.local;else if(key==='izinler')izinler=result.local;else if(key==='avanslar')avanslar=result.local;else if(key==='icralar')icralar=result.local;else if(key==='ekOdemeler')ekOdemeler=result.local;else if(key==='kkd')kkdKayitlari=result.local;else throw Error('Liste türü geçersiz.');
        veriSonKayitGoruntuleri.set(key,JSON.stringify(result.baseline));
    }
    async function managerPeriod(month,branch,search,bonus,current){
        const range=bounds(month),company=String(activeUser.sirketId),id=identity(),check=()=>allowed(id)&&current();
        const metadata=['personeller','subeler','avanslar','icralar','puantaj'];
        // Unacknowledged disk previews retain the existing full-load reconciliation.
        // Once acknowledged, monthly reads preserve drafts and update only this scope.
        for(const key of ['izinler'])if(!veriSonKayitGoruntuleri.has(key)&&veriDizisiniGetir(key).length)metadata.push(key);
        await supabaseVerileriniYukle('personel',month.slice(0,4),{anahtarlar:metadata,fdIsCurrent:check});
        if(!check())throw Error('Liste seçimi değişti.');if(!['personeller','subeler','avanslar','icralar','puantaj'].every(k=>yuklenenVeriler.has(k)))throw Error('Puantaj bilgileri tamamen yüklenemedi.');
        const [year,mon]=month.split('-').map(Number),first=month+'-01',last=month+'-'+String(new Date(year,mon,0).getDate()).padStart(2,'0'),needle=String(search||'').trim().toLocaleLowerCase('tr-TR');
        const people=personeller.filter(p=>aktifSirketeAit(p)&&fdPersonelAydaCalisiyor(p,first,last)&&(!branch||fdPersonelAySubeleri(p,mon-1,year).includes(branch))&&(!needle||String(p.ad||'').toLocaleLowerCase('tr-TR').includes(needle))&&(!bonus||p.primVar==='Evet'));
        const ids=[...new Set(people.map(p=>String(p.id)))],selected=new Set(ids),owner=r=>selected.has(String(r.pId||r.personelId||'')),vScope=r=>belongs(r,'vardiya',company)&&dated(r,range)&&(owner(r)||(!r.pId&&!r.personelId)),lScope=r=>belongs(r,'izinler',company)&&owner(r)&&r.baslangic<=range.end&&r.bitis>=range.start,pScope=r=>belongs(r,'puantaj',company)&&owner(r)&&dated(r,range);
        if(!ids.length)return true;
        const beforeV=root.fdVardiyaArsivBirlesimAnligi(true),beforeL=capture('izinler'),beforeP=capture('puantaj');
        if(ids.length>400)throw Error('Seçili personel kapsamı çok büyük.');
        const packet=ids.length?await supabaseClient.rpc('fd_payroll_period_read',{p_start:range.start,p_end:range.end,p_person_ids:ids}):{data:{company_id:company,start:range.start,end:range.end,count:0,records:[]},error:null};
        if(!check())throw Error('Liste seçimi değişti.');if(packet.error)throw packet.error;const data=packet.data;
        if(!data||String(data.company_id)!==company||data.start!==range.start||data.end!==range.end||!Array.isArray(data.records)||!Number.isSafeInteger(data.count)||data.count!==data.records.length||data.count>12000)throw Error('Puantaj anlık görüntüsü doğrulanamadı.');
        const rows={vardiya:[],izinler:[],puantaj:[]},seen=new Set();for(const row of data.records){if(!Object.hasOwn(rows,row.module)||String(row.company_id)!==company||!row.data||typeof row.data!=='object'||Array.isArray(row.data))throw Error('Puantaj kayıt kapsamı geçersiz.');const r={...row.data,id:row.data.id??row.legacy_id},key=row.module+'|'+String(r.id);if(!r.id||seen.has(key)||!belongs(r,row.module,company))throw Error('Puantaj kayıt kimliği veya şirketi doğrulanamadı.');seen.add(key);
            const scope=row.module==='vardiya'?vScope:row.module==='izinler'?lScope:pScope;
            // Shared fallback also reads legacy rows without an indexed owner. Keep
            // only selected owners, while preserving genuinely shared shift rows.
            if(row.module==='vardiya'&&!scope(r)){if(dated(r,range)&&(r.pId||r.personelId)&&!owner(r))continue;throw Error('Vardiya dönem kapsamı geçersiz.');}
            else if(!scope(r))throw Error('Puantaj dönem kapsamı geçersiz.');
            if(row.module==='puantaj'){r.pId=String(r.pId||'');r.tarih=String(r.tarih||'').split('T')[0];r.durum=String(r.durum||'').toUpperCase();}rows[row.module].push(r);
        }
        const leaves=root.fdAttendanceFast.scopedMerge('izinler',rows.izinler,beforeL,lScope),payroll=root.fdAttendanceFast.scopedMerge('puantaj',rows.puantaj,beforeP,pScope);
        if(!check()||!root.fdVardiyaKapsamliArsiviUygula(rows.vardiya,beforeV,vScope))throw Error('Puantaj kayıtları uygulanamadı.');assign('izinler',leaves);assign('puantaj',payroll);return true;
    }
    async function load({person='',month,detail=false,branch='',search='',bonus=false,current=()=>true}){
        if(!detail&&['admin','yonetici'].includes(kullaniciRolAnahtari()))return managerPeriod(month,branch,search,bonus,current);
        const id=identity(),check=()=>allowed(id)&&current(),range=bounds(month);if(!check())throw Error('Liste oturumu geçersiz.');
        const metadata=detail?['personeller','subeler']:['personeller','subeler','izinler','avanslar','icralar'];
        const jobs=detail?['izinler','puantaj','avanslar','icralar','ekOdemeler','kkd']:['puantaj'];
        const captures=new Map(jobs.map(k=>[k,capture(k)])),beforeV=root.fdVardiyaArsivBirlesimAnligi(true);
        const outcomes=await Promise.allSettled([
            supabaseVerileriniYukle('personel','',{anahtarlar:metadata,fdIsCurrent:check}),
            ...jobs.map(async k=>({key:k,rows:await read(k,person,detail?null:range,check)})),
            read('vardiya',person,range,check),
            ...(detail?[read('vardiya','',null,check,true),read('vardiya','',range,check,false,true)]:[])
        ]);
        if(!check())throw Error('Liste seçimi değişti.');const failed=outcomes.find(o=>o.status==='rejected');if(failed)throw failed.reason;
        if(!metadata.every(k=>yuklenenVeriler.has(k)))throw Error('Liste bilgileri tamamen yüklenemedi.');
        const mergeResults=jobs.map((k,i)=>({key:k,result:root.fdAttendanceFast.scopedMerge(k,outcomes[i+1].value.rows,captures.get(k),predicate(k,person,detail?null:range))}));
        const vi=jobs.length+1,personal=outcomes[vi].value,weekly=detail?outcomes[vi+1].value:[],general=detail?outcomes[vi+2].value.filter(r=>!r.pId&&!r.personelId):[];
        const vScope=detail?r=>predicate('vardiya',person,range)(r)||predicate('vardiya','',null,true)(r)||(!r.pId&&!r.personelId&&predicate('vardiya','',range)(r)):predicate('vardiya',person,range);
        const combined=[...new Map([...personal,...weekly,...general].map(r=>[String(r.id),r])).values()];if(combined.some(r=>!vScope(r)))throw Error('Vardiya kapsamı doğrulanamadı.');
        if(!check()||!root.fdVardiyaKapsamliArsiviUygula(combined,beforeV,vScope))throw Error('Liste uygulanamadı.');for(const r of mergeResults)assign(r.key,r.result);
        // A month/person read never marks the whole archive or year as complete.
        return true;
    }
    async function dailyShifts(day,current,signal){
        if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||isPersonelUser()||!allowed(identity())||!current())throw Error('Günlük rapor kapsamı geçersiz.');
        // A Sunday can depend on the preceding/following seven days. Include
        // their Monday rosters and the adjacent punches for overnight shifts.
        const range={start:fdMagicpassTarihKaydir(day,-14),end:fdMagicpassTarihKaydir(day,9)};
        const before=root.fdVardiyaArsivBirlesimAnligi(true);
        const scope=predicate('vardiya','',range);
        const shifts=await read('vardiya','',range,current,false,false,signal);
        return function applyDailyShifts(){
            if(!current())return false;
            root.fdAttendanceFast.validateMerge(shifts,before);
            if(!root.fdVardiyaKapsamliArsiviUygula(shifts,before,scope))throw Error('Günlük vardiyalar yüklenemedi.');
            return true;
        };
    }
    root.fdPersonnelScopedRead={load,identity,bounds,dailyShifts};
})(window);
