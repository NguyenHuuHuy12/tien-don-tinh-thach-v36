// Bản đồ V33 trong game: giải mã dữ liệu, mặt đất, hình dán và khối đá 3D.
// Được nạp trước game.js. Hàm chính: __V36.ground(THREE, data, map, noise, tactical) -> {group, dispose, reset, ensure, refresh}
(function () {
  'use strict';
  const SH = {"fragBaked": "uniform sampler2D terrain,tile;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying vec2 vUvB;\nvoid main(){\n vec3 col=tonef(texture(tile,vUvB).rgb);\n if(tact30>.5){\n  vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;\n  vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n  float steep=1.-N.z;\n  int id=int(round(cell(p+.5).g*255.))%16;\n  if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;\n  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);\n  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);\n  if(id==7)col+=vec3(.43,.24,.0);\n  vec2 delta30=max(fwidth(p),vec2(.001));\n  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;\n  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));\n  col+=grid30*vec3(.05,.16,.19);\n }\n col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));\n gl_FragColor=vec4(toLin(col),1.);\n #include <colorspace_fragment>\n}\n", "vertBaked": "uniform sampler2D terrain;\nuniform vec4 rect;\nuniform vec2 sc;\nvarying vec3 vW;\nvarying vec2 vUvB;\nvoid main(){\n vW=position;\n vUvB=vec2((position.x-rect.x)/rect.z,(position.y*sc.y-position.z*sc.x-rect.y)/rect.w);\n gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);\n}\n", "fragTerrain": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying float shadow;\nfloat noise(vec2 p){return textureLod(grain,p/256.,0.).r;}\n#ifdef LITE\nfloat fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}\n#else\nfloat fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}\n#endif\nfloat mudShape(vec2 q){\n vec2 w=vec2(fb(q*.24),fb(q*.31+17.));\n vec2 a=q+3.8*w;\n float ridge=abs(fb(a*.64)-.5);\n return .64*fb(a*.156)+.24*fb(a*.43)+.12*fb(q*2.2)+.21*ridge;\n}\nvec3 sludge(vec2 p, float dep, float shade, float grainy){\n vec2 q=p*vec2(.83,1.15);\n float v=mudShape(q)-.013+.13*exp(-dep*.75);\n vec2 coord=q*.41;vec2 tile=floor(coord);\n vec2 center=.25+.5*textureLod(grain,(tile+.5)/256.,0.).gb;\n vec2 uv=fract(coord)-center;uv.y*=.8+noise(tile+6.);uv+=.035*(grainy-.5);\n float diam=.069+.134*noise(tile+vec2(.5));\n float ratio=length(uv)/diam;\n float ring=exp(-pow(abs(ratio-1.)*5.,2.));\n float hollow=1.-smoothstep(.37,1.,ratio);\n float pit=step(.876,noise(tile+vec2(.5,48.5)));\n vec2 d=vec2(.095,0.);\n vec2 grad=(vec2(mudShape(q+d),mudShape(q+d.yx))-v);\n float wet=1.-smoothstep(.466,.502,v);\n float lip=1.-smoothstep(.001,.015,abs(v-.49));\n vec3 N=normalize(vec3(-grad*(1.-wet)*13.,1.));\n vec3 L=normalize(vec3(-.82,-.53,.67));\n vec3 V=Vdir;\n vec3 H=normalize(L+V);\n float diffuse=max(.04,dot(N,L));\n float spec=pow(max(0.,dot(N,H)),32.);\n float gloss=pow(max(0.,dot(N,H)),7.);\n vec3 soil=mix(vec3(.055,.036,.032),vec3(.31,.202,.142),smoothstep(.46,.64,v));\n soil*= (.37+.8*diffuse)*(.77+.32*grainy);\n soil+=vec3(.29,.27,.24)*(spec*1.7+.46*gloss)*(1.-smoothstep(.48,.64,v));\n float streaks=fb(q*vec2(.64,3.6)+v*3.);\n float reflection=smoothstep(.27,.65,fb(q*.24+streaks*.64));\n vec3 puddle=mix(vec3(.075,.055,.047),vec3(.27,.29,.32),reflection*(.63+streaks*.41));\n puddle+=vec3(.29,.29,.28)*pow(streaks,5.);\n vec3 col=mix(soil,puddle,wet)+vec3(.19,.162,.131)*lip*(.2+diffuse);\n float trace=dot(uv/max(.001,length(uv)),vec2(-.66,-.74));\n col+=wet*vec3(.31,.34,.4)*smoothstep(.64,.81,streaks)*(.32+reflection);\n col*=1.-pit*hollow*.68;\n col+=pit*ring*(.14+.18*trace)*vec3(.98,.81,.66);\n col+=vec3(.12,.088,.065)*smoothstep(.57,.71,grainy)*lip;\n return col*(.52+.53*shade);\n}\n\nvoid main(){\n vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;\n vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n float steep=1.-N.z;\n int flags=int(round(cell(p+.5).g*255.));\n int id=flags%16;\n if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;\n float f=fb(p*.47+z*.026),dust=noise(p*4.5),broad=fb(p*.062);\n vec3 base=mix(vec3(.112,.113,.14),vec3(.35,.355,.39),f*.77+broad*.23);\n base*=.68+.6*dust;\n base*=vec3(.55,.55,.59)*(.42+1.05*broad);\n if(id==3)base*=vec3(1.06,.78,.52);\n if(id==4)base*=vec3(1.,.66,1.26);\n if(id==10||id==12)base*=.75;\n base+=vec3(.056,.056,.056)*smoothstep(3.,24.,z);\n vec2 v=vec2(p.x+p.y*.57+f*.71,z*.32+f*.47+.27*sin(p.x*.34));\n float cuts=fb(v*vec2(.77,1.25));\n float stratum=fract(v.y+.36*cuts);\n float vertical=abs(fract((p.x*.83+p.y*.51+cuts*.82)*.38)-.5);\n vec3 rock=mix(vec3(.058,.052,.068),vec3(.36,.37,.42),smoothstep(.21,.79,cuts));\n rock*=.74+.5*dust;\n rock*=.56+.44*smoothstep(.02,.15,stratum);\n rock*=.52+.48*smoothstep(.005,.06,vertical);\n rock+=vec3(.088,.088,.098)*smoothstep(.89,.99,stratum);\n rock*=.74+smoothstep(.16,.74,fb(vec2(p.x*.36+p.y*.25,z*.048)))*.65;\n rock*=.6+.56*smoothstep(1.,36.,z);\n float cliffs=smoothstep(.16,.54,steep);\n \n base=mix(base,rock,cliffs);\n vec3 L=normalize(vec3(-1.,-.61,.53));\n float light=.25+1.10*max(0.,dot(N,L))+.16*max(0.,dot(N,normalize(vec3(.7,.5,-.24))));\n vec3 col=base*vec3(.95,1.,1.08)*light*shadow;\n col+=cliffs*vec3(.037,.042,.054)*smoothstep(0.,40.,z);\n if(id==5){\n  float fire=fb(p*vec2(.62,.26));\n  col=mix(vec3(.31,.026,.014),vec3(1.,.234,.025),smoothstep(.22,.48,fire));\n  col+=vec3(.65,.56,.14)*smoothstep(.51,.71,fire);\n }\n if(id==6||id==11)col=mix(vec3(.11,.16,.04),vec3(.73,.97,.055),smoothstep(.25,.77,f))*(id==11?.52:1.);\n if(id==7)col=vec3(.36,.32,.29)*(.64+.31*dust);\n#ifndef LITE\n for(int i=0;i<6;i++){\n  float a=float(i)*1.047;\n  int q=int(round(cell(p+vec2(cos(a),sin(a))*4.).g*255.))%16;\n  if(q==5)col+=vec3(.07,.018,.002);\n  if(q==6)col+=vec3(.021,.027,.003);\n  \n }\n#endif\n if(id==5){\n    float crust=fb(p*vec2(.23,.16)+.38*f);\n    float fissure=1.-smoothstep(.006,.049,abs(crust-.48));\n    col*=vec3(.9,.56,.52)*(.37+.7*smoothstep(.35,.59,crust));\n    col+=vec3(.85,.43,.064)*fissure;\n  }\n  if(id==6||id==11)col*=vec3(.66,.68,.72)*(.44+.84*broad);\n  float ash=id==3?0.:float(flags/16)/15.;\n  col+=vec3(.43,.112,.017)*ash*(f+.17);\n  col+=vec3(.064,.069,.079)*smoothstep(.59,.78,f)*smoothstep(.37,.74,broad);\n  col+=vec3(.045,.047,.055)*smoothstep(.36,.54,broad)*(1.-smoothstep(.58,.75,broad))*exp(-max(z,0.)*.15);\n if(steep>.2){\n   float line=fb(vec2((p.x+p.y)*.29,z*.056));\n   col*=.72+.62*line;\n   col+=vec3(.07,.067,.062)*smoothstep(.62,.74,line);\n }\n float alt=smoothstep(2.,24.,z);\n float key=max(0.,dot(N,L));\n float edge=0.,sunrim=0.,foot=0.,ridge=0.;\n#ifdef LITE\n#define JSTEP 2\n#else\n#define JSTEP 1\n#endif\n for(int j=0;j<8;j+=JSTEP){\n  float a=float(j)*.785398;\n  vec2 dir=vec2(cos(a),sin(a));\n  float drop=z-ht(p+dir*4.);\n  edge+=smoothstep(.85,5.,drop);\n  ridge+=smoothstep(.6,2.8,z-ht(p+dir*2.35))*(.6+.4*dot(dir,vec2(-.85,-.52)));\n  sunrim+=smoothstep(.35,4.,drop)*max(0.,dot(dir,vec2(-.85,-.52)));\n  foot+=smoothstep(3.,10.,-drop);\n }\n edge*=float(JSTEP);ridge*=float(JSTEP);sunrim*=float(JSTEP);foot*=float(JSTEP);\n float top=smoothstep(7.,16.,z)*(1.-smoothstep(.08,.37,steep));\n if(id!=5 && id!=6 && id!=11){\n   col*=mix(vec3(.60,.62,.69),vec3(.78,.82,.89),alt);\n   col+=vec3(.09,.096,.11)*top*(.4+.6*shadow)*(.5+f);\n   col+=vec3(.086,.10,.128)*(.26*edge+.76*sunrim)*(.27+.73*key)*(.54+.74*dust)*smoothstep(1.,12.,z);\n   col*=1.-min(.51,foot*.12);\n   col+=vec3(.126,.137,.161)*min(ridge,2.)*top*(.36+.9*dust);\n   col+=vec3(.037,.038,.05)*cliffs*smoothstep(1.,10.,z);\n   if(z>4. && steep>.24){\n    float ledge=fract(z*.215+.21*cuts+.26*broad);\n    col*=.8+.23*smoothstep(.1,.38,ledge);\n    col+=vec3(.065,.07,.085)*smoothstep(.86,.99,ledge)*(.37+.68*key);\n   }\n   if(id==3){\n     float dep=float(flags/16);\n     col=mix(col,sludge(p,dep,shadow,dust),smoothstep(.26,1.74,dep+f-.4));\n   }\n }else col*=id==5?vec3(.83,.69,.6):vec3(.58,.62,.65);\n float mist=clamp((fb(p*vec2(.023,.06)+broad*.45)-.46)*1.11,0.,.35)*exp(-max(z,0.)*.095);\n col+=vec3(.12,.16,.21)*mist*(.52+.48*shadow);\n col*=.75+.32*smoothstep(.29,.71,fb(p*.033));\n#ifndef BAKE\n col=tonef(col);\n if(tact30>.5){\n  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);\n  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);\n  if(id==7)col+=vec3(.43,.24,.0);\n  vec2 delta30=max(fwidth(p),vec2(.001));\n  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;\n  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));\n  col+=grid30*vec3(.05,.16,.19);\n }\n#endif\n#ifndef BAKE\n col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));\n#endif\n#ifdef BAKE\n gl_FragColor=vec4(clamp(col,vec3(0.),vec3(1.)),1.);\n#else\n col=max(col,vec3(0.));\n vec3 lo=col/12.92,hi=pow((col+.055)/1.055,vec3(2.4));\n gl_FragColor=vec4(mix(lo,hi,step(vec3(.04045),col)),1.);\n #include <colorspace_fragment>\n#endif\n}\n", "fragSprite": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec2 UV;\nvarying float vType;\nvarying float shadow;\nvoid main(){\n int typeID=int(vType+.5);\n vec2 uv=UV;\n\n  vec2 q=vec2(typeID%3,typeID/3);\n  if(typeID==5)uv.y=uv.y*.51+.204;\n  vec4 c=texture(art,(q+uv*.984+.008)/3.);\n  if(c.a<.41)discard;\n  gl_FragColor=vec4(toLin(tonef(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow))),1.);\n  #include <colorspace_fragment>\n}\n", "fragRock": "uniform sampler2D terrain,grain,art;\nuniform vec3 Vdir;\nuniform vec2 res;\nuniform float tact30;\nuniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}\nvarying vec3 vW;\nvarying float vM;\nvarying float vType;\nvarying float shadow;\nfloat noise(vec2 p){return textureLod(grain,p/256.,0.).r;}\n#ifdef LITE\nfloat fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}\n#else\nfloat fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}\n#endif\nfloat mudShape(vec2 q){\n vec2 w=vec2(fb(q*.24),fb(q*.31+17.));\n vec2 a=q+3.8*w;\n float ridge=abs(fb(a*.64)-.5);\n return .64*fb(a*.156)+.24*fb(a*.43)+.12*fb(q*2.2)+.21*ridge;\n}\nvec3 sludge(vec2 p, float dep, float shade, float grainy){\n vec2 q=p*vec2(.83,1.15);\n float v=mudShape(q)-.013+.13*exp(-dep*.75);\n vec2 coord=q*.41;vec2 tile=floor(coord);\n vec2 center=.25+.5*textureLod(grain,(tile+.5)/256.,0.).gb;\n vec2 uv=fract(coord)-center;uv.y*=.8+noise(tile+6.);uv+=.035*(grainy-.5);\n float diam=.069+.134*noise(tile+vec2(.5));\n float ratio=length(uv)/diam;\n float ring=exp(-pow(abs(ratio-1.)*5.,2.));\n float hollow=1.-smoothstep(.37,1.,ratio);\n float pit=step(.876,noise(tile+vec2(.5,48.5)));\n vec2 d=vec2(.095,0.);\n vec2 grad=(vec2(mudShape(q+d),mudShape(q+d.yx))-v);\n float wet=1.-smoothstep(.466,.502,v);\n float lip=1.-smoothstep(.001,.015,abs(v-.49));\n vec3 N=normalize(vec3(-grad*(1.-wet)*13.,1.));\n vec3 L=normalize(vec3(-.82,-.53,.67));\n vec3 V=Vdir;\n vec3 H=normalize(L+V);\n float diffuse=max(.04,dot(N,L));\n float spec=pow(max(0.,dot(N,H)),32.);\n float gloss=pow(max(0.,dot(N,H)),7.);\n vec3 soil=mix(vec3(.055,.036,.032),vec3(.31,.202,.142),smoothstep(.46,.64,v));\n soil*= (.37+.8*diffuse)*(.77+.32*grainy);\n soil+=vec3(.29,.27,.24)*(spec*1.7+.46*gloss)*(1.-smoothstep(.48,.64,v));\n float streaks=fb(q*vec2(.64,3.6)+v*3.);\n float reflection=smoothstep(.27,.65,fb(q*.24+streaks*.64));\n vec3 puddle=mix(vec3(.075,.055,.047),vec3(.27,.29,.32),reflection*(.63+streaks*.41));\n puddle+=vec3(.29,.29,.28)*pow(streaks,5.);\n vec3 col=mix(soil,puddle,wet)+vec3(.19,.162,.131)*lip*(.2+diffuse);\n float trace=dot(uv/max(.001,length(uv)),vec2(-.66,-.74));\n col+=wet*vec3(.31,.34,.4)*smoothstep(.64,.81,streaks)*(.32+reflection);\n col*=1.-pit*hollow*.68;\n col+=pit*ring*(.14+.18*trace)*vec3(.98,.81,.66);\n col+=vec3(.12,.088,.065)*smoothstep(.57,.71,grainy)*lip;\n return col*(.52+.53*shade);\n}\n\nvoid main(){\n int typeID=int(vType+.5);vec2 UV=vec2(vM,1.);\n vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;\n vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;\n\n  float m=UV.x;\n  vec3 L=normalize(vec3(-.62,-.24,.68));\n  float v=.24+.94*max(dot(N,L),0.)+.17*max(dot(N,vec3(.2,.63,.64)),0.);\n  float dust=fb(p*.86+z*.36);\n  vec3 c=vec3(.30,.32,.36)*m*v*(.25+1.5*dust)*(.70+.42*shadow);\n  c*=.48+.59*smoothstep(-.65,3.9,z-ht(p));\n  if(typeID<3){\n   float block=abs(fract(z*1.68+.03*dust)-.5);\n   c*=.72+.28*smoothstep(.02,.14,.5-block);\n   c+=vec3(.5,.114,.018)*exp(-abs(z-1.)*.57)*max(dust-.4,0.)*2.;\n   if(m>2.)c=vec3(1.,.36,.038);\n  }else{\n   c*=.68+.43*smoothstep(2.,16.,z);\n   c*=.64+.63*noise(p*2.+z);\n   c+=vec3(.033,.039,.052)*smoothstep(7.,20.,z);\n  }\n  gl_FragColor=vec4(toLin(tonef(c*vec3(.81,.80,.87))),1.);\n  #include <colorspace_fragment>\n}\n", "vertTerrain": "uniform sampler2D terrain;\nvarying vec3 vW;\nvarying float shadow;\nvoid main(){\n vW=position;\n ivec2 i=clamp(ivec2(floor(position.xz)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n shadow=texelFetch(terrain,i,0).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);\n}\n", "vertSprite": "uniform sampler2D terrain;\nuniform vec2 sc;\nattribute vec4 item;\nattribute vec2 kind;\nattribute vec2 corner;\nvarying vec2 UV;\nvarying float vType;\nvarying float shadow;\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvoid main(){\n UV=corner;vType=kind.x;\n vec2 pt=item.xy;float h=ht(pt)+.25;\n float edge=UV.x-.5;\n if(kind.x>4.5&&kind.x<5.5){\n  pt+=vec2(edge*item.z,(UV.y-.5)*item.w);h=.86;\n }else{\n  pt.x+=item.z*edge;\n  pt.y+=item.w*(UV.y-.73)*sc.x;\n  h+=(.73-UV.y)*item.w*sc.y;\n }\n shadow=cell(pt).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(pt.x,h,pt.y,1.);\n}\n", "vertRock": "uniform sampler2D terrain;\nattribute vec4 item;\nattribute vec2 kind;\nattribute float aw;\nvarying vec3 vW;\nvarying float vM;\nvarying float vType;\nvarying float shadow;\nvec4 cell(vec2 p){\n ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);\n return texelFetch(terrain,i,0);\n}\nfloat ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}\nvoid main(){\n float c=cos(kind.y),s=sin(kind.y);\n vec2 pt=item.xy+mat2(c,s,-s,c)*position.xy*item.z;\n float h=ht(item.xy)+position.z*item.z;\n vW=vec3(pt.x,h,pt.y);vM=aw;vType=kind.x;\n shadow=cell(pt).a;\n gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);\n}\n"};
  // độ cao trong ảnh bản đồ: byte * 0.25 - DAY. Dữ liệu gốc ghi với mốc 3; khoet() dời xuống 11 để còn chỗ cho lòng dung nham sâu.
  const DAY = 11;
  // dim: ô cuối theo hai chiều, bề ngang ảnh bản đồ, số hàng của nửa trái (ảnh bản đồ dài được gập đôi). Mọi bản đồ dùng chung một bộ shader, đổi trận khỏi biên dịch lại.
  for (const k in SH) SH[k] = SH[k].replaceAll('*63.75-3.', '*63.75-' + DAY + '.').replace('uniform sampler2D terrain', 'uniform ivec4 dim;\nuniform sampler2D terrain');
  // góc nhìn thẳng: dung nham nằm dưới đáy vực, vách hắt đỏ, lối qua là đường đất thay cho mặt cầu lát đá
  const doi = (a, b) => { if (!SH.fragTerrain.includes(a)) throw new Error('mat-dat: không thấy đoạn ' + a.slice(0, 40)); SH.fragTerrain = SH.fragTerrain.replace(a, b); };
  doi(' if(steep>.55 && (id==5', ' float hot=0.,dat=0.;{float r5=cell(p+.5).r;if(id==5){float cl=max(0.,z-(r5*63.75-' + DAY + '.));hot=exp(-cl*.36);if(cl>1.3)id=2;}else dat=r5;}\n if(steep>.55 && (id==5');
  doi(' if(id==5){\n  float fire', ' if(id!=5)col+=vec3(.62,.13,.02)*hot*(.6+.8*cuts);\n if(id==5){\n  float fire');
  doi(' if(id==7)col=vec3(.36,.32,.29)*(.64+.31*dust);', ' if(dat>.01)col=mix(col,vec3(.40,.29,.19)*(.46+.62*f)*(.70+.36*dust)*(.55+.45*shadow),smoothstep(.10,.75,dat+(f-.5)*.9)*(1.-cliffs));');
  const M = window.__MAP;
  const D = { ready: false };
  window.__MAPD = D;
  /* cỡ bản đồ đang dùng (ô): GW × GH; ảnh bản đồ ngang TW ô, bản đồ dài hơn TW thì phần sau nằm ở nửa dưới ảnh */
  let GW = 5400, GH = 600, TW = 2700;
  const tai = (x, z) => (x >= TW ? (z + GH) * TW + x - TW : z * TW + x) * 4;
  /* đổi sang dữ liệu mặt đất của một thế giới khác (src/app/campaign-2.js). Không ghi `co` thì là dải 5400 × 600 */
  D.doi = (w) => {
    Object.assign(D, { sets: null, nspr: 4095, co: null, flat: null, pads: null }, w);
    [GW, GH, TW] = D.co || [5400, 600, 2700];
  };
  D.luu = () => ({ B: D.B, rgba: D.rgba, objs: D.objs, flat: D.flat, pads: D.pads, sets: D.sets, nspr: D.nspr, co: D.co });
  D.nspr = 4095;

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

  // độ cao ở ô (x,z)
  const hAt = (x, z) => { x = x < 0 ? 0 : x >= GW ? GW - 1 : x; z = z < 0 ? 0 : z >= GH ? GH - 1 : z; return D.B[z * GW + x] * 0.25 - DAY; };
  D.hAt = hAt; D.ma = (x, z) => D.rgba[tai(x, z) + 1] & 15; D.cot = () => GW; D.hang = () => GH;
  // san nền quanh mỏ phụ một lần (phẳng tới 13 ô, nối dần ra 19 ô): mô hình mỏ rộng 22 ô. Phải khớp msFlat trong src/units/mine-site.js
  // Bệ Siêu Căn Cứ (mỗi khu một chỗ): phẳng tới 42 ô, nối dần ra 60 ô, khớp supFlat trong src/core/super-base.js
  const flatMines = (mines, pads) => {
    if (D.flat || !mines) return;
    D.flat = mines.map((m) => [m.x, m.z]);
    D.pads = pads || [];
    for (const [mx, mz, R0, R1, RC] of [...D.pads.map(([x, z]) => [x, z, 42, 60, 30]), ...D.flat.map(([x, z]) => [x, z, 13, 19, 7])]) {
      const each = (f) => {
        for (let z = Math.max(0, Math.floor(mz - R1)); z <= Math.min(GH - 1, mz + R1); z++) for (let x = Math.max(0, Math.floor(mx - R1)); x <= Math.min(GW - 1, mx + R1); x++) {
          const d = Math.hypot(x - mx, z - mz); if (d <= R1) f(z * GW + x, x, z, d);
        }
      };
      let s = 0, k = 0; each((i, x, z, d) => { if (d <= RC) { s += D.B[i]; k++; } });
      const h = s / k;
      each((i, x, z, d) => {
        let u = d <= R0 ? 0 : (d - R0) / (R1 - R0); u = u * u * (3 - 2 * u);
        const v = Math.max(0, Math.min(255, Math.round(h + (D.B[i] - h) * u)));
        D.B[i] = v; D.rgba[tai(x, z) + 2] = v;
      });
    }
  };
  /* Lòng dung nham (chỉ là hình, mô phỏng giữ nguyên độ cao cũ): mỗi dòng, mỗi hồ có một mặt dung nham phẳng nằm sâu dưới bờ, càng rộng càng sâu (tới 7 ô),
     bờ dựng đứng bắt đầu đúng ở mép ô đi được. Lối qua (loại đất 7) vì vậy thành dải đất cao, hai bên là vực. Làm một lần cho mỗi bản đồ.
     Kênh đỏ của ảnh bản đồ: ô dung nham = độ cao mặt dung nham (cùng cách ghi với độ cao); ô khác = độ đậm của đường đất quanh lối qua (0 = không có). */
  const khoet = () => {
    if (D.B.khoet) return; D.B.khoet = true;
    const W = GW, H = GH, B = D.B, C = D.rgba, at = tai;
    const id = new Uint8Array(W * H), d = new Uint16Array(W * H), q = [], dat = [];
    for (let z = 0, i = 0; z < H; z++) for (let x = 0; x < W; x++, i++) { const v = C[at(x, z) + 1] & 15; id[i] = v; B[i] = Math.min(255, B[i] + (DAY - 3) * 4); if (v === 5) { d[i] = 65000; q.push(i); } else if (v === 7) dat.push(i); }
    // khoảng cách tới bờ (đơn vị 1/5 ô), hai lượt quét; ngoài mép bản đồ coi như dòng còn chảy tiếp
    const N = [[-1, 0, 5], [0, -1, 5], [-1, -1, 7], [1, -1, 7], [-1, -2, 11], [1, -2, 11], [-2, -1, 11], [2, -1, 11]];
    for (const s of [1, -1]) for (let n = 0; n < q.length; n++) { const i = q[s > 0 ? n : q.length - 1 - n], x = i % W, z = (i / W) | 0; let v = d[i]; for (const [a, b, c] of N) { const X = x + a * s, Z = z + b * s; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const u = d[Z * W + X] + c; if (u < v) v = u; } d[i] = v; }
    // từng dòng, từng hồ: nửa bề rộng lớn nhất quyết định độ sâu, cả dòng chung một mặt dung nham
    const lv = new Uint8Array(W * H), hs = (x, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const nh = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z; return (hs(X, Z) * (1 - u) + hs(X + 1, Z) * u) * (1 - v) + (hs(X, Z + 1) * (1 - u) + hs(X + 1, Z + 1) * u) * v; };
    for (const s of q) {
      if (lv[s]) continue; const S = [s], L = []; lv[s] = 1; let m = 0;
      while (S.length) { const i = S.pop(), x = i % W, z = (i / W) | 0; L.push(i); if (d[i] > m) m = d[i]; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Z = z + b, j = Z * W + X; if (X >= 0 && Z >= 0 && X < W && Z < H && id[j] === 5 && !lv[j]) { lv[j] = 1; S.push(j); } } }
      const sau = Math.max(1.2, Math.min(7, m / 5 * 0.8)), mat = Math.round((-1 - sau + DAY) * 4); for (const i of L) lv[i] = mat;
    }
    for (const i of q) {
      const x = i % W, z = (i / W) | 0; C[at(x, z)] = lv[i];
      // đỉnh lưới (x, z) là góc của bốn ô: chỉ hạ khi cả bốn đều là dung nham, nên bờ vực bắt đầu đúng mép ô đi được
      let v = d[i]; for (const [a, b] of [[-1, 0], [0, -1], [-1, -1]]) if (x + a >= 0 && z + b >= 0) v = Math.min(v, d[(z + b) * W + x + a]); if (!v) continue;
      let u = (v / 5 - 0.35 + (nh(x * 0.31, z * 0.31) - 0.5) * 1.1) / 2.2; u = u < 0.12 ? 0.12 : u > 1 ? 1 : u; u = u * u * (3 - 2 * u); B[i] = Math.round(B[i] + (lv[i] - B[i]) * u);
    }
    // đường đất: đậm trên lối qua, nhạt dần 30 ô ở hai đầu
    const e = new Map(); for (const i of dat) { e.set(i, 0); C[at(i % W, (i / W) | 0)] = 255; }
    for (let S = dat, k = 1; k <= 30 && S.length; k++) { const Q = []; for (const i of S) { const x = i % W, z = (i / W) | 0; for (const [a, b] of (k & 1 ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]])) { const X = x + a, Z = z + b, j = Z * W + X; if (X < 0 || Z < 0 || X >= W || Z >= H || e.has(j) || id[j] === 5) continue; e.set(j, k); Q.push(j); C[at(X, Z)] = Math.round(255 * Math.pow(1 - k / 31, 1.4)); } } S = Q; }
    for (let z = 0, i = 0; z < H; z++) for (let x = 0; x < W; x++, i++) C[at(x, z) + 2] = B[i];
  };
  // hình của lòng dung nham thấp hơn độ cao mô phỏng (-1) bao nhiêu ở (x, z): số âm, 0 ở chỗ khác. Chỉ để vẽ.
  D.sau = (x, z) => {
    if (!D.B.khoet) return 0; const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
    const f = (a, b) => (a < 0 || b < 0 || a >= GW || b >= GH || (D.rgba[tai(a, b) + 1] & 15) !== 5 ? 0 : Math.min(0, hAt(a, b) + 1));
    return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v;
  };
  // chỗ không đặt đá và hình dán: chân mỏ phụ; trong trận có Siêu Căn Cứ (D.sup) thì thêm bệ đáp bán kính 47 ô
  const onMine = (x, z) => !!D.flat && (D.flat.some(([a, b]) => (x - a) * (x - a) + (z - b) * (z - b) < 132) || (!!D.sup && D.pads.some(([a, b]) => (x - a) * (x - a) + (z - b) * (z - b) < 2209)) || (!!D.nha && D.nha.some(([a, b, r, o]) => { const u = x - a, v = z - Math.max(b, Math.min(b + Math.max(0, o - r * 0.5), z)); return u * u + v * v < r * r; })));

  /* vật liệu, ảnh nhiễu, ảnh hoa văn dùng chung cho mọi bản đồ và giữ lại suốt phiên chơi: đổi bản đồ khỏi biên dịch lại shader, khỏi nạp lại ảnh lên card */
  let CHUNG = null;
  // vật liệu của ảnh đất tính sẵn: giữ lại một cái để shader của nó không bị card bỏ đi khi dọn hết mảnh của bản đồ cũ
  const boNhe = (m) => { if (CHUNG.nhe) m.dispose(); else CHUNG.nhe = m; };
  function makeGround(T, s, t, noise, tactical, phoi) {
    const W = s.w, H = s.h;
    flatMines(s.mines, s.pads); khoet();
    const mk = (data, w, h, opts = {}) => {
      const tx = new T.DataTexture(data, w, h, T.RGBAFormat, T.UnsignedByteType);
      tx.magFilter = tx.minFilter = opts.linear ? T.LinearFilter : T.NearestFilter;
      if (opts.repeat) tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.generateMipmaps = false; tx.flipY = false; tx.unpackAlignment = 1; tx.needsUpdate = true; return tx;
    };
    const terrainTex = mk(D.rgba, TW, D.rgba.length / TW / 4);
    const moi = !CHUNG; if (moi) {
      const grainTex = mk(D.grain, 256, 256, { linear: true, repeat: true });
      const artTex = new T.Texture(D.art);
      artTex.flipY = false; artTex.generateMipmaps = true; artTex.minFilter = T.LinearMipmapLinearFilter; artTex.magFilter = T.LinearFilter; artTex.anisotropy = 4; artTex.needsUpdate = true;
      CHUNG = { grainTex, artTex, nhe: null, NET: null };
    }
    const shared = CHUNG.shared ||= {
      terrain: { value: terrainTex }, grain: { value: CHUNG.grainTex }, art: { value: CHUNG.artTex }, dim: { value: new T.Vector4() },
      Vdir: { value: new T.Vector3(0, -0.6, 0.8) }, res: { value: new T.Vector2(1280, 720) }, tact30: { value: 0 },
      sc: { value: new T.Vector2(SIN, COS) }, tone: { value: new T.Vector2(TONES[level][0], TONES[level][1]) },
    };
    const mat = (vs, fs, extra = {}) => new T.ShaderMaterial({ uniforms: shared, vertexShader: vs, fragmentShader: fs, ...extra });
    shared.terrain.value = terrainTex; shared.dim.value.set(W - 1, H - 1, TW, H); shared.tone.value.set(TONES[level][0], TONES[level][1]);
    const matGround = CHUNG.matGround ||= mat(SH.vertTerrain, SH.fragTerrain);                     // đầy đủ, tính từng điểm ảnh (dự phòng khi mảnh chưa tính sẵn)
    const matBake = CHUNG.matBake ||= mat(SH.vertTerrain, SH.fragTerrain, { defines: { BAKE: '' }, depthTest: false, depthWrite: false });
    const matSprite = CHUNG.matSprite ||= mat(SH.vertSprite, SH.fragSprite, { side: T.DoubleSide });
    const matRock = CHUNG.matRock ||= mat(SH.vertRock, SH.fragRock, { side: T.DoubleSide, defines: { LITE: '' } });   // đá dùng nhiễu rút gọn cho nhẹ
    let tiltOK = true, forceLive = false;
    // góc nhìn phối cảnh: mặt đất chi tiết (js/mat-dat-net.js), chỉ tạo khi cần
    let NET = null, netOn = false, xong = false; const nhaK = () => (D.sup ? 's' : '') + (D.nhaK || '');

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
    under.rotation.x = -Math.PI / 2; under.position.set(W / 2, -DAY - 1, H / 2); group.add(under);
    // Lớp nền tĩnh (src/render/nen-tinh.js): camera đứng yên thì cả `group` chỉ vẽ một lần rồi ghép lại mỗi khung, riêng dung nham, axit, bùn (groupSong) vẽ tiếp.
    // ver: hình đất đá vừa đổi chút ít (ảnh tính sẵn nét hơn…); gap: đổi thấy ngay (hố đạn). daV: danh sách khối đá trong khung nhìn vừa đổi
    const groupSong = new T.Group(); groupSong.visible = false;
    // nk: sổ ghi chỗ nào của mặt đất vừa đổi hình (seq: số thứ tự tăng dần; g: đổi thấy ngay như hố đạn; b: hộp [x0,x1,z0,z1,thấp,cao], null là cả nền), để lớp nền chỉ vẽ lại đúng chỗ đó
    const nk = new Map(); let nkN = 0;
    const ghi = (id, b, g) => { if (nk.size > 240) { nk.clear(); id = 'het'; b = null; } nk.delete(id); nk.set(id, { v: ++self.seq, b, g: g || false }); };
    const doi = (c) => { self.ver++; c ? ghi(c.x0 + '_' + c.z0, [c.x0, c.x0 + CH, c.z0, c.z0 + CH, (c.h0 === undefined ? -11 : c.h0) - 4, (c.h1 === undefined ? 53 : c.h1) + 4]) : ghi('het', null); };
    const doiGap = (x, z, r, h0, h1) => { self.gap++; ghi('g' + (nkN = (nkN + 1) % 200), [x - r, x + r, z - r, z + r, h0, h1], true); };

    // ---- mặt đất theo mảnh 100x100 ô, 1 ô một đỉnh ----
    const CH = 100, SEG = 100, NV = (SEG + 1) * (SEG + 1);
    // Bảng tam giác thích nghi: chỗ phẳng gộp ô 4x4 hoặc 2x2, chỗ gồ ghề giữ từng ô. Ảnh mặt đất dán theo vị trí trên màn hình nên hình không đổi,
    // lưới chỉ quyết định chiều sâu (vật nào che vật nào); sai lệch tối đa GEPS ô, chọn theo cỡ mảnh trên màn hình (c.min) để luôn dưới 1/4 điểm ảnh. Mép mảnh luôn giữ đủ đỉnh nên các mảnh khít nhau.
    const GEPS = [0.012, 0.07, 0.16], LV = new Uint8Array(SEG * SEG), IDX_MAX = SEG * SEG * 6;
    const adapt = (c) => {
      const g = c.mesh.geometry, P = g.attributes.position.array, I = g.index.array, R = SEG + 1;
      const Y = (k, j) => P[(j * R + k) * 3 + 1], eps = GEPS[c.min || 0];
      // ô vuông cạnh s tại (k,j) có gần phẳng không (so với hai tam giác của nó)
      const flat = (k, j, s) => {
        const h00 = Y(k, j), h10 = Y(k + s, j), h01 = Y(k, j + s), h11 = Y(k + s, j + s);
        for (let b = 0; b <= s; b++) for (let a = 0; a <= s; a++) {
          const u = a / s, v = b / s, h = u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
          const d = Y(k + a, j + b) - h; if (d > eps || d < -eps) return false;
        }
        return true;
      };
      const put = (k, j, s, v) => { for (let b = 0; b < s; b++) LV.fill(v, (j + b) * SEG + k, (j + b) * SEG + k + s); };
      for (let j = 0; j < SEG; j += 4) for (let k = 0; k < SEG; k += 4) {
        if (flat(k, j, 4)) { put(k, j, 4, 4); continue; }
        for (let b = 0; b < 4; b += 2) for (let a = 0; a < 4; a += 2) put(k + a, j + b, 2, flat(k + a, j + b, 2) ? 2 : 1);
      }
      let n = 0; const B = [], S = netOn && c.baked ? NET.song(c) : null, J = [], JV = [], JL = [], VS = S && c.vk && !c.vsMoi ? c.vs : null; let live = false, va = false, lng = false, n0 = 0;
      const cat = () => { if (live) { const Q = lng ? JL : va ? JV : J; for (let i = n0; i < n; i++) Q.push(I[i]); n = n0; } };   // ô phải tính từng điểm ảnh, ô vách có ảnh tính sẵn: tách khỏi nhóm đất bằng
      const lv = (k, j) => (k < 0 || j < 0 || k >= SEG || j >= SEG ? 1 : LV[j * SEG + k]);
      for (let j = 0; j < SEG; j++) for (let k = 0; k < SEG; k++) {
        const s = LV[j * SEG + k]; if (s > 1 && (k % s || j % s)) continue;
        const a = j * R + k; n0 = n; live = lng = false; va = !!VS;
        if (S) for (let b = 0; b < s; b++) for (let e = 0; e < s; e++) { const o = (j + b) * SEG + k + e; if (S[o]) live = true; if (c.long[o]) lng = true; if (va && !VS[o]) va = false; }
        if (s === 1) { I[n++] = a; I[n++] = a + R; I[n++] = a + 1; I[n++] = a + R; I[n++] = a + R + 1; I[n++] = a + 1; cat(); continue; }
        // các đỉnh trên viền, đi vòng: thêm đỉnh ở chỗ ô bên cạnh mịn hơn để không hở
        B.length = 0;
        const side = (x, z, dx, dz, nx, nz) => { let q = 0; while (q < s) { B.push((z + dz * q) * R + x + dx * q); q += Math.min(s, lv(x + dx * q + nx, z + dz * q + nz)) || 1; } };
        side(k, j, 0, 1, -1, 0);            // cạnh trái, đi xuống
        side(k, j + s, 1, 0, 0, 0);         // cạnh dưới, sang phải
        // hai cạnh còn lại đi ngược chiều: ô kế nằm trước điểm đang xét
        { let q = 0; while (q < s) { B.push((j + s - q) * R + k + s); q += Math.min(s, lv(k + s, j + s - q - 1)) || 1; } }
        { let q = 0; while (q < s) { B.push(j * R + k + s - q); q += Math.min(s, lv(k + s - q - 1, j - 1)) || 1; } }
        if (B.length === 4) { I[n++] = a; I[n++] = a + s * R; I[n++] = a + s; I[n++] = a + s * R; I[n++] = a + s * R + s; I[n++] = a + s; cat(); continue; }
        const m = (j + s / 2) * R + k + s / 2;
        for (let i = 0; i < B.length; i++) { I[n++] = m; I[n++] = B[i]; I[n++] = B[(i + 1) % B.length]; }
        cat();
      }
      g.clearGroups(); c.nhom = !!S;
      if (S) { g.addGroup(0, n, 0); g.addGroup(n, J.length, 1); I.set(J, n); n += J.length; if (JV.length) { g.addGroup(n, JV.length, 2); I.set(JV, n); n += JV.length; } if (JL.length) { g.addGroup(n, JL.length, 3); I.set(JL, n); n += JL.length; } }   // nhóm 0: đất bằng đọc ảnh tính sẵn; nhóm 1: tính từng điểm ảnh; nhóm 2: vách đọc ảnh tính sẵn thứ hai; nhóm 3: dung nham, axit, bùn (chuyển động)
      if (JL.length && !c.liv) { c.liv = new T.Mesh(g, [NET.M.an, NET.M.an, NET.M.an, NET.M.song]); c.liv.onBeforeRender = upd; c.liv.renderOrder = -3; groupSong.add(c.liv); }
      if (c.liv) c.liv.visible = JL.length > 0;
      doi(c);
      g.setDrawRange(0, n);
      g.index.clearUpdateRanges(); g.index.addUpdateRange(0, n); g.index.needsUpdate = true;
      c.tris = n / 3;
    };
    const chunks = [];
    for (let z0 = 0; z0 < H; z0 += CH) for (let x0 = 0; x0 < W; x0 += CH) chunks.push({ mesh: null, x0, z0, dirty: true, band: -1, used: 0, baked: false, stale: false, lastBake: 0, rt: null, mat: null, dens: 0, bytes: 0 });
    let terr = null, frame = 0, lastTilt = true, first = true;   // first: khung đầu của trận tính đủ một lượt
    const fillRange = (c, k0, k1, j0, j1) => {
      const g = c.mesh.geometry, pos = g.attributes.position.array;
      for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
        const q = (j * (SEG + 1) + k) * 3, x = c.x0 + k, z = c.z0 + j;
        pos[q] = x; pos[q + 2] = z; pos[q + 1] = hAt(x, z) + (terr ? terr.dent(x, z) : 0);
      }
      g.attributes.position.needsUpdate = true;
    };
    // góc phối cảnh: số liệu đỉnh của một mảnh tính lần lượt từng dải, để kéo camera sang vùng mới không khựng.
    const BAND = 25, QUOTA = 5;
    const band = (c) => { NET.fill(c, terr, 0, SEG, c.band * BAND, Math.min(SEG, c.band * BAND + BAND)); if (++c.band * BAND >= SEG) c.band = -1; doi(c); };
    const build = (c, quick) => {
      if (!c.mesh) {
        const g = new T.BufferGeometry();
        g.setIndex(new T.BufferAttribute(new Uint16Array(IDX_MAX), 1));
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(NV * 3), 3));
        c.mesh = new T.Mesh(g, matGround); c.mesh.frustumCulled = true; c.mesh.onBeforeRender = upd; group.add(c.mesh);
      }
      fillRange(c, 0, SEG, 0, SEG);
      { const P = c.mesh.geometry.attributes.position.array; let a = 1e9, b = -1e9; for (let i = 1; i < P.length; i += 3) { if (P[i] < a) a = P[i]; if (P[i] > b) b = P[i]; } c.h0 = a; c.h1 = b; }
      adapt(c);
      if (netOn) { NET.attrs(c.mesh.geometry); if (quick) { NET.tho(c); c.band = 0; } else { NET.fill(c, terr, 0, SEG, 0, SEG); c.band = -1; } }
      c.mesh.geometry.computeBoundingSphere(); c.mesh.geometry.boundingSphere.radius += 30;
      c.box = c.cho = null;
      c.dirty = false; c.baked = false; c.stale = false; c.mesh.material = netOn ? NET.M.ground : matGround; doi(c);
      c.mesh.renderOrder = netOn ? 3 : 0;   // vẽ đất sau quân, nhà: chỗ bị che khỏi phải tính
    };
    // góc phối cảnh: các cỡ ảnh đất tính sẵn (điểm ảnh mỗi cạnh của mảnh 100 ô) và phần nhớ tối đa cho chúng
    const CO_ANH = [384, 512, 640, 768, 896, 1024, 1152, 1280, 1408, 1536], ANH_MAX = 150e6;
    const boAnh = (c) => {
      if (c.rt) { c.rt.dispose(); c.rt = null; }
      if (c.mat) { boNhe(c.mat); c.mat = null; }
      NET.huy(c); NET.boV(c); if (c.baked) bakedCount--; c.baked = c.stale = c.nhom = false; c.box = null; c.dens = 0; c.bytes = 0; if (c.mesh) c.mesh.material = NET.M.ground;
    };
    /* cần thêm `them` byte cho mảnh w: bỏ dần ảnh của những mảnh ngoài khung nhìn, lâu không thấy nhất trước. Không đủ thì không bỏ gì và trả về false.
       (V42 không bỏ, nên có lúc kéo camera đi xa là cả mặt đất phải tính lại từng điểm ảnh ở mọi khung.) */
    const xep = (w, bytes, them, vis) => {
      if (them <= 0 || bytes + them <= ANH_MAX) return true;
      const trong = new Set(vis), bo = chunks.filter((c) => c.rt && c !== w && !trong.has(c) && (trong.has(w) || c.used < w.used)).sort((a, b) => a.used - b.used);
      if (bytes + them - bo.reduce((t, c) => t + c.bytes, 0) > ANH_MAX) return false;
      for (const c of bo) { if (bytes + them <= ANH_MAX) break; bytes -= c.bytes; boAnh(c); }
      return true;
    };
    const drop = (c) => {
      if (c.mesh) { group.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; doi(c); }
      if (c.liv) { groupSong.remove(c.liv); c.liv = null; }
      if (c.rt) { c.rt.dispose(); c.rt = null; }
      if (c.mat) { boNhe(c.mat); c.mat = null; }
      if (NET) NET.huy(c); if (NET && c.vs) { NET.boV(c); c.vs = null; }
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
    const SPR_KEEP = new Set([1, 2, 8]);   // bỏ 6 (căn cứ) và 7 (ổ quái): game tự vẽ; bỏ 5 (hình cây cầu): lối qua dung nham là dải đất
    const so = D.objs;
    const sprIdx = [];
    for (let i = 0; i < D.nspr; i++) if (SPR_KEEP.has(so[i * 6 + 4])) sprIdx.push(i);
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
    if (D.sets) SETS.forEach((q, i) => { [q[2], q[3]] = D.sets[i]; });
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
    // tầm với của mỗi bộ đá tính từ gốc (nhân với cỡ của từng viên): để bỏ viên nằm hẳn ngoài khung nhìn
    SETS.forEach(([first, count], i) => { let m = 0; for (let k = 0; k < count; k++) { const o = (first + k) * 4; m = Math.max(m, Math.hypot(D.geo[o], D.geo[o + 1], D.geo[o + 2])); } rocks[i].R = m; });
    // khung nhìn của khung hình này: 6 mặt phẳng của camera; điểm (x, y, z) tầm với r có chạm khung nhìn không
    let fru = null;
    const thay = (x, y, z, r) => { if (fru) for (const p of fru.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return true; };
    const hop = new T.Box3();
    const thayManh = (c) => { if (!fru) return true; hop.min.set(c.x0, (c.h0 || 0) - 4, c.z0); hop.max.set(c.x0 + CH, (c.h1 || 0) + 3, c.z0 + CH); return fru.intersectsBox(hop); };
    let lastKey = '', nhaCu = '';
    /* vẽ một mảnh của lớp nền (src/render/nen-tinh.js): chỉ lấy những khối đá có chạm khung nhìn F; null: trả lại danh sách đủ */
    const locDa = (F) => {
      if (!netOn) return;
      for (const r of rocks) {
        if (!r.gm) { const g = r.gm = new T.InstancedBufferGeometry(), I = r.im = mkInst(CAP_R); for (const k of ['position', 'aw']) g.setAttribute(k, r.g.attributes[k]); g.setAttribute('item', I.item); g.setAttribute('kind', I.kind); }
        const g = F ? r.gm : r.g; r.mesh.geometry = g; if (r.truoc) r.truoc.geometry = g; if (!F) continue;
        const A = r.inst.item.array, B = r.inst.kind.array, C = r.im.item, E = r.im.kind, n = r.g.instanceCount; let m = 0;
        for (let i = 0; i < n; i++) {
          const x = A[i * 4], z = A[i * 4 + 1], y = hAt(Math.floor(x), Math.floor(z)), q = A[i * 4 + 2] * r.R * 1.3 + 4; let ok = true;
          for (const p of F.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -q) { ok = false; break; }
          if (!ok) continue; C.array.set(A.subarray(i * 4, i * 4 + 4), m * 4); E.array.set(B.subarray(i * 2, i * 2 + 2), m * 2); m++;
        }
        g.instanceCount = m; for (const a of [C, E]) { a.clearUpdateRanges(); a.addUpdateRange(0, m * a.itemSize); a.needsUpdate = m > 0; }
      }
    };
    const select = (x0, x1, z0, z1) => {
      self.daV++; { const k = (D.sup ? 's' : '') + (D.nhaK || ''); if (k !== nhaCu) { nhaCu = k; doi(); } }   // nhà mới xây trên chỗ có đá: đá ẩn đi. Còn lại chỉ là đổi khung nhìn
      // hình dán
      const lo = lower(spr.data, 6, 0, spr.n, x0 - 20), hi = lower(spr.data, 6, lo, spr.n, x1 + 20);
      let n = 0;
      for (let i = lo; i < hi && n < CAP_S; i++) {
        const o = i * 6, z = spr.data[o + 1];
        if (z < z0 - 20 || z > z1 + 24 || !thay(spr.data[o], 6, z, Math.max(spr.data[o + 2], spr.data[o + 3]) * 1.2 + 14) || onMine(spr.data[o], z)) continue;
        sprI.item.array.set(spr.data.subarray(o, o + 4), n * 4); sprI.kind.array.set(spr.data.subarray(o + 4, o + 6), n * 2); n++;
      }
      sprGeo.instanceCount = n; sprI.item.needsUpdate = sprI.kind.needsUpdate = true;
      // khối đá
      for (const r of rocks) {
        const a = lower(so, 6, r.off, r.off + r.num, x0 - 30), b = lower(so, 6, a, r.off + r.num, x1 + 30);
        let m = 0;
        for (let i = a; i < b && m < CAP_R; i++) {
          const o = i * 6, z = so[o + 1];
          if (z < z0 - 30 || z > z1 + 40 || !thay(so[o], hAt(Math.floor(so[o]), Math.floor(z)), z, so[o + 2] * r.R * 2.4 + 6) || onMine(so[o], z)) continue;   // 2,4 lần tầm với: viên ngoài mép vẫn đổ bóng vào trong khung
          r.inst.item.array.set(so.subarray(o, o + 4), m * 4); r.inst.kind.array.set(so.subarray(o + 4, o + 6), m * 2); m++;
        }
        r.g.instanceCount = m; r.inst.item.needsUpdate = r.inst.kind.needsUpdate = true;
      }
    };

    // ---- bóng của khối đá đổ lên một mảnh đất: vẽ độ cao các khối đá quanh mảnh, nhìn từ mặt trời, để tính luôn vào ảnh đất của mảnh ----
    const DAN = 1024, DX = window.__DATNET ? window.__DATNET.KX : 0, DZ = window.__DATNET ? window.__DATNET.KZ : 0; let da = null;
    SETS.forEach((q, i) => { const r = rocks[i]; r.tam = 0; for (let k = r.off; k < r.off + r.num; k++) r.tam = Math.max(r.tam, so[k * 6 + 2] * r.R); });   // tầm với của viên lớn nhất
    /* gọi fn(bộ đá, vị trí trong objs) cho mọi viên có thể đổ bóng vào mảnh c; trả về mã của danh sách để biết khi nào danh sách đổi */
    const daQuanh = (c, fn) => {
      let ma = 7; const h0 = c.h0 || -11;
      for (const r of rocks) {
        const a = lower(so, 6, r.off, r.off + r.num, c.x0 - r.tam * 1.9 - 64), b = lower(so, 6, a, r.off + r.num, c.x0 + CH + r.tam);
        for (let i = a; i < b; i++) {
          const o = i * 6, x = so[o], z = so[o + 1], k = so[o + 2] * r.R, cao = Math.max(0, hAt(Math.floor(x), Math.floor(z)) + k - h0);
          if (x + k - DX * cao < c.x0 || x - k > c.x0 + CH || z + k - DZ * cao < c.z0 || z - k > c.z0 + CH || onMine(x, z)) continue;
          ma = (Math.imul(ma, 31) + i) | 0; if (fn) fn(r, o);
        }
      }
      return ma;
    };
    const bongDa = (c, renderer) => {
      if (NET.uni.sunOn.value < 0.5) { NET.da.daK.value.w = -1; if (da) da.cho = ''; return; }
      if (!da) {
        da = { rt: new T.WebGLRenderTarget(DAN, DAN, { format: T.RedFormat, type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, stencilBuffer: false }), sc: new T.Scene(), cam: new T.OrthographicCamera(-1, 1, 1, -1, -1, 1), cho: '', cl: new T.Color() };
        da.cam.matrixAutoUpdate = da.cam.matrixWorldAutoUpdate = false;
        for (const r of rocks) {
          const g = new T.InstancedBufferGeometry(); g.setAttribute('position', r.g.attributes.position); g.setAttribute('aw', r.g.attributes.aw);
          const I = mkInst(600); g.setAttribute('item', I.item); g.setAttribute('kind', I.kind); const m = new T.Mesh(g, NET.M.castRock); m.frustumCulled = false; m.matrixAutoUpdate = false; da.sc.add(m); r.gb = g; r.ib = I;
        }
      }
      const K = NET.da.daK.value, k = c.x0 + '_' + c.z0 + '_' + nhaK(); if (da.cho === k) return; da.cho = k;
      for (const r of rocks) r.g2 = 0;
      c.daS = daQuanh(c, (r, o) => { if (r.g2 >= 600) return; r.ib.item.array.set(so.subarray(o, o + 4), r.g2 * 4); r.ib.kind.array.set(so.subarray(o + 4, o + 6), r.g2 * 2); r.g2++; });
      let n = 0; for (const r of rocks) { n += r.g2; r.gb.instanceCount = r.g2; r.ib.item.needsUpdate = r.ib.kind.needsUpdate = true; }
      const vat = NET.vatTim ? NET.vatTim(c) : null;   // tháp, xác tàu, đá nhỏ… đứng yên trên mảnh này (src/render/nen-tinh.js)
      if (!n && !vat) { K.w = -1; return; }
      // khung vuông phủ hết mảnh sau khi chiếu dọc tia nắng xuống mặt phẳng 0
      const h0 = (c.h0 || -11) - 1, h1 = (c.h1 || 53) + 1, L = CH + 2 - Math.min(DX, DZ) * (h1 - h0), ax = c.x0 - 1 - DX * h0, az = c.z0 - 1 - DZ * h0, P = da.cam.projectionMatrix;
      P.set(2 / L, -2 * DX / L, 0, -2 * ax / L - 1, 0, -2 * DZ / L, 2 / L, -2 * az / L - 1, 0, -1 / 170, 0, 70 / 170, 0, 0, 0, 1); da.cam.projectionMatrixInverse.copy(P).invert();
      K.set(ax, az, 1 / L, Math.max(0, Math.min(9, 1 + Math.ceil(Math.log2(2.6 * DAN / L)))));
      const old = renderer.getRenderTarget(), ac = renderer.autoClear, al = renderer.getClearAlpha(); renderer.getClearColor(da.cl);
      renderer.setRenderTarget(da.rt); renderer.setClearColor(0, 1); renderer.autoClear = true; da.rt.texture.generateMipmaps = !vat; if (n) renderer.render(da.sc, da.cam); else renderer.clear();
      if (vat) { da.rt.texture.generateMipmaps = true; renderer.autoClear = false; NET.vatVe(vat, da.cam); }
      renderer.setRenderTarget(old); renderer.autoClear = ac; renderer.setClearColor(da.cl, al); NET.da.daMap.value = da.rt.texture;
    };

    const inView = (c, x0, x1, z0, z1) => !(c.x0 + CH < x0 || c.x0 > x1 || c.z0 + CH < z0 || c.z0 > z1);
    const self = {
      locDa,
      group, groupSong, ver: 0, gap: 0, daV: 0, seq: 0, nk,
      setTone(v) { shared.tone.value.set(v[0], v[1]); doi(); },
      // số mảnh đang nhìn thấy mà chưa tính sẵn xong (để kiểm tra)
      pending() { let n = 0; for (const c of chunks) if (c.mesh && !c.baked && inView(c, self.v[0], self.v[1], self.v[2], self.v[3])) n++; return n; },
      stats() { let m = 0, b = 0, by = 0; for (const c of chunks) { if (c.mesh) { m++; if (c.baked) b++; } by += c.bytes; } return { meshes: m, baked: b, bakes: bakeTotal, MB: Math.round(by / 1e5) / 10, want: self.want }; },
      v: [0, 0, 0, 0],
      debugLive(v) { forceLive = !!v; },
      /* card đồ họa vừa nối lại: ảnh đất tính sẵn chỉ có trên card nên đã trắng trơn. Bỏ hết, tính trực tiếp rồi tính sẵn lại dần */
      /* một vật đứng yên ở (x, z) vừa mất hoặc hiện ra: bóng của nó trong ảnh đất phải tính lại */
      vatDoi(x, z, r) {
        doiGap(x, z, r + 4, -12, hAt(Math.floor(x), Math.floor(z)) + r * 2 + 30); self.daV++; if (da) da.cho = '';
        for (const c of chunks) if (c.baked && x + 60 > c.x0 && x - r < c.x0 + CH && z + r + 26 > c.z0 && z - r < c.z0 + CH) { c.stale = true; c.box = [0, 100, 0, 100]; if (c.matV) c.vst = true; }
      },
      matCard() {
        for (const c of chunks) {
          if (c.rt) { c.rt.dispose(); c.rt = null; }
          if (c.mat) { boNhe(c.mat); c.mat = null; }
          if (NET) NET.huy(c); if (NET && c.vs) NET.boV(c);
          c.baked = c.stale = c.nhom = false; c.box = null; c.dens = 0; c.bytes = 0; if (c.mesh) c.mesh.material = netOn ? NET.M.ground : matGround;
        }
        bakedCount = 0; self.dang = null; doi(); if (da) da.cho = '';
      },
      info() { return chunks.filter((c) => c.mesh).map((c) => [c.x0, c.z0, c.baked ? 1 : 0, c.stale ? 1 : 0, c.dens]); },
      dispose() {
        if (xong) return; xong = true; live.delete(self);
        for (const c of chunks) drop(c);
        self.dang = null; sprGeo.dispose(); for (const r of rocks) { r.g.dispose(); if (r.gb) r.gb.dispose(); if (r.gm) r.gm.dispose(); } if (da) da.rt.dispose();
        bakeGeo.dispose();
        terrainTex.dispose();
        under.geometry.dispose(); under.material.dispose();
      },
      net() { return netOn ? NET : null; },
      casters() { return NET.cast; },
      reset(tr) { terr = tr; first = true; for (const c of chunks) { c.dirty = true; c.vun = null; c.baked = false; if (c.mesh) c.mesh.material = matGround; } bakedCount = 0; lastKey = ''; },
      ensure(x0, x1, z0, z1, renderer, ppc, cam) {
        frame++; fru = cam ? cam.fru : null;
        self.v = [x0, x1, z0, z1];
        const want3 = !!(phoi && phoi() && window.__DATNET && window.__VL);
        if (want3 && !NET) {
          NET = CHUNG.NET ||= window.__DATNET.make(T, D, hAt, shared); NET.moi(); NET.bongDa = bongDa;
          NET.cast = rocks.map((r) => { const m = new T.Mesh(r.g, NET.M.castRock); m.frustumCulled = false; m.matrixAutoUpdate = false; return m; });
          for (const m of NET.vun) { m.onBeforeRender = upd; group.add(m); }
        }
        if (netOn !== (want3 && NET.ready())) {
          netOn = !netOn; bakedCount = 0; first = true;
          for (const c of chunks) { if (c.rt) { c.rt.dispose(); c.rt = null; } if (c.mat) { boNhe(c.mat); c.mat = null; } if (c.vs) NET.boV(c); c.dirty = true; c.baked = c.stale = false; c.dens = c.bytes = 0; }
          sprMesh.material = netOn ? NET.M.spr : matSprite; for (const r of rocks) { r.mesh.material = netOn ? (rocks.indexOf(r) < 3 ? NET.M.xay : NET.M.rock) : matRock; if (!r.truoc) { r.truoc = new T.Mesh(r.g, NET.M.truoc); r.truoc.frustumCulled = false; r.truoc.renderOrder = -5; group.add(r.truoc); } r.truoc.visible = netOn; }
          if (!netOn) NET.gom([], false);
        }
        if (netOn && cam) { NET.uni.sunOn.value = cam.bong ? 1 : 0; NET.vatTim = cam.vatTim; NET.vatVe = cam.vatVe; }
        if (netOn && self.nhaK !== nhaK()) {   // nhà vừa xây trên chỗ có đá, hoặc nhà vừa mất: đá ẩn hiện nên bóng của nó trong ảnh đất cũng phải tính lại
          self.nhaK = nhaK(); if (da) da.cho = ''; for (const c of chunks) if (c.baked && c.daS !== daQuanh(c)) { c.stale = true; c.box = [0, 100, 0, 100]; if (c.matV) c.vst = true; }
        }
        const key = [x0, x1, z0, z1].map((v) => Math.round(v / 2)).join(',') + (fru ? 'k' : '') + (D.sup ? 's' : '') + (D.nhaK || '');
        if (key !== lastKey) { lastKey = key; select(x0, x1, z0, z1); }
        const first0 = first; let near = null, liveN = 0, ad = 0;   // ad: mỗi khung tính lại bảng tam giác của nhiều nhất một mảnh
        for (const c of chunks) {
          if (c.mesh) liveN++;
          if (c.lumpy && c.mesh && !c.dirty && !ad && frame - (c.adAt || -99) > 10) { ad = 1; c.adAt = frame; c.lumpy = false; adapt(c); }   // hố đạn làm đổi mặt đất: tính lại bảng tam giác (gộp nhiều hố trong một khung)
          if (!c.dirty) { if (c.mesh && inView(c, x0, x1, z0, z1)) c.used = frame; continue; }
          if (!inView(c, x0, x1, z0, z1)) {
            if (!near && c.x0 + CH > x0 - CH && c.x0 < x1 + CH) near = c;
            continue;
          }
          build(c, netOn && !first); c.used = frame; liveN++;
        }
        const cap = netOn ? 64 : 36;
        if (netOn) {
          // làm nốt phần chi tiết: mảnh đang thấy trước, rồi tới mảnh sát rìa khung hình; mỗi khung chỉ dùng vài mili giây
          const t0 = performance.now(), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; let one = true;
          while (one || performance.now() - t0 < QUOTA) {
            let w = null, bs = 1e9;
            for (const c of chunks) {
              if (!c.dirty && !(c.band >= 0) && c.vun) continue;
              const dx = Math.max(0, x0 - c.x0 - CH, c.x0 - x1), dz = Math.max(0, z0 - c.z0 - CH, c.z0 - z1); if (dx > CH * 0.8 || dz > CH * 0.8 || (c.dirty && liveN >= cap - 4)) continue;
              const q = (dx + dz) * 100 + Math.abs(c.x0 + 50 - mx) + Math.abs(c.z0 + 50 - mz) - (c.band >= 0 ? 60 : 0); if (q < bs) { bs = q; w = c; }
            }
            if (!w) break; one = false;
            if (w.dirty) { build(w, true); w.used = frame - 30; liveN++; } else if (w.band >= 0) band(w); else { NET.rai(w, onMine); w.vunK = nhaK(); w.vunV = (w.vunV || 0) + 1; doi(w); }
          }
          first = false;
          // hố đạn mới: mỗi khung làm tiếp một dải của một mảnh, mảnh đang thấy trước
          let h = null; for (const c of chunks) if (c.cho && !c.dirty && (!h || (c.used === frame && h.used !== frame))) h = c;
          if (h) { const B = h.cho, e = Math.min(B[3], B[2] + Math.max(6, Math.floor(1300 / (B[1] - B[0] + 1)))); NET.fill(h, terr, B[0], B[1], B[2], e); if (e >= B[3]) h.cho = null; else B[2] = e; doi(h); }
        } else if (near && liveN < 32) { build(near); near.used = frame - 30; liveN++; }
        // giữ tối đa 36 mảnh: bỏ mảnh lâu không dùng nhất
        let bytes = 0; for (const c of chunks) bytes += c.bytes;
        while (liveN > cap || (!netOn && bytes > 90e6)) {   // góc phối cảnh: phần nhớ của ảnh đất do san() lo
          let w = null; for (const c of chunks) if (c.mesh && (!w || c.used < w.used)) w = c;
          if (!w || w.used >= frame - 2) break; if (w.baked) bakedCount--; bytes -= w.bytes; drop(w); liveN--;
        }
        if (netOn) {
          const k = nhaK(), vis = [], ria = [], all = first0; let n = 0;
          if (cam && NET.gon(ppc < 4.2)) doi();
          let thap = 9, cao = -9;   // đất trong khung nhìn thấp nhất, cao nhất: lượt ghép lớp nền chỉ dò trong khoảng đó
          for (const c of chunks) if (c.mesh && inView(c, x0 + 20, x1 - 20, z0 + 20, z1 - 20)) {
            c.see = thayManh(c); if (!c.see) { ria.push(c); continue; }   // ria: trong hộp bao nhưng ngoài khung nhìn chéo
            if (n < (all ? 99 : 2) && (!c.vun || c.vunK !== k)) { n++; NET.rai(c, onMine); c.vunK = k; c.vunV = (c.vunV || 0) + 1; doi(c); }
            if (c.h0 < thap) thap = c.h0; if (c.h1 > cao) cao = c.h1;
            if (c.vun) vis.push(c);
            if (cam && !ad) { const t = cam.ppc(c), m = t > 9 ? 0 : t > 4.5 ? 1 : 2; if (m < (c.min || 0) || (m > (c.min || 0) && c.baked && frame % 3 === 0)) { ad = 1; c.min = m; adapt(c); } }   // nhìn gần: lưới khít hơn ngay; nhìn xa: gộp bớt dần
          }
          self.cao = [thap, cao]; NET.gom(vis, true); if (renderer && ppc) self.san(vis, ria, renderer, ppc, cam, bytes); return;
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
      /* góc phối cảnh: chuẩn bị ảnh tính sẵn cho các mảnh đang thấy, rồi tới các mảnh sát rìa (ria). ppc: điểm ảnh trên một ô ở giữa màn hình;
         cam.ppc(c): ở chỗ gần camera nhất của mảnh. Mảnh ở xa cần ít điểm ảnh hơn nên đủ bộ nhớ cho cả khung hình. */
      san(vis, ria, renderer, ppc, cam, bytes) {
        const now = performance.now(), tac = tactical(), tone = shared.tone.value; if (Math.abs(ppc - (this.ppc || 0)) > 0.01) { this.ppc = ppc; this.ppcAt = now; }
        const key = tone.x + '_' + tone.y + '_' + NET.uni.sunOn.value, yen = now - this.ppcAt > 250;
        const can = (c) => { const t = cam ? cam.ppc(c) : ppc * 1.1; for (const v of CO_ANH) if (t <= v / 100) return v; return CO_ANH[CO_ANH.length - 1]; };
        let w = null, bs = 1e9; self.want = 0;
        for (let i = 0; i < vis.length + ria.length; i++) {
          const thayNo = i < vis.length, c = thayNo ? vis[i] : ria[i - vis.length];
          if (c.dirty || c.band >= 0) continue;
          if (c.baked && c.tone !== key) c.stale = true;
          const m = c.baked && !forceLive && !tac && !(c.stale && c.tone === key && now - c.lastBake > 900) ? c.cap : NET.M.ground; if (c.mesh.material !== m) { c.mesh.material = m; doi(c); }
          // ảnh vách chỉ đúng với hướng nhìn lúc tính (hướng nhìn xoay dần khi thu nhỏ hết cỡ): lệch quá 8 độ thì vách tính từng điểm ảnh cho tới khi có ảnh mới
          if (c.baked && c.vk && cam) { const g = c.vk[0] * cam.kx + c.vk[1] * cam.kz > 0.99 * Math.hypot(c.vk[0], c.vk[1]) * Math.hypot(cam.kx, cam.kz); c.lech = !g; const v = g && c.matV ? c.matV : NET.M.ground; if (c.cap[2] !== v) { c.cap[2] = v; doi(c); } }
          c.n = can(c); if (thayNo && c.n > self.want * 100) self.want = c.n / 100;
          let q = -1; if (!c.baked) q = 0; else if (c.stale && now - c.lastBake > (c.cho ? 450 : 150)) q = 1; else if (cam && (!c.vk || c.vst || (c.lech && yen)) && now - c.lastBake > 60) { q = 0.5; } else if (c.dens * 100 < c.n && yen) q = 2; else if (cam && c.matV && c.densV < c.dens && now - (c.vNho || 0) > 3000) q = 2.5;
          if (q < 0 || (!thayNo && (q === 2 || frame % 3))) continue; q = (thayNo ? q : q + 3) * 1e4 + Math.abs(c.x0 + 50 - (self.v[0] + self.v[1]) / 2) + Math.abs(c.z0 + 50 - (self.v[2] + self.v[3]) / 2); if (q < bs) { bs = q; w = c; }
        }
        // ---- ảnh lớn đang làm dở (mỗi khung một dải) ----
        const chia = (diem, muc) => Math.max(1, Math.ceil(diem / muc)), muc = self.di ? 0.2e6 : 0.45e6, d = this.dang;   // đang lia: mỗi khung chỉ tính một dải nhỏ
        if (d) {
          const c = d.c;
          if (tac || forceLive || !c.mesh || c.dirty || c.band >= 0 || d.key !== key || (d.v && !c.baked) || !(c.rt2 || c.rv2)) { if (NET) NET.huy(c); c.vsMoi = false; this.dang = null; }
          else { d.i++; if (!(d.v ? NET.bakeV(c, renderer, d.n, d.kx, d.kz, d) : NET.bake(c, renderer, d.n, null, d))) return; this.dang = null; d.xong(); if (c.hd !== d.hd) { c.stale = true; c.box = [0, 100, 0, 100]; if (c.matV) c.vst = true; } return; }   // hd: có hố đạn mới trong lúc làm thì tính lại
        }
        if (!w || tac || forceLive) return;
        // ---- ảnh vách của mảnh w ----
        if (w.baked && !w.stale && (!w.vk || w.vst || w.lech || w.dens * 100 >= w.n)) {
          const co = NET.vach(w, cam.kx, cam.kz), them = co ? w.kv[2] * w.kv[3] * (w.dens * w.dens) * 5.4 - (w.bytesV || 0) : 0;
          const kx = cam.kx, kz = cam.kz, xong = () => { w.vsMoi = false; w.vk = [kx, kz]; w.vst = w.lech = false; w.lastV = w.lastBake = performance.now(); adapt(w); w.cap = [w.mat, NET.M.ground, w.matV || NET.M.ground, NET.M.ground]; w.mesh.material = w.cap; };
          if (co && !xep(w, bytes, them, vis)) { w.vs.fill(0); w.vNho = now; NET.boV(w); }
          else if (co) {
            bakeTotal++; w.vsMoi = true; const p = { c: w, v: true, n: w.dens * 100, i: 0, m: chia(w.kv[2] * w.kv[3] * w.dens * w.dens, muc), kx, kz, key, xong, hd: w.hd };
            if (!NET.bakeV(w, renderer, p.n, kx, kz, p)) { this.dang = p; if (w.vk) adapt(w); return; }
          } else NET.boV(w);
          xong(); return;
        }
        let nn = Math.max(w.n, w.stale && w.dens ? w.dens * 100 : 0); const them = () => nn * nn * 5.4 - ((w.bytes || 0) - (w.bytesV || 0)), trong = new Set(vis);
        if (!xep(w, bytes, them(), vis)) {
          if (!trong.has(w)) return;
          // bỏ hết ảnh ngoài khung nhìn cũng không đủ: thu nhỏ ảnh đang thừa nét (còn lại từ lúc phóng gần), không có thì hạ cỡ ảnh đang làm
          let o = null; if (yen) for (const c of vis) if (c.rt && c !== w && c.dens * 100 > c.n && (!o || c.dens - c.n / 100 > o.dens - o.n / 100)) o = c;
          if (o) { w = o; nn = o.n; }
          else { while (nn > CO_ANH[0] && !xep(w, bytes, them(), vis)) nn = CO_ANH[CO_ANH.indexOf(nn) - 1] || CO_ANH[0]; if (!xep(w, bytes, them(), vis) || (w.baked && !w.stale && nn <= w.dens * 100)) return; }
        }
        const was = w.baked, vung = was && w.stale && w.tone === key && w.dens * 100 === nn ? w.box : null, m = vung ? 1 : chia(nn * nn, muc);
        const xong = () => { const now = performance.now(); w.baked = true; if (!w.cho) { w.stale = false; w.box = null; } w.tone = key; w.lastBake = now; bakeTotal++; if (!was) { bakedCount++; if (!w.nhom) adapt(w); } w.cap = [w.mat, NET.M.ground, w.cap && w.cap[2] || NET.M.ground, NET.M.ground]; w.mesh.material = w.cap; doi(w); };
        if (m > 1) { const p = { c: w, n: nn, i: 0, m, key, xong, hd: w.hd }; NET.bake(w, renderer, nn, null, p); this.dang = p; return; }
        NET.bake(w, renderer, nn, vung); xong();
      },
      refresh(x, z, r) {
        for (const c of chunks) {
          if (c.dirty || !c.mesh || x + r < c.x0 || x - r > c.x0 + CH || z + r < c.z0 || z - r > c.z0 + CH) continue;
          const cl = (v) => (v < 0 ? 0 : v > SEG ? SEG : v);
          fillRange(c, cl(Math.floor(x - r - c.x0)), cl(Math.ceil(x + r - c.x0)), cl(Math.floor(z - r - c.z0)), cl(Math.ceil(z + r - c.z0)));
          c.lumpy = true; doiGap(x, z, r + 10, (c.h0 || -11) - 6, (c.h1 || 53) + 4); c.hd = (c.hd || 0) + 1;
          // góc phối cảnh: pháp tuyến, độ che khuất quanh hố tính dồn ở ensure, pháo dồn dập cũng không khựng
          if (netOn) { const a = cl(Math.floor(x - r - 8 - c.x0)), b = cl(Math.ceil(x + r + 8 - c.x0)), e = cl(Math.floor(z - r - 8 - c.z0)), f = cl(Math.ceil(z + r + 8 - c.z0)), B = c.cho; c.cho = B ? [Math.min(B[0], a), Math.max(B[1], b), Math.min(B[2], e), Math.max(B[3], f)] : [a, b, e, f]; }
          if (c.baked) {
            c.stale = true; if (c.matV) c.vst = true; const a = x - r - 10 - c.x0, b = x + r + 10 - c.x0, e = z - r - 10 - c.z0, f = z + r + 10 - c.z0, B = c.box || [100, 0, 100, 0];
            c.box = [Math.max(0, Math.min(B[0], a)), Math.min(100, Math.max(B[1], b)), Math.max(0, Math.min(B[2], e)), Math.min(100, Math.max(B[3], f))];
          }
        }
      },
    };
    live.add(self);
    window.__V36.cur = self;
    return self;
  }

  window.__V36 = { ground: makeGround, data: D };
})();
