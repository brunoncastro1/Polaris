const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function load(file,imports={}){
  const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const context={exports:{},Buffer,Blob,URL,Date,process,AbortSignal,require(name){if(name in imports)return imports[name];if(name==='server-only')return {};if(name.startsWith('node:'))return require(name);throw new Error('Unexpected dependency: '+name);}};
  vm.runInNewContext(code,context);return context.exports;
}
const origin=load('src/lib/client-origin.ts');
const core=load('src/lib/activation-core.ts');
const noEffects=()=>{throw new Error('Rendering an email must never create access, publish data or send messages.');};
const service=load('src/lib/service-email.ts',{'./client-origin':origin,'./format':{fmtDate:()=> 'December 4, 2026'}});
const email=load('src/lib/report-email.ts',{'./service-email':service,'resend':{Resend:class{constructor(){noEffects()}}},'./supabase/admin':{supabaseAdmin:noEffects},'./format':{fmtDate:()=> 'December 4, 2026'},'./client-origin':origin,'./client-domain':{assertClientDomainReady:noEffects},'./portal-activation':{issueClientActivation:noEffects}});
const base={firstName:'Allison',company:'Sample company',title:'Initial Deep Cleaning',date:'2026-12-04',email:'client@example.test',portalUrl:origin.clientUrl('/portal/visits/example')};
const issued=core.newActivation(1000000);
assert.equal(issued.token.length,43);assert.equal(issued.hash.length,64);assert.equal(Date.parse(issued.expiresAt)-1000000,7*24*60*60*1000);
assert.notEqual(issued.hash,issued.token);assert.equal(core.activationDigest('../bad'),null);
assert.equal(core.activationIsCurrent(issued.expiresAt,issued.hash,issued.hash,false,1000001),true);
assert.equal(core.activationIsCurrent(issued.expiresAt,issued.hash,issued.hash,true,1000001),false);
assert.equal(core.activationIsCurrent(issued.expiresAt,'superseded',issued.hash,false,1000001),false);
assert.equal(core.activationIsCurrent(issued.expiresAt,issued.hash,issued.hash,false,Date.parse(issued.expiresAt)),false);
const client={...base,activationUrl:origin.clientUrl('/activate/'+issued.token),expiresAt:'2026-12-12T06:00:00Z'};
const html=email.welcomeReportEmailHtml(client),text=email.welcomeReportEmailText(client);
for(const output of [html,text]){assert.ok(!output.includes('/admin'));assert.ok(!output.includes('vercel.app'));assert.ok(!output.includes('Preview:'));assert.ok(!output.includes('Nothing has been sent'));assert.ok(output.includes('(847) 383-7869'));assert.ok(!output.includes('(312) 731-3883'));assert.ok(output.includes('Founder'));assert.ok(!output.includes('Demo only'));assert.ok(output.includes('expires on'));}
assert.ok(html.includes('Dear Allison,'));assert.ok(html.includes('Your service has been completed'));assert.ok(html.includes('https://portal.polarisproclean.com/logo.png'));
const preview=email.welcomeReportEmailHtml({...base,portalUrl:'https://untrusted.example/admin',preview:true,logoSrc:'cid:polaris-logo'});
assert.ok(preview.includes('Demo only'));assert.ok(!preview.includes('untrusted.example'));assert.ok(!preview.includes('/admin'));assert.ok(!preview.includes('/activate/'));assert.ok(preview.includes('cid:polaris-logo'));
assert.throws(()=>email.welcomeReportEmailHtml({...base,portalUrl:'https://portal.polarisproclean.com/admin'}));
assert.throws(()=>email.welcomeReportEmailHtml({...base,portalUrl:'https://polaris-three-sand.vercel.app/portal'}));
assert.throws(()=>email.welcomeReportEmailHtml({...client,expiresAt:undefined}));
console.log('Passed: 7-day expiry, used/superseded rejection, canonical-domain links, no admin URLs, inert test button, HTML/plain text and zero preview side effects.');

async function checkAtomicRedemption(){
  const files=new Map();let creates=0,sessions=0;
  const contact={id:'contact-example',client_id:'company-example',email:'client@example.test',name:'Sample client',auth_user_id:null};
  const visit={client_id:contact.client_id,status:'completed'};
  const bucket={
    async upload(key,body,options){if(files.has(key)&&!options.upsert)return {error:{statusCode:'409'}};files.set(key,Buffer.from(body).toString());return {error:null};},
    async download(key){return {data:files.has(key)?new Blob([files.get(key)]):null,error:null};},
    async exists(key){return {data:files.has(key),error:null};}
  };
  const db={storage:{from:()=>bucket},from(table){let change;return {select(){return this},eq(){return this},update(value){change=value;return this},async single(){if(table==='client_users'){if(change)Object.assign(contact,change);return {data:{...contact},error:null}}return {data:visit,error:null}},async maybeSingle(){return {data:null,error:null}}}},auth:{admin:{async createUser(args){creates++;return {data:{user:{id:'new-example-user',email:args.email}},error:null}},async getUserById(){return {data:{user:null},error:null}},async updateUserById(){throw new Error('A new account must not update an unrelated account.')}}}};
  const activation=load('src/lib/portal-activation.ts',{'./supabase/admin':{supabaseAdmin:()=>db},'./supabase/server':{supabaseServer:async()=>({auth:{async signInWithPassword(){sessions++;return {error:null}}}})},'./activation-core':core,'./client-origin':origin});
  const invite=await activation.issueClientActivation(contact.id,'visit-example');
  const token=new URL(invite.url).pathname.split('/').pop();
  assert.ok(await activation.readClientActivation(token));assert.ok(await activation.readClientActivation(token));assert.equal(creates,0,'GET/scanner requests must not create accounts');
  const outcomes=await Promise.allSettled([activation.redeemClientActivation(token,'Example-password-for-mocked-test'),activation.redeemClientActivation(token,'Example-password-for-mocked-test')]);
  assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);assert.equal(creates,1);assert.equal(sessions,1);assert.equal(await activation.readClientActivation(token),null);
  console.log('Passed: read-only landing, atomic single-use claim, concurrent replay rejection and one account/session in mocked storage only.');
}
checkAtomicRedemption().catch(error=>{console.error(error.message);process.exitCode=1});

