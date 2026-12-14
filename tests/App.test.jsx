import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { graphql, http, HttpResponse } from 'msw';
import App from '../src/App';
import { STORAGE_KEY, todayLocal } from '../src/plan';
import { server } from './server';

const date = todayLocal();
const tomorrow = todayLocal(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1));
const yesterday = todayLocal(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1));
// Abre la rutina solicitada y espera la carga del contenido GraphQL.
async function openDetail(user, title = 'Cardio express') {
  await user.click(await screen.findByRole('button', { name: `Ver detalle de ${title}` }));
  await screen.findByRole('heading', { name: 'Ejercicios y repeticiones' });
}
// Introduce una fecha en el formulario de registro mediante un evento de cambio.
function setDate(value = date) {
  fireEvent.change(screen.getByLabelText('Fecha del entrenamiento'), { target: { value } });
}
// Introduce la fecha indicada y simula el envío del formulario.
async function register(user, value = date) {
  setDate(value);
  await user.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
}

// Arrange, Act, Assert: cada prueba comienza con un plan y handlers limpios.
describe('AURA Fitness: interacción y flujo de datos', () => {
  // Comprueba la carga inicial de 14 rutinas, la combinación de filtros, el resultado vacío y la recuperación del catálogo.
  test('carga REST, busca, filtra y limpia resultados vacíos', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando entrenamientos');
    expect(await screen.findAllByTestId('workout-card')).toHaveLength(14);
    await user.click(screen.getByRole('button', { name: 'Fuerza' }));
    expect(screen.getAllByTestId('workout-card')).toHaveLength(4);
    await user.type(screen.getByRole('searchbox'), 'core');
    expect(screen.getAllByTestId('workout-card')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Core y estabilidad' })).toBeVisible();
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No se encontraron entrenamientos.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getAllByTestId('workout-card')).toHaveLength(14);
  });

  // Verifica los datos del detalle, las imágenes, la ausencia de portada y el rechazo de fechas vacías, pasadas o duplicadas antes de volver al catálogo.
  test('abre el detalle GraphQL, valida fecha y duplicado, registra y vuelve', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openDetail(user);
    expect(screen.getByText('Marcha activa')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Ilustración de Marcha activa' })).toBeVisible();
    expect(screen.queryByText('TU BIENESTAR · TU RITMO')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Fecha del entrenamiento')).toHaveAttribute('min', date);
    expect(screen.getByText('3 × 15')).toBeVisible();
    expect(screen.getByText('140 kcal')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
    expect(screen.getByRole('status')).toHaveTextContent('Selecciona una fecha.');
    await register(user, yesterday);
    expect(screen.getByRole('status')).toHaveTextContent('No puedes agendar una fecha pasada.');
    expect(screen.getByTestId('total')).toHaveTextContent('0');
    await register(user);
    expect(screen.getByRole('status')).toHaveTextContent('Entrenamiento agregado a tu plan.');
    expect(screen.getByTestId('total')).toHaveTextContent('1');
    await user.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
    expect(screen.getByRole('status')).toHaveTextContent('ya está registrado');
    expect(screen.getByTestId('total')).toHaveTextContent('1');
    await user.click(screen.getByRole('button', { name: 'Volver a entrenamientos' }));
    expect(await screen.findAllByTestId('workout-card')).toHaveLength(14);
  });

  // Comprueba el orden cronológico, las métricas al completar y revertir sesiones, y la cancelación o confirmación de su eliminación.
  test('agrega dos sesiones, ordena por fecha, completa, revierte y elimina', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openDetail(user);
    await register(user, tomorrow);
    await user.click(screen.getByRole('button', { name: 'Volver a entrenamientos' }));
    await openDetail(user, 'Fuerza total');
    await register(user, date);
    await user.click(screen.getByRole('button', { name: /^Mi plan/ }));
    const items = screen.getAllByTestId('plan-item');
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByRole('heading', { name: 'Fuerza total' })).toBeVisible();
    await user.click(within(items[0]).getByRole('button', { name: 'Marcar completado' }));
    expect(screen.getByTestId('completed')).toHaveTextContent('1');
    expect(screen.getByTestId('minutes')).toHaveTextContent('40');
    expect(screen.getByTestId('percent')).toHaveTextContent('50%');
    expect(within(items[0]).getByText('Completado')).toBeVisible();
    await user.click(within(items[0]).getByRole('button', { name: 'Marcar pendiente' }));
    expect(screen.getByTestId('percent')).toHaveTextContent('0%');
    await user.click(screen.getByRole('button', { name: 'Eliminar Fuerza total' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getAllByTestId('plan-item')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Eliminar Fuerza total' }));
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar Cardio express' }));
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Explorar entrenamientos' }));
    expect(await screen.findAllByTestId('workout-card')).toHaveLength(14);
  });

  // Verifica que el plan y su ruta se recuperen al remontar React y que los controles de navegación permitan volver al inicio.
  test('recupera sesiones tras remontar y permite navegar desde inicio', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await openDetail(user);
    await register(user);
    expect(screen.queryByText('TU BIENESTAR · TU RITMO')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Mi plan/ }));
    await user.click(screen.getByRole('button', { name: 'Marcar completado' }));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))[0].completed).toBe(true);
    first.unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Mi plan de entrenamiento' })).toBeVisible();
    expect(screen.getByTestId('percent')).toHaveTextContent('100%');
    await user.click(screen.getByRole('button', { name: /^Mi plan/ }));
    expect(screen.getByText('Completado')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'AURA Fitness, inicio' }));
    expect(await screen.findAllByTestId('workout-card')).toHaveLength(14);
    await user.click(screen.getByRole('button', { name: 'Entrenamientos' }));
    expect(await screen.findByRole('heading', { name: 'Explora entrenamientos' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Ver mi plan' }));
    expect(screen.getByRole('heading', { name: 'Mi plan de entrenamiento' })).toBeVisible();
  });

  // Simula una respuesta HTTP 503 y verifica el mensaje de error y la recuperación de las 14 rutinas mediante reintento.
  test('muestra error REST y recupera el catálogo al reintentar', async () => {
    const user = userEvent.setup();
    server.use(http.get('*/api/workouts', () => new HttpResponse(null, { status: 503 }), { once: true }));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo.');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findAllByTestId('workout-card')).toHaveLength(14);
  });

  // Simula un error de operación GraphQL y comprueba que el detalle se recupera al reintentar la consulta.
  test('muestra error GraphQL y recupera detalle al reintentar', async () => {
    const user = userEvent.setup();
    server.use(graphql.query('GetWorkoutDetails', () => HttpResponse.json({ errors: [{ message: 'Detalle temporalmente indisponible' }] }), { once: true }));
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Ver detalle de Cardio express' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Detalle temporalmente indisponible');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Marcha activa')).toBeVisible();
  });

  // Bloquea la escritura en localStorage y verifica la alerta sin perder la sesión registrada en memoria.
  test('informa cuando el navegador bloquea la persistencia', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openDetail(user);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Bloqueado'); });
    await register(user);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar el plan');
    expect(screen.getByTestId('total')).toHaveTextContent('1');
  });
});


// Busca el fragmento movi y comprueba los dos títulos coincidentes y la cantidad de rutinas en HIIT, Funcional y Aeróbico.
test('busca únicamente por título, ignora acentos y permite nuevas categorías', async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findAllByTestId('workout-card');
  await user.type(screen.getByRole('searchbox'), 'movi');
  expect(screen.getAllByTestId('workout-card')).toHaveLength(2);
  expect(screen.getByRole('heading', { name: 'Movilidad consciente' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Movimiento funcional' })).toBeVisible();
  await user.clear(screen.getByRole('searchbox'));
  await user.click(screen.getByRole('button', { name: 'HIIT' }));
  expect(screen.getAllByTestId('workout-card')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Funcional' }));
  expect(screen.getAllByTestId('workout-card')).toHaveLength(3);
  await user.click(screen.getByRole('button', { name: 'Aeróbico' }));
  expect(screen.getAllByTestId('workout-card')).toHaveLength(3);
});

// Precarga una sesión vencida, comprueba su categoría y transiciones de estado, y verifica que cancelar el diálogo conserve la sesión.
test('marca una sesión antigua como vencida, permite completarla y cancela el diálogo con Escape', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ key: 'old', workoutId: 'cardio-01', title: 'Cardio express', duration: 20, date: yesterday, completed: false }]));
  window.history.replaceState(null, '', '#/plan');
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByText('Vencida')).toBeVisible();
  expect(screen.getByText('Aeróbico')).toBeVisible();
  expect(screen.queryByText('TU BIENESTAR · TU RITMO')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Marcar completado' }));
  expect(screen.getByText('Completado')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Marcar pendiente' }));
  expect(screen.getByText('Vencida')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Eliminar Cardio express' }));
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true, bubbles: true }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByText('Vencida')).toBeVisible();
});

// Carga una ruta de detalle, simula un identificador desconocido y comprueba el retorno al catálogo y el salto accesible al contenido.
test('restaura una ruta de detalle, escucha la navegación y maneja IDs desconocidos', async () => {
  window.history.replaceState(null, '', '#/entrenamientos/cardio-01');
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findByText('Marcha activa')).toBeVisible();
  window.history.replaceState(null, '', '#/entrenamientos/no-existe');
  fireEvent(window, new Event('hashchange'));
  expect(screen.getByRole('heading', { name: 'Entrenamiento no encontrado' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Volver a entrenamientos' }));
  expect(screen.getByRole('heading', { name: 'Explora entrenamientos' })).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Saltar al contenido' }));
  expect(document.getElementById('main')).toHaveFocus();
});
