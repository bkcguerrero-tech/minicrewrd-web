# Mapa técnico — Mini Crew RD
Verificado por árbol GitHub 2026-12-30.
- index.html: entrada del sitio. Inspeccionar dependencias y enlaces antes de editar.

- `/encuentros/` y `/admin/`: proxy restringido del Worker a TSMC mediante service binding; no copia datos. `src/club-proxy.mjs`; `tests/club-proxy.test.mjs`. Preview sin binding de producción; solo dominio oficial autorizado.
