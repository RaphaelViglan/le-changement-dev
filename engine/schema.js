export const VERSION='0.1.0', SCHEMA=1, RULES='1.0-candidate';
export const registers=['regulatory','personal','narrative','relational','geographic','scientific','economic','operational','real','technical'];
export const levels=['public','personal','restricted','confidential','mj'];
const integer=x=>typeof x==='string'&&/^(0|[1-9][0-9]*)$/.test(x);
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{2,79}$/.test(x);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
export function createDraft(campaignId){check(id(campaignId),'campaign ID');return {schema:SCHEMA,program:VERSION,rules:RULES,campaignId,revision:'0',mode:'development',clocks:{real:{zone:'Europe/Paris',activated:false},fiction:{seconds:'0'}},character:null,registers:Object.fromEntries(registers.map(k=>[k,[]]))};}
export function createMJ(campaignId){check(id(campaignId),'campaign ID');return {schema:SCHEMA,campaignId,revision:'0',records:[]};}
function records(xs,seen,allowed){check(Array.isArray(xs),'records');for(const r of xs){check(exact(r,['id','visibility','text','authorized']),'record shape');check(id(r.id)&&!seen.has(r.id),'duplicate or invalid ID');seen.add(r.id);check(allowed.includes(r.visibility),'visibility');check(typeof r.text==='string','text');check(Array.isArray(r.authorized)&&r.authorized.every(id)&&new Set(r.authorized).size===r.authorized.length,'authorized');}}
export function validatePlayer(s){check(exact(s,['schema','program','rules','campaignId','revision','mode','clocks','character','registers']),'state shape');check(s.schema===SCHEMA&&s.program===VERSION&&s.rules===RULES,'version');check(id(s.campaignId)&&integer(s.revision)&&s.mode==='development'&&s.character===null,'draft');check(exact(s.clocks,['real','fiction'])&&exact(s.clocks.real,['zone','activated'])&&s.clocks.real.zone==='Europe/Paris'&&s.clocks.real.activated===false&&exact(s.clocks.fiction,['seconds'])&&integer(s.clocks.fiction.seconds),'clocks');check(exact(s.registers,registers),'registers');const seen=new Set([s.campaignId]);for(const k of registers)records(s.registers[k],seen,['public','personal']);return s;}
export function validatePair(s,m){validatePlayer(s);check(exact(m,['schema','campaignId','revision','records'])&&m.schema===SCHEMA&&m.campaignId===s.campaignId&&m.revision===s.revision,'MJ mismatch');const seen=new Set([s.campaignId,...registers.flatMap(k=>s.registers[k].map(r=>r.id))]);records(m.records,seen,levels.slice(2));return true;}
export function exportPlayer(s){validatePlayer(s);return JSON.stringify(s);}
export function importPlayer(raw){return validatePlayer(JSON.parse(raw));}
