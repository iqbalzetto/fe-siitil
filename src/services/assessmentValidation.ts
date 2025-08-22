/**
 * Assessment Validation
 * Validates product manager assessments for completeness and quality
 */

import { ChangeRequest, ChangeRequestFormData } from '../types';

export interface AssessmentValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  warnings: Record<string, string>;
  completionScore: number; // 0-100
}

export interface AssessmentRequirements {
  riskDescriptionMinLength: number;
  impactDescriptionMinLength: number;
  requireRiskLevel: boolean;
  requireApprovers: boolean;
  minApprovers: number;
  requireImpactedServices: boolean;
}

export class AssessmentValidator {
  private static readonly DEFAULT_REQUIREMENTS: AssessmentRequirements = {
    riskDescriptionMinLength: 20,
    impactDescriptionMinLength: 20,
    requireRiskLevel: true,
    requireApprovers: true,
    minApprovers: 1,
    requireImpactedServices: false // Optional but recommended
  };

  /**
   * Validate a complete assessment
   */
  static validateAssessment(
    changeRequest: ChangeRequest,
    requirements: Partial<AssessmentRequirements> = {}
  ): AssessmentValidationResult {
    const reqs = { ...this.DEFAULT_REQUIREMENTS, ...requirements };
    const errors: Record<string, string> = {};
    const warnings: Record<string, string> = {};
    let completionScore = 0;

    // Validate risk description
    const riskValidation = this.validateRiskDescription(
      changeRequest.risk_description,
      reqs.riskDescriptionMinLength
    );
    if (!riskValidation.isValid) {
      errors.risk_description = riskValidation.error!;
    } else {
      completionScore += 25;
      if (riskValidation.warning) {
        warnings.risk_description = riskValidation.warning;
      }
    }

    // Validate impact description
    const impactValidation = this.validateImpactDescription(
      changeRequest.impact_description,
      reqs.impactDescriptionMinLength
    );
    if (!impactValidation.isValid) {
      errors.impact_description = impactValidation.error!;
    } else {
      completionScore += 25;
      if (impactValidation.warning) {
        warnings.impact_description = impactValidation.warning;
      }
    }

    // Validate risk level
    if (reqs.requireRiskLevel) {
      const riskLevelValidation = this.validateRiskLevel(changeRequest.risk_level);
      if (!riskLevelValidation.isValid) {
        errors.risk_level = riskLevelValidation.error!;
      } else {
        completionScore += 25;
      }
    }

    // Validate approvers
    if (reqs.requireApprovers) {
      const approversValidation = this.validateApprovers(
        changeRequest.approvers,
        reqs.minApprovers
      );
      if (!approversValidation.isValid) {
        errors.approvers = approversValidation.error!;
      } else {
        completionScore += 25;
      }
    }

    // Validate impacted services (optional but recommended)
    if (reqs.requireImpactedServices) {
      const servicesValidation = this.validateImpactedServices(changeRequest.impacted_services);
      if (!servicesValidation.isValid) {
        errors.impacted_services = servicesValidation.error!;
      }
    } else if (changeRequest.impacted_services.length === 0) {
      warnings.impacted_services = 'Consider identifying impacted services for better change planning';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      warnings,
      completionScore
    };
  }

  /**
   * Validate risk description
   */
  private static validateRiskDescription(
    riskDescription: string | null,
    minLength: number
  ): { isValid: boolean; error?: string; warning?: string } {
    if (!riskDescription || !riskDescription.trim()) {
      return { isValid: false, error: 'Risk assessment is required' };
    }

    const trimmed = riskDescription.trim();
    if (trimmed.length < minLength) {
      return { 
        isValid: false, 
        error: `Risk assessment must be at least ${minLength} characters (currently ${trimmed.length})` 
      };
    }

    // Check for quality indicators
    const qualityKeywords = [
      'likelihood', 'probability', 'impact', 'mitigation', 'contingency',
      'risk', 'threat', 'vulnerability', 'consequence', 'prevention'
    ];
    
    const hasQualityKeywords = qualityKeywords.some(keyword => 
      trimmed.toLowerCase().includes(keyword)
    );

    if (!hasQualityKeywords) {
      return {
        isValid: true,
        warning: 'Consider including risk likelihood, impact, and mitigation strategies'
      };
    }

    return { isValid: true };
  }

  /**
   * Validate impact description
   */
  private static validateImpactDescription(
    impactDescription: string | null,
    minLength: number
  ): { isValid: boolean; error?: string; warning?: string } {
    if (!impactDescription || !impactDescription.trim()) {
      return { isValid: false, error: 'Impact assessment is required' };
    }

    const trimmed = impactDescription.trim();
    if (trimmed.length < minLength) {
      return { 
        isValid: false, 
        error: `Impact assessment must be at least ${minLength} characters (currently ${trimmed.length})` 
      };
    }

    // Check for quality indicators
    const qualityKeywords = [
      'users', 'systems', 'business', 'operations', 'downtime', 'performance',
      'availability', 'functionality', 'data', 'security', 'compliance'
    ];
    
    const hasQualityKeywords = qualityKeywords.some(keyword => 
      trimmed.toLowerCase().includes(keyword)
    );

    if (!hasQualityKeywords) {
      return {
        isValid: true,
        warning: 'Consider describing impact on users, systems, and business operations'
      };
    }

    return { isValid: true };
  }

  /**
   * Validate risk level
   */
  private static validateRiskLevel(
    riskLevel: 'Low' | 'Medium' | 'High' | null
  ): { isValid: boolean; error?: string } {
    if (!riskLevel) {
      return { isValid: false, error: 'Risk level must be selected' };
    }

    const validLevels = ['Low', 'Medium', 'High'];
    if (!validLevels.includes(riskLevel)) {
      return { isValid: false, error: 'Invalid risk level selected' };
    }

    return { isValid: true };
  }

  /**
   * Validate approvers
   */
  private static validateApprovers(
    approvers: string[],
    minApprovers: number
  ): { isValid: boolean; error?: string } {
    if (!approvers || approvers.length === 0) {
      return { isValid: false, error: 'At least one approver must be selected' };
    }

    if (approvers.length < minApprovers) {
      return { 
        isValid: false, 
        error: `At least ${minApprovers} approver(s) required (currently ${approvers.length})` 
      };
    }

    return { isValid: true };
  }

  /**
   * Validate impacted services
   */
  private static validateImpactedServices(
    impactedServices: number[]
  ): { isValid: boolean; error?: string } {
    if (!impactedServices || impactedServices.length === 0) {
      return { isValid: false, error: 'At least one impacted service must be identified' };
    }

    return { isValid: true };
  }

  /**
   * Check if assessment is ready for approval
   */
  static isReadyForApproval(changeRequest: ChangeRequest): boolean {
    const validation = this.validateAssessment(changeRequest);
    return validation.isValid && validation.completionScore >= 100;
  }

  /**
   * Get assessment completion percentage
   */
  static getCompletionPercentage(changeRequest: ChangeRequest): number {
    const validation = this.validateAssessment(changeRequest);
    return validation.completionScore;
  }

  /**
   * Get assessment quality score (0-100)
   */
  static getQualityScore(changeRequest: ChangeRequest): number {
    let qualityScore = 0;
    let maxScore = 0;

    // Risk description quality (0-30 points)
    maxScore += 30;
    if (changeRequest.risk_description) {
      const riskLength = changeRequest.risk_description.trim().length;
      const qualityKeywords = [
        'likelihood', 'probability', 'impact', 'mitigation', 'contingency'
      ];
      const keywordCount = qualityKeywords.filter(keyword => 
        changeRequest.risk_description!.toLowerCase().includes(keyword)
      ).length;
      
      qualityScore += Math.min(30, (riskLength / 100) * 15 + keywordCount * 3);
    }

    // Impact description quality (0-30 points)
    maxScore += 30;
    if (changeRequest.impact_description) {
      const impactLength = changeRequest.impact_description.trim().length;
      const qualityKeywords = [
        'users', 'systems', 'business', 'operations', 'downtime', 'performance'
      ];
      const keywordCount = qualityKeywords.filter(keyword => 
        changeRequest.impact_description!.toLowerCase().includes(keyword)
      ).length;
      
      qualityScore += Math.min(30, (impactLength / 100) * 15 + keywordCount * 3);
    }

    // Risk level appropriateness (0-20 points)
    maxScore += 20;
    if (changeRequest.risk_level) {
      qualityScore += 20; // Full points for having a risk level
    }

    // Impacted services identification (0-20 points)
    maxScore += 20;
    if (changeRequest.impacted_services.length > 0) {
      qualityScore += Math.min(20, changeRequest.impacted_services.length * 5);
    }

    return Math.round((qualityScore / maxScore) * 100);
  }

  /**
   * Get assessment recommendations
   */
  static getRecommendations(changeRequest: ChangeRequest): string[] {
    const recommendations: string[] = [];
    const validation = this.validateAssessment(changeRequest);

    // Add recommendations based on warnings
    Object.values(validation.warnings).forEach(warning => {
      recommendations.push(warning);
    });

    // Add quality-based recommendations
    if (changeRequest.risk_description && changeRequest.risk_description.length < 50) {
      recommendations.push('Consider providing more detailed risk analysis');
    }

    if (changeRequest.impact_description && changeRequest.impact_description.length < 50) {
      recommendations.push('Consider providing more detailed impact analysis');
    }

    if (changeRequest.impacted_services.length === 0) {
      recommendations.push('Identify which services may be affected by this change');
    }

    if (changeRequest.approvers.length === 1) {
      recommendations.push('Consider adding additional approvers for better oversight');
    }

    return recommendations;
  }
}