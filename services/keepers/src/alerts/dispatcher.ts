// ═══════════════════════════════════════════════════════════════
// Keeper — Alert Dispatcher
// ═══════════════════════════════════════════════════════════════

import { Logger } from '../utils/logger';

const logger = new Logger('alerts');

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  severity: AlertSeverity;
  vaultId: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  timestamp: number;
}

export class AlertDispatcher {
  private readonly webhookUrl: string;
  private readonly alertHistory: Alert[] = [];

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  async dispatch(alert: Alert): Promise<void> {
    this.alertHistory.push(alert);
    logger.warn('ALERT', {
      severity: alert.severity,
      vaultId: alert.vaultId,
      title: alert.title,
      message: alert.message,
      ...alert.data,
    });

    if (this.webhookUrl) {
      try {
        await fetch(this.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `[${alert.severity.toUpperCase()}] ${alert.title}\nVault: ${alert.vaultId}\n${alert.message}`,
            alert,
          }),
        });
      } catch (err) {
        logger.error('Failed to send webhook alert', {
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  getRecentAlerts(limit = 50): Alert[] {
    return this.alertHistory.slice(-limit);
  }
}
