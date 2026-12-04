import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function OffersSection({ promos = [] }) {
  const [copiedCode, setCopiedCode] = useState('');
  const { setPromoCodeInput, setCartOpen } = useCart();
  const { showToast } = useToast();

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`Code ${code} copied!`);
      setTimeout(() => setCopiedCode(''), 2500);
    } catch {
      showToast(`Use code ${code} inside your pickup tray.`);
    }
  };

  const handleApplyToTray = (code) => {
    setPromoCodeInput(code);
    setCartOpen(true);
    showToast(`Promo ${code} staged in your pickup tray!`);
  };

  return (
    <section id="offers" className="py-24 bg-coffee-900 border-y border-coffee-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            Exclusive Benefits
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            Seasonal Offers
          </h2>
          <p className="text-stone-400 mt-4">
            Copy a code or apply it directly to your pickup tray in one click—verified automatically by the server.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {promos.map((offer) => (
            <div
              key={offer.code}
              className="bg-gradient-to-br from-coffee-800 to-coffee-950 border border-primary/20 hover:border-primary/50 rounded-2xl p-6 sm:p-8 flex flex-col justify-between premium-glow relative overflow-hidden"
            >
              <div className="absolute -bottom-8 -right-6 font-playfair text-8xl font-extrabold select-none opacity-5 pointer-events-none">
                {offer.discountType === 'percent' ? `${offer.discountValue}%` : 'FREE'}
              </div>

              <div>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <span className="px-3 py-1 bg-primary/15 text-primary border border-primary/30 rounded-full text-xs uppercase tracking-widest font-bold">
                    {offer.badge}
                  </span>
                  <span className="text-xs text-stone-400 font-semibold uppercase tracking-wider">
                    {offer.expiresLabel}
                  </span>
                </div>
                <h3 className="font-playfair text-2xl sm:text-3xl font-bold text-stone-100 mb-2">
                  {offer.title}
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed mb-6">
                  {offer.description}
                </p>
              </div>

              <div className="bg-coffee-950 p-4 rounded-xl border border-coffee-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">
                    Promo Code
                  </p>
                  <span className="text-sm font-bold text-stone-200 tracking-wider">
                    {offer.code}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(offer.code)}
                    className="px-3 py-2 bg-coffee-850 hover:bg-coffee-700 text-stone-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                  >
                    {copiedCode === offer.code ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedCode === offer.code ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyToTray(offer.code)}
                    className="px-3.5 py-2 bg-primary hover:bg-primary-light text-coffee-950 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Apply to Tray</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
