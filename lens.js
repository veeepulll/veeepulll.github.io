// Adapted from the Field Index experiment. The SVG remains visible without WebGL.
function lens(heading){
 const text=heading.querySelector('text');
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 let canvas=document.createElement('canvas'),gl,program,frame=0,x=.5,y=.5,X=x,Y=y,strength=0,active=false,then=0,ready=false;
 function init(){
 gl=canvas.getContext('webgl',{alpha:true,antialias:false});if(!gl)return false;
 program=gl.createProgram();
 function add(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(program,sh)}
 add(gl.VERTEX_SHADER,'attribute vec2 point; varying vec2 uv; void main(){ gl_Position=vec4(point,0.,1.); uv=vec2(.5+.5*point.x,.5-.5*point.y); }');
 add(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform vec2 size,mouse;
 uniform float amp,t;
 uniform sampler2D mask;
 void main(){
  vec2 delta=(uv-mouse)*size;
  float r=length(delta)/size.y;
  float fall=amp*exp(-5.0*r*r);
  vec2 ray=(uv-mouse)*fall;
  float wobble=sin(37.*r-5.*t)*.052;
  float a=texture2D(mask,uv-ray*(.30+wobble)).a;
  float b=texture2D(mask,uv-ray*(.49+1.5*wobble)).a*(1.-a);
  gl_FragColor=vec4(vec3(.059,.067,.071)*a+vec3(.996,.576,.549)*b,a+b);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 canvas.setAttribute('aria-hidden','true');heading.append(canvas);
 canvas.onwebglcontextlost=()=>{stop();ready=false;canvas.remove()};return true
 }
 const uniform=name=>gl.getUniformLocation(program,name);
 function resize(){
 if(!ready||!heading.clientWidth)return;
 const scale=Math.min(devicePixelRatio,2,gl.getParameter(gl.MAX_TEXTURE_SIZE)/heading.clientWidth);
 const w=canvas.width=Math.round(heading.clientWidth*scale),h=canvas.height=Math.round(heading.clientHeight*1.4*scale);
 const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const ctx=tmp.getContext('2d');
 ctx.font='204px Anton';
 const str=text.textContent,sx=w/ctx.measureText(str).width,sy=h/1.4/184;
 ctx.scale(sx,sy);ctx.fillText(str,0,181+184*.2);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tmp);
 gl.viewport(0,0,w,h);gl.uniform2f(uniform('size'),w,h);
 }
 function stop(){cancelAnimationFrame(frame);frame=0;active=false;strength=0;canvas.style.opacity=0;text.style.opacity=1}
 function draw(now){
 frame=0;const dt=Math.min(66,now-then);then=now;
 strength+=(+active-strength)*(1-Math.exp(-dt/165));x+=(X-x)*(1-Math.exp(-dt/80));y+=(Y-y)*(1-Math.exp(-dt/80));
 if(viewer.open||(!active&&strength<.003)){stop();return}
 gl.uniform1f(uniform('amp'),strength);gl.uniform1f(uniform('t'),now/1000);gl.uniform2f(uniform('mouse'),x,y);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);canvas.style.opacity=1;text.style.opacity=0;frame=requestAnimationFrame(draw)
 }
 heading.onpointermove=e=>{
 if(prefers.matches||e.pointerType==='touch')return;
 if(!ready){ready=init();if(!ready){heading.onpointermove=null;return}resize()}
 const r=canvas.getBoundingClientRect();X=(e.clientX-r.left)/r.width;Y=(e.clientY-r.top)/r.height;active=true;
 if(!frame){then=performance.now();x=X;y=Y;frame=requestAnimationFrame(draw)}
 };
 heading.onpointerleave=()=>active=false;new ResizeObserver(resize).observe(heading);
 prefers.addEventListener('change',stop);document.addEventListener('visibilitychange',stop);window.addEventListener('blur',stop)
}
document.fonts.ready.then(()=>$$('.mast').forEach(lens));
