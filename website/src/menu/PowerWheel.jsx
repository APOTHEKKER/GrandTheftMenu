import { menuDescription, powerSlots, visibleRows } from './state.js'
import { tr } from './lang.js'
import { PANEL, PANEL_CANVAS } from './theme.js'
import './powerWheel.css'

// Same clockwise order and silhouettes as power_icons.hpp.
const symbols = [
  'M-23 0 0-13 23 0 0 13Z M6 0a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  'M12 0a12 12 0 1 1-24 0 12 12 0 1 1 24 0 M-22 0h5M22 0h-5M0-22v5M0 22v-5M15-15l-3 3M15 15l-3-3M-15 15l3-3M-15-15l3 3M-2 0h4',
  'M-16-8l7 8-7 8M-5-12l7 12-7 12M6-16l7 16-7 16',
  'M-13 0v-13q0-7 7-4v12-14q4-4 8 0v14-12q5-3 8 1v12-9q7-2 7 4V3l-6 10v5h-21v-6L-20 1q-2-9 7-1l6 5H5',
  'M6-21-14 2H2L-6 21 15-3H-1Z',
  'M18 0a18 18 0 1 1-36 0 18 18 0 1 1 36 0M0-11V0l9 5M-4-23h8',
  'M0 13v-31L-13-5M0-18 13-5M-12 19h24',
  'M-4 0-23-14M-4 6-19-7M-4 12-15 0M4 0 23-14M4 6 19-7M4 12 15 0',
  'M0-19 16-12 13 9 0 19-13 9-16-12Z M-7 0l5 6L8-6',
  'M16 0a16 16 0 1 1-32 0 16 16 0 1 1 32 0M5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M-18 0h4M14 0h4',
]

export default function PowerWheel({ state, dispatch }) {
  const { lang, slot, pc } = state
  const rows = visibleRows(state, 'power_items')
  const slots = powerSlots.map(label => rows.find(r => r.label === label))
  const selected = slots[slot]
  const words = (de, en, zh) => lang === 'de' ? de : lang === 'zh' ? zh : en
  const title = words('Kräfterad', 'Power wheel', '超能力轮盘')
  const angle = 360 / slots.length
  return <section className="gtm-power" aria-label={title}
    style={{ left: PANEL_CANVAS.x, top: PANEL_CANVAS.y + PANEL.y, width: PANEL.w, height: PANEL.h }}>
    <header>
      <button type="button" onClick={() => dispatch({ type: 'back' })}>‹ {words('Zurück', 'Back', '返回')}</button>
      <strong>{title}</strong>
      <span>{slots.filter(r => r.on).length} / {slots.length}</span>
    </header>
    <div className="gtm-orbit">
      {slots.map((row, i) => <button key={row.label} type="button" aria-pressed={row.on}
        aria-label={row.text} data-selected={slot === i}
        style={{ transform: 'rotate(' + i * angle + 'deg) translateY(-139px) rotate(' + -i * angle + 'deg)' }}
        onFocus={() => dispatch({ type: 'slot', index: i })}
        onPointerEnter={() => dispatch({ type: 'slot', index: i })}
        onClick={() => dispatch({ type: 'activate', index: i })}>
        <svg viewBox="-28 -28 56 56" width="38" height="38" fill="none" stroke="currentColor"
          strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={symbols[i]} /></svg>
      </button>)}
      <div className="gtm-orbit-label" aria-live="polite">
        <small>{pc ? 'PC · Q + E' : 'PS5 · L1 + R1'}</small>
        <strong>{selected.text}</strong>
        <span data-on={selected.on}>{tr(lang, selected.on ? 'On' : 'Off')}</span>
      </div>
    </div>
    <p>{menuDescription(pc, lang, selected.descPage, selected.label)}</p>
    <button className="gtm-power-switch" type="button" aria-pressed={rows[0].on}
      onClick={() => dispatch({ type: 'master' })}>
      {rows[0].text}<strong>{tr(lang, rows[0].on ? 'On' : 'Off')}</strong>
    </button>
  </section>
}
