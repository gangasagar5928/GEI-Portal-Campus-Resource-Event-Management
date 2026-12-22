/**
 * Google 2027 Privacy, Consent Mode v2 & Data Portability Utilities
 * Compliant with Google Privacy Policy (2026/2027 updates), EU User Consent Policy,
 * Google Consent Mode v2, GDPR, CCPA/CPRA, and India DPDP standards.
 */

export const PRIVACY_POLICY_VERSION = '2027.1';
export const PRIVACY_POLICY_EFFECTIVE_DATE = 'January 1, 2027';
export const CONSENT_STORAGE_KEY = 'gei_privacy_consent_v2027';

export const DEFAULT_CONSENT_STATE = {
  version: PRIVACY_POLICY_VERSION,
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  updatedAt: null
};

/**
 * Push Consent Mode v2 update to global gtag/dataLayer when running in a browser.
 */
export function syncGoogleConsentMode(consentState) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const payload = {
    analytics_storage: consentState.analytics_storage === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  };

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', payload);
  } else {
    window.dataLayer.push(['consent', 'update', payload]);
  }
}

/**
 * Load persisted Consent Mode v2 preferences safely.
 */
export function loadConsentState(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return { ...DEFAULT_CONSENT_STATE };
  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONSENT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CONSENT_STATE,
      analytics_storage: parsed.analytics_storage === 'granted' ? 'granted' : 'denied',
      version: parsed.version || null,
      updatedAt: parsed.updatedAt || null
    };
  } catch {
    return { ...DEFAULT_CONSENT_STATE };
  }
}

/**
 * Save user privacy choices. Ad personalization/user-data signals remain strictly denied.
 */
export function saveConsentState(
  { analyticsGranted = false } = {},
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const nextState = {
    version: PRIVACY_POLICY_VERSION,
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    updatedAt: new Date().toISOString()
  };

  if (storage) {
    try {
      storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
  }

  syncGoogleConsentMode(nextState);
  return nextState;
}

/**
 * Determine whether the consent banner should prompt the user.
 */
export function shouldShowConsentBanner(consentState) {
  if (!consentState || !consentState.updatedAt) return true;
  return consentState.version !== PRIVACY_POLICY_VERSION;
}

/**
 * Build a sanitized JSON portability export for the active user (2027 DPDP/GDPR right of access).
 */
export function buildUserPrivacyExport({ currentUser = null, requests = [], consentState = null } = {}) {
  let safeProfile = null;
  if (currentUser && typeof currentUser === 'object') {
    const {
      password: _p,
      temporaryPassword: _tp,
      passwordHash: _ph,
      ...rest
    } = currentUser;
    safeProfile = rest;
  }

  const userRequests = safeProfile
    ? requests
        .filter(r => r.submittedByUid === safeProfile.uid || (safeProfile.clubId && r.clubId === safeProfile.clubId))
        .map(({ requestId, title, clubName, venue, requestedDate, startTime, endTime, status, createdAt }) => ({
          requestId,
          title,
          clubName,
          venue,
          requestedDate,
          startTime,
          endTime,
          status,
          createdAt
        }))
    : [];

  return {
    exportedAt: new Date().toISOString(),
    policyVersion: PRIVACY_POLICY_VERSION,
    effectiveDate: PRIVACY_POLICY_EFFECTIVE_DATE,
    consentPreferences: consentState || loadConsentState(),
    userProfile: safeProfile,
    submittedRequests: userRequests
  };
}

/**
 * Clear local portal session, cached records, rate-limit counters, and consent preferences.
 */
export function clearLocalPrivacyData(
  localStore = typeof localStorage !== 'undefined' ? localStorage : null,
  sessionStore = typeof sessionStorage !== 'undefined' ? sessionStorage : null
) {
  const prefixes = ['gei_auth_session', 'gei_prod_', 'gei_privacy_consent', 'gei_rl_'];

  const purgeStore = (store) => {
    if (!store) return;
    try {
      const keysToDelete = [];
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key && prefixes.some(prefix => key.startsWith(prefix))) {
          keysToDelete.push(key);
        }
      }
      keysToDelete.forEach(k => store.removeItem(k));
    } catch {
      // Ignore storage cleanup errors
    }
  };

  purgeStore(localStore);
  purgeStore(sessionStore);
  syncGoogleConsentMode(DEFAULT_CONSENT_STATE);
}
