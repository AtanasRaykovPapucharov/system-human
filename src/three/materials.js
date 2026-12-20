import * as THREE from 'three'

/** Fresnel "hologram" material for the skin shell. */
export function hologramMaterial(color = '#46d4c0') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 0.2 },
      uPower: { value: 2.2 },
      uTime: { value: 0 },
      uScan: { value: 1 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vY = wp.y;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPower;
      uniform float uTime;
      uniform float uScan;
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
        float lines = 0.5 + 0.5 * sin(vY * 420.0);
        float scan = smoothstep(0.06, 0.0, abs(fract(uTime * 0.08) * 2.1 - 0.05 - vY)) * uScan;
        float a = uOpacity * (0.12 + 0.88 * f) * (0.82 + 0.18 * lines) + scan * 0.18 * uOpacity * 4.0;
        gl_FragColor = vec4(uColor * (0.6 + 0.7 * f + scan), clamp(a, 0.0, 1.0));
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide
  })
}

/** Additive fresnel rim used to make highlighted organs glow. */
export function haloMaterial(color = '#ffffff') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uStrength: { value: 1 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec3 p = position + normal * 0.0016;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6);
        gl_FragColor = vec4(uColor * f * uStrength, f * uStrength);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
}

export function organMaterial({ color, roughness = 0.55, doubleSide = false }) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness: 0.02,
    envMapIntensity: 0.75,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
  })
}
