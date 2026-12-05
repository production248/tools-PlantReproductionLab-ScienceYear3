import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const root=resolve(import.meta.dirname,'..'), out=resolve(root,'dist');
// Only this checked workspace output is replaced. Development files are never copied.
if(out!==resolve(root,'dist'))throw Error('Invalid output');
await rm(out,{recursive:true,force:true});await mkdir(out);
const sourceHtml=await readFile(resolve(root,'index.html'),'utf8');
const developmentEntry='<script defer src="entry-bootstrap.js"></script>';
if(sourceHtml.split(developmentEntry).length!==2)throw Error('Expected exactly one development entry; refusing to package');
const productionHtml=sourceHtml.replace(developmentEntry,'<script type="module" src="auth-bootstrap.js"></script>');
await writeFile(resolve(out,'index.html'),productionHtml);
await writeFile(resolve(out,'.nojekyll'),'');
const originals=resolve(root,'assets','3d-source');
for(const p of ['app.js','auth-bootstrap.js','edcloud-tool-auth.js','shared-components-loader.js','edcloud-app-icon.png','css','js','assets'])await cp(resolve(root,p),resolve(out,p),{recursive:true,filter:source=>source!==originals&&!source.startsWith(originals+sep)});
console.log('Production-only static package: dist/ (no preview server, no bypass entry)');
