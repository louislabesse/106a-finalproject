import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, runTransaction, Timestamp, doc, collection, getDoc, onSnapshot, setDoc, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { getStorage, ref, uploadBytesResumable, getBlob, deleteObject } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js';
export async function connect(config,callbacks){
  if(!config.apiKey||!config.projectId||!config.authDomain||!config.storageBucket||!config.appId)throw Error('Complete firebase-config.js first.');
  const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app),storage=getStorage(app);let current=null,stops=[],generation=0;
  const stop=()=>{stops.forEach(f=>f());stops=[];current=null;};
  const time=d=>d?.toMillis?.()??null;
  const requireEditor=()=>{if(!current||current.role!=='editor'||!auth.currentUser)throw Error('An authorized editor account is required.');return auth.currentUser.uid;};
  const fail=e=>{callbacks.onError('Cloud operation failed: '+e.message);};
  // Public task listener is independent of Google authentication.
  onSnapshot(collection(db,'tasks'),s=>{const data={};s.forEach(d=>{const v=d.data();data[d.id]={done:v.done,name:v.name,recordedBy:v.recordedBy??v.name,time:time(v.updatedAt)};});callbacks.onTasks(data);},e=>callbacks.onTaskError('Checklist sync failed: '+e.message));
  onAuthStateChanged(auth,async user=>{
    const seq=++generation;stop();callbacks.onLogs([]);
    if(!user){callbacks.onStatus(null,'Public checklist · view live progress without signing in. Sign in to edit tasks or access private updates.');return;}
    callbacks.onStatus(null,'Checking account authorization…');
    try{
      if(!user.email||!user.emailVerified)throw Error('A verified Google email is required.');
      const membership=doc(db,'members',user.email),snap=await getDoc(membership);
      if(seq!==generation)return;
      if(!snap.exists()||!['editor','viewer'].includes(snap.data().role)||!snap.data().firstName)throw Error('Your email is not authorized. Ask the project administrator to add you.');
      current={...snap.data(),uid:user.uid};callbacks.onStatus(current,'Cloud connected · shared updates synchronize automatically. '+(current.role==='viewer'?'Read-only access.':'Times shown in Pacific Time.'));
      stops.push(onSnapshot(query(collection(db,'updates'),orderBy('createdAt','desc')),s=>{if(seq===generation)callbacks.onLogs(s.docs.map(d=>{const v=d.data();return {...v,id:d.id,time:time(v.performedAt)??time(v.createdAt)??Date.now()};}));},fail));
      stops.push(onSnapshot(membership,s=>{if(!s.exists()||s.data().role!==current?.role||s.data().firstName!==current?.firstName){signOut(auth).catch(fail);}},fail));
    }catch(e){if(seq!==generation)return;callbacks.onStatus(null,e.message,true);}
  });
  async function change(old,patch){
    requireEditor();
    const r=doc(db,'updates',old.id);
    await runTransaction(db,async tx=>{
      const snap=await tx.get(r);
      if(!snap.exists()||!['createdAt','editedAt'].every(k=>(snap.data()[k]?.isEqual(old[k])??(old[k]==null))))throw Error('Entry changed. Reopen it before saving.');
      if(patch)tx.update(r,patch);else tx.delete(r);
    });
    const paths=old.files.filter(f=>!patch?.files.some(g=>g.path===f.path)).flatMap(f=>[f.path,f.thumbnailPath]).filter(p=>p&&p.startsWith('uploads/'+old.uid+'/'+old.id+'/')&&!p.includes('..'));
    const result=await Promise.allSettled(paths.map(p=>deleteObject(ref(storage,p))));
    if(result.some(r=>r.status==='rejected'&&r.reason.code!=='storage/object-not-found'))callbacks.onError('Entry saved or removed, but some Storage files need manual cleanup.');
  }
  return {
    remove:old=>change(old,null),
    login:()=>signInWithPopup(auth,new GoogleAuthProvider()),logout:()=>signOut(auth),signedIn:()=>!!auth.currentUser,
    writeTask:async(id,done,name)=>{const uid=requireEditor();await setDoc(doc(db,'tasks',id),{done,name,uid,recordedBy:current.firstName,updatedAt:serverTimestamp()});},
    publish:async(data,files,thumbs,onProgress,old)=>{
      const uid=requireEditor(), recorder=current.firstName, seq=generation;
      const uploaded=[], entries=new Array(files.length), sizes=files.map((f,i)=>f.size+(thumbs[i]?.size||0));
      const sent=files.map(()=>0), total=sizes.reduce((a,b)=>a+b,0);
      let next=0, failure=null;
      const report=()=>onProgress(total?100*sent.reduce((a,b)=>a+b,0)/total:100,sent.map((n,i)=>100*n/sizes[i]));
      const checkSession=()=>{if(seq!==generation||requireEditor()!==uid)throw Error('Account changed during upload.');};
      const upload=async(path,blob,i,offset)=>{
        checkSession(); const r=ref(storage,path); uploaded.push(r);
        const transfer=uploadBytesResumable(r,blob,{contentType:blob.type});
        await new Promise((resolve,reject)=>transfer.on('state_changed',snap=>{sent[i]=offset+snap.bytesTransferred;report();},reject,resolve));
        sent[i]=offset+blob.size;report();
      };
      async function worker(){
        while(!failure&&next<files.length){const i=next++,f=files[i],path=`uploads/${old?.uid||uid}/${data.id}/${crypto.randomUUID()}`,thumb=thumbs[i];
          try{await upload(path,f,i,0); const entry={path,name:f.name,type:f.type,size:f.size};
            if(thumb){await upload(path+'-thumb',thumb,i,f.size);entry.thumbnailPath=path+'-thumb';}
            entries[i]=entry;
          }catch(e){failure=e;}
        }
      }
      try{
        await Promise.all(Array.from({length:Math.min(3,files.length)},worker));
        if(failure)throw failure;checkSession();
        const {id,files:unused,...fields}=data;
        fields.performedAt=fields.performedAt==null?serverTimestamp():Timestamp.fromMillis(fields.performedAt);
        fields.files=[...unused,...entries];
        if(old)await change(old,{...fields,editedAt:serverTimestamp(),editedBy:uid});
        else await setDoc(doc(db,'updates',id),{...fields,uid,recordedBy:recorder,createdAt:serverTimestamp()});
        onProgress(100,files.map(()=>100));
      }catch(e){await Promise.allSettled(uploaded.map(r=>deleteObject(r)));throw e;}
    },
    getFile:path=>getBlob(ref(storage,path),50*1024*1024)
  };
}
