import { request } from './client.js';

export const getCategories = () => request('/categories');
