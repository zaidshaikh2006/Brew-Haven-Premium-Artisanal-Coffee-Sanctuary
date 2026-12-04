import { useMemo, useState } from 'react';
import { CupSoda, ShoppingBag } from 'lucide-react';
import {
  BREW_BEANS,
  BREW_MILKS,
  BREW_SIZES,
  BREW_SWEETENERS,
} from '../data/constants';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const STRENGTH_LABELS = {
  1: 'Mild',
  2: 'Balanced',
  3: 'Strong',
};

export default function BrewBuilder() {
  const [size, setSize] = useState('Medium');
  const [bean, setBean] = useState(BREW_BEANS[0].value);
  const [milk, setMilk] = useState('Regular Milk');
  const [sweetener, setSweetener] = useState('No Sugar');
  const [strength, setStrength] = useState(2);

  const { addCustomBrew, setCartOpen } = useCart();
  const { showToast } = useToast();

  const price = useMemo(() => {
    let base = 2.5;
    const sizeObj = BREW_SIZES.find((s) => s.id === size);
    if (sizeObj) base += sizeObj.extra;
    if (milk === 'Oat Milk' || milk === 'Almond Milk') base += 0.5;
    if (sweetener !== 'No Sugar') base += 0.25;
    if (strength === 3) base += 0.25;
    return Number(Math.max(2.0, base).toFixed(2));
  }, [size, milk, sweetener, strength]);

  const handleAddToTray = () => {
    addCustomBrew({ size, bean, milk, sweetener, strength }, price);
    showToast(`Added Custom ${size} ${bean.split(' (')[0]} ($${price.toFixed(2)}) to tray.`);
    setCartOpen(true);
  };

  return (
    <section id="custom-brew" className="py-24 bg-coffee-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-coffee-900/40 via-transparent to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            Easy Customization
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            Customize Your Daily Cup
          </h2>
          <p className="text-stone-400 mt-4">
            Pick your cup size, local tea or filter coffee base, milk option, and natural sweetener like jaggery or honey.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-coffee-900 border border-coffee-800 p-6 sm:p-8 rounded-2xl flex flex-col justify-between space-y-7">
            <div>
              <label className="block text-sm font-semibold text-stone-300 uppercase tracking-wider mb-3">
                1. Select Cup Size
              </label>
              <div className="grid grid-cols-3 gap-3">
                {BREW_SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSize(s.id)}
                    className={`py-3 px-3 border rounded-xl font-medium text-sm transition flex flex-col items-center gap-1.5 ${
                      size === s.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-coffee-700 hover:border-coffee-600 bg-coffee-950 text-stone-400'
                    }`}
                  >
                    <CupSoda className="h-5 w-5" />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-300 uppercase tracking-wider mb-3">
                2. Local Drink Base
              </label>
              <div className="space-y-2">
                {BREW_BEANS.map((b) => (
                  <label
                    key={b.value}
                    className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition border ${
                      bean === b.value
                        ? 'bg-coffee-950 border-primary/60'
                        : 'bg-coffee-950 hover:bg-coffee-950/80 border-coffee-850'
                    }`}
                  >
                    <input
                      type="radio"
                      name="bean"
                      value={b.value}
                      checked={bean === b.value}
                      onChange={() => setBean(b.value)}
                      className="accent-primary h-4 w-4"
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-stone-200">{b.title}</p>
                      <p className="text-xs text-stone-400">{b.notes}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-300 uppercase tracking-wider mb-3">
                3. Milk Choice
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BREW_MILKS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMilk(item)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold text-center transition border ${
                      milk === item
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-coffee-700 bg-coffee-950 text-stone-400 hover:border-coffee-600'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-300 uppercase tracking-wider mb-3">
                4. Natural Sweetener
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {BREW_SWEETENERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSweetener(item)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold text-center transition border ${
                      sweetener === item
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-coffee-700 bg-coffee-950 text-stone-400 hover:border-coffee-600'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-semibold text-stone-300 uppercase tracking-wider">
                  5. Brew Strength
                </label>
                <span className="text-primary font-bold text-sm">
                  {STRENGTH_LABELS[strength]}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
                className="w-full accent-primary bg-coffee-950 rounded-lg cursor-pointer h-2.5"
              />
              <div className="flex justify-between text-[10px] text-stone-500 font-bold px-1 mt-1">
                <span>MILD</span>
                <span>BALANCED</span>
                <span>STRONG</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-b from-coffee-900 to-coffee-800 border border-primary/20 rounded-2xl p-6 sm:p-8 flex flex-col justify-between premium-glow relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />

            <div>
              <div className="flex flex-col items-center py-6">
                <div className="relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-1.5 opacity-60">
                    <span className="w-1.5 h-6 bg-primary/50 rounded-full animate-float" />
                    <span
                      className="w-1.5 h-8 bg-primary/70 rounded-full animate-float"
                      style={{ animationDelay: '0.3s' }}
                    />
                    <span
                      className="w-1.5 h-6 bg-primary/50 rounded-full animate-float"
                      style={{ animationDelay: '0.6s' }}
                    />
                  </div>
                  <div className="w-24 h-20 border-4 border-primary rounded-b-3xl relative mt-4">
                    <div className="absolute right-[-18px] top-3 w-5 h-10 border-4 border-l-0 border-primary rounded-r-full" />
                    <div
                      style={{ height: `${Math.min(strength * 28, 88)}%` }}
                      className="absolute bottom-1.5 left-1 right-1 bg-gradient-to-t from-amber-950 to-[#6E543D] rounded-b-2xl transition-all duration-500"
                    />
                  </div>
                </div>
                <p className="text-xs text-primary font-bold uppercase tracking-widest mt-6">
                  Your Custom Cup Preview
                </p>
              </div>

              <hr className="border-coffee-700/60 my-5" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-400">Cup Size:</span>
                  <span className="font-bold text-stone-200">{size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Drink Base:</span>
                  <span className="font-bold text-stone-200">{bean.split(' (')[0]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Milk Choice:</span>
                  <span className="font-bold text-stone-200">{milk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Sweetener:</span>
                  <span className="font-bold text-stone-200">{sweetener}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Strength:</span>
                  <span className="font-bold text-stone-200">{STRENGTH_LABELS[strength]}</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-baseline justify-between bg-coffee-950/80 p-4 rounded-xl border border-coffee-700 mb-5">
                <span className="text-xs text-stone-400 uppercase tracking-widest font-semibold">
                  Unit Price
                </span>
                <span className="font-playfair text-3xl font-extrabold text-primary">
                  ${price.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddToTray}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-primary-dark hover:from-primary-light hover:to-primary text-coffee-950 font-extrabold text-sm tracking-widest uppercase transition-all duration-300 shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add Drink to Tray</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
