# Visita Virtual 3D · Vivienda Nº 6

Gemelo digital arquitectónico 100% estático (HTML5, CSS3, ES Modules y **Three.js**) de **Vivienda Nº 6 (Villas del Prado de la Lana, Palencia)**, optimizado prioritariamente para **móviles (iOS Safari y Android Chrome)** y desplegable directamente en **GitHub Pages** sin servidor ni paso de compilación.

## Características principales

- **Fidelidad arquitectónica a las 3 plantas (`assets/planos.pdf`):**
  - **Planta Sótano (`P-1`):** Garaje de 2 plazas (41,67 m²), Cuarto de Aerotermia con inversor fotovoltaico (26,25 m²), Vestíbulo de Independencia y Trastero (5,79 m²).
  - **Planta Baja (`P0`):** Vestíbulo, Estar-Comedor (21,16 m²), Cocina a medida con isla bicolor y TV mural fiel a `assets/cocina_idea.jpg` (17,86 m²), Dormitorio 4 invitados/despacho (12,40 m²), Baño 3 (5,13 m²), Terraza Sobreelevada (20,99 m²) y Porche Cubierto.
  - **Planta Primera (`P1`):** Suite Principal (Dormitorio 1, Vestidor en U, Baño 1 y Terraza de 20,82 m²), Dormitorio infantil niña de 4 años (Dormitorio 2), Dormitorio bebé 1 año (Dormitorio 3) y Baño 2.
  - **Exterior y urbanización (`assets/urbanizacion_1/2/3.jpg`):** Fachada en piedra travertino y pizarra antracita, barandillas de vidrio ahumado, viviendas colindantes, jardín delantero con rampa al 4% y patio trasero de 75,42 m².
- **Escala humana real:** Cámara fija a **1,70 m** sobre cada planta y peldaño, FOV arquitectónico adaptativo (`62°–70°`) y recorrido fluido por las escaleras entre las 3 plantas.
- **Renderizado PBR optimizado para móvil:** `ACESFilmicToneMapping`, sombras suaves `PCFSoftShadowMap`, mapa de entorno HDR procedural (`PMREMGenerator`), `devicePixelRatio` limitado a `2` e iluminación interior adaptativa por planta.
- **Navegación fluida libre:** En escritorio camina por toda la vivienda y sube/baja escaleras con las **flechas del teclado (`↑ ↓ ← →`)** o `WASD` (arrastra con el ratón para mirar); en móvil utiliza el **joystick virtual minimalista** (pulgar izquierdo) para desplazarte mientras arrastras la pantalla para mirar en 360° simultáneamente.

## Estructura del proyecto

```text
.
├── index.html               # Entrada HTML5 + pantalla de carga + UI minimalista
├── styles.css               # Diseño glassmorphism mobile-first (safe-area iOS)
├── app.js                   # Orquestador principal Three.js y ciclo de renderizado
├── assets/                  # Referencias arquitectónicas (planos y fotografías)
│   ├── planos.pdf
│   ├── cocina_idea.jpg
│   ├── urbanizacion_1.jpg
│   ├── urbanizacion_2.jpg
│   └── urbanizacion_3.jpg
└── js/
    ├── vendor/three.module.min.js  # Three.js r170 empaquetado localmente
    ├── config.js            # Cotas maestras, alturas, colores y parámetros de cámara
    ├── textures.js          # Texturas PBR procedurales (piedra, roble, mármol, lino...)
    ├── materials.js         # Librería PBR compartida
    ├── lighting.js          # Cielo HDR PMREM, sol y luces interiores por planta
    ├── geometry-helpers.js  # Constructores de muros con huecos, ventanas, puertas y armarios
    ├── architecture.js      # Estructura exacta de las 3 plantas y escaleras superpuestas
    ├── exterior.js          # Urbanización, calle, vecinos, jardines y vegetación
    ├── kitchen.js           # Cocina fiel a cocina_idea.jpg
    ├── furniture-p0.js      # Interiorismo Planta Baja y Porche
    ├── furniture-p1.js      # Interiorismo Planta Primera (padres, 4 años, bebé 1 año)
    ├── furniture-sotano.js  # Equipamiento Garaje, Aerotermia y Trastero
    ├── collision.js         # Superficies transitables, escaleras continuas y colisiones suaves
    ├── waypoints.js         # Puntos de acceso rápido del menú y selector de plantas
    ├── navigation.js        # Movimiento libre con flechas/WASD y giro 360° con inercia
    └── ui.js                # Controles flotantes y selector de plantas/estancias
```

## Cómo publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube todos los archivos de esta carpeta a la rama `main`:
   ```bash
   git init
   git add .
   git commit -m "Visita virtual 3D Vivienda Nº 6"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
   git push -u origin main
   ```
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**, selecciona la rama **`main`** y la carpeta **`/ (root)`**, y pulsa **Save**.
4. En unos segundos tu visita virtual estará disponible en `https://<tu-usuario>.github.io/<tu-repo>/` (compatible directamente con iPhone Safari y Android Chrome).

## Cómo probar en local

Como el proyecto usa **ES Modules**, ábrelo mediante cualquier servidor estático local (en lugar de `file://`):

```bash
python3 -m http.server 8080
```

Y abre `http://localhost:8080` en tu navegador (o desde tu móvil conectado a la misma red Wi-Fi usando la IP local de tu equipo).

## Cómo personalizar medidas, colores o archivos de referencia

- **Medidas, cotas y paleta de colores:** edita [`js/config.js`](./js/config.js).
- **Puntos de vista y estancias del menú:** edita [`js/waypoints.js`](./js/waypoints.js).
- **Acabados y materiales PBR:** ajusta texturas en [`js/textures.js`](./js/textures.js) o rugosidad/brillo en [`js/materials.js`](./js/materials.js).
- **Archivos de referencia:** sustituye o añade planos/fotografías en la carpeta [`assets/`](./assets/) conservando los nombres (`planos.pdf`, `cocina_idea.jpg`, `urbanizacion_1.jpg`, `urbanizacion_2.jpg`, `urbanizacion_3.jpg`).
