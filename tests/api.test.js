import { graphql, http, HttpResponse } from 'msw';
import { getWorkouts, getWorkoutDetails } from '../src/api';
import { workouts } from '../src/mocks/catalog';
import { server } from './server';

describe('Integraciones HTTP mediante MSW', () => {
  // Consulta REST mediante MSW y valida el catálogo, sus identificadores únicos, títulos, duraciones y categorías.
  test('REST entrega un catálogo válido, con identificadores únicos', async () => {
    const result = await getWorkouts();
    expect(result).toEqual(workouts);
    expect(new Set(result.map((item) => item.id)).size).toBe(14);
    for (const item of result) {
      expect(item.title).toBeTruthy();
      expect(item.duration).toBeGreaterThan(0);
      expect(['Aeróbico', 'Fuerza', 'Movilidad', 'Funcional', 'HIIT']).toContain(item.category);
    }
  });

  // Consulta las 14 rutinas y verifica el identificador, las calorías positivas y los tres ejercicios con sus datos e imagen.
  test('GraphQL devuelve ejercicios, repeticiones y calorías de cada rutina', async () => {
    for (const item of workouts) {
      const result = await getWorkoutDetails(item.id);
      expect(result.id).toBe(item.id);
      expect(result.calories).toBeGreaterThan(0);
      expect(result.exercises).toHaveLength(3);
      expect(result.exercises.every((exercise) => exercise.name && exercise.repetitions && exercise.image)).toBe(true);
    }
  });

  // Solicita un identificador inexistente y comprueba que la promesa rechaza con el mensaje esperado.
  test('GraphQL informa un identificador inexistente', async () => {
    await expect(getWorkoutDetails('no-existe')).rejects.toThrow('Entrenamiento no encontrado.');
  });

  // Simula fallos HTTP 503 y 500 para comprobar los mensajes de error de ambas integraciones.
  test('REST y GraphQL manejan fallas HTTP', async () => {
    server.use(http.get('*/api/workouts', () => new HttpResponse(null, { status: 503 })), graphql.query('GetWorkoutDetails', () => new HttpResponse(null, { status: 500 })));
    await expect(getWorkouts()).rejects.toThrow('No se pudo cargar el catálogo.');
    await expect(getWorkoutDetails('cardio-01')).rejects.toThrow('No se pudo cargar el detalle.');
  });

  // Simula una respuesta HTTP exitosa con errores GraphQL y verifica que se propaga el mensaje de la operación.
  test('GraphQL propaga errores de la operación aun con HTTP 200', async () => {
    server.use(graphql.query('GetWorkoutDetails', () => HttpResponse.json({ errors: [{ message: 'Error de consulta' }] })));
    await expect(getWorkoutDetails('cardio-01')).rejects.toThrow('Error de consulta');
  });
});


// Simula HTML y JSON malformado en las APIs y comprueba que el cliente devuelve mensajes comprensibles.
test('rechaza HTML y JSON inválido con mensajes claros en lugar de errores de sintaxis', async () => {
  server.use(http.get('*/api/workouts', () => new HttpResponse('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }), { once: true }));
  await expect(getWorkouts()).rejects.toThrow('No se pudo cargar el catálogo.');
  server.use(http.get('*/api/workouts', () => new HttpResponse('{', { headers: { 'Content-Type': 'application/json' } }), { once: true }));
  await expect(getWorkouts()).rejects.toThrow('No se pudo cargar el catálogo.');
  server.use(graphql.query('GetWorkoutDetails', () => new HttpResponse('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }), { once: true }));
  await expect(getWorkoutDetails('cardio-01')).rejects.toThrow('No se pudo cargar el detalle.');
});
