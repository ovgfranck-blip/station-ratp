import { getPassages } from "./lib/prim.js";

for (const quai of ["STIF:StopPoint:Q:22135:", "STIF:StopPoint:Q:463016:"]) {
  const passages = await getPassages(quai);
  console.log(quai, "->", passages.length, "passages");
  console.log(passages.slice(0, 3));
}