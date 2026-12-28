import React from 'react';
import { Check } from 'lucide-react';
import type { Collection } from './collections';
import { COLLECTIONS } from './collections';

interface CollectionIntroProps {
  collection: Collection;
  productCount: number;
  onNavigate: (path: string) => void;
}

// Header band for category landing pages (/home-appliances and one page per category group, see collections.ts).
export const CollectionIntro: React.FC<CollectionIntroProps> = ({ collection, productCount, onNavigate }) => {
  const link = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };
  return (
    <section className="border-b border-[#E3E3E3] bg-[#F7F5F0]">
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-10 sm:px-6 lg:px-10 lg:pb-16 lg:pt-14">
        <nav aria-label="Breadcrumb" className="text-[12px] text-[#6B6B6B]">
          <a href="/" onClick={link('/')} className="hover:text-[#0B0B0C]">Home</a>
          <span className="mx-2">/</span>
          <span className="text-[#0B0B0C]">{collection.title}</span>
        </nav>
        <p className="kv-label mt-6 text-[12px] text-[#9B6D16]">{collection.kicker}</p>
        <h1 className="mt-3 max-w-3xl text-[34px] uppercase leading-[1.05] tracking-[0.05em] text-[#0B0B0C] sm:text-[46px]">
          {collection.title}
        </h1>
        <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-[#4B4B4B]">{collection.intro}</p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#0B0B0C]">
          {collection.points.map((pt) => (
            <li key={pt} className="inline-flex items-center gap-2">
              <Check className="h-4 w-4 text-[#C9922B]" strokeWidth={2} />
              {pt}
            </li>
          ))}
          <li className="inline-flex items-center gap-2 text-[#6B6B6B]">{productCount} products</li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-2">
          {COLLECTIONS.filter((c) => c.path !== collection.path).map((c) => (
            <a
              key={c.path}
              href={c.path}
              onClick={link(c.path)}
              className="border border-[#0B0B0C]/20 bg-white px-4 py-2 text-[12px] uppercase tracking-[0.1em] text-[#0B0B0C] transition-colors hover:border-[#0B0B0C]"
            >
              {c.title}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
