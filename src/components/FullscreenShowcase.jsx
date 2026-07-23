import { useEffect, useRef, useState } from 'react'
import CardFace from './CardFace.jsx'
import { AppBrandMark, CloseIcon } from './Icons.jsx'
import { normalizeLayout } from '../utils/layout.js'

const RESTING_MOTION = { x: -2.5, y: 5.5, glareX: 64, glareY: 24 }

export default function FullscreenShowcase({ data, theme, copy, onClose }) {
  const [side, setSide] = useState('front')
  const [motion, setMotion] = useState(RESTING_MOTION)
  const [dragging, setDragging] = useState(false)
  const gesture = useRef(null)
  const orientation = normalizeLayout(data.layout).orientation

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault()
        setSide((current) => current === 'front' ? 'back' : 'front')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function updateMotion(event) {
    if (gesture.current && gesture.current.id !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    setMotion({
      x: (0.5 - py) * 16,
      y: (px - 0.5) * 22,
      glareX: px * 100,
      glareY: py * 100,
    })
  }

  function beginGesture(event) {
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setDragging(true)
    updateMotion(event)
  }

  function finishGesture(event, allowFlip = true) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const deltaX = event.clientX - start.x
    const threshold = Math.max(54, Math.min(92, rect.width * 0.18))
    if (allowFlip && Math.abs(deltaX) >= threshold) {
      setSide((current) => current === 'front' ? 'back' : 'front')
    }
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    gesture.current = null
    setDragging(false)
    setMotion(RESTING_MOTION)
  }

  const style = {
    '--tilt-x': `${motion.x}deg`,
    '--tilt-y': `${motion.y}deg`,
    '--glare-x': `${motion.glareX}%`,
    '--glare-y': `${motion.glareY}%`,
    '--stage-glow': theme.glow,
    '--card-accent': theme.accent,
  }

  return (
    <section
      className={`fullscreen-showcase fullscreen-showcase--${orientation} ${data.stageBackground ? 'has-custom-background' : ''}`}
      style={style}
      role="dialog"
      aria-modal="true"
      aria-label={copy.save.showcaseMode}
      data-side={side}
    >
      {data.stageBackground && <div className="fullscreen-showcase__background" style={{ backgroundImage: `url("${data.stageBackground}")` }} aria-hidden="true" />}
      <div className="fullscreen-showcase__scrim" aria-hidden="true" />
      <div className="fullscreen-showcase__grid" aria-hidden="true" />
      <div className="fullscreen-showcase__aura" aria-hidden="true" />

      <header className="fullscreen-showcase__header">
        <div className="fullscreen-showcase__brand"><AppBrandMark /><span>{copy.save.brand}</span></div>
        <button type="button" onClick={onClose} aria-label={copy.save.showcaseClose}><CloseIcon /></button>
      </header>

      <div className={`showcase-card-space showcase-card-space--${orientation}`}>
        <div
          className={`showcase-card-motion card-motion ${dragging ? 'is-dragging' : ''}`}
          onPointerDown={beginGesture}
          onPointerMove={updateMotion}
          onPointerUp={(event) => finishGesture(event, true)}
          onPointerCancel={(event) => finishGesture(event, false)}
          role="img"
          aria-label={copy.preview.cardAlt(data.name, side)}
        >
          <div className={`floating-card floating-card--${side} floating-card--${orientation}`}>
            <div className="floating-card__front"><CardFace data={data} theme={theme} side="front" copy={copy} /></div>
            <div className="floating-card__back"><CardFace data={data} theme={theme} side="back" copy={copy} /></div>
            <span className="card-glare" aria-hidden="true" />
            <span className="card-edge" aria-hidden="true" />
          </div>
        </div>
      </div>

      <footer className="fullscreen-showcase__footer">
        <p>{copy.save.showcaseHint}</p>
        <div aria-label={`${copy.save.showcaseSide}: ${side === 'front' ? copy.save.front : copy.save.back}`}>
          <button type="button" className={side === 'front' ? 'is-active' : ''} onClick={() => setSide('front')} aria-label={copy.save.front} aria-pressed={side === 'front'} />
          <button type="button" className={side === 'back' ? 'is-active' : ''} onClick={() => setSide('back')} aria-label={copy.save.back} aria-pressed={side === 'back'} />
        </div>
      </footer>
    </section>
  )
}
