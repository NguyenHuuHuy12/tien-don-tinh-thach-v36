uniform sampler2D terrain,grain,art;
uniform vec3 Vdir;
uniform vec2 res;
uniform float tact30;
uniform vec2 tone;
vec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}
vec4 cell(vec2 p){
 ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));
 return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);
}
float ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}
vec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
varying vec3 vW;
varying float vM;
varying float vType;
varying float shadow;
float noise(vec2 p){return textureLod(grain,p/256.,0.).r;}
#ifdef LITE
float fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}
#else
float fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}
#endif
float mudShape(vec2 q){
 vec2 w=vec2(fb(q*.24),fb(q*.31+17.));
 vec2 a=q+3.8*w;
 float ridge=abs(fb(a*.64)-.5);
 return .64*fb(a*.156)+.24*fb(a*.43)+.12*fb(q*2.2)+.21*ridge;
}
vec3 sludge(vec2 p, float dep, float shade, float grainy){
 vec2 q=p*vec2(.83,1.15);
 float v=mudShape(q)-.013+.13*exp(-dep*.75);
 vec2 coord=q*.41;vec2 tile=floor(coord);
 vec2 center=.25+.5*textureLod(grain,(tile+.5)/256.,0.).gb;
 vec2 uv=fract(coord)-center;uv.y*=.8+noise(tile+6.);uv+=.035*(grainy-.5);
 float diam=.069+.134*noise(tile+vec2(.5));
 float ratio=length(uv)/diam;
 float ring=exp(-pow(abs(ratio-1.)*5.,2.));
 float hollow=1.-smoothstep(.37,1.,ratio);
 float pit=step(.876,noise(tile+vec2(.5,48.5)));
 vec2 d=vec2(.095,0.);
 vec2 grad=(vec2(mudShape(q+d),mudShape(q+d.yx))-v);
 float wet=1.-smoothstep(.466,.502,v);
 float lip=1.-smoothstep(.001,.015,abs(v-.49));
 vec3 N=normalize(vec3(-grad*(1.-wet)*13.,1.));
 vec3 L=normalize(vec3(-.82,-.53,.67));
 vec3 V=Vdir;
 vec3 H=normalize(L+V);
 float diffuse=max(.04,dot(N,L));
 float spec=pow(max(0.,dot(N,H)),32.);
 float gloss=pow(max(0.,dot(N,H)),7.);
 vec3 soil=mix(vec3(.055,.036,.032),vec3(.31,.202,.142),smoothstep(.46,.64,v));
 soil*= (.37+.8*diffuse)*(.77+.32*grainy);
 soil+=vec3(.29,.27,.24)*(spec*1.7+.46*gloss)*(1.-smoothstep(.48,.64,v));
 float streaks=fb(q*vec2(.64,3.6)+v*3.);
 float reflection=smoothstep(.27,.65,fb(q*.24+streaks*.64));
 vec3 puddle=mix(vec3(.075,.055,.047),vec3(.27,.29,.32),reflection*(.63+streaks*.41));
 puddle+=vec3(.29,.29,.28)*pow(streaks,5.);
 vec3 col=mix(soil,puddle,wet)+vec3(.19,.162,.131)*lip*(.2+diffuse);
 float trace=dot(uv/max(.001,length(uv)),vec2(-.66,-.74));
 col+=wet*vec3(.31,.34,.4)*smoothstep(.64,.81,streaks)*(.32+reflection);
 col*=1.-pit*hollow*.68;
 col+=pit*ring*(.14+.18*trace)*vec3(.98,.81,.66);
 col+=vec3(.12,.088,.065)*smoothstep(.57,.71,grainy)*lip;
 return col*(.52+.53*shade);
}

void main(){
 int typeID=int(vType+.5);vec2 UV=vec2(vM,1.);
 vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;

  float m=UV.x;
  vec3 L=normalize(vec3(-.62,-.24,.68));
  float v=.24+.94*max(dot(N,L),0.)+.17*max(dot(N,vec3(.2,.63,.64)),0.);
  float dust=fb(p*.86+z*.36);
  vec3 c=vec3(.30,.32,.36)*m*v*(.25+1.5*dust)*(.70+.42*shadow);
  c*=.48+.59*smoothstep(-.65,3.9,z-ht(p));
  if(typeID<3){
   float block=abs(fract(z*1.68+.03*dust)-.5);
   c*=.72+.28*smoothstep(.02,.14,.5-block);
   c+=vec3(.5,.114,.018)*exp(-abs(z-1.)*.57)*max(dust-.4,0.)*2.;
   if(m>2.)c=vec3(1.,.36,.038);
  }else{
   c*=.68+.43*smoothstep(2.,16.,z);
   c*=.64+.63*noise(p*2.+z);
   c+=vec3(.033,.039,.052)*smoothstep(7.,20.,z);
  }
  gl_FragColor=vec4(toLin(tonef(c*vec3(.81,.80,.87))),1.);
  #include <colorspace_fragment>
}
