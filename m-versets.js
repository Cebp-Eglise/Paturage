// Ajoutez vos versets dans cette liste : [texte, référence]
(function(){
  var V = [
    ["L'Éternel est mon berger: je ne manquerai de rien.", "Psaume 23.1"],
    ["Je suis le bon berger. Le bon berger donne sa vie pour ses brebis.", "Jean 10.11"],
    ["Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.", "Matthieu 11.28"],
    ["Je puis tout par celui qui me fortifie.", "Philippiens 4.13"],
    ["Confie-toi en l'Éternel de tout ton coeur, et ne t'appuie pas sur ta sagesse.", "Proverbes 3.5"]
  ];
  var z = document.getElementById("verset"), i = 0;
  setInterval(function(){
    z.classList.add("parti");
    setTimeout(function(){
      i = (i + 1) % V.length;
      z.querySelector("p").textContent = "« " + V[i][0] + " »";
      z.querySelector("cite").textContent = V[i][1];
      z.classList.remove("parti");
    }, 900);
  }, 8000);
})();
