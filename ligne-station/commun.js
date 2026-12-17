const parId = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const slug = params.get("station") || "cite";
const index = stations.findIndex(s => s.slug === slug);
const station = stations[index];
const direction = (params.get("direction") || "A").toUpperCase();
const destinations = { A: stations[0], B: stations.at(-1) };
const page = document.body.className === "page3" ? 3 : 4;

function lien(numero, arret, sens) {
  return "ecran" + numero + ".html?station=" + arret.slug + "&direction=" + sens;
}

function horloge() {
  parId("heure").textContent = new Date().toLocaleTimeString("fr-FR", {
    timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit"
  });
}
horloge();
setInterval(horloge, 1000);

for (const s of stations) {
  parId("station").add(new Option(s.nom, s.slug, false, s === station));
}
parId("station").onchange = event => {
  location.href = lien(page, stations[event.target.selectedIndex], direction);
};
function inverser() {
  location.href = lien(page, station, direction === "A" ? "B" : "A");
}

function pastilles(lignes) {
  return lignes.map(l => '<span class="piste">' + l.replace("-", " ") + '</span>').join(" ");
}

async function charger(sens) {
  try {
    const url = "/api/passages?station=" + station.slug + "&direction=" + sens;
    const reponse = await fetch(url, {signal: AbortSignal.timeout(12000)});
    if (!reponse.ok) return null;
    const donnees = await reponse.json();
    return Array.isArray(donnees.passages) ? donnees : null;
  } catch {
    return null;
  }
}

function attente(donnees, sens) {
  if (station === destinations[sens]) return "Terminus";
  if (!donnees) return "Indisponible";
  const temps = donnees.passages.map(p => new Date(p.heure) - Date.now())
    .filter(t => t >= -20000).slice(0, 2);
  if (!temps.length) return "Aucun horaire";
  return temps.map(t => t < 30000 ? "Imminent" : Math.ceil(t / 60000) + " min").join("  /  ");
}

async function actualiser() {
  const resultats = await Promise.all([charger("A"), charger("B")]);
  for (const [i, sens] of ["A","B"].entries()) {
    parId(sens).textContent = attente(resultats[i], sens);
  }
  const alerte = resultats.find(r => r?.perturbation);
  const disponible = resultats.some(r => r?.traficDisponible);
  const zone = parId("trafic");
  zone.className = alerte ? "alerte" : "";
  zone.textContent = alerte?.perturbation || (disponible ?
    "Aucune perturbation signalée" : "Info trafic indisponible");
  setTimeout(actualiser, 30000);
}

if (!station || !["A","B"].includes(direction)) {
  location.replace(lien(page, station || stations.find(s => s.slug === "cite"), "A"));
} else {
  parId("sens").textContent = "Direction " + destinations[direction].nom + " ⇄";
  parId("sens").onclick = inverser;
  parId("autre").href = lien(7 - page, station, direction);
  for (const sens of ["A","B"]) {
    const bouton = document.createElement("button");
    bouton.textContent = destinations[sens].nom;
    bouton.onclick = () => location.href = lien(page, station, sens);
    bouton.setAttribute("aria-pressed", sens === direction);
    const valeur = document.createElement("strong");
    valeur.id = sens;
    valeur.textContent = "…";
    bouton.append(valeur);
    parId("passages").append(bouton);
  }
  actualiser();
}
