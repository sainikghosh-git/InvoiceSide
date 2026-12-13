import { env } from './env.js';

export type PlanType = 'free' | 'pro';

export interface PlanLimits {
  monthlyPublishedInvoices: number;
  templates: string[];
  customization: 'basic' | 'advanced';
  brandingRemovable: boolean;
  clientManagement: 'basic' | 'advanced';
  support: 'standard' | 'priority';
}

export interface PlanConfig {
  type: PlanType;
  name: string;
  priceMinor: number;
  currency: string;
  limits: PlanLimits;
}

export const PLANS: Record<PlanType, PlanConfig> = {
  free: {
    type: 'free',
    name: 'Free Forever',
    priceMinor: 0,
    currency: env.SUBSCRIPTION_CURRENCY,
    limits: {
      monthlyPublishedInvoices: env.FREE_MONTHLY_INVOICE_LIMIT,
      templates: ['classic', 'modern', 'minimal'],
      customization: 'basic',
      brandingRemovable: false,
      clientManagement: 'basic',
      support: 'standard',
    },
  },
  pro: {
    type: 'pro',
    name: 'InvoiceSide Pro',
    priceMinor: env.PRO_MONTHLY_PRICE_MINOR,
    currency: env.SUBSCRIPTION_CURRENCY,
    limits: {
      monthlyPublishedInvoices: -1, // -1 = unlimited (fair use)
      templates: ['classic', 'modern', 'minimal', 'executive', 'creative', 'editorial'],
      customization: 'advanced',
      brandingRemovable: true,
      clientManagement: 'advanced',
      support: 'priority',
    },
  },
};

export function getPlanConfig(type: PlanType): PlanConfig {
  return PLANS[type];
}

export function getPlanLimits(type: PlanType): PlanLimits {
  return PLANS[type].limits;
}

export function isUnlimited(limit: number): boolean {
  return limit === -1;
}

export function hasReachedLimit(current: number, limit: number): boolean {
  if (isUnlimited(limit)) return false;
  return current >= limit;
}