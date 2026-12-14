'use strict'
const $=id=>document.getElementById(id),c=$('arena').getContext('2d'),{abs,sin,cos,max,min,floor,random,PI,sign}=Math,clamp=(v,a,b)=>max(a,min(v,b))
const names=['Luke Tsosie','Hank Kingbird','Calvin Sixkiller','Elena Thomas','Sage Harjo','Marcus Lightfoot','Jett Sixkiller','Brecker']
const hue=['#38f6df','#ffae42','#ff5069','#68acff','#64f5a1','#e785ff','#50dfff','#ff5b36']
const roles=['All-rounder','Grappler','Powerhouse','Counter-fighter','Defender']
const moves=['Rescue line','Rescue carry','Line drive','Case closed','Devil’s club','Voice clone','Signal jam','Breakwater']
const desc=['Cast a line to pull Decagon into close range. Follow up with a punch or kick.','Catch a nearby opponent in a rescue carry. Press punch on each pulse of his stroke count during a super.','Drive forward through blows. Walking into a hit cuts damage and prevents stagger.','Wait without attacking to build a stronger counter. Activate just as an opponent strikes.','Grow a thorn shield. Even a normal block hurts the attacker.']
const supers=['Lifeline','Ojibwe stroke count','Goal line','Final ruling','Four hundred and two']
const stages=['Wrangell cabin','Frederick Sound','Sarah Peter’s café','Sam’s basement','Key West marina','The seawall']
const rivals=[5,6,5,6,5,7],intel=['Marcus feints. Watch for the flicker before you commit.','Jett can scramble the bars. Watch his feet.','Marcus remembers your last special. Make him guess twice.','Jett rushes in behind the static.','Marcus has one last recording. Break through to the island.','Brecker holds the seawall. Jump his ground waves.']
const img=src=>{let im=new Image;im.src=src+'.png';return im},heroes=img('heroes'),enemies=img('cpu'),bg=img('stages')
let hero=0,difficulty=1,stage=0,mode='menu',time=0,phase,delay,round,wins,losses,clock,P,E,objects,fx,freeze,shake,staticTime,clone,ai,hook,beat,volume=true,audio,paused=false,result,stroke,skyFlash,roundTime,song=0
let keys=new Set(),buffer=[],queue=[],lastDir=5
function tools(){
 let ic=(n,f,p)=>'<button aria-label="'+n+'" onclick="'+f+'"><svg viewBox="0 0 24 24"><path d="'+p+'"/></svg></button>'
 $('tools').innerHTML=ic('Sound','volume=!volume;tools()','M3 9h4l5-5v16l-5-5H3z'+(volume?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'))+(document.fullscreenEnabled?ic('Fullscreen','full()','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'):'')
}
function full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
function soundStart(){try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
function tone(f,g,d=.12,v=.05,w='triangle'){
 if(!audio||!volume)return
 let n=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime
 n.type=w;n.frequency.value=f;n.frequency.exponentialRampToValueAtTime(g,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(a);a.connect(audio.destination);n.start();n.stop(t+d)
}
function songTick(dt){
 if((song-=dt)>0)return;song=.16-stage*.005;beat=(beat+1)%32
 let k=[55,65.41,48.99,73.42][floor(beat/8)]*2**(stage/12)
 if(beat%4===0)tone(135,34,.25,.11,'sine')
 if(beat%4===2)tone(740,51,.09,.035,'sawtooth')
 if(beat%2===0)tone(k,k*.98,.3,.074)
 if([3,6,11,14,19,22,25,27,30].includes(beat))tone(k*(beat%3?4:6),k*4,.23,.025,'square')
}
function portrait(b,i){if(heroes.naturalWidth)b.getContext('2d').drawImage(heroes,i*heroes.width/5+4,0,heroes.width/5-8,heroes.height,0,0,b.width,b.height)}
function choose(i){
 hero=(i+5)%5;document.body.style.setProperty('--a',hue[hero]);portrait($('big'),hero)
 $('bio').innerHTML='<span>'+roles[hero]+'</span><h2>'+names[hero]+'</h2>'
 $('skill').innerHTML='<h3>'+moves[hero]+'</h3><p>'+desc[hero]+'</p>'
 ;[...$('roster').children].forEach((e,j)=>{e.classList.toggle('active',hero===j);e.setAttribute('aria-pressed',hero===j)})
 tone(330+hero*80,630)
}
function diff(i){difficulty=i;document.querySelectorAll('#options button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})}
function menu(){mode='menu';resume();$('end').hidden=$('screen').hidden=true;$('select').hidden=false;tools();choose(hero)}
function dialog(html){keys.clear();queue=[];paused=true;$('overlay').innerHTML='<section>'+html+'</section>';$('overlay').hidden=false}
function resume(){paused=false;$('overlay').hidden=true;keys.clear();queue=[];buffer=[]}
function guide(){
 dialog('<small>'+names[hero]+' &nbsp; / &nbsp; '+roles[hero]+'</small><h2>Move list</h2><dl><dt>A D / ← →</dt><dd>Move · Hold away to block</dd><dt>W S / ↑ ↓</dt><dd>Jump or crouch</dd><dt>J / K</dt><dd>Punch / Kick · Also in air</dd><dt>Space</dt><dd>Guard</dd><dt>↓ ↘ → + J</dt><dd>Fireball · Shortcut I</dd><dt>↓ ↘ → + K</dt><dd>'+moves[hero]+' · Shortcut L</dd><dt>U / J + K</dt><dd>'+supers[hero]+' · Full meter</dd></dl><p><strong>'+moves[hero]+'.</strong> '+desc[hero]+'</p><p>Reverse horizontal inputs when facing left. Win two rounds per stage. Esc pauses. On touchscreens, use SP for your special and ORB for a fireball.</p><button class=gold onclick="resume()">'+(mode==='menu'?'Back':'Resume')+'</button>'+(mode==='fight'?'<button onclick="menu()">Fighter select</button>':''))
}
function pauseGame(){if(mode!=='fight'||paused)return;dialog('<small>Stage 0'+(stage+1)+' / 06</small><h2>Paused</h2><p>'+intel[stage]+'</p><button class=gold onclick="resume()">Resume</button><button onclick="guide()">Move list</button><button onclick="menu()">Fighter select</button><button onclick="volume=!volume;pauseAudio(this)">'+(volume?'Mute':'Enable audio')+'</button>')}
function pauseAudio(el){el.textContent=volume?'Mute':'Enable audio'}
function begin(){soundStart();stage=0;match()}
function match(){mode='fight';$('select').hidden=true;$('screen').hidden=false;resume();wins=losses=0;round=1;beat=song=0;clone='fire';reset()}
function fighter(i,x,d){return {i,x,d,y:0,vx:0,vy:0,walk:0,hp:100,bar:0,stun:0,flash:0,guard:0,shield:0,wait:0,duck:false,act:null,combo:0,comboTime:0,tag:'',tagTime:0,air:false,carry:0}}
function reset(){
 P=fighter(hero,365,1);E=fighter(rivals[stage],1235,-1)
 objects=[];fx=[];keys.clear();queue=[];buffer=[];lastDir=5;phase='intro';delay=round===1?2.3:1.45;clock=60;staticTime=freeze=shake=skyFlash=roundTime=0;ai={next:.55,move:0,guard:0};stroke=hook=null;tone(110,390,.35)
}
function tag(a,str,len=.83){a.tag=str.toUpperCase();a.tagTime=len}
function endRound(){
 result=P.hp===E.hp?'draw':P.hp>E.hp?'win':'loss';if(result==='win')wins++;if(result==='loss')losses++
 phase='finish';delay=2.1;staticTime=0;stroke=null;objects=[];tone(190,38,.79,.12,'sawtooth')
}
function after(){
 if(wins===2){if(++stage===6)return ending();match()}
 else if(losses===2)dialog('<small>Stage 0'+(stage+1)+' · '+stages[stage]+'</small><h2>Continue?</h2><p>'+intel[stage]+'</p><button class=gold onclick="match()">Retry stage</button><button onclick="menu()">Fighter select</button>')
 else{round++;reset()}
}
function ending(){
 mode='end';$('screen').hidden=true;$('end').hidden=false;keys.clear()
 $('end').innerHTML='<article><small>The glass house &nbsp; / &nbsp; Ravin Sixkiller</small><h2>“Will you stay<br>with me?”</h2><p>Sage has heard this question before.</p><button class=gold onclick="refuse()">No</button></article>';tone(220,220,3)
}
function refuse(){
 $('end').innerHTML='<article><small>Sage Harjo &nbsp; / &nbsp; 402</small><p>“No. Not today, not tomorrow, not ever. I’ve told you four hundred and two times. It was always going to be no.”</p><p>“Four hundred and two,” he said.</p><p>He put the gun on the table and unlocked the door.</p><h2>The long way home</h2><p style="font-size:16px">Based on the novel by Roscoe Sincero</p><button class=gold onclick="menu()">Play again</button></article>'
 ;[220,330,440,554,660].forEach((v,i)=>setTimeout(()=>tone(v,v,2,.06),i*240))
}
const mapping={ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s',Space:' ',KeyJ:'j',KeyK:'k',KeyI:'i',KeyL:'l',KeyU:'u',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'}
const down=k=>keys.has(k),axis=()=>+down('d')-down('a')
function direction(){
 let f=axis()*P.d,n=down('s')?2+f:5+f
 if(n!==lastDir){lastDir=n;if(n!==5)buffer.push([n,time]);buffer=buffer.filter(v=>time-v[1]<.52).slice(-5)}
}
function press(k){
 if(paused||mode!=='fight'||phase!=='live')return
 keys.add(k);direction()
 if(k==='w')queue.push(['jump',time])
 if(!'jkilu'.includes(k))return
 if(stroke){if(k==='j')tapStroke();return}
 let roll=buffer.filter(v=>time-v[1]<.52).map(v=>v[0]).join('').endsWith('236')
 let a=({j:'punch',k:'kick',i:'fire',l:'skill',u:'super'})[k]
 if((k==='j'||k==='k')&&down('j')&&down('k')&&P.bar>=100){a='super';queue=[];if(P.act&&P.act.t<.075)P.act=null}
 else if(roll&&(k==='j'||k==='k')){a=k==='j'?'fire':'skill';buffer=[]}
 queue.push([a,time])
}
function release(k){keys.delete(k);if(P&&mode==='fight')direction()}
document.addEventListener('pointerdown',soundStart)
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.key==='Escape'){if(paused&&(mode==='menu'||losses!==2||delay>0))resume();else pauseGame();return}
 if(paused||mode==='end')return
 if(mode==='menu'){if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(hero+(e.key==='ArrowLeft'?-1:1));else if(e.key==='Enter'&&document.activeElement===document.body)begin();return}
 let k=mapping[e.code];if(k){e.preventDefault();press(k)}
})
addEventListener('keyup',e=>release(mapping[e.code]))
window.onblur=()=>{keys.clear();if(mode==='fight'&&phase==='live')pauseGame()}
function init(){
 for(let group of [['a','s','d','w'],[' ','j','k','l','i','u']]){
 let d=document.createElement('div')
 for(let k of group){let b=document.createElement('button');b.textContent=({a:'◀',s:'▼',d:'▶',w:'▲',' ':'BLK',j:'P',k:'K',l:'SP',i:'ORB',u:'MAX'})[k];b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)};b.onlostpointercapture=()=>release(k);d.append(b)}$('touch').append(d)}
 $('roster').innerHTML=names.slice(0,5).map((n,i)=>'<button class=portrait onclick="choose('+i+')" aria-label="'+n+'"><canvas width=384 height=768></canvas><b>'+n.split(' ')[0]+'</b></button>').join('')
 ;['Story','Arcade','Expert'].forEach((v,i)=>$('options').insertAdjacentHTML('beforeend','<button onclick="diff('+i+')">'+v+'</button>'))
 function portraits(){document.querySelectorAll('.portrait canvas').forEach(portrait);choose(hero)}
 if(heroes.complete)portraits();else heroes.onload=portraits
 diff(1);menu()
}
init()
// Startup, recovery end, reach, damage
const data={punch:[.08,.30,190,8],kick:[.16,.49,245,13],fire:[.24,.70,0,10],rope:[.23,.68,0,11],carry:[.13,.62,163,24],rush:[.12,.58,190,17],counter:[.04,.61,0,0],thorn:[.05,.63,0,0],feint:[.08,.38,0,0],jam:[.19,.72,0,0],wave:[.25,.81,0,16],super:[.21,.85,0,27]}
const specials=['rope','carry','rush','counter','thorn','feint','jam','wave']
function attack(a,type){
 if(a.act||a.stun>0||a.carry>0||stroke)return false
 if(type==='jump'){if(!a.y){a.vy=1150;a.vx=(a===P?axis():a.d)*435;tone(152,441,.22);a.guard=0}return true}
 if(a.y>0&&(!['punch','kick'].includes(type)||a.air))return false
 if(type==='super'&&a.bar<100){tag(a,'Build meter');return true}
 if(type==='skill')type=specials[a.i]
 if(a===P&&(type==='fire'||specials.includes(type)))clone=type
 if(type==='counter'||type==='thorn')a.shield=.56
 if(type==='super'){a.bar=0;skyFlash=.24;tag(a,a===P?supers[hero]:'Undertow',1);tone(120,880,.48,.13);if(a.i===1){stroke={t:0,n:0,hits:0};return true}}
 else if(type!=='punch'&&type!=='kick')tag(a,type==='fire'?'Signal flare':moves[specials.indexOf(type)])
 a.act={type,t:0,d:a.d,done:false,hit:false,low:a.duck,air:a.y>0};if(a.y)a.air=true
 a.guard=0;if(type!=='counter')a.wait=0
 tone(185,65,.15,.04,'sawtooth');return true
}
function tapStroke(){
 let s=stroke
 if(s.n<4&&abs(s.t-(.55+.56*s.n))<.185){s.hits++;s.n++;tone(310+s.hits*100,720,.18);burst(P.x,530,hue[1],12)}
}
function pulse(a,b){
 let t=a.act.type
 if(t==='feint'){a.x=clamp(a.x-145*a.d,90,1510);burst(a.x,530,hue[5],19);return}
 if(t==='jam'){staticTime=3.8;skyFlash=.1;tone(900,70,.4,.04,'square');return}
 if(['fire','wave','rope','super'].includes(t)){
 objects.push({a,b,x:a.x+88*a.d,y:t==='wave'?65:166,v:a.d*(t==='rope'?1120:t==='super'?950:735),t,r:t==='super'?76:36,dmg:data[t][3],life:t==='rope'?.94:2.3})
 tone(590,82,.4,.06,'sawtooth')
 }
}
function burst(x,y,col,n=18){for(let i=0;i<n;i++){let q=random()*PI*2,r=180+random()*720;fx.push({x,y,col:i%3?col:'#fff',vx:cos(q)*r,vy:sin(q)*r,t:.13+random()*.21})}}
function hit(a,b,dmg,k){
 if(b.hp<=0)return
 let dir=sign(b.x-a.x)||a.d,block=b.guard>0||b.shield>0
 if(k==='carry')block=false
 if(b.shield>0&&b.act?.type==='counter'){
 b.shield=0;b.act=null;tag(b,'Counter!');hit(b,a,14+floor(b.wait*12),'return');b.wait=0;return
 }
 if(a===E)dmg*=([.66,.91,1.12][difficulty])*(a.i===7?1.18:1)
 let armor=b.i===2&&(b.walk===b.d||b.act?.type==='rush')&&k!=='carry'
 if(block){
 if(b.i===4||b.act?.type==='thorn'){a.hp=max(0,a.hp-(b.shield>0?13:5));a.vx=-dir*265;tag(b,'Thorns')}
 dmg=k==='super'?6:0;b.vx=dir*145;tag(a,'Blocked',.37)
 }else{
 if(armor){dmg*=.55;tag(b,'Armor')}
 else{b.act=null;b.shield=0;b.stun=k==='carry'?.62:k==='rope'?.48:.25;b.vx=dir*(k==='super'?990:k==='kick'?550:300);if(k==='super')b.vy=610}
 if(k==='rope'){hook={a,b,t:.31};b.vx=0}
 if(k==='carry'){b.carry=.56;b.vx=0;b.vy=0;b.sling=a}
 a.combo=a.comboTime>0?a.combo+1:1;a.comboTime=.69
 }
 dmg=Math.round(dmg);b.hp=max(0,b.hp-dmg);a.bar=min(100,a.bar+(block?6:16));b.bar=min(100,b.bar+max(5,dmg))
 b.flash=.105;freeze=block?.033:.067;shake=block?4:k==='super'?22:10
 burst(b.x-dir*62,750-b.y-160,block?'#58dfff':'#ffb52c',block?10:23)
 tone(block?412:124,28,.18,.11,'sawtooth');tone(144,30,.22,.15,'sine')
}
function brain(dt){
 ai.next-=dt;ai.guard-=dt
 if(ai.next>0||E.stun>0||E.act||E.y>0)return
 let dist=abs(P.x-E.x),r=random(),hard=difficulty*.11+stage*.028
 ai.next=.41+random()*.32-hard;ai.move=0
 if((objects.some(o=>o.a===P&&abs(o.x-E.x)<455)||P.act&&dist<230)&&random()<.26+hard){ai.guard=.4;return}
 if(E.bar>=100&&random()<.68){attack(E,'super');return}
 if(E.i===5&&r<.21){
 let t=random()<.32?'feint':clone
 attack(E,t);tag(E,t==='feint'?'Feint':'Voice clone · '+(t==='fire'?'Flare':moves[specials.indexOf(t)]));return
 }
 if(E.i===6&&r<.19&&staticTime<=0){attack(E,'jam');return}
 if(dist<195){
 if(r>.87){ai.move=-E.d;ai.guard=.31}
 else attack(E,E.i===7&&r<.29?'carry':random()<.5?'kick':'punch')
 }else if(dist<246&&r<.65)attack(E,'kick')
 else if(r<.43)attack(E,E.i===7?'wave':'fire')
 else if(r>.84&&dist<650){attack(E,'jump');ai.next=.27}
 else ai.move=E.d
}
function update(a,b,dt){
 for(let k of ['stun','shield','flash','tagTime','comboTime'])a[k]=max(0,a[k]-dt)
 if(a.carry>0){
 a.carry=max(0,a.carry-dt);let u=1-a.carry/.56
 a.x=clamp(a.sling.x+a.sling.d*143*cos(PI*u),84,1516);a.y=295*sin(u*PI)
 if(!a.carry){a.y=0;shake=14;burst(a.x,740,'#ffd25c');tone(88,22,.24,.16)}return
 }
 if(!a.act)a.d=sign(b.x-a.x)||a.d
 let dir=a===P?axis():ai.move,free=!a.act&&!a.stun&&!a.y&&!a.vy&&!stroke
 a.walk=free?dir:0;a.duck=free&&a===P&&down('s')
 a.guard=free&&(a===P?down(' ')||dir===-a.d:ai.guard>0)?1:0
 if(a.i===3&&free)a.wait=min(1.5,a.wait+dt)
 if(a.walk&&!a.duck&&!(a===P&&down(' ')))a.x+=dir*dt*(a===E?288+stage*14+difficulty*24:[423,323,330,410,393][hero])*(a.guard?.64:1)
 if(a.y||a.vy){a.y=max(0,a.y+a.vy*dt);a.vy-=2530*dt;if(a.y===0){a.vy=0;a.air=false;a.vx=0}}
 a.x+=a.vx*dt;if(!a.y)a.vx*=Math.exp(-9*dt)
 let z=a.act
 if(z){
 let k=z.type,[startup,len,range,dmg]=data[k]
 z.t+=dt
 if(k==='rush'&&z.t<.4)a.x+=z.d*dt*940
 if(z.t>=startup&&!z.done){z.done=true;pulse(a,b)}
 if(range&&!z.hit&&z.t>=startup&&z.t<=startup+(z.air?.25:k==='rush'?.29:.122)){
 let dy=b.y-a.y,dx=(b.x-a.x)*z.d
 if(dx>-24&&dx<=range&&abs(dy)<(z.air?215:162)&&!(b.duck&&k==='punch'&&!z.low)&&!(k==='carry'&&b.y>0)){z.hit=true;hit(a,b,dmg+(z.air?3:0),k)}
 }
 if(z.t>=len)a.act=null
 }
 a.x=clamp(a.x,85,1515)
}
function run(dt){
 if(freeze>0){freeze-=dt;return}
 songTick(dt);roundTime+=dt;shake=max(0,shake-46*dt);skyFlash=max(0,skyFlash-dt)
 fx=fx.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1350*dt;return p.t>0})
 if(phase!=='live'){delay-=dt;if(delay<0){if(phase==='intro'){phase='live';tone(270,69,.28,.12);ai.next=.53}else after()}return}
 staticTime=max(0,staticTime-dt)
 if(stroke){
 let s=stroke;s.t+=dt
 if(s.t>.55+.56*s.n+.185&&s.n<4)s.n++
 if(s.t>2.67){stroke=null;hit(P,E,10+7*s.hits,'super');tag(P,s.hits+' / 4 beats')}
 return
 }
 clock=max(0,clock-dt)
 queue=queue.filter(v=>time-v[1]<.18)
 if(queue.length&&attack(P,queue[0][0]))queue.shift()
 if(E.y>0&&E.vy<0&&abs(P.x-E.x)<235&&!E.air)attack(E,'kick')
 brain(dt);update(P,E,dt);update(E,P,dt)
 if(hook){let h=hook;h.t-=dt;h.b.x+=(h.a.x+h.a.d*118-h.b.x)*min(1,dt*17);if(h.t<=0)hook=null}
 if(abs(P.x-E.x)<117&&abs(P.y-E.y)<165&&!P.carry&&!E.carry){
 let d=sign(P.x-E.x)||1,o=(117-abs(P.x-E.x))/2
 P.x=clamp(P.x+o*d,85,1515);E.x=clamp(E.x-o*d,85,1515)
 }
 objects=objects.filter(o=>{
 o.x+=o.v*dt;o.life-=dt
 let b=o.b
 if(abs(b.x-o.x)<55+o.r&&o.y+o.r>b.y&&o.y-o.r<b.y+(b.duck?104:285)){
 hit(o.a,b,o.dmg,o.t);return false}
 return o.x>-50&&o.x<1650&&o.life>0
 })
 if(P.hp<=0||E.hp<=0||clock<=0)endRound()
}
