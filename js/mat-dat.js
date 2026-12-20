// Bản đồ V33 trong game: giải mã dữ liệu, mặt đất, hình dán và khối đá 3D.
// Được nạp trước game.js. Hàm chính: __V36.ground(THREE, data, map, noise, tactical) -> {group, dispose, reset, ensure, refresh}
(function () {
  'use strict';
  const SH = {"fragBaked": "uniform sampler2D terrain,tile;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying vec2 vUvB;\nvoid main(){\n vec3 col=tonef(texture(tile,vUvB).rgb);\n if(tact30>.5){\n  vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;\n  vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n  float steep=1.-N.z;\n  int id=int(round(cell(p+.5).g*255.))%16;\n  if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;\n  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);\n  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);\n  if(id==7)col+=vec3(.43,.24,.0);\n  vec2 delta30=max(fwidth(p),vec2(.001));\n  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;\n  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));\n  col+=grid30*vec3(.05,.16,.19);\n }\n col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));\n gl_FragColor=vec4(toLin(col),1.);\n #include <colorspace_fragment>\n}\n", "vertBaked": "uniform sampler2D terrain;\nuniform vec4 rect;\nuniform vec2 sc;\nvarying vec3 vW;\nvarying vec2 vUvB;\nvoid main(){\n vW=position;\n vUvB=vec2((position.x-rect.x)/rect.z,(position.y*sc.y-position.z*sc.x-rect.y)/rect.w);\n gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);\n}\n", "fragTerrain": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying float shadow;\nfloat noise(vec2 p){return textureLod(grain,p/256.,0.).r;}\n#ifdef LITE\nfloat fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}\n#else\nfloat fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}\n#endif\nfloat mudShape(vec2 q){\n vec2 w=vec2(fb(q*.24),fb(q*.31+17.));\n vec2 a=q+3.8*w;\n float ridge=abs(fb(a*.64)-.5);\n return .64*fb(a*.156)+.24*fb(a*.43)+.12*fb(q*2.2)+.21*ridge;\n}\nvec3 sludge(vec2 p, float dep, float shade, float grainy){\n vec2 q=p*vec2(.83,1.15);\n float v=mudShape(q)-.013+.13*exp(-dep*.75);\n vec2 coord=q*.41;vec2 tile=floor(coord);\n vec2 center=.25+.5*textureLod(grain,(tile+.5)/256.,0.).gb;\n vec2 uv=fract(coord)-center;uv.y*=.8+noise(tile+6.);uv+=.035*(grainy-.5);\n float diam=.069+.134*noise(tile+vec2(.5));\n float ratio=length(uv)/diam;\n float ring=exp(-pow(abs(ratio-1.)*5.,2.));\n float hollow=1.-smoothstep(.37,1.,ratio);\n float pit=step(.876,noise(tile+vec2(.5,48.5)));\n vec2 d=vec2(.095,0.);\n vec2 grad=(vec2(mudShape(q+d),mudShape(q+d.yx))-v);\n float wet=1.-smoothstep(.466,.502,v);\n float lip=1.-smoothstep(.001,.015,abs(v-.49));\n vec3 N=normalize(vec3(-grad*(1.-wet)*13.,1.));\n vec3 L=normalize(vec3(-.82,-.53,.67));\n vec3 V=Vdir;\n vec3 H=normalize(L+V);\n float diffuse=max(.04,dot(N,L));\n float spec=pow(max(0.,dot(N,H)),32.);\n float gloss=pow(max(0.,dot(N,H)),7.);\n vec3 soil=mix(vec3(.055,.036,.032),vec3(.31,.202,.142),smoothstep(.46,.64,v));\n soil*= (.37+.8*diffuse)*(.77+.32*grainy);\n soil+=vec3(.29,.27,.24)*(spec*1.7+.46*gloss)*(1.-smoothstep(.48,.64,v));\n float streaks=fb(q*vec2(.64,3.6)+v*3.);\n float reflection=smoothstep(.27,.65,fb(q*.24+streaks*.64));\n vec3 puddle=mix(vec3(.075,.055,.047),vec3(.27,.29,.32),reflection*(.63+streaks*.41));\n puddle+=vec3(.29,.29,.28)*pow(streaks,5.);\n vec3 col=mix(soil,puddle,wet)+vec3(.19,.162,.131)*lip*(.2+diffuse);\n float trace=dot(uv/max(.001,length(uv)),vec2(-.66,-.74));\n col+=wet*vec3(.31,.34,.4)*smoothstep(.64,.81,streaks)*(.32+reflection);\n col*=1.-pit*hollow*.68;\n col+=pit*ring*(.14+.18*trace)*vec3(.98,.81,.66);\n col+=vec3(.12,.088,.065)*smoothstep(.57,.71,grainy)*lip;\n return col*(.52+.53*shade);\n}\n\nvoid main(){\n vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;\n vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n float steep=1.-N.z;\n int flags=int(round(cell(p+.5).g*255.));\n int id=flags%16;\n if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;\n float f=fb(p*.47+z*.026),dust=noise(p*4.5),broad=fb(p*.062);\n vec3 base=mix(vec3(.112,.113,.14),vec3(.35,.355,.39),f*.77+broad*.23);\n base*=.68+.6*dust;\n base*=vec3(.55,.55,.59)*(.42+1.05*broad);\n if(id==3)base*=vec3(1.06,.78,.52);\n if(id==4)base*=vec3(1.,.66,1.26);\n if(id==10||id==12)base*=.75;\n base+=vec3(.056,.056,.056)*smoothstep(3.,24.,z);\n vec2 v=vec2(p.x+p.y*.57+f*.71,z*.32+f*.47+.27*sin(p.x*.34));\n float cuts=fb(v*vec2(.77,1.25));\n float stratum=fract(v.y+.36*cuts);\n float vertical=abs(fract((p.x*.83+p.y*.51+cuts*.82)*.38)-.5);\n vec3 rock=mix(vec3(.058,.052,.068),vec3(.36,.37,.42),smoothstep(.21,.79,cuts));\n rock*=.74+.5*dust;\n rock*=.56+.44*smoothstep(.02,.15,stratum);\n rock*=.52+.48*smoothstep(.005,.06,vertical);\n rock+=vec3(.088,.088,.098)*smoothstep(.89,.99,stratum);\n rock*=.74+smoothstep(.16,.74,fb(vec2(p.x*.36+p.y*.25,z*.048)))*.65;\n rock*=.6+.56*smoothstep(1.,36.,z);\n float cliffs=smoothstep(.16,.54,steep);\n \n base=mix(base,rock,cliffs);\n vec3 L=normalize(vec3(-1.,-.61,.53));\n float light=.25+1.10*max(0.,dot(N,L))+.16*max(0.,dot(N,normalize(vec3(.7,.5,-.24))));\n vec3 col=base*vec3(.95,1.,1.08)*light*shadow;\n col+=cliffs*vec3(.037,.042,.054)*smoothstep(0.,40.,z);\n if(id==5){\n  float fire=fb(p*vec2(.62,.26));\n  col=mix(vec3(.31,.026,.014),vec3(1.,.234,.025),smoothstep(.22,.48,fire));\n  col+=vec3(.65,.56,.14)*smoothstep(.51,.71,fire);\n }\n if(id==6||id==11)col=mix(vec3(.11,.16,.04),vec3(.73,.97,.055),smoothstep(.25,.77,f))*(id==11?.52:1.);\n if(id==7)col=vec3(.36,.32,.29)*(.64+.31*dust);\n#ifndef LITE\n for(int i=0;i<6;i++){\n  float a=float(i)*1.047;\n  int q=int(round(cell(p+vec2(cos(a),sin(a))*4.).g*255.))%16;\n  if(q==5)col+=vec3(.07,.018,.002);\n  if(q==6)col+=vec3(.021,.027,.003);\n  \n }\n#endif\n if(id==5){\n    float crust=fb(p*vec2(.23,.16)+.38*f);\n    float fissure=1.-smoothstep(.006,.049,abs(crust-.48));\n    col*=vec3(.9,.56,.52)*(.37+.7*smoothstep(.35,.59,crust));\n    col+=vec3(.85,.43,.064)*fissure;\n  }\n  if(id==6||id==11)col*=vec3(.66,.68,.72)*(.44+.84*broad);\n  float ash=id==3?0.:float(flags/16)/15.;\n  col+=vec3(.43,.112,.017)*ash*(f+.17);\n  col+=vec3(.064,.069,.079)*smoothstep(.59,.78,f)*smoothstep(.37,.74,broad);\n  col+=vec3(.045,.047,.055)*smoothstep(.36,.54,broad)*(1.-smoothstep(.58,.75,broad))*exp(-max(z,0.)*.15);\n if(steep>.2){\n   float line=fb(vec2((p.x+p.y)*.29,z*.056));\n   col*=.72+.62*line;\n   col+=vec3(.07,.067,.062)*smoothstep(.62,.74,line);\n }\n float alt=smoothstep(2.,24.,z);\n float key=max(0.,dot(N,L));\n float edge=0.,sunrim=0.,foot=0.,ridge=0.;\n#ifdef LITE\n#define JSTEP 2\n#else\n#define JSTEP 1\n#endif\n for(int j=0;j<8;j+=JSTEP){\n  float a=float(j)*.785398;\n  vec2 dir=vec2(cos(a),sin(a));\n  float drop=z-ht(p+dir*4.);\n  edge+=smoothstep(.85,5.,drop);\n  ridge+=smoothstep(.6,2.8,z-ht(p+dir*2.35))*(.6+.4*dot(dir,vec2(-.85,-.52)));\n  sunrim+=smoothstep(.35,4.,drop)*max(0.,dot(dir,vec2(-.85,-.52)));\n  foot+=smoothstep(3.,10.,-drop);\n }\n edge*=float(JSTEP);ridge*=float(JSTEP);sunrim*=float(JSTEP);foot*=float(JSTEP);\n float top=smoothstep(7.,16.,z)*(1.-smoothstep(.08,.37,steep));\n if(id!=5 && id!=6 && id!=11){\n   col*=mix(vec3(.60,.62,.69),vec3(.78,.82,.89),alt);\n   col+=vec3(.09,.096,.11)*top*(.4+.6*shadow)*(.5+f);\n   col+=vec3(.086,.10,.128)*(.26*edge+.76*sunrim)*(.27+.73*key)*(.54+.74*dust)*smoothstep(1.,12.,z);\n   col*=1.-min(.51,foot*.12);\n   col+=vec3(.126,.137,.161)*min(ridge,2.)*top*(.36+.9*dust);\n   col+=vec3(.037,.038,.05)*cliffs*smoothstep(1.,10.,z);\n   if(z>4. && steep>.24){\n    float ledge=fract(z*.215+.21*cuts+.26*broad);\n    col*=.8+.23*smoothstep(.1,.38,ledge);\n    col+=vec3(.065,.07,.085)*smoothstep(.86,.99,ledge)*(.37+.68*key);\n   }\n   if(id==3){\n     float dep=float(flags/16);\n     col=mix(col,sludge(p,dep,shadow,dust),smoothstep(.26,1.74,dep+f-.4));\n   }\n }else col*=id==5?vec3(.83,.69,.6):vec3(.58,.62,.65);\n float mist=clamp((fb(p*vec2(.023,.06)+broad*.45)-.46)*1.11,0.,.35)*exp(-max(z,0.)*.095);\n col+=vec3(.12,.16,.21)*mist*(.52+.48*shadow);\n col*=.75+.32*smoothstep(.29,.71,fb(p*.033));\n#ifndef BAKE\n col=tonef(col);\n if(tact30>.5){\n  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);\n  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);\n  if(id==7)col+=vec3(.43,.24,.0);\n  vec2 delta30=max(fwidth(p),vec2(.001));\n  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;\n  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));\n  col+=grid30*vec3(.05,.16,.19);\n }\n#endif\n#ifndef BAKE\n col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));\n#endif\n#ifdef BAKE\n gl_FragColor=vec4(clamp(col,vec3(0.),vec3(1.)),1.);\n#else\n col=max(col,vec3(0.));\n vec3 lo=col/12.92,hi=pow((col+.055)/1.055,vec3(2.4));\n gl_FragColor=vec4(mix(lo,hi,step(vec3(.04045),col)),1.);\n #include <colorspace_fragment>\n#endif\n}\n", "fragSprite": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec2 UV;\nvarying float vType;\nvarying float shadow;\nvoid main(){\n int typeID=int(vType+.5);\n vec2 uv=UV;\n\n  vec2 q=vec2(typeID%3,typeID/3);\n  if(typeID==5)uv.y=uv.y*.51+.204;\n  vec4 c=texture(art,(q+uv*.984+.008)/3.);\n  if(c.a<.41)discard;\n  gl_FragColor=vec4(toLin(tonef(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow))),1.);\n  #include <colorspace_fragment>\n}\n", "fragRock": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying float vM;\nvarying float vType;\nvarying float shadow;\nfloat noise(vec2 p){return textureLod(grain,p/256.,0.).r;}\n#ifdef LITE\nfloat fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}\n#else\nfloat fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}\n#endif\nfloat mudShape(vec2 q){\n vec2 w=vec2(fb(q*.24),fb(q*.31+17.));\n vec2 a=q+3.8*w;\n float ridge=abs(fb(a*.64)-.5);\n return .64*fb(a*.156)+.24*fb(a*.43)+.12*fb(q*2.2)+.21*ridge;\n}\nvec3 sludge(vec2 p, float dep, float shade, float grainy){\n vec2 q=p*vec2(.83,1.15);\n float v=mudShape(q)-.013+.13*exp(-dep*.75);\n vec2 coord=q*.41;vec2 tile=floor(coord);\n vec2 center=.25+.5*textureLod(grain,(tile+.5)/256.,0.).gb;\n vec2 uv=fract(coord)-center;uv.y*=.8+noise(tile+6.);uv+=.035*(grainy-.5);\n float diam=.069+.134*noise(tile+vec2(.5));\n float ratio=length(uv)/diam;\n float ring=exp(-pow(abs(ratio-1.)*5.,2.));\n float hollow=1.-smoothstep(.37,1.,ratio);\n float pit=step(.876,noise(tile+vec2(.5,48.5)));\n vec2 d=vec2(.095,0.);\n vec2 grad=(vec2(mudShape(q+d),mudShape(q+d.yx))-v);\n float wet=1.-smoothstep(.466,.502,v);\n float lip=1.-smoothstep(.001,.015,abs(v-.49));\n vec3 N=normalize(vec3(-grad*(1.-wet)*13.,1.));\n vec3 L=normalize(vec3(-.82,-.53,.67));\n vec3 V=Vdir;\n vec3 H=normalize(L+V);\n float diffuse=max(.04,dot(N,L));\n float spec=pow(max(0.,dot(N,H)),32.);\n float gloss=pow(max(0.,dot(N,H)),7.);\n vec3 soil=mix(vec3(.055,.036,.032),vec3(.31,.202,.142),smoothstep(.46,.64,v));\n soil*= (.37+.8*diffuse)*(.77+.32*grainy);\n soil+=vec3(.29,.27,.24)*(spec*1.7+.46*gloss)*(1.-smoothstep(.48,.64,v));\n float streaks=fb(q*vec2(.64,3.6)+v*3.);\n float reflection=smoothstep(.27,.65,fb(q*.24+streaks*.64));\n vec3 puddle=mix(vec3(.075,.055,.047),vec3(.27,.29,.32),reflection*(.63+streaks*.41));\n puddle+=vec3(.29,.29,.28)*pow(streaks,5.);\n vec3 col=mix(soil,puddle,wet)+vec3(.19,.162,.131)*lip*(.2+diffuse);\n float trace=dot(uv/max(.001,length(uv)),vec2(-.66,-.74));\n col+=wet*vec3(.31,.34,.4)*smoothstep(.64,.81,streaks)*(.32+reflection);\n col*=1.-pit*hollow*.68;\n col+=pit*ring*(.14+.18*trace)*vec3(.98,.81,.66);\n col+=vec3(.12,.088,.065)*smoothstep(.57,.71,grainy)*lip;\n return col*(.52+.53*shade);\n}\n\nvoid main(){\n int typeID=int(vType+.5);vec2 UV=vec2(vM,1.);\n vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;\n vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n\n  float m=UV.x;\n  vec3 L=normalize(vec3(-.62,-.24,.68));\n  float v=.24+.94*max(dot(N,L),0.)+.17*max(dot(N,vec3(.2,.63,.64)),0.);\n  float dust=fb(p*.86+z*.36);\n  vec3 c=vec3(.30,.32,.36)*m*v*(.25+1.5*dust)*(.70+.42*shadow);\n  c*=.48+.59*smoothstep(-.65,3.9,z-ht(p));\n  if(typeID<3){\n   float block=abs(fract(z*1.68+.03*dust)-.5);\n   c*=.72+.28*smoothstep(.02,.14,.5-block);\n   c+=vec3(.5,.114,.018)*exp(-abs(z-1.)*.57)*max(dust-.4,0.)*2.;\n   if(m>2.)c=vec3(1.,.36,.038);\n  }else{\n   c*=.68+.43*smoothstep(2.,16.,z);\n   c*=.64+.63*noise(p*2.+z);\n   c+=vec3(.033,.039,.052)*smoothstep(7.,20.,z);\n  }\n  gl_FragColor=vec4(toLin(tonef(c*vec3(.81,.80,.87))),1.);\n  #include <colorspace_fragment>\n}\n", "vertTerrain": "uniform sampler2D terrain;\nvarying vec3 vW;\nvarying float shadow;\nvoid main(){\n vW=position;\n ivec2 i=clamp(ivec2(floor(position.xz)),ivec2(0),ivec2(5399,599));\n shadow=texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);\n}\n", "vertSprite": "uniform sampler2D terrain;\nuniform vec2 sc;\nattribute vec4 item;\nattribute vec2 kind;\nattribute vec2 corner;\nvarying vec2 UV;\nvarying float vType;\nvarying float shadow;\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvoid main(){\n UV=corner;vType=kind.x;\n vec2 pt=item.xy;float h=ht(pt)+.25;\n float edge=UV.x-.5;\n if(kind.x>4.5&&kind.x<5.5){\n  pt+=vec2(edge*item.z,(UV.y-.5)*item.w);h=.86;\n }else{\n  pt.x+=item.z*edge;\n  pt.y+=item.w*(UV.y-.73)*sc.x;\n  h+=(.73-UV.y)*item.w*sc.y;\n }\n shadow=cell(pt).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(pt.x,h,pt.y,1.);\n}\n", "vertRock": "uniform sampler2D terrain;\nattribute vec4 item;\nattribute vec2 kind;\nattribute float aw;\nvarying vec3 vW;\nvarying float vM;\nvarying float vType;\nvarying float shadow;\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));\n return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvoid main(){\n float c=cos(kind.y),s=sin(kind.y);\n vec2 pt=item.xy+mat2(c,s,-s,c)*position.xy*item.z;\n float h=ht(item.xy)+position.z*item.z;\n vW=vec3(pt.x,h,pt.y);vM=aw;vType=kind.x;\n shadow=cell(pt).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);\n}\n"};
  const M = window.__MAP;
  const D = { ready: false };
  window.__MAPD = D;

  // ---- độ sáng mặt đất, đá và hình dán: thường / sáng / rất sáng ----
  const TONES = [[1, 1], [0.80, 1.10], [0.66, 1.16]], TONE_NAMES = ['thường', 'sáng', 'rất sáng'];
  let level = 1;
  try { const v = parseInt(localStorage.getItem('tdtt_gb'), 10); if (v >= 0 && v <= 2) level = v; } catch (e) {}
  const live = new Set();
  let btn = null;
  const paint = () => { if (btn) btn.textContent = 'Độ sáng đất: ' + TONE_NAMES[level]; };
  const setLevel = (v) => { level = v; for (const g of live) g.setTone(TONES[level]); paint(); };
  const perf = document.getElementById('perf');
  if (perf) {
    btn = document.createElement('button'); btn.id = 'gq';
    btn.onclick = () => { const v = (level + 1) % 3; try { localStorage.setItem('tdtt_gb', String(v)); } catch (e) {} setLevel(v); };
    perf.appendChild(btn); paint();
  }
  // góc nhìn cố định của game: 50 độ so với mặt đất, camera trực giao
  const SIN = Math.sin(50 * Math.PI / 180), COS = Math.cos(50 * Math.PI / 180);

  const b64 = (s) => { const t = atob(s), n = t.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = t.charCodeAt(i); return u; };
  const f32 = (s) => { const u = b64(s); return new Float32Array(u.buffer, 0, u.byteLength >> 2); };

  async function inflate(bytes) {
    const ds = new DecompressionStream('deflate');
    const w = ds.writable.getWriter(); w.write(bytes); w.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  window.__MAPREADY = (async () => {
    const W = 5400, H = 600, N = W * H;
    const planes = await inflate(b64(M.z));
    const Bp = planes.subarray(0, N), Gp = planes.subarray(N, 2 * N), Ap = planes.subarray(2 * N, 3 * N);
    const rgba = new Uint8Array(2700 * 1200 * 4);
    for (let z = 0; z < H; z++) {
      for (let x = 0; x < W; x++) {
        const k = z * W + x, ty = z + 600 * (x >= 2700 ? 1 : 0), tx = x >= 2700 ? x - 2700 : x, o = (ty * 2700 + tx) * 4;
        rgba[o + 1] = Gp[k]; rgba[o + 2] = Bp[k]; rgba[o + 3] = Ap[k];
      }
    }
    D.B = Bp; D.rgba = rgba;
    D.grain = b64(M.grain);
    const geo = f32(M.geo), objs = f32(M.objs);
    D.geo = geo; D.objs = objs;
    const img = new Image(); img.src = M.art; await img.decode(); D.art = img;
    D.ready = true;
  })();

  // độ cao ở ô (x,z): byte * 0.25 - 3
  const hAt = (x, z) => { x = x < 0 ? 0 : x > 5399 ? 5399 : x; z = z < 0 ? 0 : z > 599 ? 599 : z; return D.B[z * 5400 + x] * 0.25 - 3; };
  D.hAt = hAt;

  function makeGround(T, s, t, noise, tactical) {
    const W = s.w, H = s.h;
    const mk = (data, w, h, opts = {}) => {
      const tx = new T.DataTexture(data, w, h, T.RGBAFormat, T.UnsignedByteType);
      tx.magFilter = tx.minFilter = opts.linear ? T.LinearFilter : T.NearestFilter;
      if (opts.repeat) tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.generateMipmaps = false; tx.flipY = false; tx.unpackAlignment = 1; tx.needsUpdate = true; return tx;
    };
    const terrainTex = mk(D.rgba, 2700, 1200);
    const grainTex = mk(D.grain, 256, 256, { linear: true, repeat: true });
    const artTex = new T.Texture(D.art);
    artTex.flipY = false; artTex.generateMipmaps = true; artTex.minFilter = T.LinearMipmapLinearFilter; artTex.magFilter = T.LinearFilter; artTex.anisotropy = 4; artTex.needsUpdate = true;

    const shared = {
      terrain: { value: terrainTex }, grain: { value: grainTex }, art: { value: artTex },
      Vdir: { value: new T.Vector3(0, -0.6, 0.8) }, res: { value: new T.Vector2(1280, 720) }, tact30: { value: 0 },
      sc: { value: new T.Vector2(SIN, COS) }, tone: { value: new T.Vector2(TONES[level][0], TONES[level][1]) },
    };
    const mat = (vs, fs, extra = {}) => new T.ShaderMaterial({ uniforms: shared, vertexShader: vs, fragmentShader: fs, ...extra });
    const matGround = mat(SH.vertTerrain, SH.fragTerrain);                     // đầy đủ, tính từng điểm ảnh (dự phòng khi mảnh chưa tính sẵn)
    const matBake = mat(SH.vertTerrain, SH.fragTerrain, { defines: { BAKE: '' }, depthTest: false, depthWrite: false });
    const matSprite = mat(SH.vertSprite, SH.fragSprite, { side: T.DoubleSide });
    const matRock = mat(SH.vertRock, SH.fragRock, { side: T.DoubleSide, defines: { LITE: '' } });   // đá dùng nhiễu rút gọn cho nhẹ
    let tiltOK = true, forceLive = false;

    // cập nhật thông số theo camera trước khi vẽ
    const upd = (renderer, scene, camera) => {
      const e = camera.matrixWorld.elements;     // trục z của camera = hướng về phía camera
      const zx = e[8], zy = e[9], zz = e[10];
      shared.Vdir.value.set(zx, zz, zy);          // đổi sang (x, z, cao) như shader V33
      const si = Math.max(0.05, zy), co = Math.sqrt(Math.max(0, 1 - zy * zy));
      shared.sc.value.set(si, co);
      tiltOK = Math.abs(zy - SIN) < 0.004 && Math.abs(zz - COS) < 0.004 && !camera.isPerspectiveCamera;
      renderer.getDrawingBufferSize(shared.res.value);
      shared.tact30.value = tactical() ? 1 : 0;
    };

    const group = new T.Group();
    // nền tối dưới cùng (hố sâu bên ngoài bản đồ)
    const under = new T.Mesh(new T.PlaneGeometry(W + 900, H + 700), new T.MeshBasicMaterial({ color: 0x050810 }));
    under.rotation.x = -Math.PI / 2; under.position.set(W / 2, -8, H / 2); group.add(under);

    // ---- mặt đất theo mảnh 100x100 ô, 1 ô một đỉnh ----
    const CH = 100, SEG = 100, NV = (SEG + 1) * (SEG + 1);
    const tpl = new T.PlaneGeometry(CH, CH, SEG, SEG);
    const sharedIndex = tpl.index; tpl.dispose();
    const chunks = [];
    for (let z0 = 0; z0 < H; z0 += CH) for (let x0 = 0; x0 < W; x0 += CH) chunks.push({ mesh: null, x0, z0, dirty: true, used: 0, baked: false, stale: false, lastBake: 0, rt: null, mat: null, dens: 0, bytes: 0 });
    let terr = null, frame = 0, lastTilt = true;
    const fillRange = (c, k0, k1, j0, j1) => {
      const g = c.mesh.geometry, pos = g.attributes.position.array;
      for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
        const q = (j * (SEG + 1) + k) * 3, x = c.x0 + k, z = c.z0 + j;
        pos[q] = x; pos[q + 2] = z; pos[q + 1] = hAt(x, z) + (terr ? terr.dent(x, z) : 0);
      }
      g.attributes.position.needsUpdate = true;
    };
    const build = (c) => {
      if (!c.mesh) {
        const g = new T.BufferGeometry();
        g.setIndex(sharedIndex);
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(NV * 3), 3));
        c.mesh = new T.Mesh(g, matGround); c.mesh.frustumCulled = true; c.mesh.onBeforeRender = upd; group.add(c.mesh);
      }
      fillRange(c, 0, SEG, 0, SEG);
      c.mesh.geometry.computeBoundingSphere(); c.mesh.geometry.boundingSphere.radius += 30;
      c.dirty = false; c.baked = false; c.stale = false; c.mesh.material = matGround;
    };
    const drop = (c) => {
      if (c.mesh) { group.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; }
      if (c.rt) { c.rt.dispose(); c.rt = null; }
      if (c.mat) { c.mat.dispose(); c.mat = null; }
      c.dirty = true; c.baked = false; c.stale = false; c.dens = 0; c.bytes = 0;
    };

    // ---- tính sẵn mặt đất của mỗi mảnh thành ảnh, đúng góc nhìn của game ----
    // Camera game là trực giao và cố định góc, nên điểm (x, cao, z) luôn hiện ở (x, cao*cos50 - z*sin50) trên màn hình.
    // Ta vẽ mảnh đất (rộng thêm 1 ô mỗi phía) bằng cùng góc nhìn đó vào một ảnh, từ xa tới gần (không cần bộ nhớ chiều sâu),
    // rồi khi chơi chỉ dán lại ảnh theo cùng công thức. Vách đá, bóng, độ cao vẫn đúng như tính từng điểm ảnh.
    const NS = SEG + 2, NSV = (NS + 1) * (NS + 1);
    const bakeGeo = new T.BufferGeometry();
    {
      const idx = new Uint16Array(NS * NS * 6); let q = 0;
      for (let j = 0; j < NS; j++) for (let k = 0; k < NS; k++) {
        const a = k + (NS + 1) * j, b = k + (NS + 1) * (j + 1), c = (k + 1) + (NS + 1) * (j + 1), d = (k + 1) + (NS + 1) * j;
        idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = b; idx[q++] = c; idx[q++] = d;
      }
      bakeGeo.setIndex(new T.BufferAttribute(idx, 1));
      bakeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(NSV * 3), 3));
    }
    const bakeMesh = new T.Mesh(bakeGeo, matBake); bakeMesh.frustumCulled = false;
    const bakeScene = new T.Scene(); bakeScene.add(bakeMesh);
    const bakeCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    bakeCam.position.set(0, 1500 * SIN, 1500 * COS); bakeCam.lookAt(0, 0, 0); bakeCam.updateMatrixWorld(true);
    const rtOpts = { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true };
    let bakedCount = 0, bakeTotal = 0;
    const szTmp = new T.Vector2();
    const bake = (c, renderer, TEX) => {
      if (self.dbg) self.dbg.push([c.x0, c.z0, c.baked ? 1 : 0, c.stale ? 1 : 0, c.dens, TEX]);
      const pos = bakeGeo.attributes.position.array;
      let hmin = 1e9, hmax = -1e9;
      for (let j = 0; j <= NS; j++) for (let k = 0; k <= NS; k++) {
        const x = c.x0 - 1 + k, z = c.z0 - 1 + j, h = hAt(x, z) + (terr ? terr.dent(x, z) : 0), q = (j * (NS + 1) + k) * 3;
        pos[q] = x; pos[q + 1] = h; pos[q + 2] = z;
        if (h < hmin) hmin = h; if (h > hmax) hmax = h;
      }
      bakeGeo.attributes.position.needsUpdate = true;
      const px0 = c.x0 - 1, pyMin = hmin * COS - (c.z0 + NS - 1) * SIN - 0.5, pyMax = hmax * COS - (c.z0 - 1) * SIN + 0.5;
      const rw = NS * TEX, rh = Math.ceil((pyMax - pyMin) * TEX), ph = rh / TEX;
      if (!c.rt || c.rt.height !== rh || c.rt.width !== rw) {
        if (c.rt) c.rt.dispose();
        c.rt = new T.WebGLRenderTarget(rw, rh, rtOpts);
        if (c.mat) c.mat.uniforms.tile.value = c.rt.texture;
      }
      if (!c.mat) {
        c.mat = new T.ShaderMaterial({ uniforms: { ...shared, tile: { value: c.rt.texture }, rect: { value: new T.Vector4() } }, vertexShader: SH.vertBaked, fragmentShader: SH.fragBaked });
      }
      c.mat.uniforms.rect.value.set(px0, pyMin, NS, ph);
      bakeCam.left = px0; bakeCam.right = px0 + NS; bakeCam.bottom = pyMin; bakeCam.top = pyMin + ph; bakeCam.updateProjectionMatrix();
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(c.rt);
      renderer.render(bakeScene, bakeCam);
      renderer.setRenderTarget(prev);
      if (!c.baked) bakedCount++;
      c.baked = true; c.stale = false; c.lastBake = performance.now(); bakeTotal++; c.dens = TEX; c.bytes = rw * rh * 5.4;
      if (c.mesh) c.mesh.material = c.mat;
    };

    // ---- hình dán (billboard) và khối đá 3D, chọn theo vùng nhìn ----
    const SPR_KEEP = new Set([1, 2, 5, 8]);   // bỏ 6 (căn cứ) và 7 (ổ quái): game tự vẽ
    const so = D.objs;
    const sprIdx = [];
    for (let i = 0; i < 4095; i++) if (SPR_KEEP.has(so[i * 6 + 4])) sprIdx.push(i);
    sprIdx.sort((a, b) => so[a * 6] - so[b * 6]);
    const spr = { n: sprIdx.length, x: new Float32Array(sprIdx.length) };
    spr.data = new Float32Array(sprIdx.length * 6);
    sprIdx.forEach((s0, i) => { spr.data.set(so.subarray(s0 * 6, s0 * 6 + 6), i * 6); spr.x[i] = so[s0 * 6]; });
    const CAP_S = 1800, CAP_R = 1400;
    const mkInst = (cap) => ({ item: new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), kind: new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2) });
    const sprGeo = new T.InstancedBufferGeometry();
    sprGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3));
    sprGeo.setAttribute('corner', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2));   // (0,0) (0,1) (1,0) (1,1)
    sprGeo.setIndex([0, 1, 2, 2, 1, 3]);
    const sprI = mkInst(CAP_S);
    sprGeo.setAttribute('item', sprI.item); sprGeo.setAttribute('kind', sprI.kind);
    sprGeo.instanceCount = 0;
    const sprMesh = new T.Mesh(sprGeo, matSprite); sprMesh.frustumCulled = false; sprMesh.onBeforeRender = upd; group.add(sprMesh);

    // các bộ đá: [đỉnh đầu, số đỉnh, vị trí đầu trong objs, số bản]
    const SETS = [[0, 5364, 4095, 195], [5364, 4464, 4290, 213], [9828, 3996, 4503, 187], [13824, 621, 4690, 1139], [14445, 621, 5829, 2535]];
    const rocks = SETS.map(([first, count, off, num]) => {
      const g = new T.InstancedBufferGeometry();
      const P = new Float32Array(count * 3), A = new Float32Array(count);
      for (let i = 0; i < count; i++) { const o = (first + i) * 4; P[i * 3] = D.geo[o]; P[i * 3 + 1] = D.geo[o + 1]; P[i * 3 + 2] = D.geo[o + 2]; A[i] = D.geo[o + 3]; }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aw', new T.BufferAttribute(A, 1));
      const inst = mkInst(CAP_R); g.setAttribute('item', inst.item); g.setAttribute('kind', inst.kind); g.instanceCount = 0;
      const mesh = new T.Mesh(g, matRock); mesh.frustumCulled = false; mesh.onBeforeRender = upd; group.add(mesh);
      return { off, num, mesh, g, inst };
    });
    const lower = (arr, stride, start, end, v) => { while (start < end) { const m = (start + end) >> 1; if (arr[m * stride] < v) start = m + 1; else end = m; } return start; };
    let lastKey = '';
    const select = (x0, x1, z0, z1) => {
      // hình dán
      const lo = lower(spr.data, 6, 0, spr.n, x0 - 20), hi = lower(spr.data, 6, lo, spr.n, x1 + 20);
      let n = 0;
      for (let i = lo; i < hi && n < CAP_S; i++) {
        const o = i * 6, z = spr.data[o + 1];
        if (z < z0 - 20 || z > z1 + 24) continue;
        sprI.item.array.set(spr.data.subarray(o, o + 4), n * 4); sprI.kind.array.set(spr.data.subarray(o + 4, o + 6), n * 2); n++;
      }
      sprGeo.instanceCount = n; sprI.item.needsUpdate = sprI.kind.needsUpdate = true;
      // khối đá
      for (const r of rocks) {
        const a = lower(so, 6, r.off, r.off + r.num, x0 - 30), b = lower(so, 6, a, r.off + r.num, x1 + 30);
        let m = 0;
        for (let i = a; i < b && m < CAP_R; i++) {
          const o = i * 6, z = so[o + 1];
          if (z < z0 - 30 || z > z1 + 40) continue;
          r.inst.item.array.set(so.subarray(o, o + 4), m * 4); r.inst.kind.array.set(so.subarray(o + 4, o + 6), m * 2); m++;
        }
        r.g.instanceCount = m; r.inst.item.needsUpdate = r.inst.kind.needsUpdate = true;
      }
    };

    const inView = (c, x0, x1, z0, z1) => !(c.x0 + CH < x0 || c.x0 > x1 || c.z0 + CH < z0 || c.z0 > z1);
    const self = {
      group,
      setTone(v) { shared.tone.value.set(v[0], v[1]); },
      // số mảnh đang nhìn thấy mà chưa tính sẵn xong (để kiểm tra)
      pending() { let n = 0; for (const c of chunks) if (c.mesh && !c.baked && inView(c, self.v[0], self.v[1], self.v[2], self.v[3])) n++; return n; },
      stats() { let m = 0, b = 0, by = 0; for (const c of chunks) { if (c.mesh) { m++; if (c.baked) b++; } by += c.bytes; } return { meshes: m, baked: b, bakes: bakeTotal, MB: Math.round(by / 1e5) / 10, want: self.want }; },
      v: [0, 0, 0, 0],
      debugLive(v) { forceLive = !!v; },
      info() { return chunks.filter((c) => c.mesh).map((c) => [c.x0, c.z0, c.baked ? 1 : 0, c.stale ? 1 : 0, c.dens]); },
      dispose() {
        live.delete(self);
        for (const c of chunks) drop(c);
        sprGeo.dispose(); for (const r of rocks) r.g.dispose();
        bakeGeo.dispose();
        matGround.dispose(); matBake.dispose(); matSprite.dispose(); matRock.dispose(); terrainTex.dispose(); grainTex.dispose(); artTex.dispose();
        under.geometry.dispose(); under.material.dispose();
      },
      reset(tr) { terr = tr; for (const c of chunks) { c.dirty = true; c.baked = false; if (c.mesh) c.mesh.material = matGround; } bakedCount = 0; lastKey = ''; },
      ensure(x0, x1, z0, z1, renderer) {
        frame++;
        self.v = [x0, x1, z0, z1];
        const key = [x0, x1, z0, z1].map((v) => Math.round(v / 2)).join(',');
        if (key !== lastKey) { lastKey = key; select(x0, x1, z0, z1); }
        let near = null, liveN = 0;
        for (const c of chunks) {
          if (c.mesh) liveN++;
          if (!c.dirty) { if (c.mesh && inView(c, x0, x1, z0, z1)) c.used = frame; continue; }
          if (!inView(c, x0, x1, z0, z1)) {
            if (!near && c.x0 + CH > x0 - CH && c.x0 < x1 + CH) near = c;
            continue;
          }
          build(c); c.used = frame; liveN++;
        }
        if (near && liveN < 32) { build(near); near.used = frame - 30; liveN++; }
        // giữ tối đa 36 mảnh: bỏ mảnh lâu không dùng nhất
        let bytes = 0; for (const c of chunks) bytes += c.bytes;
        while (liveN > 36 || bytes > 90e6) {
          let w = null; for (const c of chunks) if (c.mesh && (!w || c.used < w.used)) w = c;
          if (!w || w.used >= frame - 2) break; if (w.baked) bakedCount--; bytes -= w.bytes; drop(w); liveN--;
        }
        // nếu góc nhìn khác 50 độ thì dùng cách tính từng điểm ảnh
        const useB = tiltOK && !forceLive;
        if (useB !== lastTilt) { lastTilt = useB; for (const c of chunks) if (c.mesh) c.mesh.material = (c.baked && useB) ? c.mat : matGround; }
        // tính sẵn các mảnh còn thiếu hoặc đã bị hố đạn làm đổi địa hình
        if (renderer && useB) {
          const now = performance.now(), cand = [];
          renderer.getDrawingBufferSize(szTmp);
          const ppu = szTmp.x / Math.max(40, x1 - x0 - 40);           // số điểm ảnh màn hình trên mỗi ô đất
          const want = Math.max(2, Math.min(8, Math.ceil(ppu * 0.65)));  // mật độ ảnh tính sẵn cần có
          self.want = want;
          for (const c of chunks) {
            if (!c.mesh || c.dirty) continue;
            if (!c.baked) cand.push(c);
            else if (c.stale && now - c.lastBake > 350) cand.push(c);
            else if (c.dens < want && now - c.lastBake > 600 && inView(c, x0, x1, z0, z1)) cand.push(c);   // phóng to: tính lại sắc nét hơn
          }
          if (cand.length) {
            const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            const sc = (c) => (inView(c, x0, x1, z0, z1) ? 0 : 1e6) + (c.baked ? 1e4 : 0) + Math.abs(c.x0 + 50 - mx) + Math.abs(c.z0 + 50 - mz);
            cand.sort((a, b) => sc(a) - sc(b));
            const missing = cand.filter((c) => !c.baked && inView(c, x0, x1, z0, z1)).length;
            const nb = bakedCount < 4 ? 99 : missing > 8 ? 4 : 2;     // lần đầu thì tính hết một lượt
            let done = 0;
            for (const c of cand) {
              const vis = inView(c, x0, x1, z0, z1);
              if (!vis && (done > 0 || !c.mesh)) break;       // mảnh ngoài tầm nhìn: chỉ làm khi rảnh
              bake(c, renderer, Math.max(want, c.dens && c.stale ? c.dens : 0)); done++;
              if (done >= nb || (!vis && done >= 1)) break;
            }
          }
        }
      },
      refresh(x, z, r) {
        for (const c of chunks) {
          if (c.dirty || !c.mesh || x + r < c.x0 || x - r > c.x0 + CH || z + r < c.z0 || z - r > c.z0 + CH) continue;
          const cl = (v) => (v < 0 ? 0 : v > SEG ? SEG : v);
          fillRange(c, cl(Math.floor(x - r - c.x0)), cl(Math.ceil(x + r - c.x0)), cl(Math.floor(z - r - c.z0)), cl(Math.ceil(z + r - c.z0)));
          if (c.baked) c.stale = true;
        }
      },
    };
    live.add(self);
    window.__V36.cur = self;
    return self;
  }

  window.__V36 = { ground: makeGround, data: D };
})();
