import type { Plant } from '@/lib/types';

// Catálogo local (pack Colombia) - SOLO FLORES de flora colombiana (MVP offline-first)
export const seedPlants: Plant[] = [
  {
    id: 'cattleya-trianae', slug: 'orquidea-cattleya-trianae', scientificName: 'Cattleya trianae', family: 'Orchidaceae',
    commonNames: ['Flor de Mayo', 'Lirio de mayo'], regionalSynonyms: ['Mayito'], regions: ['Andina'], departments: ['Quindío','Cundinamarca','Huila','Tolima'],
    native: true, endemic: true, conservationStatus: 'EN', elevationMinM: 1000, elevationMaxM: 2000, habit: 'epífita', leafShape: 'simple',
    flowerColor: ['rosado', 'morado', 'amarillo en labelo'], flowerColorsNormalized: ['rosado', 'morado'],
    keyTraits: ['Flor grande y fragante', 'Labelo vistoso con centro amarillo', 'Epífita en árboles'],
    similarSpeciesSlugs: ['cattleya-schroederae', 'odontoglossum-luteopurpureum'],
    description: 'Flor nacional de Colombia. Orquídea epífita de bosques húmedos andinos, muy apreciada por su tamaño y fragancia.',
    usesNotes: 'Ornamental; comercio regulado (CITES).', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Cattleya_trianae.jpg/960px-Cattleya_trianae.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Cattleya_trianae', gbifKey: 2800938
  },
  {
    id: 'cattleya-schroederae', slug: 'cattleya-schroederae', scientificName: 'Cattleya schroederae', family: 'Orchidaceae',
    commonNames: ['Orquídea de Pascua', 'Cattleya rosada'], regionalSynonyms: ['Flor de Pascua'], regions: ['Andina'], departments: ['Cundinamarca','Boyacá','Santander'],
    native: true, endemic: true, conservationStatus: 'EN', elevationMinM: 1200, elevationMaxM: 1800, habit: 'epífita', leafShape: 'simple',
    flowerColor: ['rosado pálido', 'lila'], flowerColorsNormalized: ['rosado', 'morado'],
    keyTraits: ['Pétalos rosados suaves', 'Labelo rizado con amarillo', 'Florece cerca de Semana Santa'],
    similarSpeciesSlugs: ['orquidea-cattleya-trianae', 'masdevallia-coccinea'],
    description: 'Orquídea endémica de la Cordillera Oriental. Sus flores perfumadas aparecen en temporada de Pascua.',
    usesNotes: 'Ornamental; comercio regulado.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cattleya_schroederae_-_Flickr_-_Edwin_Montes.jpg/960px-Cattleya_schroederae_-_Flickr_-_Edwin_Montes.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Cattleya_schroederae', gbifKey: 2800975
  },
  {
    id: 'heliconia-rostrata', slug: 'heliconia', scientificName: 'Heliconia rostrata', family: 'Heliconiaceae',
    commonNames: ['Heliconia', 'Patujú', 'Platanillo'], regionalSynonyms: ['Pinza de langosta'], regions: ['Andina', 'Amazónica', 'Pacífica'], departments: ['Quindío','Risaralda','Chocó','Putumayo','Caquetá','Antioquia','Valle del Cauca'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1800, habit: 'hierba', leafShape: 'simple',
    flowerColor: ['rojo', 'amarillo'], flowerColorsNormalized: ['rojo', 'amarillo'],
    keyTraits: ['Brácteas rojas colgantes en forma de pico', 'Inflorescencia péndula', 'Atrae colibríes'],
    similarSpeciesSlugs: ['heliconia-orthotricha', 'brownea-grandiceps'],
    description: 'Planta tropical de zonas húmedas con brácteas colgantes muy vistosas. Sus flores atraen colibríes.',
    usesNotes: 'Ornamental en floristería tropical.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Heliconia_rostrata1.jpg/960px-Heliconia_rostrata1.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Heliconia_rostrata', gbifKey: 2760961
  },
  {
    id: 'heliconia-orthotricha', slug: 'heliconia-orthotricha', scientificName: 'Heliconia orthotricha', family: 'Heliconiaceae',
    commonNames: ['Heliconia fucsia', 'Platanillo rojo'], regionalSynonyms: ['Pico de loro'], regions: ['Andina', 'Pacífica', 'Amazónica'], departments: ['Quindío','Risaralda','Valle del Cauca','Chocó','Nariño','Putumayo'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1500, habit: 'hierba', leafShape: 'simple',
    flowerColor: ['rojo', 'verde'], flowerColorsNormalized: ['rojo', 'verde'],
    keyTraits: ['Brácteas erectas rojas con borde verde', 'Inflorescencia vertical', 'Hojas tipo platanillo'],
    similarSpeciesSlugs: ['heliconia', 'costus-lasius'],
    description: 'Heliconia de inflorescencia erecta, común en zonas húmedas tropicales de Colombia.',
    usesNotes: 'Ornamental.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Heliconia_orthotricha_%28inflorescense%29.jpg/960px-Heliconia_orthotricha_%28inflorescense%29.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Heliconia_orthotricha', gbifKey: 2760712
  },
  {
    id: 'brugmansia-aurea', slug: 'borrachero', scientificName: 'Brugmansia aurea', family: 'Solanaceae',
    commonNames: ['Borrachero', 'Floripondio'], regionalSynonyms: ['Trompeta de ángel'], regions: ['Andina'], departments: ['Quindío','Risaralda','Cundinamarca','Antioquia','Nariño','Valle del Cauca'],
    native: true, endemic: false, conservationStatus: 'EW', elevationMinM: 1500, elevationMaxM: 3000, habit: 'arbusto', leafShape: 'simple',
    flowerColor: ['amarillo', 'blanco'], flowerColorsNormalized: ['amarillo', 'blanco'],
    keyTraits: ['Flores grandes colgantes en trompeta', 'Aroma intenso nocturno', 'Arbusto leñoso'],
    similarSpeciesSlugs: ['dahlia-imperialis'],
    description: 'Arbusto andino de flores péndulas en forma de trompeta. Muy llamativo en jardines de clima frío.',
    usesNotes: 'Ornamental.',
    toxicOrMedicinalWarning: '⚠️ ALTAMENTE TÓXICA. Contiene alcaloides tropánicos. Puede causar delirio, taquicardia, coma y muerte. No ingerir ni preparar remedios caseros.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Brugmansia_arborea_%281%29.jpg/960px-Brugmansia_arborea_%281%29.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Brugmansia_aurea', gbifKey: 2928807
  },
  {
    id: 'passiflora-antioquiensis', slug: 'curuba-antioquena', scientificName: 'Passiflora antioquiensis', family: 'Passifloraceae',
    commonNames: ['Curuba antioqueña', 'Passiflora roja'], regionalSynonyms: ['Curuba roja'], regions: ['Andina'], departments: ['Quindío','Risaralda','Caldas','Antioquia'],
    native: true, endemic: true, conservationStatus: 'VU', elevationMinM: 1800, elevationMaxM: 2700, habit: 'bejuco', leafShape: 'simple',
    flowerColor: ['rojo', 'rosado'], flowerColorsNormalized: ['rojo', 'rosado'],
    keyTraits: ['Flor tubular roja colgante', 'Trepadora con zarcillos', 'Flor de forma alargada'],
    similarSpeciesSlugs: ['brownea-grandiceps', 'heliconia'],
    description: 'Passiflora endémica de los Andes colombianos, de flores rojas tubulares colgantes muy ornamentales.',
    usesNotes: 'Ornamental; relacionada con frutas de pasifloras.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Passiflora_antioquiensis_-_D7-11-4710.jpg/960px-Passiflora_antioquiensis_-_D7-11-4710.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Passiflora_antioquiensis', gbifKey: 2874202
  },
  {
    id: 'brownea-grandiceps', slug: 'rosa-de-monte', scientificName: 'Brownea grandiceps', family: 'Fabaceae',
    commonNames: ['Rosa de monte', 'Rosa de Venezuela'], regionalSynonyms: ['Clavellino'], regions: ['Andina', 'Caribe', 'Amazónica'], departments: ['Quindío','Antioquia','Cundinamarca','Meta','Santander'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1500, habit: 'árbol', leafShape: 'compuesta',
    flowerColor: ['rojo', 'rosado'], flowerColorsNormalized: ['rojo', 'rosado'],
    keyTraits: ['Inflorescencia globosa roja intensa', 'Hojas compuestas colgantes jóvenes', 'Árbol ornamental'],
    similarSpeciesSlugs: ['curuba-antioquena', 'heliconia'],
    description: 'Árbol ornamental tropical con inflorescencias grandes en forma de pompón rojo/rosado.',
    usesNotes: 'Ornamental en parques y jardines.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brownea_grandiceps.JPG/960px-Brownea_grandiceps.JPG',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Brownea_grandiceps', gbifKey: 2976245
  },
  {
    id: 'odontoglossum-luteopurpureum', slug: 'odontoglossum-luteopurpureum', scientificName: 'Odontoglossum luteopurpureum', family: 'Orchidaceae',
    commonNames: ['Orquídea odontogloso', 'Lluvia de oro café'], regionalSynonyms: ['Odontogloso'], regions: ['Andina'], departments: ['Cundinamarca', 'Boyacá', 'Santander', 'Norte de Santander'],
    native: true, endemic: true, conservationStatus: 'EN', elevationMinM: 1800, elevationMaxM: 2800, habit: 'epífita', leafShape: 'simple',
    flowerColor: ['amarillo', 'marrón', 'morado'], flowerColorsNormalized: ['amarillo', 'morado'],
    keyTraits: ['Flores con pétalos ondulados amarillo y café', 'Racimo con muchas flores', 'Orquídea de bosque de niebla'],
    similarSpeciesSlugs: ['orquidea-cattleya-trianae', 'cattleya-schroederae'],
    description: 'Orquídea endémica de bosque altoandino, muy valorada por sus flores grandes y patrones de color.',
    usesNotes: 'Ornamental; comercio regulado.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Odontoglossum_luteopurpureum_%28as_Odontoglossum_radiatum%29_-_pl._12_-_Bateman%2C_Monogr._Odont.jpg/960px-Odontoglossum_luteopurpureum_%28as_Odontoglossum_radiatum%29_-_pl._12_-_Bateman%2C_Monogr._Odont.jpg',
    imageCredit: 'Wikimedia Commons (Public Domain)', referenceUrl: 'https://en.wikipedia.org/wiki/Oncidium_luteopurpureum', gbifKey: 2814010
  },
  {
    id: 'masdevallia-coccinea', slug: 'masdevallia-coccinea', scientificName: 'Masdevallia coccinea', family: 'Orchidaceae',
    commonNames: ['Bandera española', 'Masdevallia roja'], regionalSynonyms: ['Flor de mayo roja'], regions: ['Andina'], departments: ['Cundinamarca', 'Boyacá', 'Santander'],
    native: true, endemic: true, conservationStatus: 'EN', elevationMinM: 2400, elevationMaxM: 3000, habit: 'epífita', leafShape: 'simple',
    flowerColor: ['rojo', 'rosado', 'morado'], flowerColorsNormalized: ['rojo', 'rosado', 'morado'],
    keyTraits: ['Flor triangular con sépalos largos en punta', 'Color rojo intenso', 'Pequeña, de bosque de niebla'],
    similarSpeciesSlugs: ['cattleya-schroederae', 'odontoglossum-luteopurpureum'],
    description: 'Orquídea altoandina endémica, famosa por su flor roja en forma triangular con colas largas.',
    usesNotes: 'Ornamental; vulnerable por recolección.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Masdevallia_coccinea_-_Flickr_003.jpg/960px-Masdevallia_coccinea_-_Flickr_003.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Masdevallia_coccinea', gbifKey: 2818321
  },
  {
    id: 'epidendrum-ibaguense', slug: 'epidendrum-ibaguense', scientificName: 'Epidendrum ibaguense', family: 'Orchidaceae',
    commonNames: ['Fiery Reed Orchid', 'Orquídea de Ibagué'], regionalSynonyms: ['Crucifijo'], regions: ['Andina', 'Orinoquía'], departments: ['Quindío','Tolima','Meta','Cundinamarca','Huila'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 500, elevationMaxM: 2000, habit: 'hierba', leafShape: 'simple',
    flowerColor: ['naranja', 'rojo', 'amarillo'], flowerColorsNormalized: ['naranja', 'rojo', 'amarillo'],
    keyTraits: ['Racimo de florecitas naranjas/rojas', 'Tallos tipo caña', 'Crece terrestre o sobre rocas'],
    similarSpeciesSlugs: ['masdevallia-coccinea', 'dahlia-imperialis'],
    description: 'Orquídea terrestre/litófita de colores cálidos, común en taludes y áreas abiertas andinas.',
    usesNotes: 'Ornamental de jardín.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Epidendrum_ibaguense_kz1.jpg/960px-Epidendrum_ibaguense_kz1.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Epidendrum_ibaguense', gbifKey: 5320809
  },
  {
    id: 'dahlia-imperialis', slug: 'dalia-arborea', scientificName: 'Dahlia imperialis', family: 'Asteraceae',
    commonNames: ['Dalia arbórea', 'Dalia de árbol'], regionalSynonyms: ['Catalina'], regions: ['Andina'], departments: ['Quindío','Cundinamarca','Boyacá','Antioquia','Nariño'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 1500, elevationMaxM: 3000, habit: 'arbusto', leafShape: 'compuesta',
    flowerColor: ['rosado', 'morado', 'blanco'], flowerColorsNormalized: ['rosado', 'morado', 'blanco'],
    keyTraits: ['Flores grandes tipo margarita colgantes', 'Planta alta (hasta 4 m)', 'Tallos huecos tipo bambú'],
    similarSpeciesSlugs: ['borrachero', 'epidendrum-ibaguense'],
    description: 'Dalia de gran porte que florece en épocas secas en la zona andina, con flores vistosas colgantes.',
    usesNotes: 'Ornamental tradicional en cercas vivas.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Dahlia_imperialis_%28Flower%29.jpg/960px-Dahlia_imperialis_%28Flower%29.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Dahlia_imperialis', gbifKey: 3092957
  },
  {
    id: 'costus-lasius', slug: 'cana-agria', scientificName: 'Costus lasius', family: 'Costaceae',
    commonNames: ['Caña agria', 'Cañagria'], regionalSynonyms: ['Caña de mico'], regions: ['Andina', 'Caribe', 'Pacífica'], departments: ['Quindío','Risaralda','Antioquia','Chocó','Santander','Bolívar'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1800, habit: 'hierba', leafShape: 'simple',
    flowerColor: ['rojo', 'amarillo', 'naranja'], flowerColorsNormalized: ['rojo', 'amarillo', 'naranja'],
    keyTraits: ['Inflorescencia en cono/brácteas rojas o amarillas', 'Tallo en espiral', 'Hojas dispuestas en espiral'],
    similarSpeciesSlugs: ['heliconia-orthotricha', 'heliconia'],
    description: 'Hierba tropical de tallo espiralado con inflorescencias cónicas coloridas, común en bordes húmedos.',
    usesNotes: 'Ornamental; usos tradicionales locales.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Costus_scaber.jpg/960px-Costus_scaber.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Costus_lasius', gbifKey: 2757022
  },
  {
    id: 'anthurium-andraeanum', slug: 'anturio', scientificName: 'Anthurium andraeanum', family: 'Araceae',
    commonNames: ['Anturio', 'Anturio rojo'], regionalSynonyms: ['Corazón'], regions: ['Andina', 'Pacífica'], departments: ['Quindío','Risaralda','Chocó','Valle del Cauca','Cundinamarca'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1500, habit: 'hierba', leafShape: 'cordada',
    flowerColor: ['rojo', 'rosado', 'blanco'], flowerColorsNormalized: ['rojo', 'rosado', 'blanco'],
    keyTraits: ['Espata brillante en forma de corazón', 'Espádice central amarillo', 'Hojas acorazonadas'],
    similarSpeciesSlugs: ['brownea-grandiceps', 'heliconia'],
    description: 'Planta de sotobosque húmedo con espata cerosa muy vistosa. Ampliamente cultivada en Colombia.',
    usesNotes: 'Ornamental; importante en floricultura de exportación.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Anthurium_andraeanum2.jpg/960px-Anthurium_andraeanum2.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Anthurium_andraeanum', gbifKey: 2872744
  },
  {
    id: 'bomarea-multiflora', slug: 'bomarea', scientificName: 'Bomarea multiflora', family: 'Alstroemeriaceae',
    commonNames: ['Bomarea', 'Clavelito de monte'], regionalSynonyms: ['Azucena de monte'], regions: ['Andina'], departments: ['Quindío','Cundinamarca','Boyacá','Antioquia','Nariño'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 2000, elevationMaxM: 3600, habit: 'bejuco', leafShape: 'simple',
    flowerColor: ['rojo', 'naranja', 'amarillo'], flowerColorsNormalized: ['rojo', 'naranja', 'amarillo'],
    keyTraits: ['Racimo colgante de flores tubulares', 'Puntas de pétalos verdes', 'Trepadora de páramo/bosque alto'],
    similarSpeciesSlugs: ['curuba-antioquena', 'dalia-arborea'],
    description: 'Bejuco andino de flores tubulares colgantes en tonos cálidos, común en bordes de bosque y páramo.',
    usesNotes: 'Ornamental; visitada por colibríes.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Bomarea_multiflora_%2814601783162%29.jpg/960px-Bomarea_multiflora_%2814601783162%29.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Bomarea_multiflora', gbifKey: 2753920
  },
  {
    id: 'sobralia-decora', slug: 'sobralia', scientificName: 'Sobralia decora', family: 'Orchidaceae',
    commonNames: ['Sobralia', 'Orquídea de caña'], regionalSynonyms: ['Flor de un día'], regions: ['Andina', 'Pacífica'], departments: ['Quindío','Risaralda','Chocó','Valle del Cauca','Antioquia','Caldas'],
    native: true, endemic: false, conservationStatus: 'LC', elevationMinM: 0, elevationMaxM: 1800, habit: 'hierba', leafShape: 'simple',
    flowerColor: ['rosado', 'morado', 'blanco'], flowerColorsNormalized: ['rosado', 'morado', 'blanco'],
    keyTraits: ['Flor grande tipo Cattleya pero efímera', 'Tallos altos tipo caña', 'Crece terrestre en taludes húmedos'],
    similarSpeciesSlugs: ['orquidea-cattleya-trianae', 'epidendrum-ibaguense'],
    description: 'Orquídea terrestre de tallos largos y flores grandes y delicadas que suelen durar poco tiempo.',
    usesNotes: 'Ornamental.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Sobralia_decora_-_Tapanti_region_of_Costa_Rica.jpg/960px-Sobralia_decora_-_Tapanti_region_of_Costa_Rica.jpg',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://en.wikipedia.org/wiki/Sobralia_decora', gbifKey: 2812098
  }
];
