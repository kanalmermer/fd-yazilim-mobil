// Cold launcher and shared document viewer only; no private search/calendar state.
(function(){
window.fdBelgeYuzerAc=function(url,baslik='Belge'){if(!url)return;let m=document.getElementById('fdBelgeYuzerModal');if(!m){m=document.createElement('div');m.id='fdBelgeYuzerModal';m.className='modal-overlay';m.innerHTML='<div class="modal-card" style="width:min(1120px,97vw);height:92vh"><div class="modal-header"><h3 id="fdBelgeYuzerBaslik"></h3><button class="modal-close" onclick="document.getElementById(\'fdBelgeYuzerFrame\').src=\'about:blank\';modalKapat(\'fdBelgeYuzerModal\')">✕</button></div><div class="modal-body" style="padding:0;height:calc(92vh - 64px)"><iframe id="fdBelgeYuzerFrame" title="Belge önizleme" style="width:100%;height:100%;border:0;background:#fff"></iframe></div></div>';document.body.appendChild(m)}const ham=String(url),eslesen=ham.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([^/?&#]+)/i)||ham.match(/[?&]id=([^&#]+)/i),onizleme=eslesen?'https:\x2f\x2fdrive.google.com/file/d/'+encodeURIComponent(eslesen[1])+'/preview':ham;document.getElementById('fdBelgeYuzerBaslik').textContent=baslik;document.getElementById('fdBelgeYuzerFrame').src=onizleme;m.style.display='flex'};
function homeAraclariniKur(){const launcher=document.querySelector('#appHub .workspace-launcher');if(!launcher||document.getElementById('fdHomeTools'))return;const p=document.createElement('section');p.id='fdHomeTools';p.className='fd-home-tools';p.innerHTML='<div class="fd-home-search"><input id="fdGlobalArama" type="search" placeholder="Personel, evrak, araç veya daire ara..." onkeydown="if(event.key===\'Enter\')fdGlobalAra()"><button id="fdGlobalAraBtn" class="fd-tool-btn" onclick="fdGlobalAra()">Ara</button><button id="fdGlobalTakvimBtn" class="fd-tool-btn soft" onclick="fdTakvimAc()">📅 Takvim</button><button class="fd-tool-btn soft" onclick="fdVarlikKisileriAc()">👥 Kişiler ve Varlıklar</button></div>';launcher.before(p)}
const kur=()=>{window.fdTakvimAyarlariniKur();fdVarlikKisiListesiniGuncelle();const ceza=document.getElementById('arac-tab-ceza'),aracMain=document.querySelector('#aracTakipApp > .app-layout > main');if(ceza&&aracMain&&ceza.parentElement!==aracMain)aracMain.appendChild(ceza);homeAraclariniKur()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kur);else kur();
})();


// Read-only monitor. Create on demand, never cache company data between sessions.
(function(){
    'use strict';
    const names={pdks:'PDKS aktarımı',wa:'WhatsApp raporu',edm:'EDM bağlantısı',drive:'Supabase yedeği',nas:'NAS yedeği',vpn:'VPN bağlantısı'};
    const paths={
        pdks:'M3 5h18v14H3z M6 12h3l2-4 3 8 2-4h2',
        wa:'M20 11a8 8 0 0 1-12 7l-5 2 1.5-5A8 8 0 1 1 20 11z M8 9h8 M8 13h5',
        edm:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h4',
        drive:'M6 18a5 5 0 0 1 0-10A6 6 0 0 1 18 9a4.5 4.5 0 1 1 0 9 M12 20v-9m-4 4 4-4 4 4',
        nas:'M3 4h18v6H3z M3 14h18v6H3z M6 7h1 M6 17h1 M16 7h2 M16 17h2',
        vpn:'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6z M8 12l3 3 5-6',
        center:'M3 12h4l3-9 4 18 3-9h4',
        down:'M6 9l6 6 6-6',close:'M6 6l12 12M18 6 6 18',refresh:'M20 11a8 8 0 1 0-2 6 M20 5v6h-6'
    };
    const states={ready:'Hazır',running:'Çalışıyor',waiting:'Bekliyor',paused:'Durduruldu',error:'Hata',unknown:'Veri yok'};
    const labels={ok:'Başarılı',bad:'Hata',info:'Bilgi'};
    const owns=(obj,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(obj,k);
    const svg=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
    const date=new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    const stamp=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))?date.format(new Date(value)):'—';
    const size=value=>value>=1048576?(value/1048576).toLocaleString('tr-TR',{maximumFractionDigits:1})+' MB':value.toLocaleString('tr-TR')+' bayt';
    const number=value=>Number.isSafeInteger(value)&&value>=0;
    const str=value=>typeof value==='string'?value.trim().slice(0,480):'';
    const el=(parent,tag,cls,text)=>{
        const node=document.createElement(tag);
        if(cls)node.className='tc-'+cls;
        if(text!==undefined)node.textContent=text;
        parent.appendChild(node);return node;
    };
    function context(){
        if(!activeUser?.supabaseUserId||!activeUser.sirketId||activeUser.sifreDegismeli||!['Admin','Yonetici'].includes(activeUser.rol))return '';
        return JSON.stringify([activeUser.sirketId,activeUser.supabaseUserId,activeUser.rol,fdOturumSirasi]);
    }
    let current=null;
    window.fdGorevMerkeziKapat=function(){
        current?.dispose();
        document.getElementById('fdGorevMerkeziAc')?.remove();
    };
    window.fdGorevMerkeziMenu=function(){
        const holder=document.querySelector('#fdHomeTools .fd-home-search');
        if(!holder||typeof activeUser==='undefined'||!context()){window.fdGorevMerkeziKapat();return}
        if(current&&current.key!==context())current.dispose();
        if(document.getElementById('fdGorevMerkeziAc'))return;
        const b=el(holder,'button');b.id='fdGorevMerkeziAc';b.type='button';b.className='fd-tool-btn';
        b.innerHTML=svg('center')+'Görev Merkezi';b.setAttribute('aria-haspopup','dialog');
        b.onclick=open;
    };
    function open(){
        const key=context();
        if(!key||current)return;
        const d=el(document.body,'dialog');d.id='fdGorevMerkezi';d.setAttribute('aria-labelledby','tcTitle');
        const header=el(d,'div','head');
        const logo=el(header,'span','logo');logo.innerHTML=svg('center');
        const heading=el(header,'div','heading');
        el(heading,'h2',null,'Görev Merkezi').id='tcTitle';
        const host=el(heading,'div','sub',str(activeUser.sirketAdi));
        const refresh=el(header,'button','refresh');refresh.type='button';refresh.innerHTML=svg('refresh')+'Yenile';
        const close=el(header,'button','close');close.type='button';close.innerHTML=svg('close');close.setAttribute('aria-label','Kapat');
        const area=el(d,'div','body');
        const notice=el(area,'div','notice','Görev bilgileri alınıyor…');notice.setAttribute('role','status');
        const layout=el(area,'div','layout');
        let snapshot=null,filter='',flag=false,timer,expiry,watch;
        let request=0;
        const scope=current={key,dispose};
        function dispose(){
            if(current!==scope)return;
            current=null;request++;snapshot=null;
            clearTimeout(timer);clearTimeout(expiry);clearTimeout(watch);
            document.removeEventListener('visibilitychange',visibility);
            window.removeEventListener('pagehide',dispose);
            if(d.open)d.close();
            d.remove();
        }
        function valid(){
            if(current!==scope)return false;
            if(context()!==key){dispose();return false}
            return true;
        }
        function visibility(){
            clearTimeout(timer);
            if(valid()&&!document.hidden)load();
        }
        function schedule(){
            clearTimeout(timer);
            if(!document.hidden)timer=setTimeout(load,120000);
        }
        function status(offline){
            const last=stamp(snapshot.checkedAt);
            notice.dataset.tone=offline?'bad':'ok';
            notice.textContent=(offline?'Panelden güncel bilgi alınamıyor. Son bildirim ':'Panel çevrimiçi  ·  Son bildirim ')+last;
            if(offline)notice.textContent+='  ·  Aşağıda son bilinen durumlar gösteriliyor.';
        }
        function render(){
            const data=snapshot;
            const expanded=layout.querySelector('details[open]')?.dataset.job;
            const pos=layout.querySelector('.tc-events')?.scrollTop||0;
            const focused=document.activeElement;
            const focusKey=focused?.closest('details')?.dataset.job;
            const restoreFilter=focused?.classList.contains('tc-filter');
            const restoreFlag=focused?.classList.contains('tc-flag');
            const scroll=area.scrollTop;
            layout.replaceChildren();
            host.textContent=[str(activeUser.sirketAdi),str(data.machine),str(data.version)&&'v'+str(data.version)].filter(Boolean).join('  ·  ');
            if(!data.checkedAt&&!data.jobs.length){
                notice.dataset.tone='wait';notice.textContent='İlk bildirim bekleniyor. Görev Paneli bilgi gönderdiğinde sonuçlar burada görünecek.';return;
            }
            const byId=new Map(data.jobs.filter(x=>x&&owns(names,x.id)).map(x=>[x.id,x]));
            const rows=Object.keys(names).map(id=>byId.get(id)||{id,state:'unknown'});
            const needs=j=>j.state==='error'||j.state==='waiting';
            const flagged=rows.filter(needs).length;
            if(!flagged)flag=false;
            const box=el(layout,'section','jobs'),cap=el(box,'div','cap');
            el(cap,'h3',null,'Görevler ve bağlantılar');
            if(flagged){
                const toggle=el(cap,'button','flag','İncele ('+flagged+')');
                toggle.type='button';toggle.setAttribute('aria-pressed',String(flag));
                toggle.onclick=()=>{if(valid()){flag=!flag;render()}};
            }
            const cols=el(box,'div','cols');
            for(const label of ['Görev','Durum','Son başarı','Sıradaki'])el(cols,'span',null,label);
            for(const job of rows){
                if(flag&&!needs(job))continue;
                const id=job.id, state=owns(states,job.state)?job.state:'unknown';
                const item=el(box,'details','item');item.dataset.job=id;
                item.open=expanded===id;
                item.ontoggle=()=>{if(item.open)for(const other of box.querySelectorAll('details[open]'))if(other!==item)other.open=false};
                const summary=el(item,'summary','summary');
                const name=el(summary,'span','name');
                el(name,'span','icon').innerHTML=svg(id);
                el(name,'strong',null,names[id]);
                const badge=el(summary,'span','badge',state==='ready'&&id==='vpn'?'Bağlı':states[state]);badge.dataset.state=state;
                const when=(cls,label,value)=>{
                    const cell=el(summary,'span',cls);
                    el(cell,'span','caption',label);
                    el(cell,'span',null,stamp(value));
                };
                when('last','Son başarı',job.lastOk);when('next','Sıradaki',job.next);
                el(summary,'span','arrow').innerHTML=svg('down');
                if(needs(job)&&str(job.detail))el(summary,'span','reason',str(job.detail));
                const body=el(item,'div','detail');
                if(!needs(job)&&str(job.detail))el(body,'p',null,str(job.detail));
                const fields=el(body,'dl','fields');
                const field=(label,text)=>{const pair=el(fields,'div');el(pair,'dt',null,label);el(pair,'dd',null,text)};
                if(str(job.plan))field('Plan',str(job.plan));
                field('Son deneme',stamp(job.lastTry));
                if(number(job.count))field('Adet',job.count.toLocaleString('tr-TR'));
                if(number(job.bytes))field('Boyut',size(job.bytes));
                if(id==='pdks'&&data.pdks){
                    const p=data.pdks;
                    if(number(p.today))field('Bugünkü hareket',p.today.toLocaleString('tr-TR'));
                    field('Son okutma',stamp(p.lastPunch));
                    if(p.deviceAt){field('Cihaz saati',stamp(p.deviceAt));field('Saat kontrolü',stamp(p.clockAt))}
                    if(Array.isArray(p.runs))for(const r of p.runs.filter(Boolean).slice(0,5)){
                        el(body,'div','run',stamp(r.at)+'  ·  '+(r.ok?(number(r.count)?r.count+' kayıt':'Başarılı'):'Hata'));
                    }
                }
                const link=el(body,'button','link','İşlem günlüğünü göster');
                link.type='button';link.onclick=()=>{if(valid()){filter=id;select.value=id;events();select.focus();journal.scrollIntoView({block:'nearest'})}};
            }
            const journal=el(layout,'section','journal'),toolbar=el(journal,'div','cap');
            el(toolbar,'h3',null,'İşlem günlüğü');
            const select=el(toolbar,'select','filter');select.setAttribute('aria-label','Günlüğü göreve göre filtrele');
            select.add(new Option('Tümü',''));
            for(const id of Object.keys(names))select.add(new Option(names[id],id));
            select.value=filter;
            const list=el(journal,'ol','events');
            function events(){
                list.replaceChildren();
                const logs=data.events.filter(x=>x&&owns(names,x.id)&&str(x.text)&&(!filter||filter===x.id)).sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
                for(const event of logs.slice(0,100)){
                    const row=el(list,'li','event'),kind=owns(labels,event.kind)?event.kind:'info';
                    row.dataset.kind=kind;const top=el(row,'div','eventhead');
                    el(top,'strong',null,names[event.id]);el(top,'time',null,stamp(event.at));
                    el(row,'span','kind',labels[kind]+' · ');el(row,'span',null,str(event.text));
                }
                if(!logs.length)el(list,'li','empty','Gösterilecek işlem kaydı yok.');
            }
            select.onchange=()=>{if(valid()){filter=select.value;events();list.scrollTop=0}};
            events();list.scrollTop=pos;
            if(restoreFilter)select.focus({preventScroll:true});
            if(restoreFlag)cap.querySelector('button')?.focus({preventScroll:true});
            if(owns(names,focusKey))box.querySelector('[data-job="'+focusKey+'"] summary')?.focus({preventScroll:true});
            area.scrollTop=scroll;
        }
        async function load(){
            if(!valid()||refresh.disabled)return;
            clearTimeout(timer);refresh.disabled=true;
            const seq=++request;
            try{
                const timeout=new Promise((_,reject)=>{watch=setTimeout(()=>reject(Error('timeout')),16000)});
                const {data,error}=await Promise.race([supabaseClient.rpc('fd_task_center'),timeout]);
                if(!valid()||seq!==request)return;
                if(error||!data||data.companyId!==activeUser.sirketId||!Array.isArray(data.jobs)||!Array.isArray(data.events))throw Error('unavailable');
                clearTimeout(expiry);snapshot=data;
                const age=Date.parse(data.serverAt)-Date.parse(data.checkedAt);
                const offline=data.offline!==false||!Number.isFinite(age)||age>900000;
                status(offline);render();
                if(!offline)expiry=setTimeout(()=>{if(valid()&&snapshot===data)status(true)},900001-Math.max(age,0));
            }catch(_){
                if(!valid()||seq!==request)return;
                snapshot=null;layout.replaceChildren();host.textContent=str(activeUser.sirketAdi);
                notice.dataset.tone='bad';notice.textContent='Görev bilgileri alınamadı. Bağlantınızı ve erişim yetkinizi kontrol edip Yenile’ye basın.';
            }finally{
                clearTimeout(watch);
                if(valid()&&seq===request){refresh.disabled=false;schedule()}
            }
        }
        close.onclick=dispose;refresh.onclick=load;
        d.onclose=dispose;
        window.addEventListener('pagehide',dispose);
        document.addEventListener('visibilitychange',visibility);
        d.showModal();load();
    }
})();
