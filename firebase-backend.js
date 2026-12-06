import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, doc, collection, getDoc, onSnapshot, setDoc, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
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
    try{
      if(!user.email||!user.emailVerified)throw Error('A verified Google email is required.');
      const membership=doc(db,'members',user.email),snap=await getDoc(membership);
      if(seq!==generation)return;
      if(!snap.exists()||!['editor','viewer'].includes(snap.data().role)||!snap.data().firstName)throw Error('Your email is not authorized. Ask the project administrator to add you.');
      current=snap.data();callbacks.onStatus(current,'Cloud connected · shared updates synchronize automatically. '+(current.role==='viewer'?'Read-only access.':'Times shown in Pacific Time.'));
      stops.push(onSnapshot(query(collection(db,'updates'),orderBy('createdAt','desc')),s=>{if(seq===generation)callbacks.onLogs(s.docs.map(d=>{const v=d.data();return {...v,id:d.id,time:time(v.createdAt)};}));},fail));
      stops.push(onSnapshot(membership,s=>{if(!s.exists()||s.data().role!==current?.role||s.data().firstName!==current?.firstName){signOut(auth).catch(fail);}},fail));
    }catch(e){if(seq!==generation)return;callbacks.onStatus(null,e.message,true);}
  });
  return {
    login:()=>signInWithPopup(auth,new GoogleAuthProvider()),logout:()=>signOut(auth),signedIn:()=>!!auth.currentUser,
    writeTask:async(id,done,name)=>{const uid=requireEditor();await setDoc(doc(db,'tasks',id),{done,name,uid,recordedBy:current.firstName,updatedAt:serverTimestamp()});},
    publish:async(data,files,onProgress)=>{
      const uid=requireEditor(),uploaded=[],total=files.reduce((s,f)=>s+f.size,0);let bytes=0;
      try{for(let i=0;i<files.length;i++){const f=files[i],path=`uploads/${uid}/${data.id}/${i}`,r=ref(storage,path);const transfer=uploadBytesResumable(r,f,{contentType:f.type});await new Promise((resolve,reject)=>transfer.on('state_changed',s=>onProgress(total?100*(bytes+s.bytesTransferred)/total:100),reject,resolve));uploaded.push(r);bytes+=f.size;data.files.push({path,name:f.name,type:f.type,size:f.size});}const {id,...fields}=data;await setDoc(doc(db,'updates',id),{...fields,uid,createdAt:serverTimestamp()});onProgress(100);}catch(e){await Promise.allSettled(uploaded.map(r=>deleteObject(r)));throw e;}
    },
    getFile:path=>getBlob(ref(storage,path),50*1024*1024)
  };
}
