/** Surface: relief, ocean glint, clouds with shadows, night-side lights. One draw call. */
export const planetVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vEastW;
  varying vec3 vPositionW;

  void main() {
    vUv = uv;
    vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), normal) + vec3(1e-5, 0.0, 0.0));
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vEastW = normalize(mat3(modelMatrix) * east);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPositionW = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const planetFragment = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uHeight;
  uniform sampler2D uClouds;
  uniform sampler2D uLights;
  uniform vec3 uSun;
  uniform vec2 uTexel;
  uniform float uCloudShift;
  uniform sampler2D uModules;
  uniform sampler2D uCoast;
  uniform float uActive;
  uniform float uGlow;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vEastW;
  varying vec3 vPositionW;

  /** x: inside of the active land, y: its coastline. */
  vec2 activeLand() {
    float owner = floor(texture2D(uModules, vUv).r * 255.0 / 32.0 + 0.01);
    if (uGlow < 0.004 || abs(owner - uActive) > 0.4) return vec2(0.0);
    float coast = texture2D(uCoast, vUv).r - 0.5;
    return vec2(smoothstep(-0.02, 0.05, coast), 1.0 - smoothstep(0.03, 0.085, abs(coast))) * uGlow;
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 E = normalize(vEastW - N * dot(vEastW, N));
    vec3 U = cross(N, E);
    vec3 V = normalize(cameraPosition - vPositionW);

    float hE = texture2D(uHeight, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uHeight, vUv - vec2(uTexel.x, 0.0)).r;
    float hN = texture2D(uHeight, vUv + vec2(0.0, uTexel.y)).r - texture2D(uHeight, vUv - vec2(0.0, uTexel.y)).r;
    vec3 bumped = normalize(N - 1.9 * (hE * E + hN * U));

    float sun = dot(N, uSun);
    float day = smoothstep(-0.12, 0.22, sun);
    float light = max(dot(bumped, uSun), 0.0) * day;

    vec3 surface = texture2D(uColor, vUv).rgb;
    float ocean = 1.0 - smoothstep(0.0, 0.03, texture2D(uHeight, vUv).r);

    vec2 cloudUv = vec2(vUv.x + uCloudShift, vUv.y);
    float cloud = texture2D(uClouds, cloudUv).r;
    vec2 toSun = vec2(dot(uSun, E), dot(uSun, U));
    float shadow = texture2D(uClouds, cloudUv + toSun * 0.005).r;

    vec3 color = surface * (light * 2.15 * (1.0 - shadow * 0.45) + 0.02);

    vec3 H = normalize(uSun + V);
    float glint = pow(max(dot(N, H), 0.0), 60.0) * 0.32 + pow(max(dot(N, H), 0.0), 12.0) * 0.05;
    color += vec3(1.0, 0.86, 0.66) * glint * ocean * day * (1.0 - cloud);

    // Warm light where the sun is low, as seen from orbit.
    vec3 sunTint = mix(vec3(1.0, 0.56, 0.32), vec3(1.0), smoothstep(0.0, 0.34, sun));
    color *= sunTint;
    color = mix(color, vec3(0.92, 0.95, 1.0) * sunTint * (max(sun, 0.0) * 1.25 * day + 0.01), cloud * 0.86);

    float night = 1.0 - smoothstep(-0.2, 0.04, sun);
    float settlement = texture2D(uLights, vUv).r;
    color += vec3(1.0, 0.68, 0.34) * settlement * settlement * night * (1.0 - cloud * 0.7) * 1.1;

    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    color += vec3(0.24, 0.5, 0.95) * rim * smoothstep(-0.2, 0.5, sun) * 0.75;

    vec2 land = activeLand();
    color += surface * land.x * (0.34 + 0.35 * day) + vec3(1.0, 0.76, 0.42) * (land.y * 0.75 + land.x * 0.035);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Atmosphere: brightness falls off with the height at which each view ray passes the planet. */
export const atmosphereVertex = /* glsl */ `
  varying vec3 vPositionW;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPositionW = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const atmosphereFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uCenter;
  varying vec3 vPositionW;
  void main() {
    vec3 eye = cameraPosition - uCenter;
    vec3 ray = normalize(vPositionW - cameraPosition);
    vec3 closest = eye - ray * dot(eye, ray);
    float altitude = max(length(closest) - 1.0, 0.0);
    float glow = exp(-altitude * 38.0) * 0.5 + exp(-altitude * 14.0) * 0.05;
    float lit = smoothstep(-0.35, 0.6, dot(normalize(closest), uSun));
    float edge = 1.0 - smoothstep(0.08, 0.2, altitude);
    gl_FragColor = vec4(vec3(0.3, 0.58, 1.0) * glow * lit * edge, 1.0);
    #include <colorspace_fragment>
  }
`;

export const starsVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aTint;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDrift;
  uniform vec3 uStream;
  uniform vec3 uBox;
  varying vec3 vTint;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p += uDrift * vec3(sin(uTime * 0.11 + aPhase), cos(uTime * 0.09 + aPhase * 1.7), sin(uTime * 0.07 + aPhase * 2.3));
    // Dust streams past and re-enters on the other side, so the globe appears to travel.
    if (uBox.x > 0.0) p = mod(p + uStream * uTime + uBox * 0.5, uBox) - uBox * 0.5;
    vTint = aTint;
    vAlpha = 0.82 + 0.18 * sin(uTime * 0.8 + aPhase * 6.0);
    gl_PointSize = aSize * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const starsFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(vTint, (1.0 - smoothstep(0.35, 1.0, d)) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

export const skyVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyFragment = /* glsl */ `
  uniform sampler2D uSky;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    // The image covers 67.5 of the sky's 180 degrees. The rest is empty space.
    float v = (vUv.y - 0.5) * (180.0 / 67.5) + 0.5;
    vec3 band = texture2D(uSky, vec2(vUv.x, clamp(v, 0.002, 0.998))).rgb;
    vec3 color = band * 0.62 + vec3(0.0009, 0.0018, 0.004);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    // Fine grain hides colour steps in the darkest areas.
    gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  }
`;

export const streakFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - smoothstep(0.0, 1.0, abs(vUv.y - 0.5) * 2.0);
    gl_FragColor = vec4(vec3(0.85, 0.93, 1.0), pow(vUv.x, 3.0) * across * across * uOpacity);
    #include <colorspace_fragment>
  }
`;

export const streakVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
