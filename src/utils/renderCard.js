import { getBackElementRect, getElementRect, normalizeBackLayout, normalizeLayout } from './layout.js'

const OUTPUTS = {
  portrait: { width: 744, height: 1120 },
  landscape: { width: 1120, height: 744 },
}
const FONT = 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif'

function sideImage(data, side, type) {
  const key = `${side}${type[0].toUpperCase()}${type.slice(1)}`
  return typeof data[key] === 'string' ? data[key] : data[type] || ''
}

function sideImageVisible(data, side, type) {
  const sideKey = `show${side[0].toUpperCase()}${side.slice(1)}${type[0].toUpperCase()}${type.slice(1)}`
  const legacyKey = `show${type[0].toUpperCase()}${type.slice(1)}`
  return typeof data[sideKey] === 'boolean' ? data[sideKey] : data[legacyKey] !== false
}

function roundRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + r, y)
  context.arcTo(x + width, y, x + width, y + height, r)
  context.arcTo(x + width, y + height, x, y + height, r)
  context.arcTo(x, y + height, x, y, r)
  context.arcTo(x, y, x + width, y, r)
  context.closePath()
}

function toPixels(rect, width, height) {
  return { x: rect.x * width / 100, y: rect.y * height / 100, w: rect.w * width / 100, h: rect.h * height / 100 }
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    if (!source) return resolve(null)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = source
  })
}

function fitText(context, text, maxWidth, initialSize, minimumSize = 22, weight = 800) {
  let size = initialSize
  do {
    context.font = `${weight} ${size}px ${FONT}`
    if (context.measureText(text).width <= maxWidth) break
    size -= 2
  } while (size > minimumSize)
  context.font = `${weight} ${size}px ${FONT}`
  const measuredWidth = context.measureText(text).width
  if (measuredWidth > maxWidth) size = Math.max(1, size * maxWidth / measuredWidth)
  return size
}

function drawCoverImage(context, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height)
  const sourceWidth = width / scale
  const sourceHeight = height / scale
  context.drawImage(image, (image.width - sourceWidth) / 2, (image.height - sourceHeight) / 2, sourceWidth, sourceHeight, x, y, width, height)
}

function drawContainImage(context, image, x, y, width, height) {
  const scale = Math.min(width / image.width, height / image.height)
  const renderWidth = image.width * scale
  const renderHeight = image.height * scale
  context.drawImage(image, x + (width - renderWidth) / 2, y + (height - renderHeight) / 2, renderWidth, renderHeight)
}

function drawSurface(context, width, height) {
  const base = context.createLinearGradient(0, 0, width, height)
  base.addColorStop(0, '#151619')
  base.addColorStop(0.52, '#08090a')
  base.addColorStop(1, '#131417')
  context.fillStyle = base
  context.fillRect(0, 0, width, height)
  const glow = context.createRadialGradient(width * 0.14, height * 0.08, 0, width * 0.14, height * 0.08, width * 0.7)
  glow.addColorStop(0, 'rgba(255,255,255,0.08)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = glow
  context.fillRect(0, 0, width, height)
}

async function drawCardSurface(context, width, height, source) {
  drawSurface(context, width, height)
  if (!source) return
  const background = await loadImage(source).catch(() => null)
  if (!background) return
  drawCoverImage(context, background, 0, 0, width, height)
  const shade = context.createLinearGradient(0, 0, 0, height)
  shade.addColorStop(0, 'rgba(4,5,7,0.38)')
  shade.addColorStop(0.42, 'rgba(4,5,7,0.10)')
  shade.addColorStop(1, 'rgba(4,5,7,0.30)')
  context.fillStyle = shade
  context.fillRect(0, 0, width, height)
}

function drawDefaultMark(context, x, y, width, height, accent) {
  const size = Math.min(width, height)
  const scale = size / 64
  context.save()
  context.translate(x, y)
  context.strokeStyle = '#f4f5f3'
  context.lineWidth = Math.max(2, 3.6 * scale)
  context.beginPath()
  context.moveTo(0, 12 * scale)
  context.lineTo(22 * scale, 0)
  context.lineTo(44 * scale, 12 * scale)
  context.lineTo(44 * scale, 48 * scale)
  context.lineTo(22 * scale, 60 * scale)
  context.lineTo(0, 48 * scale)
  context.closePath()
  context.stroke()
  context.beginPath()
  context.moveTo(22 * scale, 0)
  context.lineTo(22 * scale, 60 * scale)
  context.moveTo(0, 12 * scale)
  context.lineTo(44 * scale, 36 * scale)
  context.stroke()
  context.fillStyle = accent
  context.fillRect(50 * scale, 2 * scale, 7 * scale, 56 * scale)
  context.restore()
}

async function drawBrand(context, logo, theme, rect) {
  const logoImage = await loadImage(logo).catch(() => null)
  if (logoImage) drawContainImage(context, logoImage, rect.x, rect.y, rect.w, rect.h)
  else drawDefaultMark(context, rect.x, rect.y, rect.w, rect.h, theme.accent)
}

function drawAvatar(context, image, data, rect, theme) {
  const size = Math.min(rect.w, rect.h)
  const x = rect.x + (rect.w - size) / 2
  const y = rect.y + (rect.h - size) / 2
  context.save()
  roundRect(context, x, y, size, size, size / 2)
  context.clip()
  context.fillStyle = theme.accent
  context.fillRect(x, y, size, size)
  if (image) drawCoverImage(context, image, x, y, size, size)
  else {
    context.fillStyle = theme.accentText
    context.textAlign = 'center'
    context.font = `800 ${Math.round(size * 0.43)}px ${FONT}`
    context.fillText(data.name.trim().slice(0, 1), x + size / 2, y + size * 0.67)
  }
  context.restore()
  context.strokeStyle = 'rgba(255,255,255,0.38)'
  context.lineWidth = 2
  roundRect(context, x, y, size, size, size / 2)
  context.stroke()
}

function drawDefaultVisual(context, rect, theme, title) {
  const { x, y, w, h } = rect
  const gradient = context.createLinearGradient(x, y, x + w, y + h)
  gradient.addColorStop(0, theme.accent)
  gradient.addColorStop(0.48, theme.accent)
  gradient.addColorStop(1, '#121316')
  context.fillStyle = gradient
  context.fillRect(x, y, w, h)
  context.save()
  context.translate(x, y)
  context.strokeStyle = 'rgba(8,10,8,0.25)'
  context.lineWidth = 1.5
  const grid = Math.max(20, w / 17)
  for (let gx = 0; gx <= w; gx += grid) {
    context.beginPath(); context.moveTo(gx, 0); context.lineTo(gx, h); context.stroke()
  }
  for (let gy = 0; gy <= h; gy += grid) {
    context.beginPath(); context.moveTo(0, gy); context.lineTo(w, gy); context.stroke()
  }
  context.strokeStyle = 'rgba(8,9,10,0.78)'
  context.lineWidth = Math.max(3, w * 0.007)
  context.beginPath(); context.ellipse(w * 0.66, h * 0.4, w * 0.29, h * 0.18, -0.46, 0, Math.PI * 2); context.stroke()
  context.beginPath(); context.ellipse(w * 0.66, h * 0.4, w * 0.2, h * 0.31, 0.9, 0, Math.PI * 2); context.stroke()
  const sphere = context.createRadialGradient(w * 0.71, h * 0.29, 5, w * 0.65, h * 0.4, w * 0.2)
  sphere.addColorStop(0, '#ffffff'); sphere.addColorStop(0.25, '#bfc4ca'); sphere.addColorStop(0.64, '#3e4247'); sphere.addColorStop(1, '#111214')
  context.fillStyle = sphere
  context.beginPath(); context.arc(w * 0.64, h * 0.41, Math.min(w, h) * 0.17, 0, Math.PI * 2); context.fill()
  const lines = title?.trim().split(/\s+/).filter(Boolean).slice(0, 4) || []
  if (lines.length > 0) {
    context.fillStyle = '#111214'
    context.textAlign = 'left'
    const initialSize = Math.max(20, Math.min(w * 0.1, h * 0.16))
    const fontSize = Math.min(...lines.map((line) => fitText(context, line, w * 0.56, initialSize, 13, 900)))
    const lineHeight = fontSize * 0.84
    context.font = `900 ${fontSize}px ${FONT}`
    context.textBaseline = 'alphabetic'
    const startY = h - Math.max(12, h * 0.05) - lineHeight * (lines.length - 1)
    lines.forEach((line, index) => context.fillText(line, w * 0.06, startY + lineHeight * index))
  }
  context.restore()
}

function drawGloss(context, width, height) {
  context.save()
  context.globalCompositeOperation = 'screen'
  const glare = context.createLinearGradient(-width * 0.15, height, width * 1.1, 0)
  glare.addColorStop(0.38, 'rgba(255,255,255,0)')
  glare.addColorStop(0.49, 'rgba(255,255,255,0.035)')
  glare.addColorStop(0.53, 'rgba(255,255,255,0.16)')
  glare.addColorStop(0.57, 'rgba(255,255,255,0.035)')
  glare.addColorStop(0.68, 'rgba(255,255,255,0)')
  context.fillStyle = glare
  context.fillRect(0, 0, width, height)
  context.restore()
}

async function drawFront(context, data, theme, layout, width, height) {
  await drawCardSurface(context, width, height, data.frontBackground)
  const rects = Object.fromEntries(['logo', 'name', 'role', 'avatar', 'visual', 'bio'].map((key) => [key, toPixels(getElementRect(layout, key), width, height)]))
  const frontLogo = sideImage(data, 'front', 'logo')
  const frontAvatar = sideImage(data, 'front', 'avatar')
  if (sideImageVisible(data, 'front', 'logo')) await drawBrand(context, frontLogo, theme, rects.logo)

  if (data.indexText) {
    context.fillStyle = 'rgba(255,255,255,0.52)'
    context.textAlign = 'right'
    context.font = `700 ${Math.round(width * 0.026)}px ${FONT}`
    context.fillText(data.indexText, width * 0.93, height * 0.077)
  }

  if (data.kickerText) {
    context.fillStyle = theme.accent
    context.textAlign = 'left'
    context.font = `800 ${Math.round(width * 0.022)}px ${FONT}`
    context.fillText(data.kickerText, rects.name.x, rects.name.y - Math.max(13, height * 0.012))
  }

  if (data.name) {
    context.fillStyle = '#f4f5f3'
    const nameSize = fitText(context, data.name, rects.name.w, Math.min(rects.name.h * 0.82, width * 0.1), 2, 850)
    context.font = `850 ${nameSize}px ${FONT}`
    context.textBaseline = 'middle'
    context.fillText(data.name, rects.name.x, rects.name.y + rects.name.h / 2)
  }

  if (data.role) {
    context.fillStyle = 'rgba(255,255,255,0.7)'
    const roleSize = fitText(context, data.role, rects.role.w, Math.min(rects.role.h * 0.78, width * 0.04), 16, 600)
    context.font = `600 ${roleSize}px ${FONT}`
    context.fillText(data.role, rects.role.x, rects.role.y + rects.role.h / 2)
  }

  const avatar = await loadImage(frontAvatar).catch(() => null)
  if (sideImageVisible(data, 'front', 'avatar') && (avatar || data.name)) drawAvatar(context, avatar, data, rects.avatar, theme)

  if (data.showVisual !== false) {
    const visual = await loadImage(data.visual).catch(() => null)
    context.save()
    roundRect(context, rects.visual.x, rects.visual.y, rects.visual.w, rects.visual.h, Math.min(width, height) * 0.025)
    context.clip()
    if (visual) drawCoverImage(context, visual, rects.visual.x, rects.visual.y, rects.visual.w, rects.visual.h)
    else drawDefaultVisual(context, rects.visual, theme, data.visualText)
    context.restore()
    if (data.visualTag) {
      const tagFontSize = Math.max(11, width * 0.015)
      context.font = `750 ${tagFontSize}px ${FONT}`
      const tagPadding = Math.max(12, rects.visual.w * 0.035)
      const tagWidth = Math.min(rects.visual.w * 0.55, context.measureText(data.visualTag).width + tagPadding * 2)
      const tagHeight = Math.max(24, rects.visual.h * 0.09)
      context.fillStyle = 'rgba(8,9,10,0.72)'
      roundRect(context, rects.visual.x + rects.visual.w * 0.035, rects.visual.y + rects.visual.h * 0.035, tagWidth, tagHeight, 20)
      context.fill()
      context.fillStyle = '#ffffff'
      context.textBaseline = 'middle'
      context.textAlign = 'left'
      context.fillText(data.visualTag, rects.visual.x + rects.visual.w * 0.035 + tagPadding, rects.visual.y + rects.visual.h * 0.035 + tagHeight / 2)
    }
  }

  if (data.bio) {
    context.fillStyle = '#f4f5f3'
    context.textBaseline = 'middle'
    context.textAlign = 'left'
    const bioSize = fitText(context, data.bio, rects.bio.w, Math.min(rects.bio.h * 0.75, width * 0.04), 15, 720)
    context.font = `720 ${bioSize}px ${FONT}`
    context.fillText(data.bio, rects.bio.x, rects.bio.y + rects.bio.h / 2)
  }

  if (data.signalText) {
    context.fillStyle = theme.accent
    context.textBaseline = 'alphabetic'
    context.font = `800 ${Math.max(11, width * 0.015)}px ${FONT}`
    context.textAlign = 'right'
    context.fillText(data.signalText, width * 0.92, height * 0.925)
  }
  drawGloss(context, width, height)
}

async function drawBack(context, data, theme, layout, width, height) {
  const orientation = layout.orientation
  const backLayout = normalizeBackLayout(data.backLayout)
  const rects = Object.fromEntries(['logo', 'name', 'role', 'avatar', 'bio'].map((key) => [
    key,
    toPixels(getBackElementRect(layout, backLayout, key), width, height),
  ]))
  await drawCardSurface(context, width, height, data.backBackground)
  context.save()
  context.globalAlpha = 0.14
  context.strokeStyle = theme.accent
  context.lineWidth = 2
  for (let i = -height; i < width; i += Math.max(34, width * 0.06)) {
    context.beginPath(); context.moveTo(i, 0); context.lineTo(i + height, height); context.stroke()
  }
  context.restore()

  const backLogo = sideImage(data, 'back', 'logo')
  const backAvatar = sideImage(data, 'back', 'avatar')
  if (sideImageVisible(data, 'back', 'logo')) await drawBrand(context, backLogo, theme, rects.logo)
  context.fillStyle = 'rgba(255,255,255,0.5)'
  context.textAlign = 'right'
  context.font = `700 ${Math.round(width * 0.024)}px ${FONT}`
  context.fillText('PROFILE / 01', width * 0.93, height * 0.08)

  const avatar = await loadImage(backAvatar).catch(() => null)
  if (sideImageVisible(data, 'back', 'avatar') && (avatar || data.name)) drawAvatar(context, avatar, data, rects.avatar, theme)

  context.textAlign = 'left'
  context.textBaseline = 'middle'
  if (data.name) {
    context.fillStyle = theme.accent
    context.font = `800 ${Math.max(10, Math.round(width * 0.018))}px ${FONT}`
    context.fillText('HELLO, I AM', rects.name.x, Math.max(height * 0.04, rects.name.y - height * 0.022))
    context.fillStyle = '#f4f5f3'
    const nameSize = fitText(context, data.name, rects.name.w, Math.min(rects.name.h * 0.82, width * 0.1), 2, 850)
    context.font = `850 ${nameSize}px ${FONT}`
    context.fillText(data.name, rects.name.x, rects.name.y + rects.name.h / 2)
  }
  if (data.role) {
    context.fillStyle = 'rgba(255,255,255,0.72)'
    const roleSize = fitText(context, data.role, rects.role.w, Math.min(rects.role.h * 0.8, width * 0.04), 12, 600)
    context.font = `600 ${roleSize}px ${FONT}`
    context.fillText(data.role, rects.role.x, rects.role.y + rects.role.h / 2)
  }

  const strip = orientation === 'portrait'
    ? { x: width * 0.075, y: height * 0.64, w: width * 0.85, h: height * 0.115 }
    : { x: width * 0.28, y: height * 0.62, w: width * 0.66, h: height * 0.15 }
  context.fillStyle = theme.accent
  roundRect(context, strip.x, strip.y, strip.w, strip.h, Math.min(width, height) * 0.025)
  context.fill()
  context.fillStyle = theme.accentText
  context.textAlign = 'center'
  context.font = `850 ${Math.round(width * 0.03)}px ${FONT}`
  context.fillText('DESIGN   ·   BUILD   ·   SHARE', strip.x + strip.w / 2, strip.y + strip.h * 0.63)

  if (data.bio) {
    context.fillStyle = '#f4f5f3'
    context.textAlign = 'left'
    const bioSize = fitText(context, data.bio, rects.bio.w, Math.min(rects.bio.h * 0.78, width * 0.04), 12, 720)
    context.font = `720 ${bioSize}px ${FONT}`
    context.fillText(data.bio, rects.bio.x, rects.bio.y + rects.bio.h / 2)
  }
  drawGloss(context, width, height)
}

export async function renderCardImage(data, theme, side) {
  const layout = normalizeLayout(data.layout)
  const { width, height } = OUTPUTS[layout.orientation]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('当前设备不支持图片生成')
  if (side === 'back') await drawBack(context, data, theme, layout, width, height)
  else await drawFront(context, data, theme, layout, width, height)
  return canvas.toDataURL('image/png')
}

export async function renderCardPair(data, theme) {
  const layout = normalizeLayout(data.layout)
  const [front, back] = await Promise.all([
    renderCardImage(data, theme, 'front'),
    renderCardImage(data, theme, 'back'),
  ])
  return { front, back, orientation: layout.orientation }
}
