import bodies from "./epic-body.js";
export default (kit) => { const { person } = bodies(kit);
  return { characters: {
    krishna: person({ label: "Krishna", tall: 184, skin: "#5b86bd", face: "soft", colour: "#f4b92c", hem: "#d9432c", sash: "#d9432c", shawl: "#ffd45c", jewels: 3, gem: "#2f9a6a", tilak: "vishnu", hair: { front: "curls", style: "long", colour: "#14101c" }, crown: { style: "prince" }, garland: { colours: ["#f4902c", "#fff3d8", "#e2447a"], long: 0.02 } }),
    arjuna: person({ label: "Arjuna", tall: 186, skin: "#a8683e", face: "strong", top: "armour", plate: "#c9ccd8", colour: "#f3ead6", sash: "#2f5fae", quiver: "#d9432c", crown: { style: "kirita", high: 90 }, beard: { style: "moustache" }, tilak: "flame" }),
    draupadi: person({ label: "Draupadi", sex: "f", tall: 170, skin: "#8a5233", colour: "#c8283a", shirt: "#8a1a3a", shawl: "#e24a4a", hair: { style: "long", low: 260, front: "parted", sindoor: true }, jewels: 3 }),
    bhishma: person({ label: "Bhishma", tall: 192, age: "elder", old: true, skin: "#dcaa80", face: "lean", top: "armour", plate: "#dfe3ea", colour: "#f7f3ea", cape: "#f4f0e6", hair: { style: "long", colour: "#f1eee8" }, beard: { style: "full", long: 170 }, crown: { style: "kirita" }, tilak: "vishnu" }),
  } }; };
