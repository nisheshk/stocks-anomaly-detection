/**
 * Anomaly detection types
 */

export type AnomalyType = 'fat-finger' | 'impossible-travel' | 'balance-violation';

export interface AnomalyFlag {
  type: AnomalyType;
  severity: 'low' | 'medium' | 'high';
  confidence: number;
  description: string;
  metadata: Record<string, any>;
}

export interface AnomalyAlert {
  id: string;
  orderId: string;
  userId: string;
  type: AnomalyType;
  status: 'pending' | 'reviewed' | 'approved' | 'rejected';
  aiDecision?: 'approve' | 'reject' | 'human-review';
  aiConfidence?: number;
  aiReasoning?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewerId?: string;
}