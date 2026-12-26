// A small host. check.mjs compiles it against the types of the release, so a field that a host needs cannot go missing.
import type { Change, OpenFilm, Package, Plan, Recipe, ReelFormat, Shape, Template } from "./scene-library";
import { create, episodeInput, linesOf, manner, open, requestFrom, steps, parts, plan, planSeries, produce, revise } from "./scene-library";
const CANVAS: Record<Shape, [number, number]> = { vertical: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] };
export const sizeOf = (film: Recipe) => CANVAS[film.format ?? "vertical"];
export const wide = (film: Recipe): Recipe => ({ ...film, format: "wide" });
export const episode: Package = { template: "lost-star", words: { child: "Asha" }, mode: "long", title: "A star", format: "square", speech: [1.2, { seconds: 2 }] };
export const make = (): Promise<Plan> => produce(episode).then((p) => plan(p.recipe, { speech: [1.2] }));
export const reel: ReelFormat = parts().formats[0], shapes: Shape[] = parts().shapes, change: Change = { style: "soft3d", format: "wide" }, older: Change = { look: "soft3d" };
export const film = async (t: Template): Promise<OpenFilm> => { const f = await open(t, { style: "paper", format: "wide", assets: "/v/", speech: linesOf(t).map(() => 2) }); await f.ready; f.seek(f.duration / 2); const last: number = f.lines[0].end; void last; return f; };
export const screen = (catalogue: unknown): string[] => steps(catalogue, { template: "lost-star", characters: { girl: "panda" }, shape: "wide" }).steps.map((s) => `${s.label.hi ?? s.label.en}: ${s.value ?? ""}`);
export const go = async (catalogue: unknown, library: Parameters<typeof create>[1]): Promise<OpenFilm | string> => { const picked = { story: "A shy umbrella.", style: "paper" }, first = requestFrom(catalogue, picked); if (first.use !== "create") return "next"; const made = await create(first.input, library), last = requestFrom(catalogue, { ...picked, made, music: "epic" }); return last.use === "open" ? open(last.template, { words: last.words, change: last.change, assets: "/v/" }) : "next"; };
export const season = async (library: Parameters<typeof create>[1]): Promise<Recipe> => { const { ask, films, kinds } = library, all = await planSeries({ premise: "A lift that remembers", count: 3 }, { ask, films, kinds }), first = await create(episodeInput(all, 1, { seconds: 30 }), library), next = await revise(first.film, "Slower, please", { ask, shots: [1] }); return manner(next.film, { narrator: { pace: "slow", feeling: "calm" } }).film; };
