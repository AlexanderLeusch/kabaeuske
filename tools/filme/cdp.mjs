import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const EXE='C:/Program Files/Google/Chrome/Application/chrome.exe';
export {sleep};
export async function chrome(port,dir,{w=1280,h=860,scale=1.5}={}) {
  mkdirSync(dir,{recursive:true});
  const p=spawn(EXE,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','--hide-scrollbars','--enable-unsafe-swiftshader','--window-size='+w+','+h,'about:blank'],{stdio:'ignore'});
  let list;
  for(let i=0;i<60&&!list;i++){await sleep(250);try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();}catch{}}
  const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const wait=new Map(), logs=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=wait.get(m.id);wait.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result);}
    else if(m.method==='Runtime.exceptionThrown')logs.push(m.params.exceptionDetails.exception?.description);
    else if(m.method==='Runtime.consoleAPICalled')logs.push(m.params.args.map(a=>a.value??a.description).join(' '));};
  const send=(method,params={})=>new Promise((a,b)=>{wait.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params}));});
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile:false});
  const ev=async(expression)=>{const r=await send('Runtime.evaluate',{expression:`(async()=>{${expression}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||'eval');return r.result.value;};
  const go=async url=>{await send('Page.navigate',{url});await sleep(1500);};
  const shot=async()=>Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64');
  return {send,ev,go,shot,logs,close:async()=>{try{await send('Browser.close');}catch{}p.kill();}};
}
