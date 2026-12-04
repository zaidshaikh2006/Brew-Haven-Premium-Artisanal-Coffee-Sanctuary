import { useState } from 'react';
import { ArrowLeft, ArrowRight, MessageSquarePlus, Star } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ReviewsSection({ reviews = [], onReviewAdded }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [alias, setAlias] = useState('');
  const [roleLabel, setRoleLabel] = useState('Morning Guest');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const safeIdx = reviews.length > 0 ? currentIdx % reviews.length : 0;
  const activeReview = reviews[safeIdx];

  const prev = () => {
    if (reviews.length === 0) return;
    setCurrentIdx((safeIdx - 1 + reviews.length) % reviews.length);
  };

  const next = () => {
    if (reviews.length === 0) return;
    setCurrentIdx((safeIdx + 1) % reviews.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { review } = await api.createReview({ alias, roleLabel, rating, quote });
      onReviewAdded?.(review);
      setCurrentIdx(0);
      setAlias('');
      setQuote('');
      setShowForm(false);
      showToast('Thank you! Your guest note has been posted.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-24 bg-coffee-900 border-y border-coffee-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
            The Community Voice
          </span>
          <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
            Sanctuary Reviews
          </h2>
        </div>

        <div className="max-w-4xl mx-auto px-4">
          {activeReview ? (
            <div className="bg-coffee-950/60 border border-coffee-800 rounded-2xl p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left min-h-[190px]">
              <div className="w-16 h-16 rounded-full bg-primary/15 border-2 border-primary/40 shrink-0 flex items-center justify-center font-playfair text-2xl font-bold text-primary">
                {activeReview.alias.slice(0, 2).toUpperCase()}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-primary mb-2">
                  {Array.from({ length: activeReview.rating || 5 }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="font-playfair text-lg sm:text-xl italic text-stone-200 leading-relaxed font-light">
                  “{activeReview.quote}”
                </p>
                <div className="mt-4">
                  <h5 className="text-sm font-bold text-stone-100">{activeReview.alias}</h5>
                  <p className="text-xs text-stone-400">{activeReview.roleLabel}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center text-stone-500 text-sm">No reviews yet.</p>
          )}

          <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="px-4 py-2 rounded-xl border border-primary/40 hover:border-primary text-primary text-xs font-bold flex items-center gap-2 transition"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>{showForm ? 'Close Review Form' : 'Leave Anonymous Note'}</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                className="p-2.5 bg-coffee-950 hover:bg-primary hover:text-coffee-950 border border-coffee-800 rounded-full transition text-primary"
                aria-label="Previous Review"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-xs text-stone-400">
                {reviews.length > 0 ? `${safeIdx + 1} / ${reviews.length}` : '0 / 0'}
              </span>
              <button
                type="button"
                onClick={next}
                className="p-2.5 bg-coffee-950 hover:bg-primary hover:text-coffee-950 border border-coffee-800 rounded-full transition text-primary"
                aria-label="Next Review"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="mt-6 bg-coffee-950 border border-coffee-800 rounded-2xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Display Alias (No real name needed)
                  </label>
                  <input
                    type="text"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    placeholder="e.g., Espresso Fan"
                    maxLength={40}
                    className="w-full bg-coffee-900 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Visit Style
                  </label>
                  <select
                    value={roleLabel}
                    onChange={(e) => setRoleLabel(e.target.value)}
                    className="w-full bg-coffee-900 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  >
                    <option value="Morning Guest">Morning Guest</option>
                    <option value="Workspace Visitor">Workspace Visitor</option>
                    <option value="Takeaway Regular">Takeaway Regular</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Rating
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full bg-coffee-900 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={400}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Share how your drink or workspace experience felt..."
                  className="w-full bg-coffee-900 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-light text-coffee-950 font-bold text-xs uppercase tracking-wider transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Post Guest Review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
