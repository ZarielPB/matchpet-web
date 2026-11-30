// La extensión del archivo subido sale del tipo MIME validado, no del nombre (que el usuario puede falsear).
const EXT_BY_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' }
export const extFromMime = (mime) => EXT_BY_MIME[mime] || 'bin'

// La acción ya se guardó; si la lista no se pudo recargar no se muestra la pantalla vieja como si fuera lo nuevo.
export const STALE_LIST_MESSAGE = 'El cambio se guardó, pero no se pudo actualizar la lista. Recarga la página.'
