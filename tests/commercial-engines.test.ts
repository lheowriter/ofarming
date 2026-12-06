import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateBudget, budgetAlert, DEFAULT_BUDGET } from "../lib/ai-budget-policy";
import { analyzeOffer, transactionValue } from "../lib/offer-analyzer";

const base = {...DEFAULT_BUDGET, committed:0,routineCommitted:0,associateCommitted:0,associateLimit:4000000,estimatedMaximum:150000};
test("routine request within limits",()=>assert.equal(evaluateBudget(base).status,"routine"));
test("reserve requires review",()=>assert.equal(evaluateBudget({...base,committed:20000000,routineCommitted:20000000}).status,"review"));
test("company ceiling blocks even exceptions",()=>assert.equal(evaluateBudget({...base,committed:25000000}).status,"blocked"));
test("associate limit requires review",()=>assert.equal(evaluateBudget({...base,committed:4000000,associateCommitted:4000000}).status,"review"));
test("invalid estimates fail closed",()=>{for(const n of [0,-1,NaN,Infinity,0.5])assert.equal(evaluateBudget({...base,estimatedMaximum:n}).status,"invalid");});
test("budget thresholds",()=>{assert.equal(budgetAlert(18750000,25000000),"75%");assert.equal(budgetAlert(22500000,25000000),"90%");assert.equal(budgetAlert(25000000,25000000),"100%");});
test("sample commercial offer",()=>{const r=analyzeOffer("FOB Tank to Tank. Passport. Tank storage cost. ICC warning letter. IMFPA.");assert.equal(r.findings.length,5);assert.match(r.status,/HOLD/);});
test("no matches never clear supplier",()=>assert.match(analyzeOffer("EN590").status,/HOLD/));
test("transaction calculation",()=>{assert.equal(transactionValue(100000,560),56000000);assert.equal(transactionValue(-1,560),null);assert.equal(transactionValue(Infinity,560),null);});
