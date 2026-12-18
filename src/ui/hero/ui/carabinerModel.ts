// Coordinates follow the 600 × 800 front view, with the pin at (200, 626).
type Point = [number, number, number];
type Ring = [x: number, y: number, radius: number, depth: number, groove?: number];

const sides = 48;
const ramp = (x: number) => Math.max(0, Math.min(1, x));

function frame() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", `M94 302 C69 207 140 125 241 98
    C298 80 384 75 427 91 C478 107 514 156 504 222
    C484 364 465 480 447 611 C426 749 243 749 201 628`);

  // Narrow keylock nose, rounded basket and recessed sides of the forging.
  const rings: Ring[] = [
    [108, 353, 1, 1], [107, 351, 12, 13], [106, 345, 20, 17],
    [102, 332, 21, 17], [101, 328, 18, 16], [100, 325, 24, 17],
    [98, 321, 28, 19],
  ];
  const length = path.getTotalLength();
  for (let i = 0; i <= 144; i++) {
    const d = length * i / 144;
    const { x, y } = path.getPointAtLength(d);
    const groove = ramp(Math.min((d - 33) / 32, (230 - d) / 55))
      + ramp(Math.min((d - 515) / 72, (length - d - 38) / 32));
    const r = 35 + 7 * ramp(Math.min((d - 120) / 150, (700 - d) / 150))
      + 6 * ramp((d - 900) / 140) - 9 * ramp((d - length + 45) / 45);
    const depth = Math.min(r, 25 + d / 3, 19 + (length - d) * .35);
    rings.push([x, y, r, depth, groove]);
  }
  rings.push([197, 616, 27, 16], [195, 612, 21, 12], [194, 611, 1, 1]);
  return rings;
}

export function carabinerModel() {
  const vertices: number[] = [];
  const indices: number[] = [];

  // Sweep each section along its centreline. Normals follow both the bevels
  // around a ring and the changing shape along the length of the part.
  function sweep(part: number, rings: Ring[]) {
    const start = vertices.length / 7;
    const rows = rings.map(([x, y, radius, depth, groove = 0], i) => {
      const a = rings[i - 1] ?? rings[i];
      const b = rings[i + 1] ?? rings[i];
      const direction = Math.atan2(b[0] - a[0], a[1] - b[1]);
      return Array.from({ length: sides }, (_, j): Point => {
        const angle = 2 * Math.PI * j / sides;
        const c = Math.cos(angle);
        const offset = c * radius;
        const recess = groove * .31 * ramp((.72 - Math.abs(c)) / .27);
        const z = Math.sin(angle) * depth * (1 - recess);
        if (part === 4) return [200 + offset, 626 + z, -y]; // transverse pin
        return [x + offset * Math.cos(direction), y + offset * Math.sin(direction), z];
      });
    });
    rows.forEach((row, i) => {
      row.forEach((point, j) => {
        const next = (j + 1) % sides;
        const prev = row[(j + sides - 1) % sides];
        const a = rows[i - 1]?.[j] ?? point;
        const b = rows[i + 1]?.[j] ?? point;
        const [x, y, z] = row[next].map((v, k) => v - prev[k]);
        const [u, v, w] = b.map((value, k) => value - a[k]);
        const nx = y * w - z * v;
        const ny = z * u - x * w;
        const nz = x * v - y * u;
        const length = Math.hypot(nx, ny, nz) || 1;
        vertices.push(...point, nx / length, ny / length, nz / length, part);
        if (i === 0) return;
        const p = start + i * sides + j;
        const q = start + i * sides + next;
        indices.push(p - sides, q - sides, p, p, q - sides, q);
      });
    });
  }

  // Turn the gate parts from [distance from hinge, radius] profiles.
  function turn(part: number, profile: [number, number][]) {
    sweep(part, profile.map(([h, r]) => [0, -h, r, r]));
  }
  sweep(0, frame());
  turn(1, [ // gate
    [-32, .1], [-31, 23], [-29, 28], [-24, 31], [-16, 32],
    [46, 32], [53, 35], [60, 36], [126, 36], [128, 34], [132, 34],
    [134, 36], [239, 36], [246, 34],
    [292, 34], [297, 39], [304, 41], [336, 40], [346, 38],
    [352, 32], [353, 22], [353, .1],
  ]);
  turn(2, [[235, 37], [239, 41], [294, 42], [299, 41], [300, 37]]); // red band
  turn(3, [ // screw sleeve
    [89, 35], [90, 41], [95, 45], [106, 50], [120, 53], [125, 53],
    [126, 52], [127, 54], [223, 54], [224, 52], [225, 54],
    [237, 53], [244, 50], [248, 46], [249, 40],
  ]);
  turn(4, [ // rivet
    [-35, .1], [-35, 10], [-33, 13], [-30, 14], [30, 14],
    [33, 13], [35, 11], [35, 8], [33, 6], [33, .1],
  ]);
  if (process.env.NODE_ENV === "development") {
    console.assert(
      vertices.every(Number.isFinite) && indices.every(i => i >= 0 && i < vertices.length / 7 && i <= 65535),
      "Invalid carabiner vertex or out-of-range 16-bit index",
    );
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}
