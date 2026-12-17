const API_URL = "/api/passages";
const RAFRAICHISSEMENT_MS = 30_000;

const parametres = new URLSearchParams(window.location.search);
const stationId = parametres.get("station");
const direction = parametres.get("direction") || "A";

const elLigne = document.getElementById("ligne-badge");
const elStation = document.getElementById("station-nom");
const elDirection = document.getElementById("direction-nom");
const elAttente1 = document.getElementById("attente-1");
const elAttente2 = document.getElementById("attente-2");
const elPerturbation = document.getElementById("perturbation");
const elMaj = document.getElementById("maj");
const elHorloge = document.getElementById("horloge");

let dernieresDonnees = null;

function texteAttente(heureISO) {
  const minutes = Math.ceil((new Date(heureISO) - Date.now()) / 60_000);
  if (minutes <= 0) return "0";
  return String(minutes);
}

function afficher(donnees) {
  elLigne.textContent = donnees.ligne || "4";
  elStation.textContent = donnees.station || "Station";
  elDirection.textContent = donnees.direction || "…";

  if (donnees.perturbation) {
    elPerturbation.textContent = donnees.perturbation;
    elPerturbation.hidden = false;
  } else {
    elPerturbation.hidden = true;
  }

  const passages = donnees.passages || [];
  elAttente1.textContent = passages[0] ? texteAttente(passages[0].heure) : "–";
  elAttente2.textContent = passages[1] ? texteAttente(passages[1].heure) : "–";
}

async function chargerPassages() {
  if (!stationId) {
    elDirection.textContent = "Station manquante dans l'URL";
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
      elDirection.textContent = "Information voyageur indisponible";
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