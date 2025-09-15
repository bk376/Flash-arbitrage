/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Background Colors - Inspired by 1inch
        'bg-primary': '#06070a',      // Deep space black
        'bg-secondary': '#141924',    // Card backgrounds
        'bg-tertiary': '#1a1d2e',     // Elevated surfaces
        'bg-hover': '#242938',        // Hover states
        
        // Accent Colors
        'profit-cyan': '#00d4ff',     // Bright profit indicator
        'action-blue': '#2f8af5',     // Primary action color
        'gradient-start': '#2f8af5',  // Blue start
        'gradient-end': '#8b5cf6',    // Purple end
        
        // Status Colors
        'success': '#10b981',         // Green profits
        'warning': '#f59e0b',         // Amber warnings
        'danger': '#ef4444',          // Red losses
        'pending': '#6366f1',         // Pending operations
        'primary': '#2f8af5',         // Keep for compatibility
        
        // Text Colors
        'text-primary': '#ffffff',    // High contrast white
        'text-secondary': '#94a3b8',  // Muted gray
        'text-accent': '#00d4ff',     // Highlighted cyan
        'text-muted': '#64748b',      // Very muted
        
        // Border Colors
        'border-primary': 'rgba(47, 138, 245, 0.2)',  // Subtle blue
        'border-hover': 'rgba(47, 138, 245, 0.4)',    // Brighter blue
        'border-success': 'rgba(16, 185, 129, 0.3)',  // Success border
        
        // Keep original gray scale for compatibility
        gray: {
          900: '#111827',
          800: '#1f2937',
          700: '#374151',
          600: '#4b5563',
          400: '#9ca3af',
          300: '#d1d5db',
          100: '#f3f4f6',
        }
      },
      
      fontFamily: {
        'sans': ['Inter Variable', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Roboto Mono', 'monospace'],
      },
      
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],      // 12px
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
        'base': ['1rem', { lineHeight: '1.5rem' }],     // 16px
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
        '2xl': ['1.5rem', { lineHeight: '2rem' }],      // 24px
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
      },
      
      spacing: {
        '18': '4.5rem',   // 72px
        '88': '22rem',    // 352px
        '128': '32rem',   // 512px
      },
      
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 212, 255, 0.3)',
        'glow-blue': '0 0 20px rgba(47, 138, 245, 0.3)',
        'glow-success': '0 0 20px rgba(16, 185, 129, 0.3)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'bounce-subtle': 'bounce 2s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 212, 255, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 212, 255, 0.6)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #2f8af5 0%, #8b5cf6 100%)',
        'gradient-success': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        'gradient-warning': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        'gradient-danger': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        'gradient-dark': 'linear-gradient(135deg, #141924 0%, #1a1d2e 100%)',
      },
      
      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [],
}