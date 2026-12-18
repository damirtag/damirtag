import { carabinerModel } from "./carabinerModel";

const vertex = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in float part;
uniform mat3 view;
uniform float gate;
uniform float opening;
out vec3 local;
out vec3 n;
flat out int material;

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

void main() {
  vec3 p = position;
  local = p;
  material = int(part);
  n = normal;
  if (material >= 1 && material <= 3) {
    // Unscrew before swinging the gate clear of the nose.
    float lock = 1.0 - smoothstep(0.0, 0.36, opening);
    if (material == 3) {
      p.y -= 56.0 * lock;
      p.xz = rotate(2.1 * lock) * p.xz;
      n.xz = rotate(2.1 * lock) * n.xz;
    }
    mat2 hinge = rotate(gate);
    p.xy = hinge * p.xy + vec2(200, 626);
    n.xy = hinge * n.xy;
  }
  p.xy -= vec2(300, 400);
  p = view * p;
  n = view * n;
  p.x -= 36.0;
  gl_Position = vec4(p * vec3(1,-1,-1) / 405.0, 1.0 - p.z / 2600.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 local;
in vec3 n;
flat in int material;
uniform sampler2D etching;
uniform float opening;
uniform float hover;
out vec4 color;

// Broad studio reflections and narrow softbox highlights on brushed metal.
float strip(float d, float width) {
  return exp(-d * d / (width * width));
}

void main() {
  vec3 N = normalize(n);
  float x = N.x + N.y * .28;
  float y = N.y - N.x * .32;
  float rim = pow(max(0., 1.0 - abs(N.z)), 2.0);
  vec3 R = reflect(vec3(0., 0., -1.), N);
  float light = .44 - .18 * N.y + .12 * N.z
    + .30 * strip(x + .42, .27) + .35 * strip(x - .68, .14)
    + .30 * strip(y + .62, .24) + .22 * strip(x + .38, .055)
    - .21 * strip(x - .18, .19) - .14 * strip(y - .42, .22)
    + .30 * rim + .24 * strip(R.y + .45 * R.x + .62, .09);
  float h = -local.y;
  vec3 metal = vec3(.92, .96, 1.0) * light;
  if (material == 0) {
    float ink = texture(etching, local.xy / vec2(600, 800)).a * step(0.0, local.z);
    metal = mix(metal, vec3(.96), ink * .83);
    metal *= .68 + .32 * smoothstep(15.0, 40.0, abs(local.z));
  } else if (material == 2) {
    metal = vec3(.34, .006, .01) + light * vec3(.88, .045, .055)
          + vec3(.18) * strip(x + .42, .11);
    metal *= smoothstep(0.0, .1, opening) * (1.0 - .48 * strip(h - 248.0, 7.0));
  } else if (material < 4) {
    metal = vec3(.97, .985, 1.0) * (.27 + .81 * light);
    if (material == 3 && h > 126.0 && h < 224.0) {
      // Cross-cut diamonds interrupted by longitudinal channels.
      float a = atan(local.z, local.x);
      float u = 46.0 * a;
      float v = .91 * h;
      float cut = sin(u + v) - sin(u - v);
      float ribs = smoothstep(.85, .98, cos(6.0 * a));
      metal *= mix(.86 + .17 * cut, 1.0 + .36 * sin(6.0 * a), ribs);
    }
    if (material == 1) {
      float base = 90.0 + 56.0 * (1.0 - smoothstep(0.0, .36, opening));
      metal *= 1.0 - .35 * strip(h - base, 10.0) - .36 * strip(h - 300.0, 4.0);
      metal *= 1.0 - .33 * strip(length(local.xy) - 14.0, 3.0);
    }
  }
  if (material == 1 || material == 2) {
    // Cut the keyway through the gate and shade its inside wall.
    if (local.x < 17.0 && abs(local.z) < 20.0 && h > 270.0) discard;
    if (!gl_FrontFacing) metal = vec3(.18 + .14 * light);
  }
  float grain = fract(sin(dot(floor(local.xy * 1.6), vec2(12.9898,78.233))) * 43758.545);
  if (material > 0) metal += hover * (.06 + .13 * rim);
  vec3 bounce = vec3(.04,.16,.11) * (rim + .3 * strip(R.y - .75, .20));
  color = vec4(metal + (grain - .5) * .045 + bounce, 1);
}`;

function markings() {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 800;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(465, 506);
  ctx.rotate(-1.425);
  ctx.font = "italic bold 18px Arial";
  ctx.fillText("PETZL", 5, 6);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(32, 0, 35, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "17px Arial";
  ctx.fillText("ATTACHE SL", 88, 6);
  ctx.setTransform(1, .17, -.17, 1, 91, 225);
  ctx.fillRect(0, 0, 20, 20);
  for (let i = 0; i < 100; i++) {
    if (Math.sin(i * 42) > 0) ctx.clearRect(i % 10 * 2, Math.floor(i / 10) * 2, 2, 2);
  }
  ctx.setTransform(1, 0, 0, 1, 323, 588);
  ctx.font = "12px monospace";
  ctx.rotate(.66);
  for (const letter of "22C0396515290") {
    ctx.fillText(letter, 0, 133);
    ctx.rotate(-.055);
  }
  return canvas;
}

// Column-major orientation shared by the mesh and the live SVG gate pointer.
function orientation(yaw: number, pitch: number) {
  const { cos, sin } = Math;
  const roll = .35;
  function rotate(x: number, y: number, z: number) {
    const v = y * cos(pitch) - z * sin(pitch);
    return [x * cos(roll) - v * sin(roll), x * sin(roll) + v * cos(roll), y * sin(pitch) + z * cos(pitch)];
  }
  return [...rotate(cos(yaw), 0, sin(yaw)), ...rotate(0, 1, 0), ...rotate(-sin(yaw), 0, cos(yaw))];
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.frontFace(gl.CW);
  gl.enable(gl.DEPTH_TEST);
  const { vertices, indices } = carabinerModel();
  const buffer = gl.createBuffer();
  const elements = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 1 : 3, gl.FLOAT, false, 28, i * 12);
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, markings());
  gl.generateMipmap(gl.TEXTURE_2D);
  const view = gl.getUniformLocation(program, "view");
  const gate = gl.getUniformLocation(program, "gate");
  const hover = gl.getUniformLocation(program, "hover");
  const opening = gl.getUniformLocation(program, "opening");
  return {
    draw(yaw: number, pitch: number, open: number, highlight: boolean) {
      const matrix = orientation(yaw, pitch);
      const t = Math.max(0, (open - .36) / .64);
      const hinge = -.30 + .76 * t * t * (3 - 2 * t);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(view, false, matrix);
      gl.uniform1f(gate, hinge);
      gl.uniform1f(hover, highlight ? 1 : 0);
      gl.uniform1f(opening, open);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

      // Follow the sleeve as it screws over the red band.
      const length = 186 + 84 * open;
      const x = -100 + length * Math.sin(hinge);
      const y = 226 - length * Math.cos(hinge);
      const scale = 200 / (405 * (1 - (matrix[2] * x + matrix[5] * y) / 2600));
      return [200 + (matrix[0] * x + matrix[3] * y - 36) * scale, 200 + (matrix[1] * x + matrix[4] * y) * scale];
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(elements);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
