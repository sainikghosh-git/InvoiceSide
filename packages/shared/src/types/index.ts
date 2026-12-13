export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[]>;
  };
}

export type ApiResult<T> = ApiResponse<T> | ApiErrorResponse;

export interface IdempotencyKey {
  key: string;
  expiresAt: Date;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface SortOptions {
  field: string;
  order: 'asc' | 'desc';
}

export interface FilterOptions {
  [key: string]: string | number | boolean | Date | undefined;
}

export interface FileUploadResult {
  assetId: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
}

export type InvoiceStatus = 'draft' | 'published' | 'archived';
export type InvoiceSortField = 'createdAt' | 'updatedAt' | 'invoiceNumber' | 'clientName' | 'totalMinor' | 'issueDate' | 'dueDate';
export type InvoiceFilterStatus = InvoiceStatus | 'all';

export interface InvoiceFilters {
  status?: InvoiceFilterStatus;
  currency?: string;
  dateFrom?: string;
  dateTo?: string;
  clientId?: string;
  search?: string;
}

export type SignatureType = 'typed' | 'drawn' | 'uploaded';

export interface SignatureData {
  type: SignatureType;
  text?: string;
  fontFamily?: string;
  color?: string;
  assetId?: string;
}

export interface BusinessAddress {
  line1?: string;
  line2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country: string;
}

export interface ClientAddress {
  line1?: string;
  line2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  description: string;
  quantity: string;
  unitPriceMinor: string;
  amountMinor: string;
  position: number;
  discount?: { type: 'percentage' | 'fixed'; value: string; amountMinor: string } | null;
  tax?: { name: string; percentage: string; amountMinor: string } | null;
}

export interface TaxConfig {
  name: string;
  percentage: string;
}

export interface DiscountConfig {
  type: 'percentage' | 'fixed';
  value: string;
}

export interface CustomizationOptions {
  fontFamily: string;
  primaryColor: string;
  secondaryColor: string;
  headingColor: string;
  pageSize: 'A4' | 'LETTER';
}

export interface TemplateCustomization {
  fontFamily: string;
  primaryColor: string;
  secondaryColor: string;
  headingColor: string;
  pageSize: 'A4' | 'LETTER';
  logoPosition?: 'left' | 'center' | 'right';
  showLogo?: boolean;
  showBusinessName?: boolean;
  showTaxRegistration?: boolean;
  showWebsite?: boolean;
  dateFormat?: string;
  lineItemTableStyle?: 'simple' | 'bordered' | 'striped';
  footerText?: string;
}