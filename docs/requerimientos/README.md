# Requerimientos — EduConnect

Esta carpeta contiene la documentación formal de requerimientos del sistema **EduConnect**, derivada del análisis de Core del Negocio → Primera Descomposición → Casos de Uso Expandidos, documentado en `docs/casos_uso/core_to_req/core_to_requirements.md`.

## Contenido de esta carpeta

| Archivo | Contenido |
| :--- | :--- |
| `RFs-requerimientos-funcionales y de restriccion.md` | **Parte 1:** Requerimientos Funcionales (RF-001 a RF-025), organizados por módulo y trazados a su HU y a su CU origen. **Parte 2:** Requerimientos No Funcionales (RNF-001 a RNF-011), organizados por atributo de calidad (seguridad, rendimiento, usabilidad, disponibilidad, mantenibilidad). **Parte 3:** Requerimientos de Restricción (RR-01 a RR-08), derivados de los Drivers de Restricción (DR) del proyecto. |
| `EASCs-requerimientos-calidad.md` | Escenarios de Atributos de Calidad (EAC-01 a EAC-06), documentados con la plantilla completa (estímulo, fuente, entorno, artefacto, respuesta esperada y medida de la respuesta) — respaldan con un escenario medible a varios de los RNF. |

## Cómo se generó esta documentación

1. Se identificó el **Core del Negocio** (caja negra, un solo caso de uso) — ver `0.1-core.md`.
2. Se realizó la **primera descomposición** en procesos de negocio (CU1–CU4) — ver `0.2-primera-descomposicion.md`.
3. Se **expandieron** los procesos críticos en CDU expandidos (`CU1-1`, `CU2-3`, etc.) — ver `0.3-cun-expandidos.md` y `0.3.1-descripciones-textuales.md`.
4. De cada CDU expandido se derivó un **Requerimiento Funcional (RF)**.
5. De los **Drivers de Restricción (DR)** del proyecto (tecnología, metodología, académicos) se derivaron los **Requerimientos de Restricción (RR)**.
6. De los escenarios identificados en el taller de atributos de calidad se derivaron los **EAC**.

## Convenciones de nomenclatura

- **RF-0XX**: Requerimiento Funcional. Trazable a una Historia de Usuario (HU-0XX) y a un CDU expandido (`CU_x-y`).
- **RNF-0XX**: Requerimiento No Funcional. Describe una condición de calidad exigible al sistema, organizado por atributo (seguridad, rendimiento, usabilidad, disponibilidad, mantenibilidad).
- **RR-0X**: Requerimiento de Restricción. Describe una limitación externa (tecnológica, legal, de presupuesto, de interfaz u organizacional) impuesta al equipo, no una condición de calidad. Siempre trazable a un Driver de Restricción (`DR-0X`).
- **EAC-0X**: Escenario de Atributo de Calidad. Versión medible y expandida (estímulo/respuesta/medida) de uno o varios RNF, trazable a uno o más CDU expandidos y a un atributo de calidad (ISO 25010).

## Trazabilidad

Las matrices de trazabilidad completas (Stakeholders vs RF, RF vs CU, RF vs RF, Stakeholders vs CU) se encuentran en `docs/casos_uso/core_to_req/core_to_requirements.md`, sección 10.

## Documentos relacionados

- `docs/casos_uso/core_to_req/core_to_requirements.md` — Core, primera descomposición, stakeholders, ON, CAR, CDU expandidos, RF, EAC, DR y matrices de trazabilidad.
- `docs/casos_uso/0.1-core.md`, `0.2-primera-descomposicion.md`, `0.3-cun-expandidos.md`, `0.3.1-descripciones-textuales.md` — Documentación detallada de casos de uso (Core → CDU expandidos con formato de lenguaje natural estructurado).