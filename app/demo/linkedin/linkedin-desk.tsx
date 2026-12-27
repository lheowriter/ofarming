"use client";
import Link from "next/link";
import { useState } from "react";
import { markets, checks, samples, stage, canIntroduce, lessons, exam, examKey, score, type Lead, type Market, type Check } from "./broker-model";

const btn="rounded-lg bg-[#184b3a] px-4 py-2.5 font-semibold text-white hover:bg-[#102b24] disabled:cursor-not-allowed disabled:opacity-45";
const secondary="rounded-lg border border-[#b5c6ba] bg-white px-4 py-2.5 font-semibold text-[#102b24] hover:bg-[#eef2e9]";
const input="w-full rounded-lg border border-[#b5c6ba] bg-white p-2.5 text-[#102b24] outline-offset-2";
const card="rounded-xl border border-[#cbd8ce] bg-white p-5 shadow-sm";
const tabs=["Intelligence","Broker Academy","Competency exam","Platform guide"] as const;
type Tab=typeof tabs[number];
const templates=[
  ["Supplier introduction","Thank you for connecting. I’m [your name] with LHEO Global Energy LLC. We facilitate qualified commercial introductions in energy markets. Does your team handle supply inquiries and work with independent intermediaries?"],
  ["Buyer introduction","Thank you for connecting. LHEO Global Energy facilitates commercial introductions between buyers and suppliers. Would you be open to discussing your company’s energy sourcing requirements and the appropriate contact?"],
  ["Follow-up","Thank you for our earlier conversation. I wanted to follow up on the next step we discussed. Please let me know whether the timing still works for you."],
  ["Conference call","Thank you for your time. Our goal is to understand your commercial requirements and determine whether a qualified introduction may be appropriate. Could we schedule a short introductory call?"]
] as const;
function Field({label,children}:{label:string;children:React.ReactNode}) {
  return <label className="grid gap-1 text-sm font-medium">{label}{children}</label>;
}
function Chip({status}:{status:string}) {
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold "+(status==="Compliance hold"?"bg-red-100 text-red-800":status==="Review ready"||status==="Introduction logged"?"bg-green-100 text-green-900":"bg-[#eef2e9] text-[#315646]")}>{status}</span>;
}
function today() { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"); }
function Questions({question,choices,value,onChange,name}:{question:string;choices:readonly string[];value:number|undefined;onChange:(n:number)=>void;name:string}){
  return <fieldset className="space-y-2"><legend className="mb-2 font-semibold">{question}</legend>{choices.map((choice,i)=><label key={choice} className={"flex items-start gap-3 rounded-lg border p-3 "+(value===i?"border-[#184b3a] bg-[#eef2e9]":"border-[#cbd8ce]")}><input className="mt-1 accent-[#184b3a]" type="radio" name={name} checked={value===i} onChange={()=>onChange(i)}/><span>{choice}</span></label>)}</fieldset>;
}
export default function LinkedInDesk(){
  const [tab,setTab]=useState<Tab>("Intelligence");
  const [leads,setLeads]=useState<Lead[]>(samples);
  const [selectedId,setSelectedId]=useState(samples[0].id);
  const [market,setMarket]=useState("All markets");
  const [filter,setFilter]=useState("All statuses");
  const [search,setSearch]=useState("");
  const [dueOnly,setDueOnly]=useState(false);
  const [lessonId,setLessonId]=useState(0);
  const [lessonAnswers,setLessonAnswers]=useState<Record<number,number>>({});
  const [passed,setPassed]=useState<number[]>([]);
  const [feedback,setFeedback]=useState("");
  const [examAnswers,setExamAnswers]=useState<Record<number,number>>({});
  const [examResult,setExamResult]=useState<number|null>(null);
  const [template,setTemplate]=useState(0);
  const [copyNotice,setCopyNotice]=useState("");
  const [notice,setNotice]=useState("");
  const qualified=passed.length===lessons.length && examResult===exam.length;
  const visible=leads.filter(l=>(market==="All markets"||l.market===market)&&(filter==="All statuses"||stage(l)===filter)&&(!dueOnly||!!l.followUp&&l.followUp<=today())&&[l.name,l.company,l.requirement,l.source].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const selected=leads.find(l=>l.id===selectedId);
  const lesson=lessons[lessonId];
  function patch(id:string,partial:Partial<Lead>){
    setLeads(prev=>prev.map(l=>l.id===id?{...l,...partial,introduced:partial.introduced??false}:l));
    setNotice("");
  }
  function addLead(){
    const id="PRACTICE-"+crypto.randomUUID();
    setLeads(prev=>[{id,name:"New fictional contact",company:"Fictional company",market:markets[0],role:"Supplier",source:"LinkedIn connection",requirement:"",notes:"",followUp:"",contacted:false,hold:false,reviewed:[],introduced:false},...prev]);
    setSelectedId(id);setMarket("All markets");setFilter("All statuses");setSearch("");setDueOnly(false);setNotice("Practice prospect created.");
  }
  function exportReport(){
    const report={mode:"Fictional training only — not a live commercial record",completedLessons:passed.length,totalLessons:lessons.length,examScore:examResult,examTotal:exam.length,practiceCompetency:qualified,prospects:leads.map(l=>({...l,status:stage(l)}))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="LHEO-linkedin-practice-report.json";a.click();URL.revokeObjectURL(url);
  }
  function toggleCheck(l:Lead,c:Check){patch(l.id,{reviewed:l.reviewed.includes(c)?l.reviewed.filter(x=>x!==c):[...l.reviewed,c]});}
  function markIntroduction(l:Lead){
    if(!canIntroduce(l,qualified)) return;
    patch(l.id,{introduced:true});setNotice("Fictional introduction logged. No external communication was sent.");
  }
  function selectLesson(i:number){setLessonId(i);setFeedback("");}
  return <main className="min-h-screen bg-[#eef2e9] text-[#102b24]">
    <header className="bg-[#081d18] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/demo" className="text-sm font-semibold text-[#e5cc97] underline underline-offset-4">← Command Center</Link><span className="rounded-full border border-[#e5cc97]/40 px-3 py-1 text-xs font-medium text-[#e5cc97]">Admin practice preview</span></div>
        <p className="mt-6 text-sm font-bold tracking-widest text-[#e5cc97]">LHEO GLOBAL ENERGY LLC</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">LinkedIn Commercial Intelligence</h1>
        <p className="mt-3 max-w-3xl text-[#dbe8df]">Build qualified relationships across energy markets. Learn, practice, screen and manage follow-ups.</p>
      </div>
    </header>
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#cbd8ce] bg-white px-4 py-3 text-sm"><p><strong>Training sandbox.</strong> Fictional records only. No LinkedIn integration, outreach or live database writes. Changes reset on refresh; export a report to keep practice results.</p><button className={secondary} onClick={exportReport}>Export practice report</button></div>
      <nav aria-label="Workspace sections" className="flex flex-wrap gap-2 border-b border-[#cbd8ce] pb-3">{tabs.map(t=><button key={t} aria-current={tab===t?"page":undefined} className={tab===t?btn:secondary} onClick={()=>setTab(t)}>{t}</button>)}</nav>
      {tab==="Intelligence"&&<>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Practice prospects",leads.length],["In screening",leads.filter(l=>stage(l)==="Screening").length],["Compliance holds",leads.filter(l=>l.hold).length],["Due follow-ups",leads.filter(l=>!!l.followUp&&l.followUp<=today()).length]].map(([label,value])=><div key={label} className={card}><p className="text-sm text-[#526a5c]">{label}</p><p className="mt-1 text-3xl font-semibold">{value}</p></div>)}</div>
        <div className="grid gap-4 lg:grid-cols-[minmax(280px,1fr)_minmax(0,1.8fr)]">
          <section className={card} aria-labelledby="prospects"><div className="flex flex-wrap items-center justify-between gap-2"><h2 id="prospects" className="text-xl font-semibold">Prospects</h2><button className={btn} onClick={addLead}>+ Add practice lead</button></div>
            <div className="mt-4 grid gap-2"><Field label="Search"><input className={input} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, company, requirement"/></Field>
              <Field label="Market"><select className={input} value={market} onChange={e=>setMarket(e.target.value)}>{["All markets",...markets].map(m=><option key={m}>{m}</option>)}</select></Field>
              <Field label="Status"><select className={input} value={filter} onChange={e=>setFilter(e.target.value)}>{["All statuses","New","Screening","Compliance hold","Review ready","Introduction logged"].map(s=><option key={s}>{s}</option>)}</select></Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dueOnly} onChange={e=>setDueOnly(e.target.checked)}/> Due follow-ups only</label>
            </div>
            <ul className="mt-4 space-y-2">{visible.map(l=><li key={l.id}><button aria-pressed={selectedId===l.id} onClick={()=>{setSelectedId(l.id);setNotice("");}} className={"w-full rounded-lg border p-3 text-left "+(selectedId===l.id?"border-[#184b3a] bg-[#eef2e9]":"border-[#cbd8ce] hover:bg-[#f7f8f5]")}><div className="flex flex-wrap justify-between gap-2"><strong>{l.name}</strong><Chip status={stage(l)}/></div><p className="mt-1 text-sm text-[#526a5c]">{l.company} · {l.role}</p><p className="text-xs text-[#526a5c]">{l.market}</p></button></li>)}</ul>
            {!visible.length&&<p className="mt-4 text-sm text-[#526a5c]">No matching practice prospects.</p>}
          </section>
          {selected&&<section className={card} aria-labelledby="lead-detail"><div className="flex flex-wrap items-center justify-between gap-2"><h2 id="lead-detail" className="text-xl font-semibold">Prospect record</h2><Chip status={stage(selected)}/></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Fictional contact"><input className={input} value={selected.name} onChange={e=>patch(selected.id,{name:e.target.value,reviewed:[],contacted:false})}/></Field>
              <Field label="Fictional company"><input className={input} value={selected.company} onChange={e=>patch(selected.id,{company:e.target.value,reviewed:[],contacted:false})}/></Field>
              <Field label="Market"><select className={input} value={selected.market} onChange={e=>patch(selected.id,{market:e.target.value as Market,reviewed:[]})}>{markets.map(m=><option key={m}>{m}</option>)}</select></Field>
              <Field label="Role"><select className={input} value={selected.role} onChange={e=>patch(selected.id,{role:e.target.value as Lead["role"],reviewed:[]})}>{["Buyer","Supplier","Referral partner"].map(r=><option key={r}>{r}</option>)}</select></Field>
              <Field label="Source"><input className={input} value={selected.source} onChange={e=>patch(selected.id,{source:e.target.value})}/></Field>
              <Field label="Follow-up date"><input type="date" className={input} value={selected.followUp} onChange={e=>patch(selected.id,{followUp:e.target.value})}/></Field>
              <div className="sm:col-span-2"><Field label="Commercial requirement"><textarea rows={3} className={input} value={selected.requirement} onChange={e=>patch(selected.id,{requirement:e.target.value,reviewed:[]})} placeholder="Product, quantity, location, timing and terms"/></Field></div>
              <div className="sm:col-span-2"><Field label="Evidence and follow-up notes (fictional only)"><textarea rows={3} className={input} value={selected.notes} onChange={e=>patch(selected.id,{notes:e.target.value})}/></Field></div>
            </div>
            <label className="mt-4 flex items-center gap-2 font-medium"><input type="checkbox" checked={selected.contacted} onChange={e=>patch(selected.id,{contacted:e.target.checked})}/> Fictional conversation recorded</label>
            <div className="mt-5 border-t border-[#cbd8ce] pt-4"><h3 className="font-semibold">Verification checklist</h3><p className="mt-1 text-sm text-[#526a5c]">For training, mark only items reviewed in the scenario. This does not verify a real counterparty.</p><div className="mt-3 grid gap-2">{checks.map(c=><label key={c} className="flex items-center gap-3 rounded-lg border border-[#cbd8ce] p-3 text-sm"><input type="checkbox" checked={selected.reviewed.includes(c)} onChange={()=>toggleCheck(selected,c)}/>{c}</label>)}</div></div>
            <label className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 font-semibold text-red-900"><input type="checkbox" checked={selected.hold} onChange={e=>patch(selected.id,{hold:e.target.checked})}/> Compliance hold — block introduction</label>
            <div className="mt-4 rounded-lg bg-[#eef2e9] p-4"><p className="font-semibold">Introduction readiness</p><p className="mt-1 text-sm">{qualified?"Practice competency passed.":"Complete all Academy lessons and score 100% on the competency exam."} {stage(selected)==="Review ready"?"Fictional record checks complete.":stage(selected)==="Introduction logged"?"Fictional introduction logged.":"Record a conversation, a requirement and all checks; clear any hold."}</p><button className={btn+" mt-3"} disabled={!canIntroduce(selected,qualified)} onClick={()=>markIntroduction(selected)}>Log fictional introduction</button><p className="mt-2 text-sm" role="status">{notice}</p></div>
          </section>}
        </div>
        <section className={card}><h2 className="text-xl font-semibold">Conversation templates</h2><Field label="Template"><select className={input+" mt-2"} value={template} onChange={e=>{setTemplate(Number(e.target.value));setCopyNotice("");}}>{templates.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></Field><p className="mt-3 rounded-lg bg-[#eef2e9] p-4 leading-relaxed">{templates[template][1]}</p><button className={secondary+" mt-3"} onClick={async()=>{try{await navigator.clipboard.writeText(templates[template][1]);setCopyNotice("Copied. Review and personalize before using.");}catch{setCopyNotice("Clipboard unavailable. Select the text above to copy manually.");}}}>Copy draft</button><p role="status" className="mt-2 text-sm">{copyNotice}</p></section>
      </>}
      {tab==="Broker Academy"&&<div className="grid gap-4 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)]"><aside className={card}><h2 className="text-xl font-semibold">Broker Mastery</h2><p className="mt-2 text-sm">{passed.length} of {lessons.length} modules completed</p><progress className="mt-2 w-full accent-[#184b3a]" value={passed.length} max={lessons.length}/><ol className="mt-4 space-y-2">{lessons.map((l,i)=><li key={l.title}><button className={"w-full rounded-lg border p-3 text-left text-sm "+(lessonId===i?"border-[#184b3a] bg-[#eef2e9]":"border-[#cbd8ce]")} onClick={()=>selectLesson(i)} aria-current={lessonId===i?"step":undefined}><span className="font-semibold">{i+1}. {l.title}</span>{passed.includes(i)&&<span className="ml-2 text-green-800">✓ Passed</span>}</button></li>)}</ol></aside><article className={card}><p className="text-sm font-semibold text-[#526a5c]">Module {lessonId+1} / {lessons.length}</p><h2 className="mt-2 text-2xl font-semibold">{lesson.title}</h2><p className="mt-4 leading-relaxed">{lesson.body}</p><div className="my-5 rounded-lg bg-[#eef2e9] p-4"><h3 className="font-semibold">Platform practice</h3><p className="mt-2">{lesson.practice}</p></div><Questions question={lesson.question} choices={lesson.choices} value={lessonAnswers[lessonId]} name={"lesson-"+lessonId} onChange={v=>{setLessonAnswers(a=>({...a,[lessonId]:v}));setFeedback("");}}/><button className={btn+" mt-4"} disabled={lessonAnswers[lessonId]===undefined} onClick={()=>{const correct=lessonAnswers[lessonId]===lesson.answer;if(correct)setPassed(p=>p.includes(lessonId)?p:[...p,lessonId]);setFeedback((correct?"Correct. ":"Not quite. ")+lesson.explanation);}}>Check answer</button><p role="status" className="mt-3 rounded-lg bg-[#eef2e9] p-3 text-sm">{feedback||"Select an answer to check your understanding."}</p><div className="mt-5 flex flex-wrap gap-2"><button className={secondary} disabled={lessonId===0} onClick={()=>selectLesson(lessonId-1)}>Previous</button><button className={secondary} disabled={lessonId===lessons.length-1} onClick={()=>selectLesson(lessonId+1)}>Next module</button>{passed.length===lessons.length&&<button className={btn} onClick={()=>setTab("Competency exam")}>Start exam</button>}</div></article></div>}
      {tab==="Competency exam"&&<section className={card}><h2 className="text-2xl font-semibold">Commercial competency exam</h2><p className="mt-2 text-[#526a5c]">Complete the 12 modules, then answer all {exam.length} scenarios correctly for practice competency. This does not confer real-world authority.</p>{passed.length<lessons.length?<div className="mt-5 rounded-lg bg-[#eef2e9] p-4"><p>{passed.length} / {lessons.length} modules completed. Finish the curriculum first.</p><button className={btn+" mt-3"} onClick={()=>setTab("Broker Academy")}>Continue Academy</button></div>:<><div className="mt-6 space-y-6">{exam.map((q,i)=><div key={q.question} className="border-b border-[#cbd8ce] pb-5"><Questions question={(i+1)+". "+q.question} choices={q.choices} value={examAnswers[i]} name={"exam-"+i} onChange={v=>{setExamAnswers(a=>({...a,[i]:v}));setExamResult(null);}}/>{examResult!==null&&examAnswers[i]!==q.answer&&<p className="mt-2 text-sm font-semibold text-red-800">Review this scenario and retry.</p>}</div>)}</div><button className={btn+" mt-4"} disabled={Object.keys(examAnswers).length!==exam.length} onClick={()=>setExamResult(score(examAnswers,examKey))}>Grade exam</button>{examResult!==null&&<div role="status" className="mt-4 rounded-lg bg-[#eef2e9] p-4"><h3 className="text-xl font-semibold">{Math.round(100*examResult/exam.length)}% · {qualified?"Practice competency achieved":"Not yet passed"}</h3><p className="mt-1">{qualified?"You may now log a fictional introduction after completing the separate checklist.":"Review incorrect items and resubmit."}</p></div>}</>}</section>}
      {tab==="Platform guide"&&<section className={card}><h2 className="text-2xl font-semibold">New associate workflow</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{[
        ["01","Learn","Complete the 12 Broker Academy modules and practice exercises."],["02","Demonstrate","Pass the competency exam with 100% before logging a simulated introduction."],["03","Discover","Open Intelligence and add a fictional prospect. Select their market, role and source."],["04","Qualify","Record specific requirements and the conversation. Use follow-up dates and notes."],["05","Verify","Review the checklist with evidence. Set a compliance hold if anything is unresolved."],["06","Facilitate","Once the sample qualifies and passes competency, log a fictional introduction."],["07","Track","Filter by market, stage and due follow-ups. Review progress against the commercial objective."],["08","Report","Export your fictional practice report. For real work, obtain management authorization and use an approved secure CRM."]
      ].map(([n,title,desc])=><article key={n} className="rounded-lg border border-[#cbd8ce] p-4"><p className="text-sm font-semibold text-[#526a5c]">Step {n}</p><h3 className="mt-1 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed">{desc}</p></article>)}</div><button className={btn+" mt-5"} onClick={()=>setTab("Broker Academy")}>Begin training</button></section>}
      <footer className="border-t border-[#cbd8ce] py-4 text-sm text-[#526a5c]">Driven by integrity. Powered by intelligence. United by purpose.</footer>
    </div>
  </main>;
}
