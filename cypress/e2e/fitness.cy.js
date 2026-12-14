// Pruebas E2E independientes que utilizan las respuestas de MSW en un navegador real.
// Calcula una fecha local desplazada en días para probar registros actuales, pasados y futuros.
function localDate(offset = 0) {
  const value = new Date();
  value.setDate(value.getDate() + offset);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}
const date = localDate();
// Abre la tarjeta por su nombre accesible y espera que el detalle sea visible.
function openCard(title) {
  cy.get(`button[aria-label="Ver detalle de ${title}"]`).click();
  cy.contains('h3', 'Ejercicios y repeticiones').should('be.visible');
}
// Abre una rutina, registra la fecha indicada y verifica el mensaje de confirmación.
function addSession(title, sessionDate = date) {
  openCard(title);
  cy.get('input[type="date"]').type(sessionDate);
  cy.contains('button', 'Agregar a mi plan').click();
  cy.contains('Entrenamiento agregado a tu plan.').should('be.visible');
}
// Navega a Mi plan y comprueba que su encabezado se encuentre visible.
function openPlan() {
  cy.get('nav').contains('button', 'Mi plan').click();
  cy.contains('h2', 'Mi plan de entrenamiento').should('be.visible');
}

describe('AURA Fitness · cinco flujos E2E', () => {
  // Abre el inicio con almacenamiento limpio y verifica que se carguen las 14 rutinas.
  beforeEach(() => {
    cy.visit('/', { onBeforeLoad(win) { win.localStorage.clear(); } });
    cy.get('[data-testid="workout-card"]').should('have.length', 14);
  });

  // Comprueba búsqueda por título, filtros combinados, estado sin resultados, restablecimiento del catálogo y categoría HIIT.
  it('E2E-01: explora, busca, filtra y restablece el catálogo', () => {
    cy.contains('button', /^Fuerza$/).click();
    cy.get('[data-testid="workout-card"]').should('have.length', 4);
    cy.get('input[type="search"]').type('core');
    cy.get('[data-testid="workout-card"]').should('have.length', 1).and('contain.text', 'Core y estabilidad');
    cy.get('input[type="search"]').type('zzz');
    cy.contains('No se encontraron entrenamientos.').should('be.visible');
    cy.contains('button', 'Limpiar filtros').click();
    cy.get('[data-testid="workout-card"]').should('have.length', 14);
    cy.get('input[type="search"]').type('movi');
    cy.get('[data-testid="workout-card"]').should('have.length', 2);
    cy.get('input[type="search"]').clear();
    cy.contains('button', /^HIIT$/).click();
    cy.get('[data-testid="workout-card"]').should('have.length', 2);
  });

  // Verifica dos detalles GraphQL, ejercicios, imágenes cargadas, repeticiones, calorías y conservación de la ruta tras recargar.
  it('E2E-02: consulta detalles individuales y vuelve al catálogo', () => {
    openCard('Fuerza total');
    cy.contains('h2', 'Fuerza total').should('be.visible');
    cy.get('.hero').should('not.exist');
    cy.get('.exercises img').should('have.length', 3).each(($img) => { cy.wrap($img).should('be.visible').its('0.naturalWidth').should('be.greaterThan', 0); });
    cy.contains('Sentadillas').should('be.visible');
    cy.contains('3 × 12').should('be.visible');
    cy.contains('230 kcal').should('be.visible');
    cy.contains('button', 'Volver a entrenamientos').click();
    openCard('Cardio express');
    cy.contains('Marcha activa').should('be.visible');
    cy.contains('140 kcal').should('be.visible');
    cy.reload();
    cy.location('hash').should('eq', '#/entrenamientos/cardio-01');
    cy.contains('Marcha activa').should('be.visible');
  });

  // Comprueba la fecha mínima, el rechazo de fechas vacías y pasadas, el registro válido y la prevención de sesiones duplicadas.
  it('E2E-03: valida fecha, agenda una sesión y evita duplicados', () => {
    openCard('Cardio express');
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('Selecciona una fecha.').should('be.visible');
    cy.get('input[type="date"]').should('have.attr', 'min', date).type(localDate(-1));
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('No puedes agendar una fecha pasada.').should('be.visible');
    cy.get('input[type="date"]').clear().type(date);
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('Entrenamiento agregado a tu plan.').should('be.visible');
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('Este entrenamiento ya está registrado para esa fecha.').should('be.visible');
    openPlan();
    cy.get('[data-testid="plan-item"]').should('have.length', 1).and('contain.text', date);
    cy.get('[data-testid="total"]').should('have.text', '1');
  });

  // Registra dos sesiones, verifica el avance al completar y revertir una de ellas y simula el vencimiento para comprobar su finalización.
  it('E2E-04: completa, consulta progreso y revierte una sesión', () => {
    addSession('Cardio express');
    cy.contains('button', 'Volver a entrenamientos').click();
    addSession('Fuerza total', localDate(1));
    openPlan();
    cy.get('[data-testid="plan-item"]').contains('Cardio express').parents('article').within(() => {
      cy.contains('button', 'Marcar completado').click();
      cy.contains('Completado').should('be.visible');
    });
    cy.get('[data-testid="completed"]').should('have.text', '1');
    cy.get('[data-testid="minutes"]').should('have.text', '20');
    cy.get('[data-testid="percent"]').should('have.text', '50%');
    cy.contains('button', 'Marcar pendiente').click();
    cy.get('[data-testid="percent"]').should('have.text', '0%');
    cy.clock(new Date(`${localDate(1)}T12:00:00`).getTime(), ['Date']);
    cy.get('nav').contains('button', 'Entrenamientos').click();
    openPlan();
    cy.get('[data-testid="plan-item"]').contains('Cardio express').parents('article').within(() => {
      cy.contains('Vencida').should('be.visible');
      cy.contains('button', 'Marcar completado').click();
      cy.contains('Completado').should('be.visible');
    });
  });

  // En vista móvil, comprueba la persistencia de la ruta y el plan, la cancelación y confirmación de eliminación y el estado vacío tras recargar.
  it('E2E-05: conserva el plan al recargar y elimina una sesión en móvil', () => {
    cy.viewport(390, 844);
    addSession('Movilidad consciente');
    openPlan();
    cy.contains('button', 'Marcar completado').click();
    cy.reload();
    cy.location('hash').should('eq', '#/plan');
    cy.contains('h2', 'Mi plan de entrenamiento').should('be.visible');
    cy.get('.hero').should('not.exist');
    cy.get('[data-testid="percent"]').should('have.text', '100%');
    openPlan();
    cy.get('[data-testid="plan-item"]').should('contain.text', 'Movilidad consciente').and('contain.text', 'Completado');
    cy.get('button[aria-label="Eliminar Movilidad consciente"]').click();
    cy.get('dialog[open]').should('be.visible');
    cy.contains('button', 'Cancelar').click();
    cy.get('[data-testid="plan-item"]').should('have.length', 1);
    cy.get('button[aria-label="Eliminar Movilidad consciente"]').click();
    cy.contains('button', 'Sí, eliminar').click();
    cy.contains('Tu plan está vacío').should('be.visible');
    cy.get('[data-testid="total"]').should('have.text', '0');
    cy.reload();
    openPlan();
    cy.contains('Tu plan está vacío').should('be.visible');
  });
});
