// A single five-second shot, on an 800 × 600 stage with 100 px of overscan.
// Anchor every pose at the midpoint of the eyes. The source images share
// dimensions, but the swimming strokes have different camera distances.
export const crocSeconds = 5
const poses = [
  { x: 432, y: 554, gap: 180 },
  { x: 431, y: 681, gap: 148 },
  { x: 431, y: 602, gap: 177 },
  { x: 431, y: 569, gap: 175 },
  { x: 431, y: 500, gap: 175 },
]
const strokes = [
  [0, 1], [.8, 2], [1.49, 1], [2.05, 0], [2.49, 1], [2.84, 2], [3.03, 0], [3.28, 3], [3.69, 4],
]

function ramp(t, start, end) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

// Reflect the tree line in narrow rows. Spread the ripples further apart
// towards the camera, with a second, shorter wave breaking up the highlights.
function river(ctx, photo, t) {
  ctx.drawImage(photo, 65, 0, 1050, 310, -100, -100, 1000, 325)
  ctx.fillStyle = '#082630'
  ctx.fillRect(-100, 225, 1000, 475)
  for (let y = 225; y < 700; y += 3) {
    const d = (y - 225) / 475
    const wave = Math.sin(110 * Math.sqrt(d) - t * 2.9) + .55 * Math.cos(y * 1.7 + t * 3.8)
    ctx.globalAlpha = .68 - .36 * d
    ctx.drawImage(photo, 65 + wave * (4 + d * 21), 302 - d * 264 + wave * 9, 1050, 3,
      -100, y, 1000, 3)
  }
  ctx.globalAlpha = 1
  const haze = ctx.createLinearGradient(0, 130, 0, 640)
  haze.addColorStop(0, '#00242a22')
  haze.addColorStop(.21, '#9deae43b')
  haze.addColorStop(.45, '#0464641a')
  haze.addColorStop(1, '#000b19b0')
  ctx.fillStyle = haze
  ctx.fillRect(-100, -100, 1000, 800)
}

function ripples(ctx, x, y, w, t) {
  ctx.save()
  ctx.translate(x, y)
  for (let i = 0; i < 5; i++) {
    const age = (t * .76 + i / 5) % 1
    ctx.globalAlpha = .45 * (1 - age)
    ctx.strokeStyle = i % 2 ? '#aef8ee' : '#498f96'
    ctx.lineWidth = 1.6 - age
    ctx.beginPath()
    ctx.ellipse(0, -4, w * (.77 + age), 5 + age * age * w * .28, 0, -.18, Math.PI + .18)
    ctx.stroke()
  }
  ctx.restore()
}

function sparkle(ctx, x, y, strength) {
  if (!strength) return
  ctx.save()
  ctx.translate(x, y)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = strength
  glow(ctx, 0, 0, 31, '#ff9d24')
  glow(ctx, 0, 0, 10, '#fffba0')
  ctx.scale(strength, strength)
  ctx.fillStyle = '#fffddd'
  ctx.beginPath()
  ctx.moveTo(-39, 0)
  ctx.lineTo(-2, -2)
  ctx.lineTo(0, -16)
  ctx.lineTo(2, -2)
  ctx.lineTo(39, 0)
  ctx.lineTo(2, 2)
  ctx.lineTo(0, 16)
  ctx.lineTo(-2, 2)
  ctx.fill()
  ctx.restore()
}

// Pivot the lower jaw at the back teeth once the head breaks the surface.
function openMouth(ctx, image, t) {
  const angle = 1.44 * (1 - ramp(t, 3.68, 3.99))
  const jaw = new Path2D('M224 730 H640 L614 1010 H242 Z')
  ctx.save()
  ctx.translate(0, 730)
  ctx.scale(1, Math.cos(angle))
  ctx.translate(0, -730)
  ctx.clip(jaw)
  ctx.drawImage(image, 0, 0)
  ctx.restore()

  ctx.save()
  const upper = new Path2D('M226 732 H638 L612 1010 H244 Z')
  upper.rect(0, 0, image.naturalWidth, image.naturalHeight)
  ctx.clip(upper, 'evenodd')
  ctx.drawImage(image, 0, 0)
  ctx.restore()
}

function swimmer(ctx, images, t, x, y, gap) {
  const index = strokes.findLastIndex(([start]) => t >= start)
  const [start, current] = strokes[index]
  // The last two poses have identical legs and back. Cut on the jaw
  // opening with the body pinned in place, so there is only one snout.
  const mix = current === 4 ? 1 : ramp(t, start, start + .105)
  function draw(i, alpha) {
    const pose = poses[i]
    const scale = gap / pose.gap
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    const lift = i === 4 ? 69 * (1 - ramp(t, 3.69, 4.12)) : 0
    ctx.translate(-pose.x, -pose.y - lift)
    if (i === 4 && t < 3.99) openMouth(ctx, images[i], t)
    else ctx.drawImage(images[i], 0, 0)
    ctx.restore()
  }
  if (index && mix < 1) {
    draw(strokes[index - 1][1], 1 - mix)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    draw(current, mix)
    ctx.restore()
  } else draw(current, 1)
}

// The water hides the body and feet well after the eyes become visible.
// Soft falloff behind the brow keeps the back below the distant tree line.
function submerge(ctx, river, x, y, gap, t) {
  const rise = ramp(t, 1.65, 3.54)
  const launch = ramp(t, 3.37, 3.86)
  const line = y + gap * (.23 + rise * 1.02) + 1.7 * Math.sin(t * 7) + launch * 410
  ctx.save()
  // Fade the depth mask itself out as the shoulders launch.
  ctx.globalCompositeOperation = 'destination-out'
  const cover = ctx.createLinearGradient(0, y - gap * (1.12 + rise * .32), 0, y)
  cover.addColorStop(0, '#000')
  cover.addColorStop(.44, '#000d')
  cover.addColorStop(.89, 'transparent')
  ctx.fillStyle = cover
  ctx.globalAlpha = 1 - launch
  ctx.fillRect(-100, -100, 1000, 800)

  // The limbs paddle below the surface. Keep their silhouette faint until
  // the shoulders clear the crest, without hard edges around the eyes.
  ctx.save()
  ctx.translate(x, y + gap * .45)
  ctx.scale(gap, gap * 1.27)
  const sides = ctx.createRadialGradient(0, 0, .66, 0, 0, 1.25)
  sides.addColorStop(0, 'transparent')
  sides.addColorStop(.7, '#000b')
  sides.addColorStop(1, '#000')
  ctx.fillStyle = sides
  ctx.globalAlpha = (1 - ramp(t, 3.4, 3.74)) * .96
  ctx.fillRect(-18, -18, 36, 36)
  ctx.restore()

  ctx.beginPath()
  for (let px = -100; px <= 900; px += 4) {
    ctx.lineTo(px, line + Math.sin(px * .16 + t * 9) * 1.6 + Math.cos(px * .049 - t * 8) * 2.8)
  }
  ctx.lineTo(900, 700)
  ctx.lineTo(-100, 700)
  ctx.fillStyle = '#000'
  ctx.globalAlpha = .93
  ctx.fill()
  ctx.restore()

  const width = gap * 1.22
  const length = Math.min(60, gap * .57)
  river.save()
  for (let dy = 0; dy < length; dy += 3) {
    const dx = Math.sin(dy * .85 + t * 8) * (4 + dy * .13)
    river.globalAlpha = .48 * (1 - dy / length) * (1 - launch)
    river.drawImage(ctx.canvas, x - width + 100, line + 94 - dy * 1.6, width * 2, 3,
      x - width + dx, line + dy, width * 2, 3)
  }
  // The two arms of the wake spread behind the animal as it picks up speed.
  for (const side of [-1, 1]) {
    const wake = river.createLinearGradient(x, line, x, line - gap * 1.48)
    wake.addColorStop(0, '#9de3dc99')
    wake.addColorStop(1, 'transparent')
    river.strokeStyle = wake
    for (let i = 0; i < 6; i++) {
      river.globalAlpha = (.18 + .46 * rise) * (1 - launch)
      river.beginPath()
      for (let j = 0; j < 65; j++) {
        const d = j / 64
        const wave = 2 * Math.sin(j * 2.08 + i * 75 - t * 10)
        const spread = .66 + (2.12 + i * .12) * d + i * .04
        river.lineTo(x + gap * side * spread + wave, line - gap * d * (1.72 + i * .08) + wave)
      }
      river.stroke()
    }
  }
  river.restore()
  if (t < 3.54) ripples(ctx, x, line, width, t)
  const amber = (1 - ramp(t, 2.4, 3.2)) * .65
  ctx.save()
  ctx.globalAlpha = amber
  for (const side of [-1, 1]) glow(ctx, x + side * gap / 2, y, gap * .09, '#ffb840')
  ctx.restore()
}

function approach(ctx, river, images, t) {
  // Perspective accelerates the approach. Continue straight through the
  // waterline into the leap without swapping to a second, offset head.
  const u = Math.min(1, t / 3.41)
  const near = (.24 * u) / (1 - .76 * u)
  const jump = ramp(t, 3.38, 4.01)
  const settle = ramp(t, 4.01, 4.43)
  const gap = 35 + 85 * near + 34 * jump - 31 * settle
  const x = 392 + 3 * Math.sin(t * 3.7) * (1 - jump)
  const y = 257 + 68 * near + 2 * Math.sin(t * 5) - 161 * jump + 31 * settle + 6 * ramp(t, 4.43, 5)
  if (jump > 0) {
    river.save()
    river.translate(x, 540)
    river.scale(1, .23)
    river.globalAlpha = .8 * jump
    glow(river, 0, 0, 365, '#000614')
    river.restore()
  }
  swimmer(ctx, images, t, x, y, gap)
  if (t < 3.86) submerge(ctx, river, x, y, gap, t)
  const flash = ramp(t, 3.08, 3.2) * (1 - ramp(t, 3.2, 3.38))
  sparkle(ctx, x - gap / 2, y, flash)
  sparkle(ctx, x + gap / 2, y, flash)
}

// Deterministic ballistic sprays. Neighbouring drops share a launch point,
// but the fine spray loses speed sooner than the large drops.
const drops = Array.from({ length: 420 }, (_, i) => {
  const a = i * 13.371
  const side = i % 2 ? 1 : -1
  const speed = 260 + 215 * Math.sin(a)
  return {
    start: 3.41 + .31 * (1 + Math.cos(a * 2.3)) / 2,
    x: 390 + side * (106 + i % 91), y: 460 + 21 * Math.sin(a * .54),
    vx: side * speed, vy: 450 + 605 * Math.cos(a * .76),
    size: 1.15 + Math.sin(a * 6) * .85,
  }
})

// The wave is in front of the lunging animal. Its crest breaks apart and
// rolls down the frame, uncovering the lower jaw just before maximum reach.
function breach(ctx, river, t) {
  const fall = ramp(t, 3.57, 3.92)
  const crest = 450 + 190 * fall
  const strength = ramp(t, 3.34, 3.58) * (1 - fall)
  ctx.save()
  ctx.beginPath()
  for (let x = -100; x <= 900; x += 3) {
    const swell = Math.exp(-(((x - 390) / 205) ** 2))
    const noise = Math.sin(x * .073 - t * 9) * 5 + Math.sin(x * .29 + t * 27) * 2
      + Math.cos(x * .146 - t * 15) * 3
    ctx.lineTo(x, crest + noise - strength * swell * (34 + 14 * Math.cos(x * .03)))
  }
  ctx.lineTo(900, 700)
  ctx.lineTo(-100, 700)
  ctx.clip()
  ctx.drawImage(river.canvas, -100, -100)
  const foam = ctx.createLinearGradient(0, crest - 44, 0, crest + 46)
  foam.addColorStop(0, '#b8fffc88')
  foam.addColorStop(.54, '#75e9ef36')
  foam.addColorStop(1, '#185c7900')
  ctx.globalAlpha = strength
  ctx.fillStyle = foam
  ctx.fillRect(0, crest - 64, 800, 116)
  ctx.fillStyle = '#d7ffff'
  for (let i = 1; i < 430; i++) {
    const x = 390 + Math.sin(i * 42.735) * (i % 315)
    const y = crest + 16 * Math.sin(i * .83 + t * 10) - 48 * Math.cos(i * 79) ** 2
    ctx.globalAlpha = strength * (.18 + .16 * Math.sin(i))
    ctx.fillRect(x, y, 2 + i % 8, 1 + i % 3)
  }
  ctx.restore()
}

function splash(ctx, t) {
  const age = t - 3.41
  if (age < 0 || age > 1.9) return
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 80; i++) {
    const s = age - i % 9 * .013
    if (s < 0 || s > .62) continue
    const x = 390 + (i % 2 ? 1 : -1) * (80 + i * 1.6 + 255 * s)
    const y = 460 - s * (350 + Math.sin(i * 35) * 210) + s * s * 590
    ctx.globalAlpha = .39 * (1 - ramp(s, .05, .6))
    glow(ctx, x, y, 18 + s * 68, '#aff5ff')
  }
  ctx.restore()
  ctx.fillStyle = '#cdfbff'
  for (const drop of drops) {
    const s = t - drop.start
    if (s < 0) continue
    const x = drop.x + drop.vx * s / (1 + s * .55)
    const y = drop.y - drop.vy * s + 765 * s * s
    if (y > 554) continue
    ctx.globalAlpha = .73 * (1 - ramp(s, .28, 1.36))
    ctx.beginPath()
    ctx.ellipse(x, y, drop.size, drop.size * (1.3 + Math.abs(drop.vy - 1530 * s) / 280),
      Math.atan2(drop.vx, drop.vy - 1530 * s), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function hiss(ctx, age) {
  if (age < 0 || age > 1) return
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 24; i++) {
    const u = age - i * .013
    if (u < 0) continue
    ctx.globalAlpha = .18 * (1 - ramp(u, .04, .62))
    const dx = (i % 2 ? -1 : 1) * (38 + u * (260 + 85 * Math.sin(i)))
    glow(ctx, 390 + dx, 378 + u * (90 + Math.sin(i * 3.7) * 135), 19 + 119 * u, '#d4fff8')
  }
  ctx.restore()
}

export function paintWater(back, front, images, swamp, t) {
  front.clearRect(-100, -100, 1000, 800)
  river(back, swamp, t)
  approach(front, back, images, t)
  if (t >= 3.37 && t < 3.92) breach(front, back, t)
  splash(front, t)
  hiss(front, t - 4.17)
}
