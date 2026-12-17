import { getPassages } from "./prim.js";
import { getPerturbations, pourStation } from "./trafic.js";
import ligne4 from "../data/stations-ligne4.json" with { type: "json" };

export const DIRECTIONS = {
  A: { nom: "Porte de Clignancourt", sensPrim: "Retour" },
  B: { nom: "Bagneux - Lucie Aubrac", sensPrim: "Aller" },
};

export function trouverStation(slug) {
  return ligne4.stations.find((s) => s.slug === slug) ?? null;
}

export async function getPassagesStation(station, direction) {
  const [reponses, perturbations] = await Promise.all([
    Promise.allSettled(station.quais.map((quai) => getPassages(quai))),
    getPerturbations().catch(() => null),
  ]);

  const reussies = reponses.filter((r) => r.status === "fulfilled");
  if (reussies.length === 0) throw new Error("PRIM indisponible");

  const { nom, sensPrim } = DIRECTIONS[direction];

  const passages = reussies
    .flatMap((r) => r.value)
    .filter((p) => p.ligne === ligne4.lineRef)
    .filter((p) => p.direction === sensPrim)
    .filter((p) => p.statut !== "cancelled")
    .sort((a, b) => new Date(a.heure) - new Date(b.heure))
    .map((p) => ({ destination: p.destination, heure: p.heure }));

  const pertinentes = perturbations
    ? pourStation(perturbations.circulation, station.nom)
    : [];

  return {
    ligne: ligne4.ligne,
    station: station.nom,
    direction: nom,
    traficDisponible: perturbations !== null,
    perturbation: pertinentes[0]?.message ?? null,
    detail: pertinentes[0]?.detail ?? null,
    passages,
  };
}
