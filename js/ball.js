/* The green ball with falling sand. Plain code: no Spline, no library. */
(function(){
/* ---- SETTINGS: safe to change ---- */
var TEXTURE=window.BALL_SKIN;   // the green cement skin, from ball-skin.js
var SIZE=600;          // ball width in pixels
var DOWN=87.5;         // how far the ball sits below the middle, in pixels
var TURN=108;          // seconds for one full spin (bigger = slower)
var SAND=9000;         // grains per second (0 = no sand)
var LIFE=1.9;          // seconds each grain lasts
/* ---------------------------------- */
var box=document.querySelector('.ball');if(!box)return;var cv=box.firstElementChild;
var gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
if(!gl){box.style.background='radial-gradient(circle at 50% calc(50% + '+DOWN+'px),#86a07c '+(SIZE/2-1)+'px,transparent '+SIZE/2+'px)';return}
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var R=SIZE/2,GRAV=864,W=0,H=0,D=1,CX=0,CY=0;
var ball,sand,quad,buf,tex,ready=0,img=new Image();
function prog(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(a){
var s=gl.createShader(a[0]);gl.shaderSource(s,a[1]);gl.compileShader(s);
if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.warn('ball',gl.getShaderInfoLog(s));gl.attachShader(p,s)});
gl.linkProgram(p);return p}
function U(p,n){return gl.getUniformLocation(p,n)}
var P='precision highp float;';
var MAX=Math.ceil(SAND*LIFE*1.15)+8,S=new Float32Array(MAX*9),out=new Float32Array(MAX*5),head=0;
function setup(){ready=0;ball=prog('attribute vec2 a;uniform vec4 b;uniform vec2 s;varying vec2 n;void main(){n=a*1.01;vec2 c=(b.xy+vec2(a.x,-a.y)*b.z*1.01)/s*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}',
P+'varying vec2 n;uniform sampler2D t;uniform float o,m,r;\
vec3 ov(vec3 b,float s){return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b));}\
void main(){float d=length(n),e=clamp((1.-d)*r+.5,0.,1.);if(e<=0.)discard;\
vec2 q=n/max(1.,d*1.0005);float x=q.x,y=q.y,z=sqrt(max(0.,1.-x*x-y*y));\
vec2 uv=vec2((atan(x,z)-o)/3.14159265,acos(clamp(y,-1.,1.))/3.14159265);\
vec3 b=mix(vec3(.567,.651,.542),texture2D(t,uv).rgb,m);\
float k=max(0.,.935*x+.1*y-.345*z);\
float l=0.3193-0.1086*x-0.0063*y-0.0087*x*x+0.0439*x*y-0.0135*y*y+0.0672*x*x*x+0.0031*x*x*y+0.0764*x*y*y-0.0097*y*y*y+0.0871*k;\
float g=0.6054+0.0450*x+0.0278*y+0.0688*x*x-0.0121*x*y+0.0020*y*y+0.0526*x*x*x+0.0118*x*x*y-0.0358*x*y*y+0.0035*y*y*y+0.1441*k;\
b=mix(b,ov(b,l),.8);b=mix(b,ov(b,g),.7);b=mix(b,vec3(.7,.74,.68),.22*max(0.,x+.05));gl_FragColor=vec4(clamp(b,0.,1.)*e,e);}');
sand=prog('attribute vec4 a;attribute float c;uniform vec4 b;uniform vec2 s;uniform float d;varying vec2 p;varying float z,h;varying float f;void main(){vec2 q=(b.xy+a.xy*d)/s*2.-1.;gl_Position=vec4(q.x,-q.y,0,1);gl_PointSize=max(1.,a.w*d);p=a.xy;z=a.z;h=c;f=a.w;}',
P+'varying vec2 p;varying float z,h,f;uniform float R;void main(){vec2 g=gl_PointCoord-.5;vec2 w=p+g*f;float q=R*R-dot(w,w);if(q>0.&&z<sqrt(q))discard;\
float t=h*40.;g=mat2(cos(t),sin(t),-sin(t),cos(t))*g;g.x*=1.7;float a=1.-smoothstep(.1,.5,length(g));\
a*=mix(.13,.2,h);vec3 c=mix(vec3(.66,.74,.6),vec3(.47,.575,.41),h);gl_FragColor=vec4(c*a,a);}');
quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,out.byteLength,gl.DYNAMIC_DRAW);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
tex=gl.createTexture();if(img.complete&&img.naturalWidth)skin()}
function skin(){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
var af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);ready=1;wake()}
img.onload=skin;setup();img.src=TEXTURE;
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ready=0});cv.addEventListener('webglcontextrestored',function(){setup();wake()});
function size(){D=Math.min(devicePixelRatio||1,2);W=box.clientWidth;H=box.clientHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);CX=W/2;CY=H/2+DOWN;wake()}
/* The mouse is read from the whole window, so menus and headings on top never block it. */
var mx=0,my=0,px=0,py=0,on=false,was=false;
function move(e){var b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;on=x>=0&&y>=0&&x<=b.width&&y<=b.height;mx=x-CX;my=y-CY;if(on)wake()}
function stop(){on=false}
addEventListener('pointermove',move,{passive:true});addEventListener('pointerdown',move,{passive:true});
document.documentElement.addEventListener('pointerleave',stop);addEventListener('pointercancel',stop);
addEventListener('pointerup',function(e){if(e.pointerType!=='mouse')stop()});
var owe=0;
function emit(dt){if(!on||!SAND){was=false;owe=0;return}
if(!was){px=mx;py=my;was=true}
owe+=SAND*dt;var n=owe|0;owe-=n;n=Math.min(n,MAX);
for(var i=0;i<n;i++){var k=head*9,f=(i+Math.random())/n,q=Math.random()*6.2832,r=8*Math.sqrt(Math.random()),age=(1-f)*dt;
S[k]=px+(mx-px)*f+Math.cos(q)*r+1;S[k+1]=py+(my-py)*f+Math.sin(q)*r-6;S[k+2]=6+(Math.random()-.5)*8*2;
S[k+3]=30;S[k+4]=103;S[k+5]=28.6;S[k+6]=LIFE;S[k+7]=Math.random();S[k+8]=Math.random();
step(k,age);head=(head+1)%MAX}
px=mx;py=my}
function step(k,dt){S[k+6]-=dt;S[k+4]+=GRAV*dt;
var x=S[k]+=S[k+3]*dt,y=S[k+1]+=S[k+4]*dt-GRAV*dt*dt/2,z=S[k+2]+=S[k+5]*dt,q=x*x+y*y+z*z;
if(y>H-CY+20){S[k+6]=0;return}
if(q<R*R&&q>0){var l=Math.sqrt(q),a=x/l,b=y/l,c=z/l,v=S[k+3]*a+S[k+4]*b+S[k+5]*c;
if(l<R-60){S[k+6]=0;return}
S[k]=a*R;S[k+1]=b*R;S[k+2]=c*R;
if(v<0){S[k+6]-=dt*1.6;var hit=v<-60,w=hit?Math.min(dt,(R-l)/-v):0,e=hit?(S[k+8]<.64?.03+.3*S[k+7]*S[k+7]:.53+.1*S[k+7]):0,g=hit?.63+.06*S[k+7]:1-dt;
S[k+3]=(S[k+3]-v*a)*g-e*v*a;S[k+4]=(S[k+4]-v*b)*g-e*v*b;S[k+5]=(S[k+5]-v*c)*g-e*v*c;
S[k]+=S[k+3]*w;S[k+1]+=S[k+4]*w;S[k+2]+=S[k+5]*w}}}
function attr(p,n,c,st,of){var l=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,st,of)}
var last=0,ang=-.476,mixv=0,vis=true,raf=0,live=0;
function draw(now){raf=0;var dt=last?Math.min((now-last)/1000,.05):.016;last=now;
if(!calm)ang-=dt*6.2831853/TURN;if(ready&&mixv<1)mixv=Math.min(1,mixv+dt*2.5);
for(var i=0,k=0;i<MAX;i++,k+=9)if(S[k+6]>0)step(k,dt);
emit(dt);live=0;
for(i=0,k=0;i<MAX;i++,k+=9)if(S[k+6]>0){var j=live*5,t=S[k+6]/LIFE;out[j]=S[k];out[j+1]=S[k+1];out[j+2]=S[k+2];out[j+3]=(3+9.5*t)*(.8+.4*S[k+8])*1.;out[j+4]=S[k+7];live++}
gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(ball);gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(ball,'a',2,0,0);gl.bindTexture(gl.TEXTURE_2D,tex);
gl.uniform4f(U(ball,'b'),CX*D,CY*D,R*D,0);gl.uniform2f(U(ball,'s'),cv.width,cv.height);gl.uniform1f(U(ball,'o'),ang);gl.uniform1f(U(ball,'m'),mixv);gl.uniform1f(U(ball,'r'),R*D);
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(live){gl.useProgram(sand);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,out.subarray(0,live*5));attr(sand,'a',4,20,0);attr(sand,'c',1,20,16);
gl.uniform4f(U(sand,'b'),CX*D,CY*D,0,0);gl.uniform2f(U(sand,'s'),cv.width,cv.height);gl.uniform1f(U(sand,'d'),D);gl.uniform1f(U(sand,'R'),R);gl.drawArrays(gl.POINTS,0,live)}
if(vis&&!document.hidden&&(!calm||on||live||(ready&&mixv<1)))wake()}
function wake(){if(!raf&&vis)raf=requestAnimationFrame(draw)}
if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;last=0;wake()}).observe(box);
document.addEventListener('visibilitychange',function(){last=0;wake()});
if('ResizeObserver'in window)new ResizeObserver(size).observe(box);else addEventListener('resize',size);
size();
})();
