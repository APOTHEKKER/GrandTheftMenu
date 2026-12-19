import { useEffect, useRef, useState } from 'react'
import { useInView } from '../ui/Reveal.jsx'
import { crocSeconds, paintWater } from './crocWater.js'
import { useLocale } from '../Locale.jsx'
import MenuIcon from '../ui/MenuIcon.jsx'
import { useSpotlightMotion } from './Spotlights.jsx'
import './wildlife.css'

const animals = [
  {
    id: 'croc', label: 'Crocodile', intro: 'Ped a croc!', title: 'The croc!',
    hint: 'Find five crocodiles under Reptiles & amphibians, from American to Mutated.',
  },
  {
    id: 'tiger', label: 'Tiger', intro: 'Ped a tiger!', title: 'The tiger!',
    hint: 'Pick the Bengal tiger under Mammals and turn Vice City into your hunting ground.',
  },
]
const image = name => import.meta.env.BASE_URL + 'ui/wildlife/' + name + '.webp'

function Pose({ name, className }) {
  return <img className={className} src={image(name)} alt="" loading="lazy" decoding="async" draggable={false} />
}

// Follow the ring's timeline so the water and CSS poses never drift apart.
function CrocWater({ clock, paused }) {
  const [back, visible] = useInView({ once: false, rootMargin: '0px' })
  const front = useRef(null)
  const poses = useRef(null)
  const swamp = useRef(null)

  useEffect(() => {
    if (!visible || paused) return
    const images = Array.from(poses.current.children)
    const river = back.current.getContext('2d')
    const spray = front.current.getContext('2d')
    for (const ctx of [river, spray]) ctx.setTransform(1, 0, 0, 1, 100, 100)
    let frame
    let timeline
    let previous
    const draw = () => {
      if (!timeline) return
      const t = timeline.effect.getComputedTiming().progress
      if (images.some(img => img.complete && !img.naturalWidth) || (swamp.current.complete && !swamp.current.naturalWidth)) {
        front.current.classList.add('is-unavailable')
        return
      }
      if (t != null && t !== previous && swamp.current.naturalWidth && images.every(img => img.naturalWidth)) {
        paintWater(river, spray, images, swamp.current, t * crocSeconds)
        if (previous === undefined) front.current.classList.add('is-painted')
        previous = t
      }
      frame = requestAnimationFrame(draw)
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const restart = () => {
      cancelAnimationFrame(frame)
      timeline = clock.current.getAnimations()[0]
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    restart()
    motion.addEventListener('change', restart)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', restart)
    }
  }, [back, clock, paused, visible])

  return <>
    <div className="wild-source" ref={poses}>
      {['croc-swim-1', 'croc-swim-2', 'croc-swim-3', 'croc-swim-4', 'croc'].map(name =>
        <Pose key={name} name={name} />)}
    </div>
    <img className="wild-source" ref={swamp} src={image('swamp')} alt="" loading="lazy" />
    <div className="wild-pond">
      <canvas className="wild-water" ref={back} width="1000" height="800" />
    </div>
    <canvas className="wild-spray" ref={front} width="1000" height="800" />
  </>
}

function Claws() {
  return (
    <svg className="wild-claws" viewBox="0 0 600 460" fill="currentColor">
      {[0, 1, 2].map(i => (
        <path key={i} transform={`translate(${i * 64} ${i * 9})`}
          d="M470 0 Q257 152 43 438 Q154 275 217 217 L191 237 Q313 107 470 0Z" />
      ))}
    </svg>
  )
}

function Encounter({ animal, clock, paused }) {
  const croc = animal === 'croc'
  return (
    <div className="wild-stage" aria-hidden="true">
      {croc && <CrocWater clock={clock} paused={paused} />}
      <div className="wild-frame">
        {!croc && <>
          <Pose name="tiger-pair" className="wild-pair" />
          <Pose name="tiger-fight" className="wild-fight" />
        </>}
        <div className="wild-solo">
          {!croc && <Pose name="tiger-run" className="wild-run" />}
          <div className="wild-face">
            <Pose name={animal} className="wild-body" />
            {!croc && <><i /><i /></>}
          </div>
        </div>
        {!croc && <Claws />}
      </div>
    </div>
  )
}

export default function Wildlife() {
  const { tx } = useLocale()
  const card = useSpotlightMotion()
  const clock = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  // Selecting a different animal while paused shows its portrait instead of frame zero.
  const [still, setStill] = useState(false)
  const animal = animals[index]

  function select(next) {
    if (next === index) return
    setStill(paused)
    setIndex(next)
  }

  return (
    <article id="wildlife" ref={card} className="wild" data-animal={animal.id}
      data-paused={paused} data-still={still} style={animal.id === 'croc' ? { '--shot': crocSeconds + 's' } : undefined}>
      <div className="wild-backdrop" aria-hidden="true"><i /></div>
      <Encounter key={animal.id} animal={animal.id} clock={clock} paused={paused} />
      <div className="sc-copy">
        <span className="sc-kicker"><MenuIcon name="swap" size={19} /> {tx('Model Changer')}</span>
        <h3 className="sc-title" key={animal.id}>
          {tx(animal.intro)}{' '}
          <em>{tx('Or simply be')}</em>{' '}
          <strong>{tx(animal.title)}</strong>
        </h3>
        {/* Reserve space for the longer translation so switching models never moves the controls. */}
        <p className="sc-text">
          {animals.map(({ id, hint }) => (
            <span key={id} aria-hidden={id !== animal.id}>{tx(hint)}</span>
          ))}
        </p>
        <div className="wild-controls">
          {animals.map(({ id, label }, i) => (
            <button type="button" key={id} aria-pressed={i === index} onClick={() => select(i)}>
              <span><Pose name={id} /></span>{tx(label)}
            </button>
          ))}
          <button type="button" className="wild-toggle" aria-label={tx(paused ? 'Resume animation' : 'Pause animation')}
            onClick={() => { setStill(false); setPaused(!paused) }}>
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle key={animal.id} ref={clock} cx="22" cy="22" r="20" pathLength="100"
                onAnimationEnd={() => select((index + 1) % animals.length)} />
              <path d={paused ? 'M17 13L31 22L17 31Z' : 'M16 14H20V30H16ZM24 14H28V30H24Z'} />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
