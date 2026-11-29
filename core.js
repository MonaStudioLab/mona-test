(function(root){
'use strict';
const cats=['Achievement','Mind & Abilities','Soul','Self','Wealth','Life & Adventure'];
const integer=(n,min=0,max=1000000)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d));
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fresh=()=>({schema:1,cost:5,resources:Array(6).fill(0),available:[],legacy:Array(6).fill(0),levels:[],tasks:[],nextTask:1});
function validate(s){
 if(!s||s.schema!==1||!integer(s.cost,1,100)||!Array.isArray(s.resources)||s.resources.length!==6||!s.resources.every(n=>integer(n,0,9))||!Array.isArray(s.available)||s.available.length>100000||!s.available.every(n=>integer(n,0,5))||!Array.isArray(s.legacy)||s.legacy.length!==6||!s.legacy.every(n=>integer(n))||!Array.isArray(s.levels)||s.levels.length>100000||!Array.isArray(s.tasks)||s.tasks.length>10000||!integer(s.nextTask,1))throw Error('Invalid test backup');
 const used=Array(6).fill(0);s.levels.forEach((l,i)=>{if(!l||l.level!==i+2||!validDate(l.date)||!integer(l.cost,1,100)||!Array.isArray(l.gems)||l.gems.length!==l.cost||!l.gems.every(c=>integer(c,0,5)))throw Error('Invalid level history');l.gems.forEach(c=>used[c]++)});
 if(used.some((n,i)=>n!==s.legacy[i]))throw Error('Legacy totals do not match');
 const ids=new Set();for(const t of s.tasks){if(!t||!integer(t.id,1,s.nextTask-1)||ids.has(t.id)||typeof t.text!=='string'||!t.text.trim()||t.text.length>200||!validDate(t.date)||typeof t.done!=='boolean')throw Error('Invalid task');ids.add(t.id)}
 return s;
}
function apply(state,action){const s=JSON.parse(JSON.stringify(state));switch(action.type){
case 'earn':{if(!integer(action.cat,0,5)||!integer(action.amount,1,100))throw Error('Invalid reward');let n=s.resources[action.cat]+action.amount;while(n>=10){s.available.push(action.cat);n-=10}s.resources[action.cat]=n;break}
case 'upgrade':{if(s.available.length<s.cost)throw Error('Not enough gems');const gems=s.available.splice(0,s.cost);gems.forEach(c=>s.legacy[c]++);s.levels.push({level:s.levels.length+2,date:day(),cost:s.cost,gems});break}
case 'cost':if(!integer(action.cost,1,100))throw Error('Choose a whole number 1–100');s.cost=action.cost;break;
case 'task':{const text=String(action.text||'').trim();if(!text||text.length>200||!validDate(action.date))throw Error('Enter a task and date');s.tasks.push({id:s.nextTask++,text,date:action.date,done:false});break}
case 'toggle':{const t=s.tasks.find(t=>t.id===action.id);if(!t)throw Error('Task not found');t.done=!t.done;break}
case 'delete':s.tasks=s.tasks.filter(t=>t.id!==action.id);break;
 default:throw Error('Unknown action');}return validate(s)}
const stats=s=>({level:s.levels.length+1,aura:Math.floor(s.levels.length/20),total:s.available.length+s.legacy.reduce((a,b)=>a+b,0)});
const api={cats,day,fresh,validate,apply,stats};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MonaCore=api;
})(globalThis);
