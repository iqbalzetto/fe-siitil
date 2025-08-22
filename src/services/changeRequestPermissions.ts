/**
 * Change Request Permissions
 * Handles role-based permissions and three-phase workflow logic
 */

import { ChangeRequest } from '../types';

export interface UserContext {
  id: string;
  role: 'Requestor' | 'Product Manager' | 'Management' | 'Administrator';
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
}

export class ChangeRequestPermissions {
  /**
   * Check if user can create change requests
   */
  static canCreate(user: UserContext): PermissionResult {
    // All authenticated users can create change requests
    return { allowed: true };
  }

  /**
   * Check if user can edit basic fields (Phase 1: Requestor fields)
   */
  static canEditBasicFields(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // Administrators can always edit
    if (user.role === 'Administrator') {
      return { allowed: true };
    }

    // Management can edit any change request
    if (user.role === 'Management') {
      return { allowed: true };
    }

    // Requestors can only edit their own change requests in "Submitted" status
    if (user.role === 'Requestor') {
      if (changeRequest.created_by_user_id !== user.id) {
        return { 
          allowed: false, 
          reason: 'You can only edit your own change requests' 
        };
      }
      if (changeRequest.status !== 'Submitted') {
        return { 
          allowed: false, 
          reason: 'You can only edit change requests in "Submitted" status' 
        };
      }
      return { allowed: true };
    }

    // Product Managers cannot edit basic fields (they handle assessments)
    if (user.role === 'Product Manager') {
      return { 
        allowed: false, 
        reason: 'Product Managers cannot edit basic request fields' 
      };
    }

    return { allowed: false, reason: 'Insufficient permissions' };
  }

  /**
   * Check if user can edit assessment fields (Phase 2: Product Manager fields)
   */
  static canEditAssessmentFields(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // Administrators can always edit
    if (user.role === 'Administrator') {
      return { allowed: true };
    }

    // Management can edit assessments
    if (user.role === 'Management') {
      return { allowed: true };
    }

    // Product Managers can edit assessments for "Submitted" change requests
    if (user.role === 'Product Manager') {
      if (changeRequest.status !== 'Submitted') {
        return { 
          allowed: false, 
          reason: 'Assessments can only be added to change requests in "Submitted" status' 
        };
      }
      return { allowed: true };
    }

    // Requestors cannot edit assessments
    return { 
      allowed: false, 
      reason: 'Only Product Managers and Management can edit assessments' 
    };
  }

  /**
   * Check if user can approve/reject change requests (Phase 3: Management approval)
   */
  static canApprove(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // Only Management and Administrators can approve
    if (user.role !== 'Management' && user.role !== 'Administrator') {
      return { 
        allowed: false, 
        reason: 'Only Management can approve change requests' 
      };
    }

    // Can only approve change requests in "In Review" status
    if (changeRequest.status !== 'In Review') {
      return { 
        allowed: false, 
        reason: 'Only change requests in "In Review" status can be approved' 
      };
    }

    return { allowed: true };
  }

  /**
   * Check if user can delete change requests
   */
  static canDelete(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // Only Administrators can delete
    if (user.role !== 'Administrator') {
      return { 
        allowed: false, 
        reason: 'Only Administrators can delete change requests' 
      };
    }

    return { allowed: true };
  }

  /**
   * Check if user can view change request
   */
  static canView(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // All authenticated users can view change requests
    return { allowed: true };
  }

  /**
   * Check if user can add comments
   */
  static canComment(user: UserContext, changeRequest: ChangeRequest): PermissionResult {
    // All authenticated users can comment
    return { allowed: true };
  }

  /**
   * Check if user can edit/delete their own comments
   */
  static canEditComment(user: UserContext, commentUserId: number): PermissionResult {
    // Users can edit their own comments, Administrators can edit any
    if (user.role === 'Administrator' || user.id === commentUserId.toString()) {
      return { allowed: true };
    }

    return { 
      allowed: false, 
      reason: 'You can only edit your own comments' 
    };
  }

  /**
   * Get the next status after assessment completion
   */
  static getNextStatusAfterAssessment(changeRequest: ChangeRequest): ChangeRequest['status'] {
    // After Product Manager completes assessment, status moves to "In Review"
    if (changeRequest.status === 'Submitted' && 
        (changeRequest.risk_description || changeRequest.impact_description)) {
      return 'In Review';
    }
    return changeRequest.status;
  }

  /**
   * Get the next status after approval/rejection
   */
  static getNextStatusAfterApproval(approved: boolean): ChangeRequest['status'] {
    return approved ? 'Approved' : 'Rejected';
  }

  /**
   * Check if change request is in a specific workflow phase
   */
  static getWorkflowPhase(changeRequest: ChangeRequest): 'creation' | 'assessment' | 'approval' | 'completed' {
    switch (changeRequest.status) {
      case 'Submitted':
        // Check if assessment has been started
        if (changeRequest.risk_description || changeRequest.impact_description) {
          return 'assessment';
        }
        return 'creation';
      case 'In Review':
        return 'approval';
      case 'Approved':
      case 'Rejected':
        return 'completed';
      default:
        return 'creation';
    }
  }

  /**
   * Get workflow phase description
   */
  static getWorkflowPhaseDescription(phase: ReturnType<typeof ChangeRequestPermissions.getWorkflowPhase>): string {
    switch (phase) {
      case 'creation':
        return 'Requestor can create and edit basic information';
      case 'assessment':
        return 'Product Manager reviews and adds risk/impact assessment';
      case 'approval':
        return 'Management reviews and approves/rejects the change request';
      case 'completed':
        return 'Change request has been finalized';
      default:
        return 'Unknown phase';
    }
  }

  /**
   * Get available actions for user and change request
   */
  static getAvailableActions(user: UserContext, changeRequest: ChangeRequest): {
    canEditBasic: boolean;
    canEditAssessment: boolean;
    canApprove: boolean;
    canReject: boolean;
    canDelete: boolean;
    canComment: boolean;
  } {
    return {
      canEditBasic: this.canEditBasicFields(user, changeRequest).allowed,
      canEditAssessment: this.canEditAssessmentFields(user, changeRequest).allowed,
      canApprove: this.canApprove(user, changeRequest).allowed,
      canReject: this.canApprove(user, changeRequest).allowed, // Same permission as approve
      canDelete: this.canDelete(user, changeRequest).allowed,
      canComment: this.canComment(user, changeRequest).allowed,
    };
  }

  /**
   * Validate workflow transition
   */
  static validateWorkflowTransition(
    currentStatus: ChangeRequest['status'],
    newStatus: ChangeRequest['status'],
    user: UserContext
  ): PermissionResult {
    // Define valid transitions
    const validTransitions: Record<ChangeRequest['status'], ChangeRequest['status'][]> = {
      'Submitted': ['In Review', 'Rejected'], // Can move to review or be rejected
      'In Review': ['Approved', 'Rejected', 'Submitted'], // Can be approved, rejected, or returned
      'Approved': [], // Final state
      'Rejected': ['Submitted'], // Can be resubmitted
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      return {
        allowed: false,
        reason: `Invalid status transition from ${currentStatus} to ${newStatus}`
      };
    }

    // Check user permissions for specific transitions
    if (newStatus === 'In Review' && user.role !== 'Product Manager' && user.role !== 'Administrator') {
      return {
        allowed: false,
        reason: 'Only Product Managers can move change requests to "In Review"'
      };
    }

    if ((newStatus === 'Approved' || newStatus === 'Rejected') && 
        user.role !== 'Management' && user.role !== 'Administrator') {
      return {
        allowed: false,
        reason: 'Only Management can approve or reject change requests'
      };
    }

    return { allowed: true };
  }

  /**
   * Get field-level permissions for form rendering
   */
  static getFieldPermissions(user: UserContext, changeRequest: ChangeRequest): {
    basicFields: { editable: boolean; reason?: string };
    assessmentFields: { editable: boolean; reason?: string };
    approvalFields: { editable: boolean; reason?: string };
  } {
    const basicPermission = this.canEditBasicFields(user, changeRequest);
    const assessmentPermission = this.canEditAssessmentFields(user, changeRequest);
    const approvalPermission = this.canApprove(user, changeRequest);

    return {
      basicFields: {
        editable: basicPermission.allowed,
        reason: basicPermission.reason
      },
      assessmentFields: {
        editable: assessmentPermission.allowed,
        reason: assessmentPermission.reason
      },
      approvalFields: {
        editable: approvalPermission.allowed,
        reason: approvalPermission.reason
      }
    };
  }
}