# Guía Maestra del Proyecto: El Reparto 3D

Documento de referencia y traspaso técnico para continuar el desarrollo de **El Reparto 3D** con Claude u otro asistente de programación.

---

## 1. De qué va el juego

**El Reparto 3D** es un juego **web/móvil 2.5D isométrico low-poly** (Three.js + React + TypeScript + Vite + Tailwind CSS) de **roleplay urbano, economía y supervivencia cotidiana tipo GTA + Los Sims ambientado en la Cuba contemporánea**.

- **Cámara**: Ortográfica isométrica 2.5D (`OrthographicCamera`) con zoom ajustable (`+` / `-` o rueda del ratón).
- **Escala del mapa**: Mundo abierto de **`1000 × 1000 m`** (`x: -500..500`, `z: -500..500`), dividido en **14 distritos** y **46 puntos de interés (POIs)**.
- **Estilo técnico**: 100% WebGL/Three.js nativo sin Unity/Unreal/Godot, sin assets externos (texturas generadas en `<canvas>` y audio procedural con Web Audio API). Optimizado para dispositivos modestos (4 GB RAM) mediante `InstancedMesh` para el skyline exterior, faroles y palmas.
- **Idioma**: Toda la interfaz y textos están en **español cubano**.

---

## 2. Stack y scripts (`package.json`)

- **Frontend**: React `19`, TypeScript `7`, Vite `8`, Tailwind CSS `4` (`@tailwindcss/vite`), Three.js `0.188`, `lucide-react`.
- **Dependencias adicionales instaladas**: `express`, `dotenv`, `@google/genai` (incluidas en el template; actualmente la app funciona como SPA cliente con persistencia en `localStorage`).
- **Scripts disponibles**:
  - `npm run dev` → `vite --port=3000 --host=0.0.0.0`
  - `npm run build` → `vite build`
  - `npm run lint` → `tsc --noEmit`
  - `npm run preview` → `vite preview`
- **PWA**: Configurado con `/public/manifest.webmanifest` y `/public/icon.svg`, enlazados en `/index.html`.

---

## 3. Estructura completa del proyecto

### Raíz y configuración
- `/index.html` — Entrada HTML, metadatos y enlaces PWA.
- `/metadata.json` — Nombre (`El Reparto 3D`) y descripción.
- `/package.json` — Dependencias y scripts.
- `/public/manifest.webmanifest` y `/public/icon.svg` — Recursos PWA instalables.
- `/src/main.tsx` y `/src/index.css` — Bootstrap de React y estilos Tailwind (`@import "tailwindcss";`).
- `/src/App.tsx` — Orquestador principal: escena Three.js, cámara 2.5D, colisiones, loop principal, sigilo PNR, clima dinámico, tráfico, eventos diarios, atajos de teclado y conexión con todos los modales y el HUD.

### `/src/core` — Sistemas base
- `gameLoop.ts` — Loop `requestAnimationFrame` con `dt` acotado y detección de WebGL por software (`detectSoftwareGl`).
- `saveSystem.ts` — Guardado atómico en `localStorage` (`.tmp` → parsea/valida → respalda `.bak` → promueve a `el_reparto_mvp_save.json`).
- `migrations.ts` — Migraciones automáticas de guardado `v1 → v2 → v3 → v4 → v5`.
- `audioEngine.ts` — Audio procedural (efectos de venta, abastecimiento, obra, error y clic) + **radio cubana en vivo** con 3 modos (`off`, `son` con clave/maraca/tumbao, `malecon` chill).
- `eventBus.ts` — Bus de eventos desacoplado (`toast:show`, `save:updated`, `plot:upgraded`, `power:changed`).

### `/src/data` — Datos, balance y catálogos
- `balance.ts` — Constantes de tiempos de apagón (`45s` ON / `35s` OFF), velocidades, radios de interacción, parámetros NPC y colisiones base.
- `defaultPlot.ts` — Esquema TypeScript completo `SaveData` (`v1` a `v5`) y estado inicial (`DEFAULT_PLOT_V1`).
- `cubaProvinces.ts` — Las **16 provincias de Cuba** con perfiles asimétricos (apagones, agua, renta, tasa CUP/USD) y oficios.
- `rpContent.ts` — **6 facciones RP** (`ciudadano`, `cuentapropista`, `policia`, `inspector`, `medico`, `influencer`), **5 trabajos estatales**, **7 categorías de Revolico** + anuncios iniciales, opciones del **editor de avatar** y **4 paletas arquitectónicas** (`habana`, `pinar`, `centro`, `oriente`).
- `worldMap.ts` — Definición de los **14 distritos**, **12 segmentos de avenidas**, **46 POIs** y colisiones del núcleo.
- `expansionContent.ts` — Estado y catálogos de la expansión (`el_reparto_expansion_v1`): vehículos, climas, libreta, boletines de radio, metas de clan, padrinos, subastas de locales, mejoras de casa, **5 habilidades**, **4 vecinos**, **4 solares extra**, **averías del hogar**, **eventos del reparto** y **rutas de reparto en motorina**.
- `roadmapSeed.ts` — Datos y utilidades de la **Hoja de Ruta** interna (`formatRoadmapMarkdown`, ordenamiento y seed).

### `/src/gameplay` — Lógica de juego modular
- `vendorSystem.ts` — Compra de stock, ventas en la carretilla, recarga en La Bodega y bono `+25%` durante apagones con luz.
- `npcSpawner.ts` — Cola de vecinos compradores frente a la carretilla con burbujas proyectadas en pantalla y barra de paciencia.
- `buildSystem.ts` — Construcción modular de tu solar en **3 fases** (`Losa / Cimentación`, `Muros y puerta`, `Placa y panel solar`).
- `lifeSystem.ts` — Ciclo de días, cortes de agua, tanque, necesidades base (`Energía`, `Hambre`, `Agua`, `Ánimo`), licencia TCP, cambio `CUP ↔ USD` y viaje interprovincial.

### `/src/world` — Motor y construcción 3D
- `textures.ts` — Generador procedural de texturas en `<canvas>` (asfalto, aceras, etc.) sin archivos externos.
- `barrioBuilder.ts` — Bloque principal del reparto, jugador 3D personalizable, vehículos manejables (`bicitaxi`, `motorina`, `almendron`), guagua pública, carretilla, La Bodega, EcoFlow visible y paletas arquitectónicas por provincia.
- `plotRenderer.ts` — Render visual progresivo de las 3 fases del solar construible.
- `blackoutController.ts` — Ciclo dinámico **Luz ON / Apagón**, iluminación solar/nocturna, faroles/ventanas reactivas y batería de lámpara portátil.
- `cityExpansion.ts` — Carreteras de 1000 m, Malecón y mar Caribe, `InstancedMesh` del skyline exterior y palmas, patrulla y almendrón centrales, beacons de POIs, **lluvia 3D dinámica** e integración con `outerDistricts` y `barrioLife`.
- `outerDistricts.ts` — 10 landmarks exteriores con carteles (Piquera Miramar, Cupet Autopista, Depósito Marianao, Vedado 23 y L, Piquera Alamar, Casa Mayelín, Agro Guanabacoa, Puerto Este, Faro La Puntilla, Costa Este), faroles de autopista conectados al apagón, **11 vehículos de tráfico** y **2 patrullas PNR de autopista** con anillos de detección.
- `barrioLife.ts` — Lugares icónicos de Cuba (Coppelia, ETECSA Wi-Fi, Barbería, Policlínico, Escuela, Ponchera, Panadería, Dominó, Guarapo, Cancha, Tienda MLC, Fábrica de Tabaco, Camión de Mercancía, 4 Solares en venta), **Playa del Este** (arena, olas animadas, sombrillas, ranchón, muelle de pesca y bote), mobiliario urbano (paradas, tanques elevados, contenedores, banderitas), colas visibles, **12 vecinos caminando** y **3 perros callejeros**.

### `/src/ui` — Interfaz y modales (17 componentes)
- `TitleScreen.tsx` — Pantalla inicial.
- `Hud.tsx` — HUD principal (CUP/USD/Stock/Ventas, necesidades, provincia/día, alertas PNR/Reconociendo/Calabozo/Cadena de atracos/Entrega activa, energía/batería, joystick táctil, botón contextual, radar y accesos rápidos).
- `Joystick.tsx` — Joystick virtual táctil para móvil.
- `Minimap.tsx` — Radar compacto y mapa expandible `1000 × 1000` con viaje rápido (*botella*) a cualquier POI.
- `BuildModal.tsx` (`B`) — Construcción F1–F3, electrodomésticos/mejoras de casa y acceso directo al interior.
- `CubaMapModal.tsx` (`M`) — Mapa SVG interactivo de las **16 provincias** de Cuba.
- `LifeModal.tsx` (`V`) — Pestañas: **Sims** (8 necesidades), **Habilidades** (5 skills, amistad con vecinos + regalos, evento del reparto, entregas en motorina), **Oficios**, **Solares** (compra/alquiler/cobro de rentas) y **Cambio** (licencia TCP y CUP↔USD).
- `JobsFactionsModal.tsx` (`J`) — Selección de las 6 facciones RP, 5 trabajos estatales, clips de influencer y cocinar con carbón.
- `RevolicoModal.tsx` (`R`) — Mercado local (comprar EcoFlow, kit solar, carbón, combustible, agua, combos, cemento) y publicar/borrar anuncios propios.
- `CharacterEditorModal.tsx` (`C`) — Editor 3D en vivo (nombre, piel, guayabera/camisa, pantalón, sombrero/gorra).
- `TransportWeatherModal.tsx` (`T`) — Piqueras, compra/cambio de vehículo (`pie`, `bicitaxi`, `motorina`, `almendron`), clima dinámico y preparación ciclónica (reforzar techo, llenar bidones).
- `LibretaModal.tsx` (`K`) — Turno/cola en La Bodega, cupos diarios subvencionados y reventa.
- `CommunityModal.tsx` (`N`) — Boletines de **Radio** (modifican precios/tasa USD) + selector de emisora en vivo, **Clanes de barrio** (metas vecinales), **Padrinos** (cosméticos con CUP del juego) y **Subastas** de locales.
- `InteriorModal.tsx` (`I` o visitar amigo) — Interior de tu casa y de **Yosvani, Dayana, Reinier y Mayelín**: dormir, cocinar (fogón o carbón), agua fría, TV/música, cargar equipo, ducharse, enconcharse (enfriar búsqueda PNR), reparar averías del hogar y **caleta segura** (dinero inmune a fianzas).
- `PlaceActionModal.tsx` (`E` en servicios/solares) — Menú interactivo contextual para los 12 lugares icónicos cubanos y los 4 solares en venta.
- `RoadmapModal.tsx` (`H`) — Hoja de ruta interactiva (agregar, priorizar, cambiar estado, borrar, exportar Markdown).
- `DebugPanel.tsx` — Herramientas de prueba (forzar apagón, batería, +500 CUP, simular JSON corrupto, simular migración v1, reiniciar).

---

## 4. Controles y atajos de teclado

| Tecla | Acción |
| --- | --- |
| `WASD` / Flechas / Joystick | Moverse (alineado a la cámara isométrica) |
| `E` / `Espacio` | Acción contextual (vender, abastecer, construir, entrar, robar, patrullar) |
| `L` | Encender/apagar lámpara portátil |
| `B` | Construir Solar y mejoras de casa |
| `M` | Mapa de las 16 provincias de Cuba |
| `V` | Vida Sims, habilidades, vecinos, eventos, entregas, oficios, solares y cambio |
| `R` | Revolico |
| `J` | Empleos estatales y facciones RP |
| `C` | Editor de personaje 3D |
| `T` | Piqueras, vehículos y clima |
| `K` | Libreta y cola en bodega |
| `N` | Radio en vivo, clanes, padrinos y subastas |
| `I` | Entrar al interior de tu casa |
| `H` | Hoja de Ruta |
| `+` / `-` / Rueda | Zoom de cámara 2.5D |
| `Esc` | Cerrar modal abierto o pausar |

---

## 5. Persistencia de datos (dos claves en `localStorage`)

1. **`el_reparto_mvp_save.json`** (escritura atómica con `.tmp` y respaldo `.bak`, esquema `v5`):
   - Jugador (`money_cup`, `total_sales`, `reputation`).
   - Energía (`is_blackout`, `cycle_elapsed_sec`, `lamp_battery`, `lamp_max_battery`).
   - Carretilla (`stock`, `max_stock`, `unit_cost`, `unit_price`, `blackout_price_bonus`).
   - Solar construible (`current_phase`, `phases`).
   - Ajustes y stats (`muted`, `lamp_enabled`, `blackout_sales`, `blackouts_survived`).
   - `life`: día, provincia, rol, licencia TCP, conducta, saldo USD, corte de agua, tanque, 4 necesidades base y multas.
   - `rp`: nombre, facción, vivienda, avatar 3D, gasolina, EcoFlow, kit solar, carbón, seguidores y anuncios propios.
   - `roadmap`: lista de tareas/ideas editables.

2. **`el_reparto_expansion_v1`**:
   - Vehículo activo/comprados, clima actual, techo reforzado, bidones para ciclón.
   - Índice de boletín y emisora de radio en vivo, `stashCup` (caleta segura).
   - Libreta diaria, clan/aportes, padrinos, pujas/locales subastados, mejoras de casa.
   - `extraNeeds` (`hygiene`, `social`, `fun`, `health`).
   - `skills` (`cocina`, `mecanica`, `carisma`, `electricidad`, `calle`, XP `0..1000`).
   - `relationships` (`yosvani`, `dayana`, `reinier`, `mayelin`, `0..100`).
   - `ownedPlots`, `rentedPlots`, `lastRentDay`, `homeFault`, `activeEventIndex`, `lastEventDay`, `activeDeliveryId`, `fishCaught`.

---

## 6. Lo que YA está hecho

- [x] Mundo 3D/2.5D ortográfico de `1000 × 1000 m` con 14 distritos y 46 POIs.
- [x] Ciclo de apagones, faroles reactivos, lámpara portátil y bono `+25%` en ventas.
- [x] Carretilla de café/pan con cola de vecinos y burbujas de paciencia.
- [x] Construcción modular del solar en 3 fases + 4 mejoras de casa + 4 solares extra comprables/alquilables.
- [x] 16 provincias de Cuba con 4 paletas arquitectónicas y mapa SVG.
- [x] 6 facciones RP, 5 trabajos estatales, Revolico local, editor 3D de personaje e influencer.
- [x] Piqueras + 4 vehículos con modelos 3D (`pie`, `bicitaxi`, `motorina`, `almendron`).
- [x] Clima dinámico (`soleado`, `nublado`, `lluvia`, `ciclon`) con lluvia 3D que reduce visión de la PNR.
- [x] Robos/atracos libres con sigilo real (`Prófugo · sin ID` vs `Circulado`, barra `Reconociendo %`, calabozo y **atracos en cadena** hasta `×5` / doble botín en 90 s).
- [x] Patrullas PNR (1 central + 2 en autopista), tráfico exterior y 10 landmarks exteriores con carteles y colisiones.
- [x] Libreta de abastecimiento y cola en La Bodega.
- [x] Radio procedural en vivo (`Son del Reparto`, `Malecón Chill`, silencio), boletines económicos, clanes, padrinos (solo CUP) y subastas de locales.
- [x] Interiores visitables (tu casa + 4 amigos) con **caleta segura** protegida de fianzas, ducha y averías reparables.
- [x] 12 lugares icónicos cubanos interactivos (`Coppelia`, `ETECSA Wi-Fi`, `Barbería`, `Policlínico`, `Escuela`, `Ponchera`, `Panadería`, `Dominó`, `Guarapo`, `Cancha`, `Playa del Este`, `Muelle de Pesca`) + 3 nuevos puntos de golpe (`Tienda MLC`, `Fábrica de Tabaco`, `Camión de Mercancía`).
- [x] Vida Sims ampliada: 8 necesidades, 5 habilidades con nivel y perks reales, relaciones con 4 vecinos, eventos diarios del barrio y repartos en motorina.
- [x] Playa del Este con arena, olas animadas, sombrillas, ranchón, muelle y bote; mobiliario urbano, colas visibles, 12 vecinos caminando y 3 perros callejeros.
- [x] Audio procedural, guardado atómico con migraciones `v1→v5`, Hoja de Ruta editable y manifest PWA.

---

## 7. Lo que FALTA (pendientes y próximos pasos)

1. **Multijugador real con Firebase** *(único ítem `en_progreso` en la hoja de ruta)*:
   - Firebase Auth (Google / anónimo) + Firestore (`players/{uid}`, chat por provincia con `limit()`, Revolico global en vivo, facciones operadas por jugadores reales y visitas reales a casas de amigos).
   - **Regla crítica**: NO escribir en Firestore por fotograma; sincronizar posición/estado a baja frecuencia o por eventos/acciones.
   - Sincronizar `el_reparto_mvp_save.json` y `el_reparto_expansion_v1` en la nube al iniciar sesión.

2. **Mejoras recomendadas a futuro (opcionales)**:
   - Service Worker real para caché offline completo de la PWA y pruebas en móvil real de 4 GB RAM.
   - Construcción 3D visible sobre los **4 solares extra** comprados (casa/placa/cartel *"EN ALQUILER"*).
   - Ampliar personalización visual del avatar 3D (peinados, mochilas, ropa típica, efecto visual del corte de barbería).
   - Inventario real de objetos (pescado, carbón, medicinas, paquetes de entrega, anuncios de Revolico) y comercio directo entre jugadores.
   - Minijuegos cortos interactivos (dominó, pesca con barra de tiempo, reparar cortocircuito).
   - Ciclo día/noche astronómico independiente del apagón y faros reales en vehículos.

---

## 8. Reglas técnicas obligatorias para continuar con Claude

1. **No usar `backdrop-filter`** encima del canvas WebGL (usar fondos `rgba(...)` o colores sólidos en los modales).
2. **No romper el guardado `v5`** (`el_reparto_mvp_save.json`) ni `el_reparto_expansion_v1`; agregar siempre campos opcionales con valores por defecto en `loadExpansionState` o una nueva migración `v5 → v6`.
3. **No usar `window.alert`, `window.confirm` ni `window.open`**; usar siempre `showToast` o `eventBus.emit('toast:show', ...)`.
4. **Cuidar el rendimiento**: usar `InstancedMesh` para objetos repetidos en el mapa de `1000 × 1000 m` y mantener `dispose()` limpio al desmontar.
5. **No renombrar la app** (`El Reparto 3D`) ni agregar librerías pesadas o assets externos dependientes de CDN.
6. **Verificar siempre** con `npm run lint` (`tsc --noEmit`) y `npm run build` tras cada cambio.
7. **Refactor gradual de `src/App.tsx`**: conviene extraer `placeActions.ts` y `heistSystem.ts` a `/src/gameplay/` antes de integrar Firebase para mantener el código modular y fácil de mantener.

---

*Prompt rápido sugerido para iniciar con Claude:*
> Lee `GUIA_PROYECTO_EL_REPARTO_3D.md` completo antes de tocar código. Respeta todas las reglas de la sección 8 (sin `backdrop-filter`, sin romper guardado `v5`, sin `alert/confirm`, `InstancedMesh`, y verificar con `npm run lint && npm run build`). Ahora quiero avanzar con: **[escribe aquí la tarea]**.
