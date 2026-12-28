// The one way to shorten text, shared by the browser and Convex.

// At most `max` characters, without unpaired surrogates (half an emoji,
// left by the cut or sent that way by a page): Convex rejects a string that
// holds one. Whole emoji stay.
export const cutText = (text: string, max: number): string =>
  text.slice(0, max).replace(/\p{Cs}/gu, '')
