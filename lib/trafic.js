const BASE =
  "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/line_reports/lines/";
const DUREE_CACHE_MS = 180_000;
const cache = new Map();

export function normaliser(nom = "") {
  return nom
    .replace(/\(.*?\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function enTexte(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function trouver(messages = [], types) {
  for (const type of types) {
    const m = messages.find((m) => m.channel?.types?.includes(type));
    if (m) return enTexte(m.text);
  }
  return null;
}

function portee(d) {
  const stations = new Set();
  let ligne = false;
  for (const io of d.impacted_objects ?? []) {
    const type = io.pt_object?.embedded_type;
    if (type === "stop_point" || type === "stop_area") {
      stations.add(normaliser(io.pt_object.name));
    } else {
      ligne = true;
    }
  }
  return { ligne, stations: [...stations] };
}

export function pourStation(liste, nomStation) {
  const n = normaliser(nomStation);
  return liste.filter((p) => p.ligne || p.stations.includes(n));
}

export async function getPerturbations(ligneNavitia = "line:IDFM:C01374") {
  const memo = cache.get(ligneNavitia);
  if (memo && Date.now() - memo.t < DUREE_CACHE_MS) return memo.v;

  const url = `${BASE}${encodeURIComponent(ligneNavitia)}/line_reports?count=100`;
  const res = await fetch(url, { headers: { apiKey: process.env.PRIM_API_KEY } });
  if (!res.ok) throw new Error(`Trafic : PRIM a répondu ${res.status}`);

  const data = await res.json();
  const vues = new Set();
  const toutes = [];

  for (const d of data.disruptions ?? []) {
    if (d.status !== "active") continue;
    const message =
      trouver(d.messages, ["title", "pids", "notification"]) ??
      (d.messages?.[0] ? enTexte(d.messages[0].text) : null);
    if (!message) continue;

    const p = {
      message,
      detail: trouver(d.messages, ["web"]),
      priorite: d.severity?.priority ?? 99,
      accessibilite: /ascenseur|escalator/i.test((d.tags ?? []).join(" ")),
      ...portee(d),
    };
    const cle = `${p.message}|${p.ligne}|${p.stations.join(",")}`;
    if (vues.has(cle)) continue;
    vues.add(cle);
    toutes.push(p);
  }

  toutes.sort((a, b) => a.priorite - b.priorite || Number(b.ligne) - Number(a.ligne));

  const v = {
    circulation: toutes.filter((p) => !p.accessibilite),
    accessibilite: toutes.filter((p) => p.accessibilite),
  };
  cache.set(ligneNavitia, { t: Date.now(), v });
  return v;
}