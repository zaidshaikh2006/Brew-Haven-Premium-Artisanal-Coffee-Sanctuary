import { useState } from 'react';
import { Clock, Coffee, MapPin, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ContactSection() {
  const [alias, setAlias] = useState('');
  const [subject, setSubject] = useState('Feedback');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastRef, setLastRef] = useState('');

  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createInquiry({ alias, subject, message });
      setLastRef(res.referenceCode);
      setAlias('');
      setMessage('');
      showToast(`Note received! Reference: ${res.referenceCode}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section id="contact" className="py-24 bg-coffee-900 border-t border-coffee-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
                  Visit Roast &amp; Hearth
                </span>
                <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3 mb-6">
                  Connect With Our Café
                </h2>
                <p className="text-stone-400 leading-relaxed font-light mb-8">
                  Have feedback on a drink, catering inquiry, or seating request? Send us a quick message below.
                </p>

                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-coffee-950 border border-coffee-800 rounded-xl">
                    <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-stone-200 text-sm">Roast &amp; Hearth Location</h4>
                      <p className="text-xs text-stone-400 mt-1">
                        Roastery Lane &bull; Artisan Pickup Counter &amp; 6 Seated Tables
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-coffee-950 border border-coffee-800 rounded-xl">
                    <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-stone-200 text-sm">Protected Customer Accounts</h4>
                      <p className="text-xs text-stone-400 mt-1">
                        Private order and booking history with zero cross-user data leaks.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-coffee-950 border border-coffee-800 p-6 sm:p-8 rounded-2xl premium-glow">
              <h3 className="font-playfair text-2xl font-bold text-stone-100 mb-2">
                Send Us a Note
              </h3>
              <p className="text-xs text-stone-400 mb-6">
                You’ll receive a reference ID upon submission.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-2">
                      Your Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                      maxLength={40}
                      placeholder="Guest"
                      className="w-full bg-coffee-900 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-2">
                      Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-coffee-900 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none transition"
                    >
                      <option value="Feedback">General Feedback</option>
                      <option value="Catering">Event / Group Orders</option>
                      <option value="Roastery Question">Menu Question</option>
                      <option value="Accessibility">Accessibility Request</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-2">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={5}
                    maxLength={600}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can improve your visit..."
                    className="w-full bg-coffee-900 border border-coffee-800 focus:border-primary rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl bg-primary text-coffee-950 font-bold text-sm tracking-wider uppercase hover:bg-primary-light transition shadow-lg shadow-primary/10 disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Note'}
                </button>

                {lastRef && (
                  <p className="text-xs text-primary font-semibold text-center pt-1">
                    Note saved with reference code: {lastRef}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-coffee-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 bg-coffee-900 border border-coffee-800 rounded-2xl p-6 sm:p-8">
              <h3 className="font-playfair text-2xl font-bold text-stone-100 mb-6 flex items-center gap-2">
                <Clock className="text-primary h-6 w-6" />
                <span>Operating Schedule</span>
              </h3>
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between pb-2 border-b border-coffee-850">
                  <span className="text-stone-400 font-medium">Monday - Thursday</span>
                  <span className="text-stone-200 font-bold">8:00 AM - 9:00 PM</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-coffee-850">
                  <span className="text-stone-400 font-medium">Friday</span>
                  <span className="text-stone-200 font-bold">8:00 AM - 10:00 PM</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-coffee-850">
                  <span className="text-stone-400 font-medium">Saturday</span>
                  <span className="text-stone-200 font-bold">9:00 AM - 10:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400 font-medium">Sunday</span>
                  <span className="text-primary font-bold">9:00 AM - 8:00 PM</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-gradient-to-br from-coffee-900 to-coffee-850 border border-coffee-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[260px]">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                  <Coffee className="h-3.5 w-3.5" /> 6 Bookable Café Tables
                </span>
                <h3 className="font-playfair text-2xl font-bold text-stone-100 mb-3">
                  Conflict-Free Table Reservations
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Every table (T1–T6) is tracked in real time so two guests can never accidentally reserve the same table at an overlapping time.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-coffee-800 flex flex-wrap gap-3 text-xs text-stone-300">
                <span className="px-3 py-1.5 rounded-lg bg-coffee-950 border border-coffee-800">
                  T1 &amp; T2 (2-Seat)
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-coffee-950 border border-coffee-800">
                  T3 &amp; T4 (4-Seat)
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-coffee-950 border border-coffee-800">
                  T5 (6-Seat) &amp; T6 (1-Seat)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
