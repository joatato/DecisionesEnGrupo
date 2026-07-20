# Decisiones en Grupo

App web para tomar decisiones en grupo en tiempo real: creá una sala con una pregunta (Sí/No o con opciones personalizadas), compartí el código o el link, y mirá los resultados actualizarse en vivo en todos los celulares conectados.

**App en vivo:** https://joatato.github.io/DecisionesEnGrupo/

## Correr en desarrollo

```
npm install
npm run dev
```

Abrí la URL local en varias pestañas o dispositivos de la misma red para probar la sincronización en vivo. La configuración de Firebase ya viene en el código ([src/firebase.ts](src/firebase.ts)), así que no hace falta ningún `.env` para arrancar.

## Deploy

Cada push a `main` dispara el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que compila la app y la publica en GitHub Pages automáticamente. El propio workflow habilita Pages con fuente "GitHub Actions" (`actions/configure-pages`), así que no hay que tocar nada en la interfaz de GitHub.

## Firebase

El proyecto usa **Firebase Realtime Database** para sincronizar los votos en tiempo real.

- La config web de Firebase (`apiKey`, `authDomain`, etc.) está commiteada directamente en [src/firebase.ts](src/firebase.ts). Estos valores **no son secretos**: viajan en el bundle de cualquier app web de Firebase y son públicos por diseño. La seguridad la dan las reglas de la base de datos, no ocultar la key. ([Docs de Firebase](https://firebase.google.com/docs/projects/api-keys))
- Las reglas de la base están en [database.rules.json](database.rules.json) y se despliegan con `npx firebase-tools deploy --only database`. Son abiertas (cualquiera con el link puede leer/escribir en `rooms`), lo cual es aceptable para grupos de confianza votando:

```json
{
  "rules": {
    "rooms": {
      ".read": true,
      ".write": true
    }
  }
}
```

## Cómo funciona

- Cada sala vive en Firebase Realtime Database bajo `rooms/{código}`, con la pregunta, las opciones, los participantes y los votos.
- Cada dispositivo tiene un ID aleatorio guardado en `localStorage` para no poder votar dos veces.
- Los resultados se calculan en el cliente a partir de los votos que llegan en tiempo real (`onValue`), así que todos ven el conteo actualizarse al instante.
- El modelo de datos soporta desde el inicio preguntas con más de dos opciones, no solo Sí/No.
