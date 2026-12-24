import * as K from './engine/horror.js';
import * as Q from './people.js';
const FOG = [22, 60];
const P = (cap, mk, m = 'lalten', o = {}) => ({ name: cap, cam: [0, 0.1, 10.6], at: [0, -0.55, 0], fov: 34, fog: FOG, cap, capY: 1690, build(S) { Q.lit(S, m); Q.kuan(S, { z: -11 }); S.add(mk()); }, ...o });
export const shots = [
  P('*Tara  (jo kahani suna rahi hai)', () => Q.tara({ brow: -0.6, open: 1.05, mouth: 0.1 })),
  P('Bhaiya', () => Q.bhaiya()), P('Dada', () => Q.dada()), P('*Kuen *wala', () => Q.dooba({ mouth: 0.7 }), 'asli', { build(S) { Q.lit(S, 'asli', 1.3); Q.neeche(S, '#6fa0ff', 9); Q.kuan(S, { z: -11, rain: true }); S.add(Q.dooba({ mouth: 0.7 })); } }),
  { name: 'kuan', cap: 'Gaon ka *kuan', capY: 1690, cam: [0, 7.5, 21], at: [0, 5.6, -5], fov: 40, fog: FOG, build(S) { Q.lit(S, 'chand', 1.2); K.SETS.kuan(S, { moon: [-4, 16] }); Q.glow(S, 3.5, 4, 0, '#ff9a50', 40, 16); } },
  { name: 'ghar', cap: 'Dada ka *ghar', capY: 1690, cam: [0, -2, 13], at: [0, -4.4, -3], fov: 42, build(S) { Q.lit(S, 'lalten'); Q.ghar(S, { ajar: 0.6 }); Q.raat(S, -10); const c = K.charpai(); c.position.set(-1.6, Q.FL, -1.5); c.rotation.y = 0.3; S.add(c); } },
];
