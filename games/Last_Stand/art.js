'use strict'
const ink='#090a16',cream='#fff3d7',gold='#ffcd36'
function path(points,col,weight=0,edge=ink){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=col;c.fill()
 if(weight){c.strokeStyle=edge;c.lineWidth=weight;c.stroke()}
}
function line(p,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=col;c.fill()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function text(s,x,y,size,col='white',align='center',family='heavy',edge=0){
 c.textAlign=align;c.textBaseline='middle';c.font=size+'px '+family
 if(edge){c.lineWidth=edge;c.strokeStyle=ink;c.strokeText(s,x,y)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function shade(hex,f){
 let n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(t=>min(255,floor(t*f))).join(',')+')'
}
const heads=[
[196,364,25,159,0,194,39,193,0,249,47,239,12,285,39,278,18,321,157,333,202,360,312,397,340,381,348,341,356,325,355,305,375,285,350,246,348,217,379,260,368,188,390,197,372,111,382,70,355,87,353,35,288,53,223,39,161,44,76,26,105,61,52,52,99,89,20,123],
[174,367,16,252,56,135,115,77,209,51,285,69,344,130,359,181,371,213,345,223,367,270,355,333,329,380,325,413,211,403,99,343],
[158,373,0,215,50,115,149,68,212,66,285,98,327,170,323,194,362,251,341,269,356,318,345,369,307,403,183,379,52,334],
[183,363,21,191,52,89,102,73,107,22,150,15,203,55,316,87,366,151,374,208,349,203,349,250,378,286,358,302,358,334,337,376,313,390,163,347,86,266],
[179,362,8,229,0,131,52,120,107,72,161,58,186,19,210,67,286,40,358,93,383,156,333,162,358,223,350,246,378,291,357,303,361,337,341,371,333,390,301,398,157,348,54,391,90,318,21,346],
[266,394,84,135,176,68,330,42,439,76,506,155,486,270,517,346,405,378,319,368,198,416,91,423,64,375,54,331,54,290,19,266,71,208,60,170],
[280,387,75,217,20,266,42,116,90,97,66,58,152,53,167,18,219,58,277,23,355,47,357,12,421,57,512,93,489,117,530,188,495,283,401,369,203,407,107,442,67,416,45,340,19,306],
[245,394,15,55,138,90,422,28,488,75,495,235,464,371,315,455,134,522,48,520,64,423,27,350,9,317,34,248,10,203,64,186,34,116]]
function head(i,x,y,tilt){
 let im=i<5?heroes:enemies;if(!im.naturalWidth)return
 let [ox,oy,...p]=heads[i],s=i<5?.205:.182
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(i<5?s:-s,s);c.translate(-ox,-oy)
 path(p,ink,27);c.save();c.clip();c.drawImage(im,i<5?-396*i:-557*(i-5),0,i<5?1983:1672,i<5?793:941);c.restore();c.lineWidth=18;c.strokeStyle=ink;c.stroke();c.restore()
}
const coats=['#914628','#ff7921','#b31e3e','#394c87','#698043','#8638a2','#262a41','#525162'],pants=['#39516d','#242d3d','#333145','#263865','#364958','#4e2868','#282e48','#494b52']
function limb(x,y,X,Y,r,R,col,far=false){
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));let l=Math.hypot(X-x,Y-y)
 path([-r*.64,-r*.6,0,-r,l*.47,-r*.97,l,-R,l+R*.52,-R*.3,l+R*.34,R*.72,l*.72,R*.99,l*.27,r,-r*.46,r*.67],shade(col,far?.54:.96),5)
 path([-r*.44,r*.39,l*.26,r*.11,l*.5,-r*.21,l*.38,r*.36,l*.9,.12*R,l,R*.78,l*.18,r*.95],shade(col,.44))
 path([0,-r+1,l*.65,-R-1,l*.31,-r*.51,l*.42,-r*.75,4,-r*.4],shade(col,far?.87:1.62))
 line([l*.68,-R*.76,l*.8,-R*.25,l*.76,-R*.6],ink,2.6);c.restore()
}
function boot(x,y,k,far){
 c.save();c.translate(x,y);c.rotate(k)
 path([-17,-22,13,-21,19,-7,42,3,44,15,13,18,-18,16,-21,8],'#292934',5)
 path([-17,7,10,11,42,6,44,14,-18,16],far?'#747689':'#c2ae86',2)
 path([-8,-17,10,-15,14,-9,22,-2,7,1,-2,-4],'#524e54')
 for(let j=0;j<3;j++)line([0+j*4,-12+j*5,13+j*4,-15+j*5],'#c6a67b',2)
 c.restore()
}
function fist(x,y,i,rot){
 let col=i===0?'#fff1cf':i===1||i===7?'#333243':i===2?'#e0cbc4':'#de8857'
 c.save();c.translate(x,y);c.rotate(rot)
 path([-17,-11,-9,-19,9,-21,21,-13,20,3,11,15,-9,17,-20,10],col,4)
 path([-18,0,0,4,16,-1,13,9,2,16,-17,11],shade(col,.52))
 for(let j=0;j<3;j++)line([-5+j*7,-17,-4+j*7,-9],ink,1.8)
 line([-15,2,-7,-6,7,-2,2,4,-4,4],ink,2.5);c.restore()
}
function drawFighter(a){
 let i=a.i,arm=coats[i],leg=pants[i],fat=[1,1.18,1.27,.88,.9,1,.9,1.19][i],big=[1,2,7].includes(i),z=a.act,k=z?.type||'',t=z?.t||0
 let amp=z?min(1,t/data[k][0],max(0,(data[k][1]-t)/.14)):0,hit=a.stun>0,guard=a.guard||a.shield>0
 let kick=k==='kick'?amp:0,punch=['punch','rush','carry'].includes(k)?amp:0,cast=['fire','super','rope','wave','jam'].includes(k)?amp:0
 let walk=a.walk?sin(time*14):0,air=min(1,a.y/65),duck=(z?z.low:a.duck)?1:0,bob=sin(time*6+i)*4+4*abs(walk),hip=-145+duck*62+bob,dy=hip-97+duck*24
 let lean=12+32*punch+18*cast+duck*19-kick*27+(k==='rush'?33:0)-(hit?57:0)+(guard?-11:0)
 c.save();c.translate(a.x,750-a.y);c.scale(a.d*(big?1.12:1.06),big?1.12:1.07)
 if(a.carry){c.translate(0,-132);c.rotate(a.carry*10);c.translate(0,130)}
 if(a.hp<=0&&phase==='finish'){let r=min(1,(2.1-delay)*2.7);c.translate(75*r,-25*r);c.rotate(-1.55*r)}
 if(a.flash>.04)c.filter='brightness(2.2)'
 let skin=i===7?'#d49780':'#d77d4d'
 function legDraw(far){
 let s=far?-1:1,w=walk*s,x=s*65+w*40,y=-15-max(0,w)*34
 let knee=s*41+22+w*22,ky=hip*.49-14
 if(duck){knee=s*61+14;ky=hip*.8}
 if(air){knee=far?-3:66;ky-=far?38:85;x=far?-72:32;y-=far?48:96}
 if(!far&&kick){knee+=(93-knee)*kick;ky+=((z.air?-118:hip-15)-ky)*kick;x+=(181-x)*kick;y+=((z.air?-60:duck?-29:-192)-y)*kick}
 if(far&&kick){x+=35*kick;knee+=11*kick}
 limb(s*15,hip,knee,ky,29*fat,22*fat,leg,far)
 limb(knee,ky,x,y-8,23*fat,16*fat,leg,far)
 boot(x,y,far?.03:kick*-1.22,far)
 }
 legDraw(true);legDraw(false)
 function armDraw(far){
 let sx=lean+(far?23:-28)*fat,sy=dy+16,ex=lean+(far?65:-29),ey=dy+79,hx=lean+(far?101:34),hy=dy+(far?-5:10)+sin(time*6+i)*5
 if(guard){ex=lean+(far?54:18);ey=dy+49;hx=lean+(far?67:32);hy=dy-38}
 let u=far?max(cast,punch):max(cast*.93,k==='carry'?punch:0)
 if(u){ex+=(lean+70-ex)*u;ey+=(dy+(cast?43:24)-ey)*u;hx+=(lean+132-hx)*u;hy+=(dy+(cast?54:10)+(far?0:28)-hy)*u}
 if(hit){hx-=82;hy+=70;ex-=40}
 if(kick&&!far){ex-=29*kick;hx-=76*kick;hy+=62*kick}
 let bare=[1,7].includes(i),r=fat*21
 limb(sx,sy,ex,ey,r*1.23,r*.81,bare?skin:arm,far)
 if(i===2||i===6||i===0)for(let v of [.24,.37]){let x=sx+(ex-sx)*v,y=sy+(ey-sy)*v;line([x-r*.87,y+3,x+r*.66,y-5],i===6?hue[6]:i===2?cream:'#e5a03b',5)}
 limb(ex,ey,hx,hy,r*.95,r*.65,bare||i===2?skin:arm,far)
 limb(hx+(ex-hx)*.23,hy+(ey-hy)*.23,hx,hy,16*fat,15*fat,i===0?'#d7c8ab':'#292236',far)
 fist(hx,hy,i,u*1.4)
 }
 armDraw(true)
 c.save();c.translate(0,hip);c.transform(fat,0,lean/(dy-hip),1,0,0);let y=dy-hip
 path([-39,9,-47,y+56,-57,y+16,-26,y-6,21,y-5,48,y+8,55,y+50,35,-8,43,12,13,16],arm,6)
 path([-40,y+21,-16,y+52,34,y+53,3,y+67,27,y+62,14,-3,-42,6],shade(arm,.55))
 path([-23,y,8,y+14,37,y+5,46,y+39,23,y+24,11,y+37],shade(arm,1.5))
 path([-34,2,39,1,42,14,-35,15],ink);rect(11,4,15,8,'#a39881')
 if([0,3,4,5].includes(i)){
 path([-11,y,35,y+3,23,-1,0,-1],i===0?'#ab2125':i===4?'#eab130':i===3?'#f9e6d5':ink,3)
 path([-34,y-4,0,y-12,19,y+37,-21,y+17],i===0?cream:shade(arm,1.48),3)
 line([37,y+12,30,y+43,26,-3],cream,2)
 }else if(i===2){text('72',12,-42,50,cream,'center','heavy',3)}
 else for(let j=0;j<3;j++){let h=y+26+j*22;line([-28,h,39,h+3],i===6?hue[6]:ink,7);rect(11,h-2,13,6,'#88808e')}
 c.restore()
 if(i===3||i===4||i===5){
 let tail=sin(time*6)*13
 path([lean-16,dy-55,lean-53,dy-68,lean-79,dy-15,lean-99+tail,dy+15,lean-63,dy-3,lean-75+tail,dy+31,lean-21,dy-4],ink,3)
 line([lean-22,dy-56,lean-47,dy-51,lean-67,dy-12],'#3b344c',4)
 }
 head(i,lean+7,dy+1,hit?-.33:guard?.28:.11+punch*.14)
 armDraw(false)
 c.restore()
 if(guard){
 let h=a.i===4||k==='thorn',x=a.x+a.d*100,y=750-a.y+dy+66
 c.save();c.translate(x,y);c.scale(a.d,1)
 for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,35+j*8,107+j*8,0,-1.4,1.4);c.strokeStyle=h?'#6cff83':hue[i];c.lineWidth=5-j*1.7;c.stroke()}
 if(h)for(let j=-4;j<=4;j++){let x=44*cos(j*.31),y=104*sin(j*.31);path([x,y-9,x+32,y-11,x,y+8],'#acff62')}
 c.restore()
 }
}
function scenery(){
 let u=bg.width/2,v=bg.height/3
 if(bg.naturalWidth)c.drawImage(bg,stage%2*u+4,floor(stage/2)*v+4,u-8,v-8,0,0,1600,900)
 if(stage===1){
 let t=(roundTime%10-2)/2.8
 if(t>0&&t<1){
 c.save();c.beginPath();c.rect(0,0,1600,518);c.clip();c.translate(560+350*t,600-201*sin(t*PI));c.rotate(-1.16+t*2.55)
 c.fillStyle='#132134';c.beginPath();c.moveTo(-125,0);c.bezierCurveTo(-20,-15,-20,-80,120,-40);c.bezierCurveTo(155,-17,138,0,78,22);c.quadraticCurveTo(13,45,-125,0);c.fill()
 path([130,-6,70,13,24,17,1,27,74,25],'#b3caca')
 path([-100,3,-162,-37,-144,6,-156,45],'#182238')
 path([53,6,-35,53,-14,54,70,10],'#7e989e')
 c.restore()
 for(let i=0;i<52;i++)oval(530+354*t+sin(i*17)*100,507-abs(sin(i*43+t*5))*25,5,3,'#ffffffe0')
 }
 let x=(roundTime*146)%2050-180;c.save();c.translate(x,220+35*sin(time));c.scale(.86,.86)
 path([-78,-9,-84,-33,-68,-33,-51,-15,30,-12,49,1,44,13,-59,3],gold,4)
 path([-11,-15,23,-15,34,-1,-12,-2],'#202339')
 line([-48,-19,62,-19],ink,6);line([-23,12,-13,29,15,29,23,11],ink,4);line([-53,29,40,29,50,24],cream,7);line([52,-26*sin(time*39),52,26*sin(time*39)],ink,4);c.restore()
 }
 if(stage===0||stage===5){
 c.beginPath()
 for(let i=0;i<245;i++){let x=(i*491-time*253)%1710,y=(i*137+time*1060)%970;c.moveTo(x,y);c.lineTo(x-9,y+36)}
 c.lineWidth=1.5;c.strokeStyle='#b9d4ff65';c.stroke()
 }
 if(stage===3)rect(0,0,1600,900,'rgba(0,210,255,'+(.04+.04*sin(time*16))+')')
 let fade=c.createLinearGradient(0,0,0,900);fade.addColorStop(0,'#03071bdb');fade.addColorStop(.22,'#0803181c');fade.addColorStop(.74,'#06092128');fade.addColorStop(1,'#060618ef');rect(0,0,1600,900,fade)
}
function hud(a,right){
 let i=a.i,col=hue[i],im=right?enemies:heroes,sw=im.width/(right?3:5),j=right?i-5:i
 let hp=staticTime?15+70*abs(sin(roundTime*13+i)):a.hp
 c.save();if(right){c.translate(1600,0);c.scale(-1,1)}
 path([36,53,738,53,713,104,36,104],ink,4,'#e9e8db')
 rect(132,61,hp*5.83,35,hp<25?'#ff4938':right?'#fc7853':'#36e6cf');rect(132,61,hp*5.83,8,'#fff5')
 for(let k=1;k<10;k++)rect(132+k*58,61,2,35,'#08102c66')
 for(let k=0;k<2;k++)oval(684-28*k,127,10,10,k<(right?losses:wins)?gold:'#060c1b')
 for(let k=0;k<5;k++){rect(64+k*79,839,75,19,'#080c16');rect(65+k*79,841,73*clamp((a.bar-k*20)/20,0,1),15,a.bar===100?gold:col)}
 if(im.naturalWidth){rect(30,21,113,120,col);if(right)c.scale(-1,1);c.drawImage(im,j*sw+5,im.height*.105,sw-10,sw,right?-139:34,25,105,112)}
 c.restore()
 let align=right?'right':'left',x=right?1444:156
 text((right?'CPU   ':'1P   ')+names[i].toUpperCase(),x,31,34,cream,align,'heavy',5)
 text(a.bar>=100?(right?'SUPER READY':'SUPER READY  ·  U'):'SUPER  '+floor(a.bar)+'%',right?1536:64,813,24,a.bar>=100?gold:cream,align,'heavy',4)
 if(i===3){rect(160,118,170,6,'#090e1c');rect(160,118,a.wait/1.5*170,6,col)}
 if(a.combo>1&&a.comboTime>0)text(a.combo+' HIT',right?1430:170,235,58,gold,'center','heavy',8)
 if(a.tagTime>0&&phase==='live')text(a.tag,clamp(a.x,200,1400),max(196,354-a.y),31,col,'center','heavy',6)
}
function render(){
 c.lineJoin='round';c.lineCap='round';c.save()
 if(shake>0)c.translate((random()-.5)*shake,(random()-.5)*shake)
 scenery()
 if(stroke||skyFlash>0)rect(0,0,1600,900,'#0811348f')
 for(let a of [P,E]){oval(a.x,751,122-a.y*.17,19,'#0507188c');oval(a.x,752,96-a.y*.2,10,'#0005')}
 for(let a of [E,P]){
 if(['feint','rush'].includes(a.act?.type)){c.save();c.globalAlpha=.34;c.translate(-a.d*86,0);drawFighter(a);c.restore()}
 drawFighter(a)
 }
 if(hook)line([hook.a.x,548,hook.b.x,570],gold,6)
 for(let o of objects){
 let col=hue[o.a.i],x=o.x,y=750-o.y,s=sign(o.v)
 if(o.t==='rope'){line([o.a.x,572,x,y],ink,9);line([o.a.x,572,x,y],gold,5);c.beginPath();c.ellipse(x,y,24,49,.27,0,PI*2);c.strokeStyle=gold;c.lineWidth=6;c.stroke();continue}
 c.save();c.translate(x,y);c.scale(s,1);c.globalCompositeOperation='lighter'
 for(let i=0;i<12;i++){let v=o.r*sin(time*21+i*18);path([-o.r*(1+random()*2.7),v,0,v*.75,9,-v*.23],col+'42')}
 for(let j=4;j>0;j--)oval(0,0,o.r*j*.44,o.r*j*.41,col+(j>2?'45':'aa'))
 oval(0,0,o.r*.51,o.r*.48,'#fff');c.restore()
 }
 for(let p of fx)line([p.x,p.y,p.x-p.vx*p.t*.26,p.y-p.vy*p.t*.26],p.col,2+13*p.t)
 c.restore()
 hud(P,false);hud(E,true)
 path([730,20,870,20,850,110,750,110],ink,4,gold)
 text(staticTime?String(floor(roundTime*51)%99).padStart(2,'0'):String(Math.ceil(clock)).padStart(2,'0'),800,60,76,staticTime?'#f07bdc':cream)
 if(staticTime){for(let k=0;k<14;k++)rect(random()*1400,random()*131,120+random()*105,random()*8,'#55dbea99');text('SIGNAL LOST',800,145,25,'#ff75df','center','mono',5)}
 text('0'+(stage+1)+'  /  '+stages[stage].toUpperCase(),800,843,24,cream,'center','mono',4)
 if(phase!=='live'){
 let intro=phase==='intro',s=intro?(delay<.56?'FIGHT!':'ROUND '+round):result==='draw'?'DRAW':result==='loss'?'ROUND LOST':wins===2?'STAGE CLEAR':'ROUND WON'
 c.save();c.translate(800,369);c.rotate(-.036);path([-458,-57,-219,-86,436,-80,382,-52,492,-46,357,56,411,57,-418,76,-337,52,-462,55],'#070814e8')
 text(s,0,-12,117,intro&&delay>.56?cream:gold,'center','heavy',7);c.restore()
 if(intro&&delay>.56)text(intel[stage],800,496,29,cream,'center','mono',7)
 }
 if(stroke){let s=stroke;text('STROKE COUNT   /   TAP J ON THE BEAT',800,244,44,gold,'center','heavy',6)
 for(let j=0;j<4;j++){
 let d=abs(.55+j*.56-s.t);oval(629+j*114,336,34,34,j<s.n?'#3e6264':d<.185?gold:ink)
 text(j+1,629+j*114,336,34,d<.185?ink:cream)
 if(j===s.n){c.beginPath();c.arc(629+j*114,336,35+min(58,d*90),0,2*PI);c.strokeStyle=cream;c.lineWidth=4;c.stroke()}
 }}
}
let prev=0
function frame(now){
 let dt=min(.09,(now-prev)/1000);prev=now
 if(mode==='fight'&&!paused){
 while(dt>0&&!paused&&mode==='fight'){let step=min(dt,1/120);time+=step;run(step);dt-=step}
 if(mode==='fight')render()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
