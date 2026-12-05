import {existsSync} from 'node:fs';
import {resolve,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
const portable=resolve(import.meta.dirname,'../.tools/playwright/index.mjs');
let module=process.env.PLAYWRIGHT_MODULE||(existsSync(portable)?pathToFileURL(portable).href:'playwright-core');
if(isAbsolute(module))module=pathToFileURL(module).href;
export const {chromium}=await import(module);
