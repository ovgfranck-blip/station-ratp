import { getPassages } from "./lib/prim.js";

try {
  const passages = await getPassages("STIF:StopPoint:Q:22135:");
  console.log("OK :", passages.length, "passages");
  console.log(passages.slice(0, 2));
} catch (err) {
  console.log("ERREUR :", err.message);
}