import { useRef, useState } from 'react'
import CardFace from './CardFace.jsx'
import { RefreshIcon } from './Icons.jsx'
import { normalizeLayout } from '../utils/layout.js'

const RESTING_TILT = { x: -3.5, y: 7, glareX: 64, glareY: 24 }

export default function BadgePreview({ data, theme, side, onSideChange, copy }) {
  const [motion, setMotion] = useState(RESTING_TILT)
  const [dragging, setDragging] = useState(false)
  const pointer = useRef(null)
  const orientation = normalizeLayout(data.layout).orientation

  function updateMotion(event) {
    if (event.pointerType !== 'mouse' && pointer.current !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    setMotion({
      x: (0.5 - py) * 17,
      y: (px - 0.5) * 20,
      glareX: px * 100,
      glareY: py * 100,
    })
  }

  function beginMotion(event) {
    pointer.current = event.pointerId
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setDragging(true)
    updateMotion(event)
  }

  function endMotion(event) {
    if (pointer.current !== null) event.currentTarget.releasePointerCapture?.(pointer.current)
    pointer.current = null
    setDragging(false)
    setMotion(RESTING_TILT)
  }

  function resetHover(event) {
    if (!dragging && event.pointerType === 'mouse') setMotion(RESTING_TILT)
  }

  const cardStyle = {
    '--tilt-x': `${motion.x}deg`,
    '--tilt-y': `${motion.y}deg`,
    '--glare-x': `${motion.glareX}%`,
    '--glare-y': `${motion.glareY}%`,
    '--stage-glow': theme.glow,
    '--card-accent': theme.accent,
  }

  return (
    <section className={`preview-stage preview-stage--${orientation} ${data.stageBackground ? 'has-custom-background' : ''}`} style={cardStyle} aria-label={copy.preview.regionLabel}>
      {data.stageBackground && (
        <div
          className="stage-background"
          style={{ backgroundImage: `url("${data.stageBackground}")` }}
          aria-hidden="true"
        />
      )}
      {data.stageBackground && <div className="stage-background-scrim" aria-hidden="true" />}
      <div className="stage-grid" aria-hidden="true" />
      <div className="stage-aura" aria-hidden="true" />
      <div className="preview-heading">
        <p>{copy.preview.liveObject}</p>
        <span>{copy.preview.hint}</span>
      </div>

      <div className={`card-float-space card-float-space--${orientation}`}>
        <div
          className={`card-motion ${dragging ? 'is-dragging' : ''}`}
          onPointerDown={beginMotion}
          onPointerMove={updateMotion}
          onPointerUp={endMotion}
          onPointerCancel={endMotion}
          onPointerLeave={resetHover}
          role="img"
          aria-label={copy.preview.cardAlt(data.name, side)}
        >
          <div className={`floating-card floating-card--${side} floating-card--${orientation}`}>
            <div className="floating-card__front">
              <CardFace data={data} theme={theme} side="front" copy={copy} />
            </div>
            <div className="floating-card__back">
              <CardFace data={data} theme={theme} side="back" copy={copy} />
            </div>
            <span className="card-glare" aria-hidden="true" />
            <span className="card-edge" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="preview-controls">
        <div className="side-switch" aria-label={copy.preview.sideSwitch}>
          <button className={side === 'front' ? 'is-active' : ''} onClick={() => onSideChange('front')}>{copy.preview.front}</button>
          <button className={side === 'back' ? 'is-active' : ''} onClick={() => onSideChange('back')}>{copy.preview.back}</button>
        </div>
        <button className="flip-button" onClick={() => onSideChange(side === 'front' ? 'back' : 'front')}>
          <RefreshIcon />
          {copy.preview.flip}
        </button>
      </div>
    </section>
  )
}
