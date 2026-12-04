import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/constants';

export default function FaqSection() {
  const [activeId, setActiveId] = useState(1);

  return (
    <section id="faqs" className="py-24 bg-coffee-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            Inquiries
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            Frequently Asked
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {FAQS.map((item) => {
            const isOpen = activeId === item.id;
            return (
              <div
                key={item.id}
                className="bg-coffee-900 border border-coffee-800 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? null : item.id)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="font-playfair text-base sm:text-lg font-bold text-stone-200">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transform transition-transform ${
                      isOpen ? 'rotate-180 text-primary' : 'text-stone-400'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-3 text-sm text-stone-400 leading-relaxed border-t border-coffee-850">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
