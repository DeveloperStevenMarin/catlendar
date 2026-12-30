// Conexión con Supabase. Ambos valores son públicos por diseño: quien protege los datos
// son las reglas de supabase/schema.sql. Nunca pongas aquí una clave "secret" o "service_role".
// Si quedan vacíos, la app funciona guardando solo en este dispositivo.
export const SUPABASE_URL = '';
export const SUPABASE_KEY = '';
