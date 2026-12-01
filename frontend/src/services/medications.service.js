import api from './api.js';

const BASE_URL = '/api/medications';

export const getAll = async (personaId) => {
  const config = personaId ? { params: { personaId } } : {};
  const res = await api.get(BASE_URL, config);
  return res.data.data;
};

export const getById = async (id) => {
  const res = await api.get(`${BASE_URL}/${id}`);
  return res.data.data;
};

export const create = async (payload) => {
  const res = await api.post(BASE_URL, payload);
  return res.data.data;
};

export const update = async (id, payload) => {
  const res = await api.patch(`${BASE_URL}/${id}`, payload);
  return res.data.data;
};

export const remove = async (id) => {
  const res = await api.delete(`${BASE_URL}/${id}`);
  return res.data.data;
};

export default {
  getAll,
  getById,
  create,
  update,
  remove,
};

