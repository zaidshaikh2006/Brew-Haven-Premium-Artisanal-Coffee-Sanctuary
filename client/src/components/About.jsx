import { Hourglass } from 'lucide-react';

export default function About() {
  return (
    <section id="about" className="py-24 bg-coffee-900 border-y border-coffee-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="absolute -top-4 -left-4 w-2/3 h-full border-2 border-primary/20 rounded-2xl -z-10" />
            <img
              src="/images/food/masala-chai.jpg"
              alt="Roast & Hearth Craft Kitchen"
              className="rounded-2xl shadow-2xl premium-glow object-cover w-full h-[420px] bg-coffee-850"
            />
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-6 bg-coffee-800 border border-primary/30 p-5 rounded-2xl flex items-center gap-4 max-w-xs shadow-2xl">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Hourglass className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">Crafted Fresh</p>
                <h5 className="text-base font-bold text-stone-200 mt-0.5">Roast &amp; Hearth Kitchen</h5>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">Our Story</span>
            <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3 leading-tight">
              Where Roasted Espresso Meets Comfort Kitchen
            </h2>
            <p className="mt-6 text-stone-300 leading-relaxed font-light">
              Roast &amp; Hearth brings together classic café craft and comforting homemade flavors—velvety cappuccinos, chilled cold coffee, ginger-cardamom masala chai, stone-baked pizza, grilled sandwiches, poha, croissants, and warm brownies.
            </p>
            <p className="mt-4 text-stone-300 leading-relaxed font-light">
              Create an account once to get your unique username, track all your orders and table bookings in real time, and reserve tables with guaranteed conflict-free scheduling.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-coffee-850 pt-8">
              <div>
                <span className="font-playfair text-3xl sm:text-4xl font-bold text-primary">6</span>
                <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Reserved Tables</p>
              </div>
              <div>
                <span className="font-playfair text-3xl sm:text-4xl font-bold text-primary">12+</span>
                <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Matched Dishes</p>
              </div>
              <div>
                <span className="font-playfair text-3xl sm:text-4xl font-bold text-primary">24/7</span>
                <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Live Tracking</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
