const $=s=>document.getElementById(s),c=$('sea').getContext('2d'),sin=Math.sin,cos=Math.cos,abs=Math.abs;
let W,H=270,S,T=0,seed=5,mobile,mode='menu',leg=0,x=0,y=0,v=0,air=100,hp=3,score=0,base=0,best=0,inv=0,held=false,objects=[],elapsed=0,L,pace,ctx,muted=false;
try{best=+localStorage.swimmerBest||0}catch{}
function resize(){mobile=innerWidth<=innerHeight;W=Math.max(126,Math.round(270*innerWidth/innerHeight));$('sea').width=W;$('sea').height=270;S=mode==='menu'?mobile?151:146:63}
onresize=resize;resize()
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function box(a,b,w,h,col){c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h))}
function grad(a,b,...colors){let g=c.createLinearGradient(0,a,0,b);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));box(0,a,W,b-a,g)}
function line(a,b,d,e,col,r=1){let n=Math.max(abs(d-a),abs(e-b),1);for(let i=0;i<=n;i++)box(a+(d-a)*i/n,b+(e-b)*i/n,r,r,col)}
function oval(a,b,w,h,col){for(let i=-h;i<=h;i++){let z=Math.round(w*Math.sqrt(1-i*i/h/h));box(a-z,b+i,z*2+1,1,col)}}
function glow(a,b,r,col){let g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(a-r,b-r,2*r,2*r,g)}
const letters={T:'ffff18181818181818',H:'c3c3c3ffffc3c3c3c3',E:'ffffc0fcfcc0c0ffff',L:'c0c0c0c0c0c0c0ffff',O:'7effc3c3c3c3c3ff7e',N:'c3e3f3f3dbcf cfc7c3'.replace(' ',''),G:'7effc0c0cfcfc3ff7e',W:'c3c3c3c3dbdbffff66',A:'3c7ec3c3ffffc3c3c3',Y:'c3c3e77e3c18181818',M:'c3e7ffffdbc3c3c3c3'};
function logo(){let g=$('logo').getContext('2d');for(let [str,sy,k] of [['THE LONG WAY',1,1.6],['HOME',22,4.25]])for(let d=6;d>=0;d--){let a=(160-((str.length*9-1)-8)*k)/2;for(let l of str){if(l===' '){a+=5*k;continue}
for(let j=0;j<9;j++)for(let i=0;i<8;i++)if(parseInt(letters[l].slice(j*2,j*2+2),16)&128>>i){g.fillStyle=d>4?'#090e29':d>2?'#732847':d?'#c55b40':sy===1?j<6?'#fff5cf':'#ffdda0':['#fff0a5','#ffe08c','#ffd579','#ffcb65','#ffbf54','#ffb34c','#ffa34a','#ff9345','#ff8043'][j];g.fillRect(Math.round(a+i*k),Math.round(sy+j*k)+d,Math.round(a+(i+1)*k)-Math.round(a+i*k),Math.round((j+1)*k)-Math.round(j*k))}a+=9*k}}}
logo()
function palm(a,b,h,col,lean=0){for(let j=0;j<h;j++)box(a+lean*(j/h)**2,b-j,1+h/18*(1-j/h),1,col);a+=lean;b-=h;for(let s of [-1,1])for(let f=0;f<3;f++){let r=h*(.55-f*.12);for(let j=0;j<r;j++){let k=j/r;box(a+j*s,b+(k*k*.55-k*(.45+f*.29))*h,1,1+sin(k*3.14)*h*(rnd()*.1+.04),col)}}}
function scene(){
seed=427;let menu=mode==='menu',m=W*(menu?mobile?.67:.766:.78),my=menu?mobile?114:64:26,r=menu?mobile?18:29:12
grad(0,S,'#060c28','#151946','#40306d','#a34b85','#ff9469')
glow(m,my,r*2.6,'#ffc49b88')
for(let i=0;i<W*.7;i++){let a=rnd()*W,b=rnd()*S*.77;box(a,b,1,1,'rgba(226,242,255,'+(.55+.4*sin(i+T*2))+')');if(i%24===0){box(a-1,b,3,1,'#c4eaff66');box(a,b-1,1,3,'#c4eaff66')}}
oval(m,my,r,r,'#fff5c5');for(let i=0;i<32;i++){let a=rnd()*6.28,b=rnd()*r*.82;oval(m+b*sin(a),my+b*cos(a),1+rnd()*r*.14,1+Math.floor(rnd()*r*.12),'#ffdfa277')}
for(let i=0;i<26;i++){let a=(rnd()*(W+100)+T*(i%3+1)*.7)%(W+100)-50,b=S*(.45+rnd()*.52);for(let j=0;j<9;j++){let q=rnd()*33,h=Math.floor(rnd()*5);box(a+q,b-h,5+rnd()*22,h+1,b>S*.74?'#9d467c':'#483270');box(a+q,b,8+rnd()*22,1,'#ff9c8566')}}
if(menu&&!mobile){let g=c.createLinearGradient(0,0,W*.69,0);g.addColorStop(0,'#080c2aa6');g.addColorStop(.7,'#14113b88');g.addColorStop(1,'#17153700');box(0,0,W,S,g)}
for(let i=0;i<W;i++){let h=8+sin(i*.05)*4+sin(i*.13)*2+rnd()*2;box(i,S-h,1,h+1,'#4e3263')}
let a=menu?W*.855:W*.9;let navy='#101532'
for(let i=0;i<W;i++){let h=Math.max(0,16-abs(i-a)*.19)+rnd()*3+sin(i*.19)*2;box(i,S-h,1,h+1,navy)}
for(let i=0;i<17;i++){let u=a+rnd()*78-39,b=S-11-rnd()*8;box(u,b,9,12,navy);for(let k=0;k<3;k++)if(rnd()>.3)box(u+k*3,b+2,2,1,'#ffbd68')}
for(let i=0;i<9;i++)palm(a+rnd()*68-34,S-12,7+rnd()*10,navy,rnd()*6-3)
let b=S-38;for(let j=0;j<23;j++){box(a-2-j*.08,b+j,5+j*.16,1,navy);box(a-2-j*.08,b+j,1,1,'#ba6172')}
box(a-4,b,9,2,navy);box(a-3,b-5,7,5,navy);box(a-2,b-4,5,4,'#ffeb96');line(a-4,b-5,a,b-9,navy,2);line(a,b-9,a+3,b-5,navy,2);box(a,b-12,1,4,navy)
for(let j=1;j<86;j++)box(a-j,b-2+j*(sin(T*.46)*.12-.095),1,2+j*.13,'rgba(255,231,147,'+(.32-j*.0037)+')')
glow(a,b-2,12,'#ffb94acc')
if(!menu)return;grad(S,270,'#376194','#103c67','#062645','#050d27','#030b20')
for(let i=0;i<W*3;i++){let z=rnd()**2*(270-S),u=rnd()*W+sin(i+T*1.4)*(1+z*.018),w=rnd()*(4+z*.07);box(u,S+z,w,1,abs(u-m)<rnd()*(r+z*.4)?['#ffb675','#ffe392','#ed7881','#ffc079'][i%4]:['#63bfd3aa','#071835aa','#2682ad88','#d374a899'][i%4])}
if(menu)hero(m)
}
function hero(m){
let a=Math.round(m-(mobile?13:26)),b=Math.round(S+(mobile?39:64)+sin(T*1.7)*1.3)
c.save();c.translate(a,b);if(mobile)c.scale(.65,.65)
let dark='#040a1c',blue='#122340',rim='#ffab65'
for(let i=-61;i<=60;i++){let h=Math.max(0,23-abs(i)*.24-Math.max(0,abs(i)-39)*.46+sin(i*.19));box(i,-h,1,h+5,dark);box(i,-h,1,2,i>4?rim:'#57c7dc');box(i,-h+2,1,3,blue)}
box(-11,-37,24,20,dark);line(12,-34,14,-20,rim,2);line(13,-21,3,-16,'#995042',2)
for(let i=-16;i<16;i++)line(i,-20+cos(i*.125)*5,i,-16+cos(i*.125)*6,blue)
for(let s of [-1,1]){line(18*s,-17,34*s,-6,'#21436a');line(34*s,-6,36*s,0,'#21436a');line(20*s,-15,35*s,-5,blue,2)}
oval(1,-43,15,17,dark);oval(3,-41,14,14,'#5e2e36');oval(0,-42,14,14,'#311e31');oval(0,-47,15,15,dark)
for(let i=-14;i<=14;i++){let q=-62+Math.round(i*i*.041)+Math.floor(rnd()*3);box(i,q,2,-39-q,dark);box(i,q,2,1,i>4?rim:'#4987af');if(rnd()<.5)box(i,q+2,2,2,blue)}
oval(-12,-37,3,5,'#432231');oval(15,-37,3,5,'#b45a42');oval(14,-37,2,4,'#492137')
line(-14,-44,16,-47,'#284767',3);line(-14,-44,16,-47,'#5686a9');box(13,-48,6,6,blue);box(16,-48,3,4,rim);box(15,-52,1,4,rim)
for(let j=0;j<115;j++){let u=rnd()*156-78,z=rnd()*21-4;box(u,z,rnd()*16+2,1,z<2?'#46b5cc':j%3?'#07142d':'#27749a')}
c.restore()
seed=99
for(let s of [-1,1]){let z=s===1?0:W;for(let i=0;i<W*.45;i++){let h=(1-i/(W*.45))**2*(mobile?33:55)+sin(i*.18)*2+rnd()*4;box(z+s*i,270-h,2,h+4,'#03091b');if(i%5===1)line(z+s*i,270-h,z+s*i+rnd()*12*s,268-h-rnd()*14,'#03091b',2)}
if(!mobile){palm(z-s*7,246,s===1?95:84,'#040a1e',s*21);palm(z+s*7,245,52,'#040a1e',s*19)}}
}
function tone(freq,dur=.3,vol=.045,delay=0){if(!ctx||muted)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=freq;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur)}
function audio(){if(!ctx&&window.AudioContext){ctx=new AudioContext();let i=0;setInterval(()=>{if(document.hidden||mode==='paused')return;let n=[146.83,220,293.66,329.63,349.23,293.66,220,196,130.81,196,261.63,329.63,293.66,220,196,164.81][i++%16];tone(n,2,.022);if(i%4===1)tone(n/2,3,.04)},650)}ctx?.resume()}
function icon(){$('sound').innerHTML='<svg viewBox="0 0 20 20"><path d="M1 7h4l5-5v16l-5-5H1z"/><path stroke="currentColor" stroke-width="2" fill="none" d="'+(muted?'M13 7l6 6m0-6-6 6':'M12 6q5 4 0 8m3-11q8 7 0 14')+'"/></svg>';$('sound').ariaPressed=String(!muted)}
icon();function toggle(){muted=!muted;icon();audio();tone(440)}
function ui(next){mode=next;held=false;for(let id of ['title','credit'])$(id).hidden=next!=='menu';for(let id of ['hud','pause'])$(id).hidden=next!=='play';$('tip').hidden=true;$('veil').hidden=true;$('full').hidden=next==='play'||!document.fullscreenEnabled;resize()}
function dialog(k,h,body,label,fn,alt='Main menu',back=()=>ui('menu')){
$('veil').hidden=false;$('card').innerHTML='<small>'+k+'</small><h1>'+h+'</h1><p>'+body+'</p><button class="primary" id=go>'+label+'</button><button id=back>'+alt+'</button>';$('go').onclick=fn;$('back').onclick=back}
function help(){dialog('FIELD NOTES','How to play','Hank swims forward automatically. <b>Hold Space, press the screen or hold ↓</b> to dive. Release to rise and refill your air.<br><br>Slip past pink jellyfish and stay below the yellow light. Each hit costs a heart. Collect gold rings for a higher score.<br><br>Press P or Esc to pause. Each crossing has its own checkpoint.'+(best?'<br><br>Best score · '+best:''),'Start game',intro)}
function intro(){audio();tone(294);dialog('JULY 2026  /  FLORIDA STRAITS','Four miles to shore','Eleven months ago, Sage Harjo vanished. You’re Hank Kingbird. You’ve traced her to the glass house on Halcyon Key.<br><br>Your kayak sinks behind you. In your dry bag is the one thing that will make Sage trust you. <b>Ray’s wedding ring.</b><br><br>Hold to dive. Release to breathe. Avoid jellyfish and yellow beams.','Swim to the island',()=>{leg=0;base=0;start()})}
function start(){
ui('play');score=base;x=elapsed=v=inv=0;y=S;hp=3;air=100;L=leg?1550:2200;pace=leg?42:35;objects=[];seed=leg+651
for(let i=0,d=140;d<L-65;i++,d+=leg?93:108){
let beam=(leg?i%3===0:i%5===3),depth=beam?65:i%4===0?8:i%4===1?90:i%4===2?35:120
objects.push({d,depth,beam,type:'bad'})
if(leg&&!beam&&i%4===1)objects.push({d,depth:6,type:'bad'})
for(let k=-1;k<=1;k++)objects.push({d:d+k*16,depth:beam?90:depth<50?depth+43:depth-47,type:'ring'})
}update(0)}
function stopGame(){if(mode!=='play')return;ui('paused');dialog('CROSSING '+(leg+1)+' / 2','Paused','Hold to dive. Release to surface for air.<br>Stay clear of jellyfish and yellow beams.','Resume',()=>{ui('play');audio()})}
function end(){
ui('story');tone(392);tone(494,.5,.04,.2);tone(587,1,.05,.4)
if(!leg){base=score+hp*100;dialog('HALCYON KEY  /  +'+hp*100+' PTS','The glass house','You hold out the ring. In the garden, Sage steps closer.<br><br><b>“Tell him I haven’t stopped fighting.”</b><br><br>Hours later, a stranger cuts you loose in the boathouse. You leap from the seawall. Somewhere out there, Billie has hung a red light low over the water.','Find the red light',()=>{leg=1;start()})}
else{score+=hp*100;best=Math.max(score,best);try{localStorage.swimmerBest=best}catch{}
dialog('DAWN  /  KEY WEST','Message delivered','Billie hauls you aboard, grinning. The story has broken. You repeat Sage’s words until you can say them without thinking.<br><br>Later, the papers insist you swam eleven miles there and back. You spend a year correcting them. Then you give up.<br><br><b>Score '+score+' · Best '+best+'</b>','Play again',intro)}
}
function hurt(){if(inv>0)return;inv=2;hp--;tone(83,.6,.12);if(hp<=0){ui('lost');dialog('CROSSING '+(leg+1)+' / 2','Lost in the current','You made it '+Math.floor(x/L*100)+'% of the way. '+(air<=0?'Release earlier to reach the surface.':'Try diving early, then coast up between obstacles.'),'Retry crossing',start)}}
function update(dt){
elapsed+=dt;inv-=dt;x+=pace*dt;v+=((held?68:-72)-v)*Math.min(1,dt*8);y+=v*dt;if(y<=S){y=S;v=Math.max(0,v)}if(y>235){y=235;v=0}
air=Math.max(0,Math.min(100,air+dt*(y<=S+2?75:-10)));if(!air)hurt()
for(let o of objects){o.b=S+o.depth+(o.type==='ring'?0:sin(elapsed*1.65+o.d)*(o.beam?11:8))
if(o.got)continue
let dx=abs(x-o.d),dy=abs(y-o.b)
if(o.type==='ring'){if(dx<11&&dy<14){o.got=true;score+=25;tone([523,659,784][score/25%3],.23)}}
else if(o.beam?dx<12&&y<o.b:dx<12&&dy<13)hurt()
}
if(mode!=='play')return
$('stats').textContent=(leg?'BILLIE':'HALCYON KEY')+' · '+((1-x/L)*(leg?2:4)).toFixed(2)+' mi'
$('air').style.width=air+'%';$('air').style.background=air<30?'#ff6c7e':'#5bf5e3'
$('state').innerHTML='AIR '+Math.ceil(air)+'% <span style="color:#ff8185">'+'♥'.repeat(hp)+'</span> · '+score
let hint=air<30?'Release to breathe!':elapsed<6?'Hold to dive · Release to rise':x>L-120?leg?'Billie’s light!':'The seawall!':''
$('tip').hidden=!hint;$('tip').innerHTML='<span>'+hint+'</span>'
if(x>=L)end()
}
function water(){
let p=Math.min(W*.23,94),t=elapsed
grad(S,270,'#138ca2','#086080','#07375c','#081839','#030d22')
seed=42
for(let i=0;i<W/12;i++){let a=rnd()*W;for(let j=0;j<135;j+=2)box(a-j*.28+sin(T+i)*3,S+j,2+i%14,2,'rgba(96,255,240,'+(.05*(1-j/135))+')')}
for(let i=0;i<W;i++){let q=i+x*.6,h=14+sin(q*.07)*4+sin(q*.025)*7+rnd()*4;box(i,270-h,1,h,'#041128');if(i%8===0)for(let j=0;j<rnd()*18;j++)box(i+sin(j*.23+T)*2,271-h-j,2,2,'#075060')}
for(let i=0;i<W/2;i++){let a=((rnd()*W-x*.22)%W+W)%W,b=S+((rnd()*207-t*3)%207+207)%207;box(a,b,i%7?1:2,1,'#7be4e887');box(i*2,S+sin(i*.15+T*3),2,1,'#9affeb')}
for(let o of objects){let a=p+o.d-x,b=o.b;if(a< -35||a>W+35||o.got)continue
if(o.type==='ring'){glow(a,b,9,'#ffcc4066');oval(a,b,4,4,'#ffb43b');oval(a,b,2,3,'#08506c');box(a-2,b-4,4,1,'#fffec2');continue}
if(o.beam){for(let j=0;j<b-S;j++)box(a-3-j*.15,S+j,6+j*.3,1,'#ffda5866');box(a-12,b,24,1,'#ffea89');box(a-14,S-5,28,5,'#211739');box(a-7,S-11,12,6,'#211739');box(a-5,S-10,5,3,'#ffc458');glow(a,S,17,'#ffbf42');continue}
glow(a,b,21,'#ff429d88');for(let k=-6;k<=6;k+=3)for(let j=0;j<10;j++)box(a+k+sin(t*4+j*.5+k)*1.6,b+j,1,1,'#ff8ed7');oval(a,b-3,8,5,'#fa4894');box(a-8,b-2,17,3,'#ff96be');box(a-4,b-7,5,2,'#ffd6db')}
let goal=p+L-x
if(leg){box(goal,S-6,44,6,'#090e26');box(goal+12,S-17,21,12,'#101532');box(goal+13,S-15,9,6,'#ffce85');box(goal,S-7,3,3,'red');glow(goal,S-5,20,'#ff1919')}
else box(goal,S-15,32,228,'#292344')
if(inv>0&&Math.floor(t*9)%2)return
c.save();c.translate(Math.round(p),Math.round(y));c.rotate(v*.007)
let k='#08112b'
line(-12,1,5,-2,k,5);line(-24,3,-12,2,'#b99062');oval(-26,3,4,3,'#eb8632')
for(let s of [-1,1]){let b=sin(t*8)*s*4;line(-10,2,-19,b,k,3);line(-19,b,-24,b*1.5,'#143657',2);line(3,0,7+cos(t*5)*7*s,s*sin(t*5)*5,k,2)}
oval(8,-2,4,4,k);box(9,-4,4,2,'#7ceada');box(0,-2,5,1,'#5dbacf');c.restore()
for(let i=0;i<8;i++)box(p-14-(t*22+i*7)%29,y-((t*22+i*7)%29)*.65+sin(i)*4,1,1,'#c5ffff')
}
let sky=document.createElement('canvas'),last=0;function frame(ms){let dt=Math.min(.15,(ms-last)/1000);last=ms;T+=dt;while(mode==='play'&&dt>0){update(Math.min(dt,1/60));dt-=1/60}if(mode==='menu')scene();else{if(sky.width!==W||sky.height!==S){scene();sky.width=W;sky.height=S;sky.getContext('2d').drawImage($('sea'),0,0)}c.drawImage(sky,0,0);water()}requestAnimationFrame(frame)}requestAnimationFrame(frame)
onkeydown=e=>{if(e.repeat)return;if(e.key==='Escape'||e.key.toLowerCase()==='p'){if(mode==='play')stopGame();else if(mode==='paused')$('go').click();else if(mode==='menu')$('veil').hidden=true}
if(['Space','ArrowDown','KeyS'].includes(e.code)&&mode==='play'){e.preventDefault();held=true}}
onkeyup=e=>{if(['Space','ArrowDown','KeyS'].includes(e.code))held=false}
onpointerdown=e=>{if(mode==='play'&&!e.target.closest('button'))held=true}
onpointerup=onpointercancel=()=>held=false;onblur=stopGame
