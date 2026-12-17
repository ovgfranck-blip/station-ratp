import { getPerturbations } from "./lib/trafic.js";

const ligne = process.argv[2];

if (ligne) {
  console.log(await getPerturbations(ligne));
} else {
  const url =
    "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/physical_modes/physical_mode%3AMetro/line_reports?count=100";
  const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
  console.log("Statut :", res.status);
  const data = await res.json();

  const parId = new Map((data.disruptions ?? []).map((d) => [d.id, d]));
  let trouve = 0;
  for (const lr of data.line_reports ?? []) {
    const liens = (lr.line?.links ?? []).filter((l) => l.type === "disruption");
    const circulation = liens
      .map((l) => parId.get(l.id))
      .filter(
        (d) => d && d.status === "active" && !/ascenseur|escalator/i.test((d.tags ?? []).join(" "))
      );
    if (circulation.length) {
      trouve++;
      console.log(`Ligne ${lr.line.code} (${lr.line.id}) : ${circulation.length} perturbation(s)`);
    }
  }
  if (!trouve) console.log("Aucune perturbation de circulation sur le métro en ce moment.");
}