# AURA Fitness

Aplicación web de seguimiento y planificación de entrenamientos desarrollada con React. Permite explorar rutinas, consultar ejercicios y repeticiones, agendar sesiones por fecha y registrar el progreso de un plan de ejercicio personal.

El proyecto integra una API REST y una API GraphQL simuladas mediante Mock Service Worker (MSW). La comunicación se realiza a través de solicitudes HTTP; los componentes de la interfaz no acceden directamente al catálogo de datos.

- **Aplicación publicada:** [AURA Fitness — GitHub Pages](https://dr3sden.github.io/Exp3_S8_Jose_Soto_FE2)
- **Repositorio:** [Dr3sden/fitness-jose-soto-pfy2202](https://github.com/Dr3sden/Exp3_S8_Jose_Soto_FE2.git)
- **Alcance:** proyecto académico con información demostrativa. Las rutinas, duraciones y calorías estimadas son referenciales.

## Funcionalidades

- **Catálogo de entrenamientos:** 14 rutinas distribuidas en cinco categorías: aeróbico (3), fuerza (4), movilidad (2), funcional (3) e HIIT (2), con título, duración, nivel y descripción.
- **Búsqueda y filtros:** búsqueda por nombre del entrenamiento, sin distinguir mayúsculas ni acentos, combinada con filtros por categoría.
- **Detalle de entrenamientos:** consulta de ejercicios, repeticiones, ilustraciones SVG y calorías estimadas mediante GraphQL.
- **Planificación:** registro de sesiones desde la fecha actual, con validación de fechas y prevención de duplicados para una misma rutina y día.
- **Seguimiento:** sesiones pendientes, vencidas y completadas; actualización de estados y eliminación mediante confirmación.
- **Resumen de progreso:** sesiones agendadas, sesiones completadas, minutos activos y porcentaje de avance.
- **Persistencia local:** conservación del plan de entrenamiento y de la vista seleccionada al recargar la aplicación.
- **Interfaz adaptable:** diseño para escritorio, tablet y móvil, con iconografía, navegación accesible y soporte de movimiento reducido.
- **Estados de interfaz:** indicadores de carga, mensajes de error, resultados vacíos y opciones de reintento.

## Tecnologías

| Tecnología | Aplicación |
| --- | --- |
| React 19 | Componentes y vistas de la interfaz |
| Vite 6 | Entorno de desarrollo y compilación |
| JavaScript, HTML5 y CSS3 | Lógica, estructura y presentación |
| REST y Fetch API | Consulta del catálogo de entrenamientos |
| GraphQL y Fetch API | Consulta de detalles por identificador |
| Mock Service Worker (MSW) 2 | Intercepción HTTP y respuestas simuladas |
| useState y useEffect | Estado e interacciones de la aplicación |
| localStorage | Persistencia del plan de ejercicio |
| ESLint 9 | Calidad y consistencia del código |
| Jest 29 | Pruebas automatizadas y cobertura |
| React Testing Library | Pruebas de componentes e interacciones |
| Cypress 14 | Pruebas end-to-end en navegador |
| GitHub Pages | Alojamiento estático de la aplicación |

## Arquitectura

La aplicación separa la interfaz, la lógica de negocio, el acceso a datos y el backend simulado:

                         React (App.jsx)
                                |
                  +-------------+-------------+
                  |                           |
            Plan y progreso             useResource.js
         plan.js + localStorage               |
                                            api.js
                                              |
                         +--------------------+--------------------+
                         |                                         |
                     API REST                                 API GraphQL
                 GET /api/workouts                            POST /graphql
                         |                                         |
                         +--------------------+--------------------+
                                              |
                                   Mock Service Worker
                                   src/mocks/handlers.js
                                              |
                                   src/mocks/catalog.js

MSW intercepta las solicitudes HTTP y responde a partir del catálogo definido en `src/mocks/catalog.js`. El navegador utiliza `setupWorker` y las pruebas de integración utilizan `setupServer`, compartiendo los mismos manejadores de API. Este enfoque permite verificar la integración frontend–backend sin ejecutar un servidor independiente.

### API REST

| Método | Endpoint | Respuesta |
| --- | --- | --- |
| GET | `/api/workouts` | Lista de entrenamientos disponibles en la propiedad `workouts` |

Cada entrenamiento contiene un identificador, título, duración en minutos, categoría, nivel y descripción. Las solicitudes se gestionan mediante Fetch API; el hook `useResource` centraliza la carga, los errores, los reintentos y la cancelación de solicitudes obsoletas.

### API GraphQL

La operación `GetWorkoutDetails` consulta el endpoint `/graphql` mediante HTTP POST y recupera los detalles de un entrenamiento:

query GetWorkoutDetails($id: ID!) {
  workout(id: $id) {
    id
    calories
    exercises {
      name
      repetitions
      image
    }
  }
}

Si el identificador no existe, el mock devuelve un error GraphQL descriptivo. El cliente valida el estado HTTP y el contenido JSON de las respuestas antes de utilizar los datos.

El esquema de referencia se encuentra en [`docs/schema.graphql`](docs/schema.graphql) y los manejadores de ambas APIs en [`src/mocks/handlers.js`](src/mocks/handlers.js).

## Estado y persistencia

React administra la navegación, el catálogo y el estado del plan. El módulo `src/plan.js` centraliza las operaciones de búsqueda, registro, actualización, eliminación y cálculo de progreso.

Las sesiones se almacenan en `localStorage` mediante la clave `aura-fitness-plan-v1`. Cada sesión conserva la rutina, la categoría, la duración, la fecha y su estado de completitud. Las fechas se comparan según el día local del dispositivo: una sesión no completada cuya fecha ya pasó se clasifica como vencida.

El porcentaje de progreso se calcula dividiendo las sesiones completadas por las sesiones agendadas y multiplicando por 100. Los minutos activos corresponden a la suma de la duración de las sesiones completadas.

## Instalación y ejecución

**Requisitos:** Node.js 20.19.0 o superior, npm y un navegador compatible con Service Workers. Se recomienda Node.js 22 LTS. Para Cypress en Linux, consultar las dependencias del sistema en su documentación oficial.

git clone https://github.com/Dr3sden/Exp3_S8_Jose_Soto_FE2.git
cd Exp3_S8_Jose_Soto_FE2
npm ci
npm run dev

La dirección de desarrollo configurada es [http://127.0.0.1:5173/](http://127.0.0.1:5173/).

Durante la instalación, el script `postinstall` genera `public/mockServiceWorker.js`, utilizado por MSW para interceptar las solicitudes. La aplicación debe abrirse desde el servidor de Vite y no mediante el archivo `index.html` directamente.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de desarrollo |
| `npm run build` | Genera el Service Worker y compila en `dist/` |
| `npm run preview` | Ejecuta una vista previa de la compilación |
| `npm run mock:init` | Genera o actualiza el Service Worker |
| `npm run lint` | Verifica el código con ESLint |
| `npm test` | Ejecuta las pruebas Jest y RTL |
| `npm run test:watch` | Ejecuta Jest en modo interactivo |
| `npm run test:coverage` | Ejecuta las pruebas y genera los informes de cobertura |
| `npm run test:e2e` | Inicia Vite, ejecuta Cypress y detiene el servidor |
| `npm run cypress:open` | Abre la interfaz interactiva de Cypress |
| `npm run cypress:run` | Ejecuta Cypress con el servidor previamente iniciado |
| `npm run check` | Ejecuta lint, cobertura, compilación y E2E |

## Estructura del proyecto

aura-fitness/
├── .vscode/                        # Configuración del editor
├── cypress/e2e/fitness.cy.js         # Pruebas E2E
├── docs/
│   ├── schema.graphql              # Esquema GraphQL
│   └── VERIFICACION.md             # Requisitos y evidencias
├── public/
│   ├── favicon.svg
│   ├── images/exercises/           # 31 ilustraciones SVG
│   └── mockServiceWorker.js        # Generado durante la instalación
├── src/
│   ├── mocks/
│   │   ├── catalog.js              # Catálogo y detalles
│   │   └── handlers.js             # Manejadores REST y GraphQL
│   ├── api.js                      # Cliente HTTP
│   ├── App.jsx                     # Componentes y navegación
│   ├── main.jsx                    # Inicialización de React y MSW
│   ├── plan.js                     # Lógica de negocio y persistencia
│   ├── useResource.js              # Carga de recursos
│   └── styles.css                  # Estilos globales y responsivos
├── tests/                          # Pruebas Jest y RTL
│   ├── mocks/                      # Adaptadores del entorno de pruebas
│   ├── App.test.jsx
│   ├── api.test.js
│   ├── main.test.jsx
│   ├── plan.test.js
│   ├── useResource.test.jsx
│   ├── environment.cjs
│   ├── server.js
│   └── setup.js
├── babel.config.cjs
├── cypress.config.js
├── eslint.config.js
├── jest.config.cjs
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md

## Rutas

| Ruta | Vista |
| --- | --- |
| `#/` | Inicio, catálogo, búsqueda y filtros |
| `#/entrenamientos/:id` | Detalle individual y registro de entrenamiento |
| `#/plan` | Plan de ejercicio y seguimiento de sesiones |

La navegación mediante fragmentos de URL (hash) permite conservar la vista al recargar la página y funcionar en un alojamiento estático sin reglas de reescritura del servidor.

## Calidad del código y verificación

El código fuente incluye comentarios breves en español que describen la responsabilidad de las funciones. Las pruebas se organizan por módulo y cada caso documenta el escenario y el comportamiento que verifica.

### ESLint

La configuración de ESLint incorpora reglas recomendadas de JavaScript, igualdad estricta, variables sin uso, preferencia de `const` y reglas de React Hooks. El comando `npm run lint` exige cero errores y advertencias.

### Pruebas unitarias e integradas

Las pruebas utilizan Jest, React Testing Library y MSW para validar la lógica de negocio, las interacciones de usuario y las integraciones HTTP simuladas.

npm test
npm run test:coverage

| Suite | Casos | Alcance |
| --- | ---: | --- |
| `plan.test.js` | 6 | Búsqueda, fechas, duplicados, estados, progreso y persistencia |
| `api.test.js` | 6 | REST, GraphQL, integridad del catálogo y manejo de errores |
| `App.test.jsx` | 10 | Interacciones, navegación, registro, eliminación y reintentos |
| `useResource.test.jsx` | 2 | Cancelación y descarte de respuestas obsoletas |
| `main.test.jsx` | 2 | Inicialización de MSW y montaje de React |
| **Total** | **26** | |

Las pruebas incluyen escenarios exitosos, errores y casos límite. MSW intercepta las solicitudes de Fetch API con los mismos manejadores utilizados por la aplicación.

### Cobertura del código

Jest instrumenta todos los archivos JavaScript y JSX de `src/`, incluyendo el cliente HTTP, la inicialización y los manejadores de MSW. La configuración exige un 100% de cobertura en sentencias, funciones y líneas; también informa la cobertura de ramas.

| Métrica | Cobertura obtenida | Elementos cubiertos |
| --- | ---: | ---: |
| Statements (Stmts) | **100%** | 168/168 |
| Branches | **100%** | 93/93 |
| Functions (Funcs) | **100%** | 70/70 |
| Lines | **100%** | 124/124 |

El informe HTML se genera en `coverage/lcov-report/index.html`. Los resultados superan el mínimo del 70% solicitado en las instrucciones y el 90% de cobertura establecido en el nivel máximo de la pauta.

### Pruebas end-to-end

Cypress ejecuta cinco escenarios desde la perspectiva del usuario, utilizando las integraciones simuladas de la aplicación. Con el servidor de desarrollo detenido, ejecutar `npm run test:e2e`.

| ID | Escenario |
| --- | --- |
| E2E-01 | Explorar, buscar, filtrar y restablecer el catálogo |
| E2E-02 | Consultar detalles, ejercicios, calorías y navegación |
| E2E-03 | Validar fechas, agendar sesiones y prevenir duplicados |
| E2E-04 | Completar y revertir sesiones, consultar progreso y estados vencidos |
| E2E-05 | Verificar persistencia, confirmación de eliminación y vista móvil |

Para observar las pruebas de manera interactiva, ejecutar `npm run dev` en una terminal y `npm run cypress:open` en otra. Seleccionar E2E Testing y abrir `fitness.cy.js`.

### Resultados de ejecución local

| Verificación | Resultado |
| --- | --- |
| ESLint | 0 errores y 0 advertencias |
| Suites Jest | 5/5 aprobadas |
| Pruebas Jest y RTL | 26/26 aprobadas |
| Cobertura del código | 100% en las cuatro métricas |
| Pruebas Cypress | 5/5 aprobadas |
| Compilación de producción | Exitosa (234 módulos transformados) |

Las integraciones pueden inspeccionarse desde la pestaña Network de las herramientas de desarrollo del navegador: `GET /api/workouts` para el catálogo y `POST /graphql` para la consulta individual. Las respuestas son interceptadas por MSW.

## Despliegue en GitHub Pages

La aplicación está disponible en GitHub Pages:

**[Abrir AURA Fitness](https://dr3sden.github.io/Exp3_S8_Jose_Soto_FE2)**

El [repositorio de GitHub](https://github.com/Dr3sden/Exp3_S8_Jose_Soto_FE2.git) contiene el código fuente y las pruebas automatizadas. La publicación utiliza los archivos estáticos generados en `dist/` mediante Vite. La configuración `base: './'`, la navegación por hash y la URL relativa del Service Worker permiten ejecutar la aplicación en el subdirectorio del repositorio mediante HTTPS, sin un backend independiente.

Para generar y revisar una compilación local, detener el servidor de desarrollo y ejecutar:

npm run build
npm run preview

## Consideraciones

- El catálogo contiene 14 rutinas y 42 registros de ejercicios, con 31 ilustraciones SVG locales reutilizables.
- Las duraciones, repeticiones y calorías son demostrativas y no constituyen recomendaciones de entrenamiento personalizadas.
- El plan se almacena exclusivamente en el navegador; no existe autenticación ni sincronización entre dispositivos.
- Las ilustraciones son representaciones vectoriales de los ejercicios y no sustituyen instrucciones profesionales de ejecución.
- La auditoría local de npm informó 25 vulnerabilidades en dependencias; su alcance en producción requiere revisión con `npm audit --omit=dev`.

## Referencias técnicas

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [GraphQL](https://graphql.org/)
- [Mock Service Worker](https://mswjs.io/docs/)
- [ESLint](https://eslint.org/)
- [Jest](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Cypress](https://docs.cypress.io/)
- [GitHub Pages](https://docs.github.com/en/pages)

**José Soto**  
Desarrollo Frontend II (PFY2202) · Experiencia 3, Semana 8 · Forma B.
