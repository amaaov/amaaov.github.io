const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export function symbol(i) {
  if(i<letters.length) return letters[i];
  return letters[Math.floor(i/letters.length)-1]+letters[i%letters.length];
}
