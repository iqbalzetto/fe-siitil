// Backend API Service interface (matches Go backend structure)
export interface Service {
  id: number;
  service_name: string;
  service_code: string;
  product: string | null;
  description: string | null;
  category: string | null;
  sla_type: string | null;
  service_owner: string | null;
  status: string | null;
  dependencies: string[];
  request_procedure: string | null;
  updates: string | null;
  organization: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface ServiceUpdate {
  id: string;
  title: string;
  description?: string;
  status: 'Planned' | 'In Progress' | 'Completed';
  date: Date;
  referenceLink?: string;
}

// Backend API Change Request interface (matches Go backend structure)
export interface ChangeRequest {
  id: number;
  change_title: string;
  organization: string | null;
  product: string | null;
  service_id: number | null;
  requestor_name: string | null;
  requestor_contact: string | null;
  requestor_organization: string | null;
  description: string | null;
  justification: string | null;
  attachment: string | null;
  risk_description: string | null;
  risk_level: 'Low' | 'Medium' | 'High' | null;
  impact_description: string | null;
  impacted_services: number[];
  approvers: string[];
  approve_message: string | null;
  created_at: string;
  updated_at: string | null;
  
  // Computed fields for UI
  status: 'Submitted' | 'In Review' | 'Approved' | 'Rejected';
  created_by_user_id?: string; // For permission checks
}

// API Request interfaces for change requests
export interface CreateChangeRequestRequest {
  change_title: string;
  organization?: string;
  product?: string;
  service_id?: number;
  requestor_name?: string;
  requestor_contact?: string;
  requestor_organization?: string;
  description?: string;
  justification?: string;
  attachment?: string;
}

export interface UpdateChangeRequestRequest {
  change_title?: string;
  organization?: string;
  product?: string;
  service_id?: number;
  requestor_name?: string;
  requestor_contact?: string;
  requestor_organization?: string;
  description?: string;
  justification?: string;
  attachment?: string;
  risk_description?: string;
  risk_level?: 'Low' | 'Medium' | 'High';
  impact_description?: string;
  impacted_services?: number[];
  approvers?: string[];
  approve_message?: string;
}

export interface ChangeRequestSearchRequest {
  search?: string;
  service_id?: number;
  organization?: string;
  risk_level?: string;
}

// Change Request Comment interfaces
export interface ChangeRequestComment {
  id: number;
  change_request_id: number;
  user_id: number;
  message: string;
  created_at: string;
  
  // Computed fields for UI
  author_name?: string;
  author_role?: string;
}

export interface CreateCommentRequest {
  change_request_id: number;
  message: string;
}

export interface UpdateCommentRequest {
  message: string;
}

// Frontend form data interface (for UI components)
export interface ChangeRequestFormData {
  title: string;
  organization: string;
  product: string;
  service_id: number | null;
  requestor_name: string;
  requestor_contact: string;
  requestor_organization: string;
  description: string;
  justification: string;
  attachment_urls: string[];
  
  // Product Manager fields
  risk_description: string;
  risk_level: 'Low' | 'Medium' | 'High' | null;
  impact_description: string;
  impacted_services: number[];
  approvers: string[];
  
  // Management fields
  approve_message: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'User' | 'Product Manager' | 'Management';
}

// Authentication types
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  position?: string;
  role: 'Requestor' | 'Product Manager' | 'Management' | 'Administrator';
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  last_login?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
  expires_in: number;
}

export interface AuthError {
  error: string;
  message?: string;
  code?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  product_manager_id: string;
}

export interface MasterData {
  products: string[];
  categories: string[];
  slaTypes: string[];
  serviceOwners: string[];
  users: User[];
  productList: Product[];
}

// Frontend form data interface (for UI components)
export interface ServiceFormData {
  service_name: string;
  service_code: string;
  product: string;
  description: string;
  category: string;
  sla_type: string;
  service_owner: string;
  status: 'Active' | 'Inactive';
  dependencies: string[];
  request_procedure: string;
  updates: string;
  organization: string;
}
// API Req
uest/Response interfaces
export interface CreateServiceRequest {
  service_name: string;
  service_code: string;
  product?: string;
  description?: string;
  category?: string;
  sla_type?: string;
  service_owner?: string;
  status?: string;
  dependencies: string[];
  request_procedure?: string;
  updates?: string;
  organization?: string;
}

export interface UpdateServiceRequest {
  service_name?: string;
  service_code?: string;
  product?: string;
  description?: string;
  category?: string;
  sla_type?: string;
  service_owner?: string;
  status?: string;
  dependencies?: string[];
  request_procedure?: string;
  updates?: string;
  organization?: string;
}

export interface ServiceSearchRequest {
  service_name?: string;
  service_code?: string;
  category?: string;
  status?: string;
  organization?: string;
}

export interface ServiceResponse {
  id: number;
  service_name: string;
  service_code: string;
  product: string | null;
  description: string | null;
  category: string | null;
  sla_type: string | null;
  service_owner: string | null;
  status: string | null;
  dependencies: string[];
  request_procedure: string | null;
  updates: string | null;
  organization: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}