if (station) {
  let debut = 0;
  function afficherSorties() {
    const total = Math.ceil(station.sorties.length / 4);
    parId("titre").textContent = "Sorties" + (total > 1 ? "  " + (1 + debut / 4) + "/" + total : "");
    parId("sorties").innerHTML = station.sorties.slice(debut, debut + 4)
      .map(s => "<p>" + s + "</p>").join("");
    debut = (debut + 4) % (total * 4);
  }
  afficherSorties();
  if (station.sorties.length > 4) setInterval(afficherSorties, 7000);

  function groupe(titre, lignes) {
    if (lignes.length) parId("liaisons").innerHTML += "<div><b>" + titre + "</b> " + pastilles(lignes) + "</div>";
  }
  groupe("Correspondances", station.rail);
  groupe("Bus", station.bus.filter(l => !l.startsWith("N")));
  groupe("Noctilien", station.bus.filter(l => l.startsWith("N")));
}
