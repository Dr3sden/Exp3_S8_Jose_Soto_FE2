import { useEffect, useState } from 'react';

// Gestiona la carga, los errores, la cancelación y los reintentos de un recurso.
export function useResource(loader, key) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key: null, attempt: -1, status: 'loading' });
  // Ejecuta la solicitud y descarta sus respuestas si el recurso cambia o se desmonta.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    loader(key, controller.signal).then((data) => {
      if (active) setState({ key, attempt, status: 'success', data });
    }).catch((error) => {
      if (active) setState({ key, attempt, status: 'error', message: error.message });
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [loader, key, attempt]);
  const current = state.key === key && state.attempt === attempt ? state : { status: 'loading' };
  return { ...current, retry: () => setAttempt((value) => value + 1) };
}
