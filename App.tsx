import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import Dexie from 'dexie'
import {useLiveQuery} from 'dexie-react-hooks'
import {LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {DAYS} from './program'
import './style.css'
const db:any=new Dexie('liftlog')
db.version(1).stores({sessions:'id,date',cardio:'id,date',routine:'id'})
const iso=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const NAMES=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const sets=(n:number,name:string)=>Array.from({length:n},(_,i)=>/per (leg|side)|Split Squat/.test(name)?[{side:'L'},{side:'R'}]:[{}]).flat().map((s:any)=>({w:'',r:'',rpe:'',done:false,...s}))
const make=(e:any)=>({...e,name:e.name,skipped:false,note:'',sets:sets(e.n,e.name+e.target)})
const label=(e:any)=>e.useSub?`${e.name} → ${e.sub}`:e.name
const prevOf=(all:any[],name:string,date:string)=>[...all].reverse().filter(s=>s.date<date).flatMap(s=>s.exercises.map((e:any)=>({...e,date:s.date}))).find(e=>label(e)===name&&e.sets.some((x:any)=>x.done))
const done=(e:any)=>e.sets.filter((s:any)=>s.done)
const top=(e:any)=>Math.max(0,...done(e).map((s:any)=>+s.w||0))
const reps=(e:any)=>done(e).reduce((a:number,s:any)=>a+(+s.r||0),0)
const volume=(e:any)=>done(e).reduce((a:number,s:any)=>a+Math.max(0,+s.w||0)*(+s.r||0),0)
const e1rm=(e:any)=>Math.round(Math.max(0,...done(e).filter((s:any)=>+s.r<=12).map((s:any)=>(+s.w||0)*(1+(+s.r)/30))))

function Workout({all,routine,rest}:any){
 const today=iso(),[day,setDay]=useState(new Date().getDay()),[custom,setCustom]=useState('')
 const d=DAYS[day],id=`${today}:${day}`
 const s=all.find((x:any)=>x.id===id)
 const base=()=>({id,date:today,day,status:'in progress',exercises:[...d.ex,...routine.filter((r:any)=>r.day===day)].map(make)})
 const view=s||base()
 const save=(f:(c:any)=>void)=>db.transaction('rw',db.sessions,async()=>{const c=await db.sessions.get(id)||base();f(c);await db.sessions.put(c)})
 const add=async()=>{const name=custom.trim();if(!name)return;const e={name,n:3,target:'',rpe:'',rest:90,sub:''}
  const keep=confirm('Add to your weekly routine for this day too? Cancel = today only.')
  if(keep)await db.routine.put({...e,id:`${day}:${name}`,day})
  await save(c=>{if(!c.exercises.some((x:any)=>x.name===name))c.exercises.push(make(e))});setCustom('')}
 return <>
  <div className="grid grid-cols-7 gap-1">{NAMES.map((n,i)=>{const date=new Date();date.setDate(date.getDate()-((date.getDay()+6)%7)+((i+6)%7));const k=iso(date),st=all.find((x:any)=>x.id===`${k}:${i}`)?.status
   return <button key={n} style={{order:(i+6)%7}} className={i===day?'on':''} onClick={()=>setDay(i)}>{n}<br/><small>{!i?'rest':st==='completed'?'✓':st==='missed'?'✕':st?'…':k<today?'–':'○'}</small></button>})}</div>
  <h1 className="text-3xl font-black mt-4">{d.title}</h1><p>{d.focus}</p>
  {!day?<p className="mt-4">Take an easy walk, do hip, spine and thoracic mobility, and recover.</p>:<>
  <p className="text-sm opacity-70 mb-3">Warm up 5 min. Logging under today, {today}. {s?.status}</p>
  {view.exercises.map((e:any,i:number)=>{const p=prevOf(all,label(e),today),edit=(f:any)=>save(c=>f(c.exercises[i]))
   return <section key={e.name} style={{opacity:e.skipped?.5:1}}>
    <h2 className="font-bold text-lg">{label(e)}</h2>
    <p className="text-sm opacity-70">{e.n} sets, {e.target}{e.rpe&&`, RPE ${e.rpe}`}</p>
    {p&&<p className="text-sm text-amber-300">Last {p.date}: top {top(p)} kg ({top(e)?`${top(e)-top(p)>=0?'+':''}${top(e)-top(p)} kg, `:''}{reps(p)} reps then, {reps(e)} now)</p>}
    {e.sets.map((x:any,j:number)=>{const q=p?.sets[j]
     return <div key={j} className="grid grid-cols-[4.5rem_1fr_1fr_3.5rem_44px] gap-1 mt-1 items-center">
      <small>{j+1}{x.side}<br/>{q?.done?`${q.w||'BW'}×${q.r}`:'–'}</small>
      {(['w','r','rpe'] as const).map(k=><input key={k} inputMode={k==='w'?'text':'decimal'} placeholder={{w:'kg',r:'reps',rpe:'RPE'}[k]} value={x[k]} onChange={v=>{const t=v.target.value;edit((y:any)=>y.sets[j][k]=t)}}/>)}
      <button aria-label="Set done" className={x.done?'on':''} onClick={()=>{if(!x.done&&e.rest)rest(e.rest);edit((y:any)=>y.sets[j].done=!y.sets[j].done)}}>✓</button></div>})}
    <div className="flex flex-wrap gap-1 mt-2 text-sm">
     {p&&<button onClick={()=>edit((y:any)=>y.sets.forEach((x:any,j:number)=>x.w=p.sets[j]?.w??x.w))}>Copy last weights</button>}
     <button onClick={()=>edit((y:any)=>y.sets.push(...sets(1,y.name+y.target)))}>Add set</button>
     <button onClick={()=>edit((y:any)=>y.sets.splice(-1))}>Remove set</button>
     <button onClick={()=>edit((y:any)=>y.skipped=!y.skipped)}>{e.skipped?'Unskip':'Skip'}</button>
     {e.sub&&<button onClick={()=>{if(!done(e).length||confirm('Move logged sets to the other variation?'))edit((y:any)=>y.useSub=!y.useSub)}}>Swap</button>}</div>
    <input className="mt-2" placeholder="Target reps" value={e.target} onChange={v=>{const t=v.target.value;edit((y:any)=>y.target=t)}}/>
    <input className="mt-1" placeholder="Notes" value={e.note} onChange={v=>{const t=v.target.value;edit((y:any)=>y.note=t)}}/>
   </section>})}
  <div className="flex gap-2"><input placeholder="Extra exercise name" value={custom} onChange={e=>setCustom(e.target.value)}/><button onClick={add}>Add</button></div>
  <div className="grid grid-cols-2 gap-2 mt-3"><button className="on" onClick={()=>save(c=>c.status='completed')}>Complete workout</button><button onClick={()=>save(c=>c.status='missed')}>Mark missed</button></div></>}
 </>}

function History({all}:any){
 const names=[...new Set<string>(all.flatMap((s:any)=>s.exercises.filter((e:any)=>done(e).length).map(label)))],[n,setN]=useState('')
 const pick=n||names[0]
 const data=all.flatMap((s:any)=>s.exercises.filter((e:any)=>label(e)===pick&&done(e).length).map((e:any)=>({date:s.date.slice(5),kg:top(e),reps:reps(e),volume:volume(e),e1rm:e1rm(e)})))
 return <>{!pick?<p>Tick a set and your progress appears here.</p>:<>
  <select value={pick} onChange={e=>setN(e.target.value)}>{names.map(x=><option key={x}>{x}</option>)}</select>
  <p className="my-2">Best {Math.max(...data.map((x:any)=>x.kg))} kg, estimated 1RM {Math.max(...data.map((x:any)=>x.e1rm))} kg</p>
  {['kg','reps','volume'].map(k=><div key={k}><p>{k}</p><ResponsiveContainer height={160}><LineChart data={data}><XAxis dataKey="date"/><YAxis width={40}/><Tooltip contentStyle={{background:'#171a1f'}}/><Line dataKey={k} stroke="#e8b54a"/></LineChart></ResponsiveContainer></div>)}</>}
  {[...all].reverse().map((s:any)=><section key={s.id}><b>{s.date} {DAYS[s.day].title}</b> ({s.status})<br/><small>{s.exercises.filter((e:any)=>done(e).length).map((e:any)=>`${label(e)}: ${done(e).map((x:any)=>`${x.w||'BW'}×${x.r}`).join(', ')}`).join('; ')}</small></section>)}</>}

function Cardio({list}:any){
 const F=['date','type','minutes','km','avgHR','notes'],blank={date:iso(),type:'Zone 2 walk',minutes:'',km:'',avgHR:'',notes:''}
 const [f,setF]=useState<any>(blank)
 const week=new Date(Date.now()-6*864e5)
 const w=list.filter((c:any)=>c.date>=iso(week))
 return <><p>Last 7 days: {w.reduce((a:number,c:any)=>a+(+c.minutes||0),0)} min, {w.reduce((a:number,c:any)=>a+(+c.km||0),0).toFixed(1)} km</p>
  {F.map(k=><input key={k} className="mt-2" type={k==='date'?'date':'text'} placeholder={k} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
  <button className="on mt-2 w-full" onClick={async()=>{if(!+f.minutes)return alert('Enter minutes');await db.cardio.add({...f,id:crypto.randomUUID()});setF(blank)}}>Save cardio</button>
  {[...list].reverse().map((c:any)=><section key={c.id}>{c.date} {c.type}: {c.minutes} min {c.km&&`${c.km} km, ${(c.minutes/c.km).toFixed(1)} min/km`} {c.avgHR&&`HR ${c.avgHR}`} {c.notes}</section>)}</>}

function Data({all,cardio,routine}:any){
 const [file,setFile]=useState<any>(null),[msg,setMsg]=useState('')
 const exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'liftlog',schema:1,at:new Date().toISOString(),sessions:all,cardio,routine})],{type:'application/json'}));a.download=`liftlog-${iso()}.json`;a.click();localStorage.lastBackup=iso();setMsg('Backup downloaded. Check it is in Files.')}
 const read=async(f?:File)=>{setFile(null);try{const j=JSON.parse(await f!.text())
  if(j.app!=='liftlog'||j.schema!==1||!['sessions','cardio','routine'].every(k=>Array.isArray(j[k])&&j[k].every((x:any)=>x&&typeof x.id==='string'))||!j.sessions.every((s:any)=>DAYS[s.day]&&Array.isArray(s.exercises)&&s.exercises.every((e:any)=>Array.isArray(e.sets))))throw 0
  setFile(j);setMsg('')}catch{setMsg('Not a valid Lift Log backup. Nothing was changed.')}}
 const restore=async(replace:boolean)=>{if(replace&&!confirm('Delete current data and replace it?'))return
  await db.transaction('rw',db.sessions,db.cardio,db.routine,async()=>{for(const k of ['sessions','cardio','routine']){if(replace)await db[k].clear();const have=new Set(await db[k].toCollection().primaryKeys());await db[k].bulkAdd(file[k].filter((x:any)=>!have.has(x.id)))}});setFile(null);setMsg('Restored.')}
 return <><p>{all.length} workouts, {cardio.length} cardio sessions. Last backup: {localStorage.lastBackup||'never'}.</p>
  <p className="my-2 text-amber-300">Export weekly. Clearing browser or site data erases your log; only a backup file can bring it back.</p>
  <button className="on w-full" onClick={exp}>Export backup</button>
  <label className="block mt-4">Import backup<input type="file" accept=".json" onChange={e=>read(e.target.files?.[0])}/></label>
  {file&&<div className="mt-2"><p>From {file.at}: {file.sessions.length} workouts, {file.cardio.length} cardio</p><button onClick={()=>restore(false)}>Merge</button> <button onClick={()=>restore(true)}>Replace all</button></div>}
  <p>{msg}</p></>}

function App(){
 const all=useLiveQuery(()=>db.sessions.orderBy('date').toArray()) as any[]|undefined
 const cardio=useLiveQuery(()=>db.cardio.orderBy('date').toArray()) as any[]|undefined
 const routine=useLiveQuery(()=>db.routine.toArray()) as any[]|undefined
 const [tab,setTab]=useState('Workout'),[end,setEnd]=useState(0),[,tick]=useState(0)
 useEffect(()=>{navigator.storage?.persist?.();const t=setInterval(()=>tick(x=>x+1),1000);return()=>clearInterval(t)},[])
 if(!all||!cardio||!routine)return <p className="p-4">Loading your log…</p>
 const left=Math.ceil((end-Date.now())/1000)
 return <main className="max-w-xl mx-auto p-3">
  {tab==='Workout'?<Workout all={all} routine={routine} rest={(s:number)=>setEnd(Date.now()+s*1000)}/>:tab==='Progress'?<History all={all}/>:tab==='Cardio'?<Cardio list={cardio}/>:<Data all={all} cardio={cardio} routine={routine}/>}
  <nav className="fixed bottom-0 inset-x-0 bg-[#0f1215] p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]">
   {left>0&&<button className="on w-full mb-2" onClick={()=>setEnd(0)}>Rest {left}s, tap to skip</button>}
   <div className="grid grid-cols-4 gap-1 max-w-xl mx-auto">{['Workout','Progress','Cardio','Data'].map(t=><button key={t} className={t===tab?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div></nav>
 </main>}
createRoot(document.getElementById('root')!).render(<App/>)
