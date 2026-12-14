// Software 3D renderer. Camera looks down +Z. Rack textures are mapped in vertical perspective strips.
const hall=(()=>{
const canvas=document.getElementById('room'),c=canvas.getContext('2d'),fx=document.getElementById('fx'),f=fx.getContext('2d')
const {sin,cos,max,min,PI,random}=Math
let W,H,F,X,Y,A,drift=0,z=0,goal=0,kick=0,hit=0,side=0,burst=[],textures=[],lowMotion=matchMedia('(prefers-reduced-motion:reduce)').matches
function resize(){let scale=min(1.5,devicePixelRatio,1600/innerWidth);W=canvas.width=fx.width=Math.floor(innerWidth*scale);H=canvas.height=fx.height=Math.floor(innerHeight*scale);F=min(H*1.12,W*.81)}
resize();addEventListener('resize',resize)
function light(g,x,y,w,h,color){g.save();g.translate(x,y);g.scale(w,h);let k=g.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,color);k.addColorStop(1,'transparent');g.fillStyle=k;g.fillRect(-1,-1,2,2);g.restore()}
function rack(hot,index){
 let a=document.createElement('canvas');a.width=384;a.height=896;let g=a.getContext('2d')
 let col=hot?'#ff5126':'#14dafa',white=hot?'#ffdcc0':'#dbffff'
 function box(x,y,w,h,v){g.fillStyle=v;g.fillRect(x,y,w,h)}
 box(0,0,384,896,'#02060a')
 for(let x of [3,354]){box(x,0,27,896,'#182838');box(x+2,0,4,896,'#334959');box(x+11,0,12,896,'#09121b');for(let i=8;i<890;i+=28)box(x+13,i,6,7,'#243b46')}
 box(33,12,318,58,'#10212b');box(40,15,304,4,col)
 g.font='bold 31px monospace';g.fillStyle='#a3c3cb';g.fillText('DC / 0'+(index+1),54,55)
 for(let i=0;i<10;i++)box(235+10*i,31,5,22,i<7?col:'#142c35')
 for(let j=0;j<20;j++){
 let y=80+j*39
 box(32,y,320,35,'#172936');box(32,y,320,2,'#48616a');box(35,y+3,313,29,'#090f18')
 for(let k=0;k<4;k++){
 let x=42+k*64;box(x,y+5,60,23,'#1a2934');box(x+2,y+6,56,21,'#060b0f')
 for(let a=0;a<7;a++)box(x+4+a*6,y+8,3,15,'#20333b')
 if(random()<.75)box(x+49,y+10,5,5,random()<.12?'#ffaf4e':col)
 }
 for(let k=0;k<3;k++){let x=303+k*15;if(random()<.7){box(x,y+12,7,8,white);light(g,x+3,y+16,20,15,col+'ac')}}
 if(j%5===0){box(40,y+29,303,2,col);light(g,190,y+29,165,19,col+'50')}
 }
 for(let i=0;i<4;i++){g.beginPath();g.moveTo(47+13*i,110+i*39);g.bezierCurveTo(0,470,170+i*22,525,70+i*24,780);g.strokeStyle='#010409';g.lineWidth=7;g.stroke();g.strokeStyle=i===2?col+'85':'#273946';g.lineWidth=2;g.stroke()}
 box(40,864,304,5,col);light(g,195,870,184,60,col+'60')
 return a}
function init(){if(textures.length)return;for(let j=0;j<8;j++)textures.push(rack(j>3,j%4))}
function p(x,y,d){let s=F/d;return [X+(x-A)*s,Y-y*s]}
function shape(points,fill){c.fillStyle=fill;c.beginPath();for(let a of points)c.lineTo(...p(...a));c.closePath();c.fill()}
function floor(x1,x2,y,a,b,col){shape([[x1,y,a],[x2,y,a],[x2,y,b],[x1,y,b]],col)}
function panel(s,a,b,tex,ref){
 let l=max(.1,a),start=p(1.65*s,0,l)[0],end=p(1.65*s,0,b)[0]
 if(max(start,end)<0||min(start,end)>W)return
 let n=min(160,max(3,Math.ceil(Math.abs(end-start)/(ref?13:5))))
 let top=ref?-1.65:1.65,dist=1.65*s-A
 for(let j=0;j<n;j++){
 let x=start+(end-start)*j/n,x2=start+(end-start)*(j+1)/n
 if(max(x,x2)<0||min(x,x2)>W)continue
 let za=F*dist/(x-X),zb=F*dist/(x2-X),y=Y-top*F/za,h=3.3*F/za,ta=384*(za-a)/(b-a),tw=384*(zb-za)/(b-a)
 c.drawImage(tex,min(383,max(0,ta)),0,max(1,tw),896,min(x,x2)-.45,y,Math.abs(x-x2)+.95,h)
 }
}
function frame(t,dt,progress,live){
 f.clearRect(0,0,W,H)
 if(!live){
 for(let j=0;j<70;j++){let x=((j*.7813+t*.007)%1)*W,y=(1-(j*.373+t*.014)%1)*H;f.fillStyle=j%6?'#53dcff59':'#fc854c77';f.fillRect(x,y,j%3+1,1.4)}
 return}
 init();dt=min(dt,.1)
 drift+=dt*(lowMotion?.12:.74);z+=(goal-z)*min(1,dt*4.2);kick*=Math.exp(-dt*4);hit*=Math.exp(-dt*6)
 let cam=z+drift,near=Math.floor(cam/1.5),sway=lowMotion?0:1
 X=W*.5+F*(sin(t*.52)*.027+side*kick*.035)*sway;Y=H*.46+F*(sin(t*1.6)*.012+hit*.008*sin(t*80))*sway
 A=(sin(t*.8)*.09+side*kick*.29)*sway
 c.fillStyle='#06121b';c.fillRect(0,0,W,H)
 light(c,X,Y,W*.5,H*.9,'#1d98bc')
 c.save();c.translate(X,Y);c.rotate((side*kick*.055+sin(t*.4)*.007)*sway);c.translate(-X,-Y)
 for(let i=near+21;i>=near;i--){
 let a=i*1.5-cam,b=a+1.5,l=max(.08,a)
 if(b<.1)continue
 let dead=i-near>22*(1-progress)+2,hot=(i-near)>20*(1-progress),col=dead?'#13191e':hot?'#ff461b':'#32deff',shine=dead?'#182632':hot?'#ffcf9c':'#c2ffff'
 floor(-1.7,1.7,1.65,l,b,'#0a151e')
 floor(-1.7,1.7,-1.65,l,b,i%2?'#0c1b29':'#101c28')
 for(let s of [-1,1]){
 let tex=textures[i%4+(hot?4:0)]
 c.globalAlpha=dead?.01:.17;panel(s,a,b,tex,true);c.globalAlpha=dead?.075:1
 panel(s,a,b,tex,false);c.globalAlpha=1
 let x=s*1.65
 shape([[x,1.65,l],[x,-1.65,l],[x+s*.16,-1.65,l],[x+s*.16,1.65,l]],'#142431')
 shape([[x,1.65,l],[x,-1.65,l],[x-s*.018,-1.65,l],[x-s*.018,1.65,l]],'#456577')
 floor(s*.98,s*1.03,-1.647,l,b,'#607789');floor(s*1.53,s*1.59,-1.65,l,b,col)
 floor(s*.85,s*.94,1.65,l,b,'#34475a')
 floor(s*1.32,s*1.5,1.65,l,b,'#172f40')
 if(i%2===0){floor(s*.29,s*.4,1.64,max(l,b-1.27),b-.02,shine);floor(s*.29,s*.4,-1.64,max(l,b-1.3),b,col+'33')}
 if(a>.25){
 let [xx,yy]=p(x-s*.08,1.05,a)
 if(xx>0&&xx<W){let r=F/a;light(c,xx,yy,r*.13,r*.09,col+'a5');c.fillStyle=sin(t*6+i)>.2?shine:col;c.fillRect(xx-2,yy-2,r*.035,r*.03)}
 }
 }
 if(a>.1){floor(-1.65,1.65,-1.65,a,a+.016,'#010307');floor(-1.65,1.65,1.65,a,a+.06,'#283b49')
 if(i%2===0&&a>1){let [u,v]=p(0,1.61,a+.69);light(c,u,v,F/a*1.4,F/a*.49,col+'56')}
 }
 if(i>near+3){let r=F*1.65/l;c.fillStyle=dead?'#020408a0':hot?'#9e301225':'#27607a22';c.fillRect(X-r-A*F/l,Y-r,r*2,r*2)}
 }
 c.restore()
 light(c,X,Y,W*.3,H*.49,progress>.68?'#ff4b224d':'#17c8ff40')
 for(let j=0;j<76;j++){let a=t*.11+j*.14,d=.35+((j*.319-t*.18+1e4)%1)*10,[x,y]=p(sin(j*108+a)*1.6,cos(j*211+a*.7)*1.65,d);c.fillStyle='#d4ffff66';c.fillRect(x,y,2,2)}
 if(kick>.05)light(f,W*(side<0?.2:.8),H*.48,W*.44,H*.6,'rgba(61,236,255,'+kick*.55+')')
 if(hit>.05){f.strokeStyle='rgba(255,63,27,'+hit+')';f.lineWidth=28;f.strokeRect(0,0,W,H)}
}
return {frame,init,move(s){side=s;goal+=lowMotion?.2:1.5;kick=1},error(){hit=1}}
})()
