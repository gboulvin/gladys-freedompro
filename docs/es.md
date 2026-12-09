# Freedompro

Accesorios domóticos Freedompro vía la nube: luces, enchufes, persianas, sensores

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Freedompro** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**, pegue la **clave API** de su cuenta Freedompro (disponible en la aplicación móvil de Freedompro) y guarde. **Probar la conexión** comprueba la clave. El **intervalo de actualización** (opcional) fija la frecuencia de lectura de los estados (mínimo 60 s). La integración funciona a través de la nube de Freedompro: requiere conexión a internet y no tiene modo local.

## Uso

En la pestaña **Descubrimiento**, añada los accesorios de su cuenta. Accesorios admitidos: luces (encendido/apagado, brillo, tono, saturación), enchufes e interruptores, persianas (posición) y sensores (temperatura, humedad, luminosidad, movimiento, presencia, contacto de puerta/ventana, humo). Los demás tipos se ignoran. Los estados de los sensores se leen consultando la nube: un cambio puede tardar hasta el intervalo de actualización en aparecer.

## Escenas y paneles

- **Disparadores**: _Movimiento detectado_, _Humo detectado_, _Puerta o ventana modificada_ (con el nuevo estado), filtrables por sensor.
- **Acciones**: _Actualizar accesorios_ (devuelve cuántos se actualizaron) y _Ajustar posición de persiana_ (0 a 100).
- **Widget** _Estado de Freedompro_: conexión a la nube, número de accesorios y botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-freedompro/issues).
