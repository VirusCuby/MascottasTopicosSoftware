'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Heart } from 'lucide-react';

interface HeroProps {
  stats: {
    lost: number;
    found: number;
    adoption: number;
  };
}

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function Hero({ stats }: HeroProps) {
  const ribbon = [
    { label: 'Perdidos', value: stats.lost, icon: AlertCircle, color: 'text-coral', classes: 'bg-coral/10 border-coral/30' },
    { label: 'Encontrados', value: stats.found, icon: CheckCircle2, color: 'text-moss', classes: 'bg-moss/10 border-moss/30' },
    { label: 'En adopción', value: stats.adoption, icon: Heart, color: 'text-sky', classes: 'bg-sky/10 border-sky/30' },
  ];

  return (
    <div className="bg-ink text-paper">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={container}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center"
      >
        <motion.span
          variants={item}
          className="inline-block text-xs font-semibold uppercase tracking-widest text-marigold mb-4"
        >
          Trujillo · Comunidad de mascotas
        </motion.span>

        <motion.h1
          variants={item}
          className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-tight"
        >
          Cada collar cuenta una historia.
          <br />
          Ayudemos a que vuelva a casa.
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-paper/70"
        >
          Reporta mascotas perdidas o encontradas, descúbrelas en el mapa y conecta con tu vecindario
          en Trujillo y alrededores.
        </motion.p>

        <motion.div variants={item} className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href="/reportar?tipo=perdido"
            className="rounded-tag px-8 py-3 bg-marigold text-ink font-semibold hover:bg-marigold/90 transition-colors"
          >
            Perdí mi mascota
          </Link>
          <Link
            href="/reportar?tipo=encontrado"
            className="rounded-tag px-8 py-3 bg-transparent text-paper border border-paper/30 font-semibold hover:bg-paper/10 transition-colors"
          >
            Encontré una mascota
          </Link>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-14 flex flex-wrap justify-center gap-4 sm:gap-8"
        >
          {ribbon.map(({ label, value, icon: Icon, color, classes }) => (
            <motion.div
              key={label}
              whileHover={{ y: -2 }}
              className={`flex items-center gap-3 px-5 py-3 rounded-tag border border-dashed ${classes}`}
            >
              <Icon className={`h-5 w-5 ${color}`} />
              <div className="text-left">
                <p className="font-display text-2xl font-semibold leading-none">{value}</p>
                <p className="text-xs text-paper/70">{label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
