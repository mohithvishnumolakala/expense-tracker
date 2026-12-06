import { request } from './client.js';

export const getSummary = (month) => request(`/summary?month=${encodeURIComponent(month)}`);
