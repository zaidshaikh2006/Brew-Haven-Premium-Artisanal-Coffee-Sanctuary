import { useState } from 'react';
import { ChevronDown, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function FeaturedDrinks({ items = [] }) {
  const [openFlavorSlug, setOpenFlavorSlug] = useState(null);
  const { addMenuItem, setCartOpen } = useCart();
  const { showToast } = useToast();

  const featured = items.filter((item) => item.featured);

  const handleAdd = (drink) => {
    if (!drink.available) {
      showToast(`${drink.name} is temporarily sold out.`, 'error');
      return;
    }
    addMenuItem(drink);
    showToast(`Added ${drink.name} to your pickup tray.`);
    setCartOpen(true);
  };

  return (
    <section id="featured" className="py-24 bg-coffee-900 border-y border-coffee-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
              Daily Comforts
            </span>
            <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
              Popular Local Picks
            </h2>
          </div>
          <p className="text-stone-400 max-w-md mt-4 md:mt-0">
            Freshly brewed chai, mild filter coffee, and warm homemade snacks ready for quick pickup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((drink) => {
            const isOpen = openFlavorSlug === drink.slug;
            return (
              <div
                key={drink.slug}
                className="bg-coffee-950 border border-coffee-800 rounded-2xl overflow-hidden premium-border-glow flex flex-col justify-between"
              >
                <div className="relative overflow-hidden group">
                  <img
                    src={drink.image}
                    alt={drink.name}
                    className="w-full h-64 object-cover transform group-hover:scale-105 transition-transform duration-500 bg-coffee-850"
                  />
                  {drink.badge && (
                    <span className="absolute top-4 right-4 bg-primary text-coffee-950 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                      {drink.badge}
                    </span>
                  )}
                  {!drink.available && (
                    <span className="absolute top-4 left-4 bg-red-950/90 border border-red-500/40 text-red-200 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                      Sold Out
                    </span>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-playfair text-2xl font-bold text-stone-100">
                        {drink.name}
                      </h3>
                      <span className="text-primary font-semibold text-lg shrink-0">
                        ${drink.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-sm text-stone-400 mb-6">{drink.desc}</p>
                  </div>

                  <div>
                    <div className="border-t border-coffee-850 pt-4 flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => setOpenFlavorSlug(isOpen ? null : drink.slug)}
                        className="text-xs text-primary hover:text-primary-light flex items-center gap-1"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transform transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                        <span>{isOpen ? 'Hide Taste Notes' : 'View Taste Notes'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!drink.available}
                        onClick={() => handleAdd(drink)}
                        className="px-3.5 py-2 bg-coffee-800 rounded-lg hover:bg-primary hover:text-coffee-950 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 text-xs font-bold text-stone-200"
                        title={`Add ${drink.name} to tray`}
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Add</span>
                      </button>
                    </div>

                    {isOpen && drink.flavorProfile && (
                      <div className="mt-4 p-3.5 bg-coffee-900 border border-coffee-800 rounded-xl">
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] uppercase font-bold text-stone-400">
                          <div className="bg-coffee-950 p-2 rounded">
                            Feel
                            <br />
                            <span className="text-primary">{drink.flavorProfile.body}</span>
                          </div>
                          <div className="bg-coffee-950 p-2 rounded">
                            Sweetness
                            <br />
                            <span className="text-primary">{drink.flavorProfile.sweetness}</span>
                          </div>
                          <div className="bg-coffee-950 p-2 rounded">
                            Note
                            <br />
                            <span className="text-primary">{drink.flavorProfile.acid}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
