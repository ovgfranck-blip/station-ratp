import { getPassages } from "./lib/prim.js";

const passages = await getPassages("STIF:StopArea:SP:474151:");
console.log("Passages à venir :", passages.length);
console.log(passages.slice(0, 5));