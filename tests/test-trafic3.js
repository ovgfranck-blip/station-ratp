const url =
  "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/line%3AIDFM%3AC01374/line_reports?count=100";
const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
const data = await res.json();

console.log("Maintenant :", new Date().toISOString());
for (const d of data.disruptions ?? []) {
  if (/ascenseur|escalator/i.test((d.tags ?? []).join(" "))) continue;
  console.log("\n=== perturbation");
  console.log("statut :", d.status, "| cause :", d.cause, "| catégorie :", d.category);
  console.log("gravité :", d.severity?.name, d.severity?.effect, "priorité", d.severity?.priority);
  console.log("périodes :", JSON.stringify(d.application_periods));
  console.log("tags :", d.tags);
  for (const m of d.messages ?? []) {
    console.log(`message [${m.channel?.name} / ${m.channel?.types}] :`, m.text.slice(0, 200));
  }
  for (const io of d.impacted_objects ?? []) {
    console.log("objet :", io.pt_object?.embedded_type, "-", io.pt_object?.name);
    const arrets = (io.impacted_stops ?? []).slice(0, 6).map(
      (s) => `${s.stop_point?.name} (${s.stop_time_effect ?? s.cause ?? "?"})`
    );
    if (arrets.length) console.log("arrêts touchés :", arrets.join(" | "));
  }
}