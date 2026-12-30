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
 vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;
 float steep=1.-N.z;
 int flags=int(round(cell(p+.5).g*255.));
 int id=flags%16;
 if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;
 float f=fb(p*.47+z*.026),dust=noise(p*4.5),broad=fb(p*.062);
 vec3 base=mix(vec3(.112,.113,.14),vec3(.35,.355,.39),f*.77+broad*.23);
 base*=.68+.6*dust;
 base*=vec3(.55,.55,.59)*(.42+1.05*broad);
 if(id==3)base*=vec3(1.06,.78,.52);
 if(id==4)base*=vec3(1.,.66,1.26);
 if(id==10||id==12)base*=.75;
 base+=vec3(.056,.056,.056)*smoothstep(3.,24.,z);
 vec2 v=vec2(p.x+p.y*.57+f*.71,z*.32+f*.47+.27*sin(p.x*.34));
 float cuts=fb(v*vec2(.77,1.25));
 float stratum=fract(v.y+.36*cuts);
 float vertical=abs(fract((p.x*.83+p.y*.51+cuts*.82)*.38)-.5);
 vec3 rock=mix(vec3(.058,.052,.068),vec3(.36,.37,.42),smoothstep(.21,.79,cuts));
 rock*=.74+.5*dust;
 rock*=.56+.44*smoothstep(.02,.15,stratum);
 rock*=.52+.48*smoothstep(.005,.06,vertical);
 rock+=vec3(.088,.088,.098)*smoothstep(.89,.99,stratum);
 rock*=.74+smoothstep(.16,.74,fb(vec2(p.x*.36+p.y*.25,z*.048)))*.65;
 rock*=.6+.56*smoothstep(1.,36.,z);
 float cliffs=smoothstep(.16,.54,steep);
 
 base=mix(base,rock,cliffs);
 vec3 L=normalize(vec3(-1.,-.61,.53));
 float light=.25+1.10*max(0.,dot(N,L))+.16*max(0.,dot(N,normalize(vec3(.7,.5,-.24))));
 vec3 col=base*vec3(.95,1.,1.08)*light*shadow;
 col+=cliffs*vec3(.037,.042,.054)*smoothstep(0.,40.,z);
 if(id==5){
  float fire=fb(p*vec2(.62,.26));
  col=mix(vec3(.31,.026,.014),vec3(1.,.234,.025),smoothstep(.22,.48,fire));
  col+=vec3(.65,.56,.14)*smoothstep(.51,.71,fire);
 }
 if(id==6||id==11)col=mix(vec3(.11,.16,.04),vec3(.73,.97,.055),smoothstep(.25,.77,f))*(id==11?.52:1.);
 if(id==7)col=vec3(.36,.32,.29)*(.64+.31*dust);
#ifndef LITE
 for(int i=0;i<6;i++){
  float a=float(i)*1.047;
  int q=int(round(cell(p+vec2(cos(a),sin(a))*4.).g*255.))%16;
  if(q==5)col+=vec3(.07,.018,.002);
  if(q==6)col+=vec3(.021,.027,.003);
  
 }
#endif
 if(id==5){
    float crust=fb(p*vec2(.23,.16)+.38*f);
    float fissure=1.-smoothstep(.006,.049,abs(crust-.48));
    col*=vec3(.9,.56,.52)*(.37+.7*smoothstep(.35,.59,crust));
    col+=vec3(.85,.43,.064)*fissure;
  }
  if(id==6||id==11)col*=vec3(.66,.68,.72)*(.44+.84*broad);
  float ash=id==3?0.:float(flags/16)/15.;
  col+=vec3(.43,.112,.017)*ash*(f+.17);
  col+=vec3(.064,.069,.079)*smoothstep(.59,.78,f)*smoothstep(.37,.74,broad);
  col+=vec3(.045,.047,.055)*smoothstep(.36,.54,broad)*(1.-smoothstep(.58,.75,broad))*exp(-max(z,0.)*.15);
 if(steep>.2){
   float line=fb(vec2((p.x+p.y)*.29,z*.056));
   col*=.72+.62*line;
   col+=vec3(.07,.067,.062)*smoothstep(.62,.74,line);
 }
 float alt=smoothstep(2.,24.,z);
 float key=max(0.,dot(N,L));
 float edge=0.,sunrim=0.,foot=0.,ridge=0.;
#ifdef LITE
#define JSTEP 2
#else
#define JSTEP 1
#endif
 for(int j=0;j<8;j+=JSTEP){
  float a=float(j)*.785398;
  vec2 dir=vec2(cos(a),sin(a));
  float drop=z-ht(p+dir*4.);
  edge+=smoothstep(.85,5.,drop);
  ridge+=smoothstep(.6,2.8,z-ht(p+dir*2.35))*(.6+.4*dot(dir,vec2(-.85,-.52)));
  sunrim+=smoothstep(.35,4.,drop)*max(0.,dot(dir,vec2(-.85,-.52)));
  foot+=smoothstep(3.,10.,-drop);
 }
 edge*=float(JSTEP);ridge*=float(JSTEP);sunrim*=float(JSTEP);foot*=float(JSTEP);
 float top=smoothstep(7.,16.,z)*(1.-smoothstep(.08,.37,steep));
 if(id!=5 && id!=6 && id!=11){
   col*=mix(vec3(.60,.62,.69),vec3(.78,.82,.89),alt);
   col+=vec3(.09,.096,.11)*top*(.4+.6*shadow)*(.5+f);
   col+=vec3(.086,.10,.128)*(.26*edge+.76*sunrim)*(.27+.73*key)*(.54+.74*dust)*smoothstep(1.,12.,z);
   col*=1.-min(.51,foot*.12);
   col+=vec3(.126,.137,.161)*min(ridge,2.)*top*(.36+.9*dust);
   col+=vec3(.037,.038,.05)*cliffs*smoothstep(1.,10.,z);
   if(z>4. && steep>.24){
    float ledge=fract(z*.215+.21*cuts+.26*broad);
    col*=.8+.23*smoothstep(.1,.38,ledge);
    col+=vec3(.065,.07,.085)*smoothstep(.86,.99,ledge)*(.37+.68*key);
   }
   if(id==3){
     float dep=float(flags/16);
     col=mix(col,sludge(p,dep,shadow,dust),smoothstep(.26,1.74,dep+f-.4));
   }
 }else col*=id==5?vec3(.83,.69,.6):vec3(.58,.62,.65);
 float mist=clamp((fb(p*vec2(.023,.06)+broad*.45)-.46)*1.11,0.,.35)*exp(-max(z,0.)*.095);
 col+=vec3(.12,.16,.21)*mist*(.52+.48*shadow);
 col*=.75+.32*smoothstep(.29,.71,fb(p*.033));
#ifndef BAKE
 col=tonef(col);
 if(tact30>.5){
  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);
  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);
  if(id==7)col+=vec3(.43,.24,.0);
  vec2 delta30=max(fwidth(p),vec2(.001));
  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;
  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));
  col+=grid30*vec3(.05,.16,.19);
 }
#endif
#ifndef BAKE
 col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));
#endif
#ifdef BAKE
 gl_FragColor=vec4(clamp(col,vec3(0.),vec3(1.)),1.);
#else
 col=max(col,vec3(0.));
 vec3 lo=col/12.92,hi=pow((col+.055)/1.055,vec3(2.4));
 gl_FragColor=vec4(mix(lo,hi,step(vec3(.04045),col)),1.);
 #include <colorspace_fragment>
#endif
}
