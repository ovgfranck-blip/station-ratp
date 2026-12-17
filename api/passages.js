import { DIRECTIONS, getPassagesStation, trouverStation } from "../lib/station.js";

export default async function handler(req, res) {
  const { station: slug, direction = "A" } = req.query;
  const sens = String(direction).toUpperCase();

  if (!slug) {
    return res.status(400).json({ error: "Paramètre station manquant" });
  }
  if (!DIRECTIONS[sens]) {
    return res.status(400).json({ error: "direction doit valoir A ou B" });
  }

  const station = trouverStation(slug);
  if (!station) {
    return res.status(404).json({ error: "Station inconnue sur la ligne 4" });
  }

  try {
    const donnees = await getPassagesStation(station, sens);
        res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json(donnees);
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "Données indisponibles" });
  }
}