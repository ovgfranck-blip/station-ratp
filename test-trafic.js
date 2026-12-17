const url =
  "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/line%3AIDFM%3AC01374/line_reports?count=100";

const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
console.log("Statut :", res.status);
const data = await res.json();

console.log("Perturbations :", data.disruptions?.length ?? 0);
for (const d of data.disruptions ?? []) {
  console.log("\n---");
  console.log("statut :", d.status, "| cause :", d.cause, "| catégorie :", d.category);
  console.log("tags :", d.tags);
  console.log("gravité :", d.severity?.name, "|", d.severity?.effect);
  console.log("période :", d.application_periods);
  for (const m of d.messages ?? []) {
    console.log(`message [${m.channel?.name}] :`, m.text.slice(0, 120));
  }
}