/* =====================================
   HORLOGE DE L'ECRAN 4
===================================== */

function actualiserHorloge() {
    const maintenant = new Date();
    const heures = String(maintenant.getHours()).padStart(2, "0");
    const minutes = String(maintenant.getMinutes()).padStart(2, "0");
    document.getElementById("horloge").textContent = heures + ":" + minutes;
}

actualiserHorloge();

setInterval(actualiserHorloge, 1000);

/* =====================================
   DONNEES DES STATIONS
===================================== */

const STATIONS = {
    "chatelet": {
        nom: "Châtelet",
        sorties: [
            { numero: "10", rue: "Place Sainte-Opportune" },
            { numero: "11", rue: "Rue de Rivoli" },
            { numero: "14", rue: "Rue Saint-Denis" },
            { numero: "1", rue: "Place du Châtelet" }
        ],
        bus: ["21", "38", "47", "58", "70", "96"]
    },
    "cite": {
        nom: "Cité",
        sorties: [
            { numero: "1", rue: "Place Louis-Lépine" }
        ],
        bus: ["21", "38", "47", "58", "70", "96"]
    },
    "les-halles": {
        nom: "Les Halles",
        sorties: [
            { numero: "1", rue: "Rue de Rambuteau" },
            { numero: "2", rue: "Rue de Turbigo" }
        ],
        bus: ["29", "38", "47", "58", "67", "74", "85"]
    },
    "gare-du-nord": {
        nom: "Gare du Nord",
        sorties: [
            { numero: "1", rue: "Rue de Dunkerque" },
            { numero: "2", rue: "Boulevard de Magenta" }
        ],
        bus: ["26", "31", "35", "38", "39", "43", "45", "48", "54", "56", "65", "91"]
    },
    "gare-de-l-est": {
        nom: "Gare de l'Est",
        sorties: [
            { numero: "1", rue: "Rue du 8 Mai 1945" },
            { numero: "2", rue: "Boulevard de Strasbourg" }
        ],
        bus: ["30", "31", "32", "38", "39", "46", "56", "65", "91"]
    },
    "montparnasse-bienvenue": {
        nom: "Montparnasse-Bienvenüe",
        sorties: [
            { numero: "1", rue: "Boulevard du Montparnasse" },
            { numero: "2", rue: "Rue de Rennes" }
        ],
        bus: ["28", "39", "58", "68", "82", "88", "89", "91", "92", "94", "95", "96"]
    },
    "denfert-rochereau": {
        nom: "Denfert-Rochereau",
        sorties: [
            { numero: "1", rue: "Place Denfert-Rochereau" },
            { numero: "2", rue: "Avenue du Général Leclerc" }
        ],
        bus: ["38", "59", "64", "68", "88", "216"]
    },
    "saint-germain-des-pres": {
        nom: "Saint-Germain-des-Prés",
        sorties: [
            { numero: "1", rue: "Boulevard Saint-Germain" },
            { numero: "2", rue: "Rue de Rennes" }
        ],
        bus: ["39", "63", "70", "86", "87", "95", "96"]
    },
    "odeon": {
        nom: "Odéon",
        sorties: [
            { numero: "1", rue: "Boulevard Saint-Germain" },
            { numero: "2", rue: "Rue Danton" }
        ],
        bus: ["21", "27", "38", "58", "63", "70", "86", "87", "96"]
    },
    "vavin": {
        nom: "Vavin",
        sorties: [
            { numero: "1", rue: "Boulevard du Montparnasse" },
            { numero: "2", rue: "Rue Notre-Dame-des-Champs" }
        ],
        bus: ["58", "82", "83", "91", "92"]
    }
};

/* =====================================
   AFFICHAGE DE LA STATION
===================================== */

const parametres = new URLSearchParams(window.location.search);
const slug = parametres.get("station") || "chatelet";
const station = STATIONS[slug] || STATIONS["chatelet"];

document.getElementById("station-nom").textContent = station.nom;

const listeSorties = document.getElementById("liste-sorties");
listeSorties.replaceChildren(...station.sorties.map((sortie) => {
    const div = document.createElement("div");
    div.className = "sortie";
    const numero = document.createElement("span");
    numero.className = "numero-sortie";
    numero.textContent = sortie.numero;
    const rue = document.createElement("p");
    rue.textContent = sortie.rue;
    div.append(numero, rue);
    return div;
}));

const listeBus = document.getElementById("liste-bus");
listeBus.replaceChildren(...station.bus.map((numeroBus) => {
    const div = document.createElement("div");
    div.className = "bus bus-" + numeroBus;
    div.textContent = numeroBus;
    return div;
}));