# 🎬 Aplicación de Ranking de Películas

Una aplicación web moderna construida con Google Apps Script que permite a los usuarios crear y gestionar una lista personal de ranking de películas. La aplicación cuenta con una interfaz limpia y responsiva con actualizaciones en tiempo real y controles intuitivos.

## ✨ Características

- **Agregar Películas**: Añade películas a tu ranking con posiciones personalizadas
- **Reordenar Películas**: Mueve películas arriba y abajo en el ranking usando botones de flecha
- **Eliminar Películas**: Elimina películas de tu ranking con confirmación
- **Diseño Responsivo**: Funciona perfectamente en dispositivos de escritorio y móviles
- **Actualizaciones en Tiempo Real**: Los cambios se reflejan inmediatamente en la interfaz
- **UI Moderna**: Interfaz limpia e intuitiva construida con Tailwind CSS
- **Persistencia de Datos**: Todos los datos se almacenan en Google Sheets para mayor confiabilidad

## 🚀 Inicio Rápido

### Prerrequisitos

- Una cuenta de Google
- Conocimientos básicos de Google Apps Script

### Instrucciones de Configuración

1. **Crear un nuevo proyecto de Google Apps Script**
   - Ve a [script.google.com](https://script.google.com)
   - Haz clic en "Nuevo proyecto"
   - Renombra el proyecto a "Ranking de Películas"

2. **Crear la Hoja de Google**
   - Crea una nueva Hoja de Google
   - Añade una hoja llamada "Peliculas"
   - Añade encabezados en la primera fila: `ID | Título | Posición`

3. **Configurar los archivos de Apps Script**
   - Reemplaza el contenido predeterminado de `Code.gs` con el archivo `code.gs` proporcionado
   - Crea un nuevo archivo HTML llamado `index.html` y añade el contenido HTML proporcionado

4. **Desplegar la aplicación web**
   - Haz clic en "Desplegar" → "Nueva implementación"
   - Elige "Aplicación web" como tipo
   - Establece "Ejecutar como" en "Yo"
   - Establece "Quién tiene acceso" en "Cualquier persona" (o "Cualquier persona con cuenta de Google" para mayor seguridad)
   - Haz clic en "Desplegar"

5. **Vincular la Hoja de Google**
   - Abre tu Hoja de Google
   - Copia el ID de la Hoja desde la URL
   - En tu proyecto de Apps Script, ve a "Configuración del proyecto"
   - Añade la Hoja de Google como biblioteca o usa el ID de la Hoja en tu código

## 📁 Estructura del Proyecto

```
movieRanking/
├── index.html          # Archivo HTML principal con UI y lógica frontend
├── code.gs            # Funciones backend de Google Apps Script
└── README.md          # Este archivo
```

## 🛠️ Detalles Técnicos

### Frontend (index.html)
- **Framework**: JavaScript vanilla con Tailwind CSS
- **Componentes UI**: 
  - Formulario para añadir películas
  - Tabla que muestra los rankings de películas
  - Botones de flecha para reordenar
  - Modal de confirmación para eliminar
  - Spinner de carga para operaciones asíncronas

### Backend (code.gs)
- **Plataforma**: Google Apps Script
- **Almacenamiento de Datos**: Google Sheets
- **Funciones Principales**:
  - `getPeliculas()`: Recupera todas las películas de la hoja
  - `agregarPelicula()`: Añade una nueva película al ranking
  - `cambiarPosicion()`: Mueve películas arriba/abajo en el ranking
  - `eliminarPelicula()`: Elimina películas del ranking
  - `writePeliculasToSheet()`: Guarda datos de vuelta en la hoja

### Estructura de Datos
Cada entrada de película contiene:
- **ID**: Identificador único (timestamp + cadena aleatoria)
- **Título**: Título de la película
- **Posición**: Posición en el ranking (1, 2, 3, etc.)

## 🎯 Cómo Usar

1. **Añadir una Película**:
   - Introduce el título de la película en el campo "Título"
   - Introduce la posición deseada en el campo "Posición"
   - Haz clic en "Agregar"

2. **Reordenar Películas**:
   - Usa el botón ▲ para mover una película hacia arriba
   - Usa el botón ▼ para mover una película hacia abajo
   - Las películas en la parte superior/inferior tendrán botones deshabilitados

3. **Eliminar Películas**:
   - Haz clic en el botón 🗑️ junto a cualquier película
   - Confirma la eliminación en el modal emergente

## 🔧 Personalización

### Estilos
La aplicación usa Tailwind CSS a través de CDN. Puedes personalizar la apariencia:
- Modificando las clases CSS en `index.html`
- Añadiendo CSS personalizado en la sección `<style>`
- Reemplazando Tailwind con tu framework CSS preferido

### Funcionalidad
- Añade nuevas características extendiendo las funciones JavaScript
- Modifica las funciones de Google Apps Script para añadir nuevas capacidades backend
- Integra con APIs externas para información de películas

## 🐛 Solución de Problemas

### Problemas Comunes

1. **"La hoja 'Peliculas' no existe"**
   - Asegúrate de tener una hoja llamada exactamente "Peliculas" en tu Hoja de Google
   - Verifica que la hoja tenga los encabezados correctos

2. **Errores de Permisos**
   - Asegúrate de que Google Apps Script tenga acceso a la Hoja de Google
   - Verifica que la configuración de despliegue sea correcta

3. **Los Datos No Se Guardan**
   - Verifica que la Hoja de Google esté correctamente vinculada al proyecto de Apps Script
   - Revisa los logs de Apps Script para mensajes de error

### Modo Debug
El código incluye registro extensivo. Para ver los logs:
1. Abre tu proyecto de Apps Script
2. Ve a "Ejecuciones" en la barra lateral izquierda
3. Ve los logs para información de depuración

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la [Licencia MIT](LICENSE).

## 🤝 Contribuciones

¡No dudes en enviar problemas y solicitudes de mejora!

## 📞 Soporte

Si encuentras algún problema o tienes preguntas, por favor:
1. Revisa la sección de solución de problemas arriba
2. Revisa los logs de Apps Script para mensajes de error
3. Crea un problema con información detallada sobre el problema

