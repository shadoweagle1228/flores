# FloraCO 🌿

**FloraCO** es una PWA (Progressive Web App) mobile-first para identificar y explorar plantas de Colombia en campo. Está inspirada en la experiencia rápida y práctica de Merlin Bird ID, pero enfocada en flora colombiana.

## Qué incluye (MVP)

- **Identificación por foto** (`/identify`): sube una foto (hoja, flor, fruto, corteza o hábito) y obtiene múltiples candidatos con porcentaje de confianza.
- **Guía rápida paso a paso** (`/guide`): filtra especies por porte, forma de hoja, color de flor, región natural y altitud.
- **Explorador de especies de Colombia** (`/explore`): búsqueda y filtros por región, nativa/endémica/introducida y estado de conservación.
- **Ficha de especie** (`/species/[slug]`): nombre común en CO, sinónimos regionales, familia, nativa/endémica, elevación, plantas similares, advertencias y referencia externa.
- **Bitácora / Life List** (`/sightings`): guarda avistamientos en el dispositivo (IndexedDB) con fecha, departamento/municipio, coordenadas opcionales y notas.
- **Modo offline/demo**: catálogo semilla local (15 plantas emblemáticas) y caché local para uso con señal débil.

## Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **API:** Route Handlers de Next.js (`src/app/api/*`) como proxy/normalización
- **Identificación:** abstracción `PlantIdProvider` con proveedores `mock`, `plantnet`, `inaturalist`
- **Datos biodiversidad:** adaptadores preparados para GBIF e iNaturalist (`country/place=CO`)
- **Persistencia local:** IndexedDB (bitácora y caché) + localStorage (tema)

## Estructura del proyecto

```text
src/
  app/                    # Rutas App Router + API routes
    api/identify/         # POST identificación por foto
    api/species/          # GET listado/filtro de especies
    api/species/[id]/     # GET detalle + enriquecimiento
    api/guide/            # POST guía (coincidencias)
    identify/             # UI identificación por foto
    guide/                # UI guía paso a paso
    explore/              # UI explorador
    species/[slug]/       # Ficha de especie
    sightings/            # Bitácora / Life List
  components/             # Componentes UI (layout, pwa)
  data/                   # Datos semilla (15 plantas)
  lib/
    providers/            # PlantIdProvider + mock/plantnet/inaturalist
    biodiversity/         # Adaptadores GBIF / iNaturalist (CO)
    storage/              # IndexedDB wrapper + sightings + cache
    hooks/                # useSightings, useOnlineStatus, useOfflineCache
    types.ts              # Tipos de dominio
public/
  sw.js                   # Service worker (caché básico offline)
  icons/                  # Íconos PWA
```

## Requisitos

- Node.js 18.17+ (recomendado 20+)
- npm / pnpm / yarn

## Ejecución en desarrollo

1. Instala dependencias:

```bash
npm install
```

2. Crea tu archivo de entorno:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env.local

# macOS/Linux
cp .env.example .env.local
```

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

4. Abre [http://localhost:3000](http://localhost:3000).

> Por defecto `PLANT_ID_PROVIDER=mock`, así que la app funciona inmediatamente sin API keys.

## Configuración de proveedores de identificación

### Opción A: Mock / demo (sin llaves) — recomendada para local
En `.env.local`:

```env
PLANT_ID_PROVIDER=mock
```

- No requiere cuentas.
- Usa el catálogo semilla local.
- Los resultados son ilustrativos (útiles para probar la UX).

### Opción B: PlantNet API
1. Crea una cuenta en [https://my.plantnet.org/](https://my.plantnet.org/).
2. Solicita una API key (hay plan gratuito para uso no comercial / proyectos educativos; revisa términos vigentes).
3. Configura `.env.local`:

```env
PLANT_ID_PROVIDER=plantnet
PLANTNET_API_KEY=tu_api_key_aqui
PLANTNET_PROJECT=all
```

Notas:
- PlantNet responde mejor con fotos de una sola parte (hoja/flor/fruto/corteza).
- La ruta `/api/identify` hace de proxy para no exponer la key en el cliente.

### Opción C: iNaturalist Computer Vision
1. Configura:

```env
PLANT_ID_PROVIDER=inaturalist
```

2. (Opcional) Si tienes token, agrégalo:

```env
INATURALIST_TOKEN=tu_token
```

Notas:
- El proveedor usa el endpoint de visión por computador de iNaturalist y filtra por taxón Plantae.
- La disponibilidad/límites pueden cambiar; revisa la documentación oficial: [https://api.inaturalist.org/v1/docs/](https://api.inaturalist.org/v1/docs/).

## Datos de biodiversidad (GBIF / iNaturalist / SiB Colombia)

El MVP incluye adaptadores en `src/lib/biodiversity/`:

- **GBIF**: búsqueda de especies y ocurrencias con `country=CO`.
- **iNaturalist**: búsqueda de taxones y observaciones con `place_id=7196` (Colombia).

La app usa el catálogo semilla local como fuente base para funcionar offline. La estructura está preparada para ampliar con estos servicios.

### SiB Colombia
Para una integración productiva con SiB Colombia, se recomienda conectar los endpoints/datasets publicados por el SiB (y/o sus portales basados en GBIF) y mapear metadatos locales (nombres comunes regionales, estado, referencias). En este MVP se dejó el punto de extensión en los adaptadores y en el normalizador de especies.

## PWA / Offline

- `src/app/manifest.ts` genera el manifest.
- `public/sw.js` cachea el app shell y respuestas GET mismas-origen (estrategia simple).
- La bitácora se guarda en **IndexedDB** (`floraco-db`) y funciona sin conexión.
- La guía rápida y el explorador usan datos semilla locales, por lo que funcionan sin red.

## Datos semilla incluidos (15)

Palma de cera, frailejón, orquídea (Cattleya trianae), yarumo, heliconia, ceiba, guayacán amarillo, roble andino, borrachero, victoria regia, balso, cacao, caracolí, moriche y mangle rojo.

## Limitaciones y advertencias importantes

- **No es un diagnóstico botánico definitivo.** La identificación por imagen puede equivocarse por foto borrosa, estado fenológico, especies similares o cobertura del modelo.
- **Muestra múltiples candidatos:** usa la confianza como señal, no como certeza.
- **No da recomendaciones médicas.** Algunas plantas pueden ser tóxicas o tener usos tradicionales no seguros. No consumas, prepares remedios ni manipules plantas basándote solo en la app.
- **Distribución/elevación simplificada:** los rangos son aproximados para el MVP.
- **Cobertura de datos:** el catálogo semilla es pequeño (demostrativo). GBIF/iNaturalist dependen de conectividad y de la calidad de registros.
- **Privacidad:** las fotos se envían al endpoint local `/api/identify` solo para la identificación; la bitácora se guarda en tu dispositivo.

## Scripts

```bash
npm run dev     # desarrollo
npm run build   # build de producción
npm run start   # servir build
npm run lint    # lint (si se configura)
```

## Próximos pasos sugeridos

- Añadir autenticación opcional y sincronización de bitácora.
- Enriquecer fichas con mapas de ocurrencias (GBIF) y nombres comunes regionales (SiB).
- Mejorar modelo de guía con más rasgos (margen de hoja, tipo de fruto, hábitat).
- Guardar fotos de avistamientos con compresión y cuota de almacenamiento.
- Tests unitarios para scoring de guía y normalización de proveedores.
