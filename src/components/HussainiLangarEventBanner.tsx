import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, Landmark, MapPin, ShieldCheck, Users } from 'lucide-react';

export const HussainiLangarEventBanner: React.FC = () => {
  return (
    <section
      id="hussaini-langar-event"
      className="relative py-24 lg:py-28 bg-brand-black overflow-hidden pointer-events-auto border-t border-brand-gold/10"
    >
      {/* Signature Maulai Growh Foundation diamond top divider */}
      <div className="absolute top-0 left-0 w-full flex justify-center items-center pointer-events-none opacity-80">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent" />
        <div className="absolute w-3 h-3 rotate-45 border border-brand-gold bg-black" />
        <div className="absolute w-6 h-6 rotate-45 border border-brand-gold/30" />
      </div>

      {/* Subtle ambient glows matching About.tsx & SpiritOfKhidmat.tsx */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-brand-crimson/10 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9 }}
          className="text-center max-w-4xl mx-auto mb-12"
        >
          <p className="text-xs sm:text-sm uppercase tracking-[0.28em] text-brand-gold font-semibold mb-3">
            Maulai Growh Foundation &middot; Special Charitable Initiative
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-gold tracking-wide mb-4">
            Hussaini Langar — 10th Muharram
          </h2>
          <div className="flex justify-center mb-5">
            <div className="h-0.5 w-16 bg-brand-crimson" />
            <div className="h-0.5 w-3 bg-brand-gold ml-2" />
          </div>
          <p className="text-stone-300 font-sans text-sm sm:text-base lg:text-lg leading-relaxed">
            Organised on the sacred occasion of{' '}
            <strong className="text-brand-gold-light">10th Muharram – Youm-e-Ashura</strong> at{' '}
            <strong className="text-white">Jhalra Sharif, Ajmer Sharif Dargah</strong>, Ajmer, Rajasthan,
            India — serving humanity in the sacred remembrance of Imam Hussain (AS).
          </p>
        </motion.div>

        {/* Main Framed Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="relative bg-[#0d0c09] border border-brand-gold/25 p-6 sm:p-10 lg:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
        >
          {/* Decorative gold corners matching About.tsx */}
          <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-brand-gold/50" />
          <div className="absolute top-0 right-0 w-5 h-5 border-t border-r border-brand-gold/50" />
          <div className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-brand-gold/50" />
          <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-brand-gold/50" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Official Event Details Grid & Message */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#12100b] border border-brand-gold/20 p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-brand-gold font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    Special Occasion
                  </div>
                  <div className="font-serif text-base sm:text-lg font-bold text-white mt-1.5">
                    10th Muharram – Youm-e-Ashura
                  </div>
                </div>

                <div className="bg-[#12100b] border border-brand-gold/20 p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-brand-gold font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    Official Venue
                  </div>
                  <div className="font-serif text-base sm:text-lg font-bold text-white mt-1.5">
                    Jhalra Sharif, Ajmer Sharif Dargah
                  </div>
                  <div className="text-xs text-stone-400 mt-0.5">Ajmer, Rajasthan, India</div>
                </div>

                <div className="bg-[#12100b] border border-brand-gold/20 p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-brand-gold font-semibold">
                    <Users className="w-3.5 h-3.5" />
                    Organiser
                  </div>
                  <div className="font-serif text-base sm:text-lg font-bold text-white mt-1.5">
                    Maulai Growh Foundation
                  </div>
                </div>

                <div className="bg-gradient-to-b from-[#171208] to-[#12100b] border border-brand-gold/40 p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-brand-gold font-semibold">
                    <Landmark className="w-3.5 h-3.5" />
                    Fundraising Target
                  </div>
                  <div className="font-serif text-xl sm:text-2xl font-bold text-brand-gold-light mt-1 tabular-nums">
                    ₹15,00,000
                  </div>
                </div>
              </div>

              {/* Message of Imam Hussain (AS) */}
              <div className="border-l-2 border-brand-crimson bg-[#090806] px-5 py-4 space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                  The Message of Imam Hussain (AS)
                </p>
                <p className="text-sm text-stone-300 leading-relaxed italic font-serif">
                  &ldquo;Standing for humanity, compassion, selfless service, and feeding every soul
                  in need without distinction — honouring the eternal sacrifice of Karbala at the
                  sacred threshold of Ajmer Sharif.&rdquo;
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/hussaini-langar-portal"
                  className="px-7 py-3.5 bg-brand-gold hover:bg-brand-gold-light text-brand-black font-bold text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2"
                >
                  Sponsor Hussaini Langar
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/langar"
                  className="px-6 py-3.5 border border-brand-gold/40 bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold font-semibold text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2"
                >
                  Explore Langar Heritage
                </Link>
              </div>
            </div>

            {/* Right: Meaningful Ajmer Sharif & Hussaini Langar Heritage Visuals */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-[#090806] border border-brand-gold/25 p-2">
                <img
                  src="/ajmer-new-1.jpeg"
                  alt="Ajmer Sharif Dargah sacred spiritual heritage at Jhalra Sharif"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-56 sm:h-64 object-cover"
                />
                <p className="pt-2.5 px-1 text-[11px] text-brand-gold/90 uppercase tracking-wider font-semibold">
                  Jhalra Sharif, Ajmer Sharif Dargah
                </p>
              </div>
              <div className="bg-[#090806] border border-brand-gold/25 p-2 mt-6">
                <img
                  src="/langar-fatimiyyah.png"
                  alt="Hussaini Langar community meal distribution on 10th Muharram Ashura at Jhalra Sharif, Ajmer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-56 sm:h-64 object-cover"
                />
                <p className="pt-2.5 px-1 text-[11px] text-brand-gold/90 uppercase tracking-wider font-semibold">
                  10th Muharram Langar
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-brand-gold/15 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-gold" />
              Official audited fundraising portal with live fund transparency &amp; digital acknowledgement
            </span>
            <span className="uppercase tracking-[0.26em] text-brand-gold font-bold">
              Labbaik Ya Hussain (AS)
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
