// Windows startet diesen Prozess mit einem privaten Eingabekanal.
import tls from 'node:tls';
import {Duplex} from 'node:stream';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {sendGMX} from '../backend/gmx.mjs';

const endpoint='https://uefttrpgvbsfykjagcqg.supabase.co/functions/v1/buchung/bridge';
function connect({hostname,port}) {
  const socket=tls.connect({host:hostname,servername:hostname,port,minVersion:'TLSv1.2',rejectUnauthorized:true});
  const streams=Duplex.toWeb(socket);
  return {...streams,close:async()=>socket.destroy()};
}

async function start() {
  let input='';
  for await (const chunk of process.stdin) input+=chunk;
  const {token,from,password}=JSON.parse(input);
  const credentials={MAIL_FROM:from,GMX_APP_PASSWORD:password,MAIL_COPY:from};
  if(await sendGMX(connect,credentials,null,null)!=='authenticated') return 2;
  if(process.argv.includes('--check')) return 0;
  let failures=0, rejected=0;
  while (true) {
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token},
        redirect:'error',signal:AbortSignal.timeout(10000)});
      if (response.status===403) return 3;
      if (!response.ok) throw new Error();
      const job=await response.json();
      failures=0;
      if (job.to) {
        const sent=typeof job.subject==='string' && typeof job.html==='string' &&
          await sendGMX(connect,credentials,job.to,job)==='accepted';
        // Protokoll ohne Empfängeradresse
        writeFileSync(join(process.env.LOCALAPPDATA,'KabaeuskeMail',sent?'last-send.txt':'last-error.txt'),
          new Date().toISOString() + (!sent?' rejected':job.to===from?' self':' accepted'));
        // Eine vertippte Adresse darf den Versand für alle anderen nicht beenden.
        rejected=sent?0:rejected+1;
        if (rejected>=3) return 4;
        await pause(1200);
        continue;
      }
    } catch {
      if (++failures>=12) return 5;
    }
    await pause(15000);
  }
}
process.exitCode=await start().catch(()=>2);
