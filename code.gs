function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Ranking de Películas')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function getPeliculas() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Peliculas");
    if (!sheet) {
        Logger.log("ERROR: La hoja 'Peliculas' no existe.");
        throw new Error("La hoja 'Peliculas' no existe en el spreadsheet.");
    }
    
    // Si solo hay encabezados o la hoja está vacía, getLastRow() podría ser 1.
    if (sheet.getLastRow() < 2) {
      Logger.log("Hoja 'Peliculas' vacía o solo con encabezados. Devolviendo lista vacía.");
      return []; // Devuelve una lista vacía si no hay datos más allá de la primera fila.
    }
    
    const dataRange = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3);
    const values = dataRange.getValues();
    
    const peliculas = values
      .map(row => ({
        id: String(row[0]).trim(),
        titulo: String(row[1]).trim(),
        posicion: parseInt(row[2], 10)
      }))
      .filter(p => p.id && p.titulo && !isNaN(p.posicion)); // Filtramos datos corruptos

    peliculas.sort((a, b) => a.posicion - b.posicion);
    
    Logger.log(`getPeliculas ha devuelto ${peliculas.length} películas.`); // ¡Nuevo log importante!
    Logger.log(`Primeras películas devueltas (para verificar formato): ${JSON.stringify(peliculas.slice(0, 5))}`); // Para ver los datos
    
    return peliculas;
  } catch (e) {
    Logger.log(`ERROR FATAL en getPeliculas: ${e.message}`);
    Logger.log(`Stack Trace getPeliculas: ${e.stack}`);
    throw new Error(`Error al cargar películas: ${e.message}`);
  }
}

function writePeliculasToSheet(peliculas) {
  Logger.log(`[INICIO] writePeliculasToSheet para ${peliculas.length} películas.`);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Peliculas");
  
  if (!sheet) {
    Logger.log("ERROR: La hoja 'Peliculas' no se encontró al escribir.");
    throw new Error("La hoja 'Peliculas' no existe. Por favor, créala.");
  }

  try {
    // Siempre intenta borrar si hay más de 1 fila (encabezados)
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).clearContent();
      Logger.log("Contenido existente de la hoja borrado correctamente.");
    } else {
      Logger.log("La hoja estaba vacía o solo tenía encabezados, no se borró contenido.");
    }
  } catch (e) {
    Logger.log(`ERROR al intentar limpiar contenido existente en writePeliculasToSheet: ${e.message}`);
    // No lanzamos aquí, ya que limpiar podría fallar pero el setValues podría seguir funcionando.
  }

  if (peliculas.length > 0) {
    const newValues = peliculas.map(p => [p.id, p.titulo, p.posicion]);
    try {
      // Asegurarse de que el rango tenga suficientes filas y columnas
      sheet.getRange(2, 1, newValues.length, 3).setValues(newValues);
      Logger.log(`Se escribieron ${newValues.length} nuevas filas en la hoja.`);
    } catch (e) {
      Logger.log(`ERROR al escribir nuevos valores en la hoja: ${e.message}`);
      Logger.log(`Stack Trace writePeliculasToSheet (setValues): ${e.stack}`);
      throw new Error(`Error al guardar películas en la hoja: ${e.message}`); // Lanza esto para que agarrepelicula lo capture
    }
  } else {
    Logger.log("No hay películas para escribir en la hoja después de filtrar/procesar.");
  }
  
  SpreadsheetApp.flush(); // Fuerza la escritura inmediata
  Logger.log(`[FIN] writePeliculasToSheet finalizado.`);
}

function agregarPelicula(titulo, posicionDeseada) {
  Logger.log(`[INICIO] Ejecutando agregarPelicula para título: '${titulo}', posición: '${posicionDeseada}'`);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // Espera hasta 15 segundos por el bloqueo
  } catch (e) {
    Logger.log(`ERROR al adquirir bloqueo: ${e.message}`);
    throw new Error(`No se pudo adquirir el bloqueo del script: ${e.message}`);
  }

  try {
    let peliculas = getPeliculas(); // Esto podría lanzar un error si la hoja no existe
    Logger.log(`Peliculas actuales obtenidas: ${peliculas.length}`);

    posicionDeseada = parseInt(posicionDeseada, 10);
    if (isNaN(posicionDeseada) || posicionDeseada < 1) posicionDeseada = 1;
    if (posicionDeseada > peliculas.length + 1) posicionDeseada = peliculas.length + 1;
    Logger.log(`Posición deseada ajustada a: ${posicionDeseada}`);

    peliculas.forEach(peli => {
      if (peli.posicion >= posicionDeseada) peli.posicion++;
    });
    Logger.log("Posiciones de películas existentes ajustadas.");

    const nuevoID = new Date().getTime().toString() + Math.random().toString(36).substring(2, 5);
    peliculas.push({ id: nuevoID, titulo: titulo, posicion: posicionDeseada });
    Logger.log(`Nueva película '${titulo}' con ID '${nuevoID}' en posición ${posicionDeseada} añadida a la lista en memoria.`);
    
    peliculas.sort((a, b) => a.posicion - b.posicion);
    Logger.log("Lista de películas ordenada por posición.");

    writePeliculasToSheet(peliculas); // <-- Esto ahora puede lanzar errores más específicos
    Logger.log(`[FIN] Película agregada y hoja actualizada con éxito.`);
    return getPeliculas(); // Devuelve la lista actualizada y re-leída para asegurar consistencia
  } catch (e) {
    Logger.log(`ERROR GRANDE en agregarPelicula (capturado al final): ${e.message}`);
    Logger.log(`Stack Trace final en agregarPelicula: ${e.stack}`);
    // MUY IMPORTANTE: re-lanzar el error para que google.script.run.withFailureHandler lo capture.
    throw new Error(`Error en el servidor al agregar película: ${e.message}`); 
  } finally {
    lock.releaseLock();
    Logger.log(`Bloqueo del script liberado.`);
  }
}

function cambiarPosicion(id, direccion) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    let peliculas = getPeliculas();
    const movieIndex = peliculas.findIndex(p => String(p.id).trim() === String(id).trim());
    if (movieIndex === -1) return peliculas;

    const currentPos = peliculas[movieIndex].posicion;
    const targetPos = currentPos + direccion;
    const targetIndex = peliculas.findIndex(p => p.posicion === targetPos);

    if (targetIndex !== -1) {
      peliculas[movieIndex].posicion = targetPos;
      peliculas[targetIndex].posicion = currentPos;
    }
    
    peliculas.sort((a, b) => a.posicion - b.posicion);
    writePeliculasToSheet(peliculas);
    return getPeliculas();
  } catch(e) {
    Logger.log(`Error en cambiarPosicion: ${e.message}`);
    return getPeliculas();
  } finally {
    lock.releaseLock();
  }
}

/**
 * Deletes a movie. THIS FUNCTION INCLUDES DETAILED LOGGING FOR DEBUGGING.
 * @param {string} id The ID of the movie to delete.
 * @returns {Array<Object>} The updated list of movies.
 */
function eliminarPelicula(id) {
  Logger.log(`--- Iniciar eliminarPelicula ---`);
  Logger.log(`1. ID a eliminar recibido del cliente: '${id}' (Tipo: ${typeof id})`);

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    let peliculas = getPeliculas();
    Logger.log(`2. Películas obtenidas de la hoja: ${peliculas.length} en total.`);
    
    const all_ids = peliculas.map(p => `ID: '${p.id}' (Tipo: ${typeof p.id})`);
    Logger.log(`3. Lista de IDs actuales en la hoja: ${JSON.stringify(all_ids)}`);

    let movieFound = false;
    const peliculasFiltradas = peliculas.filter(p => {
      // Defensive comparison: convert both to string and trim whitespace.
      const isMatch = String(p.id).trim() === String(id).trim();
      if (isMatch) {
        movieFound = true;
        Logger.log(`4. ¡COINCIDENCIA ENCONTRADA! Se eliminará la película con ID: '${p.id}' y título '${p.titulo}'.`);
      }
      return !isMatch; // Keep if it's NOT a match
    });

    if (!movieFound) {
      Logger.log(`5. ADVERTENCIA: No se encontró ninguna película con el ID '${id}'. No se realizó ninguna eliminación.`);
      Logger.log(`--- Fin eliminarPelicula (sin cambios) ---`);
      return peliculas;
    }

    Logger.log(`6. Películas antes de filtrar: ${peliculas.length}. Después de filtrar: ${peliculasFiltradas.length}.`);

    peliculasFiltradas.sort((a, b) => a.posicion - b.posicion);
    peliculasFiltradas.forEach((p, index) => {
      p.posicion = index + 1;
    });
    Logger.log(`7. Posiciones re-calculadas.`);

    writePeliculasToSheet(peliculasFiltradas);
    Logger.log(`8. La hoja ha sido actualizada.`);
    Logger.log(`--- Fin eliminarPelicula (con éxito) ---`);
    
    return getPeliculas();

  } catch (e) {
    Logger.log(`ERROR CATASTRÓFICO en eliminarPelicula: ${e.message}`);
    Logger.log(`Stack Trace: ${e.stack}`);
    throw new Error(`Error en el servidor: ${e.message}`);
  } finally {
    lock.releaseLock();
  }
}