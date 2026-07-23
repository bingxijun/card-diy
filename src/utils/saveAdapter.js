import { renderCardPair } from './renderCard.js'

// Builder Hub's offline H5 container currently exposes image picking, but no
// public API for writing generated files into the system photo library.
export const SAVE_CAPABILITIES = {
  directAlbumWrite: false,
  method: 'system-screenshot',
}

export async function prepareDoubleSidedSave(data, theme) {
  const pair = await renderCardPair(data, theme)
  return { ...pair, ...SAVE_CAPABILITIES }
}
