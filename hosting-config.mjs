import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const input=process.env.DSOOM_PRIVATE_GUIDE;
if(!input) throw Error('Missing private-guide destination');
let target;
try { target=new URL(input); } catch { throw Error('Invalid private-guide destination'); }
if(target.protocol!=='https:' || target.username || target.password || target.port || target.search ||
   !/^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/.test(target.hostname) || target.pathname!=='/guide/' ||
   (target.hash && target.hash!=='#camera')) throw Error('Invalid private-guide destination');
target.hash='#camera';
const html=readFileSync(new URL('dist/index.html',import.meta.url),'utf8');
const hashes=tag=>[...html.matchAll(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>','g'))]
  .map(([,code])=>"'sha256-"+createHash('sha256').update(code).digest('base64')+"'");
const csp=[
  "default-src 'none'", "script-src "+hashes('script').join(' '),"style-src "+hashes('style').join(' '),
  "base-uri 'none'", "connect-src 'none'", "form-action 'none'", "frame-ancestors 'none'", "frame-src 'none'"
].join('; ');
const config={hosting:{site:'dsoom-family-guide',public:'dist',ignore:['**/.*','**/node_modules/**'],
  redirects:[{source:'/baby-room',destination:target.href,type:302}],
  headers:[{source:'**',headers:[
    {key:'Cache-Control',value:'no-cache'},{key:'Content-Security-Policy',value:csp},
    {key:'Referrer-Policy',value:'no-referrer'},{key:'X-Content-Type-Options',value:'nosniff'},
    {key:'Cross-Origin-Opener-Policy',value:'same-origin'}
  ]}]
}};
writeFileSync(new URL('firebase.private.generated.json',import.meta.url),JSON.stringify(config,null,2));
