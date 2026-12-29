import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const canvas=document.querySelector('canvas'),footer=document.querySelector('footer');
const s=new T.Scene,c=new T.OrthographicCamera(-1,1,1,-1,.01,100),r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});c.position.z=10;
function size(){let a=innerWidth/innerHeight;c.left=-a;c.right=a;c.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,a<1?1.2:1.7));r.setSize(innerWidth,innerHeight)}size();addEventListener('resize',size);
const heads=[],rocks=[];
function finish(){
return new T.ShaderMaterial({uniforms:{angle:{value:0},brightness:{value:1}},vertexShader:`
varying vec3 local;varying float fade;varying vec3 N;void main(){local=position;fade=1.-smoothstep(.64,1.04,-position.z);N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 local;varying float fade;varying vec3 N;uniform float angle;uniform float brightness;
float spot(vec3 n,vec3 d,float power){return pow(max(0.,dot(n,normalize(d))),power);}
void main(){
vec3 n=normalize(N);float a=angle;n.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xy;
vec3 col=vec3(.031,.032,.056);
col+=vec3(.005,.52,.57)*spot(n,vec3(-.65,.74,.22),3.8);
col+=vec3(.00,.33,.41)*spot(n,vec3(.34,-.66,.65),5.);
col+=vec3(.01,.48,.51)*spot(n,vec3(-.28,.48,.8),13.);
col+=(1.-smoothstep(.1,.4,-local.z)*.83)*vec3(.91,.58,.034)*spot(n,vec3(.96,.27,.18),12.);
col+=vec3(1.,.47,.44)*spot(n,vec3(-.74,-.70,.32),11.);
col+=vec3(.22,.56,.51)*spot(n,vec3(-1.,.05,.07),15.);
float bust=smoothstep(.08,.26,abs(local.x));
vec2 uv=local.yz;
float cheek=exp(-100.*dot(uv-vec2(.18,.23),uv-vec2(.18,.23)));
float jaw=exp(-630.*dot(uv-vec2(.187,.01),uv-vec2(.187,.01)));
float rim=exp(-90.*dot(uv-vec2(.43,-.26),uv-vec2(.43,-.26)));
col+=bust*(vec3(.0,.49,.52)*cheek+vec3(.77,.44,.018)*jaw+vec3(.98,.28,.28)*rim);
float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
gl_FragColor=vec4(mix(vec3(.035,.031,.051),col*brightness+(grain-.5)*(.013+.06*col.g),fade),1.);
}`})}
for(let i=0;i<4;i++){
let g=new T.TorusGeometry(.21,.112,48,96),v=g.attributes.position;
for(let j=0;j<v.count;j++){let x=v.getX(j),y=v.getY(j),z=v.getZ(j),u=Math.atan2(y,x),d=1+.2*Math.sin(3*u+i)+.11*Math.cos(u*2);v.setXYZ(j,x*d,y*d*.95,z+.105*Math.sin(2*u+i))}g.computeVertexNormals();
let m=new T.Mesh(g,finish());m.material.uniforms.brightness.value=i===3?.44:1;rocks.push(m);s.add(m)}
new GLTFLoader().load('head.glb',g=>{let mesh;g.scene.traverse(o=>{if(o.isMesh)mesh=o});let geo=mesh.geometry.center();geo.scale(.171,.183,.171);
let v=geo.attributes.position,idx=geo.index.array,edges=Array.from({length:v.count},()=>new Set());
for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){let x=idx[j+k],y=idx[j+(k+1)%3];edges[x].add(y);edges[y].add(x)}
for(let pass=0;pass<9;pass++){let copy=v.array.slice();edges.forEach((set,j)=>{if(set.size<4)return;for(let k=0;k<3;k++){let sum=0;set.forEach(n=>sum+=copy[3*n+k]);v.array[3*j+k]=.52*copy[3*j+k]+.48*sum/set.size}})}
for(let q=0;q<v.count;q++){let y=v.getY(q),d=Math.max(0,-y-.14),bend=T.MathUtils.smoothstep(d,0,.52);let z=v.getZ(q),u=T.MathUtils.smoothstep(-y,.12,.66),a=u*1.48;let Y=y+.34*u-(z+.1)*Math.sin(a)*1.63+.08*Math.sin(u*3.14159),Z=(z+.08)*Math.cos(a)-.08-.94*u;let throat=Math.exp(-15*(Z+.41)**2)*T.MathUtils.smoothstep(-Y,.12,.27);v.setY(q,Y+throat*(Y+.32)*.45+.112*T.MathUtils.smoothstep(-y,.12,.36)*Math.exp(-10*(Z+.43)**2)*T.MathUtils.smoothstep(-Z,.09,.35)*(1-T.MathUtils.smoothstep(-Y,.16,.4)));v.setZ(q,Z)}geo.computeVertexNormals();
for(let i of [-1,1]){let h=new T.Mesh(geo,finish());heads.push(h);s.add(h)}document.body.classList.add('ready')});
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let p=scrollY/innerHeight,last=0,arrival;const sides=words.querySelectorAll("b");
function draw(time){
let target=scrollY/innerHeight,dt=Math.min(90,time-last);last=time;
p+= (target-p)*(still||Math.abs(target-p)>1.5?1:1-Math.exp(-dt/75));
let t=still?0:time*.00045,a=c.right,f=footer.getBoundingClientRect().top/innerHeight,foot=f<1,k=Math.min(1,a*.97+.14);
if(!foot&&p>2.05){canvas.style.opacity=0;hero.style.opacity=words.style.opacity=disc.style.opacity=about.style.opacity=0;return}
if(!foot)arrival=undefined;else arrival??=time;let turn=smooth(p,.04,.59),zoom=smooth(p,.53,1.05),open=smooth(p,1.49,1.99),spin=foot?-1.81-f*1.42+(still?0:(time-arrival)*.00034):0;
let opacity=foot?1:1-smooth(p,.65,.99);
canvas.style.opacity=opacity;
hero.style.opacity=1-smooth(p,0,.3);
disc.style.transform='scale('+(smooth(p,.19,.68)*.185+.815*smooth(p,.56,1.06)+open*2.7+smooth(p,1.77,2)*3)+')';
disc.style.maskImage='radial-gradient(circle,transparent '+smooth(p,1.66,1.97)*70+'%,black '+(smooth(p,1.66,1.97)*70+.12)+'%)';
disc.style.opacity=(.78+.22*smooth(p,.84,1.05))*(1-smooth(p,1.94,2));
words.style.opacity=smooth(p,.83,1.06)*(1-smooth(p,1.79,1.96));for(let el of sides)el.style.opacity=1-smooth(p,1.41,1.73);disc.style.setProperty("--lines",1-smooth(p,1.35,1.6));
about.style.opacity=smooth(p,.36,.66)*(1-smooth(p,1.4,1.68));
if(!opacity)return;
heads.forEach((h,j)=>{
let i=j*2-1,angle=(j?Math.PI:0)+spin,scale=k*(foot?.81:1.04+turn*.17+zoom*2.95),x=foot?-.548:-.23+turn*.64+zoom*.86,y=foot?.02:(1-turn)*(.979-.006*Math.cos(t))-.014*turn;
h.position.set(i*(x*k*Math.cos(spin)-y*Math.sin(spin)),i*(x*k*Math.sin(spin)+y*Math.cos(spin))-(foot?f*2:0),0);
h.rotation.set(.02,1.47+.033*Math.sin(t)+.025*turn,Math.PI/2+angle-.045+.065*turn,'ZXY');
h.material.uniforms.angle.value=angle+.08*Math.sin(t);h.scale.set(scale,scale*1.1,scale)});
rocks.forEach((m,j)=>{m.visible=!foot&&a>.8&&j!==2&&turn<.9;let side=j%2?1:-1;m.position.set(side*a*(j===0||j===1?1.01:.78)+.09*Math.sin(t+j),(j%2?-.32:.32)*(j<2?1:-1)+.06*Math.sin(t+j),0);m.rotation.set(.48*Math.sin(t+j),.46*Math.cos(t+j),j+t*.31);m.material.uniforms.angle.value=j*2.4;m.scale.setScalar((j<2?1:.64)*(1-turn))});r.render(s,c)}
r.setAnimationLoop(draw)








