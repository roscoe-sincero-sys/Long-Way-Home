const worlds=['The Tongass & Cedar Narrows','Halcyon Key','Decagon Tower · Tulsa']
const crew=[
 ['Hank Kingbird','Heavy breacher','Punch through concrete. Tap for a second impact.','M12 2 21 6v6q-2 7-9 10-7-3-9-10V6z M7 13l5-5 5 5 M7 17l5-5 5 5','#ffb549'],
 ['Danny Iron Shell','EMP burst','Tap near steel to overload linked electronics.','M14 2 4 14h7l-1 8 10-13h-7z','#67efff'],
 ['Luke','Crow split','Tap early to split into three glass breakers.','M12 12Q5 5 1 7l5 5-3 1 7 3 2 5 2-5 7-3-3-1 5-5Q18 5 12 12Z','#c3bfff'],
 ['Walter Jack','Beaver 2-2-Whiskey','Tap for a level dash through timber and lights.','M10 10V5Q12-1 14 5v5l8 4v2l-8-1-1 4 3 2-8 0 3-2-1-4-8 1v-2z','#ffcb48'],
 ['Calvin Sixkiller','Chain tackle','Tap above the target to dive and topple nearby posts.','M3 5l9 7 9-7M3 12l9 7 9-7','#ff8061'],
 ['91-Page Opinion','Precision drop','Tap overhead to drop straight through a roof.','M5 2h10l4 4v16H5zM14 2v6h5M8 12h8M8 16h6','#fff3cb']]
const divisions=['Private security','AI','Finance','Shipping','Mining','Defense contracting','Biotech','Media','Energy','Satellites']
const missions=[
 ['Cedar Narrows',0,3,4,'Break the timber barricades and the logging crane. Keep the blue watershed intact.',[[-4,1,'wood',1],[0,-2,'wood',2],[4,1,'wood',1]],[-4,-4,'Watershed']],
 ['The sideways mine',0,5,4,'Drop the opinion through the mine roofs. The watershed must survive.',[[-4,-2,'stone',1],[0,2,'wood',1],[4,-2,'stone',1]],[0,-5,'Watershed']],
 ['High timber',0,3,5,'Bring down both cranes and clear the timber sale site.',[[-5,-1,'wood',2],[5,-1,'wood',2],[-2,3,'wood',1],[2,3,'steel',1]],[0,-4,'Watershed']],
 ['Eastern seawall',1,0,5,'Open the seawall. Try Calvin’s dive to start a chain reaction.',[[-5,1,'stone',1],[-1.7,1,'stone',1],[1.7,1,'stone',1],[5,1,'stone',1],[0,-3,'stone',2]]],
 ['Radio silence',1,1,4,'Shut down the power plant, server racks and Jett’s linked radio towers.',[[-4,-2,'steel',2],[0,2,'steel',1],[4,-2,'steel',2],[4,3,'steel',1]]],
 ['The Glass House',1,2,4,'Split Luke in flight to shatter the glass defenses. Leave Sage’s garden untouched.',[[-3.4,2,'glass',1],[0,2,'glass',1],[3.4,2,'glass',1],[-3.4,-3,'glass',2],[3.4,-3,'glass',2]],[0,-3,'Garden']],
 ['Forty floors',2,2,8,'Four floors per division. Shatter all ten. Hit a low band to bring two down.',[]]]
const icons={play:'M6 3v18l14-9z',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',help:'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20M9 9a3 3 0 1 1 4 3l-1 2m0 3v.2',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',pause:'M8 5v14M16 5v14',retry:'M4 11a8 8 0 1 1 2 7M4 4v7h7',close:'M5 5l14 14M19 5 5 19',left:'M8 7l-5 4 5 4M3 11c22-10 22 10 9 7',right:'M16 7l5 4-5 4M21 11C-1 1-1 21 12 18'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+(icons[k]||k)+'"/></svg>',btn=(label,fn,k='',cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+(k?icon(k):'')+label+'</button>',ib=(k,fn,label)=>'<button aria-label="'+label+'" title="'+label+'" onclick="'+fn+'">'+icon(k)+'</button>'
let scores=Array(7).fill(0),sound=true,ac,beat=0
try{scores=JSON.parse(localStorage.halcyonStars)||scores}catch{}
function tone(f,end,d,v=.07,type='sine'){
 if(!sound||!ac)return
 let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(g);g.connect(ac.destination);a.start();a.stop(t+d)
}
document.addEventListener('pointerdown',()=>{try{ac??=new AudioContext();ac.resume()}catch{}tone(470,270,.09,.045)},true)
let active=false,modal=false,mode,hero,left,focus,guard,used,delay,drag,power,aim,toast='',expire,failed,chain=[],hover=null,perfect=true
function tools(){
 $('tools').innerHTML=(active?ib('retry','start(level)','Restart stage'):'')+ib(sound?'sound':'mute','sound=!sound;tools()',sound?'Mute':'Enable audio')+(document.fullscreenEnabled?ib('full','full()','Fullscreen'):'')+(active?ib('pause','pauseGame()','Pause'):'')
}
function full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
function home(){
 active=false;hide();$('play').hidden=true;$('art').hidden=false;tools()
 let n=scores.findIndex(v=>!v);$('links').innerHTML=btn(n>0?'Continue campaign':'Start campaign','start('+max(0,n)+')','play','gold')+btn('Mission select','selectMission()','map')+btn('How to play','help()','help','plain')
 $('record').innerHTML=scores.reduce((a,b)=>a+b,0)+' / 21 ★ &nbsp; · &nbsp; 3 WORLDS'
}
function show(label,title,body,close=true){
 if(mode==='ready'){power=1;aim=0}
 drag=null;modal=true;$('overlay').hidden=false
 $('overlay').innerHTML='<section>'+(close?'<button class=close aria-label="Close" onclick="hide()">'+icon('close')+'</button>':'')+'<div class=eyebrow>'+label+'</div><h2>'+title+'</h2>'+body+'</section>'
}
function hide(){modal=false;$('overlay').hidden=true}
function selectMission(){if(active&&mode==='end')home();show('Campaign','Mission select',missions.map(([n,w],i)=>(!i||w!==missions[i-1][1]?'<small>'+worlds[w]+'</small>':'')+btn('0'+(i+1)+' &nbsp; '+n+' <span>'+'★'.repeat(scores[i])+'☆'.repeat(3-scores[i])+'</span>','start('+i+')','','row')).join(''))}
function pauseGame(){if(mode==='end')return;show('Mission 0'+(level+1),missions[level][0],'<p>'+missions[level][4]+'</p>'+btn('Resume','hide()','play','gold')+btn('How to play','help()')+btn('Restart','start(level)')+btn('Title screen','home()'))}
function help(){show('Jim Harjo’s Osage bow','How to play','<p><strong>Scout.</strong> Drag the scenery to orbit and tilt. Tap a diamond to aim. Gold marks the selected target. Blue marks a protected site.</p><p><strong>Draw.</strong> Pull the glowing bow grip down until the dotted arc turns gold, then release. Pull sideways to adjust. A short pull lands closer.</p><p><strong>Act.</strong> Tap the scene once in flight to use your ally’s ability. Swap allies at bottom left before each shot.</p><p><strong>Keyboard</strong> &nbsp; Arrows orbit, Tab on the scene or T cycles targets, Space fires or activates, 1–6 selects allies. Esc pauses.</p><p>Earn stars for clearing the stage, saving a shot and avoiding misses.</p>'+btn('Got it','hide()','','gold'))}
function roster(){if(mode!=='ready')return;show('Choose an ally','The roster',crew.map(([name,role,desc,path],i)=>btn(name+'<small>'+role+'</small>','choose('+i+')',path,'row '+(hero===i?'chosen':''))).join('')+'<p>Switching allies costs no shots.</p>')}
function choose(i){hero=i;hide();ui()}
function hint(s,t=2){toast=s;expire=clock+t}
function ui(){
 let n=targets.filter(a=>a.dead).length
 $('mission').innerHTML='<small>0'+(level+1)+' &nbsp; / &nbsp; '+worlds[world]+'</small><h3>'+missions[level][0]+'</h3><div id=stats><b>'+n+' / '+targets.length+'</b> '+(world===2?'DIVISIONS':'TARGETS')+' &nbsp; · &nbsp; <b>'+left+'</b> SHOTS</div>'
 $('ability').innerHTML=btn(crew[hero][0]+' &nbsp;⌄','roster()',crew[hero][3])+'<span id=desc>'+crew[hero][2]+'</span>'
 $('orbit').innerHTML=ib('left','orbit(-1)','Orbit left')+' '+ib('right','orbit(1)','Orbit right')+' '+ib('help','help()','How to play')
 $('tip').innerHTML=mode==='ready'?'<b>Pull down</b> to launch &nbsp; · &nbsp; Drag to orbit':mode==='flight'&&!used?([1,4,5].includes(hero)?'Wait for the gold pulse':'<b>Tap now</b> &nbsp; '+crew[hero][1]):''
}
function orbit(v){if(mode==='ready'){angle+=v*.32;expire=0}}
function structure(x,z,mat,n){
 let y=n*1.65,col={wood:'#bd6936',stone:'#96a1a0',steel:'#45647b',glass:'#299f9f'}[mat]
 let t={x,y:y+.85,z,mat,parts:[],dead:false,idx:targets.length}
 targets.push(t)
 function part(dx,h,dz,w,b,d,c,k=''){let a=box(x+dx,h,z+dz,w,b,d,c,k,t);a.idx=t.idx;t.parts.push(a);return a}
 part(0,.17,0,3.12,.34,2.7,'#475056','stone')
 for(let j=0;j<n;j++){
 let b=.36+1.65*j
 for(let i of [-1,1])for(let k of [-1,1])part(i*1.15,b+.66,k*.84,.44,1.32,.44,col,mat==='steel'?'truss':mat)
 if(mat==='glass'||mat==='steel')part(0,b+.66,0,2.21,1.31,1.82,col,mat)
 if(mat==='stone'||mat==='wood')for(let m=0;m<3;m++)part(0,b+.22+m*.44,0,2.03,.416,1.89,m===1?tint(col,.83):col,mat)
 part(0,b+1.46,0,3.05,.32,2.55,mat==='wood'?'#77422b':'#344654',mat)
 }
 part(0,y+.89,0,1.36,1.09,1.32,'#eb5726','core')
 for(let i of [-1,1]){part(i*1.18,y+.71,0,.14,.84,.14,'#304456');part(i*1.18,y+1.19,0,.44,.23,.36,'#ffda78')}
 if(level===1&&mat==='stone'){
   part(0,.98,1.01,1.85,1.34,.18,'#151e25')
   for(let sign of [-1,1]){
     part(sign*.93,1.03,1.12,.19,1.42,.22,'#b77139','wood')
     part(sign*.48,.09,2.08,.09,.13,1.64,'#535151')
   }
   part(0,1.71,1.12,2.25,.23,.22,'#ae6634','wood')
   for(let j=0;j<4;j++)part(0,.055,1.48+j*.4,1.5,.09,.16,'#86462b')
 }
 if(level===4&&t.idx===1){
   for(let sign of [-1,1])for(let j=0;j<6;j++)part(sign*1.05,y+.56+j*.43,-.79,.41,.44,.41,j%2?'#cf5535':'#e6e0c6')
 }else if(n===2&&mat==='wood'){
 part(-.98,y+2,0,.61,3.42,.62,'#d77a22','truss');part(.24,y+3.65,0,4.65,.45,.58,'#f89d29','truss');part(2.25,y+2.76,0,.06,1.4,.06,'#243340');part(2.25,y+2,0,.7,.38,.7,'#efab3a','wood')
 }else if(mat==='steel'){
 part(-.93,y+1.54,-.57,.17,2.75,.17,'#213345');for(let j=0;j<3;j++)part(-.93,y+1.8+j*.43,-.57,.95-j*.19,.11,.13,'#adcad6');part(-.93,y+2.94,-.57,.16,.22,.16,'#ff4736')
 }else if(level===1){part(0,y+1.58,0,2.8,.21,2.41,'#704a33','wood')}
}
function tower(){
 for(let i=0;i<10;i++){
 let y=1+i*1.68,w=5.5-floor(i/4)*.75,t={x:0,y,z:0,mat:'glass',idx:i,parts:[],dead:false};targets.push(t)
 for(let b of [box(0,y-.74,0,w+.28,.2,w+.28,'#203643'),box(0,y+.09,0,w,1.48,w,i%2?'#167b75':'#178a82','hq')]){b.idx=i;b.parent=t;t.parts.push(b)}
 if(i===9)t.parts.push(box(0,y+1.05,0,3,.5,3,'#364554'),box(0,y+2,0,.14,2,.14,'#ffab55'))
 }
}
function start(i){
 level=i;let [name,w,a,b,story,list,safe]=missions[i];world=w;hero=a;left=b;active=true;perfect=true;mode='ready';failed=false;used=false;angle=-.32;pitch=w===2?.23:.46;zoom=1;drag=null;power=1;aim=0;shake=0
 scene=[];dust=[];targets=[];shots=[];chain=[];guard=null;$('art').hidden=true;$('play').hidden=false;hide();tools();resize();terrain()
 if(w===2)tower();else list.forEach(v=>structure(...v))
 if(safe){let [x,z,name]=safe;guard={x,y:.5,z,name};box(x,.13,z,2.5,.24,2.4,'#31bcd6');if(w)for(let k=0;k<13;k++)box(x+rnd()*2-1,.36,z+rnd()*2-1,.29,.52,.29,k%3?'#447a37':'#ffd96c')}
 focus=targets[w===2?9:0];ui();hint(story,5);tone(180,360,.5)
}
function end(win){
 mode='end';ui()
 let stars=1+(left>0)+perfect
 if(win){scores[level]=max(scores[level],stars);try{localStorage.halcyonStars=JSON.stringify(scores)}catch{};[330,415,495,660].forEach((v,i)=>setTimeout(()=>tone(v,v,.9),i*130))}else tone(200,52,1)
 let final=scores.every(v=>v>0)
 show(worlds[world],win?(final?'Siege complete':'Mission clear'):failed?guard.name+' lost':'Out of shots',(win?'<div class=stars>'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+(final?'All ten divisions have fallen. Jim unstrings the Osage bow. Back in the garden, a crow lands on the wall.':world===2?'All ten divisions have fallen. Finish the remaining island missions to close the campaign.':missions[level][0]+' cleared. '+left+' shots in reserve.')+'</p>':'<p>'+(failed?'Keep the blue site outside your impact. Try the precision drop.':'Change allies to match the material. Try a full draw on a gold diamond.')+'</p>')+(win&&!final?btn('Next mission','start('+(level<6?level+1:scores.findIndex(x=>!x))+')','play','gold'):'')+btn('Retry','start(level)','retry',win?'':'gold')+btn('Missions','selectMission()')+btn('Home','home()'),false)
}
// Flight paths and collapsing assemblies use the same world coordinates as the renderer.
function nock(){return [X,H-(W<741&&H>460?111:max(77,H*.15))]}
function path(u,branch=0){
 let [,yy]=nock(),z=max((yy-Y)/S/P,10.5),y=(z*P-(yy-Y)/S)/Q
 let dist=focus.x*D+focus.z*C,v=z+(dist-z)*u*power
 let h=(focus.x*C-focus.z*D+aim+branch*3.4)*u
 return {x:h*C+v*D,z:v*C-h*D,y:y+(focus.y-y)*u+4*u*(1-u)*(world===2?2:4)}
}
let hits,flightAge
function fire(){
 if(mode!=='ready'||modal)return
 drag=null;used=false;hits=0;flightAge=0;left--;mode='flight';shots=[{...path(0),u:0,trail:[],side:0}];ui();tone(740,94,.39,.14,'triangle')
}
function trigger(){
 if(mode!=='flight'||used)return
 used=true;ui();tone(230,920,.29,.11,'triangle')
 let p=shots[0];if(!p||p.done)return
 if(hero===2){for(let side of [-1,1])shots.push({...p,trail:[],side,born:p.u})}
 else if(hero===1){
 burst(p,'#79faff',35,5);let near=targets.filter(t=>!t.dead&&t.mat==='steel'&&distance(t,p)<6)
 if(near.length){for(let t of targets)if(t.mat==='steel'&&!t.dead)schedule(t,.1+distance(t,p)*.043);p.done=true}
 }else if(hero===4||hero===5){p.drop=true;p.speed=4}
 else if(hero===3){p.dash=true;p.dy=p.y}
}
function distance(a,b){return hypot(a.x-b.x,a.z-b.z,a.y-b.y)}
function schedule(t,delay){if(!t.dead&&!chain.some(q=>q.t===t))chain.push({t,delay})}
function burst(p,c,n,r=0){
 if(r)dust.push({...p,ring:r,age:0,life:.58,c})
 for(let i=0;i<n;i++)dust.push({x:p.x,y:p.y,z:p.z,vx:random()*10-5,vy:random()*8,vz:random()*10-5,age:0,life:.42+random()*.75,c:i%3?c:'#ffdb88',size:.04+random()*.14})
}
function smash(t){
 if(t.dead)return
 hits++;t.dead=true;shake=.23;tone(105,24,.5,.21,'sawtooth');if(t.mat==='glass')tone(1650,430,.5,.06,'triangle')
 for(let o of t.parts){
 let sign=random()-.5;o.fall={vx:sign*4,vy:random()*2.3,vz:random()*4-2,delay:max(0,(o.y-t.y+2)*.045),age:0}
 }
 burst(t,t.parts[1].c,32,2.45)
 if(world===2){
 for(let k=0;k<4;k++)burst({x:t.x,y:t.y-.6+k*.4,z:t.z},k%2?'#56e4d5':'#a8f9f2',9)
 let next=targets.filter(b=>!b.dead&&b.idx>t.idx).sort((a,b)=>a.idx-b.idx)[0]
 if(next&&!t.crushed){next.crushed=true;schedule(next,.31)}
 }
 ui()
}
function impact(p){
 let rad=[2.55,1.9,1.79,2.17,2.1,1.62][hero]
 if(used)rad=[3.68,2.35,1.9,2.65,4.25,1.72][hero]
 burst(p,crew[hero][4],18,rad);tone(147,39,.3,.12,'triangle')
 if(guard&&hypot(p.x-guard.x,p.z-guard.z)<rad+.25)failed=true
 let near=targets.filter(t=>!t.dead).map(t=>[t,world===2?distance(p,t):hypot(t.x-p.x,t.z-p.z,max(0,p.y-t.y-.7))]).sort((a,b)=>a[1]-b[1])
 for(let [t,d] of near){
 if(d>rad&&p.struck!==t)continue
 if(world===2&&d>1.28&&hero!==4)continue
 let match=t.mat===['stone','steel','glass','wood','stone','stone'][hero]
 if(match||hero===5&&used||t.cracked||hero===4&&used||t.mat==='glass'&&hero===0){
 smash(t)
 if(hero===4&&used&&world!==2)for(let b of targets)if(!b.dead&&distance(b,t)<4.15)schedule(b,.27)
 if(hero===0&&used&&t.mat==='stone')for(let b of targets)if(!b.dead&&b.mat==='stone'&&distance(b,t)<4.6)schedule(b,.2)
 }else{t.cracked=true;hits++;t.parts.forEach(o=>{o.dark=o.c='#804132';if(o.y>t.y+.17||o.type==='core')o.fall={vx:random()*4-2,vy:3,vz:random()*4-2,age:0,delay:0}});hint('Damaged · Hit again or switch allies',1.6)}
 if(world===2&&hero!==4)break
 }
 p.done=true
}
function advance(dt){
 if(dt>.014){let n=Math.ceil(dt/.014);for(let j=0;j<n;j++)advance(dt/n);return}
 if(mode==='flight'){
 flightAge+=dt
 for(let p of shots){
 if(p.done)continue
 p.trail.push(point(p));if(p.trail.length>28)p.trail.shift()
 if(p.drop){p.speed+=dt*30;p.y-=dt*p.speed;if(p.y<=0||targets.some(t=>!t.dead&&hypot(p.x-t.x,p.z-t.z)<1.68&&p.y<=t.y+.65))impact(p)}
 else{
 let slow=!used&&[1,4,5].includes(hero)&&p.u>(hero===1?.74:.83)&&hypot(p.x-focus.x,p.z-focus.z)<(hero===1?4.8:2.25)
 if(slow&&!p.cue){p.cue=true;tone(680,870,.25);$('tip').innerHTML='<b>Tap now</b> &nbsp; '+crew[hero][1]}
 p.u=min(1.6,p.u+dt*(slow?.19:1)*(p.dash?1.87:hero===0&&used?.88:.565))
 Object.assign(p,path(p.u,p.side? p.side*min(1,(p.u-p.born)/.25):0))
 if(p.dash)p.y=p.dy*(1-p.u)+focus.y*p.u
 // Sweep against solid pieces. At tower scale, use each band's central plane.
 if(world===2){
   if(p.u>=1)impact(p)
 }else{
   let struck=scene.find(b=>b.parent&&!b.parent.dead&&!b.dead&&abs(p.x-b.x)<b.w/2+.13&&abs(p.y-b.y)<b.h/2+.13&&abs(p.z-b.z)<b.d/2+.13)
   if(struck){
     let t=struck.parent
     if((hero===3&&p.dash&&t.mat==='wood'||hero===0&&t.mat==='stone')&&t!==focus&&p.u<.96){
       smash(t)
     }else{
       p.struck=t;impact(p)
     }
   }else if(p.u>=1||p.y<=0){
     if(p.u>=1&&targets.some(t=>!t.dead&&distance(t,p)<1.1)||p.y<=0)impact(p)
     else{p.drop=true;p.speed=6}
   }
 }
 }
 }
 if(shots.every(p=>p.done)){mode='settle';delay=1.45;ui()}
 }
 for(let q of chain)if((q.delay-=dt)<=0)smash(q.t)
 chain=chain.filter(q=>q.delay>0)
 for(let o of scene)if(!o.dead&&o.fall){
 let f=o.fall;if((f.delay-=dt)>0)continue
 f.age+=dt;o.x+=f.vx*dt;o.z+=f.vz*dt;f.vy-=29*dt;o.y+=f.vy*dt
 if(o.y<o.h*.25){o.y=o.h*.25;f.vy=abs(f.vy)*.18}
 let s=Math.exp(-dt*(f.age>.5?5:1.4));o.w*=s;o.h*=s;o.d*=s;if(f.age>1.11)o.dead=true
 }
 if(world===2){
 let j=0;for(let t of targets)if(!t.dead){let gap=t.y-(1+j++*1.68);t.vy=gap>0?(t.vy||0)+28*dt:0;let dy=min(gap,t.vy*dt);t.y-=dy;t.parts.forEach(o=>o.y-=dy)}
 }
 for(let o of dust){o.age+=dt;if(!o.ring){o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.vy-=14*dt}}
 dust=dust.filter(o=>o.age<o.life)
 if(mode==='settle'&&(delay-=dt)<=0&&!chain.length){
 let rest=targets.filter(t=>!t.dead)
 if(failed||!rest.length||left===0)return end(!failed&&!rest.length)
 if(!hits){perfect=false;hint('Miss · Pull until the arc turns gold')}
 focus=rest.includes(focus)?focus:rest[world===2?rest.length-1:0];mode='ready';aim=0;power=1;ui()
 }
}
function marker(t){
 let [x,y]=point(t)
 if(world===2){x+=S*4.15*(t.idx%2?-1:1);y+=S*.46}else y-=S*.99
 return [x,y]
}
function caption(str,x,y,color='#fff6d8',font='16px Display'){
 ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';let w=ctx.measureText(str).width+24
 x=clamp(x,w/2+4,W-w/2-4);ctx.fillStyle='#041a24e6';ctx.fillRect(x-w/2,y-14,w,28);ctx.fillStyle=color;ctx.fillText(str,x,y)
}
function marks(){
 for(let t of targets)if(!t.dead){
 let [x,y]=marker(t),on=focus===t,r=on?14+sin(clock*4):10,c=on?'#ffcb58':'#fff6e2'
 if(world===2){stroke([[x,y],point(t)],c,1);if(W>620||on)caption(divisions[t.idx],W>620?x+(t.idx%2?-1:1)*100:X,W>620?y:H*.24,c,'14px Type')}
 dot(x,y,r+4,'#0417279c')
 poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c)
 dot(x,y,r*.43,t.cracked?'#181d1f':'#d3431c')
 if(on&&world!==2)caption(({wood:'CEDAR',stone:'CONCRETE',steel:'STEEL',glass:'GLASS'})[t.mat],x,y-33,c,'13px Type')
 }
 if(guard){let [x,y]=point(guard);ctx.strokeStyle='#5deaff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,1.86*S,1.86*S*P,0,0,tau);ctx.stroke();caption(guard.name.toUpperCase(),x,y+S*.55,'#83f3ff','13px Type')}
}
function emblem(x,y,i,r){
 ctx.save();ctx.translate(x,y);dot(0,0,r+3,'#10202a');dot(0,0,r,crew[i][4]);ctx.scale(r/16,r/16);ctx.translate(-12,-12);ctx.lineWidth=2;ctx.strokeStyle='#122534';ctx.stroke(new Path2D(crew[i][3]));ctx.restore()
}
function bow(){
 let [x,y]=nock(),w=min(W*.36,H*.4),dx=drag?.kind==='draw'?drag.dx:0,dy=drag?.kind==='draw'?drag.dy:0
 let px=x+dx,py=y+dy
 for(let i=1;i<=32;i++){let p=point(path(i/32));dot(...p,i%4?2.15:3.6,power>=.99?'#ffcf59':'#fff9db')}
 let dest=point(path(1));ctx.strokeStyle='#fff5ad';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(...dest,16,0,tau);ctx.stroke()
 ctx.save();ctx.translate(x,y)
 let tip=10+dy*.57
 for(let k of [-1,1]){
 ctx.save();ctx.scale(k,1)
 stroke([[0,-10],[w*.41,-24],[w*.78,-20],[w,tip]],'#231714',12)
 ctx.beginPath();ctx.moveTo(0,-18);ctx.bezierCurveTo(w*.36,-28,w*.66,-41,w,tip);ctx.quadraticCurveTo(w*.63,-20,0,0);ctx.fillStyle=grad(ctx,-32,4,'#ffdf8d','#da8a28','#703212');ctx.fill()
 stroke([[w*.14,-16],[w*.39,-25],[w*.7,-21]],'#ffc562',2)
 for(let j=0;j<6;j++)stroke([[w*.14+j*4,-25],[w*.14+j*4+4,-8]],j%2?'#3c231e':'#b1492a',4)
 stroke([[w,tip],[dx*k,dy]],'#fff6ce',1.8)
 ctx.restore()}
 ctx.restore();emblem(px,py,hero,23)
 if(drag?.kind==='draw')caption(Math.round(power*100)+'%',px,py-47)
}
function paint(){
 ctx.save()
 if(shake>0)ctx.translate((random()-.5)*shake*34,(random()-.5)*shake*30)
 landscape()
 for(let o of dust){let [x,y]=point(o);ctx.globalAlpha=1-o.age/o.life
 if(o.ring){let r=S*o.ring*o.age/o.life;ctx.beginPath();ctx.ellipse(x,y,r,r*P,0,0,tau);ctx.lineWidth=4;ctx.strokeStyle=o.c;ctx.stroke()}
 else{let a=S*o.size;ctx.fillStyle=o.c;ctx.fillRect(x,y,a,a)}
 }ctx.globalAlpha=1
 if(mode==='ready'){marks();bow()}
 if(mode==='flight')for(let p of shots)if(!p.done){if(p.cue&&!used){let [x,y]=point(p);ctx.lineWidth=3;ctx.strokeStyle='#ffce5b';ctx.beginPath();ctx.arc(x,y,34+sin(clock*10)*6,0,tau);ctx.stroke()}
 if(p.trail.length)stroke(p.trail,crew[hero][4],3);flyer(p,hero)}
 ctx.restore()
 if(clock<expire&&mode==='ready'&&!drag&&!(world===2&&W<1100)){
 let size=W<650?14:17;ctx.font=size+'px Display';let a=toast.split(' '),line='',j=0
 for(let word of a){if(ctx.measureText(line+' '+word).width>W-50){caption(line,X,(world===2?H*.06:H*.18)+28*j++,'#ffe6aa',size+'px Display');line=''}line+=(line?' ':'')+word}
 caption(line,X,(world===2?H*.06:H*.18)+28*j,'#ffe6aa',size+'px Display')
 }
}
cv.onpointerdown=e=>{
 if(modal)return
 if(mode==='flight'){trigger();return}
 if(mode!=='ready')return
 let x=e.clientX,y=e.clientY,[u,v]=nock()
 cv.setPointerCapture(e.pointerId);expire=0
 drag={id:e.pointerId,x,y,dx:0,dy:0,a:angle,p:pitch,kind:hypot(x-u,y-v)<56||y>v-35&&abs(x-u)<W*.25?'draw':'orbit'}
}
cv.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(drag.kind==='draw'){
 let range=min(H*.097,76);drag.dx=clamp(x,-100,100);drag.dy=clamp(y,0,range)
 power=clamp(.54+.46*y/(range*.82),.45,1);aim=-drag.dx*.055
 }else{angle=drag.a-x*.008;pitch=clamp(drag.p+y*.003,.19,world===2?.45:.91)}
}
cv.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(drag.kind==='draw'){if(drag.dy>8)fire();else{power=1;aim=0}}
 else if(hypot(e.clientX-drag.x,e.clientY-drag.y)<10){
 let best=Infinity
 for(let t of targets)if(!t.dead){let d=min(...[marker(t),point(t)].map(([x,y])=>hypot(e.clientX-x,e.clientY-y)));if(d<best){best=d;focus=t}}
 tone(420,700,.14)
 }
 drag=null
}
cv.onpointercancel=()=>{drag=null;power=1;aim=0}
cv.onwheel=e=>{if(mode==='ready'){zoom=clamp(zoom-e.deltaY*.0005,.72,1.28);resize()}}
onkeydown=e=>{
 if(e.key==='Escape'){if(modal&&(!active||mode!=='end'))hide();else if(active)pauseGame();return}
 if(modal||!active)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat){if(mode==='ready')fire();else trigger()}return}
 if(mode!=='ready')return
 if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch=clamp(pitch+(e.key==='ArrowUp'?.08:-.08),.19,world===2?.45:.91)
 if(/^[1-6]$/.test(e.key))choose(+e.key-1)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')orbit(e.key==='ArrowLeft'?-1:1)
 if(e.key.toLowerCase()==='t'||e.key==='Tab'&&document.activeElement===document.body){e.preventDefault();let list=targets.filter(t=>!t.dead);focus=list[(list.indexOf(focus)+1)%list.length]}
}
onresize=resize
// Pause on tab changes without losing the current arc.
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!modal)pauseGame()})
let last=0
function frame(ms){
 let dt=min(.12,(ms-last)/1000);last=ms
 if(active&&!modal){clock+=dt;shake=max(0,shake-dt);advance(dt);paint()
 if(clock>beat){beat=clock+1.2;tone([82,110,123,164,110,82,146,123][floor(clock/1.2)%8],74,1.9,.032,'triangle')}}
 requestAnimationFrame(frame)
}
$('sparks').innerHTML=Array.from({length:44},()=>'<i style="left:'+random()*100+'%;top:'+ (random()*60+50)+'%;animation-delay:-'+random()*8+'s"></i>').join('')
home();requestAnimationFrame(frame)
