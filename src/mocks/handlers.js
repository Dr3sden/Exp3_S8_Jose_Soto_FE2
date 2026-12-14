import { graphql, http, HttpResponse } from 'msw';
import { workouts, details } from './catalog';

export const handlers = [
  // Responde a la consulta REST con el catálogo de entrenamientos.
  http.get('*/api/workouts', () => HttpResponse.json({ workouts })),
  // Devuelve los detalles de la rutina solicitada o un error GraphQL si no existe.
  graphql.link('*/graphql').query('GetWorkoutDetails', ({ variables }) => {
    const workout = details[variables.id];
    if (!workout) {
      return HttpResponse.json({ errors: [{ message: 'Entrenamiento no encontrado.' }] });
    }
    return HttpResponse.json({ data: { workout: { id: variables.id, ...workout } } });
  }),
];
