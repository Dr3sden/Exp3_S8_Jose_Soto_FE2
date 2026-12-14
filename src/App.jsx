import { useEffect, useRef, useState } from 'react';
import { getWorkouts, getWorkoutDetails } from './api';
import { addToPlan, categories, filterWorkouts, getProgress, readPlan, removeFromPlan, savePlan, sessionCategory, sessionStatus, todayLocal, toggleCompleted } from './plan';
import { useResource } from './useResource';

// Solicita el catálogo mediante la API REST con soporte de cancelación.
const loadCatalog = (_, signal) => getWorkouts(signal);
const categoryStyles = { 'Aeróbico': 'cardio', Fuerza: 'fuerza', Movilidad: 'movilidad', Funcional: 'funcional', HIIT: 'hiit' };
const iconPaths = {
  'Aeróbico': 'M2 12h4l3-7 4 14 3-7h6',
  Fuerza: 'M6 6v12M18 6v12M3 9v6m18-6v6M6 12h12',
  Movilidad: 'M3 8c3-4 6 4 9 0s6-4 9 0M3 15c3-4 6 4 9 0s6-4 9 0',
  Funcional: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3',
  HIIT: 'M13 2 4 14h7l-1 8 10-13h-8z',
  check: 'm5 12 4 4L19 6', undo: 'M9 10H4V5m0 5a8 8 0 1 1 3 9', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5',
  Entrenamiento: 'M4 12h16M12 4v16',
};
// Renderiza el icono SVG asociado a una categoría o acción.
function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[name]} /></svg>;
}

// Muestra el estado de carga o el mensaje de error con opción de reintento.
function ResourceMessage({ resource, label }) {
  if (resource.status === 'loading') return <p role="status" className="message">Cargando {label}…</p>;
  return <div role="alert" className="message error"><p>{resource.message}</p><button onClick={resource.retry}>Reintentar</button></div>;
}

// Presenta el resumen de una rutina y permite abrir su detalle.
function WorkoutCard({ workout, onSelect }) {
  return <article className="workout-card" data-testid="workout-card">
    <div className={`card-art ${categoryStyles[workout.category]}`} aria-hidden="true"><span><Icon name={workout.category} /></span><i /><b>{workout.id.slice(-2)}</b></div>
    <div className="card-body">
      <div className="meta"><span className="tag">{workout.category}</span><span>{workout.level}</span></div>
      <h3>{workout.title}</h3><p>{workout.description}</p>
      <div className="card-bottom"><strong>{workout.duration} min</strong><button className="outline" aria-label={`Ver detalle de ${workout.title}`} onClick={() => onSelect(workout)}>Ver detalle <span aria-hidden="true">↗</span></button></div>
    </div>
  </article>;
}

// Muestra el catálogo con búsqueda por nombre y filtro de categoría.
function Catalog({ resource, onSelect }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  if (resource.status !== 'success') return <ResourceMessage resource={resource} label="entrenamientos" />;
  const filtered = filterWorkouts(resource.data, search, category);
  return <section aria-labelledby="catalog-title" className="section">
    <div className="section-heading"><div><p className="eyebrow">01 / TU PRÓXIMO PASO</p><h2 id="catalog-title">Explora entrenamientos</h2><p>Encuentra una rutina que se adapte a ti.</p></div><span className="count" aria-live="polite">{filtered.length} entrenamientos</span></div>
    <div className="filters"><label className="search">Buscar por nombre<input type="search" placeholder="Ej. movilidad, fuerza…" value={search} onChange={(event) => setSearch(event.target.value)} /></label><fieldset><legend>Categoría</legend><div className="pills">{categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div></fieldset></div>
    {filtered.length ? <div className="workout-grid">{filtered.map((workout) => <WorkoutCard key={workout.id} workout={workout} onSelect={onSelect} />)}</div> : <div className="message"><p>No se encontraron entrenamientos.</p><button onClick={() => { setSearch(''); setCategory('Todas'); }}>Limpiar filtros</button></div>}
  </section>;
}

// Consulta los detalles de una rutina y presenta el formulario de registro.
function WorkoutDetail({ workout, plan, onRegister, onBack }) {
  const resource = useResource(getWorkoutDetails, workout.id);
  const [date, setDate] = useState('');
  const [feedback, setFeedback] = useState('');
  // Valida la fecha y los duplicados antes de registrar una sesión.
  function register(event) {
    event.preventDefault();
    if (!date) { setFeedback('Selecciona una fecha.'); return; }
    if (date < todayLocal()) { setFeedback('No puedes agendar una fecha pasada.'); return; }
    const next = addToPlan(plan, workout, date);
    if (next === plan) { setFeedback('Este entrenamiento ya está registrado para esa fecha.'); return; }
    onRegister(next);
    setFeedback('Entrenamiento agregado a tu plan.');
  }
  return <section className="section detail" aria-labelledby="detail-title">
    <button className="back" onClick={onBack}><span aria-hidden="true">← </span>Volver a entrenamientos</button>
    <div className="detail-banner"><div><p className="eyebrow">02 / CONOCE TU RUTINA</p><h2 id="detail-title">{workout.title}</h2><p>{workout.description}</p></div><span className="detail-symbol" aria-hidden="true"><Icon name={workout.category} /></span></div>
    <div className="detail-meta"><span>{workout.category}</span><span>{workout.duration} min</span><span>{workout.level}</span></div>
    {resource.status !== 'success' ? <ResourceMessage resource={resource} label="detalle" /> : <div className="detail-grid"><article className="panel"><p className="eyebrow">SESIÓN GUIADA</p><h3>Ejercicios y repeticiones</h3><ol className="exercises">{resource.data.exercises.map((exercise) => <li key={exercise.name}><img src={`./images/exercises/${exercise.image}.svg`} alt={`Ilustración de ${exercise.name}`} width="152" height="92" /><div><strong>{exercise.name}</strong><span>{exercise.repetitions}</span></div></li>)}</ol><p className="calories"><strong>{resource.data.calories} kcal</strong> estimadas por sesión</p><small>Las calorías son referenciales y varían según cada persona.</small></article><form className="panel register" onSubmit={register} noValidate><p className="eyebrow">HAZLO A TU RITMO</p><h3>Agendar entrenamiento</h3><label>Fecha del entrenamiento<input type="date" min={todayLocal()} value={date} onChange={(event) => { setDate(event.target.value); setFeedback(''); }} required /></label><button className="primary" type="submit">Agregar a mi plan</button><p role="status" className="feedback">{feedback}</p></form></div>}
  </section>;
}

// Solicita confirmación antes de eliminar una sesión del plan.
function DeleteDialog({ item, onCancel, onConfirm }) {
  const dialog = useRef(null);
  // Abre el diálogo modal y lo cierra al desmontar el componente.
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description" onCancel={(event) => { event.preventDefault(); onCancel(); }}>
    <div className="dialog-icon"><Icon name="trash" /></div>
    <p className="eyebrow">MI PLAN / CONFIRMACIÓN</p><h2 id="delete-title">¿Eliminar entrenamiento?</h2>
    <p id="delete-description">Se eliminará <strong>{item.title}</strong> del {item.date}. Esta acción no se puede deshacer.</p>
    <div className="dialog-actions"><button className="outline" autoFocus onClick={onCancel}>Cancelar</button><button className="danger solid" onClick={onConfirm}>Sí, eliminar</button></div>
  </dialog>;
}

// Presenta las sesiones ordenadas por fecha y sus acciones de seguimiento.
function Plan({ plan, onChange, onExplore }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  return <section className="section" aria-labelledby="plan-title"><p className="eyebrow">03 / CONSTANCIA</p><h2 id="plan-title">Mi plan de entrenamiento</h2><p className="muted">Organiza tus sesiones y registra cada avance.</p>
    {plan.length === 0 ? <div className="message"><h3>Tu plan está vacío</h3><p>Agrega una rutina desde el catálogo para comenzar.</p><button className="primary" onClick={onExplore}>Explorar entrenamientos</button></div> : <div className="plan-list">{[...plan].sort((a, b) => a.date.localeCompare(b.date)).map((item) => {
      const category = sessionCategory(item);
      const status = sessionStatus(item);
      return <article className="plan-item" key={item.key} data-testid="plan-item"><div className="plan-summary"><span className={`plan-icon ${categoryStyles[category]}`}><Icon name={category} /></span><div><div className="plan-meta"><span className={`tag status-${status.toLowerCase()}`}>{status}</span><span className="category-label">{category}</span></div><h3>{item.title}</h3><p>{item.date} · {item.duration} min</p></div></div><div className="plan-actions"><button className={`action ${item.completed ? 'undo' : 'complete'}`} onClick={() => onChange(toggleCompleted(plan, item.key))}><Icon name={item.completed ? 'undo' : 'check'} />{item.completed ? 'Marcar pendiente' : 'Marcar completado'}</button><button className="danger action" aria-label={`Eliminar ${item.title}`} onClick={() => setPendingDelete(item)}><Icon name="trash" />Eliminar</button></div></article>;
    })}</div>}
    {pendingDelete && <DeleteDialog item={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={() => { onChange(removeFromPlan(plan, pendingDelete.key)); setPendingDelete(null); }} />}
  </section>;
}

// Muestra las métricas de avance calculadas a partir del plan.
function Progress({ plan }) {
  const progress = getProgress(plan);
  return <section className="progress-strip" aria-label="Resumen de progreso"><div><span>SESIONES AGENDADAS</span><strong data-testid="total">{progress.total}</strong></div><div><span>COMPLETADAS</span><strong data-testid="completed">{progress.completed}</strong></div><div><span>MINUTOS ACTIVOS</span><strong data-testid="minutes">{progress.minutes}</strong></div><div className="progress-cell"><span>MI PROGRESO</span><strong data-testid="percent">{progress.percent}%</strong><progress aria-label="Progreso de entrenamiento" value={progress.percent} max="100" /></div></section>;
}

// Obtiene la ruta activa desde el fragmento de la URL.
function currentRoute() { return window.location.hash.slice(2); }

// Coordina la navegación, el catálogo y el estado persistente del plan.
export default function App() {
  const [route, setRoute] = useState(currentRoute);
  const catalog = useResource(loadCatalog, 'catalog');
  const [plan, setPlan] = useState(readPlan);
  const [storageError, setStorageError] = useState(false);
  const view = route === 'plan' ? 'plan' : route.startsWith('entrenamientos/') ? 'detail' : 'catalog';
  const selected = view === 'detail' && catalog.status === 'success' ? catalog.data.find((item) => item.id === route.slice('entrenamientos/'.length)) : null;
  // Registra y retira los eventos de navegación del navegador.
  useEffect(() => {
    // Sincroniza la vista con los cambios del historial del navegador.
    function syncRoute() { setRoute(currentRoute()); }
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => { window.removeEventListener('hashchange', syncRoute); window.removeEventListener('popstate', syncRoute); };
  }, []);
  // Actualiza el plan y notifica si no puede guardarse en el navegador.
  function updatePlan(next) { setPlan(next); setStorageError(!savePlan(next)); }
  // Actualiza la ruta y desplaza la vista al inicio de la página.
  function navigate(next) { window.history.pushState(null, '', `#/${next}`); setRoute(next); window.scrollTo(0, 0); }
  // Abre la vista principal de entrenamientos.
  function openCatalog() { navigate(''); }
  // Abre la vista del plan de entrenamiento.
  function openPlan() { navigate('plan'); }
  // Abre el detalle correspondiente al identificador de la rutina.
  function openDetail(workout) { navigate(`entrenamientos/${workout.id}`); }
  return <><a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus(); }}>Saltar al contenido</a><header className="header"><div className="header-inner"><button className="brand" onClick={openCatalog} aria-label="AURA Fitness, inicio"><span className="brand-icon" aria-hidden="true">∿</span><span>AURA<span className="brand-accent">FITNESS</span><small>MOVE WITH PURPOSE</small></span></button><nav aria-label="Navegación principal"><button aria-current={view !== 'plan' ? 'page' : undefined} onClick={openCatalog}>Entrenamientos</button><button aria-current={view === 'plan' ? 'page' : undefined} onClick={openPlan}>Mi plan <span className="nav-count">{plan.length}</span></button></nav></div></header>
    <main id="main" className="shell" tabIndex={-1}>{view === 'catalog' && <section className="hero"><div><p className="eyebrow">TU BIENESTAR · TU RITMO</p><h1>El progreso empieza<br /> con <em>un movimiento.</em></h1><p>Explora rutinas, organiza tus sesiones y celebra cada paso hacia una vida más activa.</p><button className="hero-button" onClick={openPlan}>Ver mi plan <span aria-hidden="true">↗</span></button></div><div className="hero-art" aria-hidden="true"><span className="orbit orbit-one"/><span className="orbit orbit-two"/><span className="orbit orbit-three"/><span className="hero-mark">A<span>✳</span></span><small>01 / MOVE BETTER</small></div></section>}
    <Progress plan={plan} />{storageError && <p role="alert" className="message error">No se pudo guardar el plan en el navegador.</p>}
    {view === 'catalog' && <Catalog resource={catalog} onSelect={openDetail} />}{view === 'detail' && (catalog.status !== 'success' ? <ResourceMessage resource={catalog} label="entrenamientos" /> : selected ? <WorkoutDetail key={selected.id} workout={selected} plan={plan} onRegister={updatePlan} onBack={openCatalog} /> : <section className="message"><h2>Entrenamiento no encontrado</h2><button onClick={openCatalog}>Volver a entrenamientos</button></section>)}{view === 'plan' && <Plan plan={plan} onChange={updatePlan} onExplore={openCatalog} />}
    </main><footer className="footer"><span>AURA FITNESS · ENTRENAMIENTO CON PROPÓSITO</span></footer></>;
}
