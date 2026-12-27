// Seeded PRNG so screenshot scenes and practice runs repeat exactly.
export function makeRandom(seed = 1) {
  let s = (seed >>> 0) || 1;
  return {
    next() { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; },
    range(a, b) { return a + this.next() * (b - a); },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
  };
}
