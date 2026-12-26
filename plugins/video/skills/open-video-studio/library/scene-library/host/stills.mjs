// Pictures of a film on a server, for improve() or for your own eyes. It needs a page of a browser that you start yourself (Playwright or Puppeteer), and draws in it with the files of a release.
//   import { stills } from "./stills.mjs";
//   const images = await stills(made.film, { page, assets: "https://your.site/scene-library/v2.34.0" });   // one for each shot, the early and the late moment side by side
//   const better = await improve(made.film, images, { ask, prompt });
/**
 * page: an empty page that may load files from `assets`, the address of the release. Open a page of the same site first, or let that site send CORS headers. It is not closed, so use it again.
 * times: [[0.5, 2.1], …], seconds that go side by side in one picture. Left out: the times of lookTimes(). height is that of one picture.
 * Gives [{ type: "image/jpeg", data }], with data as base64.
 */
export const stills = async (recipe, { page, assets, times, height = 480, quality = 0.8 } = {}) => {
  if (!page?.evaluate || !assets) throw new Error("stills() needs `page`, a page of your browser, and `assets`, the address of the release.");
  const base = String(assets).replace(/\/+$/, ""); if (!(await page.evaluate(() => Boolean(globalThis.SceneLibrary)))) await page.addScriptTag({ url: `${base}/scene-library.global.js` });
  const data = await page.evaluate(async ([recipe, base, times, height, quality]) => {
    const L = globalThis.SceneLibrary, film = L.createFilm(recipe, { quality: 0.5 }), { width, height: tall } = film.settings; await L.loadFonts(L.fontsFor(film.film), 8000, { assets: `${base}/` }); await L.loadPictures(film.film); await L.settle(film);
    const rows = times || film.shots.map((s, i) => [0.35, 0.85].map((k) => film.starts[i] + s.seconds * k)).slice(0, 16), one = document.createElement("canvas"), all = document.createElement("canvas"), w = Math.round((width / tall) * height); one.width = width; one.height = tall; const c = one.getContext("2d"), a = all.getContext("2d");
    return rows.map((row) => { all.width = w * row.length + 8 * (row.length - 1); all.height = height; a.fillStyle = "#ffffff"; a.fillRect(0, 0, all.width, height); row.forEach((t, i) => { film.draw(c, t); a.drawImage(one, i * (w + 8), 0, w, height); }); return all.toDataURL("image/jpeg", quality).split(",")[1]; });
  }, [recipe, base, times || null, height, quality]);
  return data.map((v) => ({ type: "image/jpeg", data: v }));
};
