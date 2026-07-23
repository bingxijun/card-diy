import { useEffect, useMemo, useState } from 'react'
import BadgePreview from './components/BadgePreview.jsx'
import EditorPanel from './components/EditorPanel.jsx'
import ResultModal from './components/ResultModal.jsx'
import { AppBrandMark, ResetIcon } from './components/Icons.jsx'
import { DEFAULT_CARD, THEMES } from './data.js'
import { getCopy } from './i18n.js'
import { prepareDoubleSidedSave } from './utils/saveAdapter.js'
import { changeOrientation, changePreset, normalizeBackLayout, normalizeLayout, resetBackLayout, updateBackPositionSafely, updatePositionSafely } from './utils/layout.js'

const STORAGE_KEY = 'xhs-card-diy-v3'
const LANGUAGE_KEY = 'xhs-card-diy-language'

function readStoredCard() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return DEFAULT_CARD
    const parsed = JSON.parse(stored)
    const name = parsed.name === '平気君@Heikikun'
      ? DEFAULT_CARD.name
      : typeof parsed.name === 'string' ? parsed.name : DEFAULT_CARD.name
    const legacyAvatar = typeof parsed.avatar === 'string' ? parsed.avatar : DEFAULT_CARD.avatar
    const legacyLogo = typeof parsed.logo === 'string' ? parsed.logo : DEFAULT_CARD.logo
    const legacyAvatarVisible = parsed.showAvatar !== false
    const legacyLogoVisible = parsed.showLogo !== false
    return {
      ...DEFAULT_CARD,
      ...parsed,
      name,
      frontAvatar: typeof parsed.frontAvatar === 'string' ? parsed.frontAvatar : legacyAvatar,
      backAvatar: typeof parsed.backAvatar === 'string' ? parsed.backAvatar : legacyAvatar,
      showFrontAvatar: typeof parsed.showFrontAvatar === 'boolean' ? parsed.showFrontAvatar : legacyAvatarVisible,
      showBackAvatar: typeof parsed.showBackAvatar === 'boolean' ? parsed.showBackAvatar : legacyAvatarVisible,
      frontLogo: typeof parsed.frontLogo === 'string' ? parsed.frontLogo : legacyLogo,
      backLogo: typeof parsed.backLogo === 'string' ? parsed.backLogo : legacyLogo,
      showFrontLogo: typeof parsed.showFrontLogo === 'boolean' ? parsed.showFrontLogo : legacyLogoVisible,
      showBackLogo: typeof parsed.showBackLogo === 'boolean' ? parsed.showBackLogo : legacyLogoVisible,
      layout: normalizeLayout(parsed.layout),
      backLayout: normalizeBackLayout(parsed.backLayout),
    }
  } catch {
    return DEFAULT_CARD
  }
}

function resizeImage(file, maxSize = 900, preserveAlpha = false) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve('')
    if (!file.type.startsWith('image/')) return reject(new Error('invalidImageType'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('imageReadFailed'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('imageDecodeFailed'))
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL(preserveAlpha ? 'image/png' : 'image/jpeg', 0.9))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export default function App() {
  const [data, setData] = useState(readStoredCard)
  const [language, setLanguage] = useState(() => {
    try {
      const storedLanguage = localStorage.getItem(LANGUAGE_KEY)
      if (storedLanguage === 'en' || storedLanguage === 'zh') {
        return storedLanguage
      }
      return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    } catch {
      return 'en'
    }
  })
  const [side, setSide] = useState('front')
  const [saving, setSaving] = useState(false)
  const [resultImages, setResultImages] = useState(null)
  const [toast, setToast] = useState('')
  const theme = useMemo(() => THEMES.find((item) => item.id === data.themeId) || THEMES[0], [data.themeId])
  const copy = useMemo(() => getCopy(language), [language])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // The editor remains usable when private mode disables local storage.
    }
  }, [data])

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN'
    document.title = copy.app.title
    try {
      localStorage.setItem(LANGUAGE_KEY, language)
    } catch {
      // Language switching still works when storage is unavailable.
    }
  }, [copy.app.title, language])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  async function handleImageChange(key, file) {
    if (!file) return
    if (file.size > 8 * 1024 * 1024) {
      setToast(copy.app.imageTooLarge)
      return
    }
    try {
      const normalizedKey = key.toLowerCase()
      const maxSize = key === 'visual' || key.endsWith('Background') ? 1600 : normalizedKey.includes('avatar') ? 900 : 1200
      const image = await resizeImage(file, maxSize, normalizedKey.includes('logo'))
      setData((current) => ({ ...current, [key]: image }))
    } catch (error) {
      setToast(copy.app[error.message] || copy.app.imageProcessFailed)
    }
  }

  function resetCard() {
    if (!window.confirm(copy.app.resetConfirm)) return
    setData(DEFAULT_CARD)
    setSide('front')
    setToast(copy.app.resetDone)
  }

  function handleLayoutChange(kind, value) {
    setData((current) => ({
      ...current,
      layout: kind === 'orientation'
        ? changeOrientation(current.layout, value)
        : changePreset(current.layout, value),
      backLayout: kind === 'orientation' ? resetBackLayout() : current.backLayout,
    }))
  }

  function handlePositionChange(elementId, axis, value) {
    const result = side === 'back'
      ? updateBackPositionSafely(data.layout, data.backLayout, elementId, axis, value)
      : updatePositionSafely(data.layout, elementId, axis, value)
    if (!result.accepted) {
      const blockedName = copy.layout.elements[result.blockingElement] || ''
      setToast(result.reasonKey === 'boundary' ? copy.layout.boundaryToast : `${copy.layout.overlapPrefix}${blockedName}`)
      return
    }
    setData((current) => side === 'back'
      ? { ...current, backLayout: result.backLayout }
      : { ...current, layout: result.layout })
  }

  async function saveCard() {
    if (saving) return
    setSaving(true)
    try {
      await document.fonts?.ready
      const images = await prepareDoubleSidedSave(data, theme)
      setResultImages(images)
    } catch {
      setToast(copy.app.saveFailed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <AppBrandMark />
          <h1>{copy.app.title}</h1>
        </div>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={copy.app.languageLabel}>
            <button type="button" className={language === 'zh' ? 'is-active' : ''} aria-pressed={language === 'zh'} title={copy.app.chinese} onClick={() => setLanguage('zh')}>中</button>
            <button type="button" className={language === 'en' ? 'is-active' : ''} aria-pressed={language === 'en'} title={copy.app.english} onClick={() => setLanguage('en')}>EN</button>
          </div>
          <button className="reset-button" type="button" onClick={resetCard}><ResetIcon />{copy.app.reset}</button>
        </div>
      </header>

      <main>
        <BadgePreview data={data} theme={theme} side={side} onSideChange={setSide} copy={copy} />
        <EditorPanel
          data={data}
          side={side}
          themes={THEMES}
          onDataChange={setData}
          onImageChange={handleImageChange}
          onLayoutChange={handleLayoutChange}
          onPositionChange={handlePositionChange}
          onSave={saveCard}
          saving={saving}
          copy={copy}
        />
      </main>

      {resultImages && <ResultModal images={resultImages} data={data} theme={theme} name={data.name} onClose={() => setResultImages(null)} copy={copy} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
