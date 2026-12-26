// An example pack with 3D models for the style Real 3D: a prop (a snow globe) and a character (Tuk-tuk, a small lamp who came to life).
// Each one has a flat drawing (draw) for every other style, and a body (solid) for Real 3D. Change the shapes and the colours, and keep the rest.
export default ({ stage }) => {
  const { box, clamp, mouth, oval } = stage, PI = Math.PI;
  const fill = (c, k, colour) => { c.fillStyle = k(colour); c.fill(); };
  return {
    id: "three-example", label: "Example with 3D models", licence: "MIT",
    props: {
      snowglobe: { label: "Snow globe", tags: ["winter", "gift"],
        draw: (c, k) => { box(c, -62, -40, 124, 40, 12); fill(c, k, "#a8523f"); oval(c, 0, -104, 74); fill(c, k, "#cfeaff"); oval(c, 0, -62, 56, 16); fill(c, k, "#ffffff"); c.beginPath(); c.moveTo(-34, -64); c.lineTo(34, -64); c.lineTo(0, -150); c.fill(); },
        solid: ({ T, ball, cone, group, mat, turned }) => {
          const wood = mat("#a8523f", "wood"), glass = mat("#dff2ff", "glass", { transparent: true, opacity: 0.22, depthWrite: false }), snow = mat("#ffffff", "cloth"), tree = mat("#3f8f5c", "leaf"), g = group(turned([[70, 0], [72, 14], [58, 30], [56, 42]], wood));
          g.add(ball(snow, 0, 46, 0, 54, 14, 54), cone(30, 46, tree, 0, 80, 0), cone(24, 40, tree, 0, 108, 0), cone(16, 32, tree, 0, 132, 0), ball(mat("#ffd15c", "metal"), 0, 151, 0, 6)); const shell = ball(glass, 0, 104, 0, 74); shell.castShadow = false; g.add(shell);
          for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 24 + ((i * 37) % 38); g.add(ball(snow, Math.sin(a) * r, 66 + ((i * 53) % 86), Math.cos(a) * r, 2.6)); } return g;
        } },
    },
    characters: {
      tuktuk: { label: "Tuk-tuk the lamp", kind: "thing", tags: ["object"], height: 250,
        draw: (c, p, k) => { box(c, -50, -24, 100, 24, 10); fill(c, k, "#2f7f86"); box(c, -8, -140, 16, 124, 8); fill(c, k, "#e9b24a"); c.beginPath(); c.moveTo(-46, -236); c.lineTo(46, -236); c.lineTo(84, -128); c.lineTo(-84, -128); c.closePath(); fill(c, k, "#f2a24a"); for (const s of [-1, 1]) { oval(c, s * 25, -178, 15, 15 * clamp(1 - p.lid, 0.12, 1)); c.fillStyle = "#2a1a35"; c.fill(); } mouth(c, 0, -152, 26, { open: p.open, smile: p.smile, round: p.round }); p.grip = [84, -96]; p.gripLeft = [-84, -96]; },
        solid: ({ T, V, ball, elbow, group, mat, mesh, sheet, stretch, turned }) => {
          const teal = mat("#2f7f86", "metal"), gold = mat("#e9b24a", "metal"), shade = mat("#f2a24a", "cloth", { side: T.DoubleSide, emissive: new T.Color("#ff9a3c"), emissiveIntensity: 0.25 }), white = mat("#fffdf6", "eye"), dark = mat("#1a1020", "eye"), root = group(), head = group(), hands = [group(ball(gold, 0, 0, 0, 11)), group(ball(gold, 0, 0, 0, 11))];
          root.add(turned([[2, 26], [30, 25], [52, 12], [54, 0]], teal), turned([[9, 20], [7, 60], [9, 120], [7, 150]], gold, 1, 18)); head.position.y = 126; head.add(turned([[44, 110], [58, 74], [76, 24], [84, 0]], shade), ball(mat("#fff0c0", "light", { emissive: new T.Color("#ffdf90"), emissiveIntensity: 1 }), 0, 34, 0, 26)); root.add(head, ...hands);
          const at = (y) => 84 - y * 0.36, eyes = [-1, 1].map((s) => { const e = group(ball(white, 0, 0, 0, 17, 19, 9), ball(dark, 0, 0, 6, 9, 11, 6)); e.position.set(s * 25, 56, at(56) - 12); e.rotation.x = -0.34; head.add(e); return e; });
          const face = sheet(80, 50, 3, -40, -25), lips = mesh(new T.PlaneGeometry(80, 50), mat("#ffffff", "mouth", { map: face.texture, transparent: true, depthWrite: false })); lips.position.set(0, 24, at(24) + 1); lips.rotation.x = -0.34; lips.castShadow = false; head.add(lips);
          const arms = [-1, 1].map(() => [0, 1].map(() => { const m = mesh(new T.CylinderGeometry(4.5, 4.5, 1, 10, 1).translate(0, 0.5, 0), gold); root.add(m); return m; }));
          return { root, head, hands, set(p, flip) {
            head.rotation.set(clamp(p.look[1] || 0, -1, 1) * 0.15, clamp(p.look[0] || 0, -1, 1) * 0.4 * flip, -p.turn * flip); root.scale.set(1 / Math.sqrt(p.squash), p.squash, 1 / Math.sqrt(p.squash)); for (const e of eyes) { e.scale.y = clamp(1 - p.lid, 0.12, 1) * p.wide; e.children[1].position.x = clamp(p.look[0] || 0, -1, 1) * 5 * flip; }
            face.paint((c) => mouth(c, 0, 0, 28, { open: p.open, smile: p.smile, round: p.round }));
            for (const i of [0, 1]) { const s = i ? 1 : -1, g = s * flip < 0 ? p.left : p.right, a = V(s * 8, 112, 0), b = V((g[0] * 92) * flip, 92 - g[1] * 92, 34), mid = elbow(a, b, 52, 52, V(s, -0.6, 0)); stretch(arms[i][0], a, mid); stretch(arms[i][1], mid, b); hands[i].position.copy(b); }
            root.rotation.z = p.step ? Math.sin(p.step * PI * 2) * 0.09 : 0;
          } };
        } },
    },
    voices: { tuktuk: { sex: "m", pitch: 1.25, pace: 1.05 } },
  };
};
