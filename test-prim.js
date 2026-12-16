const STOP_ID = "STIF:StopArea:SP:474151:";

const url = `https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?MonitoringRef=${encodeURIComponent(STOP_ID)}`;

const res = await fetch(url, {
  headers: { apiKey: process.env.PRIM_API_KEY },
});

console.log("Statut :", res.status);
const data = await res.json();
const visites = data.Siri.ServiceDelivery.StopMonitoringDelivery[0].MonitoredStopVisit;
const maintenant = Date.now();

const passages = visites
  .map((v) => {
    const trajet = v.MonitoredVehicleJourney;
    const appel = trajet.MonitoredCall ?? {};
    const heure = appel.ExpectedDepartureTime ?? appel.ExpectedArrivalTime ?? null;
    return {
      ligne: trajet.LineRef?.value ?? null,
      destination: trajet.DestinationName?.[0]?.value ?? null,
      direction: trajet.DirectionRef?.value ?? null,
      quai: appel.DeparturePlatformName?.value ?? null,
      heure,
      statut: appel.DepartureStatus ?? null,
      minutes: heure ? Math.round((new Date(heure) - maintenant) / 60000) : null,
    };
  })
  .filter((p) => p.minutes !== null && p.minutes >= 0)
  .sort((a, b) => a.minutes - b.minutes);

console.log("Passages à venir :", passages.length);
console.log(passages.slice(0, 5));