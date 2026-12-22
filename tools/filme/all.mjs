// Rechnet die drei Filme gleichzeitig: node all.mjs <repo>
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
const repo=process.argv[2];
mkdirSync(repo+'/videos',{recursive:true});
const files={mit:'platz-selbst-waehlen',ohne:'nur-ticket',zuteilung:'tischzuteilung'};
await Promise.all(Object.entries(files).map(([name,file])=>new Promise(done=>{
  spawn('node',['build.mjs',repo,name,'film',repo+'/videos/'+file+'.mp4'],{stdio:'inherit'}).on('exit',code=>{if(code)console.log(name,'Fehler',code);done();});
})));
