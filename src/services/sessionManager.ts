import { AuthService } from './authService';

export interface SessionInfo {
  isActive: boolean;
  expiresAt: Date | null;
  timeUntilExpiry: number; // in milliseconds
  willExpireSoon: boolean; // within 5 minutes
}

export class SessionManager {
  private static readonly WARNING_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds
  private static readonly CHECK_INTERVAL = 30 * 1000; // 30 seconds
  
  private static sessionCheckInterval: number | null = null;
  private static warningCallbacks: Array<(timeLeft: number) => void> = [];
  private static expiryCallbacks: Array<() => void> = [];

  /**
   * Start session monitoring
   */
  static startMonitoring(): void {
    if (this.sessionCheckInterval) {
      this.stopMonitoring();
    }

    this.sessionCheckInterval = setInterval(() => {
      this.checkSession();
    }, this.CHECK_INTERVAL) as unknown as number;
  }

  /**
   * Stop session monitoring
   */
  static stopMonitoring(): void {
    if (this.sessionCheckInterval) {
      clearInterval(this.sessionCheckInterval);
      this.sessionCheckInterval = null;
    }
  }

  /**
   * Get current session information
   */
  static getSessionInfo(): SessionInfo {
    const expiresAt = AuthService.getTokenExpiration();
    const isActive = AuthService.isAuthenticated();

    if (!expiresAt) {
      return {
        isActive: false,
        expiresAt: null,
        timeUntilExpiry: 0,
        willExpireSoon: false,
      };
    }

    const now = new Date();
    const timeUntilExpiry = expiresAt.getTime() - now.getTime();
    const willExpireSoon = timeUntilExpiry <= this.WARNING_THRESHOLD;

    return {
      isActive,
      expiresAt,
      timeUntilExpiry: Math.max(0, timeUntilExpiry),
      willExpireSoon,
    };
  }

  /**
   * Check session status and trigger callbacks
   */
  private static checkSession(): void {
    const sessionInfo = this.getSessionInfo();

    if (!sessionInfo.isActive) {
      this.triggerExpiryCallbacks();
      this.stopMonitoring();
      return;
    }

    if (sessionInfo.willExpireSoon && sessionInfo.timeUntilExpiry > 0) {
      this.triggerWarningCallbacks(sessionInfo.timeUntilExpiry);
    }

    if (sessionInfo.timeUntilExpiry <= 0) {
      this.triggerExpiryCallbacks();
      this.stopMonitoring();
    }
  }

  /**
   * Add warning callback for session expiry
   */
  static onSessionWarning(callback: (timeLeft: number) => void): () => void {
    this.warningCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.warningCallbacks.indexOf(callback);
      if (index > -1) {
        this.warningCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Add expiry callback for session end
   */
  static onSessionExpiry(callback: () => void): () => void {
    this.expiryCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.expiryCallbacks.indexOf(callback);
      if (index > -1) {
        this.expiryCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Trigger warning callbacks
   */
  private static triggerWarningCallbacks(timeLeft: number): void {
    this.warningCallbacks.forEach(callback => {
      try {
        callback(timeLeft);
      } catch (error) {
        console.error('Session warning callback error:', error);
      }
    });
  }

  /**
   * Trigger expiry callbacks
   */
  private static triggerExpiryCallbacks(): void {
    this.expiryCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Session expiry callback error:', error);
      }
    });
  }

  /**
   * Format time until expiry as human readable string
   */
  static formatTimeUntilExpiry(milliseconds: number): string {
    if (milliseconds <= 0) return 'Expired';

    const minutes = Math.floor(milliseconds / (60 * 1000));
    const seconds = Math.floor((milliseconds % (60 * 1000)) / 1000);

    if (minutes > 60) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}m`;
    }

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
  }

  /**
   * Extend session by refreshing token
   */
  static async extendSession(): Promise<boolean> {
    try {
      await AuthService.refreshToken();
      return true;
    } catch (error) {
      console.error('Failed to extend session:', error);
      return false;
    }
  }

  /**
   * Clear all callbacks and stop monitoring
   */
  static cleanup(): void {
    this.stopMonitoring();
    this.warningCallbacks = [];
    this.expiryCallbacks = [];
  }
}
