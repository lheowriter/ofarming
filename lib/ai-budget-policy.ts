// Pure policy evaluator. No payment authorization or persistence.
// All amounts are integer microdollars (USD * 1,000,000).
export const DEFAULT_BUDGET = { monthly: 25000000, reserve: 5000000 } as const;
export type BudgetInput = {
 monthly: number; reserve: number; committed: number;
 routineCommitted: number; associateCommitted: number;
 associateLimit: number; estimatedMaximum: number;
};
export type BudgetDecision = { status: "invalid" | "blocked" | "review" | "routine"; reason: string };
export function evaluateBudget(b: BudgetInput): BudgetDecision {
 const values = [b.monthly,b.reserve,b.committed,b.routineCommitted,b.associateCommitted,b.associateLimit,b.estimatedMaximum];
 if (!values.every(n=>Number.isSafeInteger(n)&&n>=0) || b.reserve>b.monthly || b.routineCommitted>b.committed || b.associateCommitted>b.committed || b.estimatedMaximum===0)
  return {status:"invalid",reason:"Invalid or missing bounded cost estimate."};
 if (b.committed>b.monthly || b.estimatedMaximum>b.monthly-b.committed)
  return {status:"blocked",reason:"Company ceiling exceeded. Manual review only; no paid call."};
 if (b.routineCommitted>b.monthly-b.reserve || b.estimatedMaximum>b.monthly-b.reserve-b.routineCommitted || b.associateCommitted>b.associateLimit || b.estimatedMaximum>b.associateLimit-b.associateCommitted)
  return {status:"review",reason:"Executive exception required within company ceiling."};
 return {status:"routine",reason:"Within policy; server must atomically reserve funds before processing."};
}
export function budgetAlert(committed:number, monthly:number): "invalid"|"normal"|"75%"|"90%"|"100%" {
 if (!Number.isSafeInteger(committed)||committed<0||!Number.isSafeInteger(monthly)||monthly<=0)return "invalid";
 const ratio=committed/monthly;
 return ratio>=1?"100%":ratio>=0.9?"90%":ratio>=0.75?"75%":"normal";
}
