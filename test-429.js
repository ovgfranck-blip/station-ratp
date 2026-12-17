const url =
  "https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?MonitoringRef=" +
  encodeURIComponent("STIF:StopPoint:Q:22135:");

const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
console.log("Statut :", res.status);
for (const [k, v] of res.headers) {
  if (/retry|limit|quota|remaining|reset/i.test(k)) console.log(k, ":", v);
}
console.log((await res.text()).slice(0, 400));