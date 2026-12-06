import {metric} from "./types";
import type {Inputs,Model} from "./types";
import {array,receipt} from "./common";
import {trackEvent} from "./lib/track";
const axes=[["Direct","Diplomatic"],["Spontaneous","Planner"],["Deep talk","Shared activity"],["Solo recharge","Social recharge"]];
const prompts=[
 ["A plan falls through.","Say exactly what you need.","Start by checking how everyone feels."],
 ["A friend asks for feedback.","Offer your main point first.","Set the context before suggesting a change."],
 ["Two people disagree.","Name the disagreement early.","Find common ground before naming it."],
 ["You get a free afternoon.","See what feels right in the moment.","Sketch out a plan first."],
 ["A weekend trip is possible.","Pick a direction and improvise.","Book key details before leaving."],
 ["Dinner plans are changing.","Try the first promising option.","Compare the options before choosing."],
 ["You reconnect with someone.","Ask about what has been on their mind.","Invite them to do something together."],
 ["You want to celebrate.","Make time for an honest, long conversation.","Organize a shared experience."],
 ["A friend is worried.","Give them space to put it into words.","Offer to take a walk together."],
 ["After a busy week.","Spend some time alone.","See people who help you recharge."],
 ["A weekend opens up.","Protect a quiet block of time.","Reach out to someone you enjoy."],
 ["After a big event.","Go somewhere quiet to reset.","Keep the evening going with friends."]
];
const titles=["The Open Trail","The Grounded Explorer","The Quiet Compass","The Thoughtful Guide","The Warm Spark","The Steady Host","The Reflective Bridge","The Considerate Planner"];
const strengths=["Starts clear conversations","Adapts quickly to changes","Finds meaning in dialogue","Makes space to recharge","Draws others into experiences","Prepares for shared plans","Strong at listening","Works through ambiguity"];
const blind=["Can sound abrupt","May skip useful planning","May overlook practical support","May need to signal when space helps","May fill silence too quickly","May over-plan small decisions","May delay clear feedback","May over-accommodate others"];
const valid=(x:unknown)=>typeof x==="number"&&Number.isInteger(x)&&x>=0&&x<=3;
const answers=(v:Inputs)=>array<number>(v.answers,12,x=>x===-1||x===0||x===1);
function scores(answers:number[]){return axes.map((_,axis)=>answers.slice(axis*3,axis*3+3).filter(a=>a===1).length);}
function partner(){
 const hash=new URLSearchParams(location.hash.slice(1)).get("p1");
 return hash&&/^[0-3]{4}$/.test(hash)?[...hash].map(Number):undefined;
}
function Quiz({inputs,update,notify}:{inputs:Inputs;update:(n:Inputs)=>void;notify:(s:string)=>void}){
 try{
  const current=answers(inputs);
  return <section aria-label="Communication style questions">{prompts.map(([q,l,r],i)=><fieldset className="bench-label" key={q}><legend>{i+1}. {q}</legend>{[l,r].map((choice,k)=><label className="tool-field bench-check" key={choice}><input type="radio" name={"question-"+i} checked={current[i]===k} onChange={()=>{const next=current.slice();next[i]=k;update({...inputs,answers:JSON.stringify(next)});}}/>{choice}</label>)}</fieldset>)}
  <button className="button-outline" type="button" disabled={current.includes(-1)||current.length!==12} onClick={()=>{
   const vector=scores(current),old=array<number[]>(inputs.history,30,x=>Array.isArray(x)&&x.length===4&&x.every(valid));
   update({...inputs,history:JSON.stringify([vector,...old].slice(0,30))});notify("Result added to history.");trackEvent("activate");
  }}>Save quiz result</button></section>;
 }catch{return <p>Restore a compatible quiz backup or reset the workspace.</p>;}
}
export const model:Model={
 initial:{answers:JSON.stringify(Array(12).fill(-1)),history:"[]"},fields:[],autoSave:true,extra:Quiz,
 async run(v){
  const done=answers(v),history=array<number[]>(v.history,30,x=>Array.isArray(x)&&x.length===4&&x.every(valid));
  const count=done.filter(a=>a>=0).length;
  if(count!==12)return{metrics:[metric("Questions answered",count+" / 12"),metric("Saved results",history.length)],caption:"An informal communication reflection exercise."};
  const vector=scores(done),index=vector.slice(0,3).reduce((n,a,i)=>n+(a>=2?1<<i:0),0),friend=partner();
  const link=new URL(location.href);link.hash="p1="+vector.join("");
  const table=axes.map(([a,b],i)=>[a+" ↔ "+b,vector[i]+"/3 toward "+b,friend?Math.abs(friend[i]-vector[i])<=1?"Similar choices":"Explore the difference":"—"]);
  const score=friend?Math.round(100*(1-vector.reduce((sum,n,i)=>sum+Math.abs(n-friend[i]),0)/12)):null;
  const copy=async()=>{try{await navigator.clipboard.writeText(link.href);trackEvent("share");}catch{/* link remains visible */}};
  return{metrics:[metric("Archetype",titles[index]),metric("Saved results",history.length),...(score===null?[]:[metric("Answer similarity",score+"%")])],table:{headers:["Axis","Your result","Partner comparison"],rows:table},
   view:<><p>Strength · {strengths[index]}</p><p>Watch for · {blind[index]}</p><p><a href={link.href} onClick={e=>e.preventDefault()}>Partner comparison link</a></p><button className="button-outline" type="button" onClick={()=>void copy()}>Copy comparison link</button><ul>{history.slice(0,5).map((a,i)=><li key={i}>Saved result {i+1} · {a.join(" / ")}</li>)}</ul></>,
   text:titles[index]+"\n"+link.href,downloads:[{name:"communication-archetype.png",label:"Share archetype card",blob:await receipt(titles[index],[strengths[index],blind[index],...table.map(a=>a[0]+" · "+a[1])]),share:true}],
   caption:"Similarity compares responses, not relationship outcomes. A comparison link exposes four coarse scores to whoever receives it."};
 }
};
