import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Cpu, FileCheck } from 'lucide-react';

const loadingTips = [
  'Extracting main article content (no ads or menus)...',
  'Splitting large text into safe chunks...',
  'Summarizing each chunk with Groq AI...',
  'Merging chunk insights into one summary...',
  'Generating multiple summary formats...',
  'Calculating reading time savings...',
];

const Loader = ({ message = 'AI is processing your content...' }) => {
  const [tipIndex, setTipIndex] = useState(0);

  // Cycle through loading tips every 3 seconds for active visual updates
  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % loadingTips.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="glass max-w-md rounded-3xl p-8 text-center shadow-2xl dark:bg-dark-900/80 border border-slate-200/20"
      >
        {/* Animated Icon Ring */}
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-4 border-dashed border-primary-500/30"
          ></motion.div>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            className="absolute -inset-2 rounded-full border border-dashed border-indigo-400/20"
          ></motion.div>
          
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-500 text-white shadow-xl shadow-primary-500/30">
            <Brain className="h-8 w-8 animate-pulse" />
          </div>
          
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="absolute -right-1 -top-1 rounded-lg bg-indigo-500 p-1.5 text-white shadow-md"
          >
            <Sparkles className="h-4.5 w-4.5" />
          </motion.div>
        </div>

        {/* Loading Message */}
        <h3 className="mb-2 text-xl font-bold tracking-tight text-white">
          {message}
        </h3>
        
        {/* Active Tip Cycling */}
        <div className="h-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={tipIndex}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-sm text-indigo-200 font-medium"
            >
              {loadingTips[tipIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Progress bar animation */}
        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-dark-800">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary-500 to-indigo-400"
          ></motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Loader;
