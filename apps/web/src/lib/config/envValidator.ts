/**
 * MedFlow AI CRM — Production Environment Configuration Validator
 * Validates the presence and integrity of critical server-side and client-side
 * environment variables without exposing sensitive secret values in errors or logs.
 */

export interface EnvValidationReport {
  isValid: boolean;
  environment: 'production' | 'staging' | 'development' | 'demo';
  missingRequired: string[];
  warnings: string[];
  details: Record<string, { configured: boolean; isSecret: boolean }>;
}

export function validateProductionEnvironment(): EnvValidationReport {
  const isProduction = process.env.NODE_ENV === 'production';
  const missingRequired: string[] = [];
  const warnings: string[] = [];
  const details: Record<string, { configured: boolean; isSecret: boolean }> = {};

  // Server-only secrets
  const serverSecrets = [
    { key: 'SARVAM_API_KEY', required: isProduction },
    { key: 'SARVAM_ORG_ID', required: false },
    { key: 'SARVAM_WORKSPACE_ID', required: false },
    { key: 'SARVAM_APP_ID', required: false },
    { key: 'SARVAM_CONNECTION_ID', required: false },
    { key: 'SARVAM_AGENT_PHONE_NUMBER', required: false },
    { key: 'GEMINI_API_KEY', required: false },
  ];

  // Client-safe configuration
  const clientVars = [
    { key: 'NEXT_PUBLIC_FIREBASE_API_KEY', required: false },
    { key: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID', required: false },
    { key: 'NEXT_PUBLIC_APP_URL', required: false },
  ];

  for (const { key, required } of serverSecrets) {
    const val = process.env[key];
    const isConfigured = Boolean(val && val !== '<your-api-key>' && !val.startsWith('sk_samvaad_your'));
    details[key] = { configured: isConfigured, isSecret: true };

    if (required && !isConfigured) {
      missingRequired.push(key);
    }
  }

  for (const { key, required } of clientVars) {
    const val = process.env[key];
    const isConfigured = Boolean(val && !val.includes('...'));
    details[key] = { configured: isConfigured, isSecret: false };

    if (required && !isConfigured) {
      missingRequired.push(key);
    }
  }

  // App URL validation
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    if (appUrl.endsWith('/')) {
      warnings.push('NEXT_PUBLIC_APP_URL has a trailing slash. Trailing slashes should be omitted.');
    }
    if (isProduction && (appUrl.includes('localhost') || appUrl.includes('127.0.0.1'))) {
      warnings.push('NEXT_PUBLIC_APP_URL is set to localhost in a production environment.');
    }
  }

  const isValid = missingRequired.length === 0;

  return {
    isValid,
    environment: isProduction ? 'production' : 'development',
    missingRequired,
    warnings,
    details
  };
}
