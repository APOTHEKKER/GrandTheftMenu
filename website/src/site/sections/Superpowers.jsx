// Highlights, first spotlight: the ten superpowers on a wheel like the one in the game.
import { useEffect, useState } from 'react'
import { useLocale } from '../Locale.jsx'
import { usePlatform } from '../Platform.jsx'
import Reveal, { useInView } from '../ui/Reveal.jsx'
import { SiteIcon } from '../ui/icons.jsx'

// Same order and silhouettes as the menu's power wheel (power_icons.hpp).
// keys: [PS5, PC]
const POWERS = [
  { name: 'Heat vision', keys: ['Hold R1 + R2', 'Hold left click or R2'],
    text: 'Burns what you look at. A car catches fire in stages and explodes after about three seconds.',
    path: 'M-23 0 0-13 23 0 0 13Z M6 0a6 6 0 1 1-12 0 6 6 0 1 1 12 0' },
  { name: 'Charge blast', keys: ['R1 + L2', 'Left click or R2'],
    text: 'Hold, aim and release. After two seconds it is fully charged.',
    path: 'M12 0a12 12 0 1 1-24 0 12 12 0 1 1 24 0 M-22 0h5M22 0h-5M0-22v5M0 22v-5M15-15l-3 3M15 15l-3-3M-15 15l3-3M-15-15l3 3M-2 0h4' },
  { name: 'Fus Ro Dah', keys: ['R1 + Circle', 'Left click'],
    text: 'A shout that knocks everything in front of you back.',
    path: 'M-16-8l7 8-7 8M-5-12l7 12-7 12M6-16l7 16-7 16' },
  { name: 'Super strength', keys: ['Punch and kick', 'Punch and kick'],
    text: 'Bare hands throw people and cars. A shoulder charge sends a car flying.',
    path: 'M-13 0v-13q0-7 7-4v12-14q4-4 8 0v14-12q5-3 8 1v12-9q7-2 7 4V3l-6 10v5h-21v-6L-20 1q-2-9 7-1l6 5H5' },
  { name: 'Super speed', keys: ['Left stick', 'Just run'],
    text: 'Run at up to 2000 % speed and knock aside whatever is in the way.',
    path: 'M6-21-14 2H2L-6 21 15-3H-1Z' },
  { name: 'Slow motion', keys: ['Power wheel', 'Power wheel'],
    text: 'Slow the world down to as little as 5 %, also while you drive.',
    path: 'M18 0a18 18 0 1 1-36 0 18 18 0 1 1 36 0M0-11V0l9 5M-4-23h8' },
  { name: 'Hero jump', keys: ['Jump while running', 'Jump while running'],
    text: 'A much higher and longer leap.',
    path: 'M0 13v-31L-13-5M0-18 13-5M-12 19h24' },
  { name: 'Hero flight', keys: ['Tap Square twice', 'Tap Space twice'],
    text: 'Take off, climb, dive and boost across Leonida.',
    path: 'M-4 0-23-14M-4 6-19-7M-4 12-15 0M4 0 23-14M4 6 19-7M4 12 15 0' },
  { name: 'Hero protection', keys: ['Power wheel', 'Power wheel'],
    text: 'You take no damage, and people and police ignore you.',
    path: 'M0-19 16-12 13 9 0 19-13 9-16-12Z M-7 0l5 6L8-6' },
  { name: 'Telekinesis', keys: ['L2 grabs, R2 throws', 'Right click grabs, left click throws'],
    text: 'Pick something up from a distance, then throw it or crush it.',
    path: 'M16 0a16 16 0 1 1-32 0 16 16 0 1 1 32 0M5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M-18 0h4M14 0h4' },
]

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function SuperpowerSpotlight() {
  const { tx } = useLocale()
  const { pc } = usePlatform()
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const [picked, setPicked] = useState(false) // a click ends the automatic tour
  const [ref, inView] = useInView({ threshold: 0.35, once: false })
  useEffect(() => {
    if (!inView || hover || picked || reduced()) return undefined
    const t = setInterval(() => setIndex((i) => (i + 1) % POWERS.length), 2600)
    return () => clearInterval(t)
  }, [inView, hover, picked])
  const power = POWERS[index]
  const pick = (i) => { setIndex(i); setPicked(true) }

  return (
    <div ref={ref} className="sc-spot">
      <Reveal from="left" className="sc-copy">
        <span className="sc-kicker"><SiteIcon name="zap" size={18} /> {tx('Superpowers (experimental)')}</span>
        <h3 className="sc-title">
          {tx('Throw cars.')} <span className="text-gradient">{tx('Then fly off.')}</span>
        </h3>
        <p className="sc-text">
          {tx('Ten powers on their own wheel. Close the menu, hold the two keys, pick a power and keep playing.')}
        </p>
        <ul className="sc-keys">
          <li><span className="sc-key">{pc ? 'Q' : 'L1'}</span> + <span className="sc-key">{pc ? 'E' : 'R1'}</span> {tx('power wheel')}</li>
        </ul>
      </Reveal>

      <Reveal from="right" className="sc-visual">
        <div className="sc-power glass-card" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <div className="sc-orbit">
            {POWERS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                aria-label={tx(p.name)}
                aria-pressed={i === index}
                style={{ '--a': `${i * (360 / POWERS.length)}deg` }}
                onClick={() => pick(i)}
                onFocus={() => pick(i)}
              >
                <svg viewBox="-28 -28 56 56" fill="none" stroke="currentColor" strokeWidth="3.6"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p.path} /></svg>
              </button>
            ))}
            <strong className="sc-orbit-name">{tx(power.name)}</strong>
          </div>
          <div key={power.name} className="sc-power-info">
            <p>{tx(power.text)}</p>
            <span>{tx(power.keys[pc ? 1 : 0])}</span>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
