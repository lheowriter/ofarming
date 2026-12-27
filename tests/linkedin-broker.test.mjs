import assert from "node:assert/strict";
import { test } from "node:test";
import { checks, samples, stage, canIntroduce, score, lessons, exam, examKey } from "../app/demo/linkedin/broker-model.ts";
const ready={...samples[0],reviewed:[...checks],contacted:true,hold:false,introduced:false};
test("sample states and all four markets",()=>{ assert.equal(new Set(samples.map(l=>l.market)).size,4);assert.deepEqual(samples.map(stage),["Screening","New","Screening","Compliance hold"]); });
test("requires all checks, conversation, identity, requirement",()=>{assert.equal(stage(ready),"Review ready");for(const change of [{reviewed:checks.slice(1)},{contacted:false},{requirement:" "},{company:""},{name:""}]) assert.notEqual(stage({...ready,...change}),"Review ready");});
test("holds override introduction even when all checks complete",()=>{assert.equal(stage({...ready,hold:true,introduced:true}),"Compliance hold");assert.equal(canIntroduce({...ready,hold:true},true),false);});
test("practice exam gate and introduction state",()=>{assert.equal(canIntroduce(ready,false),false);assert.equal(canIntroduce(ready,true),true);assert.equal(stage({...ready,introduced:true}),"Introduction logged");assert.equal(canIntroduce({...ready,introduced:true},true),false);});
test("curriculum and exam keys are complete and valid",()=>{assert.equal(lessons.length,12);assert.equal(exam.length,8);for(const q of [...lessons,...exam])assert.ok(q.answer>=0&&q.answer<q.choices.length);assert.equal(score({},examKey),0);assert.equal(score(Object.fromEntries(examKey.map((v,i)=>[i,v])),examKey),exam.length);assert.equal(score({0:examKey[0]},examKey),1);});
