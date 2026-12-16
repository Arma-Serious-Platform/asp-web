/** Висота, яку вгорі екрана займає закріплена шапка: `scroll-padding-top` із globals.css. */
export const getStickyHeaderOffset = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
