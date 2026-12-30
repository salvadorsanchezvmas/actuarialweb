/**
 * SAW language engine (EN default, ES optional).
 * The interface is written in Spanish; when English is active every text the
 * panel shows (menus, forms, tables, buttons, messages from the API, page title,
 * placeholders and aria-labels) is swapped for its English version from DICT.
 * Originals are kept, so switching back to Spanish restores them without reloading.
 * Content typed by users (form values, rich-text editors, file names…) is never touched.
 */
(function () {
  'use strict';

  var KEY = 'saw_lang';
  var lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'es' ? 'es' : 'en'; } catch (e) { /* storage blocked */ }

  /* Spanish → English */
  var DICT = {
    // Shell / navigation
    'SAW · Administrador de contenido | Actuarial Factor': 'SAW · Content admin | Actuarial Factor',
    'Navegación del administrador': 'Admin navigation', 'Abrir menú': 'Open menu', 'Administrador': 'Administrator',
    'Cargando…': 'Loading…', 'Ver sitio ↗': 'View site ↗', 'Cerrar sesión': 'Sign out', 'Inicio': 'Home',
    'Sitio web': 'Website', 'Contenido': 'Content', 'Formularios': 'Forms', 'Archivos': 'Files', 'Sistema': 'System',
    'Mi espacio': 'My space', 'Mi cuenta': 'My account', 'Mis archivos': 'My files', 'Secciones': 'Sections',
    'Textos del sitio': 'Site texts', 'Biblioteca de medios': 'Media library', 'Servicios': 'Services',
    'Equipo de trabajo': 'Team', 'Reseñas': 'Reviews', 'Cifras (Home)': 'Stats (Home)', 'Oficinas': 'Offices',
    'Vacantes': 'Job openings', 'Blog / Publicaciones': 'Blog / Posts', 'Categorías del blog': 'Blog categories',
    'Contactos': 'Contacts', 'Suscriptores': 'Subscribers', 'Repositorio de archivos': 'File repository',
    'Usuarios': 'Users', 'Usuarios de clientes': 'Client users', 'Correos enviados': 'Sent emails',
    'No encontrado': 'Not found', 'Esta sección no existe o no tiene permiso para verla.': 'This section does not exist or you do not have permission to see it.',
    'Volver al inicio': 'Back to home', 'Hay cambios sin guardar. ¿Salir de todos modos?': 'There are unsaved changes. Leave anyway?',

    // Dashboard
    'Hola,': 'Hello,', '. Este es el resumen del sitio.': '. Here is the site overview.',
    'Suscriptores activos': 'Active subscribers', 'Archivos en biblioteca': 'Files in library', 'Integrantes del equipo': 'Team members',
    'Últimos contactos': 'Latest contacts', 'Suscriptores recientes': 'Recent subscribers',
    'Aún no hay contactos.': 'No contacts yet.', 'Aún no hay suscriptores.': 'No subscribers yet.',
    'Registrados por un editor. Ábralos en Sistema › Usuarios y cambie su estado a «Activo» para darles acceso.':
      'Registered by an editor. Open them in System › Users and change their status to “Active” to give them access.',

    // Generic list / form
    'Buscar…': 'Search…', 'Buscar': 'Search', 'Exportar CSV': 'Export CSV', 'Agregar': 'Add', 'Editar': 'Edit',
    'Eliminar': 'Delete', 'Guardar': 'Save', 'Guardar cambios': 'Save changes', 'Guardando…': 'Saving…', 'Cancelar': 'Cancel',
    'Cerrar': 'Close', 'Acciones': 'Actions', 'Sin resultados.': 'No results.', 'Cambios guardados.': 'Changes saved.',
    'Registro eliminado.': 'Record deleted.', 'Página': 'Page', 'Sí': 'Yes', 'Quitar': 'Remove', 'Valor': 'Value',
    '¿Seguro que desea eliminar este registro? Esta acción no se puede deshacer.': 'Are you sure you want to delete this record? This cannot be undone.',
    'Dejar vacío para no cambiarla': 'Leave empty to keep it', 'Se usa en la URL. Solo minúsculas, números y guiones.': 'Used in the URL. Lowercase letters, numbers and hyphens only.',
    'Ver en el sitio ↗': 'View on site ↗', 'con estos filtros': 'with these filters', 'en total)': 'in total)',
    'Elegir archivo': 'Choose file', 'Elegir de la biblioteca': 'Choose from library', 'Sin archivo': 'No file',
    'Imagen de la biblioteca': 'Library image', 'Seleccione un archivo de la biblioteca.': 'Select a file from the library.',
    // Rich text toolbar
    'Negrita': 'Bold', 'Cursiva': 'Italic', 'Enlace': 'Link', 'Quitar enlace': 'Remove link', 'Lista': 'List',
    'Lista numerada': 'Numbered list', 'Párrafo': 'Paragraph', 'Subtítulo': 'Subheading', 'Imagen': 'Image',
    'Ver HTML': 'View HTML', 'Código HTML': 'HTML code', 'Formato': 'Format', 'URL del enlace (https://…, mailto:…)': 'Link URL (https://…, mailto:…)',
    'El enlace debe iniciar con https://, mailto:, tel: o /': 'The link must start with https://, mailto:, tel: or /',

    // Field labels (resource definitions)
    'Nombre(s)': 'First name', 'Apellidos': 'Last name',
    'Nombre': 'Name', 'Nombre (EN)': 'Name (EN)', 'Nombre (ES)': 'Name (ES)', 'Correo': 'Email', 'Correo electrónico': 'Email',
    'Empresa': 'Company', 'Rol': 'Role', 'Estado': 'Status', 'Contraseña': 'Password', 'Contraseña inicial': 'Initial password',
    'Alta': 'Created', 'Baja': 'Unsubscribed', 'Último acceso': 'Last sign-in', 'Último acceso:': 'Last sign-in:',
    'Título': 'Title', 'Título (EN)': 'Title (EN)', 'Título (ES)': 'Title (ES)', 'Slug (URL)': 'Slug (URL)',
    'Categoría': 'Category', 'Autor': 'Author', 'Fecha de publicación': 'Publication date', 'Imagen de portada': 'Cover image',
    'Resumen (EN)': 'Summary (EN)', 'Resumen (ES)': 'Summary (ES)', 'Contenido (EN)': 'Content (EN)', 'Contenido (ES)': 'Content (ES)',
    'Descripción (EN)': 'Description (EN)', 'Descripción (ES)': 'Description (ES)', 'Ícono': 'Icon', 'Orden': 'Order',
    'Puesto (EN)': 'Position (EN)', 'Puesto (ES)': 'Position (ES)', 'Biografía (EN)': 'Bio (EN)', 'Biografía (ES)': 'Bio (ES)',
    'Foto': 'Photo', 'LinkedIn': 'LinkedIn', 'Autor / puesto (EN)': 'Author / position (EN)', 'Autor / puesto (ES)': 'Author / position (ES)',
    'Tipo de empresa': 'Company type', 'Calificación (0–5, opcional)': 'Rating (0–5, optional)', 'Reseña (EN)': 'Review (EN)', 'Reseña (ES)': 'Review (ES)',
    'Etiqueta (EN)': 'Label (EN)', 'Etiqueta (ES)': 'Label (ES)', 'Sufijo (+, %)': 'Suffix (+, %)',
    'País (EN)': 'Country (EN)', 'País (ES)': 'Country (ES)', 'Ciudad (EN)': 'City (EN)', 'Ciudad (ES)': 'City (ES)',
    'Dirección': 'Address', 'Teléfono': 'Phone', 'URL del mapa': 'Map URL', 'Ubicación (EN)': 'Location (EN)', 'Ubicación (ES)': 'Location (ES)',
    'Tipo (EN)': 'Type (EN)', 'Tipo (ES)': 'Type (ES)', 'Servicio': 'Service', 'Mensaje': 'Message', 'Fecha preferida': 'Preferred date',
    'Origen': 'Source', 'Seguimiento': 'Follow-up', 'Idioma': 'Language', 'Fecha': 'Date', 'Plantilla': 'Template',
    'Destinatario': 'Recipient', 'Asunto': 'Subject', 'Error': 'Error', 'Texto alternativo (EN)': 'Alt text (EN)', 'Texto alternativo (ES)': 'Alt text (ES)',
    'Texto (EN)': 'Text (EN)', 'Texto (ES)': 'Text (ES)', 'Creada': 'Created', 'Activo': 'Active',
    // Resource names (singular)
    'publicación': 'post', 'categoría': 'category', 'servicio': 'service', 'integrante': 'team member', 'reseña': 'review',
    'cifra': 'stat', 'oficina': 'office', 'vacante': 'job opening', 'contacto': 'contact', 'suscriptor': 'subscriber',
    'usuario': 'user', 'correo': 'email',

    // Values (status, roles, languages…)
    'Borrador': 'Draft', 'Publicada': 'Published', 'Abierta': 'Open', 'Cerrada': 'Closed', 'Nuevo': 'New', 'En seguimiento': 'In progress',
    'Suscrito': 'Subscribed', 'Dado de baja': 'Unsubscribed', 'Editor': 'Editor', 'Cliente': 'Client',
    'Desactivado': 'Disabled', 'Pendiente de aprobación': 'Pending approval', 'Enviado': 'Sent', 'Fallido': 'Failed',
    'Inglés': 'English', 'Español': 'Spanish', 'Tarificación': 'Pricing', 'Reservas': 'Reserving', 'Cautivas': 'Captives',
    'Fusiones y adquisiciones': 'Mergers and acquisitions', 'Otro': 'Other', 'Carga de archivos': 'File upload',
    'Servidor local': 'Local server', 'Reservas (ícono)': 'Reserving (icon)', 'Escudo (ícono)': 'Shield (icon)', 'Fusión (ícono)': 'Merger (icon)',

    // Site texts editor
    'Buscar texto en inglés o español…': 'Search English or Spanish text…', 'Buscar texto': 'Search text', 'Sección': 'Section',
    'Edite los textos en inglés y español. Los cambios se ven en el sitio al recargar la página. Algunos textos incluyen etiquetas como':
      'Edit the English and Spanish texts. Changes show on the site after reloading the page. Some texts include tags such as',
    'Edite los textos en inglés y español. Los cambios se ven en el sitio al recargar la página.':
      'Edit the English and Spanish texts. Changes show on the site after reloading the page.',
    'Los textos con barra de herramientas admiten formato: seleccione el texto y use B (negritas), I (cursiva), «2ª línea» (segunda línea en negritas de los títulos), ↵ (salto de línea) o «Enlace». No necesita escribir etiquetas HTML. Los demás textos son texto simple.':
      'Texts with a toolbar accept formatting: select the text and use B (bold), I (italic), “2nd line” (the bold second line of titles), ↵ (line break) or “Link”. No HTML tags needed. The other texts are plain text.',
    'Seleccione el texto y use B (negritas), I (cursiva), «2ª línea» (segunda línea en negritas de los títulos), ↵ (salto de línea) o «Enlace». No necesita escribir etiquetas HTML. «Deshacer» (o Ctrl+Z) revierte el último cambio de cada campo. Los textos de SEO, mensajes del sistema y textos alternativos son texto simple.':
      'Select the text and use B (bold), I (italic), “2nd line” (the bold second line of titles), ↵ (line break) or “Link”. No HTML tags needed. “Undo” (or Ctrl+Z) reverts the last change in each field. SEO texts, system messages and alt texts are plain text.',
    'Enlace no válido. Use https://…, mailto:…, tel:… o una página del sitio (ej. contact.html).':
      'Invalid link. Use https://…, mailto:…, tel:… or a page of the site (e.g. contact.html).',
    'Salto de línea (Mayús+Enter)': 'Line break (Shift+Enter)', 'Volver': 'Back',
    'Negrita (Ctrl+B)': 'Bold (Ctrl+B)', 'Cursiva (Ctrl+I)': 'Italic (Ctrl+I)',
    'Seleccione el texto al que quiere dar formato.': 'Select the text you want to format.',
    '↶ Deshacer': '↶ Undo', 'Deshacer (Ctrl+Z)': 'Undo (Ctrl+Z)', 'Texto simple (sin formato)': 'Plain text (no formatting)',
    '2ª línea': '2nd line', 'Segunda línea en negritas (títulos)': 'Bold second line (titles)', 'Salto de línea': 'Line break',
    'Quitar formato': 'Clear formatting',
    'Seleccione el texto al que quiere quitar el formato.': 'Select the text you want to clear the formatting from.',
    'Seleccione el texto que irá en la segunda línea en negritas.': 'Select the text for the bold second line.',
    'Seleccione el texto que será el enlace.': 'Select the text that will become the link.',
    '(segunda línea en negritas de los títulos) o':'(second, bold line of titles) or', ': consérvelas.': ': keep them.',
    'Mensajes del sistema': 'System messages', 'No hay cambios para guardar.': 'There are no changes to save.',
    'Textos guardados. Recargue el sitio para verlos.': 'Texts saved. Reload the site to see them.', 'Revise los textos marcados.': 'Check the marked texts.',
    ') no puede quedar vacío.': ') can’t be empty.', 'El texto (': 'The text (',

    // Media library
    'Arrastre archivos aquí': 'Drag files here', 'o haga clic para elegirlos': 'or click to choose them',
    'Buscar por nombre o texto alternativo…': 'Search by name or alt text…', 'Todos los tipos': 'All types', 'Imágenes': 'Images', 'Video': 'Video',
    'Copiar URL': 'Copy URL', 'Copie la URL:': 'Copy the URL:', 'Archivo actualizado.': 'File updated.', 'Archivo en uso': 'File in use',
    'Este archivo se usa en:': 'This file is used in:', 'Si lo elimina, esas imágenes dejarán de verse. ¿Eliminar de todos modos?': 'If you delete it, those images will stop showing. Delete anyway?',
    'No hay archivos.': 'No files.', 'Subiendo': 'Uploading', '. Use JPG, PNG, WebP, GIF, PDF o MP4.': '. Use JPG, PNG, WebP, GIF, PDF or MP4.',
    'JPG, PNG, WebP, GIF, PDF o MP4 · máximo': 'JPG, PNG, WebP, GIF, PDF or MP4 · maximum', 'MB por archivo': 'MB per file', 'MB por archivo.': 'MB per file.',

    // Repository / users' space
    // Users' files grid
    'O seleccione una carpeta': 'Or select a folder', 'También puede arrastrar archivos aquí.': 'You can also drag files here.',
    'Ordenar': 'Sort', 'Más opciones': 'More options', 'Detalles': 'Details', 'Subido': 'Uploaded',
    'Más recientes': 'Newest first', 'Más antiguos': 'Oldest first', 'Nombre (A–Z)': 'Name (A–Z)', 'Nombre (Z–A)': 'Name (Z–A)',
    'Tamaño (mayor primero)': 'Size (largest first)', 'Tamaño (menor primero)': 'Size (smallest first)',
    'Subir archivos': 'Upload files', 'Subir una carpeta': 'Upload a folder', 'Demasiado grande (máx.': 'Too large (max.',
    'Mi carpeta': 'My folder', 'Carpeta': 'Folder', 'Todas las carpetas': 'All folders', 'Ruta': 'Path',
    'Buscar archivo…': 'Search file…', 'Buscar archivo': 'Search file', 'Buscar usuario o correo…': 'Search user or email…', 'Buscar carpeta': 'Search folder',
    'Actualizar': 'Refresh', 'Archivo': 'File', 'Tamaño': 'Size', 'Descargar': 'Download', 'Renombrar': 'Rename',
    'Agregar archivos': 'Add files', 'Arrastre los archivos aquí o': 'Drag files here or', 'elija desde su equipo': 'choose them from your computer',
    'Esta carpeta todavía no tiene archivos. Agréguelos abajo.': 'This folder has no files yet. Add them below.',
    'Ningún archivo coincide con la búsqueda.': 'No file matches the search.', 'Ninguna carpeta coincide con la búsqueda.': 'No folder matches the search.',
    'Todavía no hay usuarios con carpeta. Cree usuarios con el rol «Carga de archivos» o «Cliente» en Sistema › Usuarios.':
      'There are no users with a folder yet. Create users with the “File upload” or “Client” role in System › Users.',
    'Verificando almacenamiento…': 'Checking storage…', 'Renombrar archivo': 'Rename file', 'Nombre del archivo': 'File name',
    'La extensión se conserva.': 'The extension is kept.', 'Archivo renombrado.': 'File renamed.', 'Eliminar archivo': 'Delete file',
    'Archivo eliminado.': 'File deleted.', '? Esta acción no se puede deshacer desde aquí.': '? This cannot be undone from here.', '¿Eliminar': 'Delete',
    'No disponible': 'Not available', 'Conectar OneDrive': 'Connect OneDrive', 'Desconectar': 'Disconnect', 'Desconectar OneDrive': 'Disconnect OneDrive',
    // Repository folder picker (admin)
    'Cambiar carpeta': 'Change folder', 'Carpeta del repositorio': 'Repository folder', 'Cerrar': 'Close',
    'Carpeta actual:': 'Current folder:', 'Nombre de la nueva carpeta': 'New folder name', 'Crear carpeta aquí': 'Create folder here',
    'Mover los archivos y subcarpetas de la carpeta actual a la nueva': 'Move the files and subfolders of the current folder to the new one',
    'Los archivos conservan sus enlaces y aparecen en la nueva carpeta. En OneDrive, la carpeta anterior queda vacía.':
      'Files keep their links and show up in the new folder. In OneDrive, the previous folder is left empty.',
    'Los archivos actuales se quedan en la carpeta anterior y, al sincronizar, aparecerán como «no encontrados» en el SAW.':
      'Current files stay in the previous folder and, after syncing, will show as “not found” in SAW.',
    'Usar esta carpeta': 'Use this folder', 'Subir un nivel': 'Up one level', 'Actual': 'Current',
    'Esta carpeta no tiene subcarpetas.': 'This folder has no subfolders.', 'Carpeta creada.': 'Folder created.',
    'Moviendo archivos…': 'Moving files…', 'Guardando…': 'Saving…', 'Entre a una carpeta para elegirla.': 'Open a folder to choose it.',
    'Esa ya es la carpeta del repositorio.': 'That is already the repository folder.',
    'No puede estar dentro de la carpeta actual (ni al revés).': 'It cannot be inside the current folder (or the other way round).',
    'Escriba un nombre para la carpeta.': 'Type a name for the folder.',
    'El nombre de la carpeta es demasiado largo (máximo 120 caracteres).': 'The folder name is too long (120 characters max).',
    'La ruta tiene demasiados niveles (máximo 10).': 'The path has too many levels (10 max).',
    'Elija una carpeta: la raíz de OneDrive no se puede usar como repositorio.': 'Choose a folder: the root of OneDrive cannot be used as the repository.',
    'Solo aplica cuando el repositorio usa OneDrive (REPO_DRIVER=onedrive).': 'Only available when the repository uses OneDrive (REPO_DRIVER=onedrive).',
    'Sincronizar con OneDrive': 'Sync with OneDrive', 'Sincronizando…': 'Syncing…', 'OneDrive desconectado.': 'OneDrive disconnected.',
    'Los archivos permanecen en OneDrive, pero no se podrán subir ni descargar hasta volver a conectar la cuenta.':
      'Files stay in OneDrive, but they can’t be uploaded or downloaded until the account is connected again.',
    'Cuenta de OneDrive conectada.': 'OneDrive account connected.', 'Se canceló la conexión con OneDrive.': 'The OneDrive connection was cancelled.',
    'La solicitud de conexión expiró. Intente de nuevo.': 'The connection request expired. Please try again.',
    'No se pudo conectar OneDrive. Revise las credenciales de la app.': 'OneDrive could not be connected. Check the app credentials.',
    'Conectado a OneDrive.': 'Connected to OneDrive.', 'Almacenamiento local del servidor (OneDrive aún no configurado).': 'Local server storage (OneDrive not configured yet).',
    'Pendiente: un administrador debe conectar la cuenta de OneDrive.': 'Pending: an administrator must connect the OneDrive account.',
    'Listo para subir archivos.': 'Ready to upload files.', 'El repositorio no está disponible por ahora. Avise a un administrador.': 'The repository is not available right now. Please tell an administrator.',
    'Máximo 10 archivos por carga.': 'Maximum 10 files per upload.', 'Máximo 10 archivos por carga; se subirán los primeros 10.': 'Maximum 10 files per upload; the first 10 will be uploaded.',
    'Seleccione al menos un archivo.': 'Select at least one file.', 'El contenido no coincide con el tipo de archivo.': 'The content does not match the file type.',
    'Nombre de archivo obligatorio.': 'File name is required.', 'Archivo no encontrado.': 'File not found.',
    'El archivo ya no existe en el almacenamiento.': 'The file no longer exists in storage.', 'Usuario no encontrado.': 'User not found.',
    'OneDrive no devolvió un enlace de descarga.': 'OneDrive did not return a download link.', 'No se pudo obtener el archivo.': 'The file could not be retrieved.',
    'OneDrive no está conectado. Un administrador debe conectarlo desde SAW › Repositorio.': 'OneDrive is not connected. An administrator must connect it from SAW › Repository.',

    // My account
    'Cuenta': 'Account', 'Cambiar contraseña': 'Change password', 'Actualizar cuenta': 'Update account', 'Cuenta actualizada.': 'Account updated.',
    'Contraseña actual': 'Current password', 'Nueva contraseña': 'New password', 'Confirmar nueva contraseña': 'Confirm new password',
    'Mínimo 10 caracteres.': 'At least 10 characters.', 'Actualizar contraseña': 'Update password', 'Contraseña actualizada.': 'Password updated.',
    'Las contraseñas no coinciden.': 'The passwords do not match.', 'La contraseña actual no es correcta.': 'The current password is not correct.',
    'Este correo ya está en uso.': 'This email is already in use.', 'Use entre 10 y 200 caracteres.': 'Use between 10 and 200 characters.',

    // Users / approval
    'Los usuarios que registre quedan «Pendientes de aprobación» y no pueden iniciar sesión hasta que un administrador los active.':
      'Users you register stay “Pending approval” and can’t sign in until an administrator activates them.',
    'Para aprobar un usuario registrado por un editor, cambie «Pendiente de aprobación» a «Activo».':
      'To approve a user registered by an editor, change “Pending approval” to “Active”.',
    'Este usuario ya fue revisado por un administrador; solo un administrador puede modificarlo.':
      'This user has already been reviewed by an administrator; only an administrator can change it.',
    'No puede cambiar su propio rol.': 'You can’t change your own role.', 'No puede desactivar su propia cuenta.': 'You can’t disable your own account.',
    'No puede eliminar su propia cuenta.': 'You can’t delete your own account.',

    // API / validation messages
    'Revise los campos marcados.': 'Check the marked fields.', 'Campo obligatorio.': 'Required field.', 'Correo no válido.': 'Invalid email.',
    'Debe ser un número entero.': 'Must be a whole number.', 'Debe ser un número.': 'Must be a number.', 'Defina una contraseña.': 'Set a password.',
    'Fecha no válida.': 'Invalid date.', 'Fecha y hora no válidas.': 'Invalid date and time.', 'Opción no válida.': 'Invalid option.',
    'URL no válida (debe iniciar con https://).': 'Invalid URL (it must start with https://).', 'Use minúsculas, números y guiones (ej. mi-entrada).': 'Use lowercase letters, numbers and hyphens (e.g. my-post).',
    'Texto demasiado largo.': 'Text too long.', 'Ruta no válida.': 'Invalid path.', 'ID no válido.': 'Invalid ID.', 'Idioma no válido.': 'Invalid language.',
    'Registro no encontrado.': 'Record not found.', 'Apartado no encontrado.': 'Section not found.', 'No tiene permiso para este apartado.': 'You do not have permission for this section.',
    'Este apartado no permite crear registros.': 'This section does not allow creating records.', 'Este apartado es de solo lectura.': 'This section is read-only.',
    'Exportación no disponible.': 'Export not available.', 'Ya existe un registro con ese valor (slug o correo duplicado).': 'A record with that value already exists (duplicate slug or email).',
    'No se puede eliminar: otros registros dependen de este.': 'It can’t be deleted: other records depend on it.', 'La opción seleccionada ya no existe.': 'The selected option no longer exists.',
    'Demasiados cambios en una sola operación.': 'Too many changes in one operation.', 'Clave inexistente.': 'Unknown key.', 'Tipo de campo no soportado.': 'Field type not supported.',
    'Archivo no válido.': 'Invalid file.', 'El archivo está en uso. Confirme para eliminarlo de todos modos.': 'The file is in use. Confirm to delete it anyway.',
    'Sesión expirada.': 'Session expired.', 'No se pudo conectar con el servidor.': 'Could not connect to the server.', 'Ocurrió un error.': 'Something went wrong.',
    'Máximo 120 caracteres.': 'Maximum 120 characters.',
    'Buscar archivos': 'Search files', 'Tipo de archivo': 'File type', 'Mínimo 10 caracteres': 'At least 10 characters',
    'URL copiada.': 'URL copied.', 'Metadatos actualizados.': 'Details updated.',
  };

  /* Texts built with numbers or names */
  var plural = function (n, one, many) { return Number(n) === 1 ? one : many; };
  var PATTERNS = [
    [/^‹ (.+)$/, function (m) { return '‹ ' + (tr1(m[1]) || m[1]); }],
    [/^Filtrar por (.+)$/, function (m) { return 'Filter by ' + (tr1(m[1]) || m[1]).toLowerCase(); }],
    [/^(.+) · máximo (\d+) MB por archivo(\.?)$/, function (m) { return m[1].replace(/ o /g, ' or ') + ' · maximum ' + m[2] + ' MB per file' + m[3]; }],
    [/^OneDrive · carpeta «(.+)»$/, function (m) { return 'OneDrive · folder “' + m[1] + '”'; }],
    [/^Usar «(.+)»$/, function (m) { return 'Use “' + m[1] + '”'; }],
    [/^(\d+) elementos?$/, function (m) { return m[1] + (m[1] === '1' ? ' item' : ' items'); }],
    [/^Carpeta del repositorio: «(.+)»\.( Elementos movidos: (\d+)\.)?$/, function (m) { return 'Repository folder: “' + m[1] + '”.' + (m[2] ? ' Items moved: ' + m[3] + '.' : ''); }],
    [/^No se pudo mover: (.+)$/, function (m) { return 'Could not move: ' + m[1]; }],
    [/^Ya existe una carpeta llamada «(.+)» aquí\.$/, function (m) { return 'A folder named “' + m[1] + '” already exists here.'; }],
    [/^La carpeta «(.*)» no existe en OneDrive\.$/, function (m) { return 'The folder “' + m[1] + '” does not exist in OneDrive.'; }],
    [/^Nombre de carpeta no válido: «(.+)»\. No use (.+) ni termine en punto\.$/, function (m) { return 'Invalid folder name: “' + m[1] + '”. Do not use ' + m[2] + ' or end it with a period.'; }],
    [/^La nueva carpeta no puede estar dentro de la actual \(ni al revés\)\. Elija una carpeta fuera de «(.+)»\.$/, function (m) { return 'The new folder cannot be inside the current one (or the other way round). Choose a folder outside “' + m[1] + '”.'; }],
    [/^espacio usado (.+) de (.+)$/, function (m) { return 'space used ' + m[1] + ' of ' + m[2]; }],
    [/^\+ Agregar (.+)$/, function (m) { return '+ Add ' + tr1(m[1]); }],
    [/^Agregar (.+)$/, function (m) { return 'Add ' + tr1(m[1]); }],
    [/^Editar (.+)$/, function (m) { return 'Edit ' + tr1(m[1]); }],
    [/^(\d+) archivos?$/, function (m) { return m[1] + plural(m[1], ' file', ' files'); }],
    [/^(\d+) registros?$/, function (m) { return m[1] + plural(m[1], ' record', ' records'); }],
    [/^(\d+) archivos? \((.+)\)$/, function (m) { return m[1] + plural(m[1], ' file', ' files') + ' (' + m[2] + ')'; }],
    [/^(\d+) usuarios? pendientes? de aprobación$/, function (m) { return m[1] + plural(m[1], ' user pending approval', ' users pending approval'); }],
    [/^(\d+) archivos omitidos \(tipo no permitido o demasiado grandes\)\.$/, function (m) { return m[1] + ' files skipped (type not allowed or too large).'; }],
    [/^(\d+) archivos? agregados?\.$/, function (m) { return m[1] + plural(m[1], ' file added.', ' files added.'); }],
    [/^(\d+) archivos? guardados?.*$/, function (m) { return m[1] + plural(m[1], ' file saved.', ' files saved.'); }],
    [/^Contactos nuevos \((\d+) en total\)$/, function (m) { return 'New contacts (' + m[1] + ' in total)'; }],
    [/^Publicaciones \((\d+) borradores?\)$/, function (m) { return 'Posts (' + m[1] + plural(m[1], ' draft)', ' drafts)'); }],
    [/^· página (\d+) de (\d+)$/, function (m) { return '· page ' + m[1] + ' of ' + m[2]; }],
    [/^página (\d+) de (\d+)$/, function (m) { return 'page ' + m[1] + ' of ' + m[2]; }],
    [/^‹ Anterior$/, function () { return '‹ Previous'; }],
    [/^Siguiente ›$/, function () { return 'Next ›'; }],
    [/^(.+): todas?$/, function (m) { return tr1(m[1]) + ': all'; }],
    [/^(.+): todos$/, function (m) { return tr1(m[1]) + ': all'; }],
    [/^Subido por (.+)$/, function (m) { return 'Uploaded by ' + m[1]; }],
    [/^Último acceso: (.+)$/, function (m) { return 'Last sign-in: ' + m[1]; }],
    [/^Tipo no permitido: (.+)$/, function (m) { return 'File type not allowed: ' + m[1]; }],
    [/^Tipo de archivo no permitido: (.+)$/, function (m) { return 'File type not allowed: ' + m[1]; }],
    [/^Demasiado grande \(máx\. (\d+) MB\): (.+)$/, function (m) { return 'Too large (max. ' + m[1] + ' MB): ' + m[2]; }],
    [/^Archivo demasiado grande \(máximo (\d+) MB\)\.$/, function (m) { return 'File too large (maximum ' + m[1] + ' MB).'; }],
    [/^Máximo (\d+) caracteres\.$/, function (m) { return 'Maximum ' + m[1] + ' characters.'; }],
    [/^Mínimo (\d+) caracteres\.$/, function (m) { return 'At least ' + m[1] + ' characters.'; }],
    [/^Sincronizado: (\d+) nuevos, (\d+) actualizados, (\d+) no encontrados\.$/, function (m) { return 'Synced: ' + m[1] + ' new, ' + m[2] + ' updated, ' + m[3] + ' not found.'; }],
    [/^Falta configurar: (.+)\.$/, function (m) { return 'Missing settings: ' + m[1] + '.'; }],
    [/^Guardar cambios \((\d+)\)$/, function (m) { return 'Save changes (' + m[1] + ')'; }],
    [/^Subiendo… (\d+)%$/, function (m) { return 'Uploading… ' + m[1] + '%'; }],
    [/^Usuario #(\d+)$/, function (m) { return 'User #' + m[1]; }],
    [/^(.+) · (Administrador|Editor|Carga de archivos|Cliente)$/, function (m) { return m[1] + ' · ' + tr1(m[2]); }],
    [/^(.+) · SAW \| Actuarial Factor$/, function (m) { return tr1(m[1]) + ' · SAW | Actuarial Factor'; }],
  ];

  function tr1(key) {
    if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = key.match(PATTERNS[i][0]);
      if (m) return PATTERNS[i][1](m);
    }
    if (key.indexOf(' · ') > 0) {
      var parts = key.split(' · '), changed = false;
      parts = parts.map(function (p) { var x = tr1(p); if (x !== null) { changed = true; return x; } return p; });
      if (changed) return parts.join(' · ');
    }
    return null;
  }
  /** Translates one Spanish text to the active language (keeps surrounding spaces) */
  function t(text) {
    if (lang === 'es' || text == null) return text;
    var s = String(text);
    var key = s.replace(/\s+/g, ' ').trim();
    if (!key) return s;
    var out = tr1(key);
    if (out === null) return s;
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + out + trail;
  }

  /* ---- DOM translation: originals kept so ES can be restored ---- */
  var ORIG = new WeakMap();   // text node → Spanish original
  var SHOWN = new WeakMap();  // text node → text we set (to tell our writes from the app's)
  var ATTRS = ['placeholder', 'aria-label', 'title'];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/;

  function skipped(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP.test(n.tagName) || n.isContentEditable || n.hasAttribute('data-no-i18n')) return true;
    }
    return false;
  }
  function textNode(node) {
    if (!node.parentNode || skipped(node.parentNode)) return;
    var current = node.nodeValue;
    if (!SHOWN.has(node) || SHOWN.get(node) !== current) ORIG.set(node, current); // new or rewritten by the app
    var orig = ORIG.get(node);
    var next = lang === 'es' ? orig : t(orig);
    if (next !== current) node.nodeValue = next;
    SHOWN.set(node, next);
  }
  function element(el) {
    if (skipped(el)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var store = 'data-i18n-' + a;
      var val = el.getAttribute(a);
      if (!el.hasAttribute(store) || el.getAttribute(store + '-shown') !== val) el.setAttribute(store, val);
      var next = lang === 'es' ? el.getAttribute(store) : t(el.getAttribute(store));
      if (next !== val) el.setAttribute(a, next);
      el.setAttribute(store + '-shown', next);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1) return;
    element(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) textNode(n); else element(n); }
  }
  function translateTitle() {
    var key = 'saw-title-orig';
    var cur = document.title;
    if (document.documentElement.getAttribute(key + '-shown') !== cur) document.documentElement.setAttribute(key, cur);
    var orig = document.documentElement.getAttribute(key);
    var next = lang === 'es' ? orig : t(orig);
    if (next !== cur) document.title = next;
    document.documentElement.setAttribute(key + '-shown', next);
  }

  var busy = false;
  var observer = new MutationObserver(function (records) {
    if (busy) return;
    busy = true;
    records.forEach(function (r) {
      if (r.type === 'characterData') textNode(r.target);
      else if (r.type === 'attributes') element(r.target);
      else r.addedNodes.forEach(walk);
    });
    translateTitle();
    observer.takeRecords();
    busy = false;
  });

  function applyAll() {
    busy = true;
    walk(document.body);
    translateTitle();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-saw-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-saw-lang') === lang)); });
    observer.takeRecords();
    busy = false;
  }

  function setLang(next) {
    lang = next === 'es' ? 'es' : 'en';
    try { localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked */ }
    applyAll();
  }

  function start() {
    applyAll();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-saw-lang]');
      if (b) setLang(b.getAttribute('data-saw-lang'));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.SAW_I18N = { t: t, get lang() { return lang; }, setLang: setLang };
})();
