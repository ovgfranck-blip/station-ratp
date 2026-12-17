const TTL_MS = 120_000;
const STALE_MAX_MS = 300_000;
const memoire = new Map();
const enCours = new Map();
let bloqueJusqua = 0;

async function interroger(stopId, lineRef) {
  if (Date.now() < bloqueJusqua) throw new Error("PRIM en pause (quota atteint)");

  const params = new URLSearchParams({ MonitoringRef: stopId });
  if (lineRef) params.set("LineRef", lineRef);

  const res = await fetch(
    `https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?${params}`,
    { headers: { apiKey: process.env.PRIM_API_KEY } }
  );

  if (res.status === 429) {
    const secondes = Number(res.headers.get("retry-after")) || 300;
    bloqueJusqua = Date.now() + secondes * 1000;
    throw new Error("PRIM a répondu 429");
  }
  if (!res.ok) throw new Error(`PRIM a répondu ${res.status}`);

  const data = await res.json();
  const visites =
    data?.Siri?.ServiceDelivery?.StopMonitoringDelivery?.[0]?.MonitoredStopVisit ?? [];

  return visites.map((v) => {
    const trajet = v.MonitoredVehicleJourney ?? {};
    const appel = trajet.MonitoredCall ?? {};
    return {
      ligne: trajet.LineRef?.value ?? null,
      destination: trajet.DestinationName?.[0]?.value ?? null,
      direction: trajet.DirectionRef?.value ?? null,
      quai: appel.DeparturePlatformName?.value ?? null,
      heure: appel.ExpectedDepartureTime ?? appel.ExpectedArrivalTime ?? null,
      statut: appel.DepartureStatus ?? null,
    };
  });
}

export async function getPassages(stopId, lineRef) {
  const cle = `${stopId}|${lineRef ?? ""}`;
  const memo = memoire.get(cle);
  const age = memo ? Date.now() - memo.t : Infinity;

  let liste;
  if (age < TTL_MS) {
    liste = memo.v;
  } else {
    if (!enCours.has(cle)) {
      enCours.set(
        cle,
        interroger(stopId, lineRef)
          .then((v) => {
            memoire.set(cle, { t: Date.now(), v });
            return v;
          })
          .finally(() => enCours.delete(cle))
      );
    }
    try {
      liste = await enCours.get(cle);
    } catch (err) {
      if (age < STALE_MAX_MS) liste = memo.v;
      else throw err;
    }
  }

  const maintenant = Date.now();
  return liste
    .filter((p) => p.heure && new Date(p.heure) - maintenant > -30_000)
    .map((p) => ({
      ...p,
      minutes: Math.max(0, Math.round((new Date(p.heure) - maintenant) / 60000)),
    }))
    .sort((a, b) => new Date(a.heure) - new Date(b.heure));
}