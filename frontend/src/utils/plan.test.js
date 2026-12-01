import { describe, expect, it, vi } from 'vitest';
import { buildSlots, registerAll, turnoDe } from './plan.js';

const med = (overrides = {}) => ({
  id: 'med-1',
  estado: 'activa',
  es_sos: false,
  horarios: [{ id: 'h-1', hora: '08:00', dias_semana: [0, 1, 2, 3, 4, 5, 6] }],
  ...overrides,
});

describe('turnoDe', () => {
  it.each([
    ['07:30', 'Mañana'],
    ['11:59', 'Mañana'],
    ['12:00', 'Mediodía'],
    ['15:00', 'Tarde'],
    ['20:00', 'Noche'],
  ])('%s cae en %s', (hora, label) => {
    expect(turnoDe(hora).label).toBe(label);
  });
});

describe('buildSlots', () => {
  // 2026-12-01 es martes (2).
  const martes = '2026-12-01';

  it('agrupa por hora y ordena cronológicamente', () => {
    const meds = [
      med({ id: 'a', horarios: [{ id: 'ha', hora: '21:00', dias_semana: [2] }] }),
      med({ id: 'b', horarios: [{ id: 'hb', hora: '08:00', dias_semana: [2] }] }),
      med({ id: 'c', horarios: [{ id: 'hc', hora: '08:00', dias_semana: [2] }] }),
    ];
    const slots = buildSlots(meds, [], martes);
    expect(slots.map((slot) => slot.hora)).toEqual(['08:00', '21:00']);
    expect(slots[0].items.map((item) => item.med.id)).toEqual(['b', 'c']);
  });

  it('deja afuera SOS, discontinuadas y horarios de otro día', () => {
    const meds = [
      med({ id: 'sos', es_sos: true }),
      med({ id: 'baja', estado: 'discontinuada' }),
      med({ id: 'lunes', horarios: [{ id: 'hl', hora: '09:00', dias_semana: [1] }] }),
    ];
    expect(buildSlots(meds, [], martes)).toEqual([]);
  });

  it('cruza con las tomas registradas y marca la franja completa', () => {
    const dose = { id: 'd-1', horario_id: 'h-1', estado: 'tomada' };
    const [slot] = buildSlots([med()], [dose], martes);
    expect(slot.items[0].dose).toBe(dose);
    expect(slot.done).toBe(true);
  });
});

describe('registerAll', () => {
  it('devuelve las guardadas y las que fallaron sin perder ninguna', async () => {
    const items = [{ horario: { id: 'ok' } }, { horario: { id: 'falla' } }, { horario: { id: 'ok2' } }];
    const register = vi.fn(async (item) => {
      if (item.horario.id === 'falla') throw new Error('red caída');
      return { horario_id: item.horario.id };
    });

    const { saved, failed } = await registerAll(items, register);

    expect(register).toHaveBeenCalledTimes(3);
    expect(saved.map((dose) => dose.horario_id)).toEqual(['ok', 'ok2']);
    expect(failed).toHaveLength(1);
    expect(failed[0].item.horario.id).toBe('falla');
    expect(failed[0].error.message).toBe('red caída');
  });

  it('sin fallas, failed queda vacío', async () => {
    const { saved, failed } = await registerAll([{ horario: { id: 'x' } }], async () => ({ horario_id: 'x' }));
    expect(saved).toHaveLength(1);
    expect(failed).toEqual([]);
  });
});
