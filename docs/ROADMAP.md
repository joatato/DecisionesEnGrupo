# Roadmap — Decisiones en Grupo

Plan de mejoras de la app. Consolida las decisiones tomadas y el orden de ejecución.

## Visión

La app evoluciona de **"una sala = una decisión"** a **grupos persistentes**: espacios que perduran, con miembros, un tipo de votación y muchas propuestas adentro. El usuario se guarda localmente en su navegador y ve en el Home los grupos a los que pertenece.

## Decisiones tomadas

- **Backend:** Firebase Realtime Database (sin servidor propio).
- **Identidad:** solo local (sin login). Usuario + avatar guardados en `localStorage`. Si se borra el navegador, se pierde la lista de grupos (pero se puede volver a unir con el código).
- **Tipo de votación:** por propuesta (el grupo tiene un default, cada propuesta puede pisarlo).
- **Crear propuestas:** cualquier miembro del grupo.
- **Estética:** dirección **Suave / Pastel** (colores pastel, formas blandas, movimiento suave).

## Modelo de datos

```
groups/{code}/
  name          "Amigos del asado"
  votingType    default del grupo ("yesno" | "multi")
  createdBy, createdAt
  members/{userId}:  { name, avatar, role: "admin" | "member", joinedAt }
  proposals/{propId}:
    title, description, createdBy, createdAt
    votingType   (hereda del grupo o lo pisa)
    status       "voting" | "closed"
    options[]    { id, label }
    votes/{userId}: { optionId, ts }
```

### Estado local (localStorage)

```
deg:user    → { userId, name, avatar }
deg:groups  → [ { code, name, joinedAt } ]
```

## Rutas / pantallas

- `/` **Home** — saludo + avatar; lista de "mis grupos"; botones Crear / Unirme.
- `/group/:code` **Grupo** — cabecera (nombre + código para compartir), miembros, tipo de voto, lista de propuestas (abiertas y cerradas), botón "+ Nueva propuesta".
- `/group/:code/p/:propId` **Propuesta** — votar + resultado en vivo + momento del ganador.
- Onboarding — si no hay usuario local, se pide nombre + avatar antes de entrar.

---

## Fases de ejecución

### Fase 1 — Identidad local ✅ objetivo
- Usuario local (userId + nombre + avatar) en `localStorage`.
- Pantalla de bienvenida/onboarding la primera vez.
- Hook `useUser`.

### Fase 2 — Grupos + Home
- Modelo de grupos en Firebase (crear / unirse).
- Lista local de "mis grupos" (`deg:groups`).
- Home con la lista de grupos, crear y unirse por código/link.

### Fase 3 — Pantalla de grupo
- Miembros (avatares + roles), tipo de votación, lista de propuestas.
- Suscripción realtime al grupo (`useGroup`).

### Fase 4 — Propuestas y votación
- Crear propuesta (cualquier miembro), eligiendo tipo de voto (Sí/No o multiopción).
- Pantalla de propuesta: votar, resultado en vivo, cerrar/reabrir.
- Reutiliza la lógica pura existente (`lib/results.ts`, `lib/roomCode.ts`).

### Fase 5 — Estética pastel + momento del ganador
- Design tokens pastel (paleta, tipografía redondeada, formas blandas).
- Micro-interacciones y transiciones suaves; UI optimista al votar.
- **Momento del ganador:** la pantalla se baña en el color pastel de la opción ganadora, mensaje gigante con entrada suave, festejo delicado (confeti pastel), count-up. Estado de empate especial. Respeta `prefers-reduced-motion`.

---

## Backlog (futuro, no en esta tanda)

Ideas registradas para más adelante:

- **Más modos de votación:** puntos/presupuesto, ranking, aprobación, torneo mano a mano, termómetro (1-5), veto.
- **Modo "Todos Proponen":** fase de lluvia → votación → rondas de runoff.
- **Control de participación:** esperar a N votantes, quórum configurable, timer por propuesta, bloquear sala.
- **Reversibilidad:** cambiar el voto, reabrir/deshacer decisiones, "otra ronda".
- **Contexto por propuesta:** foto, link, ubicación de Maps, comentarios.
- **Plantillas:** "¿Dónde comemos?", "¿Qué serie?", "Elegir fecha".
- **Seguridad (endurecer reglas DB):** validación de estructura/tamaño en `database.rules.json`, impedir borrar votos ajenos, auto-expiración de datos viejos, considerar Firebase Anonymous Auth + App Check.

---

## Plan creativo v2 — "Que el grupo se sienta presente en la sala"

Norte: la superpotencia de la app es la **co-presencia en tiempo real**. Todos los epics empujan a que *se sienta al grupo moverse*.

### Epic A — La sala viva ⭐ (EN CURSO)
- **Avatares que toman partido:** cada miembro presente es un avatar que se desliza al lado Sí/No al votar; el indeciso queda flotando en el centro.
- **Reacciones flotantes:** tirar 😂🔥👏 que suben por la pantalla de todos.
- **Presencia:** mostrar quién está en la sala ahora (aunque no haya votado).
- Latido colectivo cuando votan todos · sonido + háptica.

### Epic B — El que canta (facilitador)
- Cola de propuestas rápidas + modo presentador con botón "Siguiente" que resetea la sala.
- Modo proyector para tirar a una pantalla grande.

### Epic C — Más formas de decidir
- Voto por **intensidad** (mantener apretado), voto secreto con reveal, carta de veto, ranking/puntos/aprobación.

### Epic D — Memoria del grupo
- Historial de decisiones + **stats de personalidad** del grupo (cuánto dice Sí, el más indeciso, tiempo promedio).

### Epic E — Sin fricción
- PWA instalable, QR para unirse, push ("te están esperando"), compartir resultado como imagen.

### Epic F — Cimientos
- Endurecer reglas DB, login anónimo (1 persona = 1 voto real), offline, accesibilidad.
```
