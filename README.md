# Decisiones en Grupo

App web para tomar decisiones en grupo en tiempo real: creá una sala con una pregunta (Sí/No o con opciones personalizadas), compartí el código o el link, y mirá los resultados actualizarse en vivo en todos los celulares conectados.

## 1. Crear el proyecto de Firebase (gratis)

1. Andá a [console.firebase.google.com](https://console.firebase.google.com/) y creá un proyecto nuevo.
2. En el menú lateral entrá a **Build → Realtime Database** y creá una base de datos.
   - Elegí la ubicación que prefieras.
   - Empezá en **modo de prueba** (test mode) para que la app funcione sin login. Las reglas de test mode expiran a los 30 días; después vas a tener que renovarlas o escribir reglas propias (ver abajo).
3. En **Configuración del proyecto → Tus apps**, agregá una app web (ícono `</>`). Te va a dar un objeto de configuración con `apiKey`, `authDomain`, `databaseURL`, etc.

### Reglas de la base de datos (recomendado, más allá del modo de prueba)

Como la app no tiene login, cualquiera con el link puede leer/escribir. Para este uso (grupos de confianza votando) alcanza con reglas abiertas pero explícitas:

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

## 2. Configurar variables de entorno locales

Copiá `.env.example` a `.env` y completá los valores con los datos de tu app de Firebase:

```
cp .env.example .env
```

## 3. Correr en desarrollo

```
npm install
npm run dev
```

Abrí la URL local en varias pestañas o dispositivos de la misma red para probar la sincronización en vivo.

## 4. Publicar en GitHub Pages

1. Empujá este repo a GitHub (rama `main`).
2. En **Settings → Pages**, elegí **Source: GitHub Actions**.
3. En **Settings → Secrets and variables → Actions**, agregá un secret por cada variable de `.env.example` (mismo nombre, ej. `VITE_FIREBASE_API_KEY`).
4. Cada push a `main` dispara el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que hace build y publica en Pages automáticamente.
5. La app queda disponible en `https://<usuario>.github.io/<repo>/`.

## Cómo funciona

- Cada sala vive en Firebase Realtime Database bajo `rooms/{código}`, con la pregunta, las opciones, los participantes y los votos.
- Cada dispositivo tiene un ID aleatorio guardado en `localStorage` para no poder votar dos veces.
- Los resultados se calculan en el cliente a partir de los votos que llegan en tiempo real (`onValue`), así que todos ven el conteo actualizarse al instante.
- El modelo de datos soporta desde el inicio preguntas con más de dos opciones, no solo Sí/No.
