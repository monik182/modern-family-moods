# Modern Family Moods

Un recomendador de capitulos de Modern Family segun tu estado de animo.

**App en vivo:** https://modern-family-moods.monik182.workers.dev/

![Modern Family Moods home screen](shots/01-home.png)

## Por que lo hice

Este es un mini proyecto que queria hacer desde hace mucho tiempo. Modern Family es una de mis series favoritas y siempre senti que tiene un capitulo para absolutamente todos los estados de animo que uno pueda tener: el dia que estas triste, el dia que necesitas reirte sin pensar, el dia que estas de malas, el dia que quieres algo nostalgico.

La idea era simple: en lugar de abrir la serie y decidir que ver, eliges como te sientes y la app te dice que capitulo poner.

Es una aplicacion sencilla, pero me divirtio mucho hacerla.

## Como funciona

1. **Elige un mood.** Hay 12: happy, sad, angry, stressed, anxious, tired, nostalgic, lonely, romantic, bored, hyped y want to laugh.
2. **Elige que quieres hacer con ese mood.** Cada mood tiene dos modos:
   - *Lift my mood*: capitulos que te suben el animo.
   - *Stay in the mood*: capitulos que van con lo que sientes (si estas triste, uno emotivo).
3. **Recibe un capitulo** con una frase corta que explica por que encaja con tu mood. Si no te convence, pides otro.

Aparte esta **Surprise me**, un randomizer que ignora el mood y escoge cualquier capitulo de la serie.

| Lift my mood | Stay in the mood | Surprise me |
| --- | --- | --- |
| ![Lift my mood](shots/02-sad-lift.png) | ![Stay in the mood](shots/03-sad-stay.png) | ![Surprise me randomizer](shots/06-random.png) |

## La parte tecnica

La app es estatica por dentro: toda la inteligencia se procesa una sola vez, antes de que nadie la use.

**1. Carga inicial desde TMDB.** Un script descarga de la API de TMDB toda la informacion de la serie: las 11 temporadas y los 250 capitulos, con titulo, sinopsis, fecha, duracion y rating.

**2. Extraccion de moods con Claude.** Cada sinopsis se procesa con Claude, que para cada capitulo devuelve un puntaje de 0 a 1 para cada uno de los 12 moods, en dos versiones: cuanto encaja con quedarte en ese mood y cuanto ayuda a subirlo. Tambien genera la frase corta que explica la recomendacion. La salida se valida con un schema antes de guardarse, y el proceso es reanudable por lotes.

**3. Base de datos en Supabase.** Cada capitulo se guarda con su informacion de TMDB, sus puntajes de mood y su frase. La tabla tiene Row Level Security activado y una unica policy de lectura publica, asi que la app solo puede leer, nunca escribir.

**4. Recomendacion.** Elegir un mood y un modo es ordenar los capitulos por su puntaje, con el rating de TMDB como desempate, y mostrar uno de los mejores. No hay llamadas a ningun modelo mientras la persona usa la app, asi que es rapida y no tiene costo por visita.

**5. Publicada.** La app es publica y corre en Cloudflare, en el dominio de arriba.

### Stack

- Vite, React y TypeScript en el front
- Tailwind para estilos
- TMDB como fuente de datos
- Claude para clasificar los moods
- Supabase (Postgres con RLS) como base de datos
- Cloudflare para el hosting

## Lo que me llevo

- Para un problema asi, no hace falta un backend con IA en vivo. Usar el modelo una sola vez para enriquecer los datos y despues servir todo desde una base de datos simple es mas barato, mas rapido y mas facil de mantener.
- TMDB no tiene datos de estado de animo, y ahi es donde un LLM aporta: convertir texto libre (la sinopsis) en datos estructurados que se pueden ordenar.
- Separar "quedarme en el mood" de "subirme el animo" fue la decision de producto mas util. No todos queremos lo mismo cuando estamos tristes.

Datos e imagenes de TMDB. Este producto usa la API de TMDB pero no esta avalado ni certificado por TMDB.
