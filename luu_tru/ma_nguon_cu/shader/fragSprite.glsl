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
varying vec2 UV;
varying float vType;
varying float shadow;
void main(){
 int typeID=int(vType+.5);
 vec2 uv=UV;

  vec2 q=vec2(typeID%3,typeID/3);
  if(typeID==5)uv.y=uv.y*.51+.204;
  vec4 c=texture(art,(q+uv*.984+.008)/3.);
  if(c.a<.41)discard;
  gl_FragColor=vec4(toLin(tonef(c.rgb*vec3(.67,.63,.75)*(.55+.45*shadow))),1.);
  #include <colorspace_fragment>
}
