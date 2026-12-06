"use client";
import { useState } from "react";
import { analyzeOffer, transactionValue } from "../../lib/offer-analyzer";

export default function OfferAnalyzerPage() {
 const [offer,setOffer]=useState("");
 const [quantity,setQuantity]=useState("");
 const [price,setPrice]=useState("");
 const [report,setReport]=useState<ReturnType<typeof analyzeOffer>|null>(null);
 const [total,setTotal]=useState<number|null>(null);
 const [notice,setNotice]=useState("");
 function reset(){setReport(null);setTotal(null);setNotice("");}
 function analyze(){setReport(analyzeOffer(offer));setTotal(transactionValue(Number(quantity),Number(price)));setNotice("");}
 function download(){
  if(!report)return;
  const body=["LHEO preliminary commercial assessment",report.status,"Estimated USD transaction value: "+(total===null?"Not provided":total.toFixed(2)),...report.findings.map(f=>f.label+" | "+f.evidence+" | "+f.action),"Required evidence:",...report.requiredEvidence,report.limitation].join("\n");
  const url=URL.createObjectURL(new Blob([body],{type:"text/plain"}));
  const a=document.createElement("a");a.href=url;a.download="lheo-preliminary-assessment.txt";a.click();URL.revokeObjectURL(url);setNotice("Report export requested.");
 }
 return <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-8">
 <div className="mx-auto max-w-4xl space-y-5">
 <header className="rounded-2xl bg-green-950 p-6 text-white"><p className="text-sm tracking-widest text-amber-200">LHEO GLOBAL ENERGY</p><h1 className="mt-2 text-3xl font-bold">Petroleum Offer Analyzer</h1><p className="mt-2">Development preview · Local keyword screening</p></header>
 <p className="rounded-xl border border-amber-300 bg-amber-50 p-4">Public development preview: use synthetic or redacted text only. No authentication, document storage, external verification or paid AI. Input is processed in this browser.</p>
 <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
 <label className="block font-semibold" htmlFor="offer">Commercial offer text</label>
 <textarea id="offer" className="w-full rounded-lg border p-3" rows={9} maxLength={50000} value={offer} onChange={e=>{setOffer(e.target.value);reset();}}/>
 <div className="grid gap-4 sm:grid-cols-2"><label>Quantity (metric tons)<input className="mt-1 block w-full rounded-lg border p-2" type="number" min="0" value={quantity} onChange={e=>{setQuantity(e.target.value);reset();}}/></label><label>Price (USD per metric ton)<input className="mt-1 block w-full rounded-lg border p-2" type="number" min="0" value={price} onChange={e=>{setPrice(e.target.value);reset();}}/></label></div>
 <div className="flex flex-wrap gap-3"><button type="button" className="rounded-lg bg-green-900 px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={!offer.trim()} onClick={analyze}>Analyze offer</button><button type="button" className="rounded-lg border px-4 py-3" onClick={()=>{setOffer("Sample EN590 10 ppm. FOB Tank to Tank. Buyer provides passport. Buyer pays tank storage cost. ICC warning letter. IMFPA.");setQuantity("100000");setPrice("560");reset();}}>Load synthetic sample</button><button type="button" className="rounded-lg border px-4 py-3" onClick={()=>{setOffer("");setQuantity("");setPrice("");reset();}}>Clear</button></div>
 </section>
 {report&&<section aria-live="polite" className="space-y-4 rounded-2xl bg-white p-5 shadow-sm"><h2 className="text-xl font-bold text-amber-800">{report.status}</h2><p>Estimated transaction value: {total===null?"Not provided":total.toLocaleString("en-US",{style:"currency",currency:"USD"})}</p><h3 className="font-bold">Screening findings ({report.findings.length})</h3>{report.findings.length===0&&<p>No keyword matches. This is not clearance.</p>}{report.findings.map(f=><article key={f.label} className="rounded-lg border p-3"><h4 className="font-semibold">{f.label}</h4><p>Matched text: {f.evidence}</p><p>{f.action}</p></article>)}<h3 className="font-bold">Required independent evidence</h3><ul className="list-disc pl-5">{report.requiredEvidence.map(e=><li key={e}>{e}</li>)}</ul><p className="text-sm">{report.limitation}</p><button type="button" className="rounded-lg bg-green-900 px-4 py-2 text-white" onClick={download}>Export assessment</button><p role="status">{notice}</p></section>}
 </div></main>;
}
