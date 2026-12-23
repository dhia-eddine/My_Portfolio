/**
 * A field of points that drifts like dunes. It rises when it loads, swells
 * under the pointer and ripples where you press. One draw call, plain WebGL,
 * so it costs a few kilobytes instead of a 3D library.
 */

const GROUND = -1.4; // height of the field, in world units
const WIDTH = 28;
const DEPTH = 17;
const RIPPLES = 4;
const CAMERA = [0, 1.1, 7.5];
const FOV = (50 * Math.PI) / 180;

/** Valley, slope and crest colours. Light needs ink on paper, dark needs glow. */
const PALETTES = {
  dark: { valley: [0.24, 0.15, 0.52], slope: [0.53, 0.34, 1], crest: [0.9, 0.86, 1], glow: true },
  light: { valley: [0.7, 0.64, 0.93], slope: [0.44, 0.24, 0.95], crest: [0.2, 0.08, 0.5], glow: false },
};

const VERTEX = `
precision highp float;
attribute vec3 aPoint; // x, z, random
uniform mat4 uView;
uniform float uTime, uRise, uScale;
uniform vec3 uPointer; // x, z, strength
uniform vec3 uRipples[${RIPPLES}]; // x, z, age
varying float vHeight, vAlpha;

vec4 permute(vec4 x) { return mod((x * 34.0 + 1.0) * x, 289.0); }

// 3D simplex noise by Ian McEwan, Ashima Arts
float noise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - 0.5;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec4 j = p - 49.0 * floor(p / 49.0);
  vec4 gx = floor(j / 7.0);
  vec4 gy = floor(j - 7.0 * gx);
  vec4 x = (gx * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 y = (gy * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x);
  vec3 g1 = vec3(a0.zw, h.y);
  vec3 g2 = vec3(a1.xy, h.z);
  vec3 g3 = vec3(a1.zw, h.w);
  vec4 n = inversesqrt(vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3)));
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(g0 * n.x, x0), dot(g1 * n.y, x1), dot(g2 * n.z, x2), dot(g3 * n.w, x3)));
}

void main() {
  float t = uTime * 0.14;
  vec2 at = aPoint.xy;
  float height = noise(vec3(at.x * 0.16 + t, at.y * 0.16, t * 0.6)) * 1.15
    + noise(vec3(at.x * 0.45 - t * 0.7, at.y * 0.45, t)) * 0.32;
  height *= uRise;

  vec2 toPointer = at - uPointer.xy;
  height += uPointer.z * 0.85 * exp(-dot(toPointer, toPointer) * 0.32);

  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uRipples[i].z;
    float off = distance(at, uRipples[i].xy) - age * 4.2;
    height += 0.75 * exp(-off * off * 1.4) * exp(-age * 1.15) * step(0.001, age);
  }

  vec4 place = uView * vec4(at.x, height, at.y, 1.0);
  gl_Position = place;
  vHeight = height;
  float edge = length(vec2(at.x / ${(WIDTH / 2).toFixed(1)}, at.y / ${(DEPTH / 2 + 2).toFixed(1)}));
  float twinkle = 0.62 + 0.38 * sin(uTime * (0.6 + aPoint.z) + aPoint.z * 40.0);
  vAlpha = (1.0 - smoothstep(0.5, 1.0, edge)) * twinkle * uRise;
  float size = 1.3 + aPoint.z * 1.5;
  size *= 1.0 + smoothstep(0.5, 1.4, height) * 0.9;
  gl_PointSize = min(size * uScale * 8.0 / place.w, 26.0 * uScale);
}`;

const FRAGMENT = `
precision mediump float;
uniform vec3 uValley, uSlope, uCrest;
varying float vHeight, vAlpha;

void main() {
  float alpha = (1.0 - smoothstep(0.14, 0.5, length(gl_PointCoord - 0.5))) * vAlpha;
  vec3 color = mix(uValley, uSlope, smoothstep(-1.1, 0.9, vHeight));
  color = mix(color, uCrest, smoothstep(0.7, 1.5, vHeight));
  gl_FragColor = vec4(color * alpha, alpha);
}`;

/** Projection times camera, looking at the origin from CAMERA. Column major. */
export const viewMatrix = (aspect, tiltX, tiltZ) => {
  const f = 1 / Math.tan(FOV / 2);
  const near = 0.1;
  const far = 60;
  const [, y, z] = CAMERA;
  const length = Math.hypot(y, z);
  const s = y / length; // the camera looks slightly down
  const c = z / length;
  // Field to world: lean with the pointer, then drop to the ground.
  const [cz, sz] = [Math.cos(tiltZ), Math.sin(tiltZ)];
  const [cx, sx] = [Math.cos(tiltX), Math.sin(tiltX)];
  const columns = [
    [cz, sz, 0, 0],
    [-sz * cx, cz * cx, sx, 0],
    [sz * sx, -cz * sx, cx, 0],
    [0, GROUND, 0, 1],
  ];
  return new Float32Array(
    columns.flatMap(([wx, wy, wz, w]) => {
      const vy = c * wy - s * wz;
      const vz = s * wy + c * wz - length * w;
      return [
        (f / aspect) * wx,
        f * vy,
        ((far + near) / (near - far)) * vz + ((2 * far * near) / (near - far)) * w,
        -vz,
      ];
    }),
  );
};

/** Where a point on the canvas (-1 to 1) meets the ground. Null above the horizon. */
export const groundAt = (x, y, aspect) => {
  const t = Math.tan(FOV / 2);
  const [, cy, cz] = CAMERA;
  const length = Math.hypot(cy, cz);
  const [s, c] = [cy / length, cz / length];
  const ray = [x * t * aspect, y * t * c - s, -y * t * s - c];
  if (ray[1] > -0.02) return null;
  const far = (GROUND - cy) / ray[1];
  return [ray[0] * far, cz + ray[2] * far];
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

export const createDunes = (canvas, { theme, still }) => {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Dunes could not start:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const at = (name) => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(
    ["uView", "uTime", "uRise", "uScale", "uPointer", "uRipples", "uValley", "uSlope", "uCrest"].map(
      (name) => [name, at(name)],
    ),
  );

  const small = window.innerWidth < 768;
  const [columns, rows] = small ? [210, 90] : [250, 140];
  const points = new Float32Array(columns * rows * 3);
  for (let i = 0; i < columns * rows; i++) {
    points[i * 3] = ((i % columns) / (columns - 1) - 0.5) * WIDTH;
    points[i * 3 + 1] = (Math.floor(i / columns) / (rows - 1) - 0.5) * DEPTH;
    points[i * 3 + 2] = Math.random();
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, "aPoint");
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);

  const pointer = { x: 0, z: 0, strength: 0, target: 0, tiltX: 0, tiltZ: 0, toX: 0, toZ: 0 };
  const ripples = new Float32Array(RIPPLES * 3);
  let nextRipple = 0;
  let time = still ? 9 : 0;
  let rise = still ? 1 : 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  let aspect = 1;

  const draw = () => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uniforms.uView, false, viewMatrix(aspect, pointer.tiltX, pointer.tiltZ));
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uRise, 1 - (1 - rise) ** 3);
    gl.uniform3f(uniforms.uPointer, pointer.x, pointer.z, pointer.strength);
    gl.uniform3fv(uniforms.uRipples, ripples);
    gl.drawArrays(gl.POINTS, 0, columns * rows);
  };

  const tick = (now) => {
    const elapsed = (now - last) / 1000;
    const step = Math.min(0.05, elapsed); // no jumps after a slow frame
    last = now;
    time += step;
    rise = Math.min(1, rise + elapsed / 1.8);
    const ease = 1 - Math.exp(-step * 4);
    pointer.strength += (pointer.target - pointer.strength) * ease;
    pointer.tiltX += (pointer.toX - pointer.tiltX) * ease * 0.6;
    pointer.tiltZ += (pointer.toZ - pointer.tiltZ) * ease * 0.6;
    for (let i = 2; i < ripples.length; i += 3) if (ripples[i]) ripples[i] += step;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (still) draw();
    else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const locate = (clientX, clientY) => {
    const box = canvas.getBoundingClientRect();
    const x = ((clientX - box.left) / box.width) * 2 - 1;
    const y = 1 - ((clientY - box.top) / box.height) * 2;
    return { x, y, ground: groundAt(x, y, aspect) };
  };

  const stage = {
    resize() {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      aspect = canvas.width / Math.max(1, canvas.height);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uScale, ratio);
      if (still || !visible) draw();
    },
    setTheme(name) {
      const { valley, slope, crest, glow } = PALETTES[name];
      gl.uniform3fv(uniforms.uValley, valley);
      gl.uniform3fv(uniforms.uSlope, slope);
      gl.uniform3fv(uniforms.uCrest, crest);
      gl.blendFunc(gl.ONE, glow ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      if (still) draw();
    },
    setVisible(value) {
      visible = value;
      run();
    },
    point(clientX, clientY) {
      const { x, y, ground } = locate(clientX, clientY);
      pointer.toZ = x * 0.04;
      pointer.toX = -y * 0.02;
      pointer.target = ground ? 1 : 0;
      if (ground) [pointer.x, pointer.z] = ground;
    },
    leave() {
      pointer.target = 0;
    },
    ripple(clientX, clientY) {
      const { ground } = locate(clientX, clientY);
      if (!ground) return;
      ripples.set([...ground, 0.01], nextRipple * 3);
      nextRipple = (nextRipple + 1) % RIPPLES;
    },
    dispose() {
      // The context stays with its canvas, so mounting again can reuse it.
      cancelAnimationFrame(frame);
      gl.deleteProgram(program);
    },
  };
  stage.setTheme(theme);
  stage.resize();
  return stage;
};
