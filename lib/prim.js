export async function getPassages(stopId, lineRef) {
  const params = new URLSearchParams({ MonitoringRef: stopId });
  if (lineRef) params.set("LineRef", lineRef);

  const res = await fetch(
    `https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?${params}`,
    { headers: { apiKey: process.env.PRIM_API_KEY } }
  );
  if (!res.ok) throw new Error(`PRIM a répondu ${res.status}`);

  const data = await res.json();
  const visites =
    data?.Siri?.ServiceDelivery?.StopMonitoringDelivery?.[0]?.MonitoredStopVisit ?? [];
  const maintenant = Date.now();

  return visites
    .map((v) => {
      const trajet = v.MonitoredVehicleJourney ?? {};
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
    .sort((a, b) => new Date(a.heure) - new Date(b.heure));
}