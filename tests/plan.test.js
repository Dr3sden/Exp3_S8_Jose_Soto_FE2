import { addToPlan, filterWorkouts, getProgress, readPlan, removeFromPlan, savePlan, STORAGE_KEY, sessionCategory, sessionStatus, todayLocal, toggleCompleted } from '../src/plan';
import { workouts } from '../src/mocks/catalog';

const [cardio, strength] = workouts;
const date = todayLocal();
const tomorrow = todayLocal(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1));

describe('Lógica del plan y persistencia', () => {
  // Verifica la búsqueda sin distinguir mayúsculas ni espacios externos, el filtro de fuerza y la ausencia de mutaciones del catálogo.
  test('filtra por búsqueda normalizada y categoría sin alterar el catálogo', () => {
    expect(filterWorkouts(workouts, '  CARDIO  ', 'Todas').map((item) => item.id)).toEqual(['cardio-01']);
    expect(filterWorkouts(workouts, '', 'Fuerza')).toHaveLength(4);
    expect(filterWorkouts(workouts, 'imposible', 'Todas')).toEqual([]);
    expect(workouts).toHaveLength(14);
  });

  // Comprueba el rechazo de fechas vacías, pasadas y duplicadas, y el registro válido de una misma rutina en días distintos.
  test('registra sesiones, rechaza duplicados y fechas vacías', () => {
    const empty = [];
    expect(addToPlan(empty, cardio, '')).toBe(empty);
    expect(addToPlan(empty, cardio, '2000-01-01')).toBe(empty);
    const plan = addToPlan(empty, cardio, date);
    expect(plan).toEqual([{ key: `cardio-01-${date}`, workoutId: cardio.id, title: cardio.title, category: 'Aeróbico', duration: 20, date, completed: false }]);
    expect(addToPlan(plan, cardio, date)).toBe(plan);
    expect(addToPlan(plan, cardio, tomorrow)).toHaveLength(2);
    expect(empty).toEqual([]);
  });

  // Verifica los indicadores con un plan vacío y otro parcial, la reversión de estado y la eliminación sin mutar el plan original.
  test('calcula progreso, alterna estado y elimina sin mutar el original', () => {
    const plan = addToPlan(addToPlan([], cardio, date), strength, date);
    const completed = toggleCompleted(plan, plan[0].key);
    expect(getProgress([])).toEqual({ total: 0, completed: 0, minutes: 0, percent: 0 });
    expect(getProgress(completed)).toEqual({ total: 2, completed: 1, minutes: 20, percent: 50 });
    expect(plan[0].completed).toBe(false);
    expect(toggleCompleted(completed, plan[0].key)).toEqual(plan);
    expect(removeFromPlan(completed, plan[0].key)).toEqual([plan[1]]);
  });

  // Comprueba la escritura y recuperación del plan, además de la respuesta segura ante JSON corrupto o datos que no son listas.
  test('recupera el plan persistido y se protege ante valores no válidos', () => {
    expect(readPlan()).toEqual([]);
    const plan = addToPlan([], strength, date);
    expect(savePlan(plan)).toBe(true);
    expect(readPlan()).toEqual(plan);
    localStorage.setItem(STORAGE_KEY, '{incorrecto');
    expect(readPlan()).toEqual([]);
    localStorage.setItem(STORAGE_KEY, '{}');
    expect(readPlan()).toEqual([]);
  });

  // Simula excepciones de lectura y escritura en localStorage y verifica sus valores de retorno seguros.
  test('maneja almacenamiento bloqueado', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Bloqueado'); });
    expect(savePlan([])).toBe(false);
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Bloqueado'); });
    expect(readPlan()).toEqual([]);
  });
});


// Comprueba el formato de fecha local, los tres estados de sesión y la resolución de categorías explícitas, deducidas o desconocidas.
test('calcula fechas locales y clasifica sesiones sin modificar su registro', () => {
  expect(todayLocal(new Date(2026, 0, 2, 23, 59))).toBe('2026-01-02');
  expect(sessionStatus({ date: '2026-01-01', completed: false }, '2026-01-02')).toBe('Vencida');
  expect(sessionStatus({ date: '2026-01-02', completed: false }, '2026-01-02')).toBe('Pendiente');
  expect(sessionStatus({ date: '2026-01-01', completed: true }, '2026-01-02')).toBe('Completado');
  expect(sessionCategory({ category: 'HIIT' })).toBe('HIIT');
  expect(sessionCategory({ workoutId: 'cardio-01' })).toBe('Aeróbico');
  expect(sessionCategory({ workoutId: 'unknown-01' })).toBe('Entrenamiento');
});
