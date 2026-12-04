import { useMemo, useState } from 'react';
import { Compass, Plus, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'hot-drinks', label: 'Hot Drinks' },
  { id: 'cold-drinks', label: 'Cold Drinks' },
  { id: 'savory', label: 'Pizza & Savory' },
  { id: 'bakery', label: 'Pastries & Desserts' },
];

const DIETARY_FILTERS = [
  { id: 'all', label: 'Any Dietary' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'dairy-free', label: 'Dairy-Free' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'caffeine-free', label: 'Caffeine-Free' },
];

export default function MenuSection({ items = [], loading = false }) {
  const [currentTab, setCurrentTab] = useState('all');
  const [dietary, setDietary] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { items: cartItems, addMenuItem } = useCart();
  const { showToast } = useToast();

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchTab = currentTab === 'all' || item.category === currentTab;
      const matchDiet =
        dietary === 'all' || (Array.isArray(item.dietary) && item.dietary.includes(dietary));
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);
      return matchTab && matchDiet && matchSearch;
    });
  }, [items, currentTab, dietary, searchQuery]);

  const getQtyInCart = (slug) => {
    const found = cartItems.find((i) => !i.isCustomBrew && i.slug === slug);
    return found ? found.quantity : 0;
  };

  const handleAdd = (item) => {
    if (!item.available) {
      showToast(`${item.name} is currently unavailable.`, 'error');
      return;
    }
    addMenuItem(item);
    showToast(`Added ${item.name} to your pickup tray.`);
  };

  const categoryLabel = (cat) => {
    if (cat === 'hot-drinks') return 'Hot Drink';
    if (cat === 'cold-drinks') return 'Cold Drink';
    if (cat === 'savory') return 'Pizza & Savory';
    return 'Bakery & Dessert';
  };

  return (
    <section id="menu" className="py-24 bg-coffee-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            Roast &amp; Hearth Menu
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            The Complete Collection
          </h2>
          <p className="text-stone-400 mt-4">
            Every dish displays its exact verified photo. Filter by category or dietary preference and add directly to your tray.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-10 pb-8 border-b border-coffee-800">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
            <div className="flex flex-wrap gap-1.5 p-1.5 bg-coffee-900 border border-coffee-800 rounded-2xl w-full lg:w-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCurrentTab(cat.id)}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition-all duration-200 ${
                    currentTab === cat.id
                      ? 'bg-primary text-coffee-950 font-bold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cappuccino, pizza, sandwich..."
                className="w-full pl-10 pr-4 py-3 bg-coffee-900 border border-coffee-800 rounded-xl text-stone-200 text-sm placeholder-stone-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-500" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-widest text-stone-500 font-bold mr-1">
              Dietary:
            </span>
            {DIETARY_FILTERS.map((df) => (
              <button
                key={df.id}
                type="button"
                onClick={() => setDietary(df.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  dietary === df.id
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-coffee-800 bg-coffee-900/70 text-stone-400 hover:text-stone-200'
                }`}
              >
                {df.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-stone-400 text-sm">Loading live menu...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredItems.map((item) => {
              const qty = getQtyInCart(item.slug);
              return (
                <div
                  key={item.slug}
                  className="flex items-start gap-4 group p-4 bg-coffee-900/40 hover:bg-coffee-900/80 rounded-2xl border border-coffee-850 hover:border-primary/40 transition-all duration-300"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-coffee-800 bg-coffee-850"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-playfair text-lg font-bold text-stone-100 group-hover:text-primary transition-colors truncate">
                        {item.name}
                      </h4>
                      <span className="font-bold text-primary shrink-0">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 items-center mt-2.5">
                      {!item.available && (
                        <span className="text-[9px] uppercase tracking-widest bg-red-950/80 text-red-200 border border-red-500/30 font-bold px-2 py-0.5 rounded">
                          Unavailable
                        </span>
                      )}
                      {item.popular && (
                        <span className="text-[9px] uppercase tracking-widest bg-primary/10 text-primary border border-primary/20 font-bold px-2 py-0.5 rounded">
                          Popular
                        </span>
                      )}
                      <span className="text-[9px] uppercase tracking-widest bg-coffee-800 text-stone-400 font-bold px-2 py-0.5 rounded">
                        {categoryLabel(item.category)}
                      </span>
                      {(item.dietary || []).map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] uppercase tracking-widest bg-coffee-950 text-stone-400 border border-coffee-800 font-semibold px-2 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!item.available}
                    onClick={() => handleAdd(item)}
                    className="shrink-0 px-3 py-2.5 bg-coffee-950 hover:bg-primary hover:text-coffee-950 disabled:opacity-40 disabled:cursor-not-allowed border border-coffee-800 hover:border-primary text-primary rounded-xl transition-all duration-300 shadow-sm flex items-center gap-1 text-xs font-bold self-center"
                    aria-label={`Add ${item.name} to tray`}
                  >
                    <Plus className="h-4 w-4" />
                    {qty > 0 && <span>({qty})</span>}
                  </button>
                </div>
              );
            })}

            {filteredItems.length === 0 && (
              <div className="col-span-full py-16 text-center border border-dashed border-coffee-800 rounded-2xl">
                <Compass className="h-10 w-10 text-stone-600 mx-auto mb-3" />
                <h4 className="font-playfair text-xl font-bold text-stone-300">
                  No Matching Items
                </h4>
                <p className="text-sm text-stone-500 mt-1">
                  Try clearing the search box or switching dietary and category filters.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
