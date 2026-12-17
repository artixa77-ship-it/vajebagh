import {packager} from '@electron/packager';
import {cp, readFile, writeFile, rm, mkdir, rename} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {basename, join} from 'node:path';

const {name,version}=JSON.parse(await readFile('package.json','utf8'));
const targets=process.argv.slice(2);
if(!targets.length) targets.push(...(process.platform==='darwin'?['darwin','win32']:['win32']));
const stage='.desktop';
const out='release';
await mkdir(out,{recursive:true});
await rm(stage,{recursive:true,force:true});
await cp('dist',stage,{recursive:true});
await cp('desktop/main.cjs',join(stage,'main.cjs'));
await cp('node_modules/@fontsource-variable/vazirmatn/LICENSE',join(stage,'Vazirmatn-LICENSE.txt'));
await cp('node_modules/phaser/LICENSE.md',join(stage,'Phaser-LICENSE.md'));
await writeFile(join(stage,'package.json'),JSON.stringify({name,version,main:'main.cjs'}));
for(const platform of targets){
  if(!['darwin','win32'].includes(platform))throw Error('Use darwin or win32');
  const mac=platform==='darwin';
  if(mac && process.platform!=='darwin')throw Error('Build the macOS app on a Mac.');
  const arch=mac?process.arch:'x64';
  const [dir]=await packager({
    name:'VazheBagh',dir:stage,out,platform,arch,electronVersion:'45.8.1',
    appBundleId:'com.artixa.vazhebagh',overwrite:true,prune:false,asar:true,
    ...(mac?{}:{win32metadata:{ProductName:'VazheBagh'}})
  });
  const folder=basename(dir);
  const zip='VazheBagh-'+version+'-'+(mac?'macOS':'Windows')+'-'+arch+'.zip';
  const temp=join(out,'working.zip');
  await rm(temp,{force:true});
  if(mac){
    const bundle=join(dir,'VazheBagh.app');
    execFileSync('codesign',['--force','--deep','--sign','-',bundle]);
    execFileSync('ditto',['-c','-k','--keepParent',bundle,temp]);
  }else if(process.platform==='win32'){
    execFileSync('tar.exe',['-a','-cf','working.zip',folder],{cwd:out});
  }else{
    execFileSync('zip',['-qr','working.zip',folder],{cwd:out});
  }
  await rename(temp,join(out,zip));
  console.log(join(out,zip));
}
await rm(stage,{recursive:true,force:true});
