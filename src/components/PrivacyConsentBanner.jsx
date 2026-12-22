import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { saveConsentState } from '../utils/privacy';

export default function PrivacyConsentBanner({ isVisible, onConsentSaved, onOpenPrivacyModal }) {
  if (!isVisible) return null;

  const handleAcceptEssential = () => {
    const next = saveConsentState({ analyticsGranted: false });
    onConsentSaved(next);
  };

  const handleAcceptAll = () => {
    const next = saveConsentState({ analyticsGranted: true });
    onConsentSaved(next);
  };

  return (
    <aside
      aria-label="Privacy and Consent Notice"
      className="fixed bottom-16 md:bottom-4 left-3 right-3 md:left-auto md:right-4 md:max-w-md z-40 bg-slate-950/95 text-white border border-amber-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-2">
          <div className="font-bold text-amber-200">
            2027 Privacy & Google Consent Notice
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            This portal uses essential storage for secure login and Firebase schedule sync. Ad tracking and third-party
            profiling are permanently disabled (Consent Mode v2 defaults denied).
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleAcceptEssential}
              className="px-3 py-1.5 rounded-lg bg-white text-slate-950 hover:bg-slate-100 font-bold text-[11px] transition-colors"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white font-bold text-[11px] transition-colors"
            >
              Allow Diagnostics
            </button>
            <button
              type="button"
              onClick={onOpenPrivacyModal}
              className="px-2 py-1.5 text-[11px] text-amber-300 hover:text-amber-200 font-semibold underline"
            >
              Privacy Policy (2027)
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
