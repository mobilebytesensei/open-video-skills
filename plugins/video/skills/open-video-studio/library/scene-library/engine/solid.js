// The style "Real 3D": the same recipe, with solid characters, places and props, real light and shadows.
// The 3D stage is large, so it is loaded only when a film needs it (loadPictures in info.js does that). Until then, and where a browser has no WebGL, the film is drawn flat with soft shapes.
import { form, mix } from "./stage.js";
const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || "");
let stage = null, loading;
export const solidLooks = ({ INK }) => {
  const soft = {
    fps: 0, soft: true, details: true, sky: null,
    tint: (hex) => (hex === INK ? "#4b3352" : hex),
    // Without ink lines: a thin darker edge keeps two shapes of the same colour apart. Light and shadow come from the lamps
    paint: (c, k, path, fill, extra) => { const v = k(fill), size = extra.size || 90; form(c, path, { fill: v, shade: "rgba(40,16,72,0.1)", rim: null, size, light: [-0.6, -0.8], detail: extra.detail, line: extra.line === null || !isHex(v) ? null : mix(v, "#2a1040", 0.24), width: Math.min(3, (extra.width || 5) * 0.55) }); },
    load: () => (loading ||= import("./solid-stage.js").then((m) => { if (m.start()) stage = m; }).catch((e) => { stage = null; console.warn(`Real 3D could not start, so the film is drawn flat: ${e.message}`); })),
    solid: () => stage,
  };
  return { real3d: { ...soft, needs: ["webgl"], label: "Real 3D", about: "Solid characters, places and props with real light, shadow and depth. Slower to save without a graphics card", tags: ["3d", "kids", "story", "premium", "product"] } };
};
