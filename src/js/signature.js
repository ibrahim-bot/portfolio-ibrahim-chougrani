// Signature d'Ibrahim, relevée point par point sur la vidéo (un seul trait continu).
export const SIGNATURE_VIEWBOX = '266 156 632 222'
export const SIGNATURE_PATH =
  'M388 277C388 300 391 319 395 338C399 352 404 360 409 364C411 350 411.500 330 410.500 310C410 298 409 291 409 285C410 301 411 318 414 332C417 346 420 356 423 362C427 350 430 330 432.500 314C434 291 436 269 440 250C443 231 446 216 452 204C459 187 473 177 488 171C489.500 177 489.500 183 487 188C481 201 474 211 466 218C456 231 447 238 440 244C425 257 411 266 397 275C380 285 365 291 345 298C322 306 300 312 281 319C340 320 440 319.500 500 318C600 314 740 311 882 312'

export const signatureSVG = (cls = '', title = '') => `
<svg class="${cls}" viewBox="${SIGNATURE_VIEWBOX}" fill="none" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"'}>
  <path d="${SIGNATURE_PATH}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
