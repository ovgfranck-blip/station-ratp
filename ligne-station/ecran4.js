
/* =====================================
   HORLOGE DE L'ECRAN 4
===================================== */

// Cette fonction récupère l'heure actuelle
function actualiserHorloge() {

    const maintenant = new Date();

    // On récupère les heures
    const heures = String(maintenant.getHours()).padStart(2, "0");

    // On récupère les minutes
    const minutes = String(maintenant.getMinutes()).padStart(2, "0");

    // On affiche l'heure dans la page HTML
    document.getElementById("horloge").textContent =
        heures + ":" + minutes;
}

// On affiche l'heure dès l'ouverture de la page
actualiserHorloge();

// On actualise l'heure toutes les secondes
setInterval(actualiserHorloge, 1000);
