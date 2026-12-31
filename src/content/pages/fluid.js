// == grid ==
// A flow of air on a grid of square cells. Every part can be run without a web page.
const WALL = 0, PLATE = 1, AIR = 2, OPEN = 3   // A PLATE is a wall that keeps its own smoke and warmth.

function makeFluid(nx, ny, h) {
  const row = () => new Float32Array(nx * ny)
  return {
    nx, ny, h,                                 // cells across, cells up, width of one cell
    kind: new Uint8Array(nx * ny).fill(AIR),
    u: row(), v: row(),                        // speed through the left side and the bottom side of each cell
    p: row(),                                  // pressure divided by density
    smoke: row(), warm: row(),                 // carried along with the air
    wallU: row(), wallV: row(),                // speed of the wall cells
    was: row(), there: row(),                  // scratch space
    viscosity: 0, lift: 0, layering: 0,
    sweeps: 40, leftover: 0
  }
}

// == walls ==
// The air at a wall moves with the wall.
function holdWalls(f) {
  const { nx, ny, kind, u, v, smoke, warm } = f
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = i + j * nx
    if (kind[c] > PLATE) continue
    u[c] = f.wallU[c]; if (i < nx - 1) u[c + 1] = f.wallU[c]
    v[c] = f.wallV[c]; if (j < ny - 1) v[c + nx] = f.wallV[c]
    if (kind[c] === PLATE) continue
    // An ordinary wall copies smoke and warmth from the air beside it, so it neither adds nor removes any.
    let n = 0, s = 0, w = 0
    for (const d of [i && c - 1, i < nx - 1 && c + 1, j && c - nx, j < ny - 1 && c + nx])
      if (d && kind[d] > PLATE) { n++; s += smoke[d]; w += warm[d] }
    if (n) { smoke[c] = s / n; warm[c] = w / n }
  }
}

// == carry ==
// Read a quantity between grid points, as a mix of the four nearest values.
function look(q, nx, ny, x, y) {
  x = Math.max(0, Math.min(nx - 1.001, x)); y = Math.max(0, Math.min(ny - 1.001, y))
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, c = i + j * nx
  return (1 - b) * ((1 - a) * q[c] + a * q[c + 1]) + b * ((1 - a) * q[c + nx] + a * q[c + nx + 1])
}

// Move one quantity with the wind. side is 0 for cell centers, 1 for left sides, 2 for bottom sides.
function carry(f, q, side, dt, U, V) {
  const { nx, ny, kind, was, there } = f, k = dt / f.h
  was.set(q); there.set(q)
  const each = work => {
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx; i++) {
      const c = i + j * nx
      if (kind[c] < AIR || (side === 1 && kind[c - 1] < AIR) || (side === 2 && kind[c - nx] < AIR)) continue
      const r = i < nx - 1 ? c + 1 : c          // the last column has no right-hand neighbor
      const a = side === 1 ? U[c] : side === 2 ? (U[c] + U[r] + U[c - nx] + U[r - nx]) / 4 : (U[c] + U[r]) / 2
      const b = side === 2 ? V[c] : side === 1 ? (V[c] + V[c - 1] + V[c + nx] + V[c + nx - 1]) / 4 : (V[c] + V[c + nx]) / 2
      work(c, i, j, a * k, b * k)
    }
  }
  // First guess: what was upstream a moment ago is here now.
  each((c, i, j, a, b) => { there[c] = look(was, nx, ny, i - a, j - b) })
  // Carry the guess back. It should return the old value. Half of the miss corrects the guess.
  each((c, i, j, a, b) => {
    const guess = there[c] + (was[c] - look(there, nx, ny, i + a, j + b)) / 2
    const x = Math.max(0, Math.min(nx - 1.001, i - a)), y = Math.max(0, Math.min(ny - 1.001, j - b))
    const d = Math.floor(x) + Math.floor(y) * nx, A = was[d], B = was[d + 1], C = was[d + nx], D = was[d + nx + 1]
    q[c] = Math.max(Math.min(A, B, C, D), Math.min(Math.max(A, B, C, D), guess))
  })
}

// == push ==
// Warm air is pushed up. In layered air, rising brings a parcel among warmer neighbors.
function push(f, dt) {
  const { nx, ny, kind, v, warm } = f
  if (!f.lift) return
  for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR) {
    if (f.layering) warm[c] -= dt * f.layering * (v[c] + v[c + nx]) / 2
    if (kind[c - nx] === AIR) v[c] += dt * f.lift * (warm[c] + warm[c - nx]) / 2
  }
}

// == rub ==
// Viscosity shares speed between neighbors. Warmth spreads in the same way.
function rub(f, dt) {
  if (!f.viscosity) return
  const { nx, ny, h, kind, was } = f, parts = Math.ceil(dt * f.viscosity / (h * h) / .2), k = dt * f.viscosity / (h * h) / parts
  const speed = (q, wall, back) => {            // back is the step to the other cell that shares the side
    was.set(q)
    const from = (c, d) => {
      if (d < 0 || d >= nx * ny) return 0
      const one = kind[d] < AIR, two = kind[d - back] < AIR
      if (!one && !two) return was[d] - was[c]
      if (one && two) return 2 * (wall[d] - was[c])   // the wall is only half a cell away
      return was[d] - was[c]
    }
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = i + j * nx
      if (kind[c] >= AIR && kind[c - back] >= AIR) q[c] += k * (from(c, c - 1) + from(c, c + 1) + from(c, c - nx) + from(c, c + nx))
    }
  }
  const heat = q => {
    was.set(q)
    const from = (c, d) => kind[d] === WALL ? 0 : (kind[d] === PLATE ? 2 : 1) * (was[d] - was[c])
    for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR) q[c] += k * (from(c, c - 1) + from(c, c + 1) + from(c, c - nx) + from(c, c + nx))
  }
  for (let n = 0; n < parts; n++) { speed(f.u, f.wallU, 1); speed(f.v, f.wallV, nx); if (f.lift) heat(f.warm) }
}

// == pressure ==
// Find the pressure that stops air from piling up, then let it push.
function balance(f, dt) {
  const { nx, ny, h, kind, u, v, p, there } = f, k = h / dt
  const gas = c => kind[c] >= AIR ? 1 : 0, cells = []
  // Take the cells like the squares of a chessboard, one color first and then the other.
  for (const color of [0, 1]) for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] === AIR && (c % nx + Math.floor(c / nx)) % 2 === color) {
    there[c] = k * (u[c + 1] - u[c] + v[c + nx] - v[c])   // net outflow
    const W = gas(c - 1), E = gas(c + 1), S = gas(c - nx), N = gas(c + nx)
    if (W + E + S + N) cells.push(c, W, E, S, N)
  }
  const list = Int32Array.from(cells)
  for (let n = 0; n < f.sweeps; n++) for (let m = 0; m < list.length; m += 5) {
    const c = list[m], W = list[m + 1], E = list[m + 2], S = list[m + 3], N = list[m + 4]
    const wanted = (W * p[c - 1] + E * p[c + 1] + S * p[c - nx] + N * p[c + nx] - there[c]) / (W + E + S + N)
    p[c] += 1.9 * (wanted - p[c])            // step a little past the wanted value, which settles sooner
  }
  for (let c = nx; c < nx * (ny - 1); c++) if (kind[c] >= AIR) {
    if (c % nx && kind[c - 1] >= AIR) u[c] -= (p[c] - p[c - 1]) / k
    if (kind[c - nx] >= AIR) v[c] -= (p[c] - p[c - nx]) / k
  }
  f.leftover = 0
  for (let m = 0; m < list.length; m += 5) {
    const c = list[m]
    f.leftover = Math.max(f.leftover, Math.abs(u[c + 1] - u[c] + v[c + nx] - v[c]) / h)
  }
}

// == step ==
function fastest(f) {
  let m = 1e-6
  for (let c = 0; c < f.u.length; c++) m = Math.max(m, Math.abs(f.u[c]), Math.abs(f.v[c]))
  return m
}
function step(f, dt) {
  holdWalls(f)
  const U = f.u.slice(), V = f.v.slice()        // the wind that does the carrying
  carry(f, f.u, 1, dt, U, V); carry(f, f.v, 2, dt, U, V)
  carry(f, f.smoke, 0, dt, U, V)
  if (f.lift) carry(f, f.warm, 0, dt, U, V)
  push(f, dt)
  rub(f, dt)
  holdWalls(f)
  balance(f, dt)
}
