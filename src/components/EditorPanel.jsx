import { useRef, useState } from 'react'
import { CheckIcon, UploadIcon } from './Icons.jsx'
import { BACK_LAYOUT_ELEMENT_IDS, LAYOUT_ELEMENTS, LAYOUT_PRESETS, normalizeBackLayout, normalizeLayout } from '../utils/layout.js'

function Field({ label, value, maxLength, onChange, placeholder }) {
  return (
    <label className="editor-field">
      <span className="editor-field__label">{label}</span>
      <span className="editor-field__control">
        <input value={value} maxLength={maxLength} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
        <small>{value.length}/{maxLength}</small>
      </span>
    </label>
  )
}

function ImageUpload({ label, description, value, onChange, onClear, copy }) {
  const inputRef = useRef(null)
  return (
    <div className="upload-row">
      <button type="button" className="upload-row__main" onClick={() => inputRef.current?.click()}>
        <span className={`upload-row__preview ${value ? 'has-image' : ''}`}>
          {value ? <img src={value} alt={copy.images.preview(label)} /> : <UploadIcon />}
        </span>
        <span className="upload-row__copy"><b>{label}</b><small>{value ? copy.images.replaced : description}</small></span>
        <span className="upload-row__action">{value ? copy.images.change : copy.images.select}</span>
      </button>
      {value && <button type="button" className="upload-row__remove" onClick={onClear}>{copy.images.restore}</button>}
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          onChange(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}

function CardBackgroundControl({ label, value, accent, onChange, onClear, copy }) {
  const inputRef = useRef(null)
  return (
    <div className="surface-picker-row">
      <div className="surface-picker-row__label">
        <b>{label}</b>
        <small>{value ? copy.palette.customImage : copy.palette.themeSurface}</small>
      </div>
      <div className="surface-picker-options">
        <button type="button" className={`surface-picker-option ${!value ? 'is-active' : ''}`} onClick={onClear} aria-pressed={!value}>
          <span className="surface-picker-option__preview is-default" style={{ '--surface-accent': accent }} />
          <span>{copy.palette.defaultSurface}</span>
        </button>
        <button type="button" className={`surface-picker-option ${value ? 'is-active' : ''}`} onClick={() => inputRef.current?.click()} aria-pressed={Boolean(value)}>
          <span className={`surface-picker-option__preview ${value ? 'has-image' : ''}`}>
            {value ? <img src={value} alt={copy.palette.backgroundPreview(label)} /> : <UploadIcon />}
          </span>
          <span>{value ? copy.palette.changeImage : copy.palette.uploadImage}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          onChange(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}

function QuickBackgroundUpload({ side, value, onChange, copy }) {
  const inputRef = useRef(null)
  return (
    <>
      <button
        type="button"
        className={`theme-option theme-option--background ${value ? 'is-active' : ''}`}
        onClick={() => inputRef.current?.click()}
        aria-label={copy.palette.uploadSideBackground(side)}
        aria-pressed={Boolean(value)}
        title={copy.palette.uploadSideBackground(side)}
      >
        {value ? <img src={value} alt="" /> : <UploadIcon />}
        <small>{copy.palette.quickBackground}</small>
      </button>
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          onChange(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </>
  )
}

function PresetThumbnail({ preset, orientation }) {
  return (
    <span className={`preset-thumbnail preset-thumbnail--${orientation}`} aria-hidden="true">
      <i className="preset-thumbnail__avatar" />
      <i className="preset-thumbnail__line preset-thumbnail__line--one" />
      <i className="preset-thumbnail__line preset-thumbnail__line--two" />
      <i className="preset-thumbnail__visual" data-preset={preset.id} />
    </span>
  )
}

function PositionSlider({ label, value, onChange, copy, min = -100, max = 100, center = 0, suffix = '' }) {
  return (
    <label className="position-slider">
      <span>{label}</span>
      <span className="position-slider__stepper">
        <button type="button" aria-label={`${label} ${copy.layout.decrease}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 5))}>−</button>
        <b>{value}{suffix}</b>
        <button type="button" aria-label={`${label} ${copy.layout.increase}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 5))}>+</button>
      </span>
      <input aria-label={label} type="range" min={min} max={max} step="5" value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <small><i>{min}{suffix}</i><i>{center}{suffix}</i><i>{max}{suffix}</i></small>
    </label>
  )
}

function ImageVisibility({ visible, onChange, label, help, copy }) {
  return (
    <div className="visual-visibility">
      <div><b>{label}</b><small>{help}</small></div>
      <label className="visibility-switch">
        <input type="checkbox" aria-label={label} checked={visible} onChange={(event) => onChange(event.target.checked)} />
        <span aria-hidden="true" />
        <b>{visible ? copy.images.visible : copy.images.hidden}</b>
      </label>
    </div>
  )
}

export default function EditorPanel({ data, side, themes, onDataChange, onImageChange, onLayoutChange, onPositionChange, onSave, saving, copy }) {
  const [activeElement, setActiveElement] = useState('name')
  const layout = normalizeLayout(data.layout)
  const backLayout = normalizeBackLayout(data.backLayout)
  const availableElements = side === 'back'
    ? LAYOUT_ELEMENTS.filter((element) => BACK_LAYOUT_ELEMENT_IDS.includes(element.id))
    : LAYOUT_ELEMENTS
  const displayedActiveElement = side === 'back' && !BACK_LAYOUT_ELEMENT_IDS.includes(activeElement) ? 'name' : activeElement
  const setField = (key) => (value) => onDataChange({ ...data, [key]: value })
  const sideTitle = side === 'front' ? copy.preview.front : copy.preview.back
  const avatarKey = side === 'front' ? 'frontAvatar' : 'backAvatar'
  const logoKey = side === 'front' ? 'frontLogo' : 'backLogo'
  const avatarVisibilityKey = side === 'front' ? 'showFrontAvatar' : 'showBackAvatar'
  const logoVisibilityKey = side === 'front' ? 'showFrontLogo' : 'showBackLogo'
  const activePosition = (side === 'back' ? backLayout.positions[displayedActiveElement] : layout.positions[displayedActiveElement])
    || (side === 'back' ? backLayout.positions.name : layout.positions.name)

  return (
    <section className="editor-panel" aria-label={copy.accessibility.editor}>
      <div className="sheet-handle" aria-hidden="true" />

      <div className="panel-section panel-section--layout">
        <div className="section-heading">
          <div><p>{copy.layout.eyebrow}</p><h2>{copy.layout.title}</h2></div>
          <span className="safe-lock"><i aria-hidden="true" />{copy.layout.safeLock}</span>
        </div>

        <div className="orientation-row">
          <div>
            <span className="control-label">{copy.layout.orientation}</span>
            <div className="orientation-switch">
              <button className={layout.orientation === 'portrait' ? 'is-active' : ''} onClick={() => onLayoutChange('orientation', 'portrait')}>{copy.layout.portrait}</button>
              <button className={layout.orientation === 'landscape' ? 'is-active' : ''} onClick={() => onLayoutChange('orientation', 'landscape')}>{copy.layout.landscape}</button>
            </div>
          </div>
          <div>
            <span className="control-label">{copy.layout.presetsLabel}</span>
            <div className="preset-options">
              {LAYOUT_PRESETS[layout.orientation].map((preset) => (
                <button
                  key={preset.id}
                  className={layout.preset === preset.id ? 'is-active' : ''}
                  onClick={() => onLayoutChange('preset', preset.id)}
                  aria-label={copy.layout.presets[preset.id]}
                  aria-pressed={layout.preset === preset.id}
                >
                  <PresetThumbnail preset={preset} orientation={layout.orientation} />
                  <small>{copy.layout.presets[preset.id]}</small>
                </button>
              ))}
            </div>
          </div>
        </div>

        <span className="control-label control-label--elements">{copy.layout.editElements}</span>
        <div className="element-options">
          {availableElements.map((element) => (
            <button key={element.id} className={displayedActiveElement === element.id ? 'is-active' : ''} onClick={() => setActiveElement(element.id)}>
              <span>{element.icon}</span><small>{copy.layout.elements[element.id]}</small>
            </button>
          ))}
        </div>

        <div className="position-editor">
          <div className="position-editor__title">
            <div>
              <b>{copy.layout.positionTitle}</b>
              <span>{side === 'front' ? copy.layout.frontSide : copy.layout.backSide} · {copy.layout.current}{copy.layout.elements[displayedActiveElement]}</span>
            </div>
            <em><i aria-hidden="true" />{copy.layout.collisionOn}</em>
          </div>
          <PositionSlider label={copy.layout.horizontal} value={activePosition.x} copy={copy} onChange={(value) => onPositionChange(displayedActiveElement, 'x', value)} />
          <PositionSlider label={copy.layout.vertical} value={activePosition.y} copy={copy} onChange={(value) => onPositionChange(displayedActiveElement, 'y', value)} />
          <PositionSlider label={copy.layout.size} value={activePosition.scale} copy={copy} min={60} max={140} center={100} suffix="%" onChange={(value) => onPositionChange(displayedActiveElement, 'scale', value)} />
          <p>{displayedActiveElement === 'logo' ? copy.layout.logoMoveHelp : copy.layout.help}</p>
        </div>
      </div>

      <div className="panel-section panel-section--palette">
        <div className="section-heading">
          <div><p>{copy.palette.eyebrow}</p><h2>{copy.palette.title}</h2></div>
          <span>{copy.palette.themes[data.themeId]}</span>
        </div>
        <div className="theme-options">
          {themes.map((theme) => (
            <button key={theme.id} type="button" className={`theme-option ${data.themeId === theme.id ? 'is-active' : ''}`} style={{ '--swatch-accent': theme.accent, '--swatch-text': theme.accentText }} onClick={() => setField('themeId')(theme.id)} aria-label={copy.palette.themes[theme.id]} aria-pressed={data.themeId === theme.id} title={copy.palette.themes[theme.id]}>
              {data.themeId === theme.id && <CheckIcon />}
            </button>
          ))}
          <QuickBackgroundUpload
            side={side}
            value={side === 'front' ? data.frontBackground : data.backBackground}
            onChange={(file) => onImageChange(side === 'front' ? 'frontBackground' : 'backBackground', file)}
            copy={copy}
          />
        </div>
        <div className="card-background-controls">
          <div className="card-background-controls__title">
            <div><b>{copy.palette.cardBackground}</b><small>{copy.palette.cardBackgroundHelp}</small></div>
            <span>{copy.palette.mode}</span>
          </div>
          <CardBackgroundControl
            label={copy.palette.front}
            value={data.frontBackground}
            accent={themes.find((theme) => theme.id === data.themeId)?.accent}
            onChange={(file) => onImageChange('frontBackground', file)}
            onClear={() => setField('frontBackground')('')}
            copy={copy}
          />
          <CardBackgroundControl
            label={copy.palette.back}
            value={data.backBackground}
            accent={themes.find((theme) => theme.id === data.themeId)?.accent}
            onChange={(file) => onImageChange('backBackground', file)}
            onClear={() => setField('backBackground')('')}
            copy={copy}
          />
        </div>
      </div>

      <div className="panel-section">
        <div className="section-heading"><div><p>{copy.content.eyebrow}</p><h2>{copy.content.title}</h2></div><span>{copy.content.optionalHint}</span></div>
        <div className="fields-group">
          <Field label={copy.content.name} value={data.name} maxLength={24} placeholder={copy.content.hiddenPlaceholder} onChange={setField('name')} />
          <p className="name-fit-note">{copy.content.nameFitHint}</p>
          <Field label={copy.content.role} value={data.role} maxLength={30} placeholder={copy.content.hiddenPlaceholder} onChange={setField('role')} />
          <Field label={copy.content.bio} value={data.bio} maxLength={36} placeholder={copy.content.hiddenPlaceholder} onChange={setField('bio')} />
          <div className="fields-subsection">
            <div><b>{copy.content.decoration}</b><span>{copy.content.decorationHint}</span></div>
            <Field label={copy.content.indexText} value={data.indexText} maxLength={24} placeholder={copy.content.hiddenPlaceholder} onChange={setField('indexText')} />
            <Field label={copy.content.kickerText} value={data.kickerText} maxLength={24} placeholder={copy.content.hiddenPlaceholder} onChange={setField('kickerText')} />
            <Field label={copy.content.visualTag} value={data.visualTag} maxLength={18} placeholder={copy.content.hiddenPlaceholder} onChange={setField('visualTag')} />
            <Field label={copy.content.visualText} value={data.visualText} maxLength={30} placeholder={copy.content.visualTextPlaceholder} onChange={setField('visualText')} />
            <Field label={copy.content.signalText} value={data.signalText} maxLength={30} placeholder={copy.content.hiddenPlaceholder} onChange={setField('signalText')} />
          </div>
        </div>
      </div>

      <div className="panel-section">
        <div className="section-heading"><div><p>{copy.images.eyebrow}</p><h2>{copy.images.title}</h2></div><span>JPG / PNG / WEBP</span></div>
        <div className="uploads-group">
          <span className="upload-group-label">{copy.images.environment}</span>
          <ImageUpload label={copy.images.stage} description={copy.images.stageDescription} value={data.stageBackground} copy={copy} onChange={(file) => onImageChange('stageBackground', file)} onClear={() => setField('stageBackground')('')} />
          <span className="upload-group-label">{copy.images.contentImages}</span>
          <ImageVisibility visible={data.showVisual !== false} label={copy.images.visualVisibility} help={copy.images.visualVisibilityHelp} copy={copy} onChange={setField('showVisual')} />
          <ImageUpload label={copy.images.visual} description={copy.images.visualDescription} value={data.visual} copy={copy} onChange={(file) => onImageChange('visual', file)} onClear={() => setField('visual')('')} />
          <span className="upload-group-label upload-group-label--side">{copy.images.currentSide(sideTitle)}</span>
          <ImageVisibility visible={data[avatarVisibilityKey] !== false} label={copy.images.sideAvatarVisibility(sideTitle)} help={copy.images.avatarVisibilityHelp} copy={copy} onChange={setField(avatarVisibilityKey)} />
          <ImageUpload label={copy.images.sideAvatar(sideTitle)} description={copy.images.avatarDescription} value={data[avatarKey]} copy={copy} onChange={(file) => onImageChange(avatarKey, file)} onClear={() => setField(avatarKey)('')} />
          <ImageVisibility visible={data[logoVisibilityKey] !== false} label={copy.images.sideLogoVisibility(sideTitle)} help={copy.images.logoVisibilityHelp} copy={copy} onChange={setField(logoVisibilityKey)} />
          <ImageUpload label={copy.images.sideLogo(sideTitle)} description={copy.images.logoDescription} value={data[logoKey]} copy={copy} onChange={(file) => onImageChange(logoKey, file)} onClear={() => setField(logoKey)('')} />
        </div>
      </div>

      <p className="privacy-note">{copy.images.privacy}</p>
      <button className="save-button" type="button" onClick={onSave} disabled={saving}>
        <span>{saving ? copy.images.generating : copy.images.generate}</span><b>↗</b>
      </button>
    </section>
  )
}
