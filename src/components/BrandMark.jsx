export default function BrandMark({ logo, compact = false, copy }) {
  if (logo) {
    return <img className="brand-logo-image" src={logo} alt={copy?.accessibility.customLogo || '自定义 Logo'} />
  }

  return (
    <div className={`brand-mark ${compact ? 'brand-mark--compact' : ''}`} aria-label={copy?.accessibility.defaultLogo || '默认 Logo'}>
      <span className="brand-mark__line brand-mark__line--one" />
      <span className="brand-mark__line brand-mark__line--two" />
      <span className="brand-mark__accent" />
    </div>
  )
}
