// Stations à venir dans le sens choisi.
if (station) {
  const trajet = direction === "A" ? stations.slice(0, index + 1).reverse() : stations.slice(index);
  for (const arret of trajet.slice(0, 3)) {
    const casePlan = document.createElement("a");
    casePlan.href = lien(3, arret, direction);
    const position = arret === station ? "Vous êtes ici" : "";
    const fin = arret === trajet.at(-1) ? "Terminus" : "";
    casePlan.innerHTML = "<small>" + [position, fin].filter(Boolean).join(" • ") +
      "</small><h2>" + arret.nom + "</h2><i></i><div>" + pastilles(arret.rail) + "</div>";
    parId("plan").append(casePlan);
  }
}
