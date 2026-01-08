/**
 * Stock trading types
 */

export interface StockOrder {
  id: string;
  userId: string;
  symbol: string;
  quantity: number;
  price: number;
  orderType: 'market' | 'limit' | 'stop';
  side: 'buy' | 'sell';
  status: 'pending' | 'filled' | 'cancelled' | 'rejected';
  timestamp: string;
  anomalyFlags?: AnomalyFlag[];
}

export interface LiveOrderTicker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: string;
}

// Re-export AnomalyFlag type for convenience
export type { AnomalyFlag } from './anomaly';