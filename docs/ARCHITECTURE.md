# Arquitectura Modular — Argos Web MVP

Arquitectura **en capas (Config · Modelo · Servicio · Vista)** usando **ES Modules nativos** (`type="module"`), sin paso de compilación ni bundler, lista para desplegar directamente en **GitHub Pages** y escalar a un producto real sin reescribir la lógica de negocio.

```
03_Web_MVP/
├── .nojekyll                  # Evita procesamiento Jekyll en GitHub Pages
├── index.html                 # Punto de entrada y layout semántico
├── assets/css/styles.css      # Sistema visual (tokens CSS + responsive)
├── docs/
│   ├── ARCHITECTURE.md        # Este documento (capas y contratos)
│   └── ROADMAP.md             # Hoja de ruta MVP → Piloto → Producción
└── src/
    ├── config/pricing.js      # Única fuente de verdad de tarifas (12% / 88%)
    ├── models/
    │   ├── nodeModel.js       # Esquema MakerNode + semilla demo RM
    │   └── orderModel.js      # Esquema DemoOrder + fábrica
    ├── services/
    │   ├── storageService.js  # Adaptador localStorage (reemplazable por API)
    │   ├── stlParser.js       # Lectura binaria .STL local (volumen/peso/horas)
    │   ├── pricingService.js  # Cálculo puro de cotización y reparto
    │   └── dispatchService.js # Filtrado y asignación tipo Uber (scoring/comuna)
    ├── views/
    │   ├── quoteView.js       # UI cotizador + dropzone .STL
    │   ├── nodesView.js       # UI red de nodos + filtros + KPIs hero
    │   ├── ordersView.js      # UI pedidos simulados + modal escrow
    │   └── makerFormView.js   # UI formulario onboarding ligero
    ├── utils/format.js        # Formateo CLP, selector DOM, escapeHTML
    └── main.js                # Bootstrap y cableado de eventos entre capas
```

## Contratos entre capas (reglas de dependencia)
1. **`config/`** no importa nada.
2. **`models/`** define estructuras de datos y fábricas puras (sin DOM ni red).
3. **`services/`** contiene lógica de negocio pura o adaptadores de I/O (`storageService`). Nunca manipula el DOM.
4. **`views/`** solo lee/actualiza el DOM y delega lógica a `services/` mediante callbacks inyectados por `main.js`.
5. **`main.js`** es el único punto que conecta estado, servicios y vistas.

## Cómo evolucionar a backend real
- Reemplazar únicamente **`src/services/storageService.js`** por llamadas `fetch()` hacia Supabase / Firebase / REST API manteniendo los mismos contratos `MakerNode` y `DemoOrder`.
- Integrar pasarela de pagos con retención (*escrow*) en un servicio separado (`paymentService.js`) y un slicer real en servidor para `.STL`/`.3MF`.
