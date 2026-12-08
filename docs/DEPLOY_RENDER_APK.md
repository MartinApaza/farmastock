# Desplegar FarmaStock en Render y generar la APK

## Backend en Render

El archivo `render.yaml` crea un servicio web Docker y una base PostgreSQL. En Render, crea un **Blueprint** y conecta el repositorio `farmastock`; Render leerá ese archivo desde la raíz. Antes de sincronizar, revisa los recursos y completa `FARMASTOCK_DEMO_PASSWORD` con una contraseña nueva para el inicio de sesión móvil.

El servicio usa JWT en producción. El usuario de demostración queda como `profesor` y la contraseña es la que se configure en Render. Render genera automáticamente la clave de firma JWT.

Cuando el despliegue termine, comprueba `https://<servicio>.onrender.com/api/health`. La URL del servicio será la base para el build móvil.

## APK Android

WebStorm sirve para editar el proyecto y abrir su terminal; la compilación APK la ejecuta EAS Build de Expo. Desde la carpeta `mobile`:

1. Inicia sesión en Expo con `npx eas-cli login`.
2. Vincula el proyecto una vez con `npx eas-cli init`.
3. Crea la variable `EXPO_PUBLIC_API_URL` en el entorno `preview` de Expo con el valor `https://<servicio>.onrender.com/api`.
4. Genera la APK con `npx eas-cli build --platform android --profile preview`.

El perfil `preview` ya produce un archivo APK instalable. Expo requiere una cuenta para los builds en la nube. No pongas contraseñas de base de datos en variables `EXPO_PUBLIC_`; la APK contiene esas variables en texto legible.

## Límites del plan gratuito

Render indica que los servicios web gratuitos se duermen tras 15 minutos sin tráfico y las bases PostgreSQL gratuitas vencen a los 30 días. Además, el sistema de archivos de un servicio web gratuito no persiste; los comprobantes guardados en el directorio local pueden perderse al reiniciar o desplegar. Para uso continuo o conservar archivos, hace falta elegir recursos con persistencia y revisar su costo en Render.
