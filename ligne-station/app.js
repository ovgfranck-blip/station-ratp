const API_URL = "/api/passages";
const RAFRAICHISSEMENT_MS = 30_000;
const PASSAGES_AFFICHES = 3;

const parametres = new URLSearchParams(window.location.search);
const stationId = parametres.get("station");
const direction = parametres.get("direction") || "A";

const elLigne = document.getElementById("ligne-badge");
const elStation = document.getElementById("station-nom");
const elDirection = document.getElementById("direction-nom");
const elPassages = document.getElementById("passages");
const elPerturbation = document.getElementById("perturbation");
const elMaj = document.getElementById("maj");
const elHorloge = document.getElementById("horloge");

let dernieresDonnees = null;

function texteAttente(heureISO) {
  const minutes = Math.ceil((new Date(heureISO) - Date.now()) / 60_000);
  if (minutes <= 0) return "à l'approche";
  if (minutes === 1) return "1 min";
  return minutes + " min";
}

function afficher(donnees) {
  elLigne.textContent = donnees.ligne || "–";
  elStation.textContent = donnees.station || "Station";
  elDirection.textContent = donnees.direction || "…";

  if (donnees.perturbation) {
    elPerturbation.textContent = donnees.perturbation;
    elPerturbation.hidden = false;
  } else {
    elPerturbation.hidden = true;
  }

  const passages = (donnees.passages || []).slice(0, PASSAGES_AFFICHES);
  if (passages.length === 0) {
    elPassages.innerHTML = '<p class="etat">Aucun passage annoncé pour le moment.</p>';
    return;
  }

  elPassages.replaceChildren(
    ...passages.map((passage) => {
      const ligne = document.createElement("div");
      ligne.className = "passage";

      const destination = document.createElement("span");
      destination.className = "destination";
      destination.textContent = passage.destination;

      const attente = document.createElement("span");
      attente.className = "attente";
      attente.textContent = texteAttente(passage.heure);

      ligne.append(destination, attente);
      return ligne;
    })
  );
}

async function chargerPassages() {
  if (!stationId) {
    elPassages.innerHTML =
      '<p class="etat">Station manquante dans l\'URL (?station=…&direction=A).</p>';
    return;
  }

  try {
    const url = API_URL + "?station=" + encodeURIComponent(stationId) +
                "&direction=" + encodeURIComponent(direction);
    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error("Serveur : " + reponse.status);

    dernieresDonnees = await reponse.json();
    afficher(dernieresDonnees);
    elMaj.textContent =
      "Mise à jour : " + new Date().toLocaleTimeString("fr-FR");
  } catch (erreur) {
    if (dernieresDonnees) {
      afficher(dernieresDonnees);
      elMaj.textContent = "Données peut-être périmées — nouvel essai en cours…";
    } else {
      elPassages.innerHTML =
        '<p class="etat">Information voyageur momentanément indisponible.</p>';
    }
  }
}

function afficherHorloge() {
  elHorloge.textContent = new Date().toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

afficherHorloge();
setInterval(afficherHorloge, 1_000);
chargerPassages();
setInterval(chargerPassages, RAFRAICHISSEMENT_MS);