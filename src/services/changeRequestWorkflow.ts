/**
 * Change Request Workflow Manager
 * Handles the three-phase workflow logic and status transitions
 */

import { ChangeRequest, ChangeRequestFormData } from '../types';
import { ChangeRequestPermissions, UserContext } from './changeRequestPermissions';

export interface WorkflowPhase {
  phase: 'creation' | 'assessment' | 'approval' | 'completed';
  title: string;
  description: string;
  status: ChangeRequest['status'][];
  requiredRole: string[];
  nextPhase?: 'assessment' | 'approval' | 'completed';
}

export interface WorkflowTransition {
  from: ChangeRequest['status'];
  to: ChangeRequest['status'];
  action: string;
  requiredRole: string[];
  requiredFields?: string[];
}

export class ChangeRequestWorkflow {
  /**
   * Define the three-phase workflow
   */
  static readonly WORKFLOW_PHASES: Record<string, WorkflowPhase> = {
    creation: {
      phase: 'creation',
      title: 'Phase 1: Request Creation',
      description: 'Requestor creates and submits the change request with basic information',
      status: ['Submitted'],
      requiredRole: ['Requestor', 'Product Manager', 'Management', 'Administrator'],
      nextPhase: 'assessment'
    },
    assessment: {
      phase: 'assessment',
      title: 'Phase 2: Product Manager Assessment',
      description: 'Product Manager reviews and adds risk/impact assessment',
      status: ['Submitted'], // Still submitted but with assessment
      requiredRole: ['Product Manager', 'Management', 'Administrator'],
      nextPhase: 'approval'
    },
    approval: {
      phase: 'approval',
      title: 'Phase 3: Management Approval',
      description: 'Management reviews and makes final approval decision',
      status: ['In Review'],
      requiredRole: ['Management', 'Administrator'],
      nextPhase: 'completed'
    },
    completed: {
      phase: 'completed',
      title: 'Completed',
      description: 'Change request has been finalized',
      status: ['Approved', 'Rejected'],
      requiredRole: []
    }
  };

  /**
   * Define valid workflow transitions
   */
  static readonly WORKFLOW_TRANSITIONS: WorkflowTransition[] = [
    {
      from: 'Submitted',
      to: 'In Review',
      action: 'Submit for Approval',
      requiredRole: ['Product Manager', 'Management', 'Administrator'],
      requiredFields: ['risk_description', 'impact_description']
    },
    {
      from: 'In Review',
      to: 'Approved',
      action: 'Approve',
      requiredRole: ['Management', 'Administrator']
    },
    {
      from: 'In Review',
      to: 'Rejected',
      action: 'Reject',
      requiredRole: ['Management', 'Administrator'],
      requiredFields: ['approve_message']
    },
    {
      from: 'In Review',
      to: 'Submitted',
      action: 'Return for Revision',
      requiredRole: ['Management', 'Administrator'],
      requiredFields: ['approve_message']
    },
    {
      from: 'Rejected',
      to: 'Submitted',
      action: 'Resubmit',
      requiredRole: ['Requestor', 'Product Manager', 'Management', 'Administrator']
    }
  ];

  /**
   * Get current workflow phase for a change request
   */
  static getCurrentPhase(changeRequest: ChangeRequest): WorkflowPhase {
    const phase = ChangeRequestPermissions.getWorkflowPhase(changeRequest);
    return this.WORKFLOW_PHASES[phase];
  }

  /**
   * Get next possible phases for a change request
   */
  static getNextPhases(changeRequest: ChangeRequest): WorkflowPhase[] {
    const currentPhase = this.getCurrentPhase(changeRequest);
    const nextPhases: WorkflowPhase[] = [];

    if (currentPhase.nextPhase) {
      nextPhases.push(this.WORKFLOW_PHASES[currentPhase.nextPhase]);
    }

    return nextPhases;
  }

  /**
   * Get available transitions for a user and change request
   */
  static getAvailableTransitions(
    user: UserContext, 
    changeRequest: ChangeRequest
  ): WorkflowTransition[] {
    return this.WORKFLOW_TRANSITIONS.filter(transition => {
      // Check if current status matches
      if (transition.from !== changeRequest.status) {
        return false;
      }

      // Check if user has required role
      if (!transition.requiredRole.includes(user.role)) {
        return false;
      }

      // Check if required fields are present
      if (transition.requiredFields) {
        for (const field of transition.requiredFields) {
          const value = changeRequest[field as keyof ChangeRequest];
          if (!value || (typeof value === 'string' && !value.trim())) {
            return false;
          }
        }
      }

      return true;
    });
  }

  /**
   * Check if a status transition is valid
   */
  static isValidTransition(
    from: ChangeRequest['status'],
    to: ChangeRequest['status'],
    user: UserContext,
    changeRequest?: ChangeRequest
  ): boolean {
    const transition = this.WORKFLOW_TRANSITIONS.find(t => 
      t.from === from && t.to === to
    );

    if (!transition) {
      return false;
    }

    // Check role permission
    if (!transition.requiredRole.includes(user.role)) {
      return false;
    }

    // Check required fields if change request is provided
    if (changeRequest && transition.requiredFields) {
      for (const field of transition.requiredFields) {
        const value = changeRequest[field as keyof ChangeRequest];
        if (!value || (typeof value === 'string' && !value.trim())) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Execute a workflow transition
   */
  static executeTransition(
    changeRequest: ChangeRequest,
    newStatus: ChangeRequest['status'],
    user: UserContext,
    additionalData?: Partial<ChangeRequestFormData>
  ): Partial<ChangeRequest> {
    const transition = this.WORKFLOW_TRANSITIONS.find(t => 
      t.from === changeRequest.status && t.to === newStatus
    );

    if (!transition) {
      throw new Error(`Invalid transition from ${changeRequest.status} to ${newStatus}`);
    }

    if (!transition.requiredRole.includes(user.role)) {
      throw new Error(`User role ${user.role} not authorized for this transition`);
    }

    const updates: Partial<ChangeRequest> = {
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    // Handle specific transition logic
    switch (transition.action) {
      case 'Submit for Approval':
        // Moving from Submitted to In Review
        if (!changeRequest.risk_description || !changeRequest.impact_description) {
          throw new Error('Risk and impact assessment required before submitting for approval');
        }
        break;

      case 'Approve':
        // Approval message is optional
        if (additionalData?.approve_message) {
          updates.approve_message = additionalData.approve_message;
        }
        break;

      case 'Reject':
      case 'Return for Revision':
        // Rejection/return message is required
        if (!additionalData?.approve_message?.trim()) {
          throw new Error('Message is required when rejecting or returning change request');
        }
        updates.approve_message = additionalData.approve_message;
        break;

      case 'Resubmit':
        // Clear previous approval message when resubmitting
        updates.approve_message = null;
        break;
    }

    return updates;
  }

  /**
   * Get workflow progress percentage
   */
  static getWorkflowProgress(changeRequest: ChangeRequest): number {
    const phase = this.getCurrentPhase(changeRequest);
    
    switch (phase.phase) {
      case 'creation':
        return 25;
      case 'assessment':
        return 50;
      case 'approval':
        return 75;
      case 'completed':
        return changeRequest.status === 'Approved' ? 100 : 0; // 0 for rejected
      default:
        return 0;
    }
  }

  /**
   * Get workflow step indicators
   */
  static getWorkflowSteps(changeRequest: ChangeRequest): Array<{
    phase: string;
    title: string;
    status: 'completed' | 'current' | 'pending' | 'rejected';
    description: string;
  }> {
    const currentPhase = this.getCurrentPhase(changeRequest);
    const isRejected = changeRequest.status === 'Rejected';

    return [
      {
        phase: 'creation',
        title: 'Request Creation',
        status: 'completed',
        description: 'Basic information submitted'
      },
      {
        phase: 'assessment',
        title: 'Assessment',
        status: currentPhase.phase === 'assessment' ? 'current' : 
                (currentPhase.phase === 'approval' || currentPhase.phase === 'completed') ? 'completed' : 'pending',
        description: 'Risk and impact assessment'
      },
      {
        phase: 'approval',
        title: 'Approval',
        status: currentPhase.phase === 'approval' ? 'current' :
                currentPhase.phase === 'completed' ? (isRejected ? 'rejected' : 'completed') : 'pending',
        description: 'Management decision'
      }
    ];
  }

  /**
   * Check if change request can move to next phase
   */
  static canMoveToNextPhase(
    changeRequest: ChangeRequest,
    user: UserContext
  ): { canMove: boolean; reason?: string; nextPhase?: WorkflowPhase } {
    const currentPhase = this.getCurrentPhase(changeRequest);
    const availableTransitions = this.getAvailableTransitions(user, changeRequest);

    if (availableTransitions.length === 0) {
      return {
        canMove: false,
        reason: 'No available transitions for current user and change request state'
      };
    }

    // Find transition that moves to next phase
    const nextPhaseTransition = availableTransitions.find(t => {
      if (currentPhase.phase === 'creation' && t.to === 'In Review') return true;
      if (currentPhase.phase === 'approval' && (t.to === 'Approved' || t.to === 'Rejected')) return true;
      return false;
    });

    if (!nextPhaseTransition) {
      return {
        canMove: false,
        reason: 'No valid transition to next phase available'
      };
    }

    const nextPhase = currentPhase.nextPhase ? this.WORKFLOW_PHASES[currentPhase.nextPhase] : undefined;

    return {
      canMove: true,
      nextPhase
    };
  }

  /**
   * Get required actions for current phase
   */
  static getRequiredActions(
    changeRequest: ChangeRequest,
    user: UserContext
  ): Array<{
    action: string;
    description: string;
    required: boolean;
    completed: boolean;
  }> {
    const currentPhase = this.getCurrentPhase(changeRequest);
    const actions: Array<{
      action: string;
      description: string;
      required: boolean;
      completed: boolean;
    }> = [];

    switch (currentPhase.phase) {
      case 'creation':
        actions.push({
          action: 'Complete basic information',
          description: 'Fill in title, description, and justification',
          required: true,
          completed: !!(changeRequest.change_title && changeRequest.description && changeRequest.justification)
        });
        break;

      case 'assessment':
        if (user.role === 'Product Manager' || user.role === 'Management' || user.role === 'Administrator') {
          actions.push({
            action: 'Add risk assessment',
            description: 'Evaluate and document potential risks',
            required: true,
            completed: !!changeRequest.risk_description
          });
          actions.push({
            action: 'Add impact assessment',
            description: 'Evaluate and document potential impact',
            required: true,
            completed: !!changeRequest.impact_description
          });
          actions.push({
            action: 'Submit for approval',
            description: 'Move to management approval phase',
            required: true,
            completed: changeRequest.status === 'In Review'
          });
        }
        break;

      case 'approval':
        if (user.role === 'Management' || user.role === 'Administrator') {
          actions.push({
            action: 'Make approval decision',
            description: 'Approve or reject the change request',
            required: true,
            completed: changeRequest.status === 'Approved' || changeRequest.status === 'Rejected'
          });
        }
        break;
    }

    return actions;
  }
}