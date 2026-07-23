import { useLayoutEffect, useRef } from 'react'
import BrandMark from './BrandMark.jsx'
import { getBackElementRect, getElementRect, normalizeBackLayout, normalizeLayout, rectToStyle } from '../utils/layout.js'

function Avatar({ source, name, copy }) {
  if (source) return <img className="card-avatar__image" src={source} alt={copy.accessibility.avatar(name)} />
  const initial = name?.trim().slice(0, 1)
  return initial ? <span className="card-avatar__initial">{initial}</span> : null
}

function Visual({ source, name, title, copy }) {
  if (source) return <img className="card-visual__image" src={source} alt={copy.accessibility.visual(name)} />

  const titleLines = title?.trim().split(/\s+/).filter(Boolean) || []

  return (
    <div className="card-visual__default">
      <span className="visual-orbit visual-orbit--one" />
      <span className="visual-orbit visual-orbit--two" />
      <span className="visual-sphere" />
      <span className="visual-plane visual-plane--one" />
      <span className="visual-plane visual-plane--two" />
      {titleLines.length > 0 && (
        <b>{titleLines.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</b>
      )}
    </div>
  )
}

function CustomCardBackground({ source }) {
  if (!source) return null
  return (
    <>
      <div className="card-face__custom-background" style={{ backgroundImage: `url("${source}")` }} aria-hidden="true" />
      <div className="card-face__background-shade" aria-hidden="true" />
    </>
  )
}

function sideImage(data, side, type) {
  const key = `${side}${type[0].toUpperCase()}${type.slice(1)}`
  return typeof data[key] === 'string' ? data[key] : data[type] || ''
}

function sideImageVisible(data, side, type) {
  const sideKey = `show${side[0].toUpperCase()}${side.slice(1)}${type[0].toUpperCase()}${type.slice(1)}`
  const legacyKey = `show${type[0].toUpperCase()}${type.slice(1)}`
  return typeof data[sideKey] === 'boolean' ? data[sideKey] : data[legacyKey] !== false
}

function AutoFitName({ children, className, style, maxSize }) {
  const containerRef = useRef(null)
  const elementWidth = style?.['--element-w']
  const elementHeight = style?.['--element-h']

  useLayoutEffect(() => {
    const container = containerRef.current
    const text = container?.querySelector('span')
    if (!container || !text) return undefined

    let active = true
    const fit = () => {
      if (!active || !container.clientWidth || !container.clientHeight) return
      let minimum = 2
      let maximum = Math.max(minimum, maxSize)
      for (let index = 0; index < 10; index += 1) {
        const candidate = (minimum + maximum) / 2
        text.style.fontSize = `${candidate}px`
        const rect = text.getBoundingClientRect()
        if (rect.width <= container.clientWidth + 0.5 && rect.height <= container.clientHeight + 0.5) minimum = candidate
        else maximum = candidate
      }
      text.style.fontSize = `${minimum}px`
    }

    fit()
    document.fonts?.ready.then(fit)
    const handleResize = () => fit()
    window.addEventListener('resize', handleResize)
    return () => {
      active = false
      window.removeEventListener('resize', handleResize)
    }
  }, [children, maxSize, elementWidth, elementHeight])

  return <h2 ref={containerRef} className={className} style={style}><span>{children}</span></h2>
}

export default function CardFace({ data, theme, side, copy }) {
  const layout = normalizeLayout(data.layout)
  const rootStyle = {
    '--card-accent': theme.accent,
    '--card-accent-text': theme.accentText,
  }

  if (side === 'back') {
    const backLayout = normalizeBackLayout(data.backLayout)
    const rects = Object.fromEntries(['logo', 'name', 'role', 'avatar', 'bio'].map((key) => [key, getBackElementRect(layout, backLayout, key)]))
    const backAvatar = sideImage(data, 'back', 'avatar')
    const backLogo = sideImage(data, 'back', 'logo')
    return (
      <article className={`card-face card-face--back card-face--${layout.orientation} ${data.backBackground ? 'has-card-background' : ''}`} style={rootStyle}>
        <CustomCardBackground source={data.backBackground} />
        <div className="back-mesh" aria-hidden="true" />
        {sideImageVisible(data, 'back', 'logo') && (
          <div className="card-element card-element--logo back-element--logo" style={rectToStyle(rects.logo)}>
            <BrandMark logo={backLogo} compact copy={copy} />
          </div>
        )}
        <span className="back-profile-index">PROFILE / 01</span>
        {sideImageVisible(data, 'back', 'avatar') && (backAvatar || data.name) && (
          <div className="card-element card-element--avatar back-element--avatar" style={rectToStyle(rects.avatar)}>
            <Avatar source={backAvatar} name={data.name} copy={copy} />
          </div>
        )}
        {data.name && (
          <AutoFitName
            className="card-element card-element--name back-element--name"
            style={rectToStyle(rects.name)}
            maxSize={(layout.orientation === 'portrait' ? 29 : 25) * backLayout.positions.name.scale / 100}
          >
            {data.name}
          </AutoFitName>
        )}
        {data.role && <p className="card-element card-element--role back-element--role" style={rectToStyle(rects.role)}>{data.role}</p>}
        <div className="back-manifesto">
          <span>DESIGN</span><i />
          <span>BUILD</span><i />
          <span>SHARE</span>
        </div>
        {data.bio && <p className="card-element card-element--bio back-element--bio" style={rectToStyle(rects.bio)}>{data.bio}</p>}
      </article>
    )
  }

  const rects = Object.fromEntries(['logo', 'name', 'role', 'avatar', 'visual', 'bio'].map((key) => [key, getElementRect(layout, key)]))
  const kickerStyle = rectToStyle({ ...rects.name, y: Math.max(3, rects.name.y - (layout.orientation === 'portrait' ? 4.3 : 6)), h: 3 })
  const frontAvatar = sideImage(data, 'front', 'avatar')
  const frontLogo = sideImage(data, 'front', 'logo')

  return (
    <article className={`card-face card-face--front card-face--${layout.orientation} card-face--preset-${layout.preset} ${data.frontBackground ? 'has-card-background' : ''}`} style={rootStyle}>
      <CustomCardBackground source={data.frontBackground} />
      {sideImageVisible(data, 'front', 'logo') && (
        <div className="card-element card-element--logo" style={rectToStyle(rects.logo)}>
          <BrandMark logo={frontLogo} compact copy={copy} />
        </div>
      )}
      {data.indexText && <span className="card-index">{data.indexText}</span>}
      {data.kickerText && <p className="card-kicker" style={kickerStyle}>{data.kickerText}</p>}
      {data.name && (
        <AutoFitName
          className="card-element card-element--name"
          style={rectToStyle(rects.name)}
          maxSize={(layout.orientation === 'portrait' ? 29 : 25) * layout.positions.name.scale / 100}
        >
          {data.name}
        </AutoFitName>
      )}
      {data.role && <p className="card-element card-element--role" style={rectToStyle(rects.role)}>{data.role}</p>}
      {sideImageVisible(data, 'front', 'avatar') && (frontAvatar || data.name) && (
        <div className="card-element card-element--avatar" style={rectToStyle(rects.avatar)}>
          <Avatar source={frontAvatar} name={data.name} copy={copy} />
        </div>
      )}
      {data.showVisual !== false && (
        <div className="card-element card-element--visual card-visual" style={rectToStyle(rects.visual)}>
          <Visual source={data.visual} name={data.name} title={data.visualText} copy={copy} />
          {data.visualTag && <span className="card-visual__tag">{data.visualTag}</span>}
        </div>
      )}
      {data.bio && <p className="card-element card-element--bio" style={rectToStyle(rects.bio)}>{data.bio}</p>}
      {data.signalText && <span className="card-signal">{data.signalText}</span>}
    </article>
  )
}
