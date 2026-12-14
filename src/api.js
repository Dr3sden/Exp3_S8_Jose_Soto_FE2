// Construye la URL de la API a partir de la ubicación base de la aplicación.
const endpoint = (path) => new URL(path, document.baseURI).href;

export const GET_WORKOUT_DETAILS = `query GetWorkoutDetails($id: ID!) {
  workout(id: $id) { id calories exercises { name repetitions image } }
}`;

// Valida el estado HTTP y el contenido JSON antes de devolver la respuesta.
async function readJson(response, message) {
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) throw new Error(message);
  try { return await response.json(); }
  catch { throw new Error(message); }
}

// Obtiene el catálogo de entrenamientos mediante REST.
export async function getWorkouts(signal) {
  const response = await fetch(endpoint('api/workouts'), { signal, headers: { Accept: 'application/json' } });
  const data = await readJson(response, 'No se pudo cargar el catálogo.');
  return data.workouts;
}

// Consulta ejercicios y calorías mediante GraphQL y propaga sus errores.
export async function getWorkoutDetails(id, signal) {
  const response = await fetch(endpoint('graphql'), {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal,
    body: JSON.stringify({ query: GET_WORKOUT_DETAILS, variables: { id } }),
  });
  const result = await readJson(response, 'No se pudo cargar el detalle.');
  if (result.errors?.length) throw new Error(result.errors[0].message);
  return result.data.workout;
}
