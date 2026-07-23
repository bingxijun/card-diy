export const LAYOUT_ELEMENTS = [
  { id: 'name', name: '姓名', icon: 'Aa', limits: { x: 8, y: 6 } },
  { id: 'role', name: '身份', icon: 'ID', limits: { x: 8, y: 5 } },
  { id: 'avatar', name: '头像', icon: '○', limits: { x: 6, y: 6 } },
  { id: 'visual', name: '主视觉', icon: '▧', limits: { x: 4, y: 4 } },
  { id: 'bio', name: '介绍', icon: '≡', limits: { x: 8, y: 6 } },
  { id: 'logo', name: 'Logo', icon: '◇', limits: { x: 5, y: 5 } },
]

export const BACK_LAYOUT_ELEMENT_IDS = ['name', 'role', 'avatar', 'bio', 'logo']

const BACK_RECTS = {
  portrait: {
    logo: { x: 7.5, y: 5, w: 22, h: 8 },
    avatar: { x: 7.5, y: 18, w: 25, h: 16.5 },
    name: { x: 7.5, y: 40, w: 85, h: 9 },
    role: { x: 7.5, y: 51.5, w: 72, h: 5 },
    bio: { x: 7.5, y: 86, w: 80, h: 6 },
  },
  landscape: {
    logo: { x: 5, y: 7, w: 17, h: 12 },
    avatar: { x: 5, y: 24, w: 17, h: 25.5 },
    name: { x: 28, y: 31, w: 66, h: 13 },
    role: { x: 28, y: 48.5, w: 60, h: 7 },
    bio: { x: 28, y: 84, w: 58, h: 9 },
  },
}

const ZERO_POSITIONS = Object.fromEntries(LAYOUT_ELEMENTS.map((item) => [item.id, { x: 0, y: 0, scale: 100 }]))

export const LAYOUT_PRESETS = {
  portrait: [
    {
      id: 'editorial',
      name: '编辑部',
      rects: {
        logo: { x: 8, y: 5, w: 22, h: 8 },
        name: { x: 8, y: 20, w: 84, h: 9 },
        role: { x: 8, y: 31, w: 68, h: 5 },
        avatar: { x: 82, y: 29, w: 10, h: 6.7 },
        visual: { x: 8, y: 40, w: 84, h: 42 },
        bio: { x: 8, y: 87, w: 70, h: 5 },
      },
    },
    {
      id: 'visual-first',
      name: '视觉优先',
      rects: {
        logo: { x: 8, y: 5, w: 22, h: 8 },
        visual: { x: 6, y: 17, w: 88, h: 49 },
        name: { x: 8, y: 70, w: 84, h: 9 },
        role: { x: 8, y: 81, w: 68, h: 5 },
        avatar: { x: 82, y: 79, w: 10, h: 6.7 },
        bio: { x: 8, y: 90, w: 72, h: 5 },
      },
    },
  ],
  landscape: [
    {
      id: 'split',
      name: '左右分栏',
      rects: {
        logo: { x: 5, y: 7, w: 17, h: 12 },
        name: { x: 5, y: 27, w: 43, h: 13 },
        role: { x: 5, y: 44, w: 35, h: 7 },
        avatar: { x: 41, y: 42, w: 7, h: 10.5 },
        visual: { x: 53, y: 16, w: 42, h: 66 },
        bio: { x: 5, y: 77, w: 42, h: 10 },
      },
    },
    {
      id: 'gallery',
      name: '画廊信息',
      rects: {
        visual: { x: 5, y: 7, w: 35, h: 86 },
        logo: { x: 46, y: 8, w: 17, h: 12 },
        name: { x: 46, y: 30, w: 48, h: 13 },
        role: { x: 46, y: 47, w: 34, h: 7 },
        avatar: { x: 87, y: 44, w: 7, h: 10.5 },
        bio: { x: 46, y: 68, w: 48, h: 13 },
      },
    },
  ],
}

export const DEFAULT_LAYOUT = {
  orientation: 'portrait',
  preset: 'editorial',
  positions: ZERO_POSITIONS,
}

export const DEFAULT_BACK_LAYOUT = {
  positions: Object.fromEntries(BACK_LAYOUT_ELEMENT_IDS.map((id) => [id, { x: 0, y: 0, scale: 100 }])),
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value))
}

export function normalizeLayout(layout) {
  const orientation = layout?.orientation === 'landscape' ? 'landscape' : 'portrait'
  const available = LAYOUT_PRESETS[orientation]
  const preset = available.some((item) => item.id === layout?.preset) ? layout.preset : available[0].id
  const positions = Object.fromEntries(LAYOUT_ELEMENTS.map((item) => [
    item.id,
    {
      x: clamp(Number.isFinite(layout?.positions?.[item.id]?.x) ? layout.positions[item.id].x : 0, -100, 100),
      y: clamp(Number.isFinite(layout?.positions?.[item.id]?.y) ? layout.positions[item.id].y : 0, -100, 100),
      scale: clamp(Number.isFinite(layout?.positions?.[item.id]?.scale) ? layout.positions[item.id].scale : 100, 60, 140),
    },
  ]))
  return { orientation, preset, positions }
}

export function normalizeBackLayout(backLayout) {
  return {
    positions: Object.fromEntries(BACK_LAYOUT_ELEMENT_IDS.map((id) => [
      id,
      {
        x: clamp(Number.isFinite(backLayout?.positions?.[id]?.x) ? backLayout.positions[id].x : 0, -100, 100),
        y: clamp(Number.isFinite(backLayout?.positions?.[id]?.y) ? backLayout.positions[id].y : 0, -100, 100),
        scale: clamp(Number.isFinite(backLayout?.positions?.[id]?.scale) ? backLayout.positions[id].scale : 100, 60, 140),
      },
    ])),
  }
}

export function getPreset(layout) {
  const normalized = normalizeLayout(layout)
  return LAYOUT_PRESETS[normalized.orientation].find((item) => item.id === normalized.preset)
}

export function getElementRect(layout, elementId) {
  const normalized = normalizeLayout(layout)
  const preset = getPreset(normalized)
  const base = preset.rects[elementId]
  const element = LAYOUT_ELEMENTS.find((item) => item.id === elementId)
  const position = normalized.positions[elementId]
  if (!base || !element) return null
  const scale = Math.max(0.6, Math.min(1.4, position.scale / 100))
  const width = base.w * scale
  const height = base.h * scale
  const centeredX = base.x + (base.w - width) / 2
  const centeredY = base.y + (base.h - height) / 2
  return {
    ...base,
    x: elementId === 'logo' ? mapAcrossSafeArea(centeredX, width, position.x) : centeredX + (position.x / 100) * element.limits.x,
    y: elementId === 'logo' ? mapAcrossSafeArea(centeredY, height, position.y) : centeredY + (position.y / 100) * element.limits.y,
    w: width,
    h: height,
  }
}

export function getBackElementRect(layout, backLayout, elementId) {
  if (!BACK_LAYOUT_ELEMENT_IDS.includes(elementId)) return null
  const normalizedLayout = normalizeLayout(layout)
  const normalizedBack = normalizeBackLayout(backLayout)
  const base = BACK_RECTS[normalizedLayout.orientation][elementId]
  const element = LAYOUT_ELEMENTS.find((item) => item.id === elementId)
  const position = normalizedBack.positions[elementId]
  if (!base || !element) return null
  const scale = clamp(position.scale / 100, 0.6, 1.4)
  const width = base.w * scale
  const height = base.h * scale
  const centeredX = base.x + (base.w - width) / 2
  const centeredY = base.y + (base.h - height) / 2
  return {
    ...base,
    x: elementId === 'logo' ? mapAcrossSafeArea(centeredX, width, position.x) : centeredX + (position.x / 100) * element.limits.x,
    y: elementId === 'logo' ? mapAcrossSafeArea(centeredY, height, position.y) : centeredY + (position.y / 100) * element.limits.y,
    w: width,
    h: height,
  }
}

function mapAcrossSafeArea(centeredStart, renderedSize, value) {
  const normalized = clamp(value, -100, 100) / 100
  if (normalized < 0) return centeredStart + normalized * (centeredStart - 3)
  return centeredStart + normalized * (97 - renderedSize - centeredStart)
}

function overlaps(a, b, padding = 0.15) {
  return a.x < b.x + b.w + padding
    && a.x + a.w + padding > b.x
    && a.y < b.y + b.h + padding
    && a.y + a.h + padding > b.y
}

export function updatePositionSafely(layout, elementId, axis, value) {
  const normalized = normalizeLayout(layout)
  const numericValue = Number(value)
  const nextValue = axis === 'scale'
    ? Math.max(60, Math.min(140, numericValue))
    : Math.max(-100, Math.min(100, numericValue))
  const next = {
    ...normalized,
    positions: {
      ...normalized.positions,
      [elementId]: { ...normalized.positions[elementId], [axis]: nextValue },
    },
  }
  const moved = getElementRect(next, elementId)
  if (!moved || moved.x < 3 || moved.y < 3 || moved.x + moved.w > 97 || moved.y + moved.h > 97) {
    return { accepted: false, layout: normalized, reasonKey: 'boundary' }
  }
  for (const other of LAYOUT_ELEMENTS) {
    if (other.id === elementId) continue
    const otherRect = getElementRect(next, other.id)
    if (otherRect && overlaps(moved, otherRect)) {
      return { accepted: false, layout: normalized, reasonKey: 'overlap', blockingElement: other.id }
    }
  }
  return { accepted: true, layout: next }
}

export function updateBackPositionSafely(layout, backLayout, elementId, axis, value) {
  const normalized = normalizeBackLayout(backLayout)
  const numericValue = Number(value)
  const nextValue = axis === 'scale'
    ? clamp(numericValue, 60, 140)
    : clamp(numericValue, -100, 100)
  const next = {
    positions: {
      ...normalized.positions,
      [elementId]: { ...normalized.positions[elementId], [axis]: nextValue },
    },
  }
  const moved = getBackElementRect(layout, next, elementId)
  if (!moved || moved.x < 3 || moved.y < 3 || moved.x + moved.w > 97 || moved.y + moved.h > 97) {
    return { accepted: false, backLayout: normalized, reasonKey: 'boundary' }
  }
  for (const otherId of BACK_LAYOUT_ELEMENT_IDS) {
    if (otherId === elementId) continue
    const otherRect = getBackElementRect(layout, next, otherId)
    if (otherRect && overlaps(moved, otherRect)) {
      return { accepted: false, backLayout: normalized, reasonKey: 'overlap', blockingElement: otherId }
    }
  }
  return { accepted: true, backLayout: next }
}

export function resetBackLayout() {
  return normalizeBackLayout(DEFAULT_BACK_LAYOUT)
}

export function changeOrientation(layout, orientation) {
  const nextOrientation = orientation === 'landscape' ? 'landscape' : 'portrait'
  return {
    orientation: nextOrientation,
    preset: LAYOUT_PRESETS[nextOrientation][0].id,
    positions: structuredClonePositions(),
  }
}

export function changePreset(layout, preset) {
  const normalized = normalizeLayout(layout)
  const safePreset = LAYOUT_PRESETS[normalized.orientation].some((item) => item.id === preset)
    ? preset
    : LAYOUT_PRESETS[normalized.orientation][0].id
  return { ...normalized, preset: safePreset, positions: structuredClonePositions() }
}

function structuredClonePositions() {
  return Object.fromEntries(LAYOUT_ELEMENTS.map((item) => [item.id, { x: 0, y: 0, scale: 100 }]))
}

export function rectToStyle(rect) {
  if (!rect) return undefined
  return {
    '--element-x': `${rect.x}%`,
    '--element-y': `${rect.y}%`,
    '--element-w': `${rect.w}%`,
    '--element-h': `${rect.h}%`,
  }
}
