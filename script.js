/* UI + local demonstration. Cloud adapter is imported only after configuration. */
(() => {
'use strict';
const P=window.PROJECT, settings=window.FIREBASE_SETTINGS, $=id=>document.getElementById(id), tasks=P.packages.flatMap(w=>w.tasks.map(t=>({...t,wp:w.id}))), byTask=new Map(tasks.map(t=>[t.id,t])), byWP=new Map(P.packages.map(w=>[w.id,w]));
const localKey='foundry-workspace-v1', cloud=!!settings.enabled; let states={},logs=[],adapter=null,profile=null,ready=!cloud,selected=[],pendingTask=null,busy=false,mediaURL=null,taskFeed=cloud?'loading':'local';
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
const put=(id,children)=>$(id).replaceChildren(...children);const empty=txt=>make('div','empty',txt);const btn=(txt,fn,cls='button small secondary')=>{const b=make('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
const escapeTime=v=>{if(!v)return 'Timestamp pending';const d=new Date(v);return Number.isNaN(d.getTime())?'Timestamp unavailable':new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',dateStyle:'medium',timeStyle:'short'}).format(d)+' PT';};
const day=v=>new Date(v+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const norm=s=>s.trim().normalize('NFC').toLocaleLowerCase('en-US');
const toast=msg=>{const el=$('toast');el.textContent=msg;clearTimeout(toast.t);toast.t=setTimeout(()=>el.textContent='',4500);};
const writable=()=>ready&&(!cloud||profile?.role==='editor');
const canRead=()=>!cloud||ready;
const setNotice=(msg,error=false)=>{$('notice').textContent=msg;$('notice').classList.toggle('error',error);};
function status(t){const s=states[t.id];return s?(s.done?'done':'pending'):(t.initial||'pending');}
function completion(t){return status(t)==='done';}
function taskAttribution(s){const recorded=s.recordedBy;const action=s.done?'Completed by ':(recorded&&recorded!==s.name?'Reopened for ':'Reopened by ');return action+s.name+(recorded?' · Recorded by '+recorded:'');}
function meta(t){const s=states[t.id];const text=s?taskAttribution(s)+' · '+escapeTime(s.time):t.initial==='done'?'Reported complete '+(t.approx?'by ':'on ')+day(t.date)+' · individual author / time not recorded':t.initial==='active'?'Reported in progress in latest update':'Not completed';return text+(t.note?' · '+t.note:'');}
function ratio(w){return w.tasks.filter(completion).length/w.tasks.length;}
function navigate(){document.querySelectorAll('video').forEach(v=>v.pause());let id=location.hash.slice(1)||'overview';id=({schedule:'dashboard',gallery:'files'})[id]||id;if(!document.getElementById(id)?.classList.contains('page'))id='overview';document.querySelectorAll('.page').forEach(x=>x.hidden=x.id!==id);document.querySelectorAll('#nav a').forEach(a=>{const active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});document.body.classList.toggle('reading',$(id).classList.contains('report'));$('notice').hidden=$(id).classList.contains('report');$('crumb').textContent=document.querySelector('#nav a[href="#'+id+'"]').textContent.trim().replace(/^\S+\s/,'');document.querySelector('.sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false');window.scrollTo(0,0);}
window.addEventListener('hashchange',navigate);$('menu').onclick=()=>{const v=document.querySelector('.sidebar').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(v));};
function photo(el,path,label){el.hidden=true;const img=new Image();img.alt=label;img.loading='lazy';img.onload=()=>{el.hidden=false;el.append(img)};img.onerror=()=>{};img.src=path;}
function renderStatic(){put('team-grid',P.team.map((m,i)=>{const el=make('article','team-card');el.append(make('div','avatar'+(i>3?' supervisor':''),m.initials),make('h2','',m.name),make('p','',m.role),make('p','muted',m.org),make('p','bio',m.bio||''));return el;}));document.querySelectorAll('[data-image]').forEach(el=>photo(el,el.dataset.image,el.dataset.label));for(const m of P.team){const n=m.name.split(' ')[0];$('author-filter').add(new Option(n,n));$('upload-name').add(new Option(n,n));}for(const w of P.packages){$('category-filter').add(new Option(w.title,w.id));$('upload-category').add(new Option(w.title,w.id));}updateRelated();}
function renderDashboard(){const n=tasks.filter(completion).length,pct=Math.round(n/tasks.length*100);$('pct').textContent=pct+'%';$('count').textContent=n+' / '+tasks.length;$('overall-bar').style.width=pct+'%';$('update-count').textContent=canRead()?logs.length:'—';put('wp-summary',P.packages.map(w=>{const row=make('div','wp-row'),p=make('div','progress'),i=make('i');i.style.width=Math.round(ratio(w)*100)+'%';p.append(i);row.append(make('b','',w.id.toUpperCase()+' · '+w.title),make('span','',w.tasks.filter(completion).length+'/'+w.tasks.length),p);return row;}));const recent=[...Object.entries(states).filter(([id])=>byTask.has(id)).map(([id,s])=>({title:(s.done?'✓ ':'↺ ')+byTask.get(id).title,name:taskAttribution(s),time:s.time})),...logs.map(l=>({title:l.title,name:logAttribution(l),time:l.time}))].sort((a,b)=>(b.time||0)-(a.time||0)).slice(0,5);put('recent',recent.length?recent.map(r=>{const a=make('div','activity');a.append(make('strong','',r.title),make('small','',r.name+' · '+escapeTime(r.time)));return a;}):[empty(canRead()?'No new updates yet. Historical completions are recorded in the task tracker.':'No checklist activity yet. Sign in to view private engineering updates.')]);}
function renderTasks(){const filter=$('task-filter').value;let shown=0;const groups=P.packages.map(w=>{const subset=w.tasks.filter(t=>filter==='all'||(filter==='done'?completion(t):!completion(t)));if(!subset.length)return null;shown+=subset.length;const el=make('article','panel task-group'),head=make('div','task-heading');head.append(make('h2','',w.id.toUpperCase()+' / '+w.title),make('span','pill',w.tasks.filter(completion).length+' / '+w.tasks.length));el.append(head);for(const t of subset){const s=status(t),row=make('div','task-row'+(s==='done'?' complete':'')),box=make('input'),body=make('div','task-main');box.type='checkbox';box.checked=s==='done';box.disabled=!writable();box.setAttribute('aria-label',(s==='done'?'Reopen ':'Complete ')+t.title);box.addEventListener('change',()=>{box.checked=completion(t);openTask(t);});body.append(make('strong','',t.title),make('small',s==='done'?'complete-meta':'',meta(t)));row.append(box,body,make('span','tag '+s,s==='done'?'✓ Completed':s==='active'?'In progress':'Pending'));el.append(row);}return el;}).filter(Boolean);put('task-list',groups.length?groups:[empty('No matching tasks.')]);$('task-total').textContent=shown+' tasks shown'+(taskFeed==='loading'?' · Loading live checklist…':taskFeed==='error'?' · Live sync unavailable; shown status may be outdated':cloud&&!ready?' · Public read-only view':'');}
function renderSchedule(){const start=Date.parse(P.planStart),end=Date.parse(P.planEnd),days=Math.round((end-start)/864e5)+1,offset=v=>(Date.parse(v)-start)/864e5;const g=make('div','gantt');g.style.setProperty('--day-width',(100/days)+'%');const dates=make('div','gantt-dates');for(const v of [P.planStart,'2026-11-25','2026-11-30','2026-12-05','2026-12-11',P.planEnd]){const x=make('span','',day(v));x.style.left=(offset(v)+0.5)/days*100+'%';if(v===P.planEnd)x.style.transform='translateX(-100%)';if(P.milestones.some(m=>m.deadline&&m.date===v)){x.style.fontWeight='800';x.style.color='#8a5a12';x.title='Confirmed submission deadline';}dates.append(x);}g.append(make('div','gantt-label','Work package'),dates);for(const w of P.packages){const track=make('div','gantt-track'),bar=make('div','gantt-bar'),fill=make('i');bar.style.left=offset(w.start)/days*100+'%';bar.style.width=(offset(w.end)-offset(w.start)+1)/days*100+'%';fill.style.width=ratio(w)*100+'%';bar.append(fill,make('span','',Math.round(ratio(w)*100)+'%'));track.append(bar);for(const m of P.milestones.filter(m=>m.deadline)){const line=make('span');line.style.cssText='position:absolute;top:0;bottom:0;border-left:2px dashed #a77b21;pointer-events:none;z-index:2';line.style.left=(offset(m.date)+0.5)/days*100+'%';line.title=m.title;track.append(line);}g.append(make('div','gantt-label',w.id.toUpperCase()+' · '+w.title),track);}put('gantt',[g]);put('milestones',P.milestones.map(m=>{const r=make('div','milestone'),done=completion(byTask.get(m.task));r.append(make('time','',(m.approx?'By ':'')+day(m.date)),make('strong','',m.title),make('span','tag '+(done?'done':'pending'),done?'✓ Achieved':m.deadline?'Confirmed deadline':m.planned?'Provisional':'Pending'));return r;}));}
// Private media: bounded, in-memory cache, no public URLs or persistent browser storage.
const blobCache=new Map(),pendingBlobs=new Map(),cardURLs=new Set();let cacheBytes=0,mediaEpoch=0,previewSeq=0,previewFiles=[],previewIndex=0,logRenderKey=null;
const CACHE_LIMIT=64*1024*1024, LEGACY_AUTO_LIMIT=2*1024*1024;
let activeReads=0;const readQueue=[];
function pumpReads(){while(activeReads<4&&readQueue.length){const job=readQueue.shift();activeReads++;Promise.resolve().then(job.run).then(job.resolve,job.reject).finally(()=>{activeReads--;pumpReads();});}}
function queuedRead(run){return new Promise((resolve,reject)=>{readQueue.push({run,resolve,reject});pumpReads();});}
function clearCardURLs(){for(const u of cardURLs)URL.revokeObjectURL(u);cardURLs.clear();thumbObserver?.disconnect();}
function clearMediaCache(){mediaEpoch++;previewSeq++;blobCache.clear();pendingBlobs.clear();cacheBytes=0;clearCardURLs();logRenderKey=null;if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=null;} $('media-content').replaceChildren();}
function readBlob(path){
  if(!canRead())return Promise.reject(Error('Sign in to view files.'));
  if(blobCache.has(path)){const b=blobCache.get(path);blobCache.delete(path);blobCache.set(path,b);return Promise.resolve(b);}
  if(pendingBlobs.has(path))return pendingBlobs.get(path);
  const epoch=mediaEpoch;
  const request=queuedRead(async()=>{if(epoch!==mediaEpoch||!canRead())throw Error('Account changed.');return cloud?adapter.getFile(path):blobOp('readonly',path);}).then(b=>{
    if(epoch!==mediaEpoch||!canRead())throw Error('Account changed.');if(!b)throw Error('File unavailable.');
    if(b.size<=CACHE_LIMIT){while(cacheBytes+b.size>CACHE_LIMIT&&blobCache.size){const k=blobCache.keys().next().value;cacheBytes-=blobCache.get(k).size;blobCache.delete(k);}blobCache.set(path,b);cacheBytes+=b.size;}return b;
  }).finally(()=>{if(pendingBlobs.get(path)===request)pendingBlobs.delete(path);});
  pendingBlobs.set(path,request);return request;
}
async function loadThumb(pic,f){const epoch=mediaEpoch;try{const b=await readBlob(f.thumbnailPath||f.path);if(epoch!==mediaEpoch||!pic.isConnected||!canRead())return;const u=URL.createObjectURL(b);cardURLs.add(u);const im=make('img');im.alt=f.name;im.decoding='async';im.src=u;pic.replaceChildren(im);}catch(e){if(pic.isConnected&&epoch===mediaEpoch)pic.replaceChildren(make('span','','Preview available on click'));}}
const thumbJobs=new WeakMap();
const thumbObserver=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){thumbObserver.unobserve(e.target);const f=thumbJobs.get(e.target);if(f)loadThumb(e.target,f);}},{rootMargin:'150px'});
function logAttribution(l){return l.recordedBy&&l.recordedBy!==l.name?l.name+' · Uploaded by '+l.recordedBy:l.name;}
function fileCard(f,l){
  const el=make('article','file-card'),pic=make('button','media-placeholder media-preview'),body=make('div','file-body'),actions=make('div','file-actions');pic.type='button';pic.setAttribute('aria-label','Preview '+f.name);pic.onclick=()=>openPreview(f,l);
  const image=f.type.startsWith('image/');pic.append(make('span','',image?'IMAGE':f.type.startsWith('video/')?'▶ VIDEO':'PDF DOCUMENT'));
  if(image&&(f.thumbnailPath||f.size<=LEGACY_AUTO_LIMIT)){thumbJobs.set(pic,f);if(thumbObserver)thumbObserver.observe(pic);else queueMicrotask(()=>loadThumb(pic,f));}
  body.append(make('h3','',f.name),make('small','',logAttribution(l)+' · '+escapeTime(l.time)),make('small','',(f.drive?'Google Drive':(f.size/1024/1024).toFixed(2)+' MB')+' · '+(byWP.get(l.category)?.title||l.category)));actions.append(btn('Preview',()=>openPreview(f,l)),f.drive?btn('Open in Drive',()=>window.open(f.drive,'_blank','noopener')):btn('Download',()=>downloadOriginal(f)));body.append(actions);el.append(pic,body);return el;
}
function renderLogs(){logs.sort((a,b)=>b.time-a.time);const key=JSON.stringify([canRead(),profile,logs,$('author-filter').value,$('category-filter').value,$('file-filter').value]);if(key===logRenderKey)return;logRenderKey=key;clearCardURLs();
 document.querySelectorAll('.linked-photo').forEach(el=>el.remove());
 if(canRead())document.querySelectorAll('[data-image]').forEach((slot,i)=>{
   const l=logs.find(l=>[['wp1','wp6','wp7'],['wp3','wp5'],['wp4']][i]?.includes(l.category)&&l.files.some(f=>f.type.startsWith('image/')));
   if(!l)return;
   const card=fileCard(l.files.find(f=>f.type.startsWith('image/')),l);
   card.classList.add('linked-photo');card.querySelector('h3').textContent=l.title;slot.after(card);
 });
 if(!canRead()){put('logs',[empty('Sign in with an authorized account to see shared updates.')]);put('file-list',[empty('Sign in to view shared files.')]);return;}const author=$('author-filter').value,category=$('category-filter').value,type=$('file-filter').value;const filtered=logs.filter(l=>(author==='all'||norm(l.name)===norm(author))&&(category==='all'||category===l.category));put('logs',filtered.length?filtered.map(l=>{const el=make('article','log-card'),head=make('div','log-head'),info=make('div'),grid=make('div','file-grid');info.append(make('strong','','Contributed by '+l.name),make('small','',(l.recordedBy?'Uploaded by '+l.recordedBy+' · ':'')+escapeTime(l.time)));head.append(make('div','avatar',l.name.slice(0,2).toUpperCase()),info);el.append(head,make('span','tag',byWP.get(l.category)?.title||l.category),make('h2','',l.title),make('p','description',l.description));if(l.taskId)el.append(make('p','muted','Related task: '+(byTask.get(l.taskId)?.title||l.taskId)));if(manage(l)){const tools=make('div','file-actions');tools.append(btn('Edit',()=>edit(l)),btn('Delete',()=>removeLog(l)));el.append(tools);}
for(const f of media(l))grid.append(fileCard(f,l));if(grid.children.length)el.append(grid);return el;}):[empty('No engineering updates match these filters. Publish one from Upload.')]);const files=logs.flatMap(l=>media(l).filter(f=>type==='all'||f.type.startsWith(type+'/')).map(f=>fileCard(f,l)));put('file-list',files.length?files:[empty('No uploaded files match this filter.')]);}
function render(){logs.sort((a,b)=>b.time-a.time);renderDashboard();renderTasks();renderSchedule();renderLogs();$('publish').disabled=!writable()||busy;}
function openTask(t){if(!writable())return;pendingTask={t,done:!completion(t)};$('task-dialog-title').textContent=pendingTask.done?'Complete task':'Reopen task';$('task-dialog-text').textContent=t.title+(cloud?' — Enter the first name of the team member '+(pendingTask.done?'who completed this task':'for whom you are reopening this task')+'. Your signed-in name will be recorded automatically.':'');$('task-name').value='';$('task-error').textContent='';$('task-dialog').showModal();$('task-name').focus();}
$('task-cancel').onclick=()=>$('task-dialog').close();$('task-dialog').addEventListener('close',()=>{pendingTask=null;});
function checkTaskName(s){const name=s.trim();if(!name||name.length>40)throw Error('Enter a valid first name.');if(!cloud)return name;const allowed=P.team.map(m=>m.name.split(' ')[0]);const canonical=allowed.find(n=>norm(n)===norm(name));if(!canonical)throw Error('Enter a team member’s first name: '+allowed.join(', ')+'.');return canonical;}
$('task-form').onsubmit=async e=>{e.preventDefault();if(!pendingTask||!writable())return;const action=pendingTask;$('task-confirm').disabled=true;try{const name=checkTaskName($('task-name').value);if(cloud){await adapter.writeTask(action.t.id,action.done,name);}else{loadLocal();states[action.t.id]={done:action.done,name,time:Date.now()};saveLocal();render();}$('task-dialog').close();toast(action.done?'Task completed.':'Task reopened.');}catch(err){$('task-error').textContent=err.message;}finally{$('task-confirm').disabled=false;}};
function updateRelated(){const select=$('upload-task'),old=select.value;select.replaceChildren(new Option('None',''));for(const t of tasks.filter(t=>t.wp===$('upload-category').value))select.add(new Option(t.title,t.id));if([...select.options].some(o=>o.value===old))select.value=old;}
$('upload-category').onchange=updateRelated;for(const id of ['task-filter','author-filter','category-filter','file-filter'])$(id).onchange=render;
const validTypes=new Set(['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm','video/quicktime','application/pdf']);const maxSize=50*1024*1024;
function selectFiles(list){if(busy)return;selected=Array.from(list);showUploadFiles();}
function showUploadFiles(percent=[]){const el=$('selected-files');el.replaceChildren(...(selected.length?selected.map((f,i)=>{const row=make('div','upload-file-row'),label=make('span','',f.name+' ('+(f.size/1024/1024).toFixed(2)+' MB)');row.append(label);if(percent[i]!==undefined){const bar=make('progress');bar.max=100;bar.value=percent[i];bar.setAttribute('aria-label',f.name+' progress');row.append(bar,make('span','',Math.round(percent[i])+'%'));}return row;}):[make('span','','No files selected')]));}
async function makeThumbnail(file){
  if(!file.type.startsWith('image/'))return null;let image,url;
  try{url=URL.createObjectURL(file);image=new Image();image.src=url;await image.decode();const w=image.naturalWidth,h=image.naturalHeight;if(!w||!h)return null;const scale=Math.min(1,1000/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.82));return blob?.type==='image/webp'&&blob.size<=1024*1024&&blob.size<file.size?blob:null;
  }catch(e){return null;}finally{if(url)URL.revokeObjectURL(url);}
}
$('attachments').onchange=e=>selectFiles(e.target.files);for(const event of ['dragover','dragleave','drop'])$('drop-zone').addEventListener(event,e=>{e.preventDefault();$('drop-zone').classList.toggle('dragging',event==='dragover');if(event==='drop')selectFiles(e.dataTransfer.files);});
function randomId(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
function openDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open('foundry-demo-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('blobs');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function blobOp(mode,key,value){const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('blobs',mode),s=tx.objectStore('blobs'),q=mode==='readonly'?s.get(key):s.put(value,key);tx.oncomplete=()=>resolve(q.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
let editing=null,kept=[];
function driveLink(raw){
 const u=new URL(raw.trim()),id=u.pathname.match(/^\/file\/d\/([\w-]+)(?:\/|$)/)?.[1]||u.searchParams.get('id');
 if(u.protocol!=='https:'||u.hostname!=='drive.google.com'||!id||!/^[-\w]{8,}$/.test(id))throw Error('Use a Google Drive video file link.');
 const key=u.searchParams.get('resourcekey');
 return 'https://drive.google.com/file/d/'+id+'/view'+(key?'?resourcekey='+encodeURIComponent(key):'');
}
function media(l){
 const items=[...(l.files||[])];
 for(const raw of l.driveLinks||[])try{const drive=driveLink(raw);items.push({drive,path:drive,name:l.title+' · Video '+(items.length-(l.files||[]).length+1),type:'video/drive'});}catch{}
 return items;
}
function pacific(ms){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(ms).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute;
}
function workTime(){
 const value=$('work-time').value;if(!value)return null;
 if(editing&&value===pacific(editing.time))return editing.time;
 for(const offset of ['-07:00','-08:00']){const t=Date.parse(value+offset);if(Number.isFinite(t)&&pacific(t)===value)return t;}
 throw Error('Select a valid Pacific time.');
}
function manage(l){return writable()&&(!cloud||profile.uid===l.uid||profile.canDeleteUploads===true);}
function retained(){
 put('retained',kept.map((f,i)=>btn('Remove · '+f.name,()=>{if(!busy){kept.splice(i,1);retained();}})));
}
function resetForm(){
 editing=null;kept=[];retained();$('upload-form').reset();selected=[];showUploadFiles();updateRelated();
 $('cancel-edit').hidden=true;$('publish').textContent='Publish project update →';$('upload-status').textContent='';
 if(profile)$('upload-name').value=profile.firstName;
}
$('cancel-edit').onclick=()=>{if(!busy){resetForm();location.hash='logbook';}};
function edit(l){
 if(busy||!manage(l))return;resetForm();editing=l;kept=[...l.files];retained();
 for(const k of ['name','title','description','category'])$('upload-'+k).value=l[k];
 updateRelated();$('upload-task').value=l.taskId||'';$('drive-links').value=(l.driveLinks||[]).join('\n');
 $('work-time').value=pacific(l.time);$('cancel-edit').hidden=false;$('publish').textContent='Save changes';
 location.hash='upload';
}
async function removeLog(l){
 if(busy||!manage(l)||!confirm('Delete “'+l.title+'” and its uploaded files? Drive originals stay in Drive.'))return;
 try{busy=true;if(cloud)await adapter.remove(l);else{loadLocal();logs=logs.filter(x=>x.id!==l.id);saveLocal();}
 if(editing?.id===l.id)resetForm();toast('Entry deleted.');}catch(e){toast(e.message);}finally{busy=false;render();}
}
$('upload-form').onsubmit=async e=>{
  e.preventDefault();if(!writable()||busy)return;const feedback=$('upload-status'),progress=$('upload-progress');feedback.className='';feedback.textContent='';
  try{const name=checkTaskName($('upload-name').value),title=$('upload-title').value.trim(),description=$('upload-description').value.trim();if(!title||!description)throw Error('Title and description are required.');if(selected.length>20||selected.some(f=>!validTypes.has(f.type)||f.size>maxSize||f.size===0))throw Error('Choose up to 20 supported nonempty files, no more than 50 MB each.');
    const performedAt=workTime(),driveLinks=[...new Set($('drive-links').value.split(/\s+/).filter(Boolean).map(driveLink))];
    if(kept.length+selected.length>20||driveLinks.length>10)throw Error('Maximum 20 uploaded files and 10 Drive links.');
    const epoch=mediaEpoch;busy=true;render();$('attachments').disabled=true;progress.hidden=false;progress.value=0;
    const data={id:editing?.id||randomId(),performedAt,driveLinks,name,title,description,category:$('upload-category').value,taskId:$('upload-task').value,files:[...kept]},files=[...selected],thumbs=[];
    for(let i=0;i<files.length;i++){feedback.textContent=`Preparing previews (${i+1}/${files.length})…`;thumbs.push(await makeThumbnail(files[i]));if(epoch!==mediaEpoch||!writable())throw Error('Account changed.');}
    feedback.textContent='Uploading original files and previews…';showUploadFiles(files.map(()=>0));
    if(cloud){await adapter.publish(data,files,thumbs,(pct,perFile)=>{progress.value=pct;showUploadFiles(perFile);},editing);}
    else{for(let i=0;i<files.length;i++){const f=files[i],path=data.id+'/'+randomId(),entry={path,name:f.name,type:f.type,size:f.size};await blobOp('readwrite',path,f);if(thumbs[i]){await blobOp('readwrite',path+'-thumb',thumbs[i]);entry.thumbnailPath=path+'-thumb';}data.files.push(entry);progress.value=(i+1)/files.length*100;showUploadFiles(files.map((_,j)=>j<=i?100:0));}loadLocal();logs=logs.filter(l=>l.id!==data.id);logs.unshift({...data,time:performedAt??Date.now()});saveLocal();}
    progress.value=100;resetForm();location.hash='logbook';selected=[];showUploadFiles();updateRelated();if(profile)$('upload-name').value=profile.firstName;feedback.className='success-text';feedback.textContent='Published successfully. Open the Engineering logbook to view your update.';toast('Project update published.');
  }catch(err){feedback.className='error-text';feedback.textContent=err.message||String(err);}finally{busy=false;$('attachments').disabled=false;render();}
};
function openPreview(f,l){previewFiles=media(l);previewIndex=Math.max(0,previewFiles.findIndex(x=>x.path===f.path));showMedia(previewFiles[previewIndex]);}
function updateMediaNav(){$('media-prev').disabled=previewIndex<=0;$('media-next').disabled=previewIndex>=previewFiles.length-1;$('media-position').textContent=(previewIndex+1)+' / '+previewFiles.length;}
function releasePreview(){if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=null;}}
async function downloadOriginal(f){const epoch=mediaEpoch;try{toast('Loading original…');const b=await readBlob(f.path);if(epoch!==mediaEpoch||!canRead())return;const u=URL.createObjectURL(b),a=make('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}catch(e){toast(e.message);}}
async function showMedia(f,full=false){
  const dialog=$('media-dialog'),content=$('media-content'),seq=++previewSeq,epoch=mediaEpoch;releasePreview();$('media-title').textContent=f.name;content.replaceChildren(make('p','muted','Loading file…'));if(!dialog.open)dialog.showModal();updateMediaNav();
  if(f.drive){
    const frame=make('iframe');frame.src=f.drive.replace('/view','/preview');frame.title=f.name;frame.allowFullscreen=true;
    frame.style.cssText='width:100%;height:min(55vh,55vw);border:0';
    const box=make('div');box.style.width='100%';box.append(frame,btn('Open in Drive',()=>window.open(f.drive,'_blank','noopener')));content.replaceChildren(box);return;
  }
  const reduced=!full&&f.type.startsWith('image/')&&!!f.thumbnailPath;
  try{let blob;try{blob=await readBlob(reduced?f.thumbnailPath:f.path);}catch(e){if(!reduced||epoch!==mediaEpoch)throw e;blob=await readBlob(f.path);full=true;}if(!dialog.open||seq!==previewSeq||epoch!==mediaEpoch||!canRead())return;mediaURL=URL.createObjectURL(blob);let el;
    if(f.type.startsWith('image/')){el=make('img');el.alt=f.name;el.src=mediaURL;}else if(f.type.startsWith('video/')){el=make('video');el.controls=true;el.playsInline=true;el.src=mediaURL;}else{el=make('a','button','Open PDF in new tab');el.href=mediaURL;el.target='_blank';el.rel='noopener';}
    content.replaceChildren(el);const actions=make('div','file-actions');if(reduced&&!full)actions.append(btn('Full resolution',()=>showMedia(f,true)));actions.append(btn('Download original',()=>downloadOriginal(f)));content.append(actions);
  }catch(err){if(seq===previewSeq&&epoch===mediaEpoch)content.replaceChildren(make('p','error-text',err.message));}
}
$('media-prev').onclick=()=>{if(previewIndex>0)showMedia(previewFiles[--previewIndex]);};$('media-next').onclick=()=>{if(previewIndex<previewFiles.length-1)showMedia(previewFiles[++previewIndex]);};
$('media-close').onclick=()=>$('media-dialog').close();$('media-dialog').addEventListener('close',()=>{previewSeq++;releasePreview();$('media-content').replaceChildren();previewFiles=[];});
function loadLocal(){try{const d=JSON.parse(localStorage.getItem(localKey)||'{}');states=d.states||{};logs=d.logs||[];}catch{states={};logs=[];}}
function saveLocal(){localStorage.setItem(localKey,JSON.stringify({states,logs}));}
window.addEventListener('storage',e=>{if(!cloud&&e.key===localKey){loadLocal();render();}});
function cloudStatus(p,message,error=false){profile=p;ready=!!p;if(!ready){resetForm();clearMediaCache();logs=[];if($('task-dialog').open)$('task-dialog').close();if($('media-dialog').open)$('media-dialog').close();}$('connection').textContent=p?'Connected · '+p.firstName:'Public · read only';$('connection').classList.toggle('online',!!p);$('login').hidden=!!p||!adapter;$('logout').hidden=!p&&!adapter?.signedIn();setNotice(message,error);if(p)$('upload-name').value=p.firstName;$('upload-attribution').textContent=p?'Uploaded by '+p.firstName+' (recorded automatically)':'Sign in to publish.';render();}
async function start(){renderStatic();navigate();if(!cloud){loadLocal();render();return;}render();setNotice('Connecting to Firebase…');$('connection').textContent='Connecting';try{const mod=await import('./firebase-backend.js');adapter=await mod.connect(settings.config,{onStatus:cloudStatus,onTasks:s=>{states=s;taskFeed='live';render();},onTaskError:msg=>{taskFeed='error';render();setNotice(msg,true);},onLogs:l=>{logs=l;render();},onError:msg=>setNotice(msg,true)});$('login').onclick=()=>adapter.login().catch(e=>setNotice(e.message,true));$('logout').onclick=()=>adapter.logout().catch(e=>setNotice(e.message,true));$('login').hidden=!!profile;}catch(err){setNotice('Firebase initialization failed: '+err.message,true);$('connection').textContent='Cloud unavailable';}}
start();
})();
