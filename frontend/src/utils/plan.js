import { weekdayOf } from './date.js';

// Franja del día según la hora programada (ícono + nombre, como el diseño).
export function turnoDe(hora) {
  if (hora < '12:00') return { label: 'Mañana', icon: 'wb_sunny' };
  if (hora < '15:00') return { label: 'Mediodía', icon: 'restaurant' };
  if (hora < '20:00') return { label: 'Tarde', icon: 'wb_twilight' };
  return { label: 'Noche', icon: 'nights_stay' };
}

/**
 * Arma la agenda del día: medicaciones activas, no SOS, con un horario que cae ese día
 * de la semana. Agrupa por hora y cruza con las tomas registradas.
 */
export function buildSlots(medications, doses, fecha) {
  const weekday = weekdayOf(fecha);
  const doseByHorario = new Map(doses.map((dose) => [dose.horario_id, dose]));
  const byHora = new Map();

  for (const med of medications) {
    if (med.estado !== 'activa' || med.es_sos) continue;
    for (const horario of med.horarios ?? []) {
      if (!horario.dias_semana.includes(weekday)) continue;
      const items = byHora.get(horario.hora) ?? [];
      items.push({ med, horario, dose: doseByHorario.get(horario.id) ?? null });
      byHora.set(horario.hora, items);
    }
  }

  return [...byHora.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hora, items]) => ({ hora, items, done: items.every((item) => item.dose) }));
}

/**
 * Registra varias tomas en paralelo sin que una falla tape a las demás:
 * las guardadas se devuelven para reflejarlas en pantalla y las fallidas, para avisar.
 */
export async function registerAll(items, register) {
  const results = await Promise.allSettled(items.map((item) => register(item)));
  const saved = [];
  const failed = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') saved.push(result.value);
    else failed.push({ item: items[index], error: result.reason });
  });
  return { saved, failed };
}
