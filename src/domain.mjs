import { conflict, forbidden, missing } from './errors.mjs';
import { continuityScope, text } from './validation.mjs';

const transitions = {
  plan: { from: 'submitted', to: 'planned', role: 'continuity_planner', event: 'continuity_planned' },
  verifyReadiness: { from: 'planned', to: 'readiness_verified', role: 'readiness_verifier', event: 'continuity_readiness_verified' },
  validateRecovery: { from: 'readiness_verified', to: 'recovery_validated', role: 'recovery_validator', event: 'continuity_recovery_validated' },
  authorize: { from: 'recovery_validated', to: 'authorized', role: 'continuity_authority', event: 'continuity_authorized' },
  close: { from: 'authorized', to: 'closed', role: 'continuity_registrar', event: 'continuity_closed' }
};

const timestamp = () => new Date().toISOString();
const requireRole = (actor, role) => { if (!actor?.id || actor.role !== role) throw forbidden(`role ${role} is required`); };
export class ContinuityService {
  constructor(store) { this.store = store; }
  submit(input, actor, requestId) { requireRole(actor, 'evidence_owner'); const database = this.store.read(); const now = timestamp(); const review = { id: crypto.randomUUID(), supplierId: text(input.supplierId, 'supplier id'), evidenceReference: text(input.evidenceReference, 'evidence reference'), continuityObjective: text(input.continuityObjective, 'continuity objective'), continuityScope: continuityScope(input.continuityScope), status: 'submitted', createdAt: now, updatedAt: now, events: [{ type: 'continuity_submitted', actorId: actor.id, requestId, at: now }] }; database.continuityReviews.push(review); this.store.write(database); return review; }
  transition(id, action, input, actor, requestId) { const policy = transitions[action]; if (!policy) throw missing('action was not found'); requireRole(actor, policy.role); const database = this.store.read(); const review = database.continuityReviews.find((entry) => entry.id === id); if (!review) throw missing('continuity review was not found'); if (review.status !== policy.from) throw conflict(`continuity review must be ${policy.from}`); const note = text(input.note, 'note'); const now = timestamp(); review.status = policy.to; review.updatedAt = now; review.events.push({ type: policy.event, actorId: actor.id, requestId, note, at: now }); database.continuityReviews = database.continuityReviews.map((entry) => entry.id === id ? review : entry); this.store.write(database); return review; }
  get(id) { const review = this.store.read().continuityReviews.find((entry) => entry.id === id); if (!review) throw missing('continuity review was not found'); return review; }
}
