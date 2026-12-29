// == scene ==
// A wind tunnel, 2.4 m long and 1 m high, with a round post 0.15 m thick.
function tunnel(up, reynolds) {
  const ny = up + 2, nx = Math.round(2.4 * up) + 2, h = 1 / up, post = .15, wind = 1
  const f = makeFluid(nx, ny, h)
  f.viscosity = wind * post / reynolds
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = i + j * nx, x = (i - .5) * h, y = (j - .5) * h
    f.u[c] = wind
    if (i === 0) {                                          // the fan
      f.kind[c] = PLATE; f.wallU[c] = wind
      f.smoke[c] = j % 6 < 3 ? 1 : 0
    } else if (j === 0 || j === ny - 1) {                   // floor and ceiling glide along with the wind
      f.kind[c] = WALL; f.wallU[c] = wind
    } else if (i === nx - 1) f.kind[c] = OPEN               // the way out
    else if (Math.hypot(x - .5, y - .49) < post / 2) f.kind[c] = WALL
  }
  return f
}

// == screen ==
const screen = document.querySelector('canvas'), pen = screen.getContext('2d')
const f = tunnel(64, 150), small = document.createElement('canvas')
small.width = f.nx; small.height = f.ny
const ink = small.getContext('2d'), image = ink.createImageData(f.nx, f.ny)

function draw() {
  for (let j = 0; j < f.ny; j++) for (let i = 0; i < f.nx; i++) {
    const c = i + j * f.nx, at = 4 * (i + (f.ny - 1 - j) * f.nx)   // the screen counts rows from the top
    const shade = f.kind[c] === WALL ? 60 : 255 - 190 * f.smoke[c]
    image.data[at] = image.data[at + 1] = image.data[at + 2] = shade
    image.data[at + 3] = 255
  }
  ink.putImageData(image, 0, 0)
  pen.drawImage(small, 0, 0, screen.width, screen.height)
}

// Drag to blow on the air.
let last = null
screen.onpointerup = screen.onpointerleave = () => { last = null }
screen.onpointermove = e => {
  if (!e.buttons) return
  const box = screen.getBoundingClientRect()
  const x = (e.clientX - box.left) / box.width * f.nx, y = (1 - (e.clientY - box.top) / box.height) * f.ny
  if (last) for (let j = 1; j < f.ny - 1; j++) for (let i = 2; i < f.nx - 1; i++) {
    const near = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / 20), c = i + j * f.nx
    f.u[c] += near * (x - last[0]) * .3; f.v[c] += near * (y - last[1]) * .3
    f.smoke[c] = Math.min(1, f.smoke[c] + near)
  }
  last = [x, y]
}

function frame() {
  for (let n = 0; n < 2; n++) step(f, Math.min(.01, .8 * f.h / fastest(f)))
  draw()
  requestAnimationFrame(frame)
}
frame()
