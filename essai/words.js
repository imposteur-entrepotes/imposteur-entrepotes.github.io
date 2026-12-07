// Chaque paire : deux mots assez proches pour qu'on puisse bluffer.
// L'ordre n'a pas d'importance, le jeu tire au sort lequel va aux civils.
// Facile : tout le monde connaît. Moyen : il faut un peu s'y intéresser. Difficile : pour les connaisseurs.
window.WORD_LEVELS = [
  { id: "facile", label: "Facile" },
  { id: "moyen", label: "Moyen" },
  { id: "difficile", label: "Difficile" }
];

window.WORD_CATEGORIES = [
  {
    id: "quotidien",
    label: "Quotidien",
    facile: [
      ["Café", "Thé"], ["Douche", "Bain"], ["Oreiller", "Couette"], ["Lunettes", "Lentilles"], ["Frigo", "Congélateur"],
      ["Micro-ondes", "Four"], ["Canapé", "Fauteuil"], ["Chaussettes", "Chaussons"], ["Tongs", "Claquettes"], ["Fourchette", "Cuillère"],
      ["Assiette", "Bol"], ["Verre", "Tasse"], ["Couteau", "Ciseaux"], ["Chaise", "Tabouret"], ["Lampe", "Bougie"],
      ["Fenêtre", "Porte"], ["Savon", "Shampoing"], ["Montre", "Bracelet"], ["Jean", "Jogging"], ["Baskets", "Bottes"],
      ["Chemise", "T-shirt"], ["Vélo", "Trottinette"], ["Voiture", "Moto"], ["Train", "Avion"], ["Télé", "Radio"],
      ["Ordinateur", "Tablette"], ["Escalier", "Échelle"], ["Anniversaire", "Mariage"], ["Vacances", "Week-end"], ["Écharpe", "Bonnet"],
      ["Bus", "Tramway"], ["Stylo", "Feutre"], ["Collège", "Lycée"], ["Lessive", "Vaisselle"], ["Aspirateur", "Balai"]
    ],
    moyen: [
      ["Métro", "RER"], ["Boulangerie", "Pâtisserie"], ["Brosse à dents", "Fil dentaire"], ["Parapluie", "K-way"], ["Clé", "Badge"],
      ["Ascenseur", "Escalator"], ["Sac à dos", "Sacoche"], ["Uber Eats", "Deliveroo"], ["Leboncoin", "Vinted"], ["Lidl", "Aldi"],
      ["Carrefour", "Auchan"], ["Bac", "Brevet"], ["Cantine", "Self"], ["Cahier", "Classeur"], ["Trousse", "Cartable"],
      ["WhatsApp", "Snapchat"], ["Instagram", "TikTok"], ["Netflix", "Disney+"], ["Wifi", "4G"], ["Chargeur", "Batterie externe"],
      ["AirPods", "Casque"], ["Doudoune", "Parka"], ["Apéro", "Brunch"], ["Sieste", "Grasse matinée"], ["Lave-vaisselle", "Lave-linge"],
      ["Rideau", "Volet"], ["Serviette", "Peignoir"], ["Pyjama", "Survêtement"], ["Ventilateur", "Climatisation"], ["Radiateur", "Cheminée"],
      ["Jardin", "Balcon"], ["Cave", "Grenier"], ["Gîte", "Hôtel"], ["Valise", "Sac de voyage"], ["Lit", "Hamac"]
    ],
    difficile: [
      ["Carte Vitale", "Carte d'identité"], ["Pass Navigo", "Ticket de métro"], ["La Poste", "Point relais"], ["Prof", "Pion"], ["Coloc", "Studio"],
      ["Voisin", "Gardien"], ["Réveil", "Alarme"], ["Mairie", "Préfecture"], ["Pharmacie", "Hôpital"], ["Kiné", "Ostéo"],
      ["Peigne", "Brosse à cheveux"], ["Bague", "Collier"], ["Table", "Bureau"], ["Poubelle", "Composteur"], ["Boîte aux lettres", "Colis"],
      ["Notaire", "Huissier"], ["Bail", "Caution"], ["Mutuelle", "Assurance"], ["Facture", "Devis"], ["Ticket de caisse", "Reçu"]
    ]
  },
  {
    id: "nature",
    label: "Nature & animaux",
    facile: [
      ["Lac", "Océan"], ["Rivière", "Fleuve"], ["Montagne", "Colline"], ["Forêt", "Jungle"], ["Neige", "Grêle"],
      ["Pluie", "Orage"], ["Soleil", "Lune"], ["Étoile", "Planète"], ["Vent", "Tempête"], ["Rose", "Tulipe"],
      ["Chat", "Chien"], ["Lion", "Tigre"], ["Loup", "Renard"], ["Dauphin", "Requin"], ["Abeille", "Guêpe"],
      ["Poule", "Canard"], ["Vache", "Chèvre"], ["Cheval", "Âne"], ["Lapin", "Lièvre"], ["Girafe", "Zèbre"],
      ["Éléphant", "Rhinocéros"], ["Singe", "Gorille"], ["Ours", "Panda"], ["Printemps", "Automne"], ["Été", "Hiver"],
      ["Souris", "Hamster"], ["Moustique", "Mouche"], ["Plage", "Crique"]
    ],
    moyen: [
      ["Désert", "Savane"], ["Volcan", "Geyser"], ["Arc-en-ciel", "Aurore boréale"], ["Nuage", "Brouillard"], ["Cascade", "Source"],
      ["Grotte", "Falaise"], ["Île", "Presqu'île"], ["Chêne", "Sapin"], ["Tournesol", "Marguerite"], ["Champignon", "Mousse"],
      ["Cactus", "Palmier"], ["Baleine", "Orque"], ["Papillon", "Libellule"], ["Fourmi", "Termite"], ["Aigle", "Faucon"],
      ["Pigeon", "Mouette"], ["Hérisson", "Écureuil"], ["Grenouille", "Crapaud"], ["Serpent", "Lézard"], ["Tortue", "Escargot"],
      ["Hibou", "Chouette"], ["Araignée", "Scorpion"], ["Méduse", "Pieuvre"], ["Crabe", "Homard"], ["Mouton", "Lama"],
      ["Cochon", "Sanglier"], ["Marée", "Vague"], ["Lever du soleil", "Coucher du soleil"]
    ],
    difficile: [
      ["Pingouin", "Manchot"], ["Crocodile", "Alligator"], ["Coquillage", "Galet"], ["Sable", "Gravier"], ["Guépard", "Léopard"],
      ["Phoque", "Otarie"], ["Corbeau", "Corneille"], ["Belette", "Furet"], ["Bouleau", "Peuplier"], ["Fjord", "Estuaire"],
      ["Glacier", "Banquise"], ["Toundra", "Taïga"], ["Lagune", "Mangrove"], ["Mygale", "Tarentule"], ["Chauve-souris", "Écureuil volant"],
      ["Bison", "Buffle"], ["Alpaga", "Vigogne"], ["Raie", "Espadon"]
    ]
  },
  {
    id: "bouffe",
    label: "Bouffe",
    facile: [
      ["Tomate", "Radis"], ["Carotte", "Navet"], ["Pomme", "Poire"], ["Fraise", "Framboise"], ["Citron", "Pamplemousse"],
      ["Orange", "Clémentine"], ["Banane", "Mangue"], ["Melon", "Pastèque"], ["Courgette", "Concombre"], ["Riz", "Pâtes"],
      ["Lait", "Yaourt"], ["Sel", "Poivre"], ["Croissant", "Pain au chocolat"], ["Crêpe", "Gaufre"], ["Pizza", "Calzone"],
      ["Frites", "Potatoes"], ["Mayonnaise", "Ketchup"], ["McDo", "Burger King"], ["Kebab", "Tacos"], ["Nutella", "Confiture"],
      ["Chips", "Pop-corn"], ["Sushi", "Maki"], ["Jambon", "Saucisson"], ["Poulet", "Dinde"], ["Soupe", "Purée"],
      ["Pain perdu", "Pancake"], ["Raclette", "Fondue"]
    ],
    moyen: [
      ["Cerise", "Myrtille"], ["Ananas", "Noix de coco"], ["Pêche", "Abricot"], ["Poivron", "Piment"], ["Oignon", "Ail"],
      ["Salade", "Épinards"], ["Brocoli", "Chou-fleur"], ["Pomme de terre", "Patate douce"], ["Haricots verts", "Petits pois"], ["Beurre", "Margarine"],
      ["Miel", "Sirop d'érable"], ["Baguette", "Pain de mie"], ["Raisin", "Kiwi"], ["Tartiflette", "Gratin dauphinois"], ["Camembert", "Brie"],
      ["Croque-monsieur", "Panini"], ["Quick", "KFC"], ["Couscous", "Tajine"], ["Macaron", "Éclair"], ["Galette des rois", "Bûche de Noël"],
      ["Orangina", "Oasis"], ["Ice Tea", "Coca"], ["Kinder Bueno", "Twix"], ["Haribo", "Carambar"], ["Carbonara", "Bolognaise"],
      ["Merguez", "Chipolata"], ["Babybel", "Kiri"], ["Danette", "Flamby"], ["Bounty", "Mars"], ["Pho", "Ramen"]
    ],
    difficile: [
      ["Comté", "Emmental"], ["Bœuf bourguignon", "Blanquette de veau"], ["Cassoulet", "Choucroute"], ["Moules-frites", "Huîtres"], ["Escargots", "Cuisses de grenouille"],
      ["Quiche lorraine", "Tarte flambée"], ["Mille-feuille", "Paris-Brest"], ["Madeleine", "Financier"], ["Foie gras", "Saumon fumé"], ["Champagne", "Crémant"],
      ["Petit Beurre", "Prince"], ["Pain d'épices", "Brioche"], ["Sauce algérienne", "Sauce samouraï"], ["Chouquette", "Profiterole"], ["Pastis", "Rosé"],
      ["Ratatouille", "Piperade"], ["Roquefort", "Bleu d'Auvergne"], ["Aligot", "Truffade"], ["Kouign-amann", "Far breton"]
    ]
  },
  {
    id: "geo",
    label: "Géographie",
    facile: [
      ["Paris", "Marseille"], ["Lyon", "Bordeaux"], ["Nice", "Cannes"], ["Bretagne", "Normandie"], ["Alpes", "Pyrénées"],
      ["Tour Eiffel", "Arc de Triomphe"], ["Disneyland Paris", "Parc Astérix"], ["Belgique", "Suisse"], ["Espagne", "Portugal"], ["Italie", "Grèce"],
      ["Maroc", "Algérie"], ["Japon", "Corée du Sud"], ["New York", "Los Angeles"], ["Londres", "Dublin"], ["Atlantique", "Méditerranée"],
      ["Corse", "Sardaigne"], ["Périphérique", "Autoroute"], ["Toulouse", "Montpellier"]
    ],
    moyen: [
      ["Lille", "Strasbourg"], ["Martinique", "Guadeloupe"], ["Seine", "Loire"], ["Louvre", "Musée d'Orsay"], ["Notre-Dame", "Sacré-Cœur"],
      ["Versailles", "Chambord"], ["Futuroscope", "Puy du Fou"], ["Nantes", "Rennes"], ["Québec", "Montréal"], ["Sénégal", "Côte d'Ivoire"],
      ["Gare du Nord", "Gare de Lyon"], ["Orly", "Roissy"], ["Saint-Tropez", "Monaco"], ["La Réunion", "Île Maurice"], ["Mont-Saint-Michel", "Carcassonne"],
      ["Champs-Élysées", "Montmartre"], ["Manche", "Mer du Nord"], ["Annecy", "Chamonix"]
    ],
    difficile: [
      ["Rhône", "Garonne"], ["Biarritz", "Arcachon"], ["Dune du Pilat", "Falaises d'Étretat"], ["Camargue", "Provence"], ["Calanques", "Gorges du Verdon"],
      ["Tahiti", "Nouvelle-Calédonie"], ["Vosges", "Jura"], ["Massif central", "Morvan"], ["Dordogne", "Lot"], ["Mayotte", "Guyane"],
      ["Le Havre", "Brest"], ["Grenoble", "Clermont-Ferrand"]
    ]
  },
  {
    id: "gaming",
    label: "Jeux vidéo",
    facile: [
      ["Fortnite", "Apex Legends"], ["Minecraft", "Terraria"], ["FIFA", "PES"], ["Call of Duty", "Battlefield"], ["PlayStation", "Xbox"],
      ["Nintendo Switch", "Game Boy"], ["GTA", "Watch Dogs"], ["Sonic", "Mario"], ["Mario Kart", "Crash Team Racing"], ["Tetris", "Candy Crush"],
      ["Les Sims", "Animal Crossing"], ["Among Us", "Fall Guys"], ["Just Dance", "Guitar Hero"], ["Pac-Man", "Space Invaders"], ["Peach", "Zelda"],
      ["Clash Royale", "Brawl Stars"], ["Luigi", "Wario"]
    ],
    moyen: [
      ["Rayman", "Crash Bandicoot"], ["Assassin's Creed", "Prince of Persia"], ["Elden Ring", "Dark Souls"], ["Rocket League", "Trackmania"], ["Wii Sports", "Wii Fit"],
      ["Bowser", "Ganondorf"], ["Lapins Crétins", "Minions"], ["The Witcher", "Skyrim"], ["Donkey Kong", "Diddy Kong"], ["Link", "Kratos"],
      ["God of War", "Devil May Cry"], ["Red Dead Redemption", "Ghost of Tsushima"], ["Resident Evil", "Silent Hill"], ["Street Fighter", "Tekken"], ["Uncharted", "Tomb Raider"],
      ["Master Chief", "Doomguy"], ["Kirby", "Yoshi"], ["Halo", "Destiny"]
    ],
    difficile: [
      ["Dofus", "Wakfu"], ["Clair Obscur : Expedition 33", "Final Fantasy"], ["Hollow Knight", "Celeste"], ["Hades", "Dead Cells"], ["Cuphead", "Shovel Knight"],
      ["Sekiro", "Bloodborne"], ["Baldur's Gate 3", "Divinity"], ["Stardew Valley", "Harvest Moon"], ["Portal", "The Talos Principle"], ["Outer Wilds", "No Man's Sky"],
      ["Undertale", "Deltarune"], ["Metal Gear Solid", "Splinter Cell"], ["Half-Life", "BioShock"]
    ]
  },
  {
    id: "gamer",
    label: "Culture gamer",
    facile: [
      ["Manette", "Clavier"], ["Lag", "Bug"], ["Skin", "Emote"], ["Boss", "PNJ"], ["Checkpoint", "Sauvegarde"],
      ["Twitch", "YouTube Gaming"], ["Steam", "Epic Games"], ["Casque gamer", "Micro"], ["Partie classée", "Partie rapide"], ["Noob", "Pro"]
    ],
    moyen: [
      ["Battle pass", "Loot box"], ["Speedrun", "Tryhard"], ["Karmine Corp", "Team Vitality"], ["Kameto", "Gotaga"], ["Respawn", "Game over"],
      ["DLC", "Mise à jour"], ["Rage quit", "AFK"], ["Headshot", "One shot"], ["Smurf", "Boost"], ["Nerf", "Buff"],
      ["Patch", "Hotfix"], ["Clutch", "Ace"]
    ],
    difficile: [
      ["Meta", "Tier list"], ["Hitbox", "Hurtbox"], ["Frame rate", "Ping"], ["Kiting", "Peel"], ["Snowball", "Comeback"],
      ["Early access", "Bêta fermée"], ["LAN", "Tournoi en ligne"], ["Cheat", "Exploit"], ["Aim assist", "Auto-aim"], ["Grind", "Farm"]
    ]
  },
  {
    id: "valorant",
    label: "Valorant",
    facile: [
      ["Vandal", "Phantom"], ["Sheriff", "Ghost"], ["Spike", "Bombe"], ["Jett", "Neon"], ["Sage", "Skye"],
      ["Omen", "Brimstone"], ["Attaquants", "Défenseurs"], ["Flash", "Smoke"], ["Operator", "Marshal"], ["Couteau", "Classic"]
    ],
    moyen: [
      ["Killjoy", "Cypher"], ["Sova", "Fade"], ["Viper", "Astra"], ["Reyna", "Phoenix"], ["Ascent", "Haven"],
      ["Bind", "Split"], ["Icebox", "Breeze"], ["Spectre", "Stinger"], ["Judge", "Bucky"], ["Plant", "Defuse"],
      ["Eco", "Force buy"], ["Raze", "KAY/O"]
    ],
    difficile: [
      ["Odin", "Ares"], ["Chamber", "Deadlock"], ["Gekko", "Breach"], ["Harbor", "Clove"], ["Yoru", "Iso"],
      ["Lotus", "Pearl"], ["Sunset", "Fracture"], ["Guardian", "Bulldog"], ["Frenzy", "Shorty"], ["Vyse", "Tejo"],
      ["Ultime", "Orbe d'ultime"], ["Abyss", "Corrode"]
    ]
  },
  {
    id: "lol",
    label: "League of Legends",
    facile: [
      ["Jinx", "Vi"], ["Yasuo", "Yone"], ["Garen", "Darius"], ["Teemo", "Heimerdinger"], ["Baron Nashor", "Dragon"],
      ["Nexus", "Inhibiteur"], ["Ahri", "Lux"], ["Top", "Mid"], ["Jungle", "Bot"], ["Pentakill", "Quadrakill"],
      ["Faker", "Caps"], ["Piltover", "Zaun"]
    ],
    moyen: [
      ["Thresh", "Blitzcrank"], ["Master Yi", "Lee Sin"], ["Katarina", "Akali"], ["Ezreal", "Lucian"], ["Miss Fortune", "Caitlyn"],
      ["Nasus", "Renekton"], ["Morgana", "Kayle"], ["Jayce", "Viktor"], ["Châtiment", "Embrasement"], ["Saut éclair", "Fantôme"],
      ["Tourelle", "Sbire"], ["Worlds", "MSI"], ["ARAM", "Faille de l'invocateur"], ["Zed", "Talon"]
    ],
    difficile: [
      ["Sona", "Seraphine"], ["Soraka", "Janna"], ["Amumu", "Nunu"], ["Jhin", "Draven"], ["Kai'Sa", "Xayah"],
      ["Malphite", "Rammus"], ["Héraut de la Faille", "Larves du Néant"], ["Balise de contrôle", "Balise furtive"], ["LEC", "LFL"], ["Riven", "Fiora"],
      ["Mordekaiser", "Sion"], ["Aatrox", "Sett"]
    ]
  },
  {
    id: "overwatch",
    label: "Overwatch",
    facile: [
      ["Tracer", "Genji"], ["Mercy", "Lúcio"], ["Reinhardt", "Winston"], ["Widowmaker", "Hanzo"], ["Tank", "Soutien"],
      ["D.Va", "Zarya"], ["Junkrat", "Roadhog"], ["Escorte", "Contrôle"], ["Reaper", "Soldat : 76"], ["Ultime", "Capacité"]
    ],
    moyen: [
      ["Cassidy", "Ashe"], ["Zenyatta", "Moira"], ["Ana", "Baptiste"], ["Torbjörn", "Bastion"], ["Pharah", "Echo"],
      ["Doomfist", "Wrecking Ball"], ["Sigma", "Orisa"], ["Kiriko", "Brigitte"], ["King's Row", "Route 66"], ["Ilios", "Tour de Lijiang"],
      ["Sombra", "Symmetra"], ["Action de la partie", "Carte de résumé"]
    ],
    difficile: [
      ["Ramattra", "Mauga"], ["Junker Queen", "Hazard"], ["Lifeweaver", "Illari"], ["Juno", "Venture"], ["Sojourn", "Freja"],
      ["Numbani", "Hollywood"], ["Dorado", "Havana"], ["Circuit Royal", "Eichenwalde"], ["Nano-boost", "Transcendance"], ["Talon", "Overwatch"],
      ["Omnics", "Shambali"]
    ]
  },
  {
    id: "deadlock",
    label: "Deadlock",
    facile: [
      ["Haze", "Wraith"], ["Abrams", "Shiv"], ["Âmes", "Expérience"], ["Patron", "Gardien"], ["Lady Geist", "Infernus"],
      ["Tyrolienne", "Ligne de vie"], ["Mélée", "Parade"], ["Arme", "Esprit"]
    ],
    moyen: [
      ["Kelvin", "Dynamo"], ["Bebop", "Lash"], ["Vindicta", "Grey Talon"], ["Viscous", "Mo & Krill"], ["Seven", "Paradox"],
      ["Warden", "McGinnis"], ["Yamato", "Calico"], ["Sanctuaire", "Gardien de base"], ["Rajeunisseur", "Mid-boss"],
      ["Voie jaune", "Voie verte"]
    ],
    difficile: [
      ["Pocket", "Mirage"], ["Holliday", "Sinclair"], ["Urne", "Idole"], ["Marcheur", "Base"],
      ["Refresher", "Extra Charge"], ["Metal Skin", "Unstoppable"], ["Curse", "Knockdown"], ["Headshot Booster", "Monster Rounds"], ["Boundless Spirit", "Mystic Burst"]
    ]
  },
  {
    id: "rivals",
    label: "Marvel Rivals",
    facile: [
      ["Spider-Man", "Peni Parker"], ["Hulk", "Thor"], ["Iron Man", "Star-Lord"], ["Loki", "Hela"], ["Groot", "Rocket Raccoon"],
      ["Avant-garde", "Stratège"], ["Black Widow", "Hawkeye"], ["Captain America", "Winter Soldier"]
    ],
    moyen: [
      ["Luna Snow", "Mantis"], ["Jeff le requin terrestre", "Squirrel Girl"], ["Magik", "Psylocke"], ["Mister Fantastic", "Femme Invisible"], ["Torche Humaine", "La Chose"],
      ["Moon Knight", "Black Panther"], ["Punisher", "Blade"], ["Magneto", "Doctor Strange"], ["Storm", "Scarlet Witch"],
      ["Venom", "Wolverine"], ["Team-up", "Ultime"]
    ],
    difficile: [
      ["Adam Warlock", "Cloak & Dagger"], ["Namor", "Iron Fist"], ["Emma Frost", "Phoenix"], ["Tokyo 2099", "Yggsgard"],
      ["Klyntar", "Wakanda"], ["Chrono-bouclier", "Bulle"], ["Convoi", "Domination"]
    ]
  },
  {
    id: "marvel",
    label: "Marvel",
    facile: [
      ["Iron Man", "Captain America"], ["Thor", "Loki"], ["Spider-Man", "Miles Morales"], ["Wolverine", "Deadpool"], ["Thanos", "Ultron"],
      ["Avengers", "X-Men"], ["Hulk", "La Chose"], ["Black Widow", "Captain Marvel"], ["Ant-Man", "La Guêpe"], ["Mjolnir", "Bouclier de Captain America"]
    ],
    moyen: [
      ["Doctor Strange", "Wanda"], ["Vision", "Jarvis"], ["Wakanda", "Asgard"], ["Vibranium", "Adamantium"], ["Pierres d'Infinité", "Tesseract"],
      ["Bucky", "Falcon"], ["Nick Fury", "Phil Coulson"], ["S.H.I.E.L.D.", "Hydra"], ["Professeur X", "Magnéto"], ["Venom", "Carnage"],
      ["Bouffon vert", "Docteur Octopus"], ["Gardiens de la Galaxie", "Les 4 Fantastiques"]
    ],
    difficile: [
      ["Stan Lee", "Jack Kirby"], ["Kang", "Dormammu"], ["Galactus", "Silver Surfer"], ["Cyclope", "Jean Grey"], ["Mysterio", "Vautour"],
      ["Gant de l'infini", "Stormbreaker"], ["Daredevil", "Punisher"], ["Luke Cage", "Iron Fist"], ["Ego", "Le Grand Maître"], ["Hawkeye", "Kate Bishop"]
    ]
  },
  {
    id: "dc",
    label: "DC Comics",
    facile: [
      ["Batman", "Superman"], ["Joker", "Harley Quinn"], ["Wonder Woman", "Supergirl"], ["Flash", "Green Lantern"], ["Robin", "Batgirl"],
      ["Gotham", "Metropolis"], ["Aquaman", "Cyborg"], ["Batmobile", "Batcave"]
    ],
    moyen: [
      ["Lex Luthor", "Le Pingouin"], ["Catwoman", "Poison Ivy"], ["Le Sphinx", "L'Épouvantail"], ["Alfred", "Commissaire Gordon"], ["Kryptonite", "Lasso de vérité"],
      ["Suicide Squad", "Justice League"], ["Shazam", "Black Adam"], ["Bane", "Double-Face"], ["Nightwing", "Red Hood"], ["Teen Titans", "Doom Patrol"]
    ],
    difficile: [
      ["Darkseid", "Brainiac"], ["Arkham", "Blackgate"], ["Lois Lane", "Vicki Vale"], ["Martian Manhunter", "Green Arrow"], ["Deathstroke", "Deadshot"],
      ["Zatanna", "John Constantine"], ["Ra's al Ghul", "Talia al Ghul"], ["Krypton", "Themyscira"]
    ]
  },
  {
    id: "comics",
    label: "Comics",
    facile: [
      ["Marvel", "DC"], ["Super-héros", "Super-vilain"], ["Cape", "Masque"], ["Iron Man", "Batman"], ["Joker", "Bouffon vert"],
      ["Flash", "Quicksilver"], ["Bulle", "Case"], ["Identité secrète", "Costume"]
    ],
    moyen: [
      ["Aquaman", "Namor"], ["Deathstroke", "Deadpool"], ["Green Arrow", "Hawkeye"], ["Darkseid", "Thanos"], ["Wonder Woman", "Captain Marvel"],
      ["Superman", "Homelander"], ["Multivers", "Univers parallèle"], ["Crossover", "Spin-off"], ["The Boys", "Invincible"], ["Reboot", "Origin story"]
    ],
    difficile: [
      ["Watchmen", "V pour Vendetta"], ["Spawn", "Hellboy"], ["The Walking Dead", "Saga"], ["Docteur Fate", "Doctor Strange"], ["Kick-Ass", "Scott Pilgrim"],
      ["Image Comics", "Dark Horse"], ["Frank Miller", "Alan Moore"], ["Sin City", "300"]
    ]
  },
  {
    id: "pokemon",
    label: "Pokémon",
    facile: [
      ["Pikachu", "Évoli"], ["Salamèche", "Carapuce"], ["Mewtwo", "Mew"], ["Sacha", "Pierre"], ["Poké Ball", "Super Ball"],
      ["Ronflex", "Rondoudou"], ["Magicarpe", "Léviator"], ["Team Rocket", "Team Magma"], ["Pokémon Go", "Pokémon Rouge"], ["Dracaufeu", "Dracolosse"]
    ],
    moyen: [
      ["Ectoplasma", "Spectrum"], ["Lucario", "Amphinobi"], ["Ho-Oh", "Lugia"], ["Badge", "Arène"], ["Métamorph", "Mimiqui"],
      ["Kanto", "Johto"], ["Professeur Chen", "Professeur Orme"], ["Rattata", "Roucool"], ["Pokédex", "Centre Pokémon"], ["Jessie", "James"],
      ["Bulbizarre", "Germignon"]
    ],
    difficile: [
      ["Artikodin", "Électhor"], ["Rayquaza", "Groudon"], ["Méga-évolution", "Gigamax"], ["Talent", "Capacité"], ["Shiny", "Légendaire"],
      ["Kyogre", "Palkia"], ["Lokhlass", "Aquali"], ["Zarbi", "Cryptéro"]
    ]
  },
  {
    id: "starwars",
    label: "Star Wars",
    facile: [
      ["Dark Vador", "Kylo Ren"], ["Luke", "Anakin"], ["Han Solo", "Chewbacca"], ["R2-D2", "C-3PO"], ["Jedi", "Sith"],
      ["Sabre laser", "Blaster"], ["Princesse Leia", "Padmé"], ["Yoda", "Obi-Wan"], ["Stormtrooper", "Clone"]
    ],
    moyen: [
      ["Étoile de la Mort", "Destroyer stellaire"], ["Faucon Millenium", "X-Wing"], ["Palpatine", "Comte Dooku"], ["Tatooine", "Jakku"], ["Boba Fett", "Jango Fett"],
      ["Grogu", "BB-8"], ["Ewok", "Jawa"], ["Rey", "Finn"], ["The Mandalorian", "Andor"], ["La Force", "Le Côté obscur"]
    ],
    difficile: [
      ["Hoth", "Endor"], ["Lando", "Poe Dameron"], ["Jabba", "Watto"], ["AT-AT", "AT-ST"], ["Dark Maul", "Grand Inquisiteur"],
      ["Ahsoka", "Asajj Ventress"], ["Mustafar", "Coruscant"], ["Mace Windu", "Qui-Gon Jinn"]
    ]
  },
  {
    id: "anime",
    label: "Animé & manga",
    facile: [
      ["Naruto", "Sasuke"], ["Goku", "Vegeta"], ["One Piece", "Fairy Tail"], ["Luffy", "Ace"], ["Zoro", "Sanji"],
      ["L'Attaque des Titans", "Demon Slayer"], ["Death Note", "Code Geass"], ["Le Voyage de Chihiro", "Princesse Mononoké"], ["Totoro", "Ponyo"], ["Kamehameha", "Rasengan"],
      ["Manga", "Webtoon"], ["Doraemon", "Hamtaro"]
    ],
    moyen: [
      ["Les Chevaliers du Zodiaque", "Dragon Ball Z"], ["Olive et Tom", "Inazuma Eleven"], ["Sailor Moon", "Card Captor Sakura"], ["Jujutsu Kaisen", "Chainsaw Man"], ["Gojo", "Sukuna"],
      ["My Hero Academia", "One Punch Man"], ["Kakashi", "Itachi"], ["Sharingan", "Byakugan"], ["Blue Lock", "Haikyuu"], ["Solo Leveling", "Tower of God"],
      ["Freezer", "Cell"], ["Eren", "Livaï"], ["Tanjiro", "Zenitsu"], ["Shenron", "Les Dragon Balls"], ["Nami", "Robin"]
    ],
    difficile: [
      ["Nicky Larson", "Cobra"], ["Hunter x Hunter", "Yu Yu Hakusho"], ["Gon", "Kirua"], ["Bleach", "Soul Eater"], ["Fullmetal Alchemist", "Fire Force"],
      ["Slam Dunk", "Kuroko no Basket"], ["Albator", "Goldorak"], ["Les Mystérieuses Cités d'or", "Ulysse 31"], ["Shonen", "Seinen"], ["Crunchyroll", "ADN"],
      ["Japan Expo", "Paris Games Week"], ["Spy x Family", "Kaguya-sama"], ["Light Yagami", "Lelouch"], ["Club Dorothée", "Récré A2"], ["Ken le Survivant", "Jojo's Bizarre Adventure"]
    ]
  },
  {
    id: "tech",
    label: "Technologie",
    facile: [
      ["iPhone", "Samsung"], ["Android", "iOS"], ["Windows", "macOS"], ["Clé USB", "Disque dur"], ["Bluetooth", "Wi-Fi"],
      ["Apple", "Microsoft"], ["Google", "ChatGPT"], ["Imprimante", "Scanner"], ["Clavier", "Souris"], ["Écran", "Projecteur"]
    ],
    moyen: [
      ["SSD", "HDD"], ["RAM", "Processeur"], ["Carte graphique", "Carte mère"], ["Fibre", "ADSL"], ["Drone", "Robot"],
      ["Elon Musk", "Mark Zuckerberg"], ["Bill Gates", "Steve Jobs"], ["Nvidia", "AMD"], ["Siri", "Alexa"], ["Cloud", "Serveur"],
      ["Mot de passe", "Code PIN"], ["Virus", "Piratage"]
    ],
    difficile: [
      ["Linux", "Unix"], ["Python", "JavaScript"], ["HTML", "CSS"], ["Bitcoin", "Ethereum"], ["Imprimante 3D", "Découpe laser"],
      ["Réalité virtuelle", "Réalité augmentée"], ["Open source", "Freeware"], ["Pare-feu", "Antivirus"], ["Raspberry Pi", "Arduino"], ["Algorithme", "Intelligence artificielle"]
    ]
  },
  {
    id: "histoire",
    label: "Histoire",
    facile: [
      ["Napoléon", "Louis XIV"], ["Jeanne d'Arc", "Marie-Antoinette"], ["Moyen Âge", "Renaissance"], ["Château fort", "Cathédrale"], ["Chevalier", "Mousquetaire"],
      ["Pirate", "Corsaire"], ["Roi", "Empereur"], ["Pharaon", "Momie"], ["Viking", "Gaulois"], ["Dinosaure", "Mammouth"],
      ["Pyramides", "Colisée"], ["Samouraï", "Ninja"]
    ],
    moyen: [
      ["Charlemagne", "Clovis"], ["De Gaulle", "Mitterrand"], ["Révolution française", "Mai 68"], ["Égypte antique", "Grèce antique"], ["Jules César", "Vercingétorix"],
      ["Première Guerre mondiale", "Seconde Guerre mondiale"], ["Mur de Berlin", "Rideau de fer"], ["Guillotine", "Bastille"], ["Christophe Colomb", "Magellan"], ["Titanic", "Hindenburg"],
      ["Cléopâtre", "Néfertiti"], ["Spartiate", "Gladiateur"], ["Lascaux", "Pompéi"]
    ],
    difficile: [
      ["Richelieu", "Mazarin"], ["Henri IV", "François Ier"], ["Clemenceau", "Jaurès"], ["Austerlitz", "Waterloo"], ["Traité de Versailles", "Congrès de Vienne"],
      ["Hannibal", "Alexandre le Grand"], ["Gengis Khan", "Attila"], ["Croisades", "Guerre de Cent Ans"], ["Louis XVI", "Robespierre"], ["Débarquement", "Armistice"]
    ]
  },
  {
    id: "mytho",
    label: "Mythologie",
    facile: [
      ["Zeus", "Poséidon"], ["Hercule", "Achille"], ["Méduse", "Minotaure"], ["Thor", "Odin"], ["Sirène", "Licorne"],
      ["Dragon", "Phénix"], ["Pégase", "Centaure"], ["Cyclope", "Géant"]
    ],
    moyen: [
      ["Hadès", "Anubis"], ["Persée", "Thésée"], ["Ulysse", "Jason"], ["Aphrodite", "Athéna"], ["Mjolnir", "Trident"],
      ["Valhalla", "Olympe"], ["Cerbère", "Hydre"], ["Loki", "Hermès"], ["Ra", "Osiris"]
    ],
    difficile: [
      ["Prométhée", "Icare"], ["Fenrir", "Jörmungand"], ["Ragnarök", "Apocalypse"], ["Valkyrie", "Amazone"], ["Sphinx", "Griffon"],
      ["Achéron", "Styx"], ["Héphaïstos", "Arès"], ["Freyja", "Frigg"]
    ]
  },
  {
    id: "ecran",
    label: "Ciné, séries & télé",
    facile: [
      ["Astérix", "Obélix"], ["Les Visiteurs", "OSS 117"], ["Bienvenue chez les Ch'tis", "Les Tuche"], ["Intouchables", "Le Dîner de cons"], ["Lupin", "La Casa de Papel"],
      ["Taxi", "Fast and Furious"], ["Louis de Funès", "Bourvil"], ["Jean Dujardin", "Omar Sy"], ["Koh-Lanta", "Fort Boyard"], ["Tintin", "Spirou"],
      ["Oggy et les cafards", "Zig et Sharko"], ["Miraculous", "Totally Spies"]
    ],
    moyen: [
      ["Kaamelott", "Caméra Café"], ["Plus belle la vie", "Demain nous appartient"], ["Les Bronzés", "Camping"], ["Kad Merad", "Dany Boon"], ["Gad Elmaleh", "Jamel Debbouze"],
      ["Le Petit Nicolas", "L'Élève Ducobu"], ["Code Lyoko", "Galactik Football"], ["Gaston Lagaffe", "Boule et Bill"], ["Lucky Luke", "Les Schtroumpfs"], ["Les Marseillais", "Les Anges"],
      ["Qui veut gagner des millions", "Le Maillon faible"], ["N'oubliez pas les paroles", "The Voice"], ["Top Chef", "Cauchemar en cuisine"], ["Titeuf", "Le Petit Spirou"], ["Kev Adams", "Ahmed Sylla"]
    ],
    difficile: [
      ["Dix pour cent", "Validé"], ["Le Grand Bleu", "Le Cinquième Élément"], ["La Haine", "Banlieue 13"], ["Scènes de ménages", "Fais pas ci, fais pas ça"], ["Joséphine ange gardien", "Camping Paradis"],
      ["Questions pour un champion", "Des chiffres et des lettres"], ["TPMP", "Quotidien"], ["Léa Seydoux", "Marion Cotillard"], ["Les Choristes", "La Famille Bélier"], ["Mortel", "Marianne"],
      ["Le Bureau des légendes", "Engrenages"]
    ]
  },
  {
    id: "musique",
    label: "Musique FR",
    facile: [
      ["Jul", "Naps"], ["Booba", "Kaaris"], ["Aya Nakamura", "Angèle"], ["Stromae", "Orelsan"], ["Johnny Hallyday", "Michel Sardou"],
      ["Daft Punk", "David Guetta"], ["Céline Dion", "Mylène Farmer"], ["Gims", "Soprano"], ["Deezer", "Spotify"], ["Fête de la musique", "Eurovision"],
      ["Rap", "Slam"]
    ],
    moyen: [
      ["Ninho", "Gazo"], ["Nekfeu", "Lomepal"], ["Édith Piaf", "Dalida"], ["Indochine", "Téléphone"], ["IAM", "NTM"],
      ["Vianney", "Kendji Girac"], ["Zaz", "Louane"], ["SCH", "Damso"], ["PNL", "Sexion d'Assaut"], ["Les Enfoirés", "Star Academy"],
      ["Bigflo et Oli", "Vald"], ["Accordéon", "Harmonica"], ["Dadju", "Tayc"]
    ],
    difficile: [
      ["Serge Gainsbourg", "Jacques Brel"], ["MC Solaar", "Oxmo Puccino"], ["Clara Luciani", "Juliette Armanet"], ["Hamza", "Tiakola"], ["Solidays", "Vieilles Charrues"],
      ["Christophe Maé", "Calogero"], ["Francis Cabrel", "Jean-Jacques Goldman"], ["Renaud", "Alain Souchon"], ["Werenoi", "Niska"], ["Diam's", "Keny Arkana"],
      ["Rohff", "La Fouine"], ["Charles Aznavour", "Jacques Dutronc"], ["Zouk", "Kompa"]
    ]
  },
  {
    id: "sport",
    label: "Sport",
    facile: [
      ["PSG", "OM"], ["Mbappé", "Griezmann"], ["Zidane", "Platini"], ["Roland-Garros", "Wimbledon"], ["Rugby", "Football américain"],
      ["Carton jaune", "Carton rouge"], ["Penalty", "Coup franc"], ["Ski", "Snowboard"], ["Surf", "Skate"], ["Judo", "Karaté"],
      ["Boxe", "MMA"], ["Ping-pong", "Badminton"], ["Basket", "Handball"]
    ],
    moyen: [
      ["Benzema", "Giroud"], ["Ligue 1", "Premier League"], ["Tour de France", "Giro"], ["Teddy Riner", "David Douillet"], ["Tony Parker", "Victor Wembanyama"],
      ["Antoine Dupont", "Romain Ntamack"], ["Pétanque", "Mölkky"], ["Léon Marchand", "Florent Manaudou"], ["Stade de France", "Parc des Princes"], ["Ballon d'Or", "Soulier d'or"],
      ["Formule 1", "MotoGP"], ["Marathon", "Semi-marathon"], ["Musculation", "CrossFit"], ["Yoga", "Pilates"], ["Thierry Henry", "Didier Drogba"]
    ],
    difficile: [
      ["Tournoi des Six Nations", "Coupe du monde de rugby"], ["Volley", "Water-polo"], ["Ciryl Gane", "Francis Ngannou"], ["Pierre Gasly", "Esteban Ocon"], ["Rallye", "Karting"],
      ["OL", "ASSE"], ["Vélodrome", "Geoffroy-Guichard"], ["Coupe du monde 98", "Coupe du monde 2018"], ["Escalade", "Accrobranche"]
    ]
  },
  {
    id: "internet",
    label: "Internet & réseaux",
    facile: [
      ["Mème", "GIF"], ["Story", "Réel"], ["Like", "Partage"], ["Selfie", "Photo de groupe"], ["Emoji", "Sticker"],
      ["Influenceur", "Streamer"], ["Live", "Replay"], ["Squeezie", "Inoxtag"], ["Google", "Bing"], ["Abonné", "Ami"]
    ],
    moyen: [
      ["Hashtag", "Arobase"], ["Bot", "Troll"], ["Spam", "Pub"], ["Notification", "Message vocal"], ["Commentaire", "Avis"],
      ["Discord", "Messenger"], ["Groupe WhatsApp", "Conversation privée"], ["Fake news", "Rumeur"], ["Buzz", "Bad buzz"], ["Unboxing", "Tuto"],
      ["ZeratoR", "Ponce"], ["Z Event", "Téléthon"], ["Michou", "Mastu"]
    ],
    difficile: [
      ["Cyprien", "Norman"], ["GP Explorer", "Speedons"], ["Mister V", "Jhon Rachid"], ["Wikipédia", "Doctissimo"], ["Skyblog", "MSN"],
      ["Minitel", "Fax"], ["Tamagotchi", "Furby"], ["Tecktonik", "Mannequin challenge"], ["Captcha", "Cookies"], ["Placement de produit", "Code promo"]
    ]
  },
  {
    id: "culture",
    label: "Culture & arts",
    facile: [
      ["Mozart", "Beethoven"], ["Père Noël", "Petite souris"], ["Picasso", "Van Gogh"], ["La Joconde", "La Vénus de Milo"], ["Musée", "Exposition"],
      ["Opéra", "Théâtre"], ["14 juillet", "Nouvel An"], ["TGV", "TER"], ["Renault", "Peugeot"], ["Le Petit Prince", "Les Misérables"]
    ],
    moyen: [
      ["Victor Hugo", "Émile Zola"], ["Molière", "Racine"], ["Thomas Pesquet", "Neil Armstrong"], ["Philippe Etchebest", "Cyril Lignac"], ["Coco Chanel", "Yves Saint Laurent"],
      ["Louis Vuitton", "Hermès"], ["2CV", "4L"], ["SNCF", "RATP"], ["Ouigo", "BlaBlaCar"], ["Jules Verne", "Alexandre Dumas"],
      ["La Fontaine", "Charles Perrault"], ["Marie Curie", "Simone Veil"]
    ],
    difficile: [
      ["Coluche", "Pierre Desproges"], ["Brigitte Bardot", "Catherine Deneuve"], ["Monet", "Renoir"], ["Rodin", "Camille Claudel"], ["Baudelaire", "Rimbaud"],
      ["Camus", "Sartre"], ["Matisse", "Cézanne"], ["Debussy", "Ravel"]
    ]
  }
];
