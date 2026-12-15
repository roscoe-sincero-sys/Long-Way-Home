const $=id=>document.getElementById(id),draw=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const play='<svg viewBox="0 0 24 24"><path stroke="none" fill="currentColor" d="M5 3v18l16-9z"/></svg>',keyboard=draw('M2 5h20v14H2zM6 9h.5m3 0h.5m3 0h.5m3 0h.5M6 12h.5m3 0h.5m3 0h.5m3 0h.5M9 15h6')
let state='home',level=1,stage=0,step=0,total=1,left=1,score=0,best=0,record=0,streak=0,peak=0,correct=0,mistakes=0,elapsed=0,selected=-1,typed=0,pair=[],used=[],checkpoint,notice=0,waiting=false,penalty=0,lock=-1,alarm=0,bonus=0,lockIn=0,muted=false,audio,master,beat=0,nextBeat=0
const touch=matchMedia('(pointer:coarse)').matches||matchMedia('(pointer:none)').matches
if(touch)document.body.classList.add('touch')
const modes=['Story','Duel','Expert'],lengths=[10,8,6],names=['The handoff','Rack by rack','Open water']
const fast='tide glow wave blue echo core link bird salt ring iron dawn dusk beam bolt crow rail mist reef rain cove port pine bolt star dark jade fern gold wire fork root cape snow peak sage sand moon wake road mark reed tide moss dust drop beam pier coal fire gate wing lake bird wild pine'.split(' ')
const long='current lantern signal sundown pelican tempest cobalt keyhole compass skyline thunder juniper cascade harrier witness horizon compass silver mercury archive harbor summit passage kingbird glacier canyon whisper sparrow phantom flicker marble shadow beacon copper echoing aurora eclipse ember frost ember island ripple thunder cliff cabin needle spruce strait water midnight'.split(' ')
const btn=(text,fn,primary=true,ico='')=>'<button class="btn '+(primary?'primary':'')+'" onclick="'+fn+'">'+ico+text+'</button>'
function soundIcon(){
 let on=audio&&!muted;$('sound').ariaLabel=$('sound').title=on?'Mute sound':'Enable sound'
 $('sound').innerHTML=draw('M3 9v6h4l6 5V4L7 9z'+(on?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m-6 0 6-6'))
}
function enable(){if(audio){audio.resume();return}if(!window.AudioContext)return
 audio=new AudioContext();master=audio.createGain();master.gain.value=.48;master.connect(audio.destination);soundIcon()
}
function toggleSound(){if(audio)muted=!muted;else enable();if(master)master.gain.setTargetAtTime(muted?0:.48,audio.currentTime,.02);soundIcon();tone(392)}
function tone(freq,d=.19,v=.09,delay=0,end=freq,type='sine'){
 if(!audio||muted||document.hidden)return
 let a=audio,o=a.createOscillator(),g=a.createGain(),s=a.currentTime+delay;o.type=type;o.connect(g);g.connect(master);o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+Math.min(.012,d/5));g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d+.03)
}
function music(dt){
 if(!audio||muted||document.hidden)return
 nextBeat-=dt;if(nextBeat>0)return
 let active=state==='play'&&!waiting
 nextBeat=active?(left<8?.107:.145):.32
 let chord=[55,65.41,49,41.2][(beat>>4)%4],f=chord*[2,3,6,4,2,8,6,3][beat%8]
 if(beat%8===0){tone(chord,3,.17);tone(chord*1.51,2.7,.065)}
 if(active){if(beat%4===0)tone(139,.26,.29,0,38);if(beat%2)tone(3800,.06,.024,0,2600,'triangle')}
 tone(f,active?.33:1.4,.042,0,f,'triangle');beat++
}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>$('full').hidden=true)}
$('wave').innerHTML=Array.from({length:12},(_,i)=>'<i style="height:'+(4+Math.random()*13)+'px;animation-delay:-'+i*.29+'s"></i>').join('')
for(let row of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫']){
 let div=document.createElement('div')
 for(let ch of row){let b=document.createElement('button');b.textContent=ch;b.onpointerdown=e=>{e.preventDefault();input(ch==='⌫'?'Backspace':ch.toLowerCase())};div.append(b)}
 $('keys').append(div)
}
soundIcon()
function view(mode,html='',foe=false){
 state=mode;let live=state==='play'
 document.body.classList.toggle('live',live);document.body.classList.toggle('info',!live&&mode!=='home')
 $('main').hidden=$('picture').hidden=$('glass').hidden=$('brand').hidden=live
 $('room').hidden=$('cover').hidden=$('hud').hidden=$('pause').hidden=!live
 $('full').hidden=live||!document.fullscreenEnabled;$('footer').hidden=mode!=='home'
 $('picture').classList.toggle('foe',foe)
 $('main').innerHTML='<section id=page>'+html+'</section>';scrollTo(0,0)
}
function home(){view('home','<div class=eyebrow>Signal intercept &nbsp; / &nbsp; 03:00 AM</div><h1><b>RACK</b><span>BY</span><b>RACK</b></h1><p>Jett is wiping the servers. You’re the last one in.<br>Save the evidence. Bring the radios back.</p><div class=row>'+btn('Start duel','brief()',true,play)+btn('How to play','help()',false,keyboard)+'</div>')}
function card(mode,tag,title,body,buttons,foe=false){
 view(mode,'<div class=brief><div class=eyebrow>'+tag+'</div><h2>'+title+'</h2>'+body+'<div class=row>'+buttons+'</div></div>',foe)
}
function help(){card('help','Field notes / Typing duel','Every letter counts','<p>Type <em>either word</em> on screen. Its first letter selects a side. The next pair appears automatically. No Enter key needed.</p><p><em>Blue</em> words are short. <strong>Gold</strong> words add time. A mistake costs time and breaks your streak. Keep going from the highlighted letter or press Backspace to start a different word.</p><p>Jett can cut a route before you start. Pick the one still lit. Finish each stage before the red timer runs out. Esc pauses the duel.</p><p class=label>All words are fictional game inputs.</p>',btn('Start duel','brief()')+btn('Back','home()',false))}
function setMode(i){level=i;document.querySelectorAll('#mode button').forEach((b,n)=>{b.classList.toggle('active',i===n);b.ariaPressed=String(i===n)});$('desc').textContent=['Relaxed · 72 seconds for the first stage','Standard · 42 seconds for the first stage','Fast · 25 seconds for the first stage'][i];tone(280+i*70)}
function brief(){
 enable();hall.init();tone(110,1.3,.16)
 card('intro','01 / Rapid City  ·  July 2026','The handoff','<p>You’re <strong>Danny Iron Shell</strong>, twenty years old. On Halcyon Key, a maintenance worker just plugged in Hank’s USB drive. You have a window into Decagon.</p><p>Recover twelve years of emails and payments. Get copies to forty journalists before Jett cuts you off.</p><p><em>Type either word.</em> Short words move fast. Gold words buy time. The clock starts on your first letter.</p><div class=label>Difficulty</div><div id=mode>'+modes.map((m,i)=>'<button onclick="setMode('+i+')">'+m+'</button>').join('')+'</div><div id=desc class=label style="margin-top:9px"></div>',btn('Enter the racks','newRun()',true,play)+btn('Menu','home()',false));setMode(level)
}
function newRun(){stage=score=correct=mistakes=peak=elapsed=streak=0;try{best=Number(localStorage['rackBest'+level])||0}catch{};begin()}
function begin(){
 checkpoint={score,correct,mistakes,peak,elapsed,streak}
 step=0;used=[];waiting=true;total=left=[[72,60,46],[42,34,27],[25,20,15]][level][stage];bonus=level===0?2.8:level===1?1.7:1.1
 alarm=notice=0;view('play');next();display()
}
function retry(){({score,correct,mistakes,peak,elapsed,streak}=checkpoint);begin()}
function pauseGame(){if(state!=='play')return;card('paused','Stage 0'+(stage+1)+' / '+modes[level],'Duel paused','<p>'+step+' of '+lengths[stage]+' words complete. The clock is stopped.</p><p>Type either word. Gold buys time. Backspace resets your selection. Esc resumes.</p>',btn('Resume','resume()',true,play)+btn('Retry stage','retry()',false)+btn('Menu','home()',false))}
function resume(){previous=performance.now();if(state!=='paused')return;view('play');words();display()}
function fail(){
 tone(175,1,.32,0,32,'triangle')
 card('lost','Jett Sixkiller / Halcyon Key','Racks offline','<p>Jett took the last rack dark. You finished <strong>'+step+' of '+lengths[stage]+'</strong> words in '+names[stage]+'.</p><p>Try a gold word early to bank time. When a letter flashes red, retype only that letter.</p><p>Retry from the start of this stage. Earlier stages are safe.</p>',btn('Retry stage','retry()')+btn('New duel','brief()',false),true)
}
function finish(){
 score+=Math.ceil(left*25);tone(392,.7,.12);tone(523,.85,.11,.16);tone(784,1,.13,.32)
 if(stage===0)card('clear','02 / Halcyon Key  ·  Day 402','Rack by rack','<p><em>12 years recovered. 40 journalists reached.</em></p><p>Weeks later, Jett Sixkiller revokes your credentials. Atlanta goes silent. The backup is missing the last forty-eight hours, and Jett is wiping the island’s servers.</p><p>Vernon remembers an old maintenance port. Reopen the route, then save the missing two days. Watch for <strong>revoked routes</strong>.</p>',btn('Find a route','advance()')+btn('Menu','home()',false),true)
 else if(stage===1)card('clear','03 / Florida Straits  ·  Halcyon Key','Open water','<p><em>Final forty-eight hours secured.</em></p><p>Outside, the flotilla can barely hear itself. Jett’s jammers have cut the boats off from one another.</p><p>Six words. Three jammers. Restore the marine channels before the final rack goes dark.</p>',btn('Restore radio','advance()')+btn('Menu','home()',false),true)
 else{
 let acc=Math.round(correct*100/(correct+mistakes)),speed=Math.round(correct*12/Math.max(1,elapsed));best=Math.max(best,score);try{localStorage['rackBest'+level]=best}catch{}
 card('won','Rapid City  /  '+modes[level],'Signal restored','<p>For six hours, the boats passed messages from deck to deck. Now a dozen voices break through at once.</p><p><em>“Rapid City, we hear you.”</em></p><p>12 years of evidence · 40 journalists · 48 missing hours recovered · 3 jammers offline</p><div class=label>Score '+score+' &nbsp; / &nbsp; Best '+best+'</div><p>'+speed+' WPM &nbsp; · &nbsp; '+acc+'% accuracy &nbsp; · &nbsp; '+peak+' word streak</p>',btn('Play again','brief()')+btn('Title screen','home()',false))
 }}
function advance(){stage++;begin()}
function pick(pool,except){let list=pool.filter(w=>!used.includes(w)&&w[0]!==except);let s=list[Math.floor(Math.random()*list.length)];used.push(s);return s}
function next(){
 selected=-1;typed=0;penalty=0
 let a=pick(fast);pair=[a,pick(long,a[0])]
 lock=stage>0&&step%3===1?Math.floor(Math.random()*2):-1
 if(lock>=0){tone(110,.22,.12);tone(90,.18,.13,.11)}
 words()
}
function words(){
 for(let i=0;i<2;i++){
 let node=$(i?'right':'left'),w=pair[i],n=selected===i?typed:0,off=lock===i
 node.classList.toggle('off',off||selected!==-1&&selected!==i);node.classList.toggle('picked',selected===i)
 node.innerHTML='<div class=min>'+(off?'Jett · Revoked':i?'Buffer  +'+bonus+'s':'Quick route')+'</div><div class=letters>'+(off?'× × ×':'<b>'+w.slice(0,n)+'</b><u>'+w[n]+'</u>'+w.slice(n+1))+'</div>'
 }
}
function display(){
 let count=lengths[stage],clock=Math.max(0,left)
 $('phase').textContent='0'+(stage+1)+' / 03  ·  '+modes[level]
 $('target').textContent=stage===0?step<6?'Recover the archive':'Reach the press':stage===1?step<2?'Maintenance ports':'Rescue the last 48h':'Disable jammers'
 $('you').textContent='DANNY  /  '+step+' OF '+count
 $('vs').textContent=lock>=0?'JETT  /  ROUTE CUT':'JETT  /  WIPING'
 $('counter').textContent=peak+' WORDS'
 $('stats').textContent=String(score).padStart(6,'0')+'  ·  ×'+(1+Math.min(4,Math.floor(streak/3)))
 $('seconds').textContent=clock.toFixed(1)+'s'
 $('time').style.color=left<7?'#ff4430':'#ff9973'
 $('mine').style.width=(100*step/count)+'%'
 $('wipe').style.width=100*(1-step/count)*Math.max(0,1-left/total)+'%'
 $('instruction').textContent=waiting?'Type either word to start':lock>=0?'Route revoked · Type the lit word':selected===-1?'Choose a word':'Complete the word'
 if(notice<=0){
 $('feedback').style.color='var(--a)'
 $('feedback').textContent=stage===0?step<6?step*2+' / 12 years · Emails + payments':(step-6)*10+' / 40 journalists':stage===1?step<2?step+' / 2 maintenance links':(step-2)*8+' / 48 hours saved':Math.floor(step/2)+' / 3 offline  ·  Signal '+Math.floor(100*step/6)+'%'
 }
}
function msg(text,error=false){$('feedback').textContent=text;$('feedback').style.color=error?'#ff9279':'var(--a)';notice=error?.52:.67}
function input(ch){
 if(state!=='play')return
 if(ch==='Backspace'){correct-=typed;selected=-1;typed=0;words();tone(190);display();return}
 if(!/^[a-z]$/.test(ch))return
 if(selected<0)selected=pair.findIndex((w,i)=>w[0]===ch&&i!==lock)
 if(selected<0||pair[selected][typed]!==ch){
 if(waiting){msg('Start with '+pair[0][0]+' or '+pair[1][0],true);return}
 mistakes++;streak=0;let loss=[.2,.45,.65][level];left-=loss;tone(117,.14,.16,0,64,'square');hall.error();msg('Miss  −'+loss+'s · '+(selected===-1?'Try the first letter':'Next letter  '+pair[selected][typed]),true);if(left<=0)return fail();display();return
 }
 if(waiting)previous=performance.now();waiting=false;typed++;correct++;tone(380+typed*55,.09,.058,0,620+typed*90,'triangle')
 if(typed===pair[selected].length){
 let pts=pair[selected].length*20*(1+Math.min(4,Math.floor(streak/3)));score+=pts;peak=Math.max(peak,++streak);step++;left+=selected?bonus:0
 hall.move(selected===0?-1:1);tone(160,.34,.21,0,63);tone(660,.25,.07,.03);tone(880,.31,.065,.12)
 msg('+'+pts+' pts  ·  '+(selected?'+'+bonus+'s  ·  ':'')+streak+' streak')
 if(step===lengths[stage])return finish()
 next()
 }else words()
 display()
}
onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(e.key==='Escape'){if(state==='play')pauseGame();else if(state==='paused')resume();else if(state==='intro'||state==='help')home();return}
 if(state==='play'){if(e.key==='Backspace'||e.key.length===1){e.preventDefault();input(e.key==='Backspace'?e.key:e.key.toLowerCase())}}
 else if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();document.querySelector('#main .primary')?.click()}
}
onblur=pauseGame;document.onvisibilitychange=()=>{if(document.hidden){pauseGame();audio?.suspend()}else audio?.resume()}
let previous=0,refresh=0
function frame(ms){
 let dt=previous?Math.max(0,(ms-previous)/1000):0;previous=Math.max(previous,ms)
 if(state==='play'){
 if(!waiting){left-=dt;elapsed+=dt;if(left<=0)fail();else if(left<6&&Math.ceil(left+dt)!==Math.ceil(left))tone(550,.16,.1)}
 notice-=dt;if((refresh-=dt)<=0){refresh=.06;display()}
 }
 hall.frame(ms/1000,dt,1-left/total,state==='play');music(dt);requestAnimationFrame(frame)}
home();requestAnimationFrame(frame)
