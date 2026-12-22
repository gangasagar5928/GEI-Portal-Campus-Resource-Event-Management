import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRIVACY_POLICY_VERSION,
  DEFAULT_CONSENT_STATE,
  loadConsentState,
  saveConsentState,
  shouldShowConsentBanner,
  buildUserPrivacyExport,
  clearLocalPrivacyData
} from '../src/utils/privacy.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    key: (i) => Array.from(map.keys())[i] ?? null,
    get length() {
      return map.size;
    }
  };
}

describe('Google Consent Mode v2 & 2027 Privacy Preferences', () => {
  it('defaults non-essential analytics and all ad signals to denied', () => {
    const store = createMemoryStorage();
    const state = loadConsentState(store);

    assert.equal(state.version, PRIVACY_POLICY_VERSION);
    assert.equal(state.analytics_storage, 'denied');
    assert.equal(state.ad_storage, 'denied');
    assert.equal(state.ad_user_data, 'denied');
    assert.equal(state.ad_personalization, 'denied');
    assert.equal(state.functionality_storage, 'granted');
    assert.equal(state.security_storage, 'granted');
    assert.equal(shouldShowConsentBanner(state), true);
  });

  it('persists analytics opt-in while keeping ad signals permanently denied', () => {
    const store = createMemoryStorage();
    const saved = saveConsentState({ analyticsGranted: true }, store);

    assert.equal(saved.analytics_storage, 'granted');
    assert.equal(saved.ad_storage, 'denied');
    assert.equal(saved.ad_user_data, 'denied');
    assert.equal(saved.ad_personalization, 'denied');
    assert.ok(saved.updatedAt);
    assert.equal(shouldShowConsentBanner(saved), false);

    const reloaded = loadConsentState(store);
    assert.equal(reloaded.analytics_storage, 'granted');
    assert.equal(reloaded.version, PRIVACY_POLICY_VERSION);
  });

  it('re-prompts banner if stored consent is from an older policy version', () => {
    assert.equal(shouldShowConsentBanner({ version: '2026.1', updatedAt: '2026-10-01T00:00:00.000Z' }), true);
    assert.equal(shouldShowConsentBanner(DEFAULT_CONSENT_STATE), true);
  });
});

describe('2027 User Privacy Export & Local Erasure', () => {
  it('strips password hashes and sensitive fields from exported user JSON', () => {
    const exported = buildUserPrivacyExport({
      currentUser: {
        uid: 'u-1',
        name: 'Club Lead',
        institutionalEmail: 'club@example.com',
        role: 'CLUB_HEAD',
        clubId: 'apex',
        passwordHash: 'v1:salt:secret',
        password: 'plain',
        temporaryPassword: 'temp'
      },
      requests: [
        {
          requestId: 'req-1',
          submittedByUid: 'u-1',
          clubId: 'apex',
          clubName: 'Apex',
          title: 'Tech Talk',
          venue: 'Main Auditorium',
          requestedDate: '2027-01-15',
          startTime: '10:00',
          endTime: '12:00',
          status: 'Approved',
          createdAt: '2026-12-22T00:00:00Z'
        },
        {
          requestId: 'req-2',
          submittedByUid: 'other-user',
          clubId: 'other',
          title: 'Private Event'
        }
      ],
      consentState: DEFAULT_CONSENT_STATE
    });

    assert.equal(exported.policyVersion, '2027.1');
    assert.equal(exported.userProfile.passwordHash, undefined);
    assert.equal(exported.userProfile.password, undefined);
    assert.equal(exported.userProfile.temporaryPassword, undefined);
    assert.equal(exported.submittedRequests.length, 1);
    assert.equal(exported.submittedRequests[0].requestId, 'req-1');
  });

  it('clears all portal storage keys without touching unrelated origin keys', () => {
    const localStore = createMemoryStorage();
    const sessionStore = createMemoryStorage();

    localStore.setItem('gei_auth_session_v2', '{}');
    localStore.setItem('gei_prod_v2_requests', '[]');
    localStore.setItem('gei_privacy_consent_v2027', '{}');
    localStore.setItem('unrelated_key', 'keep');
    sessionStore.setItem('gei_rl_admin', '{}');

    clearLocalPrivacyData(localStore, sessionStore);

    assert.equal(localStore.getItem('gei_auth_session_v2'), null);
    assert.equal(localStore.getItem('gei_prod_v2_requests'), null);
    assert.equal(localStore.getItem('gei_privacy_consent_v2027'), null);
    assert.equal(sessionStore.getItem('gei_rl_admin'), null);
    assert.equal(localStore.getItem('unrelated_key'), 'keep');
  });
});
