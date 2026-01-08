/**
 * Dashboard-specific types
 */

export interface DashboardStats {
  totalVolume: number;
  activeAnomalies: number;
  aiAccuracy: number;
  ordersPerSecond: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
}