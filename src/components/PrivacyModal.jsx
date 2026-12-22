import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  ExternalLink,
  Download,
  Trash2,
  Lock,
  Bot,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  PRIVACY_POLICY_VERSION,
  PRIVACY_POLICY_EFFECTIVE_DATE,
  saveConsentState,
  buildUserPrivacyExport,
  clearLocalPrivacyData
} from '../utils/privacy';

export default function PrivacyModal({ isOpen, onClose, consentState, onConsentUpdated }) {
  const { currentUser, logout } = useAuth();
  const { requests } = useData();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    consentState?.analytics_storage === 'granted'
  );
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const handleSavePreferences = () => {
    const next = saveConsentState({ analyticsGranted: analyticsEnabled });
    onConsentUpdated?.(next);
    setStatusMessage('Consent Mode v2 preferences saved and applied.');
  };

  const handleExportData = () => {
    const payload = buildUserPrivacyExport({ currentUser, requests, consentState });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gei-privacy-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage('Sanitized JSON data export downloaded.');
  };

  const handleClearLocalData = () => {
    if (!window.confirm('Clear all local session tokens, offline schedule cache, and consent settings from this browser?')) {
      return;
    }
    clearLocalPrivacyData();
    logout?.();
    const reset = saveConsentState({ analyticsGranted: false });
    setAnalyticsEnabled(false);
    onConsentUpdated?.(reset);
    setStatusMessage('Local browser storage and session data cleared.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
        className="bg-white rounded-2xl max-w-2xl w-full my-auto max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Privacy Policy dialog"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3 pr-10">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="privacy-modal-title" className="text-lg font-extrabold text-slate-900">
                Privacy Policy & Google 2027 Compliance
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold uppercase">
                v{PRIVACY_POLICY_VERSION} • {PRIVACY_POLICY_EFFECTIVE_DATE}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Aligned with Google 2026–2027 Privacy Updates, Consent Mode v2, AI Tool Retention Limits & DPDP/GDPR.
            </p>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-4 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="mt-5 space-y-4 text-xs text-slate-700">
          {/* Google Services & Partner Disclosure */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-red-700" />
              Google & Firebase Data Disclosure
            </h3>
            <p>
              This portal uses <strong>Firebase Hosting</strong>, <strong>Cloud Firestore</strong> (with multi-tab local offline cache),
              and <strong>Google Fonts</strong>. We do <strong>not</strong> use Google Ads, AdSense, remarketing, or Chrome Topics profiling.
              Passwords are protected client-side with PBKDF2-HMAC-SHA256 (100,000 iterations) and never stored in plaintext.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-red-700 hover:text-red-800 font-bold underline"
              >
                How Google uses data on partner sites
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="./privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-900 font-bold underline"
              >
                Open Public Standalone Policy URL (/privacy.html)
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* 2027 AI & Connected Apps Boundary */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-amber-700" />
              AI Tools, MCP & Connected Data Boundary (2027)
            </h3>
            <p>
              Machine-readable discovery endpoints (<code>llms.txt</code>, <code>ai-catalog.json</code>, <code>mcp.json</code>) expose
              only confirmed public campus schedule metadata. Private user identities, institutional emails, phone numbers, and
              internal notes are strictly shielded, excluded from AI model training, never retained beyond 30 days by connected tools,
              and never shared for personalized advertising.
            </p>
          </div>

          {/* Google Consent Mode v2 Controls */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-red-700" />
              Google Consent Mode v2 Preferences
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <div className="font-bold text-emerald-900">Essential & Security Storage</div>
                <div className="text-[11px] text-emerald-800 mt-0.5">
                  <code>functionality_storage</code> & <code>security_storage</code>: <strong>Always Granted</strong> (auth & rate-limiting).
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200">
                <div className="font-bold text-slate-800">Advertising & User Profiling</div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  <code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code>: <strong>Permanently Denied</strong>.
                </div>
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <div className="font-bold text-slate-900">Optional Performance Diagnostics (<code>analytics_storage</code>)</div>
                <div className="text-[11px] text-slate-600">
                  Default is <strong>Denied</strong>. Enable only if you consent to local diagnostic timing metrics.
                </div>
              </div>
              <input
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                className="w-4 h-4 accent-red-700 shrink-0"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSavePreferences}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white font-bold text-xs shadow-sm"
              >
                Save Consent Preferences
              </button>
            </div>
          </div>

          {/* Data Rights: Export & Clear */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export My Data (JSON)
              </button>
              <button
                type="button"
                onClick={handleClearLocalData}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Local Data
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
