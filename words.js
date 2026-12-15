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
      ["Corse", "Sardaigne"], ["Périphérique", "Autoroute"], ["Toulouse", "Montpellier"], ["Berlin", "Amsterdam"], ["Australie", "Nouvelle-Zélande"]
    ],
    moyen: [
      ["Lille", "Strasbourg"], ["Martinique", "Guadeloupe"], ["Seine", "Loire"], ["Louvre", "Musée d'Orsay"], ["Notre-Dame", "Sacré-Cœur"],
      ["Versailles", "Chambord"], ["Futuroscope", "Puy du Fou"], ["Nantes", "Rennes"], ["Québec", "Montréal"], ["Sénégal", "Côte d'Ivoire"],
      ["Gare du Nord", "Gare de Lyon"], ["Orly", "Roissy"], ["Saint-Tropez", "Monaco"], ["La Réunion", "Île Maurice"], ["Mont-Saint-Michel", "Carcassonne"],
      ["Champs-Élysées", "Montmartre"], ["Manche", "Mer du Nord"], ["Annecy", "Chamonix"], ["Bruxelles", "Genève"], ["Égypte", "Tunisie"]
    ],
    difficile: [
      ["Rhône", "Garonne"], ["Biarritz", "Arcachon"], ["Dune du Pilat", "Falaises d'Étretat"], ["Camargue", "Provence"], ["Calanques", "Gorges du Verdon"],
      ["Tahiti", "Nouvelle-Calédonie"], ["Vosges", "Jura"], ["Massif central", "Morvan"], ["Dordogne", "Lot"], ["Mayotte", "Guyane"],
      ["Le Havre", "Brest"], ["Grenoble", "Clermont-Ferrand"], ["Bordeaux (vin)", "Bourgogne"]
    ]
  },
  {
    id: "gaming",
    label: "Jeux vidéo",
    facile: [
      ["Fortnite", "Apex Legends"], ["Minecraft", "Terraria"], ["FIFA", "PES"], ["Call of Duty", "Battlefield"], ["PlayStation", "Xbox"],
      ["Nintendo Switch", "Game Boy"], ["GTA", "Watch Dogs"], ["Sonic", "Mario"], ["Mario Kart", "Crash Team Racing"], ["Tetris", "Candy Crush"],
      ["Les Sims", "Animal Crossing"], ["Among Us", "Fall Guys"], ["Just Dance", "Guitar Hero"], ["Pac-Man", "Space Invaders"], ["Peach", "Zelda"],
      ["Clash Royale", "Brawl Stars"], ["Luigi", "Wario"], ["Super Mario Bros", "Super Mario 64"], ["Smash Bros", "Mario Party"]
    ],
    moyen: [
      ["Rayman", "Crash Bandicoot"], ["Assassin's Creed", "Prince of Persia"], ["Elden Ring", "Dark Souls"], ["Rocket League", "Trackmania"], ["Wii Sports", "Wii Fit"],
      ["Bowser", "Ganondorf"], ["Lapins Crétins", "Minions"], ["The Witcher", "Skyrim"], ["Donkey Kong", "Diddy Kong"], ["Link", "Kratos"],
      ["God of War", "Devil May Cry"], ["Red Dead Redemption", "Ghost of Tsushima"], ["Resident Evil", "Silent Hill"], ["Street Fighter", "Tekken"], ["Uncharted", "Tomb Raider"],
      ["Master Chief", "Doomguy"], ["Kirby", "Yoshi"], ["Halo", "Destiny"], ["Overcooked", "It Takes Two"], ["Valheim", "Rust"]
    ],
    difficile: [
      ["Dofus", "Wakfu"], ["Clair Obscur : Expedition 33", "Final Fantasy"], ["Hollow Knight", "Celeste"], ["Hades", "Dead Cells"], ["Cuphead", "Shovel Knight"],
      ["Sekiro", "Bloodborne"], ["Baldur's Gate 3", "Divinity"], ["Stardew Valley", "Harvest Moon"], ["Portal", "The Talos Principle"], ["Outer Wilds", "No Man's Sky"],
      ["Undertale", "Deltarune"], ["Metal Gear Solid", "Splinter Cell"], ["Half-Life", "BioShock"], ["Factorio", "Satisfactory"]
    ]
  },
  {
    id: "dofus",
    label: "Dofus",
    facile: [
      ["Iop", "Crâ"], ["Eniripsa", "Sadida"], ["Sacrieur", "Féca"], ["Sram", "Roublard"], ["Enutrof", "Ecaflip"],
      ["Pandawa", "Osamodas"], ["Bouftou", "Tofu"], ["Kamas", "Ogrines"], ["Zaap", "Zaapi"], ["Astrub", "Incarnam"],
      ["Bonta", "Brâkmar"], ["Dragodinde", "Muldo"], ["Dofus Émeraude", "Dofus Pourpre"], ["Donjon", "Quête"], ["Coiffe Bouftou", "Cape Bouftou"],
      ["Larve", "Arakne"], ["Piou", "Moskito"], ["Wakfu", "Dofus"]
    ],
    moyen: [
      ["Xélor", "Eliotrope"], ["Zobal", "Steamer"], ["Huppermage", "Ouginak"], ["Forgelance", "Iop"], ["Bûcheron", "Paysan"],
      ["Mineur", "Alchimiste"], ["Forgeron", "Sculpteur"], ["Tailleur", "Cordonnier"], ["Bijoutier", "Façonneur"], ["Pêcheur", "Chasseur"],
      ["Frigost", "Otomaï"], ["Pandala", "Cania"], ["Havre-sac", "Maison"], ["Percepteur", "Prisme"], ["Kolizéum", "Défi"],
      ["Bouftou Royal", "Tofu Royal"], ["Craqueleur", "Abraknyde"], ["Gelée Bleue", "Gelée Fraise"], ["Almanax", "Dopeul"], ["Familier", "Montilier"]
    ],
    difficile: [
      ["Comte Harebourg", "Dark Vlad"], ["Kralamoure Géant", "Tynril"], ["Wa Wabbit", "Moon"], ["Ogrest", "Goultard"], ["Bworker", "Shin Larve"],
      ["Dofus Ocre", "Dofus Vulbis"], ["Dofus Turquoise", "Dofus Cawotte"], ["Gelano", "Solomonk"], ["Île de Moon", "Île des Wabbits"], ["Chêne Mou", "Abraknyde Ancestral"],
      ["Forgemagie", "Exo"], ["Rune", "Pierre d'âme"], ["Mansot Royal", "Kimbo"], ["Koulosse", "Minotoror"]
    ]
  },
  {
    id: "gamer",
    label: "Culture gamer",
    facile: [
      ["Manette", "Clavier"], ["Lag", "Bug"], ["Skin", "Emote"], ["Boss", "PNJ"], ["Checkpoint", "Sauvegarde"],
      ["Twitch", "YouTube Gaming"], ["Steam", "Epic Games"], ["Casque gamer", "Micro"], ["Partie classée", "Partie rapide"], ["Noob", "Pro"],
      ["Écran de chargement", "Cinématique"], ["Mode histoire", "Multijoueur"], ["Joystick", "Gâchette"], ["Console", "PC gamer"], ["Écran partagé", "Coop en ligne"],
      ["Barre de vie", "Barre d'endurance"], ["Tuto", "Niveau 1"]
    ],
    moyen: [
      ["Battle pass", "Loot box"], ["Speedrun", "Tryhard"], ["Karmine Corp", "Team Vitality"], ["Kameto", "Gotaga"], ["Respawn", "Game over"],
      ["DLC", "Mise à jour"], ["Rage quit", "AFK"], ["Headshot", "One shot"], ["Smurf", "Boost"], ["Nerf", "Buff"],
      ["Patch", "Hotfix"], ["Clutch", "Ace"], ["Spawn kill", "Camping"], ["GG", "EZ"], ["Carry", "Feed"],
      ["Main", "Pick"], ["Lobby", "Matchmaking"], ["Easter egg", "Glitch"], ["Monde ouvert", "Couloir"], ["Succès", "Trophée"],
      ["Streamer", "Caster"]
    ],
    difficile: [
      ["Meta", "Tier list"], ["Hitbox", "Hurtbox"], ["Frame rate", "Ping"], ["Kiting", "Peel"], ["Snowball", "Comeback"],
      ["Early access", "Bêta fermée"], ["LAN", "Tournoi en ligne"], ["Cheat", "Exploit"], ["Aim assist", "Auto-aim"], ["Grind", "Farm"],
      ["Frame perfect", "Input lag"], ["Netcode", "Tickrate"], ["RNG", "Seed"], ["Cooldown", "Temps d'incantation"], ["Hitscan", "Projectile"],
      ["Min-max", "Build"], ["Metroidvania", "Soulslike"], ["MMO", "MOBA"], ["Roguelike", "Sandbox"]
    ]
  },
  {
    id: "valorant",
    label: "Valorant",
    facile: [
      ["Vandal", "Phantom"], ["Sheriff", "Ghost"], ["Spike", "Bombe"], ["Jett", "Neon"], ["Sage", "Skye"],
      ["Omen", "Brimstone"], ["Attaquants", "Défenseurs"], ["Flash", "Smoke"], ["Operator", "Marshal"], ["Couteau", "Classic"],
      ["Radiant", "Immortel"], ["Ace", "Clutch"], ["Jett", "Reyna"], ["Viper", "Omen"], ["Headshot", "Bodyshot"]
    ],
    moyen: [
      ["Killjoy", "Cypher"], ["Sova", "Fade"], ["Viper", "Astra"], ["Reyna", "Phoenix"], ["Ascent", "Haven"],
      ["Bind", "Split"], ["Icebox", "Breeze"], ["Spectre", "Stinger"], ["Judge", "Bucky"], ["Plant", "Defuse"],
      ["Eco", "Force buy"], ["Raze", "KAY/O"], ["Retake", "Rotate"], ["Lurk", "Entry"], ["Wallbang", "One-tap"],
      ["Full buy", "Bonus round"], ["Duelliste", "Contrôleur"], ["Haven", "Lotus"], ["VCT", "Champions"], ["Killjoy", "Vyse"],
      ["Sova", "KAY/O"]
    ],
    difficile: [
      ["Odin", "Ares"], ["Chamber", "Deadlock"], ["Gekko", "Breach"], ["Harbor", "Clove"], ["Yoru", "Iso"],
      ["Lotus", "Pearl"], ["Sunset", "Fracture"], ["Guardian", "Bulldog"], ["Frenzy", "Shorty"], ["Vyse", "Tejo"],
      ["Sentinelle", "Initiateur"], ["Abyss", "Corrode"], ["Waylay", "Neon"], ["Tejo", "Breach"], ["Pearl", "Split"],
      ["Stinger", "Frenzy"], ["Ghost", "Classic"], ["Peek", "Jiggle peek"], ["Masters", "Lock//In"], ["Ascent", "Sunset"]
    ]
  },
  {
    id: "lol",
    label: "League of Legends",
    facile: [
      ["Jinx", "Vi"], ["Yasuo", "Yone"], ["Garen", "Darius"], ["Teemo", "Heimerdinger"], ["Baron Nashor", "Dragon"],
      ["Nexus", "Inhibiteur"], ["Ahri", "Lux"], ["Top", "Mid"], ["Jungle", "Bot"], ["Pentakill", "Quadrakill"],
      ["Faker", "Caps"], ["Piltover", "Zaun"], ["Ashe", "Sivir"], ["Annie", "Brand"], ["Ryze", "Veigar"],
      ["Nidalee", "Neeko"]
    ],
    moyen: [
      ["Thresh", "Blitzcrank"], ["Master Yi", "Lee Sin"], ["Katarina", "Akali"], ["Ezreal", "Lucian"], ["Miss Fortune", "Caitlyn"],
      ["Nasus", "Renekton"], ["Morgana", "Kayle"], ["Jayce", "Viktor"], ["Châtiment", "Embrasement"], ["Saut éclair", "Fantôme"],
      ["Tourelle", "Sbire"], ["Worlds", "MSI"], ["ARAM", "Faille de l'invocateur"], ["Zed", "Talon"], ["Rengar", "Kha'Zix"],
      ["Ekko", "Zilean"], ["Vayne", "Kog'Maw"], ["Graves", "Kindred"], ["Lulu", "Poppy"], ["Ornn", "Volibear"],
      ["G2", "Fnatic"]
    ],
    difficile: [
      ["Sona", "Seraphine"], ["Soraka", "Janna"], ["Amumu", "Nunu"], ["Jhin", "Draven"], ["Kai'Sa", "Xayah"],
      ["Malphite", "Rammus"], ["Héraut de la Faille", "Larves du Néant"], ["Balise de contrôle", "Balise furtive"], ["LEC", "LFL"], ["Riven", "Fiora"],
      ["Mordekaiser", "Sion"], ["Aatrox", "Sett"], ["Aurelion Sol", "Bel'Veth"], ["Tank", "Bruiser"], ["Ward", "Trinket"],
      ["Gank", "Roam"], ["Split push", "Teamfight"], ["Faille de l'invocateur", "Abîme hurlant"], ["T1", "Gen.G"]
    ]
  },
  {
    id: "overwatch",
    label: "Overwatch",
    facile: [
      ["Tracer", "Genji"], ["Mercy", "Lúcio"], ["Reinhardt", "Winston"], ["Widowmaker", "Hanzo"], ["Tank", "Soutien"],
      ["D.Va", "Zarya"], ["Junkrat", "Roadhog"], ["Escorte", "Contrôle"], ["Reaper", "Soldat : 76"], ["Payload", "Point à capturer"],
      ["Mercy", "Ana"], ["Genji", "Hanzo"], ["Tracer", "Sombra"], ["Reinhardt", "Brigitte"], ["Winston", "D.Va"],
      ["Widowmaker", "Ashe"]
    ],
    moyen: [
      ["Cassidy", "Ashe"], ["Zenyatta", "Moira"], ["Ana", "Baptiste"], ["Torbjörn", "Bastion"], ["Pharah", "Echo"],
      ["Doomfist", "Wrecking Ball"], ["Sigma", "Orisa"], ["Kiriko", "Brigitte"], ["King's Row", "Route 66"], ["Ilios", "Tour de Lijiang"],
      ["Sombra", "Symmetra"], ["Rialto", "Junkertown"], ["Hanamura", "Temple d'Anubis"], ["Paris", "Volskaya"], ["Lúcio", "Juno"],
      ["Torbjörn", "Symmetra"], ["Push", "Flashpoint"], ["Partie rapide", "Compétitif"], ["Moira", "Reaper"], ["Watchpoint : Gibraltar", "Route 66"]
    ],
    difficile: [
      ["Ramattra", "Mauga"], ["Junker Queen", "Hazard"], ["Lifeweaver", "Illari"], ["Juno", "Venture"], ["Sojourn", "Freja"],
      ["Numbani", "Hollywood"], ["Dorado", "Havana"], ["Circuit Royal", "Eichenwalde"], ["Nano-boost", "Transcendance"], ["Talon", "Overwatch"],
      ["Busan", "Népal"], ["Esperança", "Colosseo"], ["Samoa", "Oasis"], ["Blizzard World", "Midtown"], ["Overwatch 1", "Overwatch 2"],
      ["Doomfist", "Mauga"], ["Zenyatta", "Ramattra"]
    ]
  },
  {
    id: "deadlock",
    label: "Deadlock",
    facile: [
      ["Haze", "Wraith"], ["Abrams", "Shiv"], ["Patron", "Walker"], ["Lady Geist", "Infernus"], ["Zipline", "Dash"],
      ["Melee", "Parry"], ["Items arme", "Items esprit"], ["Seven", "Vindicta"], ["Mirage", "Haze"], ["Viscous", "Bebop"],
      ["Paradox", "Pocket"], ["Warden", "Lash"], ["Valve", "Steam"]
    ],
    moyen: [
      ["Kelvin", "Dynamo"], ["Bebop", "Lash"], ["Vindicta", "Grey Talon"], ["Viscous", "Mo & Krill"], ["Seven", "Paradox"],
      ["Warden", "McGinnis"], ["Yamato", "Calico"], ["Shrine", "Base Guardian"], ["Rejuvenator", "Mid-boss"], ["Lane jaune", "Lane verte"],
      ["Extra Health", "Extra Stamina"], ["Healing Rite", "Restorative Shot"], ["Sprint Boots", "Fleetfoot"], ["Kinetic Dash", "Warp Stone"], ["Bullet Lifesteal", "Spirit Lifesteal"],
      ["Mystic Reach", "Mystic Shot"], ["Debuff Remover", "Divine Barrier"], ["Return Fire", "Rescue Beam"], ["Rapid Rounds", "High-Velocity Mag"], ["Extra Spirit", "Extra Regen"]
    ],
    difficile: [
      ["Pocket", "Mirage"], ["Holliday", "Sinclair"], ["Urn", "Idol"], ["Refresher", "Extra Charge"], ["Metal Skin", "Unstoppable"],
      ["Curse", "Knockdown"], ["Headshot Booster", "Monster Rounds"], ["Boundless Spirit", "Mystic Burst"], ["Silence Glyph", "Slowing Hex"], ["Toxic Bullets", "Tesla Bullets"],
      ["Ethereal Shift", "Colossus"], ["Leech", "Siphon Bullets"], ["Crippling Headshot", "Glass Cannon"], ["Echo Shard", "Superior Duration"], ["Inhibitor", "Escalating Exposure"],
      ["Phantom Strike", "Majestic Leap"], ["Lucky Shot", "Silencer"], ["Spiritual Overflow", "Surge of Power"], ["Juggernaut", "Diviner's Kevlar"], ["Soul Shredder Bullets", "Vampiric Burst"]
    ]
  },
  {
    id: "rivals",
    label: "Marvel Rivals",
    facile: [
      ["Spider-Man", "Peni Parker"], ["Hulk", "Thor"], ["Iron Man", "Star-Lord"], ["Loki", "Hela"], ["Groot", "Rocket Raccoon"],
      ["Avant-garde", "Stratège"], ["Black Widow", "Hawkeye"], ["Captain America", "Winter Soldier"], ["Iron Man", "Ultron"], ["Black Panther", "Wolverine"],
      ["Storm", "Luna Snow"], ["Thor", "Hela"], ["Scarlet Witch", "Doctor Strange"], ["Captain America", "Thor"], ["Hulk", "La Chose"]
    ],
    moyen: [
      ["Luna Snow", "Mantis"], ["Jeff le requin terrestre", "Squirrel Girl"], ["Magik", "Psylocke"], ["Mister Fantastic", "Femme Invisible"], ["Torche Humaine", "La Chose"],
      ["Moon Knight", "Black Panther"], ["Punisher", "Blade"], ["Magneto", "Doctor Strange"], ["Storm", "Scarlet Witch"], ["Venom", "Wolverine"],
      ["Team-up", "Ultime"], ["Tokyo 2099", "Midtown"], ["Yggsgard", "Klyntar"], ["Domination", "Convergence"], ["Psylocke", "Black Widow"],
      ["Peni Parker", "Magneto"], ["Moon Knight", "Blade"], ["Mantis", "Adam Warlock"], ["Rocket Raccoon", "Star-Lord"], ["Loki", "Mantis"],
      ["Iron Fist", "Black Panther"], ["Squirrel Girl", "Storm"]
    ],
    difficile: [
      ["Adam Warlock", "Cloak & Dagger"], ["Namor", "Iron Fist"], ["Emma Frost", "Phoenix"], ["Tokyo 2099", "Yggsgard"], ["Klyntar", "Wakanda"],
      ["Convoi", "Domination"], ["Hall of Djalia", "Birnin T'Challa"], ["Shin-Shibuya", "Spider-Islands"], ["Central Park", "Hell's Heaven"], ["Namor", "Jeff le requin terrestre"],
      ["Cloak & Dagger", "Femme Invisible"], ["NetEase", "Marvel Games"], ["Doom Match", "Conquête"]
    ]
  },
  {
    id: "marvel",
    label: "Marvel",
    facile: [
      ["Iron Man", "Captain America"], ["Thor", "Loki"], ["Spider-Man", "Miles Morales"], ["Wolverine", "Deadpool"], ["Thanos", "Ultron"],
      ["Avengers", "X-Men"], ["Hulk", "La Chose"], ["Black Widow", "Captain Marvel"], ["Ant-Man", "La Guêpe"], ["Mjolnir", "Bouclier de Captain America"],
      ["Black Panther", "Captain America"], ["Hulk", "Thor"], ["Groot", "Rocket"], ["Star-Lord", "Gamora"], ["Spider-Man", "Venom"]
    ],
    moyen: [
      ["Doctor Strange", "Wanda"], ["Vision", "Jarvis"], ["Wakanda", "Asgard"], ["Vibranium", "Adamantium"], ["Pierres d'Infinité", "Tesseract"],
      ["Bucky", "Falcon"], ["Nick Fury", "Phil Coulson"], ["S.H.I.E.L.D.", "Hydra"], ["Professeur X", "Magnéto"], ["Venom", "Carnage"],
      ["Bouffon vert", "Docteur Octopus"], ["Gardiens de la Galaxie", "Les 4 Fantastiques"], ["Wanda", "Pietro"], ["Drax", "Mantis"], ["Shang-Chi", "Iron Fist"],
      ["Moon Knight", "Daredevil"], ["Eternals", "Inhumains"], ["Ghost Rider", "Blade"], ["She-Hulk", "Hulk"], ["Okoye", "Shuri"],
      ["Wong", "Doctor Strange"], ["Crâne Rouge", "Baron Zemo"], ["Loki", "Hela"]
    ],
    difficile: [
      ["Stan Lee", "Jack Kirby"], ["Kang", "Dormammu"], ["Galactus", "Silver Surfer"], ["Cyclope", "Jean Grey"], ["Mysterio", "Vautour"],
      ["Gant de l'infini", "Stormbreaker"], ["Daredevil", "Punisher"], ["Luke Cage", "Iron Fist"], ["Ego", "Le Grand Maître"], ["Hawkeye", "Kate Bishop"],
      ["Flèche Noire", "Medusa"], ["Beta Ray Bill", "Thor"], ["Nova", "Captain Marvel"], ["Kree", "Skrulls"], ["Sentinelles", "Cerebro"],
      ["Mystique", "Malicia"], ["Tornade", "Diablo"], ["Peggy Carter", "Maria Hill"]
    ]
  },
  {
    id: "dc",
    label: "DC Comics",
    facile: [
      ["Batman", "Superman"], ["Joker", "Harley Quinn"], ["Wonder Woman", "Supergirl"], ["Flash", "Green Lantern"], ["Robin", "Batgirl"],
      ["Gotham", "Metropolis"], ["Aquaman", "Cyborg"], ["Batmobile", "Batcave"], ["Batman", "Robin"], ["Superman", "Shazam"],
      ["Wonder Woman", "Catwoman"], ["Flash", "Superman"], ["Green Lantern", "Green Arrow"]
    ],
    moyen: [
      ["Lex Luthor", "Le Pingouin"], ["Catwoman", "Poison Ivy"], ["Le Sphinx", "L'Épouvantail"], ["Alfred", "Commissaire Gordon"], ["Kryptonite", "Lasso de vérité"],
      ["Suicide Squad", "Justice League"], ["Shazam", "Black Adam"], ["Bane", "Double-Face"], ["Nightwing", "Red Hood"], ["Teen Titans", "Doom Patrol"],
      ["Bruce Wayne", "Clark Kent"], ["Lex Luthor", "Joker"], ["Bane", "Killer Croc"], ["Mr Freeze", "Le Chapelier fou"], ["Batgirl", "Batwoman"],
      ["Raven", "Starfire"], ["Beast Boy", "Cyborg"], ["Barry Allen", "Wally West"], ["Hal Jordan", "John Stewart"], ["Black Canary", "Huntress"],
      ["Atlantis", "Themyscira"]
    ],
    difficile: [
      ["Darkseid", "Brainiac"], ["Arkham", "Blackgate"], ["Lois Lane", "Vicki Vale"], ["Martian Manhunter", "Green Arrow"], ["Deathstroke", "Deadshot"],
      ["Zatanna", "John Constantine"], ["Ra's al Ghul", "Talia al Ghul"], ["Krypton", "Themyscira"], ["Reverse Flash", "Zoom"], ["Sinestro", "Parallax"],
      ["Hawkman", "Hawkgirl"], ["Blue Beetle", "Booster Gold"], ["Swamp Thing", "Etrigan"], ["Doomsday", "Darkseid"], ["Watchtower", "Hall of Justice"],
      ["Damian Wayne", "Jason Todd"]
    ]
  },
  {
    id: "comics",
    label: "Comics",
    facile: [
      ["Marvel", "DC"], ["Super-héros", "Super-vilain"], ["Cape", "Masque"], ["Iron Man", "Batman"], ["Joker", "Bouffon vert"],
      ["Flash", "Quicksilver"], ["Bulle", "Case"], ["Identité secrète", "Costume"], ["Bande dessinée", "Comics"], ["Super-pouvoir", "Gadget"],
      ["Sidekick", "Mentor"], ["Méchant", "Anti-héros"], ["Cape", "Armure"], ["Spider-Man", "Batman"], ["Héros", "Vigilante"]
    ],
    moyen: [
      ["Aquaman", "Namor"], ["Deathstroke", "Deadpool"], ["Green Arrow", "Hawkeye"], ["Darkseid", "Thanos"], ["Wonder Woman", "Captain Marvel"],
      ["Superman", "Homelander"], ["Multivers", "Univers parallèle"], ["Crossover", "Spin-off"], ["The Boys", "Invincible"], ["Reboot", "Origin story"],
      ["Tortues Ninja", "Power Rangers"], ["The Boys", "Watchmen"], ["Invincible", "Omni-Man"], ["Comic Con", "Japan Expo"], ["Scénariste", "Dessinateur"],
      ["Encreur", "Coloriste"], ["Venom", "Carnage"], ["Hulk", "La Chose"], ["Wolverine", "Sabretooth"]
    ],
    difficile: [
      ["Watchmen", "V pour Vendetta"], ["Spawn", "Hellboy"], ["The Walking Dead", "Saga"], ["Docteur Fate", "Doctor Strange"], ["Kick-Ass", "Scott Pilgrim"],
      ["Image Comics", "Dark Horse"], ["Frank Miller", "Alan Moore"], ["Sin City", "300"], ["Neil Gaiman", "Alan Moore"], ["Sandman", "Hellblazer"],
      ["Saga", "Paper Girls"], ["Judge Dredd", "RoboCop"], ["Umbrella Academy", "Doom Patrol"], ["Âge d'or", "Âge d'argent"], ["Roman graphique", "One-shot"],
      ["Mike Mignola", "Frank Miller"]
    ]
  },
  {
    id: "pokemon",
    label: "Pokémon",
    facile: [
      ["Pikachu", "Évoli"], ["Salamèche", "Carapuce"], ["Mewtwo", "Mew"], ["Sacha", "Pierre"], ["Poké Ball", "Super Ball"],
      ["Ronflex", "Rondoudou"], ["Magicarpe", "Léviator"], ["Team Rocket", "Team Magma"], ["Pokémon Go", "Pokémon Rouge"], ["Dracaufeu", "Dracolosse"],
      ["Pikachu", "Raichu"], ["Bulbizarre", "Florizarre"], ["Psykokwak", "Ramoloss"], ["Miaouss", "Persian"], ["Évoli", "Pyroli"],
      ["Carapuce", "Tortank"], ["Racaillou", "Onix"]
    ],
    moyen: [
      ["Ectoplasma", "Spectrum"], ["Lucario", "Amphinobi"], ["Ho-Oh", "Lugia"], ["Badge", "Arène"], ["Métamorph", "Mimiqui"],
      ["Kanto", "Johto"], ["Professeur Chen", "Professeur Orme"], ["Rattata", "Roucool"], ["Pokédex", "Centre Pokémon"], ["Jessie", "James"],
      ["Bulbizarre", "Germignon"], ["Mew", "Celebi"], ["Tyranocif", "Métalosse"], ["Arcanin", "Caninos"], ["Kanto", "Hoenn"],
      ["Ligue Pokémon", "Conseil 4"], ["Pierre", "Ondine"], ["Pokémon Or", "Pokémon Argent"], ["Super Bonbon", "Pierre Lune"], ["Potion", "Rappel"],
      ["Type Feu", "Type Eau"]
    ],
    difficile: [
      ["Artikodin", "Électhor"], ["Rayquaza", "Groudon"], ["Méga-évolution", "Gigamax"], ["Talent", "Capacité"], ["Shiny", "Légendaire"],
      ["Kyogre", "Palkia"], ["Lokhlass", "Aquali"], ["Zarbi", "Cryptéro"], ["Giratina", "Arceus"], ["Dialga", "Palkia"],
      ["Zygarde", "Necrozma"], ["Méga-Dracaufeu X", "Méga-Dracaufeu Y"], ["IV", "EV"], ["Pokémon Écarlate", "Pokémon Violet"], ["Fantominus", "Ectoplasma"]
    ]
  },
  {
    id: "starwars",
    label: "Star Wars",
    facile: [
      ["Dark Vador", "Kylo Ren"], ["Luke", "Anakin"], ["Han Solo", "Chewbacca"], ["R2-D2", "C-3PO"], ["Jedi", "Sith"],
      ["Sabre laser", "Blaster"], ["Princesse Leia", "Padmé"], ["Yoda", "Obi-Wan"], ["Stormtrooper", "Clone"], ["Empire", "Rébellion"],
      ["Dark Vador", "Palpatine"], ["Luke", "Leia"], ["Yoda", "Grogu"], ["X-Wing", "TIE Fighter"]
    ],
    moyen: [
      ["Étoile de la Mort", "Destroyer stellaire"], ["Faucon Millenium", "X-Wing"], ["Palpatine", "Comte Dooku"], ["Tatooine", "Jakku"], ["Boba Fett", "Jango Fett"],
      ["Grogu", "BB-8"], ["Ewok", "Jawa"], ["Rey", "Finn"], ["The Mandalorian", "Andor"], ["La Force", "Le Côté obscur"],
      ["Obi-Wan", "Qui-Gon"], ["Anakin", "Ahsoka"], ["Clone", "Droïde de combat"], ["Naboo", "Tatooine"], ["Kamino", "Geonosis"],
      ["Dark Maul", "Dooku"], ["Holocron", "Cristal kyber"], ["Premier Ordre", "Empire"], ["Snoke", "Palpatine"], ["Cad Bane", "Boba Fett"]
    ],
    difficile: [
      ["Hoth", "Endor"], ["Lando", "Poe Dameron"], ["Jabba", "Watto"], ["AT-AT", "AT-ST"], ["Dark Maul", "Grand Inquisiteur"],
      ["Ahsoka", "Asajj Ventress"], ["Mustafar", "Coruscant"], ["Mace Windu", "Qui-Gon Jinn"], ["Thrawn", "Tarkin"], ["Rogue One", "Solo"],
      ["Andor", "Obi-Wan Kenobi"], ["Bespin", "Dagobah"], ["Exegol", "Mustafar"], ["IG-11", "K-2SO"], ["Bo-Katan", "Sabine Wren"],
      ["Kessel", "Corellia"]
    ]
  },
  {
    id: "anime",
    label: "Animé & manga",
    facile: [
      ["Naruto", "Sasuke"], ["Goku", "Vegeta"], ["One Piece", "Fairy Tail"], ["Luffy", "Ace"], ["Zoro", "Sanji"],
      ["L'Attaque des Titans", "Demon Slayer"], ["Death Note", "Code Geass"], ["Le Voyage de Chihiro", "Princesse Mononoké"], ["Totoro", "Ponyo"], ["Kamehameha", "Rasengan"],
      ["Manga", "Webtoon"], ["Doraemon", "Hamtaro"], ["One Piece", "Naruto"], ["Dragon Ball", "Pokémon"]
    ],
    moyen: [
      ["Les Chevaliers du Zodiaque", "Dragon Ball Z"], ["Olive et Tom", "Inazuma Eleven"], ["Sailor Moon", "Card Captor Sakura"], ["Jujutsu Kaisen", "Chainsaw Man"], ["Gojo", "Sukuna"],
      ["My Hero Academia", "One Punch Man"], ["Kakashi", "Itachi"], ["Sharingan", "Byakugan"], ["Blue Lock", "Haikyuu"], ["Solo Leveling", "Tower of God"],
      ["Freezer", "Cell"], ["Eren", "Livaï"], ["Tanjiro", "Zenitsu"], ["Shenron", "Les Dragon Balls"], ["Nami", "Robin"],
      ["Frieren", "Mushoku Tensei"], ["Dan Da Dan", "Kaiju n°8"], ["Mob Psycho 100", "One Punch Man"], ["Vinland Saga", "Berserk"]
    ],
    difficile: [
      ["Nicky Larson", "Cobra"], ["Hunter x Hunter", "Yu Yu Hakusho"], ["Gon", "Kirua"], ["Bleach", "Soul Eater"], ["Fullmetal Alchemist", "Fire Force"],
      ["Slam Dunk", "Kuroko no Basket"], ["Albator", "Goldorak"], ["Les Mystérieuses Cités d'or", "Ulysse 31"], ["Shonen", "Seinen"], ["Crunchyroll", "ADN"],
      ["Japan Expo", "Paris Games Week"], ["Spy x Family", "Kaguya-sama"], ["Light Yagami", "Lelouch"], ["Club Dorothée", "Récré A2"], ["Ken le Survivant", "Jojo's Bizarre Adventure"],
      ["Steins;Gate", "Erased"], ["Cowboy Bebop", "Samurai Champloo"], ["Akira", "Ghost in the Shell"], ["Evangelion", "Gundam"]
    ]
  },
  {
    id: "tech",
    label: "Technologie",
    facile: [
      ["iPhone", "Samsung"], ["Android", "iOS"], ["Windows", "macOS"], ["Clé USB", "Disque dur"], ["Bluetooth", "Wi-Fi"],
      ["Apple", "Microsoft"], ["Google", "ChatGPT"], ["Imprimante", "Scanner"], ["Clavier", "Souris"], ["Écran", "Projecteur"],
      ["Écouteurs", "Enceinte"], ["Selfie", "Capture d'écran"], ["Appareil photo", "GoPro"], ["Montre connectée", "Bracelet connecté"], ["Télécommande", "Manette"]
    ],
    moyen: [
      ["SSD", "HDD"], ["RAM", "Processeur"], ["Carte graphique", "Carte mère"], ["Fibre", "ADSL"], ["Drone", "Robot"],
      ["Elon Musk", "Mark Zuckerberg"], ["Bill Gates", "Steve Jobs"], ["Nvidia", "AMD"], ["Siri", "Alexa"], ["Cloud", "Serveur"],
      ["Mot de passe", "Code PIN"], ["Virus", "Piratage"], ["Apple Watch", "Galaxy Watch"], ["iPad", "Kindle"], ["USB-C", "Lightning"],
      ["Mac", "PC"], ["Google Maps", "Waze"], ["Gmail", "Outlook"], ["Excel", "Word"], ["Zoom", "Teams"],
      ["Dropbox", "Google Drive"]
    ],
    difficile: [
      ["Linux", "Unix"], ["Python", "JavaScript"], ["HTML", "CSS"], ["Bitcoin", "Ethereum"], ["Imprimante 3D", "Découpe laser"],
      ["Réalité virtuelle", "Réalité augmentée"], ["Open source", "Freeware"], ["Pare-feu", "Antivirus"], ["Raspberry Pi", "Arduino"], ["Algorithme", "Intelligence artificielle"],
      ["Overclocking", "Watercooling"], ["Git", "GitHub"], ["Bug", "Crash"], ["5G", "Starlink"], ["Blockchain", "NFT"],
      ["Hacker", "Développeur"], ["VPN", "Proxy"], ["Pixel", "Résolution"]
    ]
  },
  {
    id: "histoire",
    label: "Histoire",
    facile: [
      ["Napoléon", "Louis XIV"], ["Jeanne d'Arc", "Marie-Antoinette"], ["Moyen Âge", "Renaissance"], ["Château fort", "Cathédrale"], ["Chevalier", "Mousquetaire"],
      ["Pirate", "Corsaire"], ["Roi", "Empereur"], ["Pharaon", "Momie"], ["Viking", "Gaulois"], ["Dinosaure", "Mammouth"],
      ["Pyramides", "Colisée"], ["Samouraï", "Ninja"], ["Préhistoire", "Antiquité"], ["Romains", "Grecs"], ["Roi Arthur", "Robin des Bois"],
      ["Chevalier", "Samouraï"]
    ],
    moyen: [
      ["Charlemagne", "Clovis"], ["De Gaulle", "Mitterrand"], ["Révolution française", "Mai 68"], ["Égypte antique", "Grèce antique"], ["Jules César", "Vercingétorix"],
      ["Première Guerre mondiale", "Seconde Guerre mondiale"], ["Mur de Berlin", "Rideau de fer"], ["Guillotine", "Bastille"], ["Christophe Colomb", "Magellan"], ["Titanic", "Hindenburg"],
      ["Cléopâtre", "Néfertiti"], ["Spartiate", "Gladiateur"], ["Lascaux", "Pompéi"], ["Louis XIV", "Louis XVI"], ["Marco Polo", "Christophe Colomb"],
      ["Napoléon III", "Napoléon Ier"], ["Ramsès II", "Toutânkhamon"], ["Aztèques", "Incas"], ["Léonard de Vinci", "Michel-Ange"], ["Chute de Rome", "Prise de Constantinople"]
    ],
    difficile: [
      ["Richelieu", "Mazarin"], ["Henri IV", "François Ier"], ["Clemenceau", "Jaurès"], ["Austerlitz", "Waterloo"], ["Traité de Versailles", "Congrès de Vienne"],
      ["Hannibal", "Alexandre le Grand"], ["Gengis Khan", "Attila"], ["Croisades", "Guerre de Cent Ans"], ["Louis XVI", "Robespierre"], ["Débarquement", "Armistice"],
      ["Saint Louis", "Philippe le Bel"], ["Templiers", "Hospitaliers"], ["Charles Martel", "Pépin le Bref"], ["Peste noire", "Choléra"], ["Guerre froide", "Guerre de Corée"],
      ["Trente Glorieuses", "Belle Époque"], ["Commune de Paris", "Révolution de 1830"]
    ]
  },
  {
    id: "mytho",
    label: "Mythologie",
    facile: [
      ["Zeus", "Poséidon"], ["Hercule", "Achille"], ["Méduse", "Minotaure"], ["Thor", "Odin"], ["Sirène", "Licorne"],
      ["Dragon", "Phénix"], ["Pégase", "Centaure"], ["Cyclope", "Géant"], ["Zeus", "Jupiter"], ["Vampire", "Loup-garou"],
      ["Fantôme", "Zombie"], ["Elfe", "Nain"], ["Fée", "Lutin"], ["Ogre", "Troll"], ["Sorcière", "Magicien"],
      ["Ange", "Démon"]
    ],
    moyen: [
      ["Hadès", "Anubis"], ["Persée", "Thésée"], ["Ulysse", "Jason"], ["Aphrodite", "Athéna"], ["Mjolnir", "Trident"],
      ["Valhalla", "Olympe"], ["Cerbère", "Hydre"], ["Loki", "Hermès"], ["Ra", "Osiris"], ["Kraken", "Léviathan"],
      ["Atlantide", "Eldorado"], ["Excalibur", "Mjolnir"], ["Merlin", "Morgane"], ["Cupidon", "Aphrodite"], ["Golem", "Gargouille"],
      ["Yéti", "Bigfoot"], ["Anubis", "Horus"], ["Baba Yaga", "Croque-mitaine"]
    ],
    difficile: [
      ["Prométhée", "Icare"], ["Fenrir", "Jörmungand"], ["Ragnarök", "Apocalypse"], ["Valkyrie", "Amazone"], ["Sphinx", "Griffon"],
      ["Achéron", "Styx"], ["Héphaïstos", "Arès"], ["Freyja", "Frigg"], ["Médée", "Circé"], ["Orphée", "Eurydice"],
      ["Achille", "Hector"], ["Tyr", "Heimdall"], ["Sleipnir", "Pégase"], ["Kitsune", "Tengu"], ["Banshee", "Dullahan"],
      ["Pandore", "Prométhée"]
    ]
  },
  {
    id: "ecran",
    label: "Ciné, séries & télé",
    facile: [
      ["Astérix", "Obélix"], ["Les Visiteurs", "OSS 117"], ["Bienvenue chez les Ch'tis", "Les Tuche"], ["Intouchables", "Le Dîner de cons"], ["Lupin", "La Casa de Papel"],
      ["Taxi", "Fast and Furious"], ["Louis de Funès", "Bourvil"], ["Jean Dujardin", "Omar Sy"], ["Koh-Lanta", "Fort Boyard"], ["Tintin", "Spirou"],
      ["Oggy et les cafards", "Zig et Sharko"], ["Miraculous", "Totally Spies"], ["Harry Potter", "Le Seigneur des anneaux"], ["Shrek", "L'Âge de glace"], ["Le Roi Lion", "Bambi"],
      ["Titanic", "Avatar"], ["Squid Game", "Alice in Borderland"], ["Stranger Things", "Mercredi"]
    ],
    moyen: [
      ["Kaamelott", "Caméra Café"], ["Plus belle la vie", "Demain nous appartient"], ["Les Bronzés", "Camping"], ["Kad Merad", "Dany Boon"], ["Gad Elmaleh", "Jamel Debbouze"],
      ["Le Petit Nicolas", "L'Élève Ducobu"], ["Code Lyoko", "Galactik Football"], ["Gaston Lagaffe", "Boule et Bill"], ["Lucky Luke", "Les Schtroumpfs"], ["Les Marseillais", "Les Anges"],
      ["Qui veut gagner des millions", "Le Maillon faible"], ["N'oubliez pas les paroles", "The Voice"], ["Top Chef", "Cauchemar en cuisine"], ["Titeuf", "Le Petit Spirou"], ["Kev Adams", "Ahmed Sylla"],
      ["Friends", "How I Met Your Mother"], ["Breaking Bad", "Narcos"], ["Game of Thrones", "House of the Dragon"], ["Les Simpson", "Les Griffin"], ["Pixar", "DreamWorks"]
    ],
    difficile: [
      ["Dix pour cent", "Validé"], ["Le Grand Bleu", "Le Cinquième Élément"], ["La Haine", "Banlieue 13"], ["Scènes de ménages", "Fais pas ci, fais pas ça"], ["Joséphine ange gardien", "Camping Paradis"],
      ["Questions pour un champion", "Des chiffres et des lettres"], ["TPMP", "Quotidien"], ["Léa Seydoux", "Marion Cotillard"], ["Les Choristes", "La Famille Bélier"], ["Mortel", "Marianne"],
      ["Le Bureau des légendes", "Engrenages"], ["Les Petits Mouchoirs", "Le Prénom"], ["Arcane", "Castlevania"], ["Hippocrate", "Grey's Anatomy"]
    ]
  },
  {
    id: "musique",
    label: "Musique FR",
    facile: [
      ["Jul", "Naps"], ["Booba", "Kaaris"], ["Aya Nakamura", "Angèle"], ["Stromae", "Orelsan"], ["Johnny Hallyday", "Michel Sardou"],
      ["Daft Punk", "David Guetta"], ["Céline Dion", "Mylène Farmer"], ["Gims", "Soprano"], ["Deezer", "Spotify"], ["Fête de la musique", "Eurovision"],
      ["Rap", "Slam"], ["Guitare", "Basse"], ["Piano", "Synthé"], ["Concert", "Festival"], ["Batterie", "Percussions"],
      ["Karaoké", "Blind test"], ["Vinyle", "CD"]
    ],
    moyen: [
      ["Ninho", "Gazo"], ["Nekfeu", "Lomepal"], ["Édith Piaf", "Dalida"], ["Indochine", "Téléphone"], ["IAM", "NTM"],
      ["Vianney", "Kendji Girac"], ["Zaz", "Louane"], ["SCH", "Damso"], ["PNL", "Sexion d'Assaut"], ["Les Enfoirés", "Star Academy"],
      ["Bigflo et Oli", "Vald"], ["Accordéon", "Harmonica"], ["Dadju", "Tayc"], ["SDM", "Ninho"], ["Josman", "Laylow"],
      ["Zénith", "Olympia"], ["Victoires de la musique", "NRJ Music Awards"], ["Theodora", "Aya Nakamura"]
    ],
    difficile: [
      ["Serge Gainsbourg", "Jacques Brel"], ["MC Solaar", "Oxmo Puccino"], ["Clara Luciani", "Juliette Armanet"], ["Hamza", "Tiakola"], ["Solidays", "Vieilles Charrues"],
      ["Christophe Maé", "Calogero"], ["Francis Cabrel", "Jean-Jacques Goldman"], ["Renaud", "Alain Souchon"], ["Werenoi", "Niska"], ["Diam's", "Keny Arkana"],
      ["Rohff", "La Fouine"], ["Charles Aznavour", "Jacques Dutronc"], ["Zouk", "Kompa"], ["Alpha Wann", "Nekfeu"], ["La Femme", "L'Impératrice"],
      ["Justice", "Air"]
    ]
  },
  {
    id: "sport",
    label: "Sport",
    facile: [
      ["PSG", "OM"], ["Mbappé", "Griezmann"], ["Zidane", "Platini"], ["Roland-Garros", "Wimbledon"], ["Rugby", "Football américain"],
      ["Carton jaune", "Carton rouge"], ["Penalty", "Coup franc"], ["Ski", "Snowboard"], ["Surf", "Skate"], ["Judo", "Karaté"],
      ["Boxe", "MMA"], ["Ping-pong", "Badminton"], ["Basket", "Handball"], ["Football", "Futsal"], ["Natation", "Plongeon"],
      ["Tennis", "Padel"], ["Golf", "Minigolf"], ["Vélo", "VTT"], ["Jeux olympiques", "Paralympiques"]
    ],
    moyen: [
      ["Benzema", "Giroud"], ["Ligue 1", "Premier League"], ["Tour de France", "Giro"], ["Teddy Riner", "David Douillet"], ["Tony Parker", "Victor Wembanyama"],
      ["Antoine Dupont", "Romain Ntamack"], ["Pétanque", "Mölkky"], ["Léon Marchand", "Florent Manaudou"], ["Stade de France", "Parc des Princes"], ["Ballon d'Or", "Soulier d'or"],
      ["Formule 1", "MotoGP"], ["Marathon", "Semi-marathon"], ["Musculation", "CrossFit"], ["Yoga", "Pilates"], ["Thierry Henry", "Didier Drogba"],
      ["Messi", "Ronaldo"], ["Nadal", "Federer"], ["NBA", "Euroligue"], ["Ligue des champions", "Ligue Europa"], ["LeBron James", "Michael Jordan"]
    ],
    difficile: [
      ["Tournoi des Six Nations", "Coupe du monde de rugby"], ["Volley", "Water-polo"], ["Ciryl Gane", "Francis Ngannou"], ["Pierre Gasly", "Esteban Ocon"], ["Rallye", "Karting"],
      ["OL", "ASSE"], ["Vélodrome", "Geoffroy-Guichard"], ["Coupe du monde 98", "Coupe du monde 2018"], ["Escalade", "Accrobranche"], ["Biathlon", "Ski de fond"],
      ["Escrime", "Tir à l'arc"], ["Hockey sur glace", "Curling"]
    ]
  },
  {
    id: "internet",
    label: "Internet & réseaux",
    facile: [
      ["Mème", "GIF"], ["Story", "Réel"], ["Like", "Partage"], ["Selfie", "Photo de groupe"], ["Emoji", "Sticker"],
      ["Influenceur", "Streamer"], ["Live", "Replay"], ["Squeezie", "Inoxtag"], ["Google", "Bing"], ["Abonné", "Ami"],
      ["YouTube", "TikTok"], ["Snapchat", "BeReal"], ["Amazon", "AliExpress"], ["Shein", "Temu"], ["Filtre", "Retouche"],
      ["Pseudo", "Avatar"]
    ],
    moyen: [
      ["Hashtag", "Arobase"], ["Bot", "Troll"], ["Spam", "Pub"], ["Notification", "Message vocal"], ["Commentaire", "Avis"],
      ["Discord", "Messenger"], ["Groupe WhatsApp", "Conversation privée"], ["Fake news", "Rumeur"], ["Buzz", "Bad buzz"], ["Unboxing", "Tuto"],
      ["ZeratoR", "Ponce"], ["Z Event", "Téléthon"], ["Michou", "Mastu"], ["Twitter", "Threads"], ["Reddit", "Forum"],
      ["Lien", "QR code"], ["Chaîne YouTube", "Podcast"], ["Doublage", "Sous-titres"], ["ChatGPT", "Google"]
    ],
    difficile: [
      ["Cyprien", "Norman"], ["GP Explorer", "Speedons"], ["Mister V", "Jhon Rachid"], ["Wikipédia", "Doctissimo"], ["Skyblog", "MSN"],
      ["Minitel", "Fax"], ["Tamagotchi", "Furby"], ["Tecktonik", "Mannequin challenge"], ["Captcha", "Cookies"], ["Placement de produit", "Code promo"],
      ["Algorithme", "Fil d'actualité"], ["Shadowban", "Ban"], ["Clickbait", "Miniature"], ["Copypasta", "Mème"], ["Dark web", "Deep web"]
    ]
  },
  {
    id: "culture",
    label: "Culture & arts",
    facile: [
      ["Mozart", "Beethoven"], ["Père Noël", "Petite souris"], ["Picasso", "Van Gogh"], ["La Joconde", "La Vénus de Milo"], ["Musée", "Exposition"],
      ["Opéra", "Théâtre"], ["14 juillet", "Nouvel An"], ["TGV", "TER"], ["Renault", "Peugeot"], ["Le Petit Prince", "Les Misérables"],
      ["Peinture", "Sculpture"], ["Poème", "Chanson"], ["Livre", "BD"], ["Cinéma", "Théâtre"], ["Photographe", "Peintre"],
      ["Danse classique", "Hip-hop"], ["Cirque", "Spectacle de magie"]
    ],
    moyen: [
      ["Victor Hugo", "Émile Zola"], ["Molière", "Racine"], ["Thomas Pesquet", "Neil Armstrong"], ["Philippe Etchebest", "Cyril Lignac"], ["Coco Chanel", "Yves Saint Laurent"],
      ["Louis Vuitton", "Hermès"], ["2CV", "4L"], ["SNCF", "RATP"], ["Ouigo", "BlaBlaCar"], ["Jules Verne", "Alexandre Dumas"],
      ["La Fontaine", "Charles Perrault"], ["Marie Curie", "Simone Veil"], ["Prix Goncourt", "Prix Nobel"], ["Festival de Cannes", "César"], ["Le Comte de Monte-Cristo", "Les Trois Mousquetaires"],
      ["Cyrano de Bergerac", "Le Bourgeois gentilhomme"], ["Louvre", "Centre Pompidou"]
    ],
    difficile: [
      ["Coluche", "Pierre Desproges"], ["Brigitte Bardot", "Catherine Deneuve"], ["Monet", "Renoir"], ["Rodin", "Camille Claudel"], ["Baudelaire", "Rimbaud"],
      ["Camus", "Sartre"], ["Matisse", "Cézanne"], ["Debussy", "Ravel"], ["Impressionnisme", "Cubisme"], ["Surréalisme", "Dadaïsme"],
      ["Voltaire", "Rousseau"], ["Proust", "Flaubert"], ["Maupassant", "Balzac"], ["Le Penseur", "Le Baiser"], ["Gustave Eiffel", "Le Corbusier"],
      ["Molière", "Corneille"]
    ]
  }
];
