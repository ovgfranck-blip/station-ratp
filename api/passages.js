import { getPassages } from "../lib/prim.js";

export default async function handler(req, res) {
  const { station, ligne } = req.query;

  if (!station) {
    return res.status(400).json({ error: "Paramètre station manquant" });
  }

  try {
    const passages = await getPassages(station, ligne);
    return res.status(200).json({ station, passages });
  } catch (err) {
    return res.status(502).json({ error: "Données indisponibles", passages: [] });
  }
}