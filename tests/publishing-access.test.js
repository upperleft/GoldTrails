import test from 'node:test';
import assert from 'node:assert/strict';
import {publishingProof, verifyPublishingProof} from '../app/publishing-access.js';
test('publishing signs only a scoped, expiring challenge bound to the owner configuration',()=>{
 const config={origin:'https://gold.example',passwordHash:'private-test-fixture'};
 const challenge='f'.repeat(64),now=Date.now(),proof=publishingProof(config,challenge,now);
 assert.ok(verifyPublishingProof(config,proof,now));
 assert.equal(verifyPublishingProof(config,proof,now+301000),false);
 assert.equal(verifyPublishingProof(config,proof.replace(challenge,'a'.repeat(64)),now),false);
 assert.equal(verifyPublishingProof({...config,passwordHash:'rotated'},proof,now),false);
 assert.throws(()=>publishingProof(config,'invalid'));
});
import {createServer} from '../app/server.js';
import {createAdminHandler} from '../app/admin.js';
test('the owner approval page uses existing owner session, origin and CSRF checks',async t=>{
 const challenge='e'.repeat(64),csrf='a'.repeat(64),cookie='__Host-gold-admin='+'b'.repeat(64),origin='https://gold.example';
 const store={session:async value=>value==='b'.repeat(64)?{authenticated:1,csrf_token:csrf}:null};
 const server=createServer({admin:createAdminHandler({config:{origin,username:'owner',passwordHash:'test secret'},store})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const base='http://127.0.0.1:'+server.address().port+'/admin/publishing-access/';
 const anon=await fetch(base+'?challenge='+challenge,{redirect:'manual'});assert.equal(anon.status,303);
 const page=await fetch(base+'?challenge='+challenge,{headers:{Cookie:cookie}});assert.match(await page.text(),/Approve publishing desk sign-in/);
 assert.equal(page.headers.get('referrer-policy'),'strict-origin','The approval form must preserve the HTTPS origin on browser POSTs without sending the challenge in the referrer');
 const deny=await fetch(base,{method:'POST',headers:{Origin:origin,Cookie:cookie},body:new URLSearchParams({challenge,csrf:'bogus'})});assert.equal(deny.status,403);
 const approved=await fetch(base,{method:'POST',headers:{Origin:origin,Cookie:cookie},body:new URLSearchParams({challenge,csrf})});
 const code=(await approved.text()).match(/<textarea[^>]*>([a-f0-9.]+)<\/textarea>/)[1];
 assert.equal((await fetch(base+'verify/',{headers:{Authorization:'Bearer '+code}})).status,204);
 assert.equal((await fetch(base+'verify/')).status,401);
});
