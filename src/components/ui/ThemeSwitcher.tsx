'use client';

import { useState } from 'react';
import { useTheme } from '@/lib/themes/theme-context';
import { ThemeName, themes } from '@/lib/themes/theme-config';
import { motion } from 'framer-motion';

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  
  const toggleMenu = () => setIsOpen(!isOpen);
  
  const handleThemeChange = (themeName: ThemeName) => {
    setTheme(themeName);
    setIsOpen(false);
  };
  
  return (
    <div className="relative">
      <button
        onClick={toggleMenu}
        className="flex items-center gap-1 rounded-full px-2 py-1 bg-opacity-20 backdrop-blur-sm border border-opacity-20"
        style={{
          backgroundColor: `color-mix(in srgb, ${theme.colors.primary} 10%, transparent)`,
          borderColor: theme.colors.primary
        }}
      >
        <div 
          className="w-3 h-3 rounded-full"
          style={{ 
            background: theme.gradients.primary,
            boxShadow: `0 0 6px ${theme.colors.primary}`
          }}
        />
        <span className="text-xs font-medium">{theme.label}</span>
      </button>
      
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 mt-2 w-48 p-2 shadow-lg z-10 border border-opacity-20"
          style={{
            backgroundColor: `color-mix(in srgb, ${theme.colors.card} 95%, transparent)`,
            backdropFilter: 'blur(8px)',
            borderColor: theme.colors.border,
            borderRadius: 'var(--border-radius-lg)'
          }}
        >
          <div className="flex flex-col gap-1">
            {Object.values(themes).map((t) => (
              <button
                key={t.name}
                onClick={() => handleThemeChange(t.name)}
                className={`flex items-center gap-2 p-2 transition-colors text-left ${
                  theme.name === t.name ? 'bg-opacity-20' : 'hover:bg-opacity-10'
                }`}
                style={{
                  backgroundColor: theme.name === t.name 
                    ? `color-mix(in srgb, ${theme.colors.primary} 20%, transparent)` 
                    : 'transparent'
                }}
              >
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ 
                    background: t.gradients.primary
                  }}
                />
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
} 