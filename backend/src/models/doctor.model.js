import prisma from '../lib/prisma.js';
import { isUuid, parseRaw, parseText, toChanges, toRow } from '../lib/serialize.js';

const columns = {
  persona_id: parseRaw,
  nombre: parseText,
  especialidad: parseText,
  matricula: parseText
};

const ownedPerson = (caregiverId) => ({
  persona: { is: { cuidador_id: caregiverId } }
});

async function peek(id, caregiverId) {
  if (!isUuid(id)) return null;
  return prisma.medico.findFirst({ where: { id, ...ownedPerson(caregiverId) } });
}

async function getAll(personaId, caregiverId) {
  if (personaId && !isUuid(personaId)) return [];
  return prisma.medico.findMany({
    where: { ...ownedPerson(caregiverId), ...(personaId ? { persona_id: personaId } : {}) },
    orderBy: { id: 'asc' }
  });
}

async function getById(id, caregiverId) {
  return peek(id, caregiverId);
}

async function create(data, caregiverId) {
  const persona = await prisma.persona_a_cargo.findFirst({
    where: { id: data.persona_id, cuidador_id: caregiverId },
    select: { id: true }
  });
  if (!persona) return null;
  return prisma.medico.create({ data: toRow(columns, data) });
}

async function update(id, data, caregiverId) {
  if (!isUuid(id)) return null;
  if (Object.hasOwn(data, 'persona_id')) {
    const persona = await prisma.persona_a_cargo.findFirst({
      where: { id: data.persona_id, cuidador_id: caregiverId },
      select: { id: true }
    });
    if (!persona) return null;
  }

  const result = await prisma.medico.updateMany({
    where: { id, ...ownedPerson(caregiverId) },
    data: toChanges(columns, data)
  });
  if (!result.count) return null;
  return prisma.medico.findFirst({ where: { id, ...ownedPerson(caregiverId) } });
}

async function remove(id, caregiverId) {
  if (!isUuid(id)) return null;
  const doctor = await prisma.medico.findFirst({
    where: { id, ...ownedPerson(caregiverId) }
  });
  if (!doctor) return null;
  const result = await prisma.medico.deleteMany({
    where: { id, ...ownedPerson(caregiverId) }
  });
  return result.count ? doctor : null;
}

// Lo resuelve Postgres (ON DELETE CASCADE desde persona_a_cargo).
async function removeByPersona(personaId, caregiverId) {
  return prisma.medico.deleteMany({
    where: { persona_id: personaId, ...ownedPerson(caregiverId) }
  });
}

export default { peek, getAll, getById, create, update, remove, removeByPersona };
