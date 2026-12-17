const BASE =
  "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/";
const DUREE_CACHE_MS = 60_000;
const cache = new Map();

function enTexte(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function choisirMessage(messages = []) {
  for (const type of ["title", "web", "mobile"]) {
    const m = messages.find((m) => m.channel?.types?.includes(type));
    if (m) return enTexte(m.text);
  }
  const m = messages[0];
  return m ? enTexte(m.text) : null;
}

export async function getPerturbations(ligneNavitia = "line:IDFM:C01374") {
  const memo = cache.get(ligneNavitia);
  if (memo && Date.now() - memo.t < DUREE_CACHE_MS) return memo.v;

  const url = `${BASE}${encodeURIComponent(ligneNavitia)}/line_reports?count=100`;
  const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
  if (!res.ok) throw new Error(`Trafic : PRIM a répondu ${res.status}`);

  const data = await res.json();
  const toutes = (data.disruptions ?? [])
    .filter((d) => d.status === "active")
    .map((d) => ({
      message: choisirMessage(d.messages),
      gravite: d.severity?.effect ?? null,
      accessibilite: /ascenseur|escalator/i.test((d.tags ?? []).join(" ")),
    }))
    .filter((p) => p.message);

  const v = {
    circulation: toutes.filter((p) => !p.accessibilite),
    accessibilite: toutes.filter((p) => p.accessibilite),
  };
  cache.set(ligneNavitia, { t: Date.now(), v });
  return v;
}