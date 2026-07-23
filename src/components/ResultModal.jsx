import { useState } from 'react'
import FullscreenShowcase from './FullscreenShowcase.jsx'
import { AppBrandMark, CheckIcon, CloseIcon } from './Icons.jsx'

export default function ResultModal({ images, data, theme, name, onClose, copy }) {
  const [screenshotMode, setScreenshotMode] = useState(false)
  const [showcaseMode, setShowcaseMode] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [activeSide, setActiveSide] = useState('front')

  function chooseSide(side) {
    setActiveSide(side)
    setControlsVisible(true)
  }

  if (showcaseMode) {
    return <FullscreenShowcase data={data} theme={theme} copy={copy} onClose={() => setShowcaseMode(false)} />
  }

  if (screenshotMode) {
    return (
      <section
        className={`screenshot-mode screenshot-mode--${images.orientation} ${controlsVisible ? 'has-controls' : 'is-clean'}`}
        role="dialog"
        aria-modal="true"
        aria-label={copy.save.screenshotMode}
        onClick={() => !controlsVisible && setControlsVisible(true)}
      >
        <img src={images[activeSide]} alt={copy.save.cardAlt(name, activeSide)} />
        {controlsVisible && (
          <div className="screenshot-toolbar" onClick={(event) => event.stopPropagation()}>
            <div className="screenshot-toolbar__top">
              <button className="screenshot-toolbar__close" onClick={onClose} aria-label={copy.save.exitScreenshot}><CloseIcon /></button>
              <div><h2>{copy.save.screenshotTitle}</h2><p>{copy.save.screenshotHelp}</p></div>
            </div>
            <div className="screenshot-side-switch" aria-label={copy.save.chooseSide}>
              <button className={activeSide === 'front' ? 'is-active' : ''} onClick={() => chooseSide('front')}>1&nbsp; {copy.save.front}</button>
              <button className={activeSide === 'back' ? 'is-active' : ''} onClick={() => chooseSide('back')}>2&nbsp; {copy.save.back}</button>
            </div>
            <button className="screenshot-ready-button" onClick={() => setControlsVisible(false)}>{copy.save.hideControls}</button>
          </div>
        )}
      </section>
    )
  }

  return (
    <div className="save-center-shell" role="presentation">
      <section className="save-center" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className="save-center__brand"><AppBrandMark /><span>{copy.save.brand}</span></div>
        <button className="modal-close" onClick={onClose} aria-label={copy.save.close}><CloseIcon /></button>
        <div className="save-center__heading">
          <h2 id="result-title">{copy.save.title}</h2>
          <p>{copy.save.subtitle}</p>
        </div>

        <div className={`dual-preview dual-preview--${images.orientation}`}>
          {['front', 'back'].map((side) => (
            <button key={side} className="dual-preview__item" onClick={() => chooseSide(side)}>
              <span><b>{side === 'front' ? copy.save.front : copy.save.back}</b><i><CheckIcon /></i></span>
              <img src={images[side]} alt={copy.save.cardAlt(name, side)} />
            </button>
          ))}
        </div>

        <div className="save-steps" aria-label={copy.save.steps}><b>1</b><span>{copy.save.front}</span><i>→</i><b>2</b><span>{copy.save.back}</span></div>
        <p className="save-capability-note"><i>i</i>{copy.save.note}</p>
        <button className="showcase-button" type="button" onClick={() => setShowcaseMode(true)}>{copy.save.enterShowcase}</button>
        <button className="screenshot-button" type="button" onClick={() => setScreenshotMode(true)}>{copy.save.enterScreenshot}</button>
        <button className="back-edit-button" type="button" onClick={onClose}>{copy.save.backToEdit}</button>
      </section>
    </div>
  )
}
