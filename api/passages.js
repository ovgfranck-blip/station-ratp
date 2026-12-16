export default async function handler(req, res) {
  const { station } = req.query;

  if (!station) {
    return res.status(400).json({ error: "Paramètre station manquant" });
  }

  // TODO : appeler l'API PRIM avec process.env.PRIM_API_KEY
  return res.status(200).json({ station, passages: [] });
}