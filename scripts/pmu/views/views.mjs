import fs from 'node:fs';
import {createHash} from 'node:crypto';
const sections={
  '/':'start', '/galeria/':'gallery', '/makijaz-permanentny-brwi/':'brows',
  '/o-mnie/':'story', '/poradnik/':'find', '/cennik-makijaz-permanentny/':'plan',
  '/poradnik/makijaz-permanentny-ust-tychy-kolor-i-korekta/':'tones', '/kontakt/':'contact'
};
export async function makeViews(save,only){
 const decorators={};
 for(const [path,name] of Object.entries(sections)){
   if(only && only!==name)continue;
   const {default:mount}=await import('./'+name+'.mjs');
   const assets=[];
   for (const ext of ['css','js']){
     const local=new URL('./'+name+'.'+ext,import.meta.url);
     if(!fs.existsSync(local))continue;
     const data=fs.readFileSync(local,'utf8');
     const token=createHash('sha256').update(data).digest('hex').slice(0,10);
     const url='/pmu/'+name+'.'+token+'.'+ext;
     save(url,data);
     assets.push(ext==='css'?'<link rel="stylesheet" href="'+url+'">':'<script defer src="'+url+'"></script>');
   }
   decorators[path]=ctx=>{
     mount(ctx);
     ctx.append(ctx.tag(ctx.doc,'head'),assets.join(''));
   };
 }
 return decorators;
}
