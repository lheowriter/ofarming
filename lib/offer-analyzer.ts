// Pure screening logic: no network, persistence or supplier clearance.
export type Finding = { label: string; evidence: string; action: string };
const rules: { pattern: RegExp; label: string; action: string }[] = [
 {pattern:/tank storage cost|tank extension fee|storage payment|tank lease payment|injection fee/i,label:"Storage or injection payment mentioned",action:"Confirm timing, payee and terminal independently before any payment."},
 {pattern:/passport|identity document/i,label:"Sensitive identity documents mentioned",action:"Verify recipient and secure KYC channel before sharing."},
 {pattern:/ICC warning letter/i,label:"ICC warning letter mentioned",action:"Verify issuer and legal significance independently."},
 {pattern:/\bFOB\b[\s\S]{0,60}(?:tank.to.tank|TTT)/i,label:"FOB tank-to-tank terminology",action:"Clarify contractual delivery, title and risk transfer."},
 {pattern:/\b(?:IMFPA|NCNDA)\b/i,label:"Intermediary agreement mentioned",action:"Review signed compensation terms and authority; mention alone is not protection."}
];
export function analyzeOffer(input: string) {
 const findings: Finding[] = [];
 for (const rule of rules) {
  const match = input.match(rule.pattern);
  if (match) findings.push({label:rule.label,evidence:match[0],action:rule.action});
 }
 return { status:"HOLD — independent review required", findings,
 requiredEvidence:["Legal entity and registration","Seller authority and product control","Independent terminal confirmation","Product origin and sanctions screening","Commercial terms and payment sequence","Written compensation terms"],
 limitation:"Keyword screening only. Mentions may be benign or negated; missing flags do not establish safety. No external verification performed." };
}
export function transactionValue(quantityMT: number, pricePerMT: number): number | null {
 if (!Number.isFinite(quantityMT)||!Number.isFinite(pricePerMT)||quantityMT<=0||pricePerMT<=0) return null;
 const total=quantityMT*pricePerMT;
 return Number.isFinite(total)?total:null;
}
