// Conexión con Supabase (proyecto propio de MI APERO). Con SB vacío, la tienda y el panel funcionan en modo de prueba.
// Acá va solo la clave publicable (sb_publishable_…), nunca la secreta.
const SB = 'https://omeugklmmjqwkonmtdxo.supabase.co', SBKEY = 'sb_publishable_astTqamVy0d34B1lX9Vlsg_Rl7NTKyn';
// WhatsApp de cada ciudad, con 549 y sin signos. Los pedidos que van a Salta salen al de Salta; el resto, al de Córdoba.
const TEL = { cordoba: '5493517892061', salta: '5493874672886' };
