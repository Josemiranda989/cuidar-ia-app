import prisma from '../lib/prisma.js';

async function ensureExists(id, nombre) {
  return prisma.cuidador.upsert({
    where: { id },
    create: { id, nombre },
    update: {}
  });
}

export default { ensureExists };
