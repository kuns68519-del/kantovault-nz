import React from 'react';
import { Gift } from 'lucide-react';
import { CHRISTMAS_OFFER, CHRISTMAS_OFFER_TEXT, isChristmasOfferActive } from './offer';

interface ChristmasBannerProps {
  onNavigate: (path: string) => void;
}

// Promo strip shown on the home and category pages while the Christmas offer runs.
export const ChristmasBanner: React.FC<ChristmasBannerProps> = ({ onNavigate }) => {
  if (!isChristmasOfferActive()) return null;
  return (
    <section className="bg-[#7F1D1D] text-white">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-2 px-4 py-3.5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <p className="flex items-start gap-2.5 text-[13px] leading-snug sm:text-[14px]">
          <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B85B]" strokeWidth={1.75} />
          <span>
            <strong className="uppercase tracking-[0.08em] text-[#E5B85B]">{CHRISTMAS_OFFER.name}</strong>
            <span className="mx-2 text-white/40">·</span>
            {CHRISTMAS_OFFER_TEXT}. Applied automatically at checkout · Ends {CHRISTMAS_OFFER.endLabel}.
          </span>
        </p>
        <a
          href="/terms"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              onNavigate('/terms');
            }
          }}
          className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-white/70 underline underline-offset-2 hover:text-white"
        >
          Offer terms
        </a>
      </div>
    </section>
  );
};
