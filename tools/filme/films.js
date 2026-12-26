const typed=(from,step,prefix,n)=>Array.from({length:n},(_,i)=>[from+i*step,prefix+(i+1),.01]);
const FILMS={
mit:{kicker:'Theaterkreis Kabäuske',title:'Bereich selbst wählen',sub:'In sechs Schritten zu eurem Abend im Theater',scenes:[
 {step:1,dur:7,title:'Vorstellung wählen',text:'Such dir im Reiter „Buchung“ einen Termin aus. Neben jedem Termin steht, wie viele Karten noch frei sind.',
  shots:[[0,'a2'],[3.1,'a3']],cam:[[0,null],[1.2,'a2.show']],cur:[[0,[640,700]],[1.6,'a2.show']],click:[2.6],ring:[[3.4,6.6,'a3.free']]},
 {step:2,dur:7.5,title:'Personen und Art',text:'Gib an, zu wievielt ihr kommt, und lass „Bereich selbst wählen“ angeklickt. Dann geht es weiter zum Saal.',tip:'Bis zu zehn Personen je Reservierung.',
  shots:[[0,'a3'],[1.9,'a4']],cam:[[0,'a3.show'],[.3,[51,440,741,200]],[4.6,null]],cur:[[0,'a3.show'],[.5,'a4.qty'],[2.6,'a4.fixed'],[4.8,'a4.next']],click:[1.5,3.5,6.4],ring:[[2.6,4.6,'a4.fixed']]},
 {step:3,dur:6.5,title:'Bereich auswählen',text:'Der Saal erscheint in 3D. Wähle das Parkett oder eine der drei Emporen. Überall steht, wie viele Plätze frei sind.',tip:'Lieber schlicht? Über „Plan“ siehst du den Saal in 2D.',
  shots:[[0,'b1']],cam:[[0,null],[1,'b1.hall']],cur:[[0,'a4.next'],[2.2,'b1.e1']],click:[5],ring:[[3,5.6,'b1.e1']]},
 {step:4,dur:9.5,title:'Aussicht prüfen',text:'Deine Auswahl leuchtet violett. Der „Bühnenblick“ zeigt, was ihr von dort aus seht. Den Tisch teilt euch das Team im gewählten Bereich zu.',tip:'Nur das Parkett ist ohne Stufen erreichbar.',
  shots:[[0,'b2'],[4.1,'b5',.5]],cam:[[0,'b2.hall']],cur:[[0,'b1.e1'],[2.2,'b2.view'],[4.8,[700,560]]],click:[3.8]},
 {step:5,dur:9.5,title:'Namen und E-Mail',text:'Trag deine E-Mail-Adresse und alle Gäste mit Vor- und Nachnamen ein. Mit „Zahlungspflichtig reservieren“ ist die Buchung verbindlich.',tip:'Bezahlt wird vor Ort, bar oder mit Karte: 12 € pro Person.',
  shots:[[0,'c1'],...typed(1.1,.11,'c2_',5),...typed(2.4,.11,'c3_',5),...typed(3.8,.11,'c4_',5),[5.6,'c5',.4]],cam:[[0,null],[.4,'c1.booker'],[3,'c1.names'],[5.6,null]],cur:[[0,[900,600]],[.3,'c1.booker'],[1.7,'c1.email'],[3.1,'c1.g2'],[6.2,'c5.finish']],click:[1,2.35,3.75,8.6],ring:[[7,9.4,'c5.finish']]},
 {step:6,dur:9,title:'Bestätigung erhalten',text:'Deine Plätze sind reserviert. Die Bestätigung kommt per E-Mail, mit Datum, Uhrzeit, Bereich und deinem Stornocode.',tip:'Den Stornocode gut aufheben.',
  shots:[[0,'d1']],cam:[[0,null],[.8,'d1.box']],ring:[[1.4,3.6,'d1.code']],mail:[4,'mail1']}],
 end:['Die Plätze gehören erst mit der Bestätigung dir.','Die Reservierung ist verbindlich, gezahlt wird vor Ort.','Stornieren geht bis 14 Tage vor Beginn mit deinem Code.','Wer ohne Absage fehlt, wird als No-Show vermerkt.']},
ohne:{kicker:'Theaterkreis Kabäuske',title:'Nur Ticket reservieren',sub:'Ihr sagt uns eure Wünsche, wir finden den Tisch',scenes:[
 {step:1,dur:7.5,title:'Nur Ticket wählen',text:'Wähle Termin und Personenzahl und dann „Nur Ticket reservieren“. Die Bereichswahl entfällt.',tip:'Die Karten sind trotzdem sofort für euch reserviert.',
  shots:[[0,'e1'],[3.4,'e2']],cam:[[0,null],[1,[51,440,741,200]],[5,null]],cur:[[0,[640,300]],[1.6,'e1.later'],[5,'e2.next']],click:[3.2,6.8],ring:[[3.7,5.2,'e2.later']]},
 {step:2,dur:7.5,title:'Namen und E-Mail',text:'Trag dich, deine E-Mail-Adresse und alle Gäste mit Vor- und Nachnamen ein.',
  shots:[[0,'f1'],[2,'f2'],[3.8,'f3',.5],[5.2,'f4']],cam:[[0,null]],cur:[[0,'e2.next'],[.6,'f1.booker'],[2.4,'f2.email'],[4.2,'f3.g2']],click:[1.7,5],ring:[[2.2,3.7,'f2.email'],[5.4,7.2,'f4.names']]},
 {step:3,dur:10,title:'Wünsche angeben',text:'Mit wem möchtet ihr am Tisch sitzen? Vorne oder auf der Empore? Ohne Stufen? Alles freiwillig.',tip:'Eure eigene Gruppe bleibt möglichst zusammen. Ein Wunsch ist keine Garantie.',
  shots:[[0,'g1'],...typed(2.4,.13,'g2_',5),[5.4,'g3']],cam:[[0,null],[.6,'g1.with'],[3.8,'g3.zone'],[7,null]],cur:[[0,[900,200]],[.9,'g1.with'],[4,'g3.zone'],[7.3,'g3.step']],click:[2.1,5.2],ring:[[2.4,3.8,'g2_5.with'],[5.5,7.2,'g3.zone'],[7.8,9.7,'g3.stepRow']]},
 {step:4,dur:10,title:'Reservieren',text:'Mit „Zahlungspflichtig reservieren“ ist die Buchung verbindlich. Die Bestätigung mit Stornocode kommt per E-Mail.',tip:'Statt der Platznummer steht dort „Platz folgt“.',tipAt:5,
  shots:[[0,'g4'],[3,'h1',.4]],cam:[[0,null],[3.4,'h1.box']],cur:[[0,'g3.step'],[.6,'g4.finish'],[4,[1100,700]]],click:[2.6],ring:[[1.2,2.9,'g4.finish'],[3.8,5.2,'h1.code']],mail:[5.4,'mail2']},
 {step:5,dur:8,title:'Wir teilen zu',text:'Das Team verteilt alle Gäste ohne festen Platz auf die freien Stühle. Der Computer berücksichtigt dabei die Wünsche.',tip:'Wie das genau geht, zeigt das Video zur Tischzuteilung.',
  shots:[[0,'p2']],cam:[[0,null],[3,'p2.room']],ring:[[1,3.2,'p2.run']]}],
 end:['Ticket sofort sicher, der Platz folgt später.','Wünsche sind freiwillig und werden möglichst erfüllt.','Die Reservierung ist verbindlich, gezahlt wird vor Ort.','Stornieren geht bis 14 Tage vor Beginn mit deinem Code.']},
zuteilung:{kicker:'So arbeitet der Tischplaner',title:'Automatische Tischzuteilung',sub:'Vom Sitzwunsch zum fertigen Saalplan',scenes:[
 {step:1,dur:7.5,title:'Buchungen laden',text:'Das Team wählt die Vorstellung. „Laden & verteilen“ holt alle Reservierungen und plant sofort. Wer einen Bereich gewählt hat, sitzt auch dort.',
  shots:[[0,'p2']],cam:[[0,null],[1.2,'p1.show'],[4.8,null]],cur:[[0,[640,600]],[1.4,'p1.show'],[3.2,'p1.imp']],click:[4.5],ring:[[2,3.3,'p1.show'],[3.8,6.4,'p1.imp']]},
 {step:2,dur:9.5,title:'Wünsche verstehen',text:'Der Planer liest jeden Wunsch und übersetzt ihn in eine Regel. Kleine Tippfehler erkennt er.',tip:'Unklare Angaben markiert er, damit das Team nachsieht.',custom:t=>wishScene(t)},
 {step:3,dur:8,title:'Gruppen bilden',text:'Wer zusammen gebucht hat, bleibt zusammen. Aus 132 Gästen werden so 50 Einheiten, die nur gemeinsam umziehen.',tip:'Geteilt wird nur, wenn eine Gruppe an keinen Tisch mehr passt.',custom:t=>groupScene(t)},
 {step:4,dur:10,title:'Erster Plan',text:'Zuerst kommen feste Tische, dann große Gruppen und Gäste mit vielen Wünschen. Jede Einheit bekommt den Tisch, der gerade am besten passt.',custom:t=>greedyScene(t)},
 {step:5,dur:9.5,title:'Punkte vergeben',text:'Jeder Plan bekommt eine Punktzahl. Erfüllte Wünsche bringen Punkte, Verstöße kosten viele.',tip:'So kann der Computer zwei Pläne vergleichen.',custom:t=>scoreScene(t)},
 {step:6,dur:14,title:'Tauschen und verbessern',text:'Jetzt probiert der Planer rund 200.000-mal: eine Gruppe umsetzen oder zwei tauschen. Bessere Pläne behält er.',tip:'Erst verschwinden zu volle Tische, dann steigen die erfüllten Wünsche. Anfangs sind auch Rückschritte erlaubt.',custom:t=>annealScene(t)},
 {step:7,dur:8.5,title:'Der beste gewinnt',text:'Das Ganze läuft sechsmal mit anderem Zufall. Der Plan mit den meisten Punkten wird übernommen.',tip:'Beispiel mit 132 erfundenen Gästen.',custom:t=>bestScene(t)},
 {step:8,dur:8.5,title:'Das Team entscheidet',text:'Offene Wünsche stehen am Rand. Namen lassen sich von Hand verschieben und bleiben dann fest. Zum Schluss: Excel oder Druck.',
  shots:[[0,'p2'],[1.2,'p3',.5]],cam:[[0,null],[2,'p3.side'],[5,null]],ring:[[2.6,5,'p3.kpi']],shotsEnd:1}],
 end:['Gruppen bleiben zusammen, gewählte Bereiche gelten fest.','Wünsche zählen, Konflikte und volle Tische kosten viel.','Hunderttausende Tauschversuche, der beste Plan gewinnt.','Das letzte Wort hat immer das Team.']}
};
let TR;
const HUE=['#96467e','#c98500','#4d7ea8','#5b8c4a','#b4533c','#7b5fc0','#c25b95','#3f8f8a','#8a6a3d','#6e2f5c'];
const pop=(t,a,d=.45)=>ease((t-a)/d);
function pill(x,y,text,bg,fg){font(29,700);const w=g.measureText(text).width+44;g.fillStyle=bg;rr(x,y-37,w,54,27);g.fill();g.fillStyle=fg;g.fillText(text,x+22,y);return w;}
function wishScene(t){
  const rows=[['Klaus Hoffmann','mit Familie Becker','Zusammen mit 4 Personen','#e3f2e8',C.ok],['Anna Schmitz','mit Hoffmans','Tippfehler: Familie Hoffmann','#e3f2e8',C.ok],['Sandra Lehmann','nicht neben Uwe Brandt','Getrennte Tische','#fae3e5',C.bad],['Julia Krause','gerne vorne','Bereich: vorne','#f3e3ee',C.plum],['Maria Hermes','Tisch 12 (wie jedes Jahr)','Fester Tisch 12','#fdf0d8','#7d5200'],['Beispiel','barrierefrei','Parkett, ohne Stufen','#e4edf6','#2d5b86']];
  font(25,700);g.fillStyle=C.mute;g.letterSpacing='2px';g.fillText('DAS STEHT IN DER LISTE',PX+50,PY+62);g.fillText('DAS VERSTEHT DER PLANER',PX+690,PY+62);g.letterSpacing='0px';
  rows.forEach((r,i)=>{const a=pop(t,.5+i*1.15),b=pop(t,1.05+i*1.15),y=PY+92+i*120;if(!a)return;
    g.globalAlpha=a;g.fillStyle='#faf6f9';rr(PX+40,y,560,102,16);g.fill();g.fillStyle=C.mute;font(24);g.fillText(r[0],PX+66,y+38);g.fillStyle=C.ink;font(31,700);g.fillText('„'+r[1]+'“',PX+66,y+78);
    g.globalAlpha=b;g.strokeStyle=C.lila;g.lineWidth=5;g.lineCap='round';const ax=PX+618,ay=y+51;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+46*b,ay);g.moveTo(ax+46*b-14,ay-12);g.lineTo(ax+46*b,ay);g.lineTo(ax+46*b-14,ay+12);g.stroke();
    pill(PX+690+(1-b)*-20,y+61,r[2],r[3],r[4]);g.globalAlpha=1;});
}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();}
function groupScene(t){
  const k=ease((t-1.8)/2.4);let n=0;const cols=10;
  // Gäste stehen zuerst gemischt in Reihen, danach je Einheit beisammen
  const total=TR.guests;
  TR.units.forEach((u,ui)=>{
    const cx=PX+92+(ui%cols)*118,cy=PY+170+Math.floor(ui/cols)*132;
    if(k>.7){g.globalAlpha=(k-.7)/.3;g.fillStyle='#f6eaf2';g.beginPath();g.arc(cx,cy,50,0,7);g.fill();g.globalAlpha=1;}
    for(let j=0;j<u.n;j++){const q=(n*53)%total;n++;
      const gx=PX+92+(q%22)*50.5,gy=PY+190+Math.floor(q/22)*100,rad=u.n===1?0:u.n<4?15:u.n<7?25:31,a=j/u.n*Math.PI*2-1.57;
      dot(mix(gx,cx+rad*Math.cos(a),k),mix(gy,cy+rad*Math.sin(a),k),mix(15,u.n>8?9:12.5,k),k<.05?'#b9a3b3':HUE[ui%HUE.length]);}
  });
  g.fillStyle=C.deep;font(38,700,'Raleway');g.fillText(k<.5?'132 Gäste':'50 Einheiten',PX+46,PY+76);
}
const ROWS=[[15,16,17,18],[11,12,13,14],[6,7,8,9,10],[1,2,3,4,5]],NAMES=['Empore 3','Empore 2','Empore 1','Parkett'];
const place={};ROWS.forEach((r,i)=>r.forEach((nr,j)=>{place[nr]=[PX+690+(j-(r.length-1)/2)*208,PY+128+i*178];}));
function hall(top){
  ROWS.forEach((r,i)=>{const y=PY+42+i*178;g.fillStyle=i%2?'#f8f1f6':'#f3e8f0';rr(PX+20,y,PW-40,170,14);g.fill();g.fillStyle=C.plum;font(23,700);g.fillText(NAMES[i],PX+38,y+34);
    for(const nr of r){const [x,ty]=place[nr],cap=TR.tables.find(q=>q.nr===nr).cap;for(let s=0;s<cap;s++){const [sx,sy]=seat(nr,s,cap);g.fillStyle='#e2d0dc';g.beginPath();g.arc(sx,sy,14,0,7);g.fill();}
      g.fillStyle='#4a2140';g.beginPath();g.arc(x,ty,35,0,7);g.fill();g.fillStyle='#fff';font(28,700);g.textAlign='center';g.fillText(nr,x,ty+10);g.textAlign='left';}});
  g.fillStyle='#8a4a99';rr(PX+240,PY+766,PW-480,46,10);g.fill();g.fillStyle='#fff';font(26,700);g.textAlign='center';g.fillText('Bühne',PX+PW/2,PY+798);g.textAlign='left';
}
function seat(nr,s,cap){const [x,y]=place[nr];if(s>=cap)return [x+(s-cap)*18-20,y-34];const a=s/cap*Math.PI*2+.39;return [x+61*Math.cos(a),y+61*Math.sin(a)];}
// Sitzpositionen aller Gäste zu einer Verteilung (Einheit → Tischindex)
function seats(tables,order){
  const used={},pos=[];
  for(const u of order||TR.units.map((_,i)=>i)){const ti=tables[u];if(ti==null||ti<0)continue;const T=TR.tables[ti];pos[u]=[];for(let j=0;j<TR.units[u].n;j++){const s=used[T.nr]=(used[T.nr]??-1)+1;pos[u].push(seat(T.nr,s,T.cap));}}
  return pos;
}
let gpos,kpos;
function greedyScene(t){
  hall();
  const ord=TR.greedy;gpos??=(()=>{const tb=[];ord.forEach(([u,ti])=>tb[u]=ti);return seats(tb,ord.map(o=>o[0]));})();
  const step=8/ord.length;let done=0;
  ord.forEach(([u],i)=>{const k=ease((t-.6-i*step)/.6);if(k>0)done+=k>=1;if(k<=0)return;
    TR.units[u].n&&gpos[u].forEach(([x,y],j)=>dot(mix(PX+PW/2+(j-3)*30,x,k),mix(PY-30,y,k),13,HUE[u%HUE.length]));});
  g.fillStyle=C.deep;rr(PX+20,PY+768,204,48,10);g.fill();g.fillStyle='#fff';font(25,700);g.textAlign='center';g.fillText(done+' von '+ord.length,PX+122,PY+801);g.textAlign='left';
}
function scoreScene(t){
  const rows=[['+10','Tischnachbar wie gewünscht',C.ok],['+5','Lieblingsbereich getroffen',C.ok],['+40','Barrierefreier Platz im Parkett',C.ok],['−60','Sitzt bei jemandem, den man meiden wollte',C.bad],['−400','Eine Person zu viel am Tisch',C.bad]];
  rows.forEach((r,i)=>{const a=pop(t,.4+i*1.1);if(!a)return;const y=PY+50+i*122;g.globalAlpha=a;g.fillStyle=i<3?'#eef7f1':'#fcecee';rr(PX+50+(1-a)*40,y,PW-100,104,18);g.fill();
    g.fillStyle=r[2];font(54,700);g.textAlign='right';g.fillText(r[0],PX+240,y+70);g.textAlign='left';g.fillStyle=C.ink;font(35);g.fillText(r[1],PX+290,y+65);g.globalAlpha=1;});
  const a=pop(t,6.2);g.globalAlpha=a;font(30);g.fillStyle=C.mute;lines('Dazu kleine Abzüge, wenn Tische sehr ungleich gefüllt sind. Feste Plätze und feste Tische ändert der Planer nie.',PX+60,PY+715,PW-120,42);g.globalAlpha=1;
}
function annealScene(t){
  hall();
  kpos??=TR.keep.map(k=>seats(k.tables));
  const n=TR.keep.length,seg=11.6/(n-1),q=clamp((t-1)/seg,0,n-1.0001),i=Math.floor(q),k=ease((q-i)/.62);
  TR.units.forEach((u,ui)=>{const a=kpos[i][ui],b=kpos[i+1][ui];a.forEach((p,j)=>{const moved=TR.keep[i].tables[ui]!==TR.keep[i+1].tables[ui],lift=moved?Math.sin(k*Math.PI)*-34:0;dot(mix(p[0],b[j][0],k),mix(p[1],b[j][1],k)+lift,moved&&k>0&&k<1?15:13,HUE[ui%HUE.length]);});});
  const A=TR.keep[i],B=TR.keep[i+1],v=f=>Math.round(mix(f(A),f(B),k));
  g.fillStyle='#2f1129';rr(PX+20,PY+768,204,48,10);g.fill();g.fillStyle='#fff';font(25,700);g.fillText(v(q=>q.score)+' Punkte',PX+38,PY+801);
  g.fillStyle='#2f1129';rr(PX+PW-224,PY+768,204,48,10);g.fill();g.fillStyle=C.gold;g.fillText('Wünsche: '+v(q=>q.pct)+' %',PX+PW-212,PY+801);
}
function bestScene(t){
  TR.runs.forEach((r,i)=>{const a=pop(t,.3+i*.45),win=i===TR.best,b=win?pop(t,3.6):0,x=PX+50+(i%3)*386,y=PY+48+Math.floor(i/3)*204;g.globalAlpha=a;
    g.fillStyle=b>.5?'#96467e':'#f6ecf3';rr(x,y,366,180,18);g.fill();if(b){g.strokeStyle='#f0a93b';g.lineWidth=7*b;rr(x,y,366,180,18);g.stroke();}
    g.fillStyle=b>.5?C.gold:C.mute;font(26,700);g.fillText('Durchlauf '+(i+1)+(b>.5?' · übernommen':''),x+28,y+50);g.fillStyle=b>.5?'#fff':C.deep;font(64,700);g.fillText(Math.round(r*clamp((t-.3-i*.45)/1)),x+28,y+128);font(28);g.fillText('Punkte',x+170,y+128);g.globalAlpha=1;});
  const w=TR.wishes,f=[[w.pct+' %','der Wünsche nach Tischnachbarn'],[w.zone+' %','der Bereichswünsche'],[String(w.conf),'Konflikte']];
  f.forEach((q,i)=>{const a=pop(t,4.6+i*.5);g.globalAlpha=a;const x=PX+50+i*386;g.fillStyle='#eef7f1';rr(x,PY+500,366,270,18);g.fill();g.fillStyle=C.ok;font(86,700);g.fillText(q[0],x+28,PY+610);g.fillStyle=C.ink;font(31);lines(q[1],x+28,PY+668,320,42);g.globalAlpha=1;});
}
