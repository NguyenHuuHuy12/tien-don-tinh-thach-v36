/**
 * Tông màu ACES và vật liệu chung.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var ky = `vec3 acesFit(vec3 v){ v *= 2.0; v = mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777) * v;
  v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  return clamp(mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602) * v, 0.0, 1.0); }
`;
function Of(s) {
  return (
    (s.onBeforeCompile = (t) => {
      t.fragmentShader =
        ky +
        t.fragmentShader.replace(
          "#include <tonemapping_fragment>",
          "gl_FragColor.rgb = acesFit(gl_FragColor.rgb);"
        );
    }),
    (s.customProgramCacheKey = () => "filmic"),
    s
  );
}
function Hf(s, t, e, n, i) {
  let r = new jn({
    vertexColors: !0,
    map: s,
    roughness: 0.42,
    metalness: 0.55,
    envMapIntensity: 0.95,
  });
  return (
    (r.onBeforeCompile = (o) => {
      ((o.uniforms.rimColor = { value: new Lt(t).multiplyScalar(e) }),
        (o.uniforms.emisK = { value: n }),
        (o.uniforms.glowK = { value: i }),
        (o.vertexShader =
          `attribute float tx; attribute vec3 emis; varying float vTx; varying vec3 vEmis;
` +
          o.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
 vTx = tx; vEmis = emis;`
          )),
        (o.fragmentShader =
          ky +
          `varying float vTx; varying vec3 vEmis; uniform vec3 rimColor; uniform float emisK, glowK;
` +
          o.fragmentShader
            .replace(
              "#include <map_fragment>",
              "diffuseColor *= mix(vec4(1.0), texture2D(map, vMapUv), vTx);"
            )
            .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vEmis * emisK;")
            .replace(
              "#include <tonemapping_fragment>",
              "gl_FragColor.rgb = acesFit(gl_FragColor.rgb) + vEmis * glowK + rimColor * pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.2);"
            )));
    }),
    (r.customProgramCacheKey = () => "unit" + t + n),
    r
  );
}
