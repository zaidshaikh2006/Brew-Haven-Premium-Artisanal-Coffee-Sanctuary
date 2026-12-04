import { Sparkles, ArrowRight, Calendar, Bean, Flame, Award, Wifi } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Hero({ onOpenReserve }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleBookClick = () => {
    if (!isAuthenticated) {
      showToast('Please log in to book a table.', 'error');
      navigate('/login');
      return;
    }
    onOpenReserve();
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 overflow-hidden bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-coffee-850 via-coffee-950 to-coffee-950">
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-primary/5 rounded-full filter blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-primary/10 rounded-full filter blur-[120px] animate-pulse-slow" />

      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay"
        style={{ backgroundImage: "url('/images/food/cappuccino.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-coffee-950 via-coffee-950/70 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 z-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-coffee-900/80 backdrop-blur border border-primary/20 rounded-full mb-6">
          <Sparkles className="h-4 w-4 text-primary animate-spin-slow" />
          <span className="text-xs uppercase tracking-[0.2em] text-primary-light font-bold">
            Roast &amp; Hearth &bull; Artisan Coffee &amp; Fresh Kitchen
          </span>
        </div>

        <h1 className="font-playfair text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight max-w-5xl mx-auto text-stone-50">
          Warm Espresso,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">
            Masala Chai &amp; Artisan Bites
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-stone-300 max-w-2xl mx-auto font-light leading-relaxed">
          Experience handcrafted cappuccinos, chilled cold coffee, stone-baked pizza, fresh sandwiches, and wholesome snacks. Register once for instant table booking and live order tracking.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="#menu"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-base tracking-wider transition-all duration-300 transform hover:-translate-y-0.5 shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
          >
            <span>Explore Our Menu</span>
            <ArrowRight className="h-5 w-5" />
          </a>
          <button
            onClick={handleBookClick}
            className="w-full sm:w-auto px-8 py-4 rounded-full border border-primary/40 hover:border-primary text-stone-100 hover:text-white bg-coffee-900/50 hover:bg-primary/10 font-bold text-base tracking-wider transition-all duration-300 transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <Calendar className="h-5 w-5 text-primary" />
            <span>Reserve a Table</span>
          </button>
        </div>

        <div className="mt-16 sm:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto text-left border-t border-coffee-800/60 pt-10">
          <div className="flex items-start gap-3">
            <Bean className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-playfair text-lg font-bold text-stone-200">Verified Recipes</h4>
              <p className="text-xs text-stone-400 mt-1">Fresh beans, whole spices, and clean kitchen prep.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Flame className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-playfair text-lg font-bold text-stone-200">Made Fresh Daily</h4>
              <p className="text-xs text-stone-400 mt-1">Flatbreads, poha, croissants, and warm brownies.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Award className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-playfair text-lg font-bold text-stone-200">Zero Double-Booking</h4>
              <p className="text-xs text-stone-400 mt-1">Live table conflict prevention for every time slot.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Wifi className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="font-playfair text-lg font-bold text-stone-200">Calm Seating</h4>
              <p className="text-xs text-stone-400 mt-1">6 curated tables with fast Wi-Fi and power outlets.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
