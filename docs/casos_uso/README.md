# Casos de Uso — EduConnect

Esta carpeta contiene el modelado de casos de uso del proyecto EduConnect. El recorrido parte del core del negocio, pasa por la primera descomposición y termina con los casos de uso expandidos y sus descripciones textuales.

## Contenido de la carpeta

`0.1-core.md`
Presenta el core del negocio como un único caso de uso de alto nivel, junto con los actores que interactúan con el negocio.

`0.2-primera-descomposicion.md`
Descompone el core en los procesos generales del negocio (16 casos de uso) y muestra los actores relacionados con cada uno.

`0.3-cun-expandidos.md`
Expande los 3 procesos críticos identificados en la primera descomposición (Registrarse, Iniciar Sesión, Programar Sesión) en casos de uso más específicos. Incluye ejemplos de relaciones `<<include>>` y `<<extend>>`.

`0.3-descripciones-textuales.md`
Documenta los casos de uso expandidos mediante actores, propósito, resumen, condiciones previas, secuencia normal, excepciones y condiciones posteriores. Incluye una plantilla vacía para nuevos casos de uso.

## Diagramas

Todos los diagramas se generan a partir de código PlantUML — ver `codigo_plantUML.md` en esta misma carpeta — y se exportan como imagen dentro de `img/`.

## Materiales de referencia

- [Código PlantUML de todos los diagramas](./codigo_plantUML.md)

## Flujo de trabajo

1. Definir el core y los actores.
2. Identificar todos los procesos de la primera descomposición.
3. Expandir cada proceso crítico en casos de uso específicos.
4. Documentar cada caso de uso con la plantilla textual.