'use client';

import { motion } from 'motion/react';

export default function Aurora() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-[#070707]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        className="absolute inset-0"
      >
        <div 
          className="absolute -left-[10%] -top-[10%] h-[120%] w-[120%] opacity-50"
          style={{
            background: `
              radial-gradient(circle at 20% 30%, rgba(255, 107, 61, 0.15) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 50% 50%, rgba(255, 107, 61, 0.1) 0%, transparent 70%)
            `,
            filter: 'blur(100px)',
          }}
        />
        
        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute inset-0 opacity-30"
          style={{
            background: 'radial-gradient(circle at 40% 40%, rgba(255, 107, 61, 0.2) 0%, transparent 40%)',
            filter: 'blur(80px)',
          }}
        />
      </motion.div>
    </div>
  );
}
