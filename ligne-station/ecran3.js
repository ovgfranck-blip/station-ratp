
/* =========================================
   1. HORLOGE
========================================= */

// Cette fonction affiche l'heure actuelle

function actualiserHorloge() {

    // On récupère l'heure actuelle
    const maintenant = new Date();

    // On récupère les heures et les minutes
    const heures = maintenant.getHours();
    const minutes = maintenant.getMinutes();

    // On ajoute un zéro si le nombre est inférieur à 10
    const heuresFormatees = String(heures).padStart(2, "0");
    const minutesFormatees = String(minutes).padStart(2, "0");

    // On construit l'heure à afficher
    const heureActuelle = heuresFormatees + ":" + minutesFormatees;

    // On affiche l'heure dans le HTML
    document.getElementById("horloge").textContent = heureActuelle;
}


// On affiche l'heure dès l'ouverture de la page
actualiserHorloge();


// On actualise l'heure toutes les secondes
setInterval(actualiserHorloge, 1000);
