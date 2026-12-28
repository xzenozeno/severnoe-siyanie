// Небо: шейдер рисует несколько «занавесей» сияния и звёзды. window.setAurora(0..1) меняет силу.
(function(){
const c=document.querySelector('.sky canvas'); if(!c) return;
const gl=c.getContext('webgl',{antialias:false,alpha:false}); if(!gl){c.remove();return}
const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const fs=`precision highp float;uniform vec2 r;uniform float t,p;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 u=gl_FragCoord.xy/r;float as=r.x/r.y;float zoom=mix(1.9,1.,smoothstep(.5,1.6,as));
 vec3 col=mix(vec3(.075,.21,.235),vec3(.022,.062,.105),smoothstep(.1,.75,u.y));
 vec2 g=gl_FragCoord.xy/r.y*170.;vec2 id=floor(g);float s=h(id);
 float star=smoothstep(.988,1.,s)*smoothstep(.38,.0,length(fract(g)-.5))*(.65+.35*sin(t*1.3+s*900.));
 vec3 au=vec3(0.);
 for(int k=0;k<4;k++){float i=float(k);
  float x=u.x*as*zoom+i*3.7;
  x+=.16*sin(u.y*2.6+x*1.7+t*.11+i);
  float base=.30+.115*i+.075*sin(x*1.5+t*.09+i*2.1)+.20*(n(vec2(x*1.15+i*7.,t*.05))-.5);
  float d=u.y-base;
  float w=n(vec2(x*2.6,t*.12+i))*3.;
  float ray=n(vec2(x*11.+w,t*.32+i*5.))*.6+n(vec2(x*34.+w*2.,t*.5+i*9.))*.4;
  ray=pow(ray,1.7)*2.1;
  float patchy=smoothstep(.62-.42*p,1.02-.35*p,n(vec2(x*.75-t*.035+i*13.,t*.03+i)));
  float edge=smoothstep(-.02,.014,d);
  float b=edge*exp(-max(d,0.)*mix(8.5,3.6,clamp(ray*.55+p*.25,0.,1.)))*(.28+ray)*patchy;
  vec3 k1=mix(vec3(.20,.95,.50),vec3(.22,.70,.62),smoothstep(.0,.22,d));
  k1=mix(k1,mix(vec3(.42,.34,.85),vec3(.92,.22,.34),p),smoothstep(.12,.46,d));
  k1=mix(k1,vec3(.95,.30,.62),smoothstep(.016,-.012,d)*p*.8);
  au+=k1*b*(.72-.09*i);
 }
 au*=.35+1.6*p;
 col+=star*vec3(.85,.93,1.)*(1.-clamp(au.g*1.2,0.,.85));
 col+=au;col=1.-exp(-col*1.25);
 col+=(h(gl_FragCoord.xy+t)-.5)/160.;
 gl_FragColor=vec4(col,1.);}`;
const sh=(T,s)=>{const o=gl.createShader(T);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));c.remove();return}
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const R=gl.getUniformLocation(pr,'r'),T=gl.getUniformLocation(pr,'t'),P=gl.getUniformLocation(pr,'p');
let want=+(c.dataset.power||.6),pow=want,vis=true,raf=0;
const still=matchMedia('(prefers-reduced-motion:reduce)');
function size(){const k=Math.min(devicePixelRatio||1,1.5)*.75;c.width=Math.max(1,c.clientWidth*k|0);c.height=Math.max(1,c.clientHeight*k|0);gl.viewport(0,0,c.width,c.height)}
function draw(ms){pow+=(want-pow)*(still.matches?1:.05);gl.uniform2f(R,c.width,c.height);gl.uniform1f(T,still.matches?40:40+ms/1000);gl.uniform1f(P,pow);gl.drawArrays(gl.TRIANGLES,0,3)}
function loop(ms){raf=0;draw(ms);if(vis&&!document.hidden&&!still.matches)raf=requestAnimationFrame(loop)}
function kick(){if(!raf)raf=requestAnimationFrame(loop)}
window.setAurora=v=>{want=v;kick()};
new ResizeObserver(()=>{size();kick()}).observe(c);
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(c);
document.addEventListener('visibilitychange',kick);still.addEventListener('change',kick);
})();
