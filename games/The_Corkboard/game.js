const $=id=>document.getElementById(id),two=n=>String(n).padStart(2,'0'),key='corkboard-harjo-v1',modal=$('modal'),wall=$('board'),tape=$('tape')
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const folder=svg('M2 6V4H9L12 7H22V20H2V6M2 10H22'),book=svg('M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'),close=svg('M5 5L19 19M5 19L19 5')
let s=null,ac,master,hiss,muted=false,playing=false,storage=true,beat=0
try{s=JSON.parse(localStorage.getItem(key))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{storage=false}}
function btn(name,action,type='main',icon=''){return '<button type=button class="btn '+type+'" onclick="'+action+'">'+icon+name+'</button>'}
function pick(id,title,opts){return '<div class=pick><label for="'+id+'">'+title+'</label><select id="'+id+'" onchange="s.'+id+'=+this.value;save()"><option value="-1">Choose a feature</option>'+opts.map((v,i)=>'<option value="'+i+'" '+(s[id]===i?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'}
$('menuBtn').innerHTML=svg('M3 6H21M3 12H21M3 18H21')
$('full').innerHTML=svg('M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15')
$('full').hidden=!document.fullscreenEnabled
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>$('full').hidden=true)}
function soundIcon(){let on=ac&&!muted;$('sound').title=$('sound').ariaLabel=on?'Mute audio':'Enable audio';$('sound').innerHTML=svg('M3 9v6h4l6 5V4L7 9z'+(on?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m-6 0 6-6'))}
soundIcon()
function tone(freq,dur=.3,v=.08,delay=0){
 if(!ac||muted||document.hidden)return
 let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay;o.frequency.value=freq;o.connect(a);a.connect(master);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.18,dur*.1));a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur)}
function audio(){
 if(ac){ac.resume();return}if(!window.AudioContext)return
 ac=new AudioContext();master=ac.createGain();master.gain.value=.65;master.connect(ac.destination)
 let a=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),v=a.getChannelData(0)
 for(let j=0;j<v.length;j++)v[j]=Math.random()*2-1
 let n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=a;n.loop=true;n.connect(f);f.type='bandpass';f.frequency.value=1650;f.Q.value=.5;hiss=ac.createGain();hiss.gain.value=0;f.connect(hiss);hiss.connect(master);n.start()
 function music(){if(playing||document.hidden)return;let root=[73.42,65.41,55,69.3][beat++%4];tone(root,6,.09);tone(root*1.503,5,.055,.25);tone(root*3,4,.03,.8);tone(root*4,3,.024,2.35)}
 music();setInterval(music,4900);soundIcon()
}
function audioToggle(){if(ac)muted=!muted;else audio();if(ac)master.gain.setTargetAtTime(muted?0:.65,ac.currentTime,.05);tape.muted=muted;soundIcon()}
function tune(n){
 s.tune=n;save()
 let q=Math.max(0,1-Math.abs(n-67)/32),pct=Math.round(q*100)
 if(hiss)hiss.gain.setTargetAtTime(playing?.025+.59*(1-q)**2:0,ac.currentTime,.015)
 tape.volume=.1+.9*q
 if(!$('signal'))return
 $('signal').textContent='Carrier '+n+' · '+pct+'% clear'
 $('caption').textContent=!s.heard?'[ Press Play tape to monitor the signal. ]':q<.32?'“Wrangell … [static] … southbound.”':q<.62?'“November … [static] … seven … [static] … Romeo.”':q<.9?'“November … four … [static] … seven … one … Romeo.”':'“November. Four. Four. Seven. One. Romeo. I say again. November. Four four. Seven one. Romeo.”'
}
function stopTape(){playing=false;tape.pause();if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.012);$('deck')?.classList.remove('playing');if($('transport'))$('transport').textContent=tape.ended?'Replay':'Play tape'}
function rewind(){tape.currentTime=0;tone(148,.17)}
function playTape(){
 audio();if(playing){stopTape();return}
 if(tape.ended)rewind()
 playing=true;s.heard=true;$('deck').classList.add('playing');$('transport').textContent='Pause';tune(s.tune)
 tape.play().catch(()=>{stopTape();message('Audio unavailable. Use the dial and the live transcript.')})
}
tape.onended=stopTape
document.onvisibilitychange=()=>{if(document.hidden){stopTape();ac?.suspend()}else ac?.resume()}
function popup(tag,heading,content,buttons){
 modal.innerHTML='<button class=close aria-label="Close" onclick="modal.close()">'+close+'</button><div class=small>'+tag+'</div><h2>'+heading+'</h2>'+content+'<div class=row>'+buttons+'</div>';if(!modal.open)modal.showModal();modal.scrollTop=0
}
function mode(name){
 stopTape();modal.close();wall.close();document.body.className=name;let desk=name==='desk'
 $('footer').hidden=desk;$('menuBtn').hidden=$('boardBtn').hidden=!desk
 $('brand').innerHTML=svg('M4 3h16v18H4zM8 7h8M8 11h5M8 15h7')+(desk?files[s.i][0]+' / '+files[s.i][1]:'The Long Way Home')
 scrollTo(0,0)
}
function title(){
 mode('home');let can=s&&s.done<5
 $('main').innerHTML='<div class=hero><div class=tag>Case file &nbsp; / &nbsp; SH–0825</div><h1><span>The</span>Corkboard</h1><p>A missing botanist. A dying radio signal.<br>Twelve islands. Find Sage Harjo.</p><div class=row>'+btn(can?'Resume case':'Open case',can?'resume()':'intro()','main',folder)+btn('How to play','help()','',book)+'</div>'+(can?'<button style="margin-top:18px" class=small onclick="reset()">Start over</button>':s?'<button class=small style="margin-top:18px" onclick="showBoard()">Closed case · View evidence</button>':'')+'</div>'
}
function intro(){
 audio();mode('intro');tone(196,.55)
 $('main').innerHTML='<div class="hero brief"><div class=tag>Anchorage, Alaska · August 2025</div><h2>The Harjo file</h2><p>Sage Harjo vanished from a cabin on Wrangell Island. Walter Jack followed an unlit floatplane into a storm. His last call to the tower is mostly static.</p><p>Special Agent Elena Thomas has the tape. In Rapid City, Sam Grey Cloud has nine boxes of records and a debt to settle.</p><p><em>Find a link between their desks. Then find the island.</em></p><div class=row>'+btn('Examine tape','start()')+btn('Back','title()','')+'</div></div>'
}
function help(){popup('Detective’s notebook','How to play','<p>Work through five leads across two desks. Compare records side by side. Click a row to select it, then file your conclusion.</p><p>Use the tape dial for clearer audio and captions. Compare handwriting at full size. On the chart, examine each pin to read its survey.</p><p><em>B</em> opens your evidence board. <em>Esc</em> opens the menu. Progress saves in this browser when available. There’s no timer. Incorrect filings and hints appear in your final report.</p><p>The novel’s investigation is adapted with fictional records and a schematic map.</p>',btn('Got it','modal.close()'))}
function menu(){if(!document.body.classList.contains('desk'))return help()
 stopTape();popup('Case file · SH–0825','Investigation', '<p>'+s.done+' / 5 leads confirmed · '+s.misses+' incorrect filing'+(s.misses===1?'':'s')+' · '+s.hints.length+' hint'+(s.hints.length===1?'':'s')+'</p><p>'+(storage?'Progress saved on this device.':'Storage unavailable. Keep this tab open.')+'</p>',btn('Resume','modal.close()')+btn('How to play','help()','')+btn('Title screen','title()',''))}
function reset(){popup('New investigation','Start over?','<p>This clears the current evidence and opens a fresh file.</p>',btn('Start over','s=null;try{localStorage.removeItem(key)}catch{};intro()')+btn('Cancel','modal.close()',''))}
function start(){s={i:0,done:0,tune:21,heard:false,tab:0,chain:[-1,-1,-1],person:-1,feature:-1,fuel:-1,ship:-1,pin:0,out:[],misses:0,hints:[]};rewind();render()}
function advance(){modal.close();wall.close();if(s.done===5)return finish();s.i=s.done;render()}
function resume(){audio();advance()}
function hint(){if(!s.hints.includes(s.i)){s.hints.push(s.i);save()}popup('Field notes',files[s.i][2],'<p>'+files[s.i][4]+'</p>',btn('Back to desk','modal.close()'))}
function message(text){$('msg').innerHTML='<span class=warn>'+text+'</span>'}
function miss(text){s.misses++;save();tone(86,.35,.18);message(text)}
function render(){
 mode('desk');save()
 document.body.classList.toggle('cool',s.i===1||s.i===2)
 let a=files[s.i]
 $('main').innerHTML='<div class=top><div><div class=small>Lead '+two(s.i+1)+' / 05 &nbsp; · &nbsp; '+(s.i===1||s.i===2?'Basement':'Field office')+'</div><h2>'+a[2]+'</h2><p>'+a[3]+'</p></div>'+btn('Hint','hint()','')+'</div><div class="bench '+(s.i===4?'mapbench':'')+'">'+[radio,ownership,writing,transport,chart][s.i]()+'</div><div id=msg role=status></div>'
 if(s.i===0)tune(s.tune)
 if(s.i===4)inspect(s.pin)
}
function redraw(){let y=scrollY;save();tone(158,.1,.12);let node=document.querySelector('.bench');node.innerHTML=[radio,ownership,writing,transport,chart][s.i]();node.querySelectorAll('article').forEach(n=>n.style.animation='none');scrollTo(0,y);$('msg').innerHTML=''}
function tab(i){s.tab=i;redraw()}
function selectEntity(i){s.chain[s.tab]=i;if(s.tab<2)s.tab++;redraw()}
function sample(i){s.person=i;redraw()}
function receipt(i){s.fuel=i;redraw()}
function vessel(i){s.ship=i;redraw()}
function magnify(){
 let a=s.person
 popup('Optical comparison','Capital S','<div style="background:#e9dbb9;color:#28251f;padding:18px;display:flex;gap:30px;justify-content:space-evenly">'+[1,a].map((n,i)=>'<div class=caption>'+(i?a<0?'Select sample':people[a]:'Voucher')+'<br><span style="font-size:100px;display:block;line-height:1.4;transform:skewX('+(n===1?-10:0)+'deg)">'+(n<0?'?':signature(n,'').replace('class="sig ','style="font-size:inherit;transform:none" class="sig '))+'</span></div>').join('')+'</div>',people.map((name,i)=>btn(name.split(' ')[0],'sample('+i+');magnify()','')).join('')+btn('Done','modal.close()'))
}
function board(){if(!s)return;stopTape();modal.close()
 let html='<div class=card><div class=portrait></div><h3>Sage Harjo</h3>Missing · Wrangell Island</div>'
 files.forEach((a,i)=>{html+='<div class="card '+(i>=s.done?'blank':'')+'"><div class=label>'+two(i+1)+' / '+a[0]+'</div><h3>'+(i<s.done?a[5]:a[2])+'</h3>'+(i<s.done?a[6]:i===s.done?'Active lead':'Awaiting evidence')+'</div>'})
 wall.innerHTML='<button class=close aria-label="Close" onclick="wall.close()">'+close+'</button><div class=small>The corkboard · '+s.done+' / 5 confirmed</div><div class=boardGrid style="margin:20px 0">'+html+'<svg class=threads viewBox="0 0 600 400" preserveAspectRatio="none"><polyline points="'+['100,22','300,22','500,22','100,220','300,220','500,220'].slice(0,s.done+1).join(' ')+'" stroke="#bd2416" stroke-width="3"/></svg></div><div class=row>'+btn(s.done===5?'Case report':s.done>s.i?'Next lead':'Return','leaveBoard()')+'</div>';wall.showModal();wall.scrollTop=0
}
function showBoard(){board()}
function leaveBoard(){wall.close();if(s.done>s.i)advance()}
function finish(){
 mode('finish');tone(147,3,.12);tone(220,3,.08,.25);tone(294,4,.09,.6)
 $('main').innerHTML='<div class="hero brief"><div class=tag>Location confirmed · July 2026</div><h2>Halcyon Key</h2><p>On the chart, it’s Cayo Pelícano. Forty miles south of Key West. A private dock, a power plant, and the Petrel every eight days.</p><p>Elena picks up the phone. In Rapid City, Sam marks the last pin. Hank Kingbird takes the chart.</p><p><em>Five leads confirmed &nbsp; / &nbsp; '+s.misses+' incorrect filing'+(s.misses===1?'':'s')+' &nbsp; / &nbsp; '+s.hints.length+' hint'+(s.hints.length===1?'':'s')+'</em></p><div class=row>'+btn('Review evidence','board()')+btn('Title screen','title()','')+'</div></div>'
}
modal.addEventListener('close',()=>{if(s&&s.done>s.i&&document.body.classList.contains('desk')&&!wall.open&&!modal.open)advance()})
wall.addEventListener('close',()=>{if(s&&s.done>s.i&&document.body.classList.contains('desk')&&!modal.open)advance()})
document.onkeydown=e=>{if(modal.open||wall.open||e.repeat||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;if(e.key==='Escape')menu();else if(e.key.toLowerCase()==='b'&&s)board()}
let reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
document.onpointermove=e=>{
 if(reduced||e.pointerType==='touch')return
 let x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
 let b=document.querySelector('.bench')
 if(b&&!modal.open&&!wall.open){b.style.setProperty('--rx',3-y*3+'deg');b.style.setProperty('--ry',x*3+'deg')}
 if(wall.open){let g=wall.querySelector('.boardGrid');if(innerWidth>780)g.style.transform='rotateX('+(4-6*y)+'deg) rotateY('+x*6+'deg)'}
}
let dust=$('specks'),c=dust.getContext('2d'),last=0
function resize(){dust.width=innerWidth;dust.height=innerHeight}
resize();onresize=resize
function frame(t){requestAnimationFrame(frame);if(t-last<40)return;last=t
 c.clearRect(0,0,dust.width,dust.height)
 if(!reduced&&!document.body.classList.contains('desk'))for(let j=0;j<58;j++){c.fillStyle='rgba(251,205,141,'+(.12+.11*Math.sin(j+t/1800))+')';c.fillRect((j*.813%1)*dust.width+Math.sin(t*.0002+j)*20,((j*.2557+t*.00001)%1)*dust.height,j%2+1,2)}
 let scope=$('scope');if(!scope)return
 let g=scope.getContext('2d'),q=Math.max(0,1-Math.abs(s.tune-67)/32)
 g.clearRect(0,0,540,58);g.strokeStyle='#57968455';g.beginPath()
 for(let j=0;j<=540;j+=18){g.moveTo(j,0);g.lineTo(j,58)}g.stroke()
 g.strokeStyle='#94e8b4';g.beginPath()
 for(let j=0;j<540;j++)g.lineTo(j,29+(playing?((Math.random()-.5)*(1-q)*42+q*18*Math.sin(j*.17+t*.03)*Math.cos(j*.02+t*.005)):1.2*Math.sin(j*.16)));g.stroke()
}
title();requestAnimationFrame(frame)
