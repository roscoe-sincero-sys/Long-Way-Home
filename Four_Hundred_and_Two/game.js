const $=id=>document.getElementById(id),svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const icons={
leaf:'M3 21L17 7M6 18C1 6 13 7 21 3C20 15 16 22 6 18ZM11 13V9M11 13H16',
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
walk:'M3 19H21M4 19V9L12 5L20 9V19M8 19V11M16 19V11M4 14H20',
tally:'M5 3L6 21M10 4V20M15 3L14 21M20 3L19 21M2 19L22 6',
pen:'M3 21L5 15L17 3L21 7L9 19ZM15 5L19 9M5 15L9 19',
check:'M4 12L10 18L21 5',
close:'M5 5L19 19M5 19L19 5',menu:'M3 6H21M3 12H21M3 18H21',
expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
on:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
off:'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
start:'M7 4L20 12L7 20Z',gem:'M12 2L20 12L12 22L4 12ZM12 9V15'}
let ornament='<div class="orn"><svg viewBox="0 0 98 38" aria-hidden="true"><path d="M5 30Q43 26 90 8M20 27Q18 14 4 14Q7 25 20 27M30 25Q26 35 11 35Q17 27 30 25M41 22Q39 8 22 6Q26 18 41 22M55 18Q49 32 32 32Q39 21 55 18M62 16Q58 4 43 2Q48 12 62 16M70 13Q80 1 96 4Q86 13 70 13M69 14Q80 10 92 18Q79 22 69 14M63 17Q72 22 81 22Q70 28 63 17"/></svg></div>'
const key='sage402.v1',main=$('main'),modal=$('modal')
let data=null,home=true,actions=[],ctx,master,muted=false,beat=0,remember=true
function load(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{remember=false}}
function tone(f,len=2,v=.06,delay=0,type='sine'){if(!ctx||muted)return;let s=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=f;o.connect(a);a.connect(master);a.gain.setValueAtTime(.0001,s);a.gain.exponentialRampToValueAtTime(v,s+Math.min(.18,len*.12));a.gain.exponentialRampToValueAtTime(.0001,s+len);o.start(s);o.stop(s+len)}
function music(){
 if(ctx||!window.AudioContext)return
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=muted?0:.56;master.connect(ctx.destination)
 let a=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),d=a.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.65+.3*Math.sin(i/d.length*6.28))
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();n.buffer=a;n.loop=true;n.connect(f);f.frequency.value=490;f.connect(v);v.gain.value=.1;v.connect(master);n.start()
 function cycle(){if(document.hidden||muted)return;let late=!home&&['duel','reply','result','ask'].includes(data.step),a=(late?[73.42,69.3,55,65.41]:[73.42,98,87.31,65.41])[beat++%4]
 tone(a,7,.1);tone(a*1.501,6,.065,.3);tone(a*(late?2.12:2.5),5,.024,.65);tone(a*4,4,.052,1.4);tone(a*3,4,.04,2.35);if(late)tone(55,.56,.14,3.1)}
 cycle();setInterval(cycle,4200);soundIcon()
}
document.onvisibilitychange=()=>{if(document.hidden)ctx?.suspend();else ctx?.resume()}
function soundIcon(){let active=ctx&&!muted;$('sound').innerHTML=svg(icons[active?'on':'off']);$('sound').title=$('sound').ariaLabel=active?'Mute sound':'Enable sound'}
$('sound').onclick=()=>{if(ctx)muted=!muted;else music();if(ctx)master.gain.setTargetAtTime(muted?0:.56,ctx.currentTime,.1);soundIcon();tone(392)}
soundIcon()
$('expand').innerHTML=svg(icons.expand);$('expand').hidden=!document.fullscreenEnabled
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>$('expand').hidden=true)
$('book').innerHTML=svg(icons.book);$('menuBtn').innerHTML=svg(icons.menu)
const button=(label,act,style='primary',icon='')=>'<button class="'+style+'" data-action="'+(actions.push(act)-1)+'">'+(icon?svg(icons[icon]):'')+label+'</button>'
function choose(line,act,sub='',icon=''){return button((icon?svg(icons[icon]):'<i class=num>0'+(actions.length+1)+'</i>')+'<span>'+line+(sub?'<small>'+sub+'</small>':'')+'</span>',act,'choice')}
function show(scene,html){
 $('art').dataset.scene=scene;document.body.className=home?'menu':'play'
 $('foot').hidden=!home;$('book').hidden=$('menuBtn').hidden=home
 main.innerHTML='<div id=content aria-live=polite>'+html+'</div>';scrollTo(0,0)
}
main.onclick=e=>{let b=e.target.closest('[data-action]');if(!b)return;music();tone(330,.24,.045);actions[b.dataset.action]()}
function title(){
 home=true;actions=[];let can=data&&data.step!=='end'
 show('title','<h1>Four Hundred<span><em>and</em> Two</span></h1>'+ornament+button(can?'Continue · Day '+chapters[data.i].day:'Begin story',can?()=>{home=false;render()}:data?reset:start,'primary',can?'book':'start')+'<div class=row>'+button('How to play',help,'mini','book')+(can?button('New story',reset,'mini'):data?button('Journal',journal,'mini','pen'):'')+'</div>')
}
function start(){home=false;data={i:0,step:'intro',energy:3,used:[],logs:[],pages:0,marks:0,wins:0};render()}
function pop(html){
 modal.innerHTML='<button class=close aria-label="Close" onclick="modal.close()">'+svg(icons.close)+'</button>'+html
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function help(){pop('<div class=label>How to play</div><h2>A day of your own</h2><p>Play as Sage Harjo through nine days of a 402-night captivity. Time passes between chapters. Every evening, your answer is yours.</p><p><b>Daylight.</b> Choose two routines. Beans restore energy. The wall gives a hint. The packet and field guide build a record that changes the epilogue. A matching routine opens an extra reply.</p><p><b>7:00 PM.</b> Challenge his premise, then listen for what he avoids. You need two energy to open a debate. It costs one. Following his diversion costs one more. A precise counter earns a journal insight that can unlock a later reply. You recover one energy at dawn.</p><p><b>“No” is always free.</b> End the conversation whenever you want. There is no timer.</p><p class=note>Choose with a click, tap or number key. J opens the journal. Esc opens the menu. Progress saves in this browser when available.</p>')}
function reset(){pop('<h2>Start again?</h2><p>This replaces your saved story and journal on this device.</p><div class=row><button class=primary onclick="modal.close();start()">New story</button><button class=mini onclick="modal.close()">Cancel</button></div>')}
function menu(){if(home){help();return}pop('<div class=label>Day '+chapters[data.i].day+'</div><h2>The glass house</h2><p>'+(remember?'Progress saved in this browser.':'Storage unavailable. Keep this tab open.')+'</p><div class=row><button class=primary onclick="modal.close()">Resume</button><button class=mini onclick="help()">How to play</button><button class=mini onclick="modal.close();title()">Title screen</button></div>')}
$('brand').onclick=$('menuBtn').onclick=menu;$('book').onclick=()=>journal()
function journal(tab=0){
 let entries=data.logs.slice();if(!entries.some(l=>l.i===data.i))entries.push({i:data.i,used:data.used})
 let lines=entries.reverse().map(l=>{
 let c=chapters[l.i],notes=l.used.filter(n=>tab===0||n===(tab===1?3:2)).map(n=>'<p><b>'+rituals[n][0]+'</b><br>'+memories[l.i][n]+'</p>').join('')
 if(!notes&&tab)return ''
 return '<div class=log><div class=small>Day '+c.day+' · '+c.name+'</div>'+notes+(tab===0&&l.line?'<p class=hint>'+l.line+'</p>'+(l.line!=='“No.”'?'<p>“No.”</p>':'')+'<p>'+l.end+'</p>':'')+(tab===0&&l.win?'<p><b>What I saw</b> · '+c.hint+'</p>':'')+'</div>'
 }).join('')
 pop('<div class=label>Sage Harjo</div><h2>My journal</h2><div class=tabs>'+['Days','Guide · '+data.pages,'Packet · '+data.marks].map((n,i)=>'<button style="color:'+(tab===i?'var(--gold)':'inherit')+'" onclick="journal('+i+')">'+n+'</button>').join('')+'</div>'+ (lines||'<p>There’s still space on the paper.</p>'))
}
document.onkeydown=e=>{if(e.repeat||modal.open||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape')menu();else if(e.key.toLowerCase()==='j'&&!home)journal();else if(/^[1-9]$/.test(e.key))main.querySelector('[data-action="'+(+e.key-1)+'"]')?.click()}
function step(s){data.step=s;render()}
function meters(){return '<div class=meters><span class=meter aria-label="Energy '+data.energy+' of 4">Energy '+Array.from({length:4},(_,i)=>'<i class="pip '+(i<data.energy?'on':'')+'"></i>').join('')+'</span><span>'+data.pages+(data.pages===1?' page':' pages')+'</span><span>'+data.marks+(data.marks===1?' mark':' marks')+'</span></div>'}
function doRitual(n){data.used.push(n);if(n===0)data.energy=Math.min(4,data.energy+2);if(n===2)data.marks++;if(n===3)data.pages++;tone([392,293,349,440][n],1.9,.08);step('memory')}
function night(){tone(146.83,4,.14);tone(220,4,.08,.45);step('duel')}
function exchange(n){data.path=n;data.energy--;step('reply')}
function respond(n){let a=chapters[data.i],path=a[data.path];data.win=n!==0
 if(n===0)data.energy=Math.max(0,data.energy-1)
 data.line=n===3?callbacks[data.i][1]:n===2?a.special:path[n===1?2:3];data.result=n===0?path[4]:n===3?'He remembers the conversation. I can tell by how carefully he sets his hands on the table.':a.after
 if(data.win){data.wins++;tone(523,2,.07,.1)}
 step('result')}
function refuse(){
 let a=chapters[data.i]
 data.logs.push({i:data.i,used:[...data.used],win:data.win,line:data.line||'“No.”',end:a.echo})
 tone(196,3,.1);tone(293.66,3,.07,.42)
 if(data.i===chapters.length-1)step('end');else step('rest')
}
function tomorrow(){
 data.i++;data.used=[];data.line='';data.path='';data.win=false;data.energy=Math.min(4,data.energy+1);step('day')
}
const group=s=>'<div class=buttons>'+s+'</div>',row=s=>'<div class="buttons row">'+s+'</div>'
function render(){
 actions=[];save()
 const a=chapters[data.i],used=data.used,has=n=>used.includes(n),last=data.i===8,when=h=>'<div class=label>Day '+a.day+' &nbsp; / &nbsp; '+h+'</div>',eve=when('7:00 PM'),q=s=>'<blockquote>“'+s+'”</blockquote>',direct=()=>button('“Ask me.”',()=>step('ask'),'mini'),cut=()=>button('“No.” &nbsp; End the visit',refuse,'mini')
 switch(data.step){
 case 'intro':return show('title','<div class=label>Halcyon Key · November 2025</div><h2>My name is Sage Harjo.</h2><p>I’m a botanist. The man who took me calls this place a house. There’s a guard outside every door.</p><p>Every evening at seven, Ravin Sixkiller brings a book. When he’s finished reading, he asks the same question.</p>'+q('Will you stay with me?')+'<p>He’s asked a hundred and eleven times. I’ve said no a hundred and eleven times.</p>'+row(button('Day 112',()=>step('day'))+button('How to play',help,'mini','book')))
 case 'day':{
 let list=rituals.map(([r,desc,ic],n)=>has(n)?'<div class="choice done">'+svg(icons.check)+'<span>'+r+'</span></div>':choose(n===3&&data.i<3?'Rehearse the plant names':r,()=>doRitual(n),n===3&&data.i<3?'Save a page in memory for the guide.':desc,ic)).join('')
 return show('garden',when(used.length?'Afternoon':'7:00 AM')+'<h2>'+a.name+'</h2><p>'+a.dawn+'</p>'+meters()+'<div class=small>'+(used.length?'Choose one more routine':'Choose two routines')+'</div>'+group(list))}
 case 'memory':{
 let n=used[used.length-1],ready=used.length===2
 return show(n<2?'garden':'desk',when(n<2?'The garden':'My notes')+'<h2>'+['Cherokee Wax','Forty lengths','A line in pencil',data.i<3?'Names by heart':'In the margins'][n]+'</h2>'+q(memories[data.i][n])+meters()+'<p class=note>'+['The meal gives me strength for tonight.','I’ll have a moment to see through his argument.','A dated entry goes into my journal.','A new page for the field guide.'][n]+'</p>'+row(button(ready?'7:00 PM · The visit':'Return to the day',ready?night:()=>step('day'))+button('Journal',()=>journal(),'mini','book')))}
 case 'duel':{
 let moves= data.energy>=2?choose(a.a[0],()=>exchange('a'))+choose(a.b[0],()=>exchange('b')):''
 let previous=callbacks[data.i]
 if(previous&&data.logs[previous[0]]?.win&&!has(a.key))moves+=choose(previous[1],()=>respond(3),'Recall day '+chapters[previous[0]].day+' · No energy cost','pen')
 if(has(a.key))moves+=choose(a.special,()=>respond(2),'Recall today’s routine · No energy cost',rituals[a.key][2])
 return show('ravin',eve+'<h2>Ravin Sixkiller</h2>'+(data.i===7?'<p>He takes the chair beside me. For the first time, he brings no book.</p>':'')+q(a.open)+meters()+'<p class=note>'+(data.energy<2?'Too tired for a debate. You can still draw on a memory or say no.':'Debate costs one energy. Keep another in reserve, or end the visit.')+'</p>'+group(moves)+row(direct()+cut()))}
 case 'reply':{
 let path=a[data.path],choices=[1,0];if((data.i+(data.path==='b'?1:0))%2)choices.reverse()
 return show('ravin',eve+'<div class="aside hint">'+path[0]+'</div>'+q(path[1])+(has(1)?'<p class="hint">'+a.hint+'</p>':'<p class=note>Find the assumption in what he just said. A diversion costs another energy.</p>')+group(choices.map(n=>choose(path[n?2:3],()=>respond(n))).join(''))+row(direct()+cut()))}
 case 'result':return show('table',eve+'<div class=small>Sage Harjo</div><blockquote>'+data.line+'</blockquote><p>'+data.result+'</p>'+meters()+'<p class=note>'+(data.win?'Insight recorded in your journal.':'He kept the conversation on his terms. Energy spent.')+'</p>'+row(button('“Ask me.”',()=>step('ask'))+cut()))
 case 'ask':return show('table',eve+(last?'<p>Vernon is still on the line. For once, someone outside will hear my answer.</p>':'')+'<div class=small>Ravin Sixkiller</div>'+q('Will you stay with me?')+group(choose(last?'“No. Not today, not tomorrow, not ever. I’ve told you four hundred and two times. It was always going to be no.”':'“No.”',refuse)))
 case 'rest':return show('desk',when('After the visit')+'<h2>'+a.day+' nights.</h2><blockquote>'+a.echo+'</blockquote><p>'+(data.energy===0?'I’m too tired to picture the whole cabin. Tonight I start with the door. I can do the stove tomorrow.':'I rebuild the cabin in my head. The door, the woodstove, the corkboard. I can almost smell the spruce.')+'</p><p class=note>Time passes. The routines continue. Every evening at seven, I say no. One energy returns for the next chapter.</p>'+row(button('Day '+chapters[data.i+1].day,tomorrow)+button('Journal',()=>journal(),'mini','book')))
 case 'end':return show('title',when('Outside')+'<h2>Four hundred and two.</h2><p class=hint>“No. Not today, not tomorrow, not ever.”</p><p>He says the number once, very quietly. Then he unlocks the door.</p><p>I step onto the lawn. For the first time in over a year I can keep walking.</p><p>'+(data.pages>=5?'The outline I carried out of the glass house will become a field guide. I already know whose porch I’ll sit on to check the first page.':data.pages?'I have the beginnings of a field guide. Tomorrow I’ll find a book with empty pages.':'There’s a field guide in my head. I’ll start it when I’m ready.')+'</p><p>'+(data.marks>=4?'The packet goes in my pocket. One day I’ll be ready to let it burn.':'I don’t have to count tomorrow.')+'</p><div class=small>'+data.wins+' insights &nbsp; · &nbsp; '+data.pages+' pages &nbsp; · &nbsp; '+data.marks+' dated entries</div>'+row(button('Read my journal',()=>journal())+button('Title screen',title,'mini')))
 }}
data=load();title()
let c=$('dust'),g=c.getContext('2d'),specks=Array.from({length:68},()=>[Math.random(),Math.random(),Math.random()])
function size(){c.width=innerWidth;c.height=innerHeight}
size();onresize=size
function drift(ms){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 g.clearRect(0,0,c.width,c.height)
 for(let [x,y,r] of specks){g.fillStyle='rgba(255,214,140,'+(.16+.14*Math.sin(ms*.001+67*x))+')';g.beginPath();g.arc(x*c.width+24*Math.sin(ms*.00014+y*93),c.height-((y*c.height+ms*.004*(1+r))%c.height),r*1.6+.25,0,Math.PI*2);g.fill()}}
 requestAnimationFrame(drift)}
requestAnimationFrame(drift)
