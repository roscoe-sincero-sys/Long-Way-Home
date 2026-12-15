const files=[
['Anchorage','Elena Thomas','The last transmission','Tune Walter Jack’s recording until the interference clears. Enter the six-character aircraft registration.','The carrier peaks between 60 and 70. November and Romeo are the letters N and R.','N4471R','Walter read the number twice. The same aircraft appears in a Delaware registration file.'],
['Rapid City','Sam Grey Cloud','The paper owners','Start with the aircraft. Follow each parent ID across the three registers, then file the complete ownership chain.','Use the ID after “Parent” as the filing ID in the next register. Similar company names are a distraction.','Decagon Security','The Cayman account ties the aircraft to Decagon Security. A $400,000 payment in its books appears in the Association files.'],
['Rapid City','Sam Grey Cloud','The wrong hand','Compare the disputed payment with three expense reports. Identify the writer and the feature that gives them away.','Compare the capital S in Sam with the S in each expense. Look at the tilt and the loop near the top.','Victor Grey Cloud','Victor’s slanted, looped S turns up on the disputed voucher. It gives Elena a lead to corroborate with bank records.'],
['Anchorage','Elena Thomas','The Nassau diversion','Find the Mobile fuel purchase for Walter’s aircraft. Follow its billing reference to a Key West supply run.','Only one ticket matches the aircraft AND August 9. Its billing reference must match the outbound manifest, not a vessel name.','Petrel · K-31','Nassau never saw the aircraft. The fuel and the Petrel share a billing account. The manifests list a delivery every eight days.'],
['Anchorage','Elena Thomas','Twelve islands','Use the survey and the delivery log to rule out eleven islands. Select the remaining pin and submit its name.','The three islands with a private dock and a power plant are 03, 07 and 10. Check both the mileage and delivery interval.','Halcyon Key','Cayo Pelícano on the charts. Decagon calls it Halcyon Key. Forty miles south of Key West.']]
const registers=[
[['DE-219','Blue Heron Air','N4417R','NV-901'],['DE-780','Northstar Lease','N4471R','NV-190'],['DE-087','Northstar Air','N4771R','NV-091']],
[['NV-190','Mesa Basin','DE-780','KY-622'],['NV-091','Red Mesa','DE-087','KY-262'],['NV-901','Mesa Basin Air','DE-219','KY-226']],
[['KY-262','Lime Reef Trust','NV-091','Pacific Minerals'],['KY-226','Green Cay Trust','NV-901','Decagon Marine'],['KY-622','Lime Cay Trust','NV-190','Decagon Security']]]
const fuel=[['08 AUG','N4471R','J-05','Jackson'],['09 AUG','N4417R','K-13','Tampa'],['09 AUG','N4471R','K-31','Nassau'],['09 AUG','N4771R','J-05','Mobile']]
const ships=[['K-13','Gannet','6 days'],['K-31','Petrel','8 days'],['J-05','Osprey','12 days'],['K-03','Petrel II','4 days']]
const islands=[
['North Shoal',15,19,22,6,0,1],['Coral Bend',37,24,31,8,1,0],['Mariner Cay',61,24,40,6,1,1],['West Lantern',82,18,36,12,0,0],
['Whistle Key',11,46,40,8,0,1],['Twin Rock',30,50,29,4,1,0],['Cayo Pelícano',51,52,40,8,1,1],['Isla Verde',74,43,37,8,0,0],
['Gull Bank',89,64,42,4,1,0],['La Palma',65,75,46,8,1,1],['Turnstone',40,78,40,8,1,0],['Piedra Key',20,73,33,12,0,0]]
const sigPaths=['M22 9C17 -3 2 6 4 13C7 20 22 16 21 26C20 35 4 34 2 26','M15 10C27 8 23 0 14 5C-7 17 30 14 16 27C5 37 -5 28 6 24','M22 5L9 5Q-2 11 10 16L17 19Q28 27 9 33L1 29']
const people=['Sam Grey Cloud','Victor Grey Cloud','Mara Reed']
function signature(i,word){return '<span class="sig '+['s','v','m'][i]+'"><svg viewBox="0 0 25 36"><path d="'+sigPaths[i]+'"/></svg><i>'+word+'</i></span>'}
function paper(tag,stamp,title,html){return '<article class=paper><div class=head><span class=label>'+tag+'</span><span class=stamp>'+stamp+'</span></div><h3>'+title+'</h3>'+html+'</article>'}
function radio(){
return '<div class=deck id=deck><div class=head><span class=mono>WRG · Tower audio</span><span class=small>Reel 02</span></div><div class=reels><div class=reel></div><div class=reel></div></div><canvas id=scope width=540 height=58></canvas><div class=meter><span class=small>Fine tune</span><span class=small id=signal></span></div><input type=range min=0 max=100 value="'+s.tune+'" aria-label="Fine tune carrier" oninput="tune(+this.value)"><div class=row><button id=transport class="btn main" onclick="playTape()">Play tape</button>'+btn('Rewind','rewind()','')+'</div></div>'+
paper('Wrangell · Day 02','Audio','Witness transcript','<p>Walter Jack, pilot. Last radio call over Clarence Strait. The signal breaks up as he reads an unmarked plane’s registration.</p><div class=transcript id=caption></div><div class=hand>November = N &nbsp; · &nbsp; Romeo = R</div><hr><label class=label for=tail>Tail number</label><form class=endrow onsubmit="event.preventDefault();check()"><input type=text id=tail autocomplete=off spellcheck=false placeholder="______" maxlength=9 aria-label="Aircraft registration"><button class=btn>File number</button></form>')}
function ownership(){
 let names=['Delaware','Nevada','Caymans'],g=s.tab
 return paper('Corporate filings','Registry','Entity search','<div class=tabs>'+names.map((n,i)=>'<button class="'+(g===i?'sel':'')+'" onclick="tab('+i+')">'+n+'</button>').join('')+'</div>'+registers[g].map(([id,name,child,parent],i)=>'<button class="entry '+(s.chain[g]===i?'sel':'')+'" onclick="selectEntity('+i+')"><span><b>'+id+'</b> · '+name+'<small>'+(g?'Owns ':'Aircraft ')+child+'<br>'+(g===2?'Beneficiary':'Parent')+' → '+parent+'</small></span></button>').join('')+'<p class=hand>Three jurisdictions. One trail.</p>')+
 paper('Basement · Box 09','Working copy','Trace the aircraft','<div class=rule>Aircraft &nbsp; <b>N4471R</b></div>'+names.map((n,i)=>{let r=registers[i][s.chain[i]];return '<button class="entry '+(g===i?'sel':'')+'" onclick="tab('+i+')"><span><small>'+n+'</small>'+(r?r[0]+' · '+r[1]+'<small>→ '+r[3]+'</small>':'Select a filing')+'</span></button>'}).join('')+'<div class=endrow>'+btn('File chain','check()')+'</div>')
}
function writing(){
return paper('Association · Voucher 32','Disputed','Consulting payment','<p>Decagon Security &nbsp; / &nbsp; $400,000<br>Payee &nbsp; Red Willow Consulting</p><div class=rule>Authorized by<br><div class=big>'+signature(1,'am Grey Cloud')+'</div></div><p class=hand>Sam says he never signed it. Compare the first letter to the expense descriptions.</p>'+pick('feature','Matching feature',['Upright S, open top','Slanted S, looped top','Angular S, flat top'])+'<div class=endrow>'+btn('File comparison','check()')+btn('Enlarge','magnify()','alt')+'</div>')+
paper('Expense reports','Originals','Choose a handwriting sample','<div class=samples>'+people.map((n,i)=>'<button class="'+(s.person===i?'sel':'')+'" onclick="sample('+i+')"><small>'+n+'</small>'+signature(i,['upper','upplies','tationery'][i])+'</button>').join('')+'</div><p>Each person wrote the expense description on their own report.</p>')
}
function transport(){
return paper('Mobile · Alabama','Fuel desk','Turboprop receipts','<p class=hand>N4471R · August 9. Nassau says it never arrived. Who paid for the fuel?</p>'+fuel.map(([d,n,k,dest],i)=>'<button class="entry '+(s.fuel===i?'sel':'')+'" onclick="receipt('+i+')"><span>'+d+' &nbsp; '+n+'<small>Filed for '+dest+' · Bill to '+k+'</small></span></button>').join(''))+
paper('Key West · Freight','Outbound','Supply manifest','<p>Decagon’s barge invoices use the same billing codes as the fuel office.</p>'+ships.map(([k,n,d],i)=>'<button class="entry '+(s.ship===i?'sel':'')+'" onclick="vessel('+i+')"><span>'+n+'<small>Bill to '+k+' · Every '+d+'</small></span></button>').join('')+'<div class=endrow>'+btn('Link records','check()')+'</div>')}
function chart(){
let land=islands.map(([n,x,y],i)=>'<path fill="#949b67" stroke="#596247" stroke-width="1.4" transform="translate('+x*8+' '+y*5+') rotate('+i*74+')" d="M-43 15Q-39 6 -20 7L-15 -5L4 -18L22 -14L33 -19L21 1L8 7L-8 22L-27 14Z"/>').join('')
return '<article class=chart><div class=head><span class=label>Straits of Florida</span><span class=stamp>Survey</span></div><h3>Island chart · <span id=remaining>'+(12-s.out.length)+'</span> remaining</h3><div class=map><svg viewBox="0 0 800 500" preserveAspectRatio="none"><defs><pattern id=grid width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="#536d7566"/></pattern></defs><rect width="800" height="500" fill="url(#grid)"/><path d="M0 17Q130 95 280 6T640 35T810 44M-10 380Q140 311 237 419T520 450T803 430M0 358Q140 289 240 400T533 432T803 412" stroke="#67797266"/>'+land+'</svg>'+islands.map(([n,x,y],i)=>'<button aria-label="'+n+'" title="'+n+'" class="pin '+(s.pin===i?'sel ':'')+(s.out.includes(i)?'out':'')+'" style="left:'+x+'%;top:'+y+'%" onclick="inspect('+i+')">'+two(i+1)+'</button>').join('')+'<span class=caption>Schematic · Not to scale</span></div><div class=endrow>'+btn('Apply survey','survey()','')+btn('Reset pins','resetPins()','')+'</div></article>'+
paper('Hank Kingbird · July','Field notes','Find the delivery point','<p>Satellite review shows <b>a private dock and a power plant</b>. Apply the survey to remove islands missing either.</p><div class=rule>Petrel · K-31 · Every <b>8 days</b><br>Captain’s note · <b>40 miles south</b> of Key West</div><hr><div id=inspect></div>')}
function inspect(i){
 s.pin=i;save();$('remaining').textContent=12-s.out.length
 document.querySelectorAll('.pin').forEach((el,k)=>{el.classList.toggle('sel',i===k);el.classList.toggle('out',s.out.includes(k))})
 let [name,x,y,d,t,dock,power]=islands[i]
 $('inspect').innerHTML='<h3>'+two(i+1)+' · '+name+'</h3><p>'+d+' mi south · Every '+t+' days<br>Private dock '+(dock?'✓':'✕')+' &nbsp; Power plant '+(power?'✓':'✕')+'</p><div class=endrow>'+btn('3D survey','model()','alt')+btn(s.out.includes(i)?'Restore pin':'Rule out','exclude()','alt')+(s.out.includes(i)?'':btn('File location','check()'))+'</div>'
}
function survey(){s.out=islands.map((a,i)=>a[5]&&a[6]?-1:i).filter(i=>i>=0);s.pin=2;inspect(2);message('Survey complete. Compare mileage and delivery intervals on the three remaining pins.')}
function resetPins(){s.out=[];inspect(0);message('Pins restored.')}
function exclude(){let k=s.pin;if(s.out.includes(k))s.out=s.out.filter(n=>n!==k);else s.out.push(k);s.pin=islands.findIndex((a,i)=>!s.out.includes(i));if(s.pin<0)s.pin=k;inspect(s.pin);$('msg').textContent=''}
function check(){
let i=s.i
if(i===0){
 let id=$('tail').value.toUpperCase().replace(/[\s-]/g,'')
 if(!id)return message('Enter the registration from the recording.')
 if(id!=='N4471R')return miss('The registry has no match. Listen for the two repeated digits.')
}else if(i===1){
 if(s.chain.includes(-1))return message('Select a filing in all three jurisdictions.')
 let [a,b,c]=s.chain
 if(a!==1)return miss('Check the tail number against the Delaware filing.')
 if(b!==0)return miss('The Nevada ID must match the Delaware parent.')
 if(c!==2)return miss('Check the Nevada parent against the Cayman filing ID.')
}else if(i===2){
 if(s.feature<0||s.person<0)return message('Select both a writer and a matching feature.')
 if(s.person!==1||s.feature!==1)return miss('Compare the stroke at the top of the S. Try the enlarged view.')
}else if(i===3){
 if(s.fuel<0||s.ship<0)return message('Select a receipt and a barge manifest.')
 if(s.fuel!==2||s.ship!==1)return miss('Check the date and aircraft first. Then follow the exact billing code.')
}else{
 if(s.out.length!==11)return message('Rule out the other islands before filing. Use Apply survey to narrow the search to three.')
 if(s.pin!==6||s.out.includes(6))return miss('That location fails a delivery check. Choose Reset pins, then Apply survey. Check both miles and days.')
}
 stopTape();s.done=i+1;save();tone(150,.5);tone(410,.28,.08,.14)
 const a=files[i];popup('Evidence pinned',a[5],'<p>'+a[6]+'</p>',btn(i===4?'Close case':'Next lead','advance()')+btn('View board','showBoard()',''))
}
