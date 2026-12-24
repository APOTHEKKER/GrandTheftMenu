// The superpower card: a hovering hero fires heat vision, the same hero in flight, then throws a
// car by telekinesis. One shot per scene; the ring around the pause button, the poses and the
// effects share the same clock.
import { useRef, useState } from 'react'
import { useLocale } from '../Locale.jsx'
import { SiteIcon } from '../ui/icons.jsx'
import { useSpotlightMotion } from './Spotlights.jsx'
import './wildlife.css'
import './heroPowers.css'

const image = (name) => import.meta.env.BASE_URL + 'ui/hero/' + name + '.webp'

// The beams are drawn in the picture's own pixels, so they stay on the eyes at every size.
// The rocks of the telekinesis picture, cut out so they can float: left, top, width in percent.
const ROCKS = [[33.33, 8.33, 3.7], [13.77, 9.64, 6.83], [9.03, 20.23, 2.31], [74.88, 23.44, 6.02],
  [83.33, 32.55, 3.47], [13.08, 33.33, 8.33], [74.65, 52.78, 8.1], [65.51, 78.47, 5.32]]

const SCENES = [
  {
    id: 'hover', label: 'Heat vision', lead: 'Look at it.', title: 'Watch it burn.',
    box: [864, 1152], eyes: [[444, 124], [487, 126]], ends: [[1210, 493], [1240, 466]],
  },
  {
    id: 'flight', label: 'Hero flight', lead: 'Skip the traffic.', title: 'Fly there.',
    box: [1200, 800], eyes: [[661, 128], [697, 136]], ends: [[1310, -34], [1310, -18]],
  },
  {
    id: 'grab', label: 'Telekinesis', lead: 'Grab it.', title: 'Throw it.',
    box: [864, 1152], eyes: [[453, 123], [489, 125]],
  },
]

function Figure({ scene }) {
  const [w, h] = scene.box
  return (
    <div className="hp-stage" aria-hidden="true">
      <div className="hp-frame">
        {/* behind the hero, so the outstretched hand stays in front of the car */}
        {scene.id === 'grab' && (
          <div className="hp-car">
            <i /><i />
            <img src={import.meta.env.BASE_URL + 'ui/vehicle-highlights/italirsx.webp'} alt="" loading="lazy" draggable={false} />
          </div>
        )}
        <div className="hp-figure">
          <img src={image(scene.id)} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false} />
          {scene.id === 'grab' && ROCKS.map(([left, top, width], i) => (
            <img key={i} className="hp-rock" src={image('rock' + i)} alt="" loading="lazy" draggable={false}
              style={{ left: left + '%', top: top + '%', width: width + '%', '--i': i,
                '--x': (left < 45 ? -1 : 1) * (60 + i * 12) + '%', '--y': (top < 40 ? -1 : 1) * (50 + i * 9) + '%' }} />
          ))}
          <svg viewBox={`0 0 ${w} ${h}`}>
            {scene.ends && scene.eyes.map(([x, y], i) => {
              const d = `M${x} ${y}L${scene.ends[i][0]} ${scene.ends[i][1]}`
              const [x2, y2] = scene.ends[i]
              const fade = `hp-${scene.id}-${i}`
              return (
                <g key={i} className="hp-beam">
                  {/* the beam fades out before the card clips it */}
                  {[['glow', '#ff1228'], ['core', '#ffe3df']].map(([part, color]) => (
                    <linearGradient key={part} id={`${fade}-${part}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x2} y2={y2}>
                      <stop offset=".6" stopColor={color} />
                      <stop offset="1" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                  ))}
                  <path className="hp-glow" d={d} pathLength="1" stroke={`url(#${fade}-glow)`} />
                  <path className="hp-core" d={d} pathLength="1" stroke={`url(#${fade}-core)`} />
                </g>
              )
            })}
            {scene.eyes.map(([x, y], i) => <circle key={i} className="hp-eye" cx={x} cy={y} r="17" />)}
          </svg>
        </div>
      </div>
    </div>
  )
}

export default function HeroPowers() {
  const { tx } = useLocale()
  const card = useSpotlightMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  // Selecting a scene while paused shows its still picture instead of frame zero.
  const [still, setStill] = useState(false)
  const scene = SCENES[index]

  function select(next) {
    if (next === index) return
    setStill(paused)
    setIndex(next)
  }

  return (
    <article id="superpowers" ref={card} className="hp" data-scene={scene.id} data-paused={paused} data-still={still}>
      <div className="hp-backdrop" aria-hidden="true"><i /></div>
      <Figure key={scene.id} scene={scene} />
      <div className="sc-copy">
        <span className="sc-kicker"><SiteIcon name="zap" size={19} /> {tx('Superpowers (experimental)')}</span>
        <h3 className="sc-title" key={scene.id}>
          <em>{tx(scene.lead)}</em>{' '}
          <strong>{tx(scene.title)}</strong>
        </h3>
        <div className="wild-controls">
          {SCENES.map(({ id, label }, i) => (
            <button type="button" key={id} aria-pressed={i === index} onClick={() => select(i)}>
              <span><img src={image(id)} alt="" loading="lazy" draggable={false} /></span>{tx(label)}
            </button>
          ))}
          <button type="button" className="wild-toggle" aria-label={tx(paused ? 'Resume animation' : 'Pause animation')}
            onClick={() => { setStill(false); setPaused(!paused) }}>
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle key={scene.id} cx="22" cy="22" r="20" pathLength="100"
                onAnimationEnd={() => select((index + 1) % SCENES.length)} />
              <path d={paused ? 'M17 13L31 22L17 31Z' : 'M16 14H20V30H16ZM24 14H28V30H24Z'} />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
