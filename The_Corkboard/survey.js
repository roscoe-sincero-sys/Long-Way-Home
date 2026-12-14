// Orthographic terrain reconstruction from the fictional island survey.
function model(){
 const [name,,,miles,days,dock,power]=islands[s.pin]
 popup('Survey reconstruction · '+two(s.pin+1),name,'<canvas width=1050 height=570 id=model aria-label="Rotatable island model"></canvas><div class=meter><label class=small for=angle>Orbit</label><input id=angle style="width:74%" type=range min=0 max=360 value=17></div><p>'+miles+' miles south · Deliveries every '+days+' days<br>Private dock '+(dock?'present':'absent')+' · Power plant '+(power?'present':'absent')+'</p>',btn('Back to chart','modal.close()'))
 const cv=$('model'),g=cv.getContext('2d'),{cos,sin,PI,max,min,sqrt}=Math
 let seed=s.pin+17,angle=17,tilt=.52,drag=null
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const faces=[],ripples=[],hue=seed*.7
 function face(p,col){faces.push([p,col])}
 function height(x,z){
 let d=sqrt((x/3.5)**2+(z/2.38)**2)+.078*sin(x*3+hue)*cos(z*2)+.039*sin(z*7+x*3)
 let peak=.44*Math.exp(-((x+1.1)**2+(z+.9)**2)*1.3)
 return max(-.09,(1-d)*.65+peak+.03*sin(x*5+z))
 }
 const point=(x,z)=>[x,height(x,z),z]
 function tri(a,b,c){
 let y=(a[1]+b[1]+c[1])/3
 if(y<-.006)return
 let light=1+(b[1]-a[1])*.83+random()*.11
 let base=y<.02?[106,165,158]:y<.09?[207,181,129]:y<.27?[99,126,78]:[64,95,56]
 face([a,b,c],'rgb('+base.map(q=>Math.round(q*light)).join(',')+')')
 }
 for(let i=-23;i<23;i++)for(let j=-16;j<16;j++){
 let x=i*.17,z=j*.17,a=point(x,z),b=point(x+.17,z),c=point(x+.17,z+.17),d=point(x,z+.17);tri(a,b,c);tri(a,c,d)
 }
 function box(x,y,z,w,h,l,col='#c1b295',roof='#5f6960'){
 let pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y,z+j*l/2]),top=pts.map(([a,b,c])=>[a,b+h,c])
 for(let i=0;i<4;i++){let k=(i+1)%4;face([pts[i],pts[k],top[k],top[i]],i%2?'#586064':col)}
 face(top,roof)
 }
 for(let j=0;j<600;j++){
 let x=random()*7-3.5,z=random()*5-2.5,y=height(x,z)
 if(y<.115||x>-.6&&z>-.9||x<-.6&&z>.8)continue
 let r=.08+random()*.095,h=.13+random()*.26
 let top=[x,y+h,z]
 for(let k=0;k<5;k++){
 let p=n=>[x+r*cos(n*PI*.4),y-.025,z+r*sin(n*PI*.4)]
 face([p(k),p(k+1),top],['#315537','#527442','#769053','#284c3a','#183c30'][k])}
 }
 box(-1,.43,.68,.98,.26,.4,'#d7c1a0','#ac6c47')
 for(let i=0;i<3;i++)box(-1.85+i*.42,.32,1.12,.34,.22,.38)
 if(dock){
 for(let j=0;j<20;j++)box(.19,.105,1.79+j*.11,.31,.09,.108,'#504131','#936b4a')
 box(.19,.12,3.94,1.42,.08,.31,'#52443b','#9e7753')
 for(let i of [-1,1])for(let z=2.4;z<4;z+=.48)box(.19+i*.16,0,z,.045,.29,.045)
 }
 if(power){
 box(1.27,.34,-.13,1.15,.45,.84,'#afa491','#636d6c')
 for(let i of [1.04,1.53]){
 for(let j=0;j<6;j++)box(i,.78+j*.16,-.29,.16,.16,.16,j%2?'#ad4c36':'#dacfb5','#3b4744')
 box(i,.76,.1,.24,.17,.18,'#bfb490','#d5caba')
 }}
 for(let i=0;i<1800;i++)ripples.push([random()*1050,random()*570,random()*18,random()*.2])
 function renderModel(){
 let a=angle*PI/180,ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt)
 let proj=([x,y,z])=>{let u=x*ca-z*sa,v=x*sa+z*ca;return [525+u*103,286+(v*st-y*ct)*103,v*ct+y*st]}
 let bg=g.createLinearGradient(0,0,0,570);bg.addColorStop(0,'#25434b');bg.addColorStop(.53,'#246167');bg.addColorStop(1,'#102f3e');g.fillStyle=bg;g.fillRect(0,0,1050,570)
 for(let [x,y,w,q] of ripples){g.fillStyle='rgba(193,232,220,'+q+')';g.fillRect(x,y,w,1.2)}
 g.strokeStyle='#cfedec20';g.lineWidth=1
 for(let i=-9;i<=9;i++)for(let k=0;k<2;k++){
 let pt=n=>proj(k?[n,0,i]:[i,0,n]);g.beginPath();g.moveTo(...pt(-16));g.lineTo(...pt(16));g.stroke()}
 let sorted=faces.map(([v,col])=>{let p=v.map(proj);return [p,col,p.reduce((q,r)=>q+r[2],0)/p.length]})
 sorted.sort((x,y)=>x[2]-y[2]);g.lineWidth=1
 for(let [p,col] of sorted){g.fillStyle=g.strokeStyle=col;g.beginPath();for(let [x,y] of p)g.lineTo(x,y);g.closePath();g.fill();g.stroke()}
 g.font='18px M, monospace';g.fillStyle='#d4ede2';g.fillText('DRAG TO ROTATE',25,538);g.fillText(String(Math.round(angle)).padStart(3,'0')+'°',962,538)
 }
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(!drag)return;angle=(angle+(e.clientX-drag[0])*.55+360)%360;tilt=max(.32,min(.64,tilt+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY];$('angle').value=angle;renderModel()}
 cv.onpointerup=cv.onpointercancel=()=>drag=null
 $('angle').oninput=e=>{angle=+e.target.value;renderModel()};renderModel()
}
