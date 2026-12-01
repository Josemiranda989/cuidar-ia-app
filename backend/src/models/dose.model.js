import prisma from '../lib/prisma.js';
import {
  formatDate,
  formatTime,
  formatTimestamp,
  isUuid,
  parseDate,
  parseTime
} from '../lib/serialize.js';

// toma: registro de que un horario de un día se administró u omitió.
// Un solo registro por (horario_id, fecha): registrar de nuevo lo reemplaza.
function serialize(dose) {
  return {
    ...dose,
    fecha: formatDate(dose.fecha),
    hora_programada: formatTime(dose.hora_programada),
    registrada_at: formatTimestamp(dose.registrada_at)
  };
}

const ownedMedication = (caregiverId) => ({
  medicacion: {
    is: { persona: { is: { cuidador_id: caregiverId } } }
  }
});

async function getAll({ medicacionIds, fecha } = {}, caregiverId) {
  const where = { ...ownedMedication(caregiverId) };
  if (medicacionIds) where.medicacion_id = { in: medicacionIds.filter(isUuid) };
  if (fecha) where.fecha = parseDate(fecha);

  const doses = await prisma.toma.findMany({
    where,
    orderBy: [{ registrada_at: 'asc' }, { id: 'asc' }]
  });
  return doses.map(serialize);
}

async function getById(id, caregiverId) {
  if (!isUuid(id)) return null;
  const dose = await prisma.toma.findFirst({
    where: { id, ...ownedMedication(caregiverId) }
  });
  return dose ? serialize(dose) : null;
}

// Devuelve { dose, created } para que el controller elija 201 o 200.
async function upsert(
  { horario_id, medicacion_id, fecha, hora_programada, estado },
  caregiverId
) {
  const now = new Date();
  const day = parseDate(fecha);
  const schedule = await prisma.horario_toma.findFirst({
    where: {
      id: horario_id,
      medicacion_id,
      medicacion: { is: { persona: { is: { cuidador_id: caregiverId } } } }
    },
    select: { id: true }
  });
  if (!schedule) return null;

  try {
    const dose = await prisma.toma.create({
      data: {
        horario_id,
        medicacion_id,
        fecha: day,
        hora_programada: parseTime(hora_programada),
        estado,
        registrada_at: now
      }
    });
    return { dose: serialize(dose), created: true };
  } catch (error) {
    // P2002: ya había una toma para ese horario y fecha. El UNIQUE evita duplicados
    // aunque lleguen dos registros a la vez.
    if (error.code !== 'P2002') throw error;
    const existing = await prisma.toma.findFirst({
      where: {
        horario_id,
        fecha: day,
        ...ownedMedication(caregiverId)
      }
    });
    if (!existing) throw error;
    const dose = await prisma.toma.update({
      where: { id: existing.id },
      data: { estado, registrada_at: now }
    });
    return { dose: serialize(dose), created: false };
  }
}

async function remove(id, caregiverId) {
  if (!isUuid(id)) return null;
  const dose = await prisma.toma.findFirst({
    where: { id, ...ownedMedication(caregiverId) }
  });
  if (!dose) return null;
  const result = await prisma.toma.deleteMany({
    where: { id, ...ownedMedication(caregiverId) }
  });
  return result.count ? serialize(dose) : null;
}

// Lo resuelve Postgres (ON DELETE CASCADE desde medicacion).
async function removeByMedication(medicacionId, caregiverId) {
  return prisma.toma.deleteMany({
    where: {
      medicacion_id: medicacionId,
      ...ownedMedication(caregiverId)
    }
  });
}

export default { getAll, getById, upsert, remove, removeByMedication };
