// Rutina genérica de inicio. Las metas personales no van en este repositorio público:
// viven en la cuenta privada (o en private/plan.json durante el desarrollo).
const goal = (order, title, emoji, care, moment, minutes, decor, mini, tasks) => ({ order, title, emoji, care, moment, minutes, decor, mini, tasks });
export const starterGoals = () => ({
  comer: goal(1, 'Comer rico y variado', '🥗', 'food', 'morning', 5, 'plant', 'Come una fruta', ['Agrega una verdura a tu almuerzo', 'Come una fruta a media mañana', 'Prepara algo casero']),
  mover: goal(2, 'Mover el cuerpo', '👟', 'play', 'morning', 20, 'sneakers', 'Estírate un minuto', ['Camina 20 minutos', 'Baila tres canciones', 'Haz una rutina suave']),
  aprender: goal(3, 'Aprender algo nuevo', '📚', 'nest', 'afternoon', 15, 'books', 'Lee una página', ['Lee 10 páginas', 'Practica un idioma 15 minutos', 'Mira una charla corta']),
  calma: goal(4, 'Cuidar mi calma', '🕯️', 'cuddle', 'evening', 5, 'candle', 'Respira hondo tres veces', ['Escribe tres cosas que agradeces', 'Respira en silencio 5 minutos', 'Deja el celular 30 minutos antes de dormir']),
});
