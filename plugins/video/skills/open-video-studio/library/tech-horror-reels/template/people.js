// Doosri Awaaz: Tara, her brother, their grandfather and the village well. Shared by cast.js and shots.js (and by later parts).
import * as K from './engine/horror.js';
const T = K.T, PI = Math.PI;
export const FL = -9; // floor height when the head of a standing person is at y 0
export const put = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
const mk = (base, bf) => (f = {}, o = {}) => K.person({ ...base, ...o, f: { ...bf, ...f } });
export const LAAL = '#7b1f3a', SKIN = '#c98f68', CHUDI = '#2f8f7a';
export const TARA = { dress: '#5d1a34', veil: LAAL, trim: '#d8b25a', motif: 'rgba(235,190,110,.5)', seed: 15 };
export const tara = mk({ name: 'tara', ...TARA }, { skin: SKIN, jaw: 0.88, lipc: '#8f3d42', bindi: true, seed: 71 }); // the narrator
export const bhaiya = mk({ name: 'bhaiya', head: 'short', dress: '#39506b', veil: '#46617f', trim: '#c9a24a', motif: null, scarf: false, seed: 22 }, { skin: '#b57a52', jaw: 1.05, stache: 0.5, brow: 0.1, seed: 83 });
const DADA = { head: 'pagdi', hatC: '#d8cba6', dress: '#cfc3a4', veil: '#bdb08e', trim: '#8f7d55', motif: null, scarf: false, seed: 31 };
export const dada = mk({ name: 'dada', ...DADA }, { skin: '#a8714b', age: 1, beard: 1, stache: 1, smile: 0.3, seed: 92 });
export const dooba = mk({ name: 'dooba', ...DADA, hatC: '#56645f', dress: '#4c5a56', veil: '#45524f', trim: '#39443f' }, { witch: true, skin: '#8ba09c', age: 1, beard: 1, stache: 1, mouth: 0.4, seed: 92 }); // what he really is: drowned

/* light: chand = moon, lalten = her lantern, asli = the truth, yaad = a memory */
export function lit(S, m = 'chand', k = 1) {
  const P = { chand: ['#b9cdf5', 1.5, '#3f78ff', 3.4, 0.75], lalten: ['#ffb374', 2.0, '#3f78ff', 3.6, 0.55], asli: ['#8fb4ee', 1.15, '#2f6bff', 3.8, 0.45], yaad: ['#ffd29a', 2.6, '#ffae66', 1.6, 1.0] }[m];
  const l = new T.DirectionalLight(P[0], P[1] * k); l.position.set(5, 4.4, 8); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -11, right: 11, top: 10, bottom: -12, far: 60 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.03; l.shadow.intensity = 0.82; S.add(l);
  S.add(new T.HemisphereLight('#6d86c0', '#2a1a14', P[4])); const r = new T.DirectionalLight(P[2], P[3]); r.position.set(-6, 3, -3); S.add(r); return l;
}
export const glow = (S, x, y, z, c = '#ff9a50', i = 40, d = 18) => { const l = new T.PointLight(c, i, d); l.position.set(x, y, z); S.add(l); return l; };
/* the well at night around a person whose head is at y 0 */
export function kuan(S, { x = 0, z = -9, moon = [-5, 15], rain = false, ...o } = {}) { const g = new T.Group(); K.SETS.kuan(g, { x, z, moon, ...o }); if (rain) g.add(K.rain(520)); g.position.y = FL; S.add(g); return g; }
/* the house; dada's empty bed */
export function ghar(S, { lamp = 55, lx = 3.4, ly = -1.2, ...o } = {}) { const r = K.room({ z: -6, wall: '#66503c', tint: '#1d4a5c', ...o }); r.scale.setScalar(1.15); r.position.set(0, FL, 0); S.add(r); if (lamp) { const l = K.lantern(lamp); l.position.set(lx, ly, -5.2); S.add(l); } }
/* her arm holding the lantern up, seen from the front or over her shoulder */
export function lalten(int = 45) { const G = new T.Group(), a = K.arm([-2.6, -4.6, 0.4], [-2.2, -3.4, 1.4], [-1.9, -1.9, 2.0], [0.1, 0.4, 0], K.cloth('#5d1a34', { seam: false, rep: [2, 3], motif: TARA.motif }), { skin: SKIN, curl: 1.75, spread: 0.02, side: -1, thumb: 1 }, 4, null, CHUDI), l = K.lantern(int); l.scale.setScalar(0.62); l.position.set(-1.85, -2.72, 2.5); G.add(a, l); G.name = 'lalten'; return G; }
/* only the head, for something that looks up out of the water */
export const sirf = (p) => { for (const c of p.children) c.visible = c === p.userData.head; return p; };
export const bina = (p) => { p.traverse((o) => { o.castShadow = false; }); return p; }; // casts no shadow

/* ---------- fear ---------- */
/* light from below: turns any face into a mask */
export const neeche = (S, c = '#ffb878', i = 12, x = 0, z = 3) => { const l = new T.PointLight(c, i, 9); l.position.set(x, -3.1, z); S.add(l); return l; };
/* lightning: bijli(S) in build, chamak(S, t, [1.2, ...]) in anim */
export const bijli = (S, x = 3, z = 9) => { const l = new T.DirectionalLight('#a9c8ff', 0); l.name = 'bijli'; l.position.set(x, 6, z); S.add(l); const h = new T.HemisphereLight('#a9c8ff', '#20304a', 0); h.name = 'bijli2'; S.add(h); };
export const chamak = (S, t, at) => { let k = 0; for (const a of at) { const d = t - a; if (d >= 0 && d < 0.55) k = Math.max(k, d < 0.06 ? 1 : d < 0.12 ? 0.15 : d < 0.2 ? 0.85 : 0.6 * (1 - (d - 0.2) / 0.35)); } S.getObjectByName('bijli').intensity = 4.2 * k; S.getObjectByName('bijli2').intensity = 1.3 * k; return k; };
/* night and rain outside an open door */
export const raat = (S, z = -15) => { const r = K.rain(420); r.position.z = z - 6; S.add(r); const l = new T.PointLight('#4f86ff', 60, 20); l.position.set(1, 2, z + 1); S.add(l); };
const dhundla = (g, k) => { g.traverse((o) => { const m = o.material; if (m && !m.emissiveMap && m.color) m.color.multiplyScalar(k); }); return g; };
/* the drowned one in the dark: only the burning eyes and an outline (k = how much of him can be seen) */
export const chhaya = (k = 0.14, f = {}, o = {}) => { const g = dhundla(dooba(f, { name: 'chhaya', ...o }), k); g.name = 'chhaya'; return g; };
export const panja = (a, e, w, rot, o = {}) => K.arm(a, e, w, rot, K.cloth('#4c5a56', { seam: false, rep: [2, 3] }), { skin: '#7f9490', old: true, claw: 1, curl: 0.5, side: 1, ...o }, 0);
/* hanging head down, arms falling: ulti(brightness) */
export const ulti = (k = 0.7) => { const G = new T.Group(), p = dooba({ mouth: 0.7, open: 1.1 }, { name: 'ulti' }); p.rotation.z = PI; G.add(p, panja([1.7, 2.6, 0.2], [2.5, 0.4, 0.9], [2.0, -2.2, 1.5], [0.1, PI, PI + 0.12], { side: 1 }), panja([-1.7, 2.6, 0.2], [-2.6, 0.5, 0.9], [-2.1, -1.8, 1.5], [0.1, PI, PI - 0.12], { side: -1 })); dhundla(G, k); G.name = 'latka'; return G; };
