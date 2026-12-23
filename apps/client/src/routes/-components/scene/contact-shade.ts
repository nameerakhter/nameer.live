import * as THREE from 'three'

const MAX_OCCLUDERS = 12

export const occluders = {
  value: Array.from({ length: MAX_OCCLUDERS }, () => new THREE.Vector4(0, 99, 0, 1)),
}
export function applyContactShade(material: THREE.MeshStandardMaterial) {
  const previous = material.onBeforeCompile
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer)
    shader.uniforms.uOccluders = occluders
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGround;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGround; uniform vec4 uOccluders[${MAX_OCCLUDERS}];`)
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
        {
          float open = 1.0;
          for (int i = 0; i < ${MAX_OCCLUDERS}; i++) {
            vec4 o = uOccluders[i];
            float h = max(o.y - vGround.y, 0.0);
            float d = max(length(vGround.xz - o.xz) - o.w, 0.0);
            open *= 1.0 - 0.8 * exp(-d * 2.6 / (1.0 + h * 2.0)) / (1.0 + h * h * 1.6);
          }
          reflectedLight.indirectDiffuse *= open;
          reflectedLight.indirectSpecular *= open;
          reflectedLight.directDiffuse *= mix(1.0, open, 0.45);
        }`,
      )
  }
}

