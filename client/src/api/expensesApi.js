import { request } from './client.js';

// filters: { from, to, categoryId }. Empty values are left out of the query string.
export function getExpenses(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.set(key, value);
  });
  const query = params.toString();
  return request(`/expenses${query ? `?${query}` : ''}`);
}

export const createExpense = (data) => request('/expenses', { method: 'POST', body: data });

export const updateExpense = (id, data) =>
  request(`/expenses/${id}`, { method: 'PUT', body: data });

export const deleteExpense = (id) => request(`/expenses/${id}`, { method: 'DELETE' });
