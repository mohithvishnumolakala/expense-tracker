import { request } from './client.js';

export const getBudget = () => request('/budget');

export const updateBudget = (monthlyBudget) =>
  request('/budget', { method: 'PUT', body: { monthlyBudget } });
