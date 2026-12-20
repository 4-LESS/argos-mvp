# Roadmap — Argos

## Fase 1 · MVP de Validación Académica (Dic 2026 – Ene 2027)
- [x] Arquitectura modular en capas (Config · Modelo · Servicio · Vista) sin bundler.
- [x] Cotizador estandarizado interactivo (`$/g` + `$/h` + setup, reparto 88%/12%).
- [x] Lectura local de `.STL` binario (volumen, gramos y horas aproximadas).
- [x] Directorio demo de nodos RM con scoring dinámico tipo Uber y filtro B2B (≥ 4,7).
- [x] Simulación de pedido protegido (*escrow*) y onboarding ligero de makers (`localStorage`).
- [ ] Publicar en **GitHub Pages** y grabar video corto de demo para **Denis Ogaz (Full 3D)**.
- [ ] Ajustar tarifas y reglas según retroalimentación de la validación experta.

## Fase 2 · Piloto Real en RM (Año 1)
- [ ] Backend real (Supabase: Auth + Postgres + Storage temporal de `.STL` con NDA).
- [ ] Slicer automático en servidor (PrusaSlicer/OrcaSlicer CLI) para cotizaciones exactas.
- [ ] Pasarela real con retención/liquidación (Mercado Pago / Flow / Webpay).
- [ ] Flujo real de foto pre-despacho y calificación bilateral post-entrega.
- [ ] Primeros 25 nodos activos en RM (meta Año 1: 900 P2P + 60 B2B).

## Fase 3 · Escalamiento Multi-Nodo y Expansión (Años 2–5)
- [ ] Mini-bodega / hub compartido en RM (Año 2) → bodega + oficina central (Año 3).
- [ ] Fragmentación automática de lotes B2B (10–100+ u) con control por muestreo QA.
- [ ] Integración API con couriers locales (Uber Flash, Starken, Chilexpress).
- [ ] Expansión a Valparaíso/Concepción (Año 3) y cobertura nacional (Años 4–5).
