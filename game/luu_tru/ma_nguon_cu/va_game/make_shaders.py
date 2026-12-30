# Tạo các chuỗi shader cho game từ shader của phòng xem V33 (đã trích sẵn ở /tmp/v33/frag.glsl)
import re, json
t = open('/tmp/v33/frag.glsl').read()
t = t.lstrip('"')
# bỏ phần đầu tới hết khai báo biến vào
a = t.index('float noise(vec2 p)')
lib = t[a:t.index('void main(){')]
lib = lib.replace('vec3 V=vec3(-sin(view.x)*cos(view.y),cos(view.x)*cos(view.y),sin(view.y));', 'vec3 V=Vdir;')
assert 'Vdir' in lib
main_src = t[t.index('void main(){'):]
# --- khối sprite (pass==1) và đá (pass==2)
i1 = main_src.index(' if(pass==1){'); i2 = main_src.index(' vec3 N=normalize(cross(dFdx(pos),dFdy(pos)))')
i3 = main_src.index(' if(pass==2){'); i4 = main_src.index(' float steep=1.-N.z;')
sprite_body = main_src[i1 + len(' if(pass==1){'):main_src.index('\n }\n', i1)]
rock_body = main_src[i3 + len(' if(pass==2){'):main_src.index('\n }\n', i3)]
terrain_body = main_src[i4:]
terrain_body = terrain_body.rstrip().rstrip('"').rstrip()
assert terrain_body.endswith('}')
terrain_body = terrain_body[:terrain_body.rindex('color=vec4(col,1.);')] + 'col=max(col,vec3(0.));\n vec3 lo=col/12.92,hi=pow((col+.055)/1.055,vec3(2.4));\n gl_FragColor=vec4(mix(lo,hi,step(vec3(.04045),col)),1.);\n #include <colorspace_fragment>\n}\n'
terrain_body = terrain_body.replace('gl_FragCoord.xy/chunk.w-vec2(.5,.5*cam.w/cam.z)', 'gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x)')
old_tac = terrain_body[terrain_body.index(' if(view.z>.5){'):terrain_body.index(' float mist=')]
new_tac = ''' if(tact30>.5){
  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);
  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);
  if(id==7)col+=vec3(.43,.24,.0);
  vec2 delta30=max(fwidth(p),vec2(.001));
  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;
  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));
  col+=grid30*vec3(.05,.16,.19);
 }
'''
terrain_body = terrain_body.replace(old_tac, new_tac)
assert 'chunk.w' not in terrain_body and 'view.' not in terrain_body, re.findall(r'.{30}(?:chunk|view)\..{20}', terrain_body)


# ---- chế độ NHẸ (LITE): bớt số lần đọc ảnh nhiễu ----
fb_line = 'float fb(vec2 p){return noise(p)*.42+noise(p*2.18)*.255+noise(p*5.)*.17+noise(p*13.2)*.105+noise(p*37.)*.05;}'
assert fb_line in lib
lib = lib.replace(fb_line, '#ifdef LITE\nfloat fb(vec2 p){return noise(p)*.62+noise(p*3.7)*.38;}\n#else\n' + fb_line + '\n#endif')
lava_loop_start = ' for(int i=0;i<6;i++){'
assert terrain_body.count(lava_loop_start) == 1
i = terrain_body.index(lava_loop_start); j = terrain_body.index('\n }\n', i) + 4
terrain_body = terrain_body[:i] + '#ifndef LITE\n' + terrain_body[i:j] + '#endif\n' + terrain_body[j:]
loop8 = ' for(int j=0;j<8;j++){'
assert terrain_body.count(loop8) == 1
i = terrain_body.index(loop8); j = terrain_body.index('\n }\n', i) + 4
body8 = terrain_body[i:j].replace(loop8, ' for(int j=0;j<8;j+=JSTEP){')
terrain_body = terrain_body[:i] + '#ifdef LITE\n#define JSTEP 2\n#else\n#define JSTEP 1\n#endif\n' + body8 + ' edge*=float(JSTEP);ridge*=float(JSTEP);sunrim*=float(JSTEP);foot*=float(JSTEP);\n' + terrain_body[j:]

head = '''uniform sampler2D terrain,grain,art;
uniform vec3 Vdir;
uniform vec2 res;
uniform float tact30;
vec4 cell(vec2 p){
 ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));
 return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);
}
float ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}
vec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
'''
frag_terrain = head + 'varying vec3 vW;\nvarying float shadow;\n' + lib + '''void main(){
 vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;
''' + terrain_body
sb = sprite_body.replace('  vec2 uv=UV;\n', '', 1)
sb = sb.replace('color=vec4(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow),1.);return;', 'gl_FragColor=vec4(toLin(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow)),1.);\n  #include <colorspace_fragment>')
assert 'toLin' in sb
frag_sprite = head + 'varying vec2 UV;\nvarying float vType;\nvarying float shadow;\nvoid main(){\n int typeID=int(vType+.5);\n vec2 uv=UV;\n' + sb + '\n}\n'
# sprite_body dùng biến q, c...; giữ nguyên
frag_rock = head + 'varying vec3 vW;\nvarying float vM;\nvarying float vType;\nvarying float shadow;\n' + lib + '''void main(){
 int typeID=int(vType+.5);vec2 UV=vec2(vM,1.);
 vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;float z=pos.z;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;
''' + rock_body.replace('color=vec4(c*vec3(.81,.80,.87),1.);return;', 'gl_FragColor=vec4(toLin(c*vec3(.81,.80,.87)),1.);\n  #include <colorspace_fragment>') + '\n}\n'
# rock_body kết thúc bằng 'return;' trong khối pass==2 -> đã bỏ, còn lại thêm màu thẳng
vert_terrain = '''uniform sampler2D terrain;
varying vec3 vW;
varying float shadow;
void main(){
 vW=position;
 ivec2 i=clamp(ivec2(floor(position.xz)),ivec2(0),ivec2(5399,599));
 shadow=texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0).a;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
'''
vert_sprite = '''uniform sampler2D terrain;
uniform vec2 sc;
attribute vec4 item;
attribute vec2 kind;
attribute vec2 corner;
varying vec2 UV;
varying float vType;
varying float shadow;
vec4 cell(vec2 p){
 ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));
 return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);
}
float ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}
void main(){
 UV=corner;vType=kind.x;
 vec2 pt=item.xy;float h=ht(pt)+.25;
 float edge=UV.x-.5;
 if(kind.x>4.5&&kind.x<5.5){
  pt+=vec2(edge*item.z,(UV.y-.5)*item.w);h=.86;
 }else{
  pt.x+=item.z*edge;
  pt.y+=item.w*(UV.y-.73)*sc.x;
  h+=(.73-UV.y)*item.w*sc.y;
 }
 shadow=cell(pt).a;
 gl_Position=projectionMatrix*viewMatrix*vec4(pt.x,h,pt.y,1.);
}
'''
vert_rock = '''uniform sampler2D terrain;
attribute vec4 item;
attribute vec2 kind;
attribute float aw;
varying vec3 vW;
varying float vM;
varying float vType;
varying float shadow;
vec4 cell(vec2 p){
 ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));
 return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);
}
float ht(vec2 p){vec4 s=cell(p);return s.b*63.75-3.;}
void main(){
 float c=cos(kind.y),s=sin(kind.y);
 vec2 pt=item.xy+mat2(c,s,-s,c)*position.xy*item.z;
 float h=ht(item.xy)+position.z*item.z;
 vW=vec3(pt.x,h,pt.y);vM=aw;vType=kind.x;
 shadow=cell(pt).a;
 gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}
'''

# ================= V36b: tính sẵn mặt đất (BAKE) + độ sáng (tone) =================
TONE_DECL = 'uniform vec2 tone;\nvec3 tonef(vec3 c){return pow(max(c,vec3(0.)),vec3(tone.x))*tone.y;}\n'
def need(src, old, new, cnt=1):
    assert src.count(old) == cnt, (src.count(old), old[:60])
    return src.replace(old, new)

# --- shader mặt đất đầy đủ: thêm chế độ BAKE (không viền tối, không lớp chiến thuật, không đổi màu) ---
ft = frag_terrain
ft = need(ft, 'uniform float tact30;\n', 'uniform float tact30;\n' + TONE_DECL, 1)
tac_start = ft.index(' if(tact30>.5){')
tac_end = ft.index(' float mist=')
tac = ft[tac_start:tac_end]
ft = ft[:tac_start] + ft[tac_end:]
mod = ' col*=.75+.32*smoothstep(.29,.71,fb(p*.033));\n'
assert ft.count(mod) == 1
ft = ft.replace(mod, mod + '#ifndef BAKE\n col=tonef(col);\n' + tac + '#endif\n')
vig = ' col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));\n'
ft = need(ft, vig, '#ifndef BAKE\n' + vig + '#endif\n')
tail = ' col=max(col,vec3(0.));\n vec3 lo=col/12.92,hi=pow((col+.055)/1.055,vec3(2.4));\n gl_FragColor=vec4(mix(lo,hi,step(vec3(.04045),col)),1.);\n #include <colorspace_fragment>\n'
ft = need(ft, tail, '#ifdef BAKE\n gl_FragColor=vec4(clamp(col,vec3(0.),vec3(1.)),1.);\n#else\n' + tail + '#endif\n')
frag_terrain = ft

# --- hình dán và đá: áp độ sáng ---
frag_sprite = need(frag_sprite, 'uniform float tact30;\n', 'uniform float tact30;\n' + TONE_DECL)
frag_sprite = need(frag_sprite, 'toLin(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow))', 'toLin(tonef(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow)))')
frag_rock = need(frag_rock, 'uniform float tact30;\n', 'uniform float tact30;\n' + TONE_DECL)
frag_rock = need(frag_rock, 'toLin(c*vec3(.81,.80,.87))', 'toLin(tonef(c*vec3(.81,.80,.87)))')

# --- shader dán ảnh tính sẵn (chạy khi chơi): 1 lần đọc ảnh + độ sáng + lớp chiến thuật + viền tối ---
vert_baked = """uniform sampler2D terrain;
uniform vec4 rect;
uniform vec2 sc;
varying vec3 vW;
varying vec2 vUvB;
void main(){
 vW=position;
 vUvB=vec2((position.x-rect.x)/rect.z,(position.y*sc.y-position.z*sc.x-rect.y)/rect.w);
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
"""
frag_baked = """uniform sampler2D terrain,tile;
uniform vec2 res;
uniform float tact30;
""" + TONE_DECL + """vec4 cell(vec2 p){
 ivec2 i=clamp(ivec2(floor(p)),ivec2(0),ivec2(5399,599));
 return texelFetch(terrain,ivec2(i.x%2700,i.y+600*(i.x/2700)),0);
}
vec3 toLin(vec3 c){c=max(c,vec3(0.));return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
varying vec3 vW;
varying vec2 vUvB;
void main(){
 vec3 col=tonef(texture(tile,vUvB).rgb);
 if(tact30>.5){
  vec3 pos=vec3(vW.x,vW.z,vW.y);vec2 p=pos.xy;
  vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));if(N.z<0.)N=-N;
  float steep=1.-N.z;
  int id=int(round(cell(p+.5).g*255.))%16;
  if(steep>.55 && (id==5||id==6||id==11||id==7||id==8||id==9)) id=2;
  if(id==8)col=mix(col,vec3(.98,.69,.24),.37);
  if(id==9)col=mix(col,vec3(.25,.92,.91),.48);
  if(id==7)col+=vec3(.43,.24,.0);
  vec2 delta30=max(fwidth(p),vec2(.001));
  vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;
  float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));
  col+=grid30*vec3(.05,.16,.19);
 }
 col*=1.-.36*smoothstep(.45,1.4,length((gl_FragCoord.xy/res.x-vec2(.5,.5*res.y/res.x))*2.));
 gl_FragColor=vec4(toLin(col),1.);
 #include <colorspace_fragment>
}
"""
json.dump({'fragBaked': frag_baked, 'vertBaked': vert_baked, 'fragTerrain': frag_terrain, 'fragSprite': frag_sprite, 'fragRock': frag_rock, 'vertTerrain': vert_terrain, 'vertSprite': vert_sprite, 'vertRock': vert_rock}, open('/home/claude/v36/build/shaders.json', 'w'))
for k, v in [('fragTerrain', frag_terrain), ('fragSprite', frag_sprite), ('fragRock', frag_rock)]:
    open(f'/home/claude/v36/build/{k}.glsl', 'w').write(v)
print('ok', len(frag_terrain), len(frag_sprite), len(frag_rock))
print(frag_sprite[-600:]); print('---'); print(frag_rock[-300:])
