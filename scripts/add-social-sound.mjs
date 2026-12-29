import {spawnSync} from 'node:child_process';
import {rename} from 'node:fs/promises';
import path from 'node:path';
const jobs=[['reto','01_reto_tico.mp4',1,9],['cinco','02_que_tan_tico_sos.mp4',5,8],['palabra','03_adivina_la_palabra.mp4',1,9]];
for(const [dir,file,count,slot] of jobs){
 const folder=path.join('outputs/social-videos',dir), input=path.join(folder,file), temp=path.join(folder,'sound-'+file), duration=dir==='cinco'?49:dir==='reto'?16:18;
 const sounds=[];for(let i=0;i<count;i++){for(let t=0;t<5;t++)sounds.push({at:2+i*slot+1+t,freq:700+t*70,len:.11,vol:.16});sounds.push({at:2+i*slot+6,freq:1047,len:.42,vol:.22});}
 const args=['-y','-i',input];for(const s of sounds)args.push('-f','lavfi','-i',`sine=frequency=${s.freq}:duration=${s.len}:sample_rate=48000`);
 const filters=sounds.map((s,i)=>`[${i+1}:a]volume=${s.vol},adelay=${Math.round(s.at*1000)}|${Math.round(s.at*1000)}[a${i}]`);
 filters.push(`${sounds.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${sounds.length}:duration=longest:normalize=0,alimiter=limit=0.85,apad[aout]`);
 args.push('-filter_complex',filters.join(';'),'-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',String(duration),temp);
 const result=spawnSync('ffmpeg',args,{stdio:'inherit'});if(result.status!==0)throw Error(`ffmpeg failed ${file}`);await rename(temp,input);
}
