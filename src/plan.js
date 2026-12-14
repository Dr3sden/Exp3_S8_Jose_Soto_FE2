export const STORAGE_KEY = 'aura-fitness-plan-v1';
export const categories = ['Todas', 'Aeróbico', 'Fuerza', 'Movilidad', 'Funcional', 'HIIT'];
const legacyCategories = { cardio: 'Aeróbico', strength: 'Fuerza', mobility: 'Movilidad', functional: 'Funcional', hiit: 'HIIT' };

// Recupera el plan almacenado o devuelve una lista vacía si no es válido.
export function readPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Guarda el plan en localStorage e indica si la operación fue exitosa.
export function savePlan(plan) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

// Devuelve la fecha local en formato AAAA-MM-DD.
export function todayLocal(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Normaliza el texto eliminando acentos, espacios externos y mayúsculas.
function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('es');
}

// Filtra las rutinas por coincidencia de título y categoría seleccionada.
export function filterWorkouts(workouts, search, category) {
  const term = normalize(search);
  return workouts.filter((workout) =>
    (category === 'Todas' || workout.category === category) && normalize(workout.title).includes(term));
}

// Agrega una sesión válida sin duplicados ni fechas pasadas.
export function addToPlan(plan, workout, date) {
  if (!date || date < todayLocal() || plan.some((item) => item.workoutId === workout.id && item.date === date)) return plan;
  return [...plan, { key: `${workout.id}-${date}`, workoutId: workout.id, title: workout.title, category: workout.category, duration: workout.duration, date, completed: false }];
}

// Obtiene la categoría de la sesión o la deduce de su identificador.
export function sessionCategory(item) {
  return item.category || legacyCategories[item.workoutId.split('-')[0]] || 'Entrenamiento';
}

// Determina si una sesión está completada, vencida o pendiente.
export function sessionStatus(item, today = todayLocal()) {
  return item.completed ? 'Completado' : item.date < today ? 'Vencida' : 'Pendiente';
}

// Alterna el estado de una sesión sin modificar el plan original.
export function toggleCompleted(plan, key) {
  return plan.map((item) => item.key === key ? { ...item, completed: !item.completed } : item);
}

// Devuelve el plan sin la sesión identificada por su clave.
export function removeFromPlan(plan, key) {
  return plan.filter((item) => item.key !== key);
}

// Calcula sesiones totales, completadas, minutos activos y porcentaje de avance.
export function getProgress(plan) {
  const completed = plan.filter((item) => item.completed);
  return { total: plan.length, completed: completed.length, minutes: completed.reduce((sum, item) => sum + item.duration, 0), percent: plan.length ? Math.round(completed.length / plan.length * 100) : 0 };
}
