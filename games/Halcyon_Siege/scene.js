// Orthographic 3D renderer. World axes are east, up, south.
const $=id=>document.getElementById(id),cv=$('view'),ctx=cv.getContext('2d'),back=document.createElement('canvas'),bg=back.getContext('2d')
const {sin,cos,PI,abs,max,min,hypot,sqrt,random,floor}=Math,tau=PI*2,clamp=(a,l,h)=>max(l,min(a,h))
let W,H,S,X,Y,angle=0,pitch=.43,C=1,D=0,P=.43,Q=.9,world=0,level=0,seed,scene=[],land=[],batch=[],targets=[],dust=[],shots=[],shake=0,clock=0,zoom=1
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function resize(){
 let r=min(devicePixelRatio,1.75);W=innerWidth;H=innerHeight
 for(let v of [back,cv]){v.width=W*r;v.height=H*r;v.getContext('2d').setTransform(r,0,0,r,0,0)}
 X=W/2;S=min(W/23,H/(world===2?28:19))*zoom;Y=H*.49+S*(world===2?6.8:1.55)
 sky()
}
function grad(g,y,h,...cols){let a=g.createLinearGradient(0,y,0,h);cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a}
function poly(a,color,g=ctx,line=0){g.beginPath();for(let p of a)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=color;g.fill();if(line){g.lineWidth=line;g.strokeStyle='#10253042';g.stroke()}}
function dot(x,y,r,c,g=ctx){g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,tau);g.fill()}
function stroke(a,c,w){ctx.beginPath();for(let p of a)ctx.lineTo(...p);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function sky(){
 seed=908;let g=bg,h=H*.32,city=world===2
 g.fillStyle=grad(g,0,h,...[['#305575','#edab76','#ffdc95'],['#126793','#66c9db','#ffedc3'],['#272348','#d57579','#ffc678']][world]);g.fillRect(0,0,W,H)
 let sx=W*.74,sy=h*.64,r=H*.042
 let glow=g.createRadialGradient(sx,sy,0,sx,sy,H*.38);glow.addColorStop(0,'#fff6abfd');glow.addColorStop(1,'#ffae5300');g.fillStyle=glow;g.fillRect(0,0,W,h)
 dot(sx,sy,r,'#fff8ce',g)
 for(let i=0;i<80;i++){let u=W*rnd(),v=rnd()*h*.86;poly([[u,v],[u+W*.12*rnd(),v-H*.008*rnd()],[u+W*.2*rnd(),v+H*.007]],'#fff0d328',g)}
 for(let j=0;j<3;j++){
 let color=(city?['#a16d80','#614c6b','#343650']:world?['#7ac0bd','#559f9b','#266d76']:['#a39189','#677c80','#305568'])[j]
 for(let x=-H*.32;x<W;x+=H*(city?.041:.09)){
 let t=h*(.48+j*.18+rnd()*.22+.13*sin(x/H*7)),w=H*(.1+rnd()*.17)
 if(city){let b=14+30*rnd();g.fillStyle=color;g.fillRect(x,t,b,h+12-t);for(let k=t+4;k<h;k+=6)for(let m=3;m<b-2;m+=6)if(rnd()<.4){g.fillStyle='#ffce7d77';g.fillRect(x+m,k,3,2)}}else{
 if(world)t=h-(h-t)*.36
 poly([[x-w,h+2],[x,t],[x+w,h+2]],color,g)
 poly([[x,t],[x+w*.25,t*.65+h*.35],[x+w*.15,t*.78+h*.22],[x+w*.72,h],[x+w,h+2]],'#ffdfaa44',g)
 if(!world&&j===0)poly([[x,t],[x-w*.31,t*.69+h*.31],[x-w*.09,t*.85+h*.15],[x,t*.76+h*.24],[x+w*.33,t*.67+h*.33]],'#ffeeccbb',g)
 }}
 }
 g.fillStyle=grad(g,h,H,...(city?['#68556a','#272d47','#0b192b']:world?['#93dfdf','#129eaa','#074267']:['#779b9e','#21546a','#092636']));g.fillRect(0,h,W,H-h)
 for(let i=0;i<2700;i++){let a=rnd(),x=rnd()*W,y=h+a*(H-h);g.fillStyle=abs(x-sx)<(a+.1)*rnd()*H*.27?'#ffdc8b80':rnd()<.5?'#e5fdff29':'#00243628';g.fillRect(x,y,rnd()*W*.036,1+a)}
 if(city)for(let i=0;i<270;i++){let x=rnd()*W,y=h+rnd()*(H-h),w=8+rnd()*60,b=8+rnd()*50;g.fillStyle='#111e38aa';g.fillRect(x,y,w,b);g.fillStyle='#c9b5bc44';g.fillRect(x,y,w,4);g.fillStyle='#ffbd6699';for(let k=0;k<5;k++)g.fillRect(x+rnd()*w,y+rnd()*b,3,1)}
}
function proj(x,y,z){return [X+(x*C-z*D)*S,Y+((x*D+z*C)*P-y*Q)*S]}
function point(o){return proj(o.x,o.y,o.z)}
function tint(c,f){let n=parseInt(c.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(a=>min(255,floor(a*f))).join(',')+')'}
function box(x,y,z,w,h,d,c,type='',parent=null){
 let o={x,y,z,w,h,d,c,type,parent,light:tint(c,1.28),dark:tint(c,.67)}
 batch.push(o);return o
}
function drawBox(o){
 let {x,y,z,w,h,d,c,type,light,dark}=o,a=w/2,b=h/2,e=d/2
 let f=C>=0?1:-1,l=D>=0?1:-1
 let p=proj(x-l*a,y+b,z-f*e),q=proj(x+l*a,y+b,z-f*e),r=proj(x+l*a,y+b,z+f*e),s=proj(x-l*a,y+b,z+f*e)
 let side=(A,B,col)=>{
 let dx=B[0]-A[0],dy=B[1]-A[1],ht=h*S*Q
 if(abs(dx)<.1)return
 ctx.save();ctx.transform(dx,dy,0,ht,A[0],A[1]);ctx.fillStyle=col;ctx.fillRect(0,0,1,1)
 function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 if(type==='wood'){
 rect('#592e2188',0,.88,1,.12);rect('#fcd28b66',0,.05,1,.05)
 for(let k of [.08,.85]){rect('#362c2b',k,0,.07,1);rect('#bbb2a0',k+.02,.42,.025,.13)}
 }else if(type==='steel'){
 for(let i=0;i<5;i++)rect('#091624',.08,.07+i*.18,.84,.12)
 for(let i=0;i<4;i++)rect('#56e9f6',.14,.09+i*.18,.16,.052)
 }else if(type==='glass'||type==='hq'){
 let rows=type==='hq'?4:1
 for(let i=0;i<rows;i++){rect('#112e3a',0,i/rows,1,.054/rows);for(let k=0;k<6;k++)rect((k+o.idx+i)%5===0?'#ffdb94':'#8bffff48',k/6+.018,(i+.09)/rows,.134,.63/rows)}
 poly([[0,.75],[.57,0],[.82,0],[.15,1],[0,1]],'#baffff38')
 rect('#0c3344',0,.93,1,.07)
 }else if(type==='core'){
 rect('#4c1d19',.07,.09,.86,.82);rect('#f45424',.12,.15,.76,.7)
 poly([[.5,.21],[.77,.5],[.5,.79],[.23,.5]],'#ffdf87')
 poly([[.5,.34],[.65,.5],[.5,.66],[.35,.5]],'#b7311e')
 }else if(type==='stone'){
 rect('#17293955',0,.89,1,.11);for(let k of [.12,.84])rect('#27363c99',k,.2,.05,.1)
 }else if(type==='truss'){
 rect('#292d34',.1,0,.8,1)
 for(let j=0;j<5;j++)poly([[.08,j/5],[.2,j/5],[.92,(j+1)/5],[.8,(j+1)/5]],'#ffae37')
 }
 ctx.restore()
 }
 side(q,r,D>0?dark:c);side(r,s,C>0?c:dark)
 poly([p,q,r,s],light,ctx,.6)
}
function cone(o){
 let {x,y,z,w,h,c}=o,p=point(o),top=proj(x,y+h,z),w2=S*w
 poly([[p[0]-w2,p[1]],top,[p[0]+w2,p[1]],[p[0],p[1]+w2*.35]],c)
 poly([[p[0]-w2,p[1]],top,[p[0]+w2*.21,p[1]+w2*.28]],o.light)
}
function terrain(){
 seed=1846+level;land=[];batch=land
 let city=world===2
 for(let i=0;i<52;i++){
 let a=i*tau/52,r=8.9+rnd()*.95,h=1+rnd()*1.3
 box(sin(a)*r,-2.3+h/2,cos(a)*r,1.4,h,1.5,city?'#364054':world?'#c8a879':['#506064','#5f6c6a','#434f54'][i%3])
 }
 for(let i=0;i<96;i++){
 let a=rnd()*tau,r=7.65+rnd()*1.2,x=r*sin(a),z=r*cos(a)
 if(city){if(i%3===0)box(x,.23,z,.45,.46,.45,'#6e8592');continue}
 if(i%3===0||abs(x)<4&&z>0){box(x,.12,z,.48,.24,.36,'#697471');continue}
 let h=.4+rnd()*2.1
 box(x,h*.22,z,.11,h*.5,.11,'#684733')
 if(!world)for(let j=0;j<3;j++){let o=box(x,h*(.16+j*.23),z,h*(.24-j*.04),h*.54,0,['#103338','#164442','#20534a'][j]);o.cone=true}
 else for(let j=0;j<5;j++){let o=box(x+sin(j*1.25)*.32,h*.5,z+cos(j*1.25)*.32,.32,.46,0,'#498647');o.cone=true}
 }
 for(let i=0;i<50;i++){let a=rnd()*tau,r=rnd()*8;box(sin(a)*r,.016,cos(a)*r,rnd()*.6,.02,rnd()*.4,city?'#475663':world?'#84a665':'#686f4c')}
 batch=scene
}
function platform(){
 let pts=(r,y)=>Array.from({length:52},(_,i)=>proj(r*sin(i*tau/52),y,r*cos(i*tau/52)))
 for(let [r,y,col] of [[10.7,-2.5,'#b6fafa51'],[10.2,-2.46,'#e9fffa88'],[9.55,-2.39,'#263d48'],[9.3,-1.24,'#394b51']])poly(pts(r,y),col)
 let stones=land.filter(o=>o.y<0);sort(stones).forEach(drawBox)
 poly(pts(9.36,0),['#9c9164','#ebd294','#566470'][world]);poly(pts(8.8,.015),['#818356','#a5b967','#394755'][world])
 for(let o of scene)if(!o.dead&&o.y>0){
 let a=o.w*.52,b=o.d*.52,x=o.x,z=o.z,l=min(3,o.y*.36)
 poly([[x-a,z-b],[x+a,z-b],[x+a+l,z+b],[x-a+l,z+b]].map(([u,v])=>proj(u,.03,v)),'#0b1b2733')
 }
}
function sort(list){for(let o of list)o.depth=(o.x*D+o.z*C)*Q+o.y*P;return list.sort((a,b)=>a.depth-b.depth)}
function landscape(){
 C=cos(angle);D=sin(angle);P=sin(pitch);Q=cos(pitch)
 ctx.drawImage(back,0,0,W,H)
 for(let i=0;i<8;i++){let x=(i*53+clock*21)%(W+90)-40,y=H*.2+sin(i*123)*H*.045+sin(clock+i)*4,b=sin(clock*3+i)*3;stroke([[x-6,y-b],[x,y+1],[x+6,y-b]],'#182733ab',1.5)}
 platform()
 for(let o of sort(land.filter(o=>o.y>=0).concat(scene.filter(o=>!o.dead))))o.cone?cone(o):drawBox(o)
}
// Small world-space models follow the launch arc.
function flyer(p,i){
 let [x,y]=point(p),scale=clamp(S/37,.7,1.55)*(1.3-p.u*.42)
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
 if(i===2){
 let flap=sin(clock*17)*15
 for(let k of [-1,1]){
 ctx.save();ctx.scale(k,1)
 poly([[1,-6],[12,-12],[33,flap-10],[28,flap],[32,flap+2],[20,flap+6],[4,6]],'#0b1424')
 poly([[1,-6],[12,-12],[33,flap-10],[12,-8]],'#808bb5')
 ctx.restore()}
 poly([[-4,-10],[0,-17],[4,-10],[4,6],[9,14],[-9,14],[-4,6]],'#111927')
 }else if(i===3){
 ctx.rotate(-.23+.16*sin(clock*9))
 for(let k of [-1,1]){ctx.save();ctx.scale(k,1);poly([[9,0],[13,0],[15,16],[8,16]],'#93a9b3');poly([[0,-9],[40,-6],[42,2],[0,4]],'#ffbf25');poly([[27,-7],[32,-7],[33,2],[28,2]],'#283746');ctx.restore()}
 poly([[-7,-16],[7,-16],[3,17],[15,18],[16,22],[-16,22],[-15,18],[-3,17]],'#eb871a')
 poly([[-6,-11],[6,-11],[5,-1],[-5,-1]],'#133346');stroke([[-16,-17],[16,-17]],'#f4ffffaa',3)
 }else if(i===5){
 ctx.rotate(clock*4);ctx.fillStyle='#653022';ctx.fillRect(-17,-20,34,44);ctx.fillStyle='#fff5cc';ctx.fillRect(-15,-22,30,42);ctx.fillStyle='#b93724';ctx.fillRect(-13,-22,5,42);ctx.fillStyle='#262237';ctx.font='20px Display';ctx.fillText('91',-6,5)
 }else{emblem(0,0,i,19);if(i===1){ctx.strokeStyle='#77ffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,24+sin(clock*15)*4,0,tau);ctx.stroke()}}
 ctx.restore()
}
