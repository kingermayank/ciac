// Signal scan shader, ported from the brand guidelines runtime (main.js). Only change: the sweep band position is a uniform.
export const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export const FS = `precision highp float;varying vec2 v;
uniform sampler2D uN,uF,uW;uniform vec2 uR,uNs,uFs,uWs,uM;uniform float uBx,uT,uMA,uMode,uG,uH,uBand,uStyle,uCell,uLayer;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float bl(sampler2D t,vec2 u,vec2 px){float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0&&j==0)?4.:(i==0||j==0)?2.:1.;s+=w*texture2D(t,u+vec2(float(i),float(j))*px).r;}return s/16.;}
vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}
vec3 ramp(float f){
 if(uMode<.5){vec3 a=c(11.,13.,16.),b=c(14.,59.,38.),d=c(31.,157.,85.),e=c(230.,244.,199.);
  if(f<.40)return mix(a,b,f/.40); if(f<.74)return mix(b,d,(f-.40)/.34); return mix(d,e,(f-.74)/.26);}
 vec3 a=c(243.,243.,240.),b=c(230.,244.,199.),d=c(31.,157.,85.),e=c(14.,59.,38.);
 if(f<.34)return mix(a,b,f/.34); if(f<.72)return mix(b,d,(f-.34)/.38); return mix(d,e,(f-.72)/.28);}
float gNear,gHalo;
float heat(vec2 u){
 float asp=uR.x/uR.y; vec2 q=vec2(u.x*asp,u.y);
 float near=bl(uN,u,1.4/uNs); float far=bl(uF,u,1.5/uFs); float vfar=bl(uF,u,5./uFs);
 float amb=n2(q*2.2+vec2(uT*.03,-uT*.02))*.6+n2(q*5.3-vec2(uT*.025,uT*.04))*.4;
 float rim=clamp(near-far*.85,0.,1.)*1.9; float wide=bl(uW,u,1.2/uWs); gNear=near; gHalo=wide;
 vec2 m=vec2(uM.x*asp,uM.y); float d=distance(q,m); float glow=exp(-d*d/.045)*uMA;
 float bx=uBx; float band=exp(-pow((u.x-bx-(u.y-.5)*.25)*7.,2.))*uBand;
 return .02+.11*uH*amb+.30*vfar+.17*wide-.06*near+.78*rim+(.30*glow+.16*band)*(.35+far*1.4)+.10*glow*uH;}
void main(){
 vec2 u=vec2(v.x,1.-v.y); float f=heat(u); float nearv=gNear,halo=gHalo;
 float gr=h(gl_FragCoord.xy*1.37+fract(uT*3.))-.5;
 if(uStyle<.5){
  f+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*uG*2.;
  gl_FragColor=vec4(ramp(clamp(f,0.,1.))*(1.+gr*.07),1.); return;}
 vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
 const float s=.70710678; mat2 R=mat2(s,-s,s,s); mat2 Ri=mat2(s,s,-s,s);
 vec2 g=R*px/uCell; vec2 id=floor(g); vec2 cc=fract(g)-.5;
 float fc=clamp(heat((Ri*((id+.5)*uCell))/uR),0.,1.);
 float r=.53*sqrt(pow(clamp((fc-.022)/.74,0.,1.),.85));
 float aa=1.1/uCell; float dotm=1.-smoothstep(r-aa,r+aa,max(abs(cc.x),abs(cc.y)));
 vec3 bg=ramp(clamp(f*.40,0.,1.)); vec3 fg=ramp(clamp(fc*1.04+.19,0.,1.));
 if(uLayer>1.5)bg=ramp(0.);
 vec3 col=(uLayer>.5&&uLayer<1.5)?ramp(clamp(f*.62,0.,1.)):mix(bg,fg,dotm);
#ifdef ISO
 if(uLayer<1.5){float w=fwidth(halo)*.8+1e-5; float iso=0.;
  iso=max(iso,1.-smoothstep(.5,1.,abs(halo-.52)/w));
  iso=max(iso,(1.-smoothstep(.5,1.,abs(halo-.30)/w))*.85);
  iso=max(iso,(1.-smoothstep(.5,1.,abs(halo-.14)/w))*.7);
  iso=max(iso,(1.-smoothstep(.5,1.,abs(halo-.045)/w))*.55);
  float off=1.-smoothstep(.02,.25,nearv);
  col=mix(col,ramp(.93),iso*off*(uLayer>.5?.6:.34));}
#endif
 gl_FragColor=vec4(col*(1.+gr*(.025+uG*.55)),1.);}`;
