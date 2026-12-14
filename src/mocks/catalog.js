// Datos demostrativos; las calorías son estimaciones por sesión, no mediciones.
export const workouts = [
  { id: 'cardio-01', title: 'Cardio express', duration: 20, category: 'Aeróbico', level: 'Inicial', description: 'Activa tu energía con movimientos dinámicos y pausas breves.' },
  { id: 'strength-01', title: 'Fuerza total', duration: 40, category: 'Fuerza', level: 'Intermedio', description: 'Trabaja los principales grupos musculares con una rutina equilibrada.' },
  { id: 'mobility-01', title: 'Movilidad consciente', duration: 15, category: 'Movilidad', level: 'Inicial', description: 'Mejora la movilidad articular y conecta con tu respiración.' },
  { id: 'cardio-02', title: 'Resistencia activa', duration: 30, category: 'Aeróbico', level: 'Intermedio', description: 'Alterna intervalos de movimiento para trabajar tu resistencia.' },
  { id: 'strength-02', title: 'Core y estabilidad', duration: 25, category: 'Fuerza', level: 'Inicial', description: 'Fortalece la zona media con ejercicios controlados.' },
  { id: 'mobility-02', title: 'Flexibilidad esencial', duration: 20, category: 'Movilidad', level: 'Inicial', description: 'Una pausa activa para liberar tensión y mejorar la flexibilidad.' },
  {"id": "cardio-03", "title": "Caminata energética", "duration": 25, "category": "Aeróbico", "level": "Inicial", "description": "Combina pasos rápidos y movimientos de brazos para mantener un ritmo continuo."},
  {"id": "strength-03", "title": "Piernas fuertes", "duration": 35, "category": "Fuerza", "level": "Intermedio", "description": "Desarrolla fuerza en piernas y glúteos con movimientos controlados."},
  {"id": "strength-04", "title": "Tren superior", "duration": 30, "category": "Fuerza", "level": "Intermedio", "description": "Fortalece espalda, hombros y brazos con resistencia moderada."},
  {"id": "functional-01", "title": "Movimiento funcional", "duration": 25, "category": "Funcional", "level": "Inicial", "description": "Practica patrones cotidianos de sentadilla, empuje y rotación."},
  {"id": "functional-02", "title": "Circuito funcional", "duration": 35, "category": "Funcional", "level": "Intermedio", "description": "Combina desplazamientos, carga y estabilidad del cuerpo completo."},
  {"id": "functional-03", "title": "Equilibrio en acción", "duration": 20, "category": "Funcional", "level": "Inicial", "description": "Entrena coordinación, balance y control en tareas de la vida diaria."},
  {"id": "hiit-01", "title": "HIIT de cuerpo completo", "duration": 20, "category": "HIIT", "level": "Intermedio", "description": "Alterna 30 segundos de esfuerzo intenso con 30 segundos de descanso entre ejercicios."},
  {"id": "hiit-02", "title": "HIIT potencia", "duration": 25, "category": "HIIT", "level": "Avanzado", "description": "Intervalos de 40 segundos intensos y 20 segundos de recuperación."},
];

// Relaciona cada identificador de rutina con sus ejercicios y calorías estimadas.
export const details = {
  'cardio-01': { calories: 140, exercises: [{ name: 'Marcha activa', image: 'march', repetitions: '3 × 60 s' }, { name: 'Jumping jacks', image: 'jack', repetitions: '3 × 15' }, { name: 'Rodillas arriba', image: 'high-knee', repetitions: '3 × 30 s' }] },
  'strength-01': { calories: 230, exercises: [{ name: 'Sentadillas', image: 'squat', repetitions: '3 × 12' }, { name: 'Flexiones', image: 'push-up', repetitions: '3 × 10' }, { name: 'Remo con mancuernas', image: 'row', repetitions: '3 × 12' }] },
  'mobility-01': { calories: 55, exercises: [{ name: 'Gato-vaca', image: 'cat-cow', repetitions: '2 × 10' }, { name: 'Rotaciones torácicas', image: 'thoracic', repetitions: '2 × 8 por lado' }, { name: 'Movilidad de cadera', image: 'hip', repetitions: '2 × 30 s' }] },
  'cardio-02': { calories: 210, exercises: [{ name: 'Trote suave', image: 'jog', repetitions: '5 × 2 min' }, { name: 'Step-ups', image: 'step-up', repetitions: '3 × 12' }, { name: 'Marcha de recuperación', image: 'march', repetitions: '3 × 60 s' }] },
  'strength-02': { calories: 110, exercises: [{ name: 'Plancha', image: 'plank', repetitions: '3 × 30 s' }, { name: 'Puente de glúteos', image: 'bridge', repetitions: '3 × 12' }, { name: 'Bird dog', image: 'bird-dog', repetitions: '3 × 10 por lado' }] },
  'mobility-02': { calories: 65, exercises: [{ name: 'Estiramiento de isquiotibiales', image: 'hamstring', repetitions: '2 × 30 s' }, { name: 'Estiramiento de hombros', image: 'shoulder', repetitions: '2 × 30 s' }, { name: 'Respiración diafragmática', image: 'breathing', repetitions: '3 × 60 s' }] },
  "cardio-03": {"calories": 155, "exercises": [{"name": "Caminata rápida", "repetitions": "3 × 5 min", "image": "walk"}, {"name": "Paso lateral", "repetitions": "3 × 45 s", "image": "side-step"}, {"name": "Marcha activa", "repetitions": "2 × 60 s", "image": "march"}]},
  "strength-03": {"calories": 200, "exercises": [{"name": "Sentadillas", "repetitions": "3 × 12", "image": "squat"}, {"name": "Zancadas", "repetitions": "3 × 10 por lado", "image": "lunge"}, {"name": "Elevaciones de talones", "repetitions": "3 × 15", "image": "calf"}]},
  "strength-04": {"calories": 170, "exercises": [{"name": "Remo con mancuernas", "repetitions": "3 × 12", "image": "row"}, {"name": "Press de hombros", "repetitions": "3 × 10", "image": "press"}, {"name": "Curl de bíceps", "repetitions": "3 × 12", "image": "curl"}]},
  "functional-01": {"calories": 125, "exercises": [{"name": "Sentadillas", "repetitions": "3 × 12", "image": "squat"}, {"name": "Empuje de pared", "repetitions": "3 × 12", "image": "wall-push"}, {"name": "Rotación de pie", "repetitions": "3 × 10 por lado", "image": "standing-rotation"}]},
  "functional-02": {"calories": 220, "exercises": [{"name": "Step-ups", "repetitions": "3 × 12", "image": "step-up"}, {"name": "Paseo del granjero", "repetitions": "3 × 40 s", "image": "carry"}, {"name": "Zancadas", "repetitions": "3 × 10 por lado", "image": "lunge"}]},
  "functional-03": {"calories": 95, "exercises": [{"name": "Equilibrio en un pie", "repetitions": "3 × 30 s por lado", "image": "balance"}, {"name": "Bird dog", "repetitions": "3 × 10 por lado", "image": "bird-dog"}, {"name": "Bisagra de cadera", "repetitions": "3 × 12", "image": "hinge"}]},
  "hiit-01": {"calories": 190, "exercises": [{"name": "Jumping jacks", "repetitions": "4 × 30 s / 30 s pausa", "image": "jack"}, {"name": "Escaladores", "repetitions": "4 × 30 s / 30 s pausa", "image": "climber"}, {"name": "Sentadillas rápidas", "repetitions": "4 × 30 s / 30 s pausa", "image": "squat"}]},
  "hiit-02": {"calories": 250, "exercises": [{"name": "Burpees", "repetitions": "5 × 40 s / 20 s pausa", "image": "burpee"}, {"name": "Rodillas arriba", "repetitions": "5 × 40 s / 20 s pausa", "image": "high-knee"}, {"name": "Saltos laterales", "repetitions": "5 × 40 s / 20 s pausa", "image": "side-jump"}]},
};
