import { createRemoteJWKSet, jwtVerify } from 'jose';
import caregiverModel from '../models/caregiver.model.js';
import { isUuid } from '../lib/serialize.js';

const DEV_CAREGIVER_ID = '00000000-0000-4000-8000-000000000001';
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');

if (!supabaseUrl && process.env.NODE_ENV === 'production') {
  throw new Error('SUPABASE_URL es obligatorio en producción');
}

const issuer = supabaseUrl ? `${supabaseUrl}/auth/v1` : null;
const jwks = issuer
  ? createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`))
  : null;

const invalidTokenCodes = new Set([
  'ERR_JOSE_ALG_NOT_ALLOWED',
  'ERR_JOSE_NOT_SUPPORTED',
  'ERR_JWKS_NO_MATCHING_KEY',
  'ERR_JWS_INVALID',
  'ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
  'ERR_JWT_CLAIM_VALIDATION_FAILED',
  'ERR_JWT_EXPIRED',
  'ERR_JWT_INVALID'
]);

function unauthorized(res, message) {
  return res.status(401).json({
    status: 'error',
    data: { message }
  });
}

function getCaregiverName(payload) {
  const fullName = payload.user_metadata?.full_name;
  if (typeof fullName === 'string' && fullName.trim()) return fullName.trim();
  if (typeof payload.email === 'string' && payload.email.trim()) return payload.email.trim();
  return 'Cuidador';
}

async function requireAuth(req, res, next) {
  if (!jwks) {
    req.user = { id: DEV_CAREGIVER_ID };
    await caregiverModel.ensureExists(DEV_CAREGIVER_ID, 'Marina');
    return next();
  }

  const match = /^Bearer\s+([^\s]+)$/i.exec(req.get('authorization') ?? '');
  if (!match) return unauthorized(res, 'Se requiere un token Bearer válido');

  let payload;
  try {
    ({ payload } = await jwtVerify(match[1], jwks, {
      issuer,
      audience: 'authenticated'
    }));
  } catch (error) {
    if (invalidTokenCodes.has(error.code)) {
      return unauthorized(res, 'El token de autenticación no es válido o expiró');
    }

    console.error('No se pudo verificar el token con el JWKS de Supabase:', error);
    return res.status(503).json({
      status: 'error',
      data: { message: 'No se pudo verificar la autenticación en este momento' }
    });
  }

  if (!isUuid(payload.sub)) {
    return unauthorized(res, 'El token de autenticación no es válido o expiró');
  }

  await caregiverModel.ensureExists(payload.sub, getCaregiverName(payload));
  req.user = { id: payload.sub };
  return next();
}

export default requireAuth;
