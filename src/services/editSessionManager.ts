/**
 * Edit Session Manager
 * Manages edit sessions for change requests to prevent data loss
 */

import { ChangeRequestFormData } from '../types';

export interface EditSession {
  changeRequestId: number;
  userId: string;
  formData: Partial<ChangeRequestFormData>;
  lastModified: string;
  hasUnsavedChanges: boolean;
}

export class EditSessionManager {
  private static readonly STORAGE_KEY = 'changeRequestEditSessions';
  private static readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  /**
   * Save edit session to localStorage
   */
  static saveEditSession(session: EditSession): void {
    try {
      const sessions = this.getAllEditSessions();
      const sessionKey = `${session.changeRequestId}_${session.userId}`;
      
      sessions[sessionKey] = {
        ...session,
        lastModified: new Date().toISOString()
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.warn('Failed to save edit session:', error);
    }
  }

  /**
   * Load edit session from localStorage
   */
  static loadEditSession(changeRequestId: number, userId: string): EditSession | null {
    try {
      const sessions = this.getAllEditSessions();
      const sessionKey = `${changeRequestId}_${userId}`;
      const session = sessions[sessionKey];

      if (!session) {
        return null;
      }

      // Check if session has expired
      const lastModified = new Date(session.lastModified);
      const now = new Date();
      const timeDiff = now.getTime() - lastModified.getTime();

      if (timeDiff > this.SESSION_TIMEOUT) {
        this.clearEditSession(changeRequestId, userId);
        return null;
      }

      return session;
    } catch (error) {
      console.warn('Failed to load edit session:', error);
      return null;
    }
  }

  /**
   * Clear edit session
   */
  static clearEditSession(changeRequestId: number, userId: string): void {
    try {
      const sessions = this.getAllEditSessions();
      const sessionKey = `${changeRequestId}_${userId}`;
      
      delete sessions[sessionKey];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.warn('Failed to clear edit session:', error);
    }
  }

  /**
   * Get all edit sessions
   */
  private static getAllEditSessions(): Record<string, EditSession> {
    try {
      const sessionsJson = localStorage.getItem(this.STORAGE_KEY);
      return sessionsJson ? JSON.parse(sessionsJson) : {};
    } catch (error) {
      console.warn('Failed to parse edit sessions:', error);
      return {};
    }
  }

  /**
   * Check if user has unsaved changes
   */
  static hasUnsavedChanges(changeRequestId: number, userId: string): boolean {
    const session = this.loadEditSession(changeRequestId, userId);
    return session?.hasUnsavedChanges || false;
  }

  /**
   * Update form data in session
   */
  static updateFormData(
    changeRequestId: number, 
    userId: string, 
    formData: Partial<ChangeRequestFormData>,
    hasUnsavedChanges: boolean = true
  ): void {
    const session: EditSession = {
      changeRequestId,
      userId,
      formData,
      lastModified: new Date().toISOString(),
      hasUnsavedChanges
    };

    this.saveEditSession(session);
  }

  /**
   * Mark session as saved (no unsaved changes)
   */
  static markAsSaved(changeRequestId: number, userId: string): void {
    const session = this.loadEditSession(changeRequestId, userId);
    if (session) {
      session.hasUnsavedChanges = false;
      this.saveEditSession(session);
    }
  }

  /**
   * Get all active edit sessions for a user
   */
  static getUserEditSessions(userId: string): EditSession[] {
    const allSessions = this.getAllEditSessions();
    return Object.values(allSessions).filter(session => 
      session.userId === userId && session.hasUnsavedChanges
    );
  }

  /**
   * Clean up expired sessions
   */
  static cleanupExpiredSessions(): void {
    try {
      const sessions = this.getAllEditSessions();
      const now = new Date();
      const cleanedSessions: Record<string, EditSession> = {};

      Object.entries(sessions).forEach(([key, session]) => {
        const lastModified = new Date(session.lastModified);
        const timeDiff = now.getTime() - lastModified.getTime();

        if (timeDiff <= this.SESSION_TIMEOUT) {
          cleanedSessions[key] = session;
        }
      });

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cleanedSessions));
    } catch (error) {
      console.warn('Failed to cleanup expired sessions:', error);
    }
  }

  /**
   * Get session age in minutes
   */
  static getSessionAge(changeRequestId: number, userId: string): number {
    const session = this.loadEditSession(changeRequestId, userId);
    if (!session) return 0;

    const lastModified = new Date(session.lastModified);
    const now = new Date();
    return Math.floor((now.getTime() - lastModified.getTime()) / (1000 * 60));
  }

  /**
   * Check if another user is editing the same change request
   */
  static isBeingEditedByOthers(changeRequestId: number, currentUserId: string): {
    isBeingEdited: boolean;
    editors: string[];
  } {
    const allSessions = this.getAllEditSessions();
    const editors: string[] = [];

    Object.values(allSessions).forEach(session => {
      if (session.changeRequestId === changeRequestId && 
          session.userId !== currentUserId && 
          session.hasUnsavedChanges) {
        
        // Check if session is still active
        const lastModified = new Date(session.lastModified);
        const now = new Date();
        const timeDiff = now.getTime() - lastModified.getTime();

        if (timeDiff <= this.SESSION_TIMEOUT) {
          editors.push(session.userId);
        }
      }
    });

    return {
      isBeingEdited: editors.length > 0,
      editors
    };
  }

  /**
   * Initialize session manager (cleanup expired sessions)
   */
  static initialize(): void {
    this.cleanupExpiredSessions();
    
    // Set up periodic cleanup
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 5 * 60 * 1000); // Every 5 minutes
  }
}