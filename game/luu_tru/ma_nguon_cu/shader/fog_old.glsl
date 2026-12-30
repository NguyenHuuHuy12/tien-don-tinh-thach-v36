precision highp float;
uniform sampler2D heights, vis, mist, noise;
uniform vec2 mapSize, visSize, res; uniform vec3 cam; uniform float time, sp, cp, war, haze;
varying vec2 vUv;
float ground(vec2 p){ return texture(heights, (p / 2.0 + 0.5) / (mapSize / 2.0 + 1.0)).r * 42.5 - 4.0; }
float nz(vec2 p){ return textureLod(noise, p, 1.0).r; }
void main(){
  float sx = (vUv.x - 0.5) * res.x / cam.z, sy = (0.5 - vUv.y) * res.y / cam.z;
  float x = cam.x + sx, y = 40.0, z = 0.0, over = 1.0;
  for (int k = 0; k < 20; k++) {
    z = cam.y + (sy + y * cp) / sp;
    float gap = y - ground(vec2(x, z));
    if (gap <= 0.0) { y += 2.3 * (-gap) / (over - gap); break; }   // nội suy cho mép sương không bị bậc thang
    over = gap; y -= 2.3;
  }
  z = cam.y + (sy + y * cp) / sp;
  vec2 p = vec2(x, z);
  float c1 = nz(p * 0.0042 + vec2(time * 0.0065, time * 0.0021)), c2 = nz(p * 0.0125 - vec2(time * 0.0118, -time * 0.0044)), c3 = nz(p * 0.031 + vec2(time * 0.019, time * 0.027));
  float cloud = smoothstep(0.34, 0.68, c1 * 0.52 + c2 * 0.33 + c3 * 0.15);
  // vùng ta không nhìn thấy
  vec2 warp = vec2(c2, c3) - 0.5;
  vec2 v = texture(vis, (p + warp * 16.0) / (visSize * ${Dm.toFixed(1)})).rg;
  float dark = war * (1.0 - smoothstep(0.08, 0.92, v.r));
  float aw = dark * mix(0.86, 0.5, v.g) * (0.86 + 0.2 * cloud);
  vec3 cw = mix(vec3(0.012, 0.016, 0.034), vec3(0.1, 0.125, 0.205), cloud * (0.45 + 0.55 * c3));
  // sương trôi
  vec4 m = texture(mist, (p + warp * 22.0) / mapSize);
  float low = 1.0 - smoothstep(2.5, 9.0, y);
  float bank = smoothstep(0.5, 0.67, c1 * 0.65 + c2 * 0.35);
  float am = haze * low * clamp(m.r * (0.16 + 0.84 * cloud) * 0.66 + bank * 0.24, 0.0, 0.68) * (0.55 + 0.75 * smoothstep(0.3, 0.7, c3));
  am *= mix(1.0, 0.55, dark);
  vec3 cm = vec3(0.25, 0.3, 0.45);
  cm = mix(cm, vec3(0.19, 0.46, 0.23), clamp(m.g * 1.3, 0.0, 1.0));
  cm = mix(cm, vec3(0.55, 0.2, 0.09), clamp(m.b * 1.3, 0.0, 1.0));
  cm *= mix(1.0, 0.4, dark) * (0.8 + 0.45 * c2);
  float a = am + aw * (1.0 - am);
  vec3 col = cm * am + cw * aw * (1.0 - am);                  // màu đã nhân sẵn độ đục
  // mép bản đồ chìm dần vào bóng tối, không để lộ đường cắt
  float off = max(max(-p.x, -p.y), max(p.x - mapSize.x, p.y - mapSize.y));
  float rim = smoothstep(-8.5, -1.0, off + (c3 - 0.5) * 5.0);
  col = mix(col, mix(vec3(0.0035, 0.0045, 0.01), vec3(0.03, 0.04, 0.075), cloud * 0.6), rim);
  a = mix(a, 1.0, rim);
  if (a < 0.004) discard;
  gl_FragColor = vec4(col, a);
}