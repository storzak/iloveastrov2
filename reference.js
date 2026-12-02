/* Reference data for the Search tab: the 88 IAU constellations (abbreviation, Latin name, genitive, English meaning),
   bright named stars with their Bayer designation, and the Greek alphabet. */
const CON=`And|Andromeda|Andromedae|Chained Maiden
Ant|Antlia|Antliae|Air Pump
Aps|Apus|Apodis|Bird of Paradise
Aqr|Aquarius|Aquarii|Water Bearer
Aql|Aquila|Aquilae|Eagle
Ara|Ara|Arae|Altar
Ari|Aries|Arietis|Ram
Aur|Auriga|Aurigae|Charioteer
Boo|Boötes|Boötis|Herdsman
Cae|Caelum|Caeli|Chisel
Cam|Camelopardalis|Camelopardalis|Giraffe
Cnc|Cancer|Cancri|Crab
CVn|Canes Venatici|Canum Venaticorum|Hunting Dogs
CMa|Canis Major|Canis Majoris|Greater Dog
CMi|Canis Minor|Canis Minoris|Lesser Dog
Cap|Capricornus|Capricorni|Sea Goat
Car|Carina|Carinae|Keel
Cas|Cassiopeia|Cassiopeiae|Queen
Cen|Centaurus|Centauri|Centaur
Cep|Cepheus|Cephei|King
Cet|Cetus|Ceti|Sea Monster (Whale)
Cha|Chamaeleon|Chamaeleontis|Chameleon
Cir|Circinus|Circini|Compasses
Col|Columba|Columbae|Dove
Com|Coma Berenices|Comae Berenices|Berenice's Hair
CrA|Corona Australis|Coronae Australis|Southern Crown
CrB|Corona Borealis|Coronae Borealis|Northern Crown
Crv|Corvus|Corvi|Crow
Crt|Crater|Crateris|Cup
Cru|Crux|Crucis|Southern Cross
Cyg|Cygnus|Cygni|Swan
Del|Delphinus|Delphini|Dolphin
Dor|Dorado|Doradus|Swordfish
Dra|Draco|Draconis|Dragon
Equ|Equuleus|Equulei|Little Horse
Eri|Eridanus|Eridani|River
For|Fornax|Fornacis|Furnace
Gem|Gemini|Geminorum|Twins
Gru|Grus|Gruis|Crane
Her|Hercules|Herculis|Hercules
Hor|Horologium|Horologii|Clock
Hya|Hydra|Hydrae|Water Snake (female)
Hyi|Hydrus|Hydri|Lesser Water Snake (male)
Ind|Indus|Indi|Indian
Lac|Lacerta|Lacertae|Lizard
Leo|Leo|Leonis|Lion
LMi|Leo Minor|Leonis Minoris|Lesser Lion
Lep|Lepus|Leporis|Hare
Lib|Libra|Librae|Scales
Lup|Lupus|Lupi|Wolf
Lyn|Lynx|Lyncis|Lynx
Lyr|Lyra|Lyrae|Lyre
Men|Mensa|Mensae|Table Mountain
Mic|Microscopium|Microscopii|Microscope
Mon|Monoceros|Monocerotis|Unicorn
Mus|Musca|Muscae|Fly
Nor|Norma|Normae|Carpenter's Square
Oct|Octans|Octantis|Octant
Oph|Ophiuchus|Ophiuchi|Serpent Bearer
Ori|Orion|Orionis|Hunter
Pav|Pavo|Pavonis|Peacock
Peg|Pegasus|Pegasi|Winged Horse
Per|Perseus|Persei|Hero
Phe|Phoenix|Phoenicis|Phoenix
Pic|Pictor|Pictoris|Painter's Easel
Psc|Pisces|Piscium|Fishes
PsA|Piscis Austrinus|Piscis Austrini|Southern Fish
Pup|Puppis|Puppis|Stern
Pyx|Pyxis|Pyxidis|Compass
Ret|Reticulum|Reticuli|Reticle
Sge|Sagitta|Sagittae|Arrow
Sgr|Sagittarius|Sagittarii|Archer
Sco|Scorpius|Scorpii|Scorpion
Scl|Sculptor|Sculptoris|Sculptor
Sct|Scutum|Scuti|Shield
Ser|Serpens|Serpentis|Serpent
Sex|Sextans|Sextantis|Sextant
Tau|Taurus|Tauri|Bull
Tel|Telescopium|Telescopii|Telescope
Tri|Triangulum|Trianguli|Triangle
TrA|Triangulum Australe|Trianguli Australis|Southern Triangle
Tuc|Tucana|Tucanae|Toucan
UMa|Ursa Major|Ursae Majoris|Great Bear
UMi|Ursa Minor|Ursae Minoris|Little Bear
Vel|Vela|Velorum|Sails
Vir|Virgo|Virginis|Maiden
Vol|Volans|Volantis|Flying Fish
Vul|Vulpecula|Vulpeculae|Fox`.split('\n').map(l=>{const[id,name,gen,mean]=l.split('|');return{id,name,gen,mean}});

const GREEK=[['Alpha','α'],['Beta','β'],['Gamma','γ'],['Delta','δ'],['Epsilon','ε'],['Zeta','ζ'],['Eta','η'],['Theta','θ'],['Iota','ι'],['Kappa','κ'],['Lambda','λ'],['Mu','μ'],['Nu','ν'],['Xi','ξ'],['Omicron','ο'],['Pi','π'],['Rho','ρ'],['Sigma','σ'],['Tau','τ'],['Upsilon','υ'],['Phi','φ'],['Chi','χ'],['Psi','ψ'],['Omega','ω']];

/* Name[/Other name]|Bayer letter|constellation abbreviation */
const STARS=`Sirius|Alpha|CMa
Canopus|Alpha|Car
Rigil Kentaurus/Toliman|Alpha|Cen
Arcturus|Alpha|Boo
Vega|Alpha|Lyr
Capella|Alpha|Aur
Rigel|Beta|Ori
Procyon|Alpha|CMi
Achernar|Alpha|Eri
Betelgeuse|Alpha|Ori
Hadar/Agena|Beta|Cen
Altair|Alpha|Aql
Acrux|Alpha|Cru
Aldebaran|Alpha|Tau
Antares|Alpha|Sco
Spica|Alpha|Vir
Pollux|Beta|Gem
Fomalhaut|Alpha|PsA
Deneb|Alpha|Cyg
Mimosa|Beta|Cru
Regulus|Alpha|Leo
Adhara|Epsilon|CMa
Castor|Alpha|Gem
Gacrux|Gamma|Cru
Shaula|Lambda|Sco
Bellatrix|Gamma|Ori
Elnath|Beta|Tau
Miaplacidus|Beta|Car
Alnilam|Epsilon|Ori
Alnair|Alpha|Gru
Alnitak|Zeta|Ori
Mintaka|Delta|Ori
Saiph|Kappa|Ori
Meissa|Lambda|Ori
Alioth|Epsilon|UMa
Dubhe|Alpha|UMa
Merak|Beta|UMa
Phecda|Gamma|UMa
Megrez|Delta|UMa
Mizar|Zeta|UMa
Alkaid|Eta|UMa
Mirfak|Alpha|Per
Algol|Beta|Per
Wezen|Delta|CMa
Mirzam|Beta|CMa
Aludra|Eta|CMa
Gomeisa|Beta|CMi
Sargas|Theta|Sco
Dschubba|Delta|Sco
Graffias/Acrab|Beta|Sco
Larawag|Epsilon|Sco
Kaus Australis|Epsilon|Sgr
Nunki|Sigma|Sgr
Ascella|Zeta|Sgr
Rukbat|Alpha|Sgr
Avior|Epsilon|Car
Aspidiske|Iota|Car
Menkalinan|Beta|Aur
Atria|Alpha|TrA
Alhena|Gamma|Gem
Peacock|Alpha|Pav
Alsephina|Delta|Vel
Suhail|Lambda|Vel
Regor|Gamma|Vel
Naos|Zeta|Pup
Alphard|Alpha|Hya
Polaris|Alpha|UMi
Kochab|Beta|UMi
Pherkad|Gamma|UMi
Hamal|Alpha|Ari
Algieba|Gamma|Leo
Denebola|Beta|Leo
Zosma|Delta|Leo
Diphda/Deneb Kaitos|Beta|Cet
Menkar|Alpha|Cet
Mira|Omicron|Cet
Menkent|Theta|Cen
Muhlifain|Gamma|Cen
Mirach|Beta|And
Alpheratz/Sirrah|Alpha|And
Almach|Gamma|And
Rasalhague|Alpha|Oph
Sabik|Eta|Oph
Cebalrai|Beta|Oph
Rasalgethi|Alpha|Her
Kornephoros|Beta|Her
Tiaki|Beta|Gru
Alphecca/Gemma|Alpha|CrB
Sadr|Gamma|Cyg
Albireo|Beta|Cyg
Schedar|Alpha|Cas
Caph|Beta|Cas
Navi/Tsih|Gamma|Cas
Eltanin|Gamma|Dra
Thuban|Alpha|Dra
Rastaban|Beta|Dra
Izar|Epsilon|Boo
Muphrid|Eta|Boo
Enif|Epsilon|Peg
Scheat|Beta|Peg
Markab|Alpha|Peg
Algenib|Gamma|Peg
Ankaa|Alpha|Phe
Zubenelgenubi|Alpha|Lib
Zubeneschamali|Beta|Lib
Unukalhai|Alpha|Ser
Alcyone|Eta|Tau
Sheliak|Beta|Lyr
Sulafat|Gamma|Lyr
Alderamin|Alpha|Cep
Gienah|Gamma|Crv
Algorab|Delta|Crv
Porrima|Gamma|Vir
Vindemiatrix|Epsilon|Vir
Arneb|Alpha|Lep
Sadalsuud|Beta|Aqr
Sadalmelik|Alpha|Aqr
Deneb Algedi|Delta|Cap
Dabih|Beta|Cap
Tarazed|Gamma|Aql
Alshain|Beta|Aql
Acamar|Theta|Eri
Cursa|Beta|Eri
Imai|Delta|Cru`.split('\n').map((l,i)=>{const[n,greek,con]=l.split('|'),[name,...alts]=n.split('/');return{i,name,alts,greek,con,sym:GREEK.find(g=>g[0]===greek)[1]}});
