const $=id=>document.getElementById(id),cv=$('world'),g=cv.getContext('2d'),sky=new Image(),{sin,cos,abs,min,max,PI,hypot}=Math;
sky.src='sky.png'
let w,h,u,mode='home',t=0,age=0,leg=0,remaining=0,lock=0,bank=0,pitch=0,x=0,y=0,dx=0,dy=0,tx=0,ty=0,rad=0,inside=false,boost=false,signal=0,score=0,tries=0,flash=0,talk=0,radio=false,clock=0,hit=0,keys={},finger=null,ambient,master,motor,wind,silent=false,music=0;
const clamp=(n,l,r)=>max(l,min(r,n)),rnd=Math.random,TAU=PI*2;
function resize(){let d=min(devicePixelRatio,1.6,1900/innerWidth);w=innerWidth;h=innerHeight;u=min(h,w*.78);cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0)}
onresize=resize;resize()
function soundIcon(){let off=silent||!ambient;$('audio').ariaLabel=off?'Enable sound':'Mute sound';$('audio').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/><path fill="none" stroke="currentColor" stroke-width="1.7" d="'+(off?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'}
soundIcon()
function initAudio(){
 if(!window.AudioContext)return
 if(ambient){ambient.resume();return}
 let a=ambient=new AudioContext();master=a.createGain();master.gain.value=.58;master.connect(a.destination)
 let buf=a.createBuffer(1,a.sampleRate*3,a.sampleRate),data=buf.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=rnd()*2-1
 let noise=a.createBufferSource(),filter=a.createBiquadFilter();noise.buffer=buf;noise.loop=true;noise.connect(filter);filter.frequency.value=1200;wind=a.createGain();wind.gain.value=.16;filter.connect(wind);wind.connect(master);noise.start()
 motor=a.createGain();motor.gain.value=0;motor.connect(master)
 for(let hz of [42,43,84,126,167,210,253]){let o=a.createOscillator(),v=a.createGain();o.frequency.value=hz;v.gain.value=5/hz;o.connect(v);v.connect(motor);o.start()}
 soundIcon()
}
function sound(){if(!ambient)initAudio();else silent=!silent;if(master)master.gain.setTargetAtTime(silent?0:.58,ambient.currentTime,.03);soundIcon()}
function note(hz,d=.25,v=.12,delay=0,end=hz){if(!ambient)return;let a=ambient,o=a.createOscillator(),amp=a.createGain(),s=a.currentTime+delay;o.connect(amp);amp.connect(master);o.frequency.setValueAtTime(hz,s);o.frequency.exponentialRampToValueAtTime(end,s+d);amp.gain.setValueAtTime(.0001,s);amp.gain.exponentialRampToValueAtTime(v,s+min(.1,d*.12));amp.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d)}
function soundtrack(dt){
 if(!ambient||document.hidden)return
 let play=mode==='flight'
 motor.gain.setTargetAtTime(play?.85+abs(dx)*.26:0,ambient.currentTime,.16);wind.gain.setTargetAtTime(play?.3:.13,ambient.currentTime,.3)
 if((music-=dt)<=0){music=play?1.55:3.1;let a=[73.42,65.41,55,49,73.42,82.41,55,65.41][clock++%8];note(a,4,.14);note(a*1.5,4,.08,.13);note(a*3,4,.04,.28);if(play){note(95,.45,.23,0,32);note(95,.35,.16,.78,32)}}
}
function expand(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>$('screen').hidden=true)}
function state(m){mode=m;resumeReady=false;$('overlay').className='';keys={};finger=null;radio=false;$('menu').hidden=m!=='home';$('overlay').hidden=m!=='panel';$('game').hidden=m!=='flight';$('pause').hidden=m!=='flight';$('screen').hidden=m==='flight'||!document.fullscreenEnabled;$('poster').hidden=$('shade').hidden=m!=='home'&&age>0}
function home(){age=0;state('home')}
function panel(tag,title,copy,action,fn,alt='Main menu',back=home){
 state('panel');if(title==='A face at the window')$('overlay').className='sage';$('paper').innerHTML='<div class=tag>'+tag+'</div><h2>'+title+'</h2>'+copy+'<div class=actions><button id=ok class=primary>'+action+'</button><button id=cancel>'+alt+'</button></div>';$('ok').onclick=fn;$('cancel').onclick=back;$('overlay').scrollTop=0;$('ok').focus({preventScroll:true})
}
function guide(){panel('DHC-2 Beaver  /  22W','Flight controls','<div class=row><strong>WASD / Arrows</strong>Steer the white circle over the other plane.</div><div class=row><strong>Mouse / Touch</strong>Hold and drag anywhere to steer. Release to level out.</div><div class=row><strong>Space / Radio</strong>Hold to transmit in the last stage.</div><div class=row><strong>P / Esc</strong>Pause or resume.</div><p>Keep the plane inside the circle until it turns amber. Follow the turns and watch the clock. Each stage has a checkpoint.</p>','Begin flight',brief)}
function brief(){age=0;initAudio();note(146.83,2,.16);panel('Wrangell Island  /  Alaska','Two-Two-Whiskey','<p>You’re Walter Jack. After fifty years flying these waters, you know every engine on the island. Tonight, a stranger took off from the inlet below the Tsosie cabin. No lights. No flight plan.</p><p>Sage Harjo is missing. Catch the floatplane, read its tail number, and radio Wrangell before the storm closes in.</p><p><b>Arrow keys, WASD or drag</b> to fly. Keep the other aircraft inside your white circle.</p>','Take off',()=>{ace=false;score=tries=0;begin(0)})}
let ace=false,resumeReady=false
function pauseGame(){if(mode!=='flight')return;panel('22W  /  Flight suspended','Paused','<p>Use the arrow keys, WASD or drag to follow the other plane. Keep it inside your circle. Hold Space or the radio button to send the call in the last stage.</p>','Resume',resume);resumeReady=true}
function resume(){resumeReady=false;state('flight')}
function say(who,msg,seconds=4){talk=seconds;$('message').innerHTML='<span><b>'+who+'</b> &nbsp;'+msg+'</span>';note(880,.09,.08);note(620,.12,.07,.1)}
const jobs=['Close the gap','Read the tail number','Transmit to Wrangell'],limits=[46,55,40],needs=[13,16,9],tail='N4471R'
function begin(i){resumeReady=false;state('flight');leg=i;remaining=ace?[32,38,26][i]:limits[i];age=.001;lock=dx=dy=x=y=bank=pitch=signal=hit=0;flash=.3;inside=false;
 $('phase').textContent='0'+(i+1)+' / 03   ·   '+(ace?'ACE':'22W');$('goal').textContent=jobs[i];$('send').hidden=i!==2
 say(['WALTER','WRANGELL','WALTER'][i],['Unlit floatplane southbound. I’m going after it.','Two-Two-Whiskey, say again? Walter, is that you?','I can see her. Get hold of Luke Tsosie.'][i],3.4)}
function finish(){
 let points=Math.round(remaining*100)*(ace?2:1);score+=points;note(440,.8);note(659,1,.12,.2)
 if(leg===0)panel('01 / 03   ·   +'+points+' pts','Visual contact','<p>The stranger is faster. The low clouds are forcing him down to your speed. Through the rain you can just make out a line of paint on his tail.</p><p>Keep him <b>inside the circle</b> to pick out each character. The crosswind is getting stronger.</p>','Move closer',()=>begin(1))
 else if(leg===1)panel('02 / 03   ·   +'+points+' pts','A face at the window','<p>For a second, the glass clears. It’s Sage. She’s trying to tell you something. <i>Ray</i>, maybe. Or <i>go back.</i></p><p>You have the number. <b>N4471R.</b> That last digit might be a one.</p><p>Stay close and <b>hold Space or the radio button</b> while aligned. Wrangell needs to hear it twice.</p>','Key the radio',()=>begin(2))
 else{let best=score;try{best=max(best,Number(localStorage.blackwater||0));localStorage.blackwater=best}catch{}
 panel('Transmission received  /  N4471R','She was fighting','<p>“November four-four-seven… one, I think. Romeo.”</p><p>The plane banks across your path. The Beaver rolls. Black water fills the windshield.</p><p>At first light, a helicopter finds Walter. At the clinic he gives Ray the number one last time, and the words Ray will carry with him.</p><p><b>“She was fighting the whole time.”</b></p><div class=row>Score '+score+' &nbsp; / &nbsp; Best '+best+' &nbsp; / &nbsp; Retries '+tries+'</div><p>Ace flight doubles your points. Expect tighter turns, a smaller circle and less time.</p>','Ace flight',()=>{ace=true;score=tries=0;begin(0)})}
}
function failure(){note(95,1,.22,0,38);panel('Signal lost  /  22W','Into the clouds','<p>The weather closed in before '+(leg===2?'Wrangell heard both calls.':'you could finish the pursuit.')+'</p><p>'+['Lead the turns. Release the keys as you approach the target.','Small corrections work best in a crosswind. Each character stays recorded.','Hold Space or Radio continuously and steer. Your call gets through each time you line up.'][leg]+'</p>','Retry stage',()=>{tries++;begin(leg)})}
onkeydown=e=>{if(e.repeat)return;let k=e.code;if(k==='KeyP'||k==='Escape'){if(mode==='flight')pauseGame();else if(mode==='panel'&&resumeReady)resume();else if(k==='Escape')home();return}
 if(mode==='flight'){if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();keys[k]=1}}
onkeyup=e=>keys[e.code]=0;onblur=pauseGame;document.onvisibilitychange=()=>{if(document.hidden){pauseGame();ambient?.suspend()}else ambient?.resume()}
cv.onpointerdown=e=>{if(mode==='flight'){finger={id:e.pointerId,a:e.clientX,b:e.clientY,x,y};cv.setPointerCapture(e.pointerId)}}
cv.onpointermove=e=>{if(finger?.id===e.pointerId){finger.x=clamp(finger.x+(e.clientX-finger.a)/(w*.27),-1,1);finger.y=clamp(finger.y+(e.clientY-finger.b)/(h*.235),-1,1);finger.a=e.clientX;finger.b=e.clientY}}
cv.onpointerup=cv.onpointercancel=e=>{if(finger?.id===e.pointerId)finger=null}
$('send').onpointerdown=e=>{radio=true;e.target.setPointerCapture(e.pointerId)}
$('send').onpointerup=$('send').onpointercancel=()=>radio=false
let cx,cy,px,py
function update(dt){
 age+=dt;remaining-=dt;talk-=dt;hit-=dt
 let a=age*(.56+leg*.16)*(ace?1.24:1),f=clamp(age*.4,0,1),gust=leg*.13+(ace?.16:0)
 tx=f*(.68*sin(a)+.19*sin(a*2.17));ty=f*(.54*sin(a*1.31+.6)+.22*sin(a*2.26))
 let ax=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),ay=(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 if(finger){ax=clamp((finger.x-x)*5,-1,1);ay=clamp((finger.y-y)*5,-1,1)}
 dx+=(ax*1.57+gust*sin(age*2)-dx)*min(1,dt*8);dy+=(ay*1.72+gust*cos(age*1.7)-dy)*min(1,dt*8)
 x=clamp(x+dx*dt,-1,1);y=clamp(y+dy*dt,-1,1)
 bank+=(dx*.34-bank)*min(1,dt*5);pitch+=(-dy*.10-pitch)*min(1,dt*5)
 cx=w*(.5+tx*.27);cy=h*(.41+ty*.235);px=w*(.5+x*.27);py=h*(.41+y*.235)
 rad=min(h*.105,w*.135)*(1-leg*.08)*(ace?.74:1)
 let d=hypot(cx-px,cy-py);inside=d<rad
 let old=lock,active=inside&&(leg<2||radio||keys.Space)
 if(active)lock+=dt
 let n=leg===1?6:leg===2?2:4
 if(Math.floor(lock/needs[leg]*n)>Math.floor(old/needs[leg]*n)){note(700,.2);note(1050,.24,.07,.1);hit=.4
 if(leg===2&&lock<9)say('WRANGELL','Copy November four-four-seven. Repeat.',2)}
 if(age>3.5&&age<3.7&&talk<0)say('22W',leg===2?'Hold Space or Radio while aligned.':'Steer with arrows, WASD or drag. Keep the plane inside the circle.',4)
 if(age>10&&age<10.2&&talk<0)say('WALTER',['He’s headed for the gap in the weather.','Come on, old girl. Just a little closer.','November four-four-seven… one, I think. Romeo.'][leg],3)
 if(talk<=0)$('message').innerHTML=leg===2&&!(radio||keys.Space)?'<span>Hold Space or Radio to transmit</span>':''
 if(Math.floor((age-dt)/9)!==Math.floor(age/9)){flash=1;note(85,2,.45,.28,23)}
 $('progress').style.width=min(100,100*lock/needs[leg])+'%'
 $('code').textContent=tail.slice(0,leg===0?0:leg===1?Math.floor(lock*6/16):6).padEnd(6,'–')
 $('clock').innerHTML='<div class=label>'+(leg===2?'CALL '+(lock<4.5?'1':'2')+' / 2':'TIME LEFT')+'</div>00:'+String(max(0,Math.ceil(remaining))).padStart(2,'0')
 $('clock').style.color=remaining<10?'#ff9661':'white'
 if(lock>=needs[leg])finish();else if(remaining<=0)failure()
}
function line(x1,y1,x2,y2,c,l=1){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function glow(x,y,r,c){let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
function arc(x,y,r,c,l=1,a=0,b=TAU){g.lineWidth=l;g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.stroke()}
function aircraft(X,Y,s,roll,tilt,heading,dark){
 g.save();g.translate(X,Y);g.rotate(roll)
 let ct=cos(tilt),st=sin(tilt),ch=cos(heading),sh=sin(heading)
 function P([a,b,d]){let j=d*ch-a*sh,z=j*ct-b*st,k=s*18/(18+z);return [(a*ch+d*sh)*k,(-b*ct-j*st)*k,z]}
 function poly(points,color,border='#17263588',width=.45){
  g.beginPath();for(let p of points){let [a,b]=P(p);g.lineTo(a,b)}g.closePath();g.fillStyle=color;g.fill();if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke()}
 }
 function rod(a,b,color,r){let p=P(a),q=P(b);line(...p.slice(0,2),...q.slice(0,2),color,max(.45,s*r))}
 let orange=dark?'#14222c':'#c0471c',rust=dark?'#0e1721':'#742618',alloy=dark?'#455664':'#8b9da4',hi=dark?'#72818d':'#e9d8bc',black='#0b141c'
 function hull(a,b,rings,colors){
 let faces=[]
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<12;i++){
 let v=(k,m)=>{let [z,r,h,y]=rings[k];return [a+sin(m*PI/6)*r,b+cos(m*PI/6)*h+y,z]}
 let f=[v(j,i),v(j,i+1),v(j+1,i+1),v(j+1,i)],n=min(i,11-i)
 faces.push([f,colors[n],f.reduce((q,r)=>q+P(r)[2],0)])}
 faces.sort((a,b)=>b[2]-a[2]);for(let [f,col] of faces)poly(f,col,col,.55)
 }
 for(let d of [-1,1]){
 let a=d*1.39
 hull(a,-1.8,[[4,.02,.02,.33],[3,.35,.36,.14],[1,.42,.4,0],[-.7,.42,.37,0],[-2.7,.26,.31,.09],[-3.1,.16,.2,.12],[-3.15,.01,.01,.12]],[hi,alloy,'#495d68','#25343f','#14232f',black])
 rod([a,-1.47,-2.75],[a,-1.4,2.8],hi,.04)
 for(let j of [-1,1.5]){rod([a,-1.57,j],[d*.38,-.35,j],black,.115);rod([a,-1.57,j],[d*.38,-.35,j],alloy,.036);rod([a,-1.53,j],[d*.42,-.44,-j],'#343e46',.048);rod([a,-1.56,j],[-a,-1.56,j],'#435361',.072)}
 rod([a,-1.59,-3],[a,-1.87,-3.19],black,.08)
 rod([.42*d,-.45,.6],[d*4.35,.87,.88],black,.12);rod([.42*d,-.41,.6],[d*4.35,.92,.88],alloy,.055)
 }
 let [ex,ey]=P([0,0,3.42]);arc(ex,ey,1.37*s,'#c9ddec35',s*.09)
 hull(0,0,[[3.45,.32,.35,.1],[3,.76,.76,.1],[2,.79,.79,.07],[1,.86,.99,.05],[-.65,.84,.92,.05],[-1.5,.7,.78,.12],[-3.5,.4,.39,.31],[-5.2,.16,.18,.48],[-5.48,.04,.05,.5]],[hi,alloy,'#516675','#304351','#1b2830',black])
 for(let d of [-1,1]){
 poly([[d*.82,.21,1.7],[d*.86,.57,1.4],[d*.79,.63,-.81],[d*.85,.12,-.78]],black)
 poly([[d*.84,.09,-.65],[d*.74,.04,-1.44],[d*.41,.3,-3.55],[d*.16,.5,-5],[d*.4,.17,-3.55],[d*.73,-.2,-1.5],[d*.84,-.19,-.65]],orange)
 poly([[d*.06,.91,2],[d*6.55,1.1,1.83],[d*7.02,1.11,1.53],[d*7.04,1.05,.42],[d*6.71,1,.14],[d*.05,.84,-.12]],'#2b3b47')
 let col=g.createLinearGradient(0,-s*1.75,0,-s*.76);col.addColorStop(0,hi);col.addColorStop(.39,alloy);col.addColorStop(1,dark?'#192732':'#526475')
 poly([[0,1.04,2.05],[d*6.57,1.23,1.87],[d*7,1.2,1.55],[d*7,1.13,.4],[d*6.75,1.1,.2],[0,.98,-.08]],col)
 poly([[d*6.27,1.21,1.87],[d*6.57,1.23,1.87],[d*7,1.2,1.55],[d*7,1.13,.4],[d*6.75,1.11,.2],[d*6.27,1.1,.17]],orange)
 for(let i=1;i<=12;i++){let a=i*.5;rod([d*a,1.04+a*.026,2-a*.02],[d*a,.98+a*.018,-.08+a*.04],'#15263466',.016)}
 rod([0,1,.36],[d*6.73,1.14,.56],'#182433',.023);rod([0,1.04,2.04],[d*6.54,1.24,1.86],hi,.026)
 poly([[0,.68,-3.85],[2.26*d,.63,-4.18],[2.45*d,.64,-4.63],[2.32*d,.61,-5],[0,.57,-5.05]],alloy)
 poly([[2.05*d,.65,-4.16],[2.26*d,.63,-4.18],[2.45*d,.64,-4.63],[2.32*d,.61,-5],[2.05*d,.61,-5]],orange)
 rod([0,.63,-4.75],[2.4*d,.65,-4.72],black,.02)
 if(!dark){let [a,b]=P([7*d,1.14,.83]);glow(a,b,s*.54,d===1?'#45ffb8':'#ff361d');glow(a,b,s*.13,'white')}
 }
 poly([[-.08,.58,-3.55],[-.09,2.25,-4.88],[0,2.36,-5.28],[.085,2.25,-5.43],[.09,.5,-5.4],[0,.35,-5.42]],orange)
 rod([.04,2.28,-5.38],[.07,.48,-5.4],rust,.095)
 rod([0,1.06,.5],[0,1.56,.3],black,.04);rod([0,1.56,.3],[0,2.36,-5.27],'#15253499',.013)
 if(!dark){let [a,b]=P([0,2.35,-5.29]);glow(a,b,s*(.32+max(0,sin(t*5))**12*.64),'#ff2710');glow(a,b,s*.13,'#fff6b2');[a,b]=P([0,.45,-5.44]);glow(a,b,s*.21,'#ffe9b4')}
 g.restore()
}
let rain=Array.from({length:420},()=>[rnd(),rnd(),rnd()]),foam=Array.from({length:380},()=>[rnd(),rnd(),rnd()])
function weather(game){
 g.beginPath();let vx=game?bank:0
 for(let [a,b,d] of rain){let j=((a-t*(.08+d*.25)+500)%1)*w,k=((b+t*(.36+d*.89))%1)*h,r=(.008+d*.025)*u;g.moveTo(j,k);g.lineTo(j+(vx*.75-.29)*r,k+r)}
 g.strokeStyle=game?'#ccdfea42':'#cfedff26';g.lineWidth=.7;g.stroke()
 if(flash>.01&&game){g.fillStyle='rgba(205,225,255,'+flash*.32+')';g.fillRect(0,0,w,h)}
}
function fly(){
 g.save();let horizon=h*(.49+y*.068)+pitch*40,wide=max(w*1.19,h*2.45),high=wide*sky.height/sky.width
 g.translate(w*.5,h*.5);g.rotate(-bank*.095);g.translate(-w*.5,-h*.5)
 if(sky.naturalWidth)g.drawImage(sky,w*.5-wide*.5-x*w*.055,horizon-high*.58,wide,high)
 for(let [a,b,d] of foam){let z=((b+age*.26)%1)**3;let j=w*.5+(a-.5)*w*(.9+z*3)-x*w*z*.45,k=horizon+z*h*.7
 line(j,k,j+z*d*50,k-z*d*3,'rgba(194,218,234,'+(.04+d*.26)+')',.6+z*1.6)}
 g.restore()
 let gradient=g.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#010a14c9');gradient.addColorStop(.33,'#04162a15');gradient.addColorStop(.68,'#06131d00');gradient.addColorStop(1,'#010914e8');g.fillStyle=gradient;g.fillRect(0,0,w,h)
 let scale=min(w*.027,h*.039),my=py+h*.245+sin(t*9)*.002*u
 aircraft(cx,cy,rad*(.046+.012*leg+.011*lock/needs[leg]),cos(age*(.56+leg*.16)*(ace?1.24:1))*.32,.2,.32*sin(age),true)
 aircraft(px,my,scale,bank+sin(t*2)*.023,.31+pitch,bank*.52+.075*sin(age*.95),false)
 weather(true)
 let tint=inside?'#ffac5c':'#f4f9ff'
 g.shadowColor='#00111c';g.shadowBlur=4
 arc(px,py,rad,'#fff7',1);arc(px,py,rad+4,'#ffa75f',3,-PI/2,-PI/2+TAU*lock/needs[leg])
 for(let a=0;a<4;a++){let b=a*PI/2;arc(px,py,rad,tint,2.3,b-.26,b+.26);line(px+cos(b)*rad*.83,py+sin(b)*rad*.83,px+cos(b)*rad*1.12,py+sin(b)*rad*1.12,tint,2)}
 let r=rad*.69
 for(let j of [-1,1])for(let k of [-1,1]){
 let a=cx+j*r,b=cy+k*r*.54
 line(a,b,a-j*r*.21,b,'#ffac5c',2);line(a,b,a,b-k*r*.21,'#ffac5c',2)}
 g.fillStyle='#fff';g.font='13px M';g.textAlign='center'
 if(inside||hit>0)g.fillText(leg===2?(radio||keys.Space?'TRANSMITTING':'HOLD RADIO'):leg?'READING ID':'IN RANGE',px,py-rad-13)
 else{let a=Math.atan2(cy-py,cx-px);g.save();g.translate(px+cos(a)*(rad+15),py+sin(a)*(rad+15));g.rotate(a);line(-4,-5,1,0,'#ffac5c',2);line(-4,5,1,0,'#ffac5c',2);g.restore()}
 g.shadowBlur=0
}
let last=0
function frame(ms){let dt=min(.09,(ms-last)/1000);last=ms;t+=dt;flash*=Math.exp(-dt*7);soundtrack(dt)
 if(mode==='flight'){update(dt);fly()}
 else if(!age){g.clearRect(0,0,w,h);weather(false)}
 else if(mode==='panel'&&!$('overlay').className)fly()
 requestAnimationFrame(frame)}
requestAnimationFrame(frame)
