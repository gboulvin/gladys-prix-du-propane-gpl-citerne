# Prix du propane / GPL citerne

Coste de recargar una cisterna de propano (GLP) de Antargaz, Primagaz y Butagaz, calculado a partir de tarifas por kg.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Prix du propane / GPL citerne** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor y cree el dispositivo **Cisterna GLP** desde la lista de dispositivos de la integración.

## Configuración

- **Proveedor**: Antargaz, Primagaz o Butagaz.
- **Capacidad de la cisterna**, **nivel actual** y **nivel objetivo** (85 % como máximo, límite legal).
- **URL de la fuente de precios** (opcional, https): un JSON como `{"antargaz": 2.05, "primagaz": 1.98, "butagaz": 2.1}` en € por kg. Sin ella se usa una tarifa de referencia indicativa: para cifras reales, indíquela o fije un **precio fijo por kg**. Si la fuente falla, se usa la tarifa de referencia.
- **Intervalo de actualización**: 10 minutos como mínimo.

La masa se calcula con una densidad del propano de 0,51 kg/L. Los importes son estimaciones, no un presupuesto.

## Uso

El dispositivo **Cisterna GLP** expone tres valores: precio por kg, coste de la recarga prevista y coste de una cisterna llena (se guarda el historial). El botón **Actualizar precios ahora** de la configuración los actualiza al instante.

## Escenas y paneles

- **Disparador** `Precio del propano modificado`: se emite cuando el precio por kg cambia entre dos lecturas (variables: proveedor, precio anterior y nuevo, coste de la recarga).
- **Acción** `Actualizar precios del propano`: lee el precio ahora (salidas: precio por kg, coste de la recarga). Nunca emite el disparador por sí misma.
- **Acción** `Estimar el coste de una recarga`: coste entre dos niveles (salidas: coste, masa en kg, precio por kg).
- **Widget** `Coste de la cisterna GLP`: recarga prevista, precio por kg, proveedor, origen del precio y botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/issues).
