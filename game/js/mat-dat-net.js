// Mặt đất chi tiết cho góc nhìn phối cảnh: ánh sáng từng điểm ảnh, vật liệu ghép vòng (data/ban_do/vatlieu.js), bóng của quân và nhà,
// đá vụn và cỏ khô 3D. Nạp trước mat-dat.js; mat-dat.js gọi __DATNET(T, D, hAt, chung) khi trò chơi dùng góc nhìn phối cảnh.
// Chỉ là hình: không đổi độ cao, loại đất, đường đi hay chỗ xây.
(function () {
  'use strict';
  // hướng tới mặt trời: bên trái màn hình, cao 50 độ. Bóng đổ sang phải.
  const S = [-0.80, 1.0, -0.30], SL = Math.hypot(S[0], S[1], S[2]);
  const KX = S[0] / S[1], KZ = S[2] / S[1];
  const glf = (v) => { const t = String(v); return /[.e]/.test(t) ? t : t + '.'; };

  const COMMON = `
precision highp float;
uniform sampler2D terrain,grain;
uniform ivec4 dim;
uniform vec2 res,tone;
uniform float time,tact30;
uniform sampler2D sunMap,sunDa;
uniform vec4 sunA,sunB,daA,daB;   // da…: khung và tầng thô của ảnh bóng khối đá (đi theo lớp nền tĩnh, rộng hơn khung nhìn)
uniform float sunOn,sunLo,daLo,nen,song;
const vec3 SUN=vec3(${S.map((v) => (v / SL).toFixed(5)).join(',')});
vec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
vec3 toLin2(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}   // gần đúng, nhanh
vec3 toS(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}
float nz(vec2 p){return textureLod(grain,p/256.,0.).r;}
float fb3(vec2 p){return nz(p)*.52+nz(p*2.3+19.)*.3+nz(p*5.1+7.)*.18;}
vec3 nz3(vec2 p){return textureLod(grain,p/256.,0.).rgb;}
vec3 fb33(vec2 p){return nz3(p)*.52+nz3(p*2.3+19.)*.3+nz3(p*5.1+7.)*.18;}   // ba lớp nhiễu trong một lượt đọc
// Bóng đổ. sunMap: quân, quái, nhà (vẽ lại liên tục); sunDa: khối đá có sẵn của bản đồ (chỉ vẽ lại khi kéo camera). Ảnh ghi độ cao của vật gần mặt trời nhất
// trên mỗi tia nắng; vật càng cao so với nền thì mép bóng càng mềm
float bong(sampler2D M,vec3 w,vec4 A,vec4 B,float lo){
  if(sunOn<.5)return 1.;
  vec2 g=w.xz-vec2(${glf(KX)},${glf(KZ)})*w.y;
  vec2 uv=vec2((dot(g,A.xy)-A.z)*A.w,(dot(g,B.xy)-B.z)*B.w)*.5+.5;
  if(uv.x<.002||uv.y<.002||uv.x>.998||uv.y>.998)return 1.;
  if(textureLod(M,uv,lo).r<.002)return 1.;   // tầng ảnh thô: quanh đây không có vật nào thì khỏi dò
  vec2 k=vec2(A.w,B.w)*.5;
  float a=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 d=vec2(cos(a),sin(a));mat2 m=mat2(d.x,d.y,-d.y,d.x);
  float hs=0.,n=0.,y=w.y+64.3;
  for(int i=0;i<6;i++){
    float t=(float(i)+.5)/6.;float an=float(i)*2.39996;
    float h=textureLod(M,uv+m*vec2(cos(an),sin(an))*sqrt(t)*2.6*k,0.).r-y;
    if(h>0.){hs+=h;n+=1.;}
  }
  if(n<.5)return 1.;
  float r=clamp(hs/n*.07,.28,3.4),s=0.;
  if(n>5.5&&r<2.4)return 0.;   // cả vùng dò rộng hơn mép mềm đều bị che: chắc chắn nằm trong bóng
  for(int i=0;i<12;i++){
    float t=(float(i)+.5)/12.;float an=float(i)*2.39996;
    s+=step(0.,textureLod(M,uv+m*vec2(cos(an),sin(an))*sqrt(t)*r*k,0.).r-y);
  }
  return 1.-s/12.;
}
float castS(vec3 w){return bong(sunMap,w,sunA,sunB,sunLo);}
float castD(vec3 w){return bong(sunDa,w,daA,daB,daLo);}
/* nen = 1: đang vẽ lớp nền tĩnh (src/render/nen-tinh.js): bóng của quân và viền tối quanh màn hình để dành cho lượt ghép */
float castA(vec3 w){float a=castD(w);return nen>.5||a<=0.?a:a*castS(w);}
float sang(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// ánh sáng: nắng hơi vàng + trời xám + hắt từ đất
vec3 lit(vec3 alb,vec3 n,float ao,float sh){
  float d=max(0.,dot(n,SUN));
  vec3 amb=mix(vec3(.13,.115,.105),vec3(.285,.30,.33),n.y*.5+.5);
  return alb*(vec3(1.46,1.36,1.21)*d*sh+amb*ao+vec3(.10,.095,.09)*max(0.,dot(n,normalize(vec3(-.3,.5,.8))))*ao);
}
vec3 tong(vec3 c){   // tuyến tính -> chỉnh sáng theo nút "Độ sáng đất" -> tuyến tính
  c=toS(c);
  // tông xám tối, tương phản rõ; chỗ sáng và chỗ có màu mạnh (dung nham, axit, rêu) giữ nguyên
  float l=dot(c,vec3(.2126,.7152,.0722)),s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  c=mix(c,vec3(l)*vec3(1.015,1.,.975),.5*(1.-smoothstep(.10,.28,s)));
  c*=mix(.63+.22*smoothstep(.10,.60,l),1.,max(smoothstep(.62,.95,l),smoothstep(.22,.45,s)));
  return pow(c,vec3(mix(1.,tone.x,.6)))*mix(1.,tone.y,.6);
}
float vien(){return nen>.5?1.:1.-.24*smoothstep(.55,1.45,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));}   // mép khung hình tối dần
vec3 ra(vec3 c){return toLin(tong(c)*vien());}
/* lớp nền tĩnh: màu khi chưa có bóng quân, kèm tỉ lệ sáng còn lại nếu chỗ đó bị quân che nắng */
vec4 raNen(vec3 c,vec3 toi){vec3 k=tong(c);return vec4(toLin(k*vien()),clamp(sang(min(tong(toi),1.))/max(sang(min(k,1.)),.004),0.,1.));}
`;

  const VERT = `
attribute vec4 nao;
attribute vec4 mx;
varying vec3 vW;
varying vec3 vN;
varying float vAO;
varying vec4 vM;
void main(){
  vW=position;vN=nao.xyz;vAO=nao.w;vM=mx;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;

  const FRAG = COMMON + `
uniform sampler2D datM,datN,soiM,soiN,latM,latN,reuM,reuN,vachM,vachN;
varying vec3 vW;
varying vec3 vN;
varying float vAO;
varying vec4 vM;
#ifdef BAKE
// bóng của khối đá, tính một lần vào ảnh đất: cùng cách với bong() nhưng dò nhiều mẫu hơn nên mép bóng mịn, không lấm tấm
uniform sampler2D daMap;
uniform vec4 daK;   // xy: gốc khung, z: 1 / cạnh khung, w: tầng ảnh thô (âm: quanh mảnh này không có đá)
float bongDa(vec3 w){
  if(daK.w<0.||sunOn<.5)return 1.;
  vec2 uv=(w.xz-vec2(${glf(KX)},${glf(KZ)})*w.y-daK.xy)*daK.z;
  if(uv.x<.002||uv.y<.002||uv.x>.998||uv.y>.998||textureLod(daMap,uv,daK.w).r<.002)return 1.;
  float a=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 d=vec2(cos(a),sin(a));mat2 m=mat2(d.x,d.y,-d.y,d.x);
  float hs=0.,n=0.,y=w.y+64.3;
  for(int i=0;i<14;i++){float an=float(i)*2.39996,h=textureLod(daMap,uv+m*vec2(cos(an),sin(an))*sqrt((float(i)+.5)/14.)*2.6*daK.z,0.).r-y;if(h>0.){hs+=h;n+=1.;}}
  if(n<.5)return 1.;
  float r=clamp(hs/n*.07,.28,3.4),s=0.;
  for(int i=0;i<32;i++){float an=float(i)*2.39996;s+=step(0.,textureLod(daMap,uv+m*vec2(cos(an),sin(an))*sqrt((float(i)+.5)/32.)*r*daK.z,0.).r-y);}
  return 1.-s/32.;
}
#endif
vec4 cell(ivec2 i){i=clamp(i,ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);return texelFetch(terrain,i,0);}
struct Mat{vec3 c;vec2 n;float h;};
Mat lay(sampler2D m,sampler2D q,vec2 p,float s){
  vec2 u=p/s;Mat r;r.c=toLin2(texture(m,u).rgb);vec3 t=texture(q,u).rgb;r.n=t.xy*2.-1.;r.h=t.z;return r;
}
Mat mixM(Mat a,Mat b,float k){a.c=mix(a.c,b.c,k);a.n=mix(a.n,b.n,k);a.h=mix(a.h,b.h,k);return a;}
float hb(float ha,float hb_,float k){return smoothstep(-.16,.16,(hb_-ha)*.55+(k*2.-1.));}   // trộn theo độ cao: viên đá nhô lên trước
void main(){
  vec2 p=vW.xz;
  vec3 N=normalize(vN);
  // loại đất của 4 ô quanh điểm này, mép uốn theo nhiễu cho tự nhiên
  vec2 q=p+(nz3(p*.9+3.).rg-.5)*3.2;
  ivec2 i0=ivec2(floor(q));vec2 f=smoothstep(.15,.85,fract(q));
  float wL=0.,wA=0.,wD=0.,wM=0.,wC=0.,wS=0.,wH=0.,wX=0.,ash=0.,dep=0.,wB=0.,wR=0.,lh=0.,wT=0.;
  for(int k=0;k<4;k++){
    ivec2 o=ivec2(k&1,k>>1);vec4 t=cell(i0+o);int fl=int(t.g*255.+.5),id=fl&15;
    float w=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y);
    if(id==5){wL+=w;lh+=w*t.r;}else wT+=w*t.r;   // kênh đỏ: ô dung nham = độ cao mặt dung nham, ô khác = độ đậm đường đất
    if(id==6)wA+=w;else if(id==11)wD+=w;else if(id==3){wM+=w;dep+=w*float(fl>>4);}
    else if(id==4)wC+=w;else if(id==10)wS+=w;else if(id==7)wB+=w;else if(id==8||id==9){wH+=w;if(id==9)wR+=w;}else if(id==12)wX+=w;
    if(id!=3)ash+=w*float(fl>>4)/15.;
  }
  if(song>.5&&wL+wA+wD+wM<.01){gl_FragColor=vec4(0.);return;}   // trong suốt: lớp nền tĩnh bên dưới đã có sẵn đúng màu này
  vec3 lon=fb33(p*.085+211.);float mid=fb3(p*.21+31.),big=nz(p*.055)*.62+lon.b*.38,fine=nz(p*1.7);   // lon: địa y, đá lát sót lại, mảng cao điểm
  float steep=1.-smoothstep(.66,.86,N.y+(mid-.5)*.12);
  float sh=vM.z<.01||dot(N,SUN)<-.35?0.:vM.z*
  #ifdef BAKE
  bongDa(vW);
  #else
  castA(vW);
  #endif
  // dung nham nằm sâu dưới bờ: phần trên là vách đất đá cháy sém, càng gần đáy càng hắt đỏ
  float cl=wL>.01?max(0.,vW.y-(lh/wL*63.75-11.)):99.,hat=smoothstep(0.,.35,wL)*exp(-cl*.40),chay=wL*smoothstep(.4,1.4,cl);wL*=1.-smoothstep(.35,1.15,cl+(mid-.5)*.8);
  float dung=1.-smoothstep(.25,.55,steep);wM*=dung;wL*=dung;wA*=dung;wD*=dung;   // vách dựng đứng luôn là đá
  float liq=max(wL,max(wA,wD));
  // giữa dòng dung nham, giữa hồ axit: lớp chất lỏng phủ kín hoàn toàn nên khỏi tính đất bên dưới
  Mat g;g.c=vec3(0.);g.n=vec2(0.);g.h=.5;
  #ifdef BAKE
  const bool kin=false;
  #else
  bool kin=wL>.72||wA+wD>.66;
  #endif
  if(!kin){
  // ---- nền: đất sỏi ở hai cỡ, hai hướng, xen nhau để không thấy ảnh lặp
  g=lay(datM,datN,p,58.);
  { mat2 R=mat2(.799,.602,-.602,.799);vec2 p2=R*p+41.;Mat b=lay(datM,datN,p2,91.);b.n=b.n*R;
    g=mixM(g,b,smoothstep(.40,.60,big+(b.h-g.h)*.25)); }
  g.c=mix(g.c,vec3(dot(g.c,vec3(.33,.50,.17))),.42);                       // bớt nâu, về xám đá
  g.c*=mix(vec3(.50,.50,.52),vec3(1.12,1.10,1.06),smoothstep(.30,.68,big+(mid-.5)*.35));   // mảng ẩm tối, mảng bụi sáng
  // ---- đá vụn: chân vách, mép gờ, quanh hồ
  float kr=clamp(vM.y*1.25+vM.x*.35+smoothstep(.60,.78,mid)*.45+liq*.8+wX*.35,0.,1.);
  if(kr>.03){Mat b=lay(soiM,soiN,p,44.);g=mixM(g,b,hb(g.h,b.h,kr*.9));}
  // ---- đá lát vỡ: phế tích, cao điểm; vài mảng cũ còn sót trên đất trống
  float ks=clamp(wS*.95+wH*(.16+.72*smoothstep(.44,.62,lon.b))+smoothstep(.60,.66,lon.g)*.62*(1.-vM.y)*(1.-wM)*(1.-wC)*(1.-clamp(wT*2.,0.,1.)),0.,1.);
  if(ks>.03){Mat b=lay(latM,latN,p*mat2(.966,.259,-.259,.966),46.);b.n=mat2(.966,.259,-.259,.966)*b.n;g=mixM(g,b,hb(g.h,b.h,ks));}
  // ---- cao điểm (V42.2): đỉnh là mặt đá sáng, càng cao càng sáng; dốc là đường đất nện có vạch bậc theo độ cao nên nhìn ra ngay lối lên và chiều dốc
  float cao=smoothstep(3.,13.,vW.y)*(1.-steep)*(1.-clamp(liq*2.,0.,1.));
  float dinh=clamp(wH-wR,0.,1.)*cao,dg=wR*dung;
  if(dinh>.01){
    float l0=dot(g.c,vec3(.3,.5,.2));
    float l1=l0*mix(1.,.78/mix(.50,1.10,smoothstep(.30,.68,big+(mid-.5)*.35)),.8);l1=l1/(1.+l1*2.6)*1.30;   // bớt mảng tối của nền, nén chỗ quá sáng: mặt đỉnh đều màu
    vec3 k=mix(vec3(1.),g.c/max(l0,.001),.35)*vec3(1.16,1.01,.80)*l1;
    g.c=mix(g.c,k*(1.46+.30*smoothstep(18.,27.,vW.y))+vec3(.036,.030,.019),dinh);
  }
  if(dg>.01){
    float l0=dot(g.c,vec3(.3,.5,.2));vec3 k=vec3(1.30,1.02,.70)*(l0*.95+.060);
    float b=fract(vW.y*.5+(mid-.5)*.10);b=smoothstep(.0,.13,b)*(1.-.40*smoothstep(.55,1.,b));   // bậc: mép dưới tối, mặt bậc sáng dần
    g.c=mix(g.c,k*(.30+.86*b),dg*.88);
  }
  // ---- lối qua dung nham: đất nện nâu, vệt bánh xe và bước chân chạy dọc lối, sỏi vụn ở mép
  float dt=smoothstep(.05,.80,wT+((mid-.5)*.75+(lon.b-.5)*.45+(g.h-.5)*.35)*smoothstep(0.,.35,wT))*(1.-steep);
  if(dt>.01){
    float l0=dot(g.c,vec3(.3,.5,.2)),lech=(lon.r-.5)*5.+(mid-.5)*2.2,vet=nz(vec2(p.x*.10,p.y*.62+lech)+60.)*.65+nz(vec2(p.x*.24,p.y*1.3+lech*1.6)+9.)*.35;
    vec3 k=vec3(1.64,.98,.47)*(l0*.60+.072)*(.86+.24*smoothstep(.28,.74,vet))*(.70+.58*fine)*(.78+.44*big);
    g.c=mix(g.c,k,dt*.92);g.n*=1.-.30*dt;
  }
  // ---- địa y, cỏ khô
  float km=smoothstep(.545,.76,lon.r+(mid-.5)*.34+(fine-.5)*.10)*(1.-ks*.55)*(1.-dinh*.55)*(1.-dg*.8)*(1.-dt)*(1.-wM)*(1.-wX)*(1.-clamp(liq*3.,0.,1.))*(1.-clamp(ash*2.,0.,1.))*(1.-steep);
  if(km>.03){Mat b=lay(reuM,reuN,p,37.);b.c=mix(b.c,b.c*vec3(1.12,.86,.72),smoothstep(.40,.62,big));g=mixM(g,b,hb(g.h,b.h,km*.80)*.86);}
  }
  // ---- bùn: thấp thì đọng nước
  float wet=0.;
  if(wM>.01){
    float lv=clamp(dep/max(wM,.01)*.09+.22,.0,.75);
    g.c=mix(g.c,g.c*vec3(.40,.33,.27),smoothstep(.1,.7,wM));
    wet=smoothstep(.03,-.05,g.h*.62+mid*.85-lv-.27)*smoothstep(.35,.8,wM);
    g.c=mix(g.c,vec3(.022,.019,.017),wet*.9);g.n*=1.-wet;
  }
  g.c*=1.-.62*wX*smoothstep(.25,.6,mid+.15);
  // ---- bãi tinh thể: đất ngả tím, vụn tinh thể lấp lánh
  g.c=mix(g.c,g.c*vec3(.92,.70,1.24)+vec3(.012,.004,.022),wC*.85);
  // ---- vách đá: chiếu ảnh theo hai mặt đứng
  vec3 n;
  vec3 nf=normalize(vec3(N.x+g.n.x*1.05,N.y,N.z+g.n.y*1.05));
  float cav=1.;
  if(steep>.01){
    vec3 w3=pow(abs(N)+.001,vec3(3.));w3/=w3.x+w3.y+w3.z;vec2 w=w3.xz;
    Mat r;r.c=vec3(0.);r.n=vec2(0.);r.h=0.;vec3 dn=vec3(0.);
    float wob=(big-.5)*9.;
    if(w.y>.04){Mat b=lay(vachM,vachN,vec2(vW.x,-vW.y+wob),36.);r.c+=b.c*w.y;r.h+=b.h*w.y;dn+=vec3(b.n.x,-b.n.y,0.)*w.y;}
    if(w.x>.04){Mat b=lay(vachM,vachN,vec2(vW.z+23.,-vW.y+wob),36.);r.c+=b.c*w.x;r.h+=b.h*w.x;dn+=vec3(0.,-b.n.y,b.n.x)*w.x;}
    if(w3.y>.04){Mat b=lay(vachM,vachN,p+11.,36.);r.c+=b.c*w3.y;r.h+=b.h*w3.y;dn+=vec3(b.n.x,0.,b.n.y)*w3.y;}
    r.c*=.66+.55*smoothstep(.3,.7,mid);r.c*=.62+.62*r.h;
    r.c=mix(r.c,r.c*vec3(.80,.62,1.18),wC);
    float tg=fract(vW.y*.36+(big-.5)*1.1+(mid-.5)*.35);r.c*=.74+.34*smoothstep(.0,.16,tg)*(1.-.45*smoothstep(.55,1.,tg));   // vân tầng nằm ngang: thấy vách cao mấy lớp
    vec3 nr=normalize(N+dn*1.7);
    float k=smoothstep(.30,.70,steep+(r.h-.5)*.45);
    g.c=mix(g.c,r.c,k);n=normalize(mix(nf,nr,k));cav=mix(1.,.62+.55*r.h,k);
  }else n=nf;
  if(chay>.01){float m=clamp(chay,0.,1.);g.c=mix(g.c,dot(g.c,vec3(.33,.5,.17))*vec3(1.42,.96,.64)*(.40+.60*smoothstep(1.,6.,cl)),m*.85);}   // vách bên dòng dung nham: đất đá nâu, chân cháy đen
  // gờ đỉnh bị mài sáng, chân vách tối
  g.c*=1.+.40*vM.x*smoothstep(.3,.7,fine*.5+mid*.5);
  g.c*=1.+.80*smoothstep(.10,.45,vM.x)*smoothstep(4.,12.,vW.y)*clamp(wH*1.6,0.,1.)*(.6+.4*mid);   // mép đỉnh cao điểm: viền đá sáng
  g.c*=1.-.42*smoothstep(.15,.75,vM.y)*(1.-steep)*(1.-clamp(liq*2.,0.,1.));      // đất sát chân vách: tối lại
  float ao=vAO*cav*(.72+.28*smoothstep(.1,.55,g.h));
  vec3 col=lit(g.c,n,ao,sh);
  #ifdef BAKE
  vec3 trong=lit(g.c,n,ao,0.)-col;   // phần nắng bị mất khi nằm trong bóng
  #else
  vec3 trong=nen>.5?lit(g.c,n,ao,0.)-col:vec3(0.);
  #endif
  #ifndef BAKE
  // nước đọng, đất ướt bắt sáng
  if(wM>.01){
    vec3 V=normalize(cameraPosition-vW),nw=normalize(mix(n,vec3((nz(p*2.+time*1.3)-.5)*.05,1.,(nz(p*2.+90.-time)-.5)*.05),wet));
    float sp=pow(max(0.,dot(nw,normalize(V+SUN))),mix(18.,140.,wet));
    float fr=pow(1.-max(0.,dot(nw,V)),4.);
    col+=wM*(vec3(.30,.285,.26)*sp*(.10+wet)*sh+vec3(.20,.215,.24)*fr*(.12+wet)+wet*vec3(.030,.032,.036));
  }
  #endif
  // tàn lửa, than hồng trong khe
  float em=clamp(ash*1.1+wX*.55*smoothstep(.62,.72,mid),0.,1.);
  if(em>.01){float e=smoothstep(.40,.12,g.h)*smoothstep(.35,.75,fb3(p*.5+9.)+em*.25);col+=vec3(1.05,.17,.035)*e*em*1.5;}
  // vụn tinh thể phát sáng nhẹ
  if(wC>.01){float s=smoothstep(.80,.90,nz(p*1.15+5.))*smoothstep(.55,.75,nz(p*.33+50.));col+=vec3(.40,.13,.85)*s*wC*.8;}
  #ifdef BAKE
  vec3 k0=min(tong(col),1.),k1=min(tong(col+trong),1.);
  gl_FragColor=vec4(k0,clamp(dot(k1,vec3(.2126,.7152,.0722))/max(dot(k0,vec3(.2126,.7152,.0722)),.004),0.,1.));
  #else
  // ---- dung nham: vỏ nguội trôi trên dòng nóng
  if(wL>.01){
    vec2 fl=vec2(time*.10,time*.035);vec3 r=texture(soiN,(p+fl+(vec2(mid,big)-.5)*5.)/27.).rgb;
    float w1=fb3(p*.16-fl*.6+11.);
    float heat=smoothstep(.62,.30,r.z*.55+w1*.55);
    vec3 hot=mix(vec3(.55,.035,.004),vec3(2.6,.72,.08),heat*heat);
    vec3 crust=vec3(.045,.034,.032)*(.6+1.1*max(0.,dot(normalize(vec3(r.x*2.-1.,1.,r.y*2.-1.)),SUN)));
    vec3 lv=mix(crust+vec3(.10,.008,.0),hot,smoothstep(.12,.62,heat));
    float k=smoothstep(.38,.62,wL+(g.h-.5)*.12);
    col=mix(col,lv,k);col+=vec3(.95,.20,.03)*(1.-k)*smoothstep(.0,.4,wL)*.55;
  }
  if(hat>.004)col+=(g.c*3.2+vec3(.05,.012,.002))*vec3(1.9,.42,.07)*hat*(1.-clamp(wL*1.6,0.,1.))*(.75+.35*nz(p*.12+time*.35));   // ánh đỏ hắt lên vách
  // ---- axit: mặt nước xanh, gợn, bọt ven bờ
  if(wA+wD>.01){
    float w=wA+wD;vec2 e=vec2(.35,0.);vec2 pp=p*.55;float t=time*.9;
    #define WV(o) (nz((pp+o)*1.6+t)+nz((pp+o)*3.1-t*1.3+40.)*.6)
    float h0=WV(vec2(0.));vec3 nw=normalize(vec3((h0-WV(e.xy))*.42,1.,(h0-WV(e.yx))*.42));
    vec3 V=normalize(cameraPosition-vW);
    float depth=clamp(wD/max(w,.01),0.,1.);
    float vet=smoothstep(.32,.70,fb3(p*vec2(.30,.42)+vec2(t*.10,-t*.06)+h0*.6));
    vec3 wa=mix(vec3(.034,.098,.014),vec3(.012,.040,.010),depth)*(.55+.8*max(0.,dot(nw,SUN))*sh)*(.55+1.0*vet);
    wa+=vec3(.75,.85,.62)*pow(max(0.,dot(nw,normalize(V+SUN))),90.)*sh*1.1;
    wa+=vec3(.16,.20,.17)*pow(1.-max(0.,dot(nw,V)),3.)*.8;
    wa+=vec3(.045,.12,.010)*smoothstep(.58,.80,vet*.6+mid*.5)*.7;
    float k=smoothstep(.40,.56,w+(g.h-.5)*.10);
    float foam=smoothstep(.34,.48,w)*(1.-smoothstep(.52,.80,w));
    col=mix(col*mix(vec3(1.),vec3(.45,.55,.35),smoothstep(.05,.4,w)),wa,k)+vec3(.12,.21,.045)*foam*(.3+.9*mid);
  }
  if(tact30>.5){
    vec3 c=toS(col);
    c=mix(c,vec3(.98,.69,.24),.32*wH);c+=vec3(.40,.22,.0)*wB;
    vec2 d3=max(fwidth(p),vec2(.001)),c3=abs(fract(p/20.+.5)-.5)*20./d3;
    c+=(1.-smoothstep(.18,1.15,min(c3.x,c3.y)))*vec3(.05,.16,.19);
    col=toLin(c);
  }
  if(nen>.5){gl_FragColor=raNen(col,col+trong);return;}
  gl_FragColor=vec4(ra(col),1.);
  #include <colorspace_fragment>
  #endif
}`;

  // Đất bằng tính sẵn: phần tĩnh của FRAG vẽ vào một ảnh nhìn từ trên xuống cho mỗi mảnh 100 x 100 ô (rgb = màu dưới nắng, a = tỉ lệ sáng còn lại khi
  // nằm trong bóng). Mỗi khung chỉ đọc ảnh đó rồi thêm bóng của quân. Vách dựng, dung nham, axit, bùn vẫn tính từng điểm ảnh bằng FRAG.
  const VSAN = `
attribute vec4 nao;
attribute vec4 mx;
uniform vec2 goc;
varying vec3 vW;
varying vec3 vN;
varying float vAO;
varying vec4 vM;
void main(){
  vW=position;vN=nao.xyz;vAO=nao.w;vM=mx;
  gl_Position=vec4((position.xz-goc)/50.-1.,0.,1.);
}`;
  const VNHE = `
uniform vec2 goc;
varying vec3 vW;
varying vec2 vU;
void main(){
  vW=position;vU=(position.xz-goc)/100.;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
  // Vách quay về phía camera cũng tính sẵn: ảnh thứ hai của mảnh, nhìn dọc theo hướng camera (điểm (x, cao, z) nằm ở x - kg.x*cao, z - kg.y*cao),
  // nên vách dựng đứng vẫn đủ nét như trên màn hình. khung: góc và cỡ của phần có vách trong mảnh.
  const VSANV = `
attribute vec4 nao;
attribute vec4 mx;
uniform vec4 khung;
uniform vec2 kg;
varying vec3 vW;
varying vec3 vN;
varying float vAO;
varying vec4 vM;
void main(){
  vW=position;vN=nao.xyz;vAO=nao.w;vM=mx;
  gl_Position=vec4((position.xz-kg*position.y-khung.xy)/khung.zw*2.-1.,0.,1.);
}`;
  const VNHEV = `
uniform vec4 khung;
uniform vec2 kg;
varying vec3 vW;
varying vec2 vU;
void main(){
  vW=position;vU=(position.xz-kg*position.y-khung.xy)/khung.zw;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
  const FNHE = COMMON + `
uniform sampler2D tile;
varying vec3 vW;
varying vec2 vU;
void main(){
  vec4 t=texture(tile,vU);
  if(nen>.5){gl_FragColor=vec4(toLin(t.rgb*vien()),t.a);return;}
  float b=t.a>.985?0.:(1.-castS(vW))*(1.-t.a);
  gl_FragColor=vec4(toLin(t.rgb*(1.-b*vec3(1.025,1.,.96))*vien()),1.);
  #include <colorspace_fragment>
}`;

  // khối đá, cột phế tích có sẵn của bản đồ: cùng hình, vật liệu và nắng mới
  const VROCK_HEAD = `
uniform sampler2D terrain;
uniform ivec4 dim;
attribute vec4 item;
attribute vec2 kind;
attribute float aw;
vec4 cell(vec2 p){ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);return texelFetch(terrain,i,0);}
float ht(vec2 p){return cell(p).b*63.75-11.;}
vec3 put(){float c=cos(kind.y),s=sin(kind.y);vec2 pt=item.xy+mat2(c,s,-s,c)*position.xy*item.z;return vec3(pt.x,ht(item.xy)+position.z*item.z,pt.y);}
`;
  const VROCK = VROCK_HEAD + `
varying vec3 vW;varying float vM;varying float vType;varying float vH;
invariant gl_Position;
void main(){vW=put();vM=aw;vType=kind.x;vH=position.z*item.z;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
  // lượt ghi chiều sâu của khối đá trước khi tô: phần đá bị khối khác che khuất khỏi phải tính màu
  const VTRUOC = VROCK_HEAD + 'invariant gl_Position;\nvoid main(){vec3 w=put();gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
  const FROCK = COMMON + `
uniform sampler2D vachM,vachN,latM;
/* XAY: phế tích xây bằng đá lát; không có XAY: đá tự nhiên. Tách hai chương trình vì trên Windows, ảnh đọc trong lệnh if vẫn bị đọc ở mọi điểm */
#ifdef XAY
#define MAU(u) texture(latM,(u)*1.7).rgb
#else
#define MAU(u) texture(vachM,u).rgb
#endif
varying vec3 vW;varying float vM;varying float vType;varying float vH;
void main(){
  vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;
  vec2 w=pow(abs(N.xz)+.02,vec2(2.));float wy=pow(max(N.y,0.),3.);float s=w.x+w.y+wy;w/=s;wy/=s;
  vec2 ua=vec2(vW.x,-vW.y)/34.,ub=vec2(vW.z,-vW.y)/34.,uc=vW.xz/34.;
  if(w.x<.05)w.x=0.;if(w.y<.05)w.y=0.;if(wy<.05)wy=0.;s=w.x+w.y+wy;w/=s;wy/=s;   // mặt nào gần như không góp gì thì khỏi đọc ảnh
  // pháp tuyến và trọng số không đổi trong một tam giác nên rẽ nhánh ở đây không làm sai tầng ảnh
  vec3 al=vec3(0.),na=vec3(0.),nb=vec3(0.),nc=vec3(0.);
  if(w.y>0.){na=texture(vachN,ua).rgb*2.-1.;al+=toLin2(MAU(ua))*w.y;}
  if(w.x>0.){nb=texture(vachN,ub).rgb*2.-1.;al+=toLin2(MAU(ub))*w.x;}
  if(wy>0.){nc=texture(vachN,uc).rgb*2.-1.;al+=toLin2(MAU(uc))*wy;}
  vec3 dn=vec3(na.x,-na.y,0.)*w.y+vec3(0.,-nb.y,nb.x)*w.x+vec3(nc.x,0.,nc.y)*wy;
  float ao=.42+.58*smoothstep(-.4,4.5,vH);
  #ifdef XAY
    al*=.55+.45*vM;
    float bl=abs(fract(vH*.62)-.5);al*=.70+.30*smoothstep(.02,.12,.5-bl);
  #else
    al*=.80+.35*nz(vW.xz*.7+vW.y);dn*=1.2;
  #endif
  vec3 n=normalize(N+dn*.9);float sh=dot(n,SUN)>0.?castA(vW+N*.5):0.;vec3 col=lit(al,n,ao,sh);
  #ifdef XAY
  bool den=vM>2.;
  #else
  const bool den=false;
  #endif
  if(den)col=vec3(1.9,.55,.07);
  if(nen>.5){gl_FragColor=sh>0.&&!den?raNen(col,lit(al,n,ao,0.)):vec4(ra(col),1.);return;}
  gl_FragColor=vec4(ra(col),1.);
  #include <colorspace_fragment>
}`;
  // hình dán có sẵn (tinh thể, xác tàu): quay theo camera, màu trung tính
  const VSPR = `
uniform sampler2D terrain;
uniform ivec4 dim;
uniform vec2 sc;
uniform vec4 truc;
attribute vec4 item;
attribute vec2 kind;
attribute vec2 corner;
varying vec2 UV;varying float vType;varying vec3 vW;
vec4 cell(vec2 p){ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim.xy);if(i.x>=dim.z)i+=ivec2(-dim.z,dim.w);return texelFetch(terrain,i,0);}
float ht(vec2 p){return cell(p).b*63.75-11.;}
void main(){
  UV=corner;vType=kind.x;vec2 pt=item.xy;float h=ht(pt)+.25,e=UV.x-.5;
  {pt+=truc.xy*item.z*e+truc.zw*item.w*(UV.y-.73)*sc.x;h+=(.73-UV.y)*item.w*sc.y;}
  vW=vec3(item.x,ht(item.xy),item.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(pt.x,h,pt.y,1.);
}`;
  const FSPR = COMMON + `
uniform sampler2D art;
varying vec2 UV;varying float vType;varying vec3 vW;
void main(){
  int ty=int(vType+.5);vec2 uv=UV;
  if(ty==5)uv.y=uv.y*.51+.204;
  vec4 c=texture(art,(vec2(ty%3,ty/3)+uv*.984+.008)/3.);
  if(c.a<.41)discard;
  vec3 k=toLin(c.rgb);
  k*=ty==2?vec3(1.05,.92,1.10):vec3(1.32,1.22,1.12);
  float sh=castA(vW+vec3(0.,.6,0.));
  if(nen>.5){gl_FragColor=raNen(k*(.70+.45*sh),k*.70);return;}
  gl_FragColor=vec4(ra(k*(.70+.45*sh)),1.);
  #include <colorspace_fragment>
}`;

  // đá vụn và bụi cỏ khô 3D
  const VVUN = `
attribute vec4 at;
attribute vec4 pr;
varying vec3 vW;varying vec3 vB;varying float vT;varying float vH;
void main(){
  float c=cos(pr.x),s=sin(pr.x);vec3 q=position*vec3(1.,pr.z,1.);
  q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s)*at.w;
  vB=at.xyz;vT=pr.y;vH=position.y;vW=at.xyz+q;
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}`;
  const FVUN = COMMON + `
uniform float co;
varying vec3 vW;varying vec3 vB;varying float vT;varying float vH;
void main(){
  vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;
  float sh=castA(vB+vec3(0.,.25,0.));vec3 al;float ao;
  if(co>.5){
    al=mix(vec3(.045,.040,.018),mix(vec3(.23,.185,.075),vec3(.17,.125,.065),vT),smoothstep(0.,.9,vH));ao=.35+.65*vH;N=normalize(vec3(N.x*.4,1.,N.z*.4));
  }else{
    al=vT>.93?vec3(.13,.060,.030):mix(vec3(.095,.092,.09),vec3(.26,.245,.225),vT);al*=.75+.5*nz(vW.xz*3.+vW.y*2.);ao=.45+.55*smoothstep(-.25,.45,vH);
  }
  if(nen>.5){gl_FragColor=raNen(lit(al,N,ao,sh),lit(al,N,ao,0.));return;}
  gl_FragColor=vec4(ra(lit(al,N,ao,sh)),1.);
  #include <colorspace_fragment>
}`;

  // Ghép lớp nền tĩnh vào cảnh: chép màu và chiều sâu, thêm bóng của quân (cùng công thức với FNHE) và viền tối quanh màn hình.
  // Camera đang chạy thì lớp nền được vẽ ở chỗ đứng cũ: mỗi điểm ảnh dò dọc tia nhìn của mình, từ cao xuống thấp, xem chạm mặt đất đá nào trong lớp cũ.
  const VGHEP = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
  const FGHEP = COMMON + `
uniform highp sampler2D nenC,nenZ;
uniform mat4 nenI,nenP,nenI1;   // lớp nền: màn hình -> vị trí so với camera của lớp, và ngược lại; nenI1: màn hình lúc này -> vị trí so với camera lúc này
uniform mat4 nenP1;
uniform vec3 nenD,nenK;   // nenD: camera lúc này trừ camera của lớp; nenK: số bước dò (0: đúng chỗ, chép thẳng), độ cao trên, dưới so với camera
uniform vec4 nenB;        // vùng đã vẽ của lớp (điểm ảnh)
uniform highp sampler2D nenH; // độ cao cao nhất, thấp nhất của từng ô 32 điểm ảnh trên lớp nền (FCAO)
uniform vec2 nenS,nenR,nenG;   // dời từ màn hình sang lớp (điểm ảnh); cỡ màn hình; cự ly gần, xa của camera lớp nền
float xaL(float z){return 2.*nenG.x*nenG.y/(nenG.y+nenG.x-(z*2.-1.)*(nenG.y-nenG.x));}
vec3 toSr(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
/* đọc màu giữa các điểm ảnh mà không nhòe (Catmull-Rom, 5 lượt đọc) */
vec4 doc(vec2 p,vec2 S){
  vec2 c=floor(p-.5)+.5,f=p-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),m=b+d,o=(c+d/m)/S,u=(c-1.)/S,v=(c+2.)/S;
  vec4 r=textureLod(nenC,vec2(o.x,u.y),0.)*(m.x*a.y)+textureLod(nenC,vec2(u.x,o.y),0.)*(a.x*m.y)+textureLod(nenC,o,0.)*(m.x*m.y)+textureLod(nenC,vec2(v.x,o.y),0.)*(e.x*m.y)+textureLod(nenC,vec2(o.x,v.y),0.)*(m.x*e.y);
  return max(r/(m.x*a.y+a.x*m.y+m.x*m.y+e.x*m.y+m.x*e.y),vec4(0.));
}
float sauL(vec2 p){return xaL(texelFetch(nenZ,ivec2(clamp(p,nenB.xy,nenB.zw-1.)),0).r);}
void main(){
  vec2 S=vec2(textureSize(nenC,0));vec4 t;vec3 w;float z;
  if(nenK.x<.5){
    ivec2 i=ivec2(gl_FragCoord.xy+nenS),a=ivec2(nenB.xy),b=ivec2(nenB.zw)-1;
    i=a+abs(i-a);i=b-abs(b-i);   // rung lệch ra ngoài phần đã vẽ: lấy đối xứng
    z=texelFetch(nenZ,i,0).r;if(z>=1.)discard;
    t=texelFetch(nenC,i,0);vec4 q=nenI*vec4((vec2(i)+.5)/S*2.-1.,z*2.-1.,1.);w=q.xyz/q.w;   // vị trí so với camera: số nhỏ nên không mất độ chính xác
  }else{
    vec4 q=nenI1*vec4(gl_FragCoord.xy/nenR*2.-1.,1.,1.);vec3 r=q.xyz/q.w;r/=r.y;
    /* chỉ dò trong khoảng độ cao thật có quanh chỗ này: đất bằng thì một, hai bước là đủ */
    vec2 g0,g1;q=nenP*vec4(r*nenK.y+nenD,1.);g0=(q.xy/q.w*.5+.5)*S;q=nenP*vec4(r*nenK.z+nenD,1.);g1=(q.xy/q.w*.5+.5)*S;
    vec2 h=vec2(-1e3,1e3);for(int i=0;i<3;i++){vec4 c=texelFetch(nenH,ivec2(clamp(mix(g0,g1,float(i)*.5),nenB.xy,nenB.zw-1.)/32.),0);h=vec2(max(h.x,c.x),min(h.y,c.y));}
    vec2 k=h.x<h.y?nenK.yz:vec2(min(nenK.y,h.x+.5-cameraPosition.y),max(nenK.z,h.y-.5-cameraPosition.y));if(k.x<=k.y)k=nenK.yz;
    float ya=k.x,yb=k.y,y,ea=-1.,eb=0.,n=ceil(nenK.x*(k.x-k.y)/(nenK.y-nenK.z));vec2 ga=g0,gb;
    #define DO(Y) q=nenP*vec4(r*(Y)+nenD,1.);vec2 g=(q.xy/q.w*.5+.5)*S;float e=q.w-sauL(g);
    for(int i=1;i<=12;i++){
      if(float(i)>n)break;
      y=mix(k.x,k.y,float(i)/n);DO(y)
      if(e>=0.){yb=y;eb=e;gb=g;break;}
      ya=y;ea=e;ga=g;yb=y;eb=0.;gb=g;
    }
    for(int i=0;i<3;i++){y=(ya+yb)*.5;DO(y)if(e>=0.){yb=y;eb=e;gb=g;}else{ya=y;ea=e;ga=g;}}
    if(eb>1.5){y=ya;t=texelFetch(nenC,ivec2(clamp(ga,nenB.xy,nenB.zw-1.)),0);}   // chỗ vừa lộ ra sau mép vách: lớp cũ không có, lấy màu nền ngay cạnh
    else{y=ea>-1.5?mix(ya,yb,-ea/max(eb-ea,1e-4)):yb;q=nenP*vec4(r*y+nenD,1.);t=doc(clamp((q.xy/q.w*.5+.5)*S,nenB.xy+.5,nenB.zw-.5),S);}
    w=r*y;q=nenP1*vec4(w,1.);z=clamp(q.z/q.w*.5+.5,0.,1.);
  }
  float dat=clamp(2.-t.a,0.,1.);   // độ đục 2: thân vật đứng yên (tháp, xác tàu…), không nhận bóng, không có viền tối, viền sáng không chồng lên
  float b=t.a<.985&&sunOn>.5?(1.-castS(w+cameraPosition))*(1.-t.a):0.;
  vec3 c=toSr(t.rgb)*(1.-b*vec3(1.025,1.,.96))*mix(1.,1.-.24*smoothstep(.55,1.45,length((gl_FragCoord.xy/nenR.x-vec2(.5,.5*nenR.y/nenR.x))*2.)),dat);
  gl_FragColor=vec4(toLin(c),1.-step(1.5,t.a));gl_FragDepth=z;
}`;

  // độ cao cao nhất, thấp nhất trong mỗi ô 32 điểm ảnh của lớp nền (nới thêm 14 điểm ảnh mỗi bên): để FGHEP dò ít bước
  const FCAO = `
uniform highp sampler2D nenZ;uniform mat4 nenI;uniform vec4 nenB;uniform float nenY;
void main(){
  ivec2 o=ivec2(gl_FragCoord.xy)*32-14,a=ivec2(nenB.xy),b=ivec2(nenB.zw)-1;vec2 S=vec2(textureSize(nenZ,0)),h=vec2(-1e3,1e3);
  for(int j=0;j<31;j++)for(int i=0;i<31;i++){
    ivec2 p=clamp(o+2*ivec2(i,j),a,b);float z=texelFetch(nenZ,p,0).r;if(z>=1.)continue;
    vec4 q=nenI*vec4((vec2(p)+.5)/S*2.-1.,z*2.-1.,1.);float y=q.y/q.w+nenY;h=vec2(max(h.x,y),min(h.y,y));
  }
  gl_FragColor=vec4(h,0.,1.);
}`;

  // bóng: ghi độ cao của vật vào sunMap
  const FCAST = 'varying float vY; void main(){ gl_FragColor = vec4(vY + 64.0, 0.0, 0.0, 1.0); }';
  const VCASTROCK = VROCK_HEAD + 'varying float vY; void main(){ vec3 w = put(); vY = w.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }';

  window.__DATNET = {
    KX, KZ, FCAST,
    /* T: three; D: dữ liệu bản đồ; hAt: độ cao ô; shared: các thông số dùng chung với mat-dat.js */
    make(T, D, hAt, shared) {
      const VL = window.__VL || {};
      const tex = (src, srgb) => {
        const t = new T.Texture(); t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.generateMipmaps = true;
        t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4;
        const im = new Image(); im.src = src; t.userData = { ok: im.decode().then(() => { t.image = im; t.needsUpdate = true; }) }; return t;
      };
      const all = [], U = {};
      for (const k of ['dat', 'soi', 'lat', 'reu', 'vach']) for (const h of ['m', 'n']) { const t = tex(VL[k][h]); all.push(t); U[k + h.toUpperCase()] = { value: t }; }
      const uni = { ...shared, ...U, time: { value: 0 }, sunMap: { value: null }, sunDa: { value: null }, nen: { value: 0 }, song: { value: 0 }, sunA: { value: new T.Vector4() }, sunB: { value: new T.Vector4() }, sunOn: { value: 0 }, sunLo: { value: 6 }, daA: { value: new T.Vector4() }, daB: { value: new T.Vector4() }, daLo: { value: 6 }, truc: { value: new T.Vector4(1, 0, 0, 1) } };
      const mat = (v, f, e = {}) => new T.ShaderMaterial({ uniforms: uni, vertexShader: v, fragmentShader: f, ...e });
      const M = {
        ground: mat(VERT, FRAG), rock: mat(VROCK, FROCK, { side: T.DoubleSide }), xay: mat(VROCK, FROCK, { side: T.DoubleSide, defines: { XAY: '' } }), truoc: mat(VTRUOC, 'void main(){gl_FragColor=vec4(1.);}', { side: T.DoubleSide, colorWrite: false }), spr: mat(VSPR, FSPR, { side: T.DoubleSide }),
        an: new T.MeshBasicMaterial({ visible: false }),   // chỗ trống trong bảng vật liệu: nhóm tam giác không vẽ
        /* song: phần dung nham, axit, bùn, vẽ lại mỗi khung đè lên lớp nền tĩnh; nhích về phía camera để không lẫn với nền cùng chỗ */
        song: new T.ShaderMaterial({ uniforms: { ...uni, song: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6 }),
        cao: new T.ShaderMaterial({ uniforms: { nenZ: { value: null }, nenI: { value: new T.Matrix4() }, nenB: { value: new T.Vector4() }, nenY: { value: 0 } }, vertexShader: VGHEP, fragmentShader: FCAO, depthTest: false, depthWrite: false }),
        ghep: new T.ShaderMaterial({ uniforms: { ...uni, nenH: { value: null }, nenC: { value: null }, nenZ: { value: null }, nenI: { value: new T.Matrix4() }, nenP: { value: new T.Matrix4() }, nenI1: { value: new T.Matrix4() }, nenP1: { value: new T.Matrix4() }, nenD: { value: new T.Vector3() }, nenK: { value: new T.Vector3() }, nenB: { value: new T.Vector4() }, nenS: { value: new T.Vector2() }, nenR: { value: new T.Vector2() }, nenG: { value: new T.Vector2() } }, vertexShader: VGHEP, fragmentShader: FGHEP }),
        castRock: mat(VCASTROCK, FCAST, { side: T.DoubleSide }),
        vun: new T.ShaderMaterial({ uniforms: { ...uni, co: { value: 0 } }, vertexShader: VVUN, fragmentShader: FVUN }),
        co: new T.ShaderMaterial({ uniforms: { ...uni, co: { value: 1 } }, vertexShader: VVUN, fragmentShader: FVUN, side: T.DoubleSide }),
      };
      const SEG = 100, R = SEG + 1, da = { daMap: { value: null }, daK: { value: new T.Vector4(0, 0, 1, -1) } };   // da: bóng của khối đá quanh mảnh đang tính
      // ---- ảnh tính sẵn cho đất bằng ----
      const sanM = new T.ShaderMaterial({ uniforms: { ...uni, ...da, goc: { value: new T.Vector2() } }, vertexShader: VSAN, fragmentShader: FRAG, defines: { BAKE: '' }, depthTest: false, depthWrite: false, side: T.DoubleSide });
      M.san = sanM;
      const sanMe = new T.Mesh(new T.BufferGeometry(), sanM), sanSc = new T.Scene(), sanCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); sanMe.frustumCulled = false; sanSc.add(sanMe);
      const anhDat = (w, h) => { const t = new T.WebGLRenderTarget(w, h, { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); t.texture.anisotropy = 4; return t; };
      /* ph = {i, m}: ảnh lớn thì vẽ làm m dải ngang, mỗi khung hình một dải, để kéo camera không khựng; ảnh cũ vẫn dùng cho tới khi đủ dải. Trả về true khi ảnh đã xong */
      const dai = (t, ph) => { const h = t.height, a = Math.floor(h * ph.i / ph.m), b = Math.floor(h * (ph.i + 1) / ph.m); t.scissorTest = ph.m > 1; t.scissor.set(0, a, t.width, b - a); t.texture.generateMipmaps = ph.i === ph.m - 1; };
      const huy = (c) => { if (c.rt2) c.rt2.dispose(); if (c.rv2) c.rv2.dispose(); c.rt2 = c.rv2 = null; };
      /* n: số điểm ảnh một cạnh. box: chỉ vẽ lại vùng này (ô trong mảnh) khi đất bị khoét */
      const bake = (c, R, n, box, ph) => {
        let rt = c.rt;
        if (ph || !rt || rt.width !== n) {
          if (!ph) ph = { i: 0, m: 1 }; if (ph.i === 0) { huy(c); c.rt2 = anhDat(n, n); } rt = c.rt2; dai(rt, ph); box = null;
        } else { const k = n / 100; rt.scissorTest = !!box; if (box) rt.scissor.set(Math.floor(box[0] * k), Math.floor(box[2] * k), Math.ceil((box[1] - box[0]) * k) + 1, Math.ceil((box[3] - box[2]) * k) + 1); }
        net.bongDa && net.bongDa(c, R);
        const g = c.mesh.geometry, dr = g.drawRange.count, gr = g.groups; g.groups = []; g.setDrawRange(0, c.tris * 3);
        sanM.uniforms.goc.value.set(c.x0, c.z0); sanMe.geometry = g;
        const pt = R.getRenderTarget(), ac = R.autoClear; R.autoClear = !box; R.setRenderTarget(rt); R.render(sanSc, sanCam); R.setRenderTarget(pt); R.autoClear = ac;
        g.groups = gr; g.setDrawRange(0, dr);
        if (ph) { if (ph.i < ph.m - 1) return false; rt.scissorTest = false; if (c.rt) c.rt.dispose(); c.rt = rt; c.rt2 = null; }
        if (!c.mat) c.mat = new T.ShaderMaterial({ uniforms: { ...uni, tile: { value: null }, goc: { value: new T.Vector2(c.x0, c.z0) } }, vertexShader: VNHE, fragmentShader: FNHE });
        c.mat.uniforms.tile.value = rt.texture; c.dens = n / 100; c.bytes = n * n * 5.4 + (c.bytesV || 0); return true;
      };
      /* ô nào phải tính từng điểm ảnh: dốc đứng, hoặc gần dung nham, axit, bùn */
      const song = (c) => {
        const S = c.song || (c.song = new Uint8Array(SEG * SEG)), P = c.mesh.geometry.attributes.position.array; S.fill(0);
        if (!c.long) {   // chất lỏng: không đổi trong trận, tính một lần
          const Q = c.long = new Uint8Array(SEG * SEG), K = 3;
          for (let j = -K; j < SEG + K; j++) for (let k = -K; k < SEG + K; k++) {
            const x = c.x0 + k, z = c.z0 + j; if (x < 0 || z < 0 || x >= D.cot() || z >= D.hang()) continue; const id = D.ma(x, z);
            if (id !== 5 && id !== 6 && id !== 11 && id !== 3) continue;
            for (let b = Math.max(0, j - K); b <= Math.min(SEG - 1, j + K); b++) Q.fill(1, b * SEG + Math.max(0, k - K), b * SEG + Math.min(SEG - 1, k + K) + 1);
          }
        }
        for (let j = 0; j < SEG; j++) for (let k = 0; k < SEG; k++) {
          const o = j * SEG + k; if (c.long[o]) { S[o] = 1; continue; }
          const a = (j * R + k) * 3 + 1, b = a + R * 3, h = P[a], u = P[a + 3], v = P[b], w = P[b + 3], hi = Math.max(h, u, v, w), lo = Math.min(h, u, v, w); if (hi - lo > 1.15) S[o] = 1;
        }
        return S;
      };
      // ---- vách tính sẵn ----
      const sanV = new T.ShaderMaterial({ uniforms: { ...uni, ...da, khung: { value: new T.Vector4() }, kg: { value: new T.Vector2() } }, vertexShader: VSANV, fragmentShader: FRAG, defines: { BAKE: '' }, depthTest: false, depthWrite: false, side: T.DoubleSide });
      M.sanV = sanV;
      const vaG = new T.BufferGeometry(), vaMe = new T.Mesh(vaG, sanV), vaSc = new T.Scene(); vaMe.frustumCulled = false; vaSc.add(vaMe);
      vaG.setIndex(new T.BufferAttribute(new Uint16Array(SEG * SEG * 6), 1));
      const vaD = new Uint8Array(SEG * SEG), LB = 340, vaH = new Float32Array(LB * LB);
      /* chọn ô vách tính sẵn được (c.vs) cho hướng nhìn kg: không dính chất lỏng, nhìn thấy đủ rộng từ mọi chỗ trên màn hình (cos góc nhìn >= 0,33), và trong ảnh
         không bị phần đất cao hơn đè lên. Trả về số ô; ghi sẵn bảng tam giác từ xa tới gần (kèm viền 2 ô để mép ảnh không lem) và khung ảnh. */
      const vach = (c, kx, kz) => {
        const S = song(c), P = c.mesh.geometry.attributes.position.array, V = c.vs || (c.vs = new Uint8Array(SEG * SEG)), D = vaD, kl = Math.hypot(kx, kz), vy = 1 / Math.sqrt(1 + kl * kl), vx = kx * vy, vz = kz * vy;
        V.fill(0); D.fill(0); let n = 0;
        const f = (a, b) => (vy - a * vx - b * vz) >= 0.33 * Math.sqrt(1 + a * a + b * b);
        for (let j = 1; j < SEG - 1; j++) for (let k = 1; k < SEG - 1; k++) {
          const o = j * SEG + k; if (!S[o] || c.long[o]) continue;
          const q = (j * R + k) * 3 + 1, h = P[q], hx = P[q + 3], hz = P[q + R * 3], hh = P[q + R * 3 + 3]; if (!f(hx - h, hz - h) || !f(hh - hz, hh - hx)) continue;
          V[o] = 1; n++; for (let b = Math.max(0, j - 2); b <= Math.min(SEG - 1, j + 2); b++) D.fill(1, b * SEG + Math.max(0, k - 2), b * SEG + Math.min(SEG - 1, k + 2) + 1);
        }
        if (!n) return 0;
        // trong ảnh, hai chỗ trùng điểm thì chỗ cao hơn ở phía trước: dò độ cao lớn nhất trên lưới 1 ô theo trục nhìn
        const ux = kx / kl, uz = kz / kl, H = vaH; H.fill(-1e9);
        const each = (j, k, fn) => {
          const q = (j * R + k) * 3 + 1, h = P[q], hx = P[q + 3], hz = P[q + R * 3], hh = P[q + R * 3 + 3];
          const mx = 1 + Math.ceil(Math.max(Math.abs(hx - h), Math.abs(hh - hz)) * kl / 0.8), mz = 1 + Math.ceil(Math.max(Math.abs(hz - h), Math.abs(hh - hx)) * kl / 0.8);
          for (let b = 0; b < mz; b++) for (let a = 0; a < mx; a++) {
            const s = (a + 0.5) / mx, t = (b + 0.5) / mz, y = (h + (hx - h) * s) * (1 - t) + (hz + (hh - hz) * s) * t, x = k + s, z = j + t;
            if (fn(Math.round((z * ux - x * uz) + 170) * LB + Math.round(x * ux + z * uz - kl * y + 170), y)) return true;
          }
          return false;
        };
        const ghi = (i, y) => { if (y > H[i]) H[i] = y; return false; }, che = (i, y) => H[i] > y + 2.5;
        for (let j = 0; j < SEG; j++) for (let k = 0; k < SEG; k++) if (D[j * SEG + k]) each(j, k, ghi);
        for (let j = 1; j < SEG - 1; j++) for (let k = 1; k < SEG - 1; k++) if (V[j * SEG + k] && each(j, k, che)) { V[j * SEG + k] = 0; n--; }
        if (!n) return 0;
        const I = vaG.index.array; let m = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let b = 0; b < SEG; b++) for (let a = 0; a < SEG; a++) {
          const j = kz >= 0 ? b : SEG - 1 - b, k = kx >= 0 ? a : SEG - 1 - a; if (!D[j * SEG + k]) continue; const i = j * R + k;
          I[m++] = i; I[m++] = i + R; I[m++] = i + 1; I[m++] = i + R; I[m++] = i + R + 1; I[m++] = i + 1;
          for (const [e, g] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const y = P[(i + e + g * R) * 3 + 1], x = c.x0 + k + e - kx * y, z = c.z0 + j + g - kz * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        }
        vaG.setDrawRange(0, m); vaG.index.clearUpdateRanges(); vaG.index.addUpdateRange(0, m); vaG.index.needsUpdate = true;
        c.kv = [x0, z0, x1 - x0, z1 - z0]; return n;
      };
      /* vẽ ảnh vách sau khi vach() đã chọn ô. n: điểm ảnh trên 100 ô, cùng độ nét với ảnh đất bằng */
      const bakeV = (c, R0, n, kx, kz, ph = { i: 0, m: 1 }) => {
        const [x0, z0, sx, sz] = c.kv, w = Math.max(4, Math.ceil(sx * n / 100)), h = Math.max(4, Math.ceil(sz * n / 100));
        if (ph.i === 0) { huy(c); c.rv2 = anhDat(w, h); }
        const rt = c.rv2; dai(rt, ph);
        sanV.uniforms.khung.value.set(x0, z0, sx, sz); sanV.uniforms.kg.value.set(kx, kz);
        net.bongDa && net.bongDa(c, R0);
        const g = c.mesh.geometry; for (const k of ['position', 'nao', 'mx']) vaG.setAttribute(k, g.attributes[k]);
        const pt = R0.getRenderTarget(), ac = R0.autoClear, cc = R0.getClearColor(new T.Color()), ca = R0.getClearAlpha(); R0.autoClear = true; R0.setClearColor(0x2c2a28, 0.6); R0.setRenderTarget(rt); R0.render(vaSc, sanCam); R0.setRenderTarget(pt); R0.autoClear = ac; R0.setClearColor(cc, ca);
        if (ph.i < ph.m - 1) return false;
        rt.scissorTest = false; if (c.rv) c.rv.dispose(); c.rv = rt; c.rv2 = null;
        if (!c.matV) c.matV = new T.ShaderMaterial({ uniforms: { ...uni, tile: { value: null }, khung: { value: new T.Vector4() }, kg: { value: new T.Vector2() } }, vertexShader: VNHEV, fragmentShader: FNHE });
        const u = c.matV.uniforms; u.tile.value = c.rv.texture; u.khung.value.set(x0, z0, sx, sz); u.kg.value.set(kx, kz);
        c.bytes -= c.bytesV || 0; c.bytesV = w * h * 5.4; c.bytes += c.bytesV; c.densV = n / 100; return true;
      };
      let giuV = null;   // giữ một vật liệu vách để shader của nó không bị bỏ khi dọn bản đồ cũ
      const boV = (c) => { if (c.rv) c.rv.dispose(); if (c.matV) { if (giuV) c.matV.dispose(); else giuV = c.matV; } c.rv = c.matV = c.vk = null; c.bytes -= c.bytesV || 0; c.bytesV = c.densV = 0; if (c.vs) c.vs.fill(0); };
      let ready = false; Promise.all(all.map((t) => t.userData.ok)).then(() => { ready = true; }, (e) => console.error('vật liệu mặt đất', e));

      // ---- số liệu mỗi đỉnh: pháp tuyến mịn, độ che khuất, gờ, chân vách, bóng núi ----
      const PAD = 18, L = R + 2 * PAD, HH = new Float32Array(L * L), HS = new Float32Array(L * L);
      const DIR = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; DIR.push([Math.cos(a), Math.sin(a)]); }
      const AOS = [2.5, 6, 13].flatMap((d) => DIR.map(([a, b]) => [Math.round(a * d) + Math.round(b * d) * L, 1 / d]));
      const NEAR = DIR.map(([a, b]) => Math.round(a * 2.6) + Math.round(b * 2.6) * L), FOOT = [4, 7].flatMap((d) => DIR.map(([a, b]) => Math.round(a * d) + Math.round(b * d) * L));
      const SHD = []; for (let t = 1.2; ; t += 0.9 + t * 0.09) { const x = Math.round(KX * t), z = Math.round(KZ * t); if (Math.abs(x) > PAD || Math.abs(z) > PAD) break; SHD.push([x + z * L, t]); }
      // bóng núi cao hơn 18 ô: dò xa bằng độ cao gốc
      const FAR = []; for (let t = 24; t < 62; t += 3 + t * 0.06) FAR.push([Math.round(KX * t), Math.round(KZ * t), t]);
      const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
      const fill = (c, terr, k0, k1, j0, j1) => {
        const x0 = c.x0 - PAD, z0 = c.z0 - PAD, a0 = Math.max(0, k0), a1 = Math.min(L - 1, k1 + 2 * PAD), b0 = Math.max(0, j0), b1 = Math.min(L - 1, j1 + 2 * PAD);
        for (let j = b0; j <= b1; j++) for (let k = a0; k <= a1; k++) { const x = x0 + k, z = z0 + j; HH[j * L + k] = hAt(x, z) + (terr ? terr.dent(x, z) : 0); }
        for (let j = Math.max(1, b0); j <= Math.min(L - 2, b1); j++) for (let k = Math.max(1, a0); k <= Math.min(L - 2, a1); k++) {
          const q = j * L + k; HS[q] = HH[q] * 0.25 + (HH[q - 1] + HH[q + 1] + HH[q - L] + HH[q + L]) * 0.125 + (HH[q - L - 1] + HH[q - L + 1] + HH[q + L - 1] + HH[q + L + 1]) * 0.0625;
        }
        const g = c.mesh.geometry, A = g.attributes.nao.array, B = g.attributes.mx.array;
        for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
          const q = (j + PAD) * L + k + PAD, h = HS[q], o = (j * R + k) * 4;
          const gx = (HS[q + 1] - HS[q - 1]) * 0.34 + (HS[q + 2] - HS[q - 2]) * 0.08, gz = (HS[q + L] - HS[q - L]) * 0.34 + (HS[q + 2 * L] - HS[q - 2 * L]) * 0.08;
          const l = 127 / Math.sqrt(gx * gx + gz * gz + 1);
          A[o] = -gx * l; A[o + 1] = l; A[o + 2] = -gz * l;
          let s = 0; for (const [d, w] of AOS) { const v = (HS[q + d] - h) * w; if (v > 0) s += v / Math.sqrt(1 + v * v); }
          A[o + 3] = 127 * cl(1 - s / 24 * 1.7);
          let r = 0; for (const d of NEAR) r += h - HS[q + d]; B[o] = 255 * cl((r / 8 - 0.25) * 0.9);
          let f = 0; for (const d of FOOT) { const v = HS[q + d] - h; if (v > f) f = v; } B[o + 1] = 255 * cl((f - 2.2) / 7);
          let m = 1;
          for (const [d, t] of SHD) { const v = 0.5 - (HS[q + d] - h - t) / (0.7 + t * 0.10); if (v < m) { m = v; if (m <= 0) break; } }
          if (m > 0 && h < 34) for (const [dx, dz, t] of FAR) { const v = 0.5 - (hAt(c.x0 + k + dx, c.z0 + j + dz) - h - t) / (0.7 + t * 0.10); if (v < m) { m = v; if (m <= 0) break; } }
          m = cl(m); B[o + 2] = 255 * m * m * (3 - 2 * m); B[o + 3] = 255;
        }
        g.attributes.nao.needsUpdate = true; g.attributes.mx.needsUpdate = true;
      };
      // bản thô khi mảnh vừa vào khung hình: chỉ có độ dốc, phần còn lại được tính nốt trong vài khung sau
      const tho = (c) => {
        const g = c.mesh.geometry, P = g.attributes.position.array, A = g.attributes.nao.array, B = g.attributes.mx.array, Y = (k, j) => P[((j < 0 ? 0 : j > SEG ? SEG : j) * R + (k < 0 ? 0 : k > SEG ? SEG : k)) * 3 + 1];
        for (let j = 0; j <= SEG; j++) for (let k = 0; k <= SEG; k++) {
          const o = (j * R + k) * 4, gx = (Y(k + 1, j) - Y(k - 1, j)) * 0.5, gz = (Y(k, j + 1) - Y(k, j - 1)) * 0.5, l = 127 / Math.sqrt(gx * gx + gz * gz + 1);
          A[o] = -gx * l; A[o + 1] = l; A[o + 2] = -gz * l; A[o + 3] = 112; B[o] = B[o + 1] = 0; B[o + 2] = B[o + 3] = 255;
        }
        g.attributes.nao.needsUpdate = true; g.attributes.mx.needsUpdate = true;
      };
      const attrs = (g) => {
        if (g.attributes.nao) return;
        g.setAttribute('nao', new T.BufferAttribute(new Int8Array(R * R * 4), 4, true));
        g.setAttribute('mx', new T.BufferAttribute(new Uint8Array(R * R * 4), 4, true));
      };

      // ---- đá vụn, cỏ khô: vị trí cố định theo ô bản đồ, chỉ là hình ----
      const rockGeo = (muc) => {
        const g = new T.IcosahedronGeometry(1, muc), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = Math.sin(Math.round(x * 40) * 12.9 + Math.round(y * 40) * 78.2 + Math.round(z * 40) * 37.7) * 43758.5, r = 0.72 + (v - Math.floor(v)) * 0.5; p.setXYZ(i, x * r, y * r, z * r); }
        g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g;
      };
      const coGeo = () => {
        const v = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 13; i++) { const a = r() * 6.283, d = 0.15 + r() * 0.35, o = 0.45 + r() * 0.75, h = 0.55 + r() * 0.55, w = 0.055, x = Math.cos(a), z = Math.sin(a); v.push(x * d - z * w, 0, z * d + x * w, x * d + z * w, 0, z * d - x * w, x * (d + o), h, z * (d + o)); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); return g;
      };
      /* mỗi mảnh đất giữ riêng phần đá vụn, bụi cỏ của nó: ngoài khung nhìn thì three bỏ qua, và không phải chép lại cả danh sách mỗi khi camera sang mảnh khác */
      const nhomV = new T.Group(); nhomV.matrixAutoUpdate = false;
      /* gon: nhìn từ xa (viên đá vụn chỉ vài điểm ảnh) thì dùng khối 20 mặt thay cho 80 mặt */
      const daMin = rockGeo(1), daTho = rockGeo(0), V = [[daMin, M.vun], [coGeo(), M.co]]; let gonK = false;
      const gon = (k) => { if (k === gonK) return false; gonK = k; V[0][0] = k ? daTho : daMin; for (const m of nhomV.children) if (m.material === M.vun) m.geometry.setAttribute('position', V[0][0].attributes.position); return true; };
      const hash = (x, z, k) => { let h = Math.imul(x + 7919 * k, 374761393) ^ Math.imul(z + 104729 * k, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      const gn = (x, z) => { x -= 0.5; z -= 0.5; const g = D.grain, i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = (p, q) => g[(((q % 256) + 256) % 256 * 256 + ((p % 256) + 256) % 256) * 4] / 255; return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v; };
      const fb3 = (x, z) => gn(x, z) * 0.52 + gn(x * 2.3 + 19, z * 2.3 + 19) * 0.3 + gn(x * 5.1 + 7, z * 5.1 + 7) * 0.18;
      /* rải cho một mảnh 100 x 100 ô; onMine: chỗ không đặt */
      const rai = (c, onMine) => {
        const ro = [], co = [];
        for (let j = 0; j < 50; j++) for (let k = 0; k < 50; k++) {
          const x = c.x0 + k * 2 + 1, z = c.z0 + j * 2 + 1, r1 = hash(x, z, 1), r2 = hash(x, z, 2); if (r1 > 0.62) continue;
          const px = x + (hash(x, z, 3) - 0.5) * 2, pz = z + (hash(x, z, 4) - 0.5) * 2, ix = Math.max(3, Math.min(D.cot() - 4, Math.floor(px))), iz = Math.max(3, Math.min(D.hang() - 4, Math.floor(pz))), id = D.ma(ix, iz);
          if (id === 5 || id === 6 || id === 11 || id === 7) continue;
          const h = hAt(ix, iz), dx = Math.abs(hAt(ix + 2, iz) - hAt(ix - 2, iz)), dz = Math.abs(hAt(ix, iz + 2) - hAt(ix, iz - 2)); if (dx + dz > 3.2) continue;
          let foot = 0; for (const [a, b] of DIR) { const v = hAt(Math.round(ix + a * 6), Math.round(iz + b * 6)) - h; if (v > foot) foot = v; }
          const near = foot > 4, moss = fb3(px * 0.085 + 211, pz * 0.085 + 211) + (fb3(px * 0.21 + 31, pz * 0.21 + 31) - 0.5) * 0.32;
          if (moss > 0.55 && id !== 3 && id !== 12 && r2 < 0.52 + (moss - 0.55) * 4) { if (!onMine(px, pz)) co.push(px, h, pz, 0.75 + hash(x, z, 5) * 0.95, r1 * 30, hash(x, z, 6), 0.8 + r2 * 0.6, 0); continue; }
          if (r2 < (near ? 0.62 : id === 10 || id === 12 ? 0.34 : 0.13)) {
            if (onMine(px, pz)) continue;
            const q = hash(x, z, 7), s = (near ? 0.35 + q * q * 1.35 : 0.22 + q * q * q * 0.95); ro.push(px, h + s * 0.12, pz, s, r1 * 30, hash(x, z, 8), 0.45 + hash(x, z, 9) * 0.45, 0);
          }
        }
        c.vun = [new Float32Array(ro), new Float32Array(co)];
      };
      let lastV = '';
      const xoaV = (m) => { nhomV.remove(m); m.geometry.deleteAttribute('position'); m.geometry.index = null; m.geometry.dispose(); }, boVun = (c) => { if (c.vunL) c.vunL.forEach(xoaV); c.vunL = null; };
      const gom = (chunks, on) => {
        const key = on ? chunks.map((c) => c.x0 + '_' + c.z0 + '_' + c.vunV).join() : '';
        if (key === lastV) return false; lastV = key;
        for (const m of nhomV.children) m.visible = false;
        if (on) for (const c of chunks) {
          if (!c.vunL || c.vunLV !== c.vunV) {
            boVun(c); c.vunLV = c.vunV; const h0 = c.h0 || 0, h1 = c.h1 || 0;
            c.vunL = V.flatMap(([base, m], i) => {
              const a = c.vun[i], n = a.length / 8; if (!n) return [];
              const g = new T.InstancedBufferGeometry(), b = new T.InstancedInterleavedBuffer(a, 8); g.setAttribute('position', base.attributes.position); if (base.index) g.setIndex(base.index);
              g.setAttribute('at', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('pr', new T.InterleavedBufferAttribute(b, 4, 4)); g.instanceCount = n;
              g.boundingSphere = new T.Sphere(new T.Vector3(c.x0 + SEG / 2, (h0 + h1) / 2, c.z0 + SEG / 2), Math.hypot(SEG * 0.71, (h1 - h0) / 2) + 4);
              const me = new T.Mesh(g, m); me.matrixAutoUpdate = false; me.onBeforeRender = nhomV.onBeforeRender; nhomV.add(me); return [me];
            });
          }
          for (const m of c.vunL) m.visible = true;
        }
        return true;
      };
      const net = {
        /* mặt đất vừa đổi sang bản đồ khác: danh sách đá vụn đang giữ không còn đúng */
        moi() { lastV = ' '; nhomV.children.slice().forEach(xoaV); },
        M, uni, da, fill, tho, bake, song, vach, bakeV, boV, huy, attrs, rai, gom, gon, vun: [nhomV], ready: () => ready,
        dispose() { for (const t of all) t.dispose(); for (const k in M) M[k].dispose(); for (const v of V) v.g.dispose(); },
      };
      return net;
    },
  };
})();
