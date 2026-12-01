import prisma from '../lib/prisma.js';
import {
  formatDate,
  formatTimestamp,
  isUuid,
  parseDate,
  parseText,
  toChanges,
  toRow
} from '../lib/serialize.js';

const columns = {
  nombre_completo: parseText,
  fecha_nacimiento: parseDate,
  dni: parseText,
  parentesco: parseText,
  obra_social: parseText,
  numero_afiliado: parseText,
  notas: parseText
};

function calculateAge(fechaNacimiento) {
  // La edad se deriva de la fecha de nacimiento y nunca se persiste.
  const [year, month, day] = fechaNacimiento.split('-').map(Number);
  const today = new Date();
  let age = today.getUTCFullYear() - year;
  const birthdayHasPassed =
    today.getUTCMonth() + 1 > month ||
    (today.getUTCMonth() + 1 === month && today.getUTCDate() >= day);

  if (!birthdayHasPassed) age -= 1;
  return age;
}

function serialize(dependent) {
  const fechaNacimiento = formatDate(dependent.fecha_nacimiento);
  return {
    ...dependent,
    fecha_nacimiento: fechaNacimiento,
    created_at: formatTimestamp(dependent.created_at),
    updated_at: formatTimestamp(dependent.updated_at),
    edad: calculateAge(fechaNacimiento)
  };
}

async function getAll(caregiverId) {
  const dependents = await prisma.persona_a_cargo.findMany({
    where: { cuidador_id: caregiverId },
    orderBy: [{ created_at: 'asc' }, { id: 'asc' }]
  });
  return dependents.map(serialize);
}

async function getById(id, caregiverId) {
  if (!isUuid(id)) return null;
  const dependent = await prisma.persona_a_cargo.findFirst({
    where: { id, cuidador_id: caregiverId }
  });
  return dependent ? serialize(dependent) : null;
}

async function create(data, caregiverId) {
  const now = new Date();
  const dependent = await prisma.persona_a_cargo.create({
    data: {
      ...toRow(columns, data),
      cuidador_id: caregiverId,
      created_at: now,
      updated_at: now
    }
  });
  return serialize(dependent);
}

async function update(id, data, caregiverId) {
  if (!isUuid(id)) return null;
  const result = await prisma.persona_a_cargo.updateMany({
    where: { id, cuidador_id: caregiverId },
    data: { ...toChanges(columns, data), updated_at: new Date() }
  });
  if (!result.count) return null;
  const dependent = await prisma.persona_a_cargo.findFirst({
    where: { id, cuidador_id: caregiverId }
  });
  return dependent ? serialize(dependent) : null;
}

async function remove(id, caregiverId) {
  if (!isUuid(id)) return null;
  const dependent = await prisma.persona_a_cargo.findFirst({
    where: { id, cuidador_id: caregiverId }
  });
  if (!dependent) return null;

  const result = await prisma.persona_a_cargo.deleteMany({
    where: { id, cuidador_id: caregiverId }
  });
  if (!result.count) return null;
  return dependent ? serialize(dependent) : null;
}

export default { getAll, getById, create, update, remove };
