import { inputError } from './errors.mjs';
export const text = (value, name) => { if (typeof value !== 'string' || !value.trim()) throw inputError(`${name} is required`); return value.trim(); };
export const continuityScope = (value) => { value = text(value, 'continuity scope'); if (!['access_service', 'evidence_availability', 'supplier_operations'].includes(value)) throw inputError('continuity scope is invalid'); return value; };
export const actor = (headers) => ({ id: headers['x-actor-id'], role: headers['x-actor-role'] });
