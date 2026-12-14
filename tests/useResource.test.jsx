import { act, renderHook, waitFor } from '@testing-library/react';
import { useResource } from '../src/useResource';

// Simula dos solicitudes y verifica que la anterior se cancela, su respuesta tardía se descarta y el desmontaje aborta la vigente.
test('ignora una respuesta obsoleta y aborta al cambiar la clave', async () => {
  let resolveOld;
  let oldSignal;
  const load = jest.fn((key, signal) => {
    if (key === 'old') {
      oldSignal = signal;
      return new Promise((resolve) => { resolveOld = resolve; });
    }
    return Promise.resolve('nuevo');
  });
  const { result, rerender, unmount } = renderHook(({ id }) => useResource(load, id), { initialProps: { id: 'old' } });
  expect(result.current.status).toBe('loading');
  rerender({ id: 'new' });
  await waitFor(() => expect(result.current.data).toBe('nuevo'));
  expect(oldSignal.aborted).toBe(true);
  await act(async () => resolveOld('obsoleto'));
  expect(result.current.data).toBe('nuevo');
  unmount();
  expect(load.mock.calls[1][1].aborted).toBe(true);
});

// Desmonta el hook con una solicitud pendiente y comprueba que un rechazo tardío no impide su cancelación.
test('ignora un rechazo de una solicitud cancelada', async () => {
  let reject;
  const load = jest.fn(() => new Promise((_, fail) => { reject = fail; }));
  const { unmount } = renderHook(() => useResource(load, 'cancel'));
  unmount();
  await act(async () => reject(new Error('cancelado')));
  expect(load.mock.calls[0][1].aborted).toBe(true);
});
