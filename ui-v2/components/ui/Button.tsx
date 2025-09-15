'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
  disabled?: boolean
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
}

const buttonVariants = {
  primary: 'bg-gradient-primary hover:shadow-glow-blue text-white border-transparent',
  secondary: 'bg-bg-secondary hover:bg-bg-hover text-text-primary border-border-primary',
  success: 'bg-gradient-success hover:shadow-glow-success text-white border-transparent',
  warning: 'bg-gradient-warning text-white border-transparent',
  danger: 'bg-gradient-danger text-white border-transparent',
  ghost: 'bg-transparent hover:bg-bg-secondary text-text-secondary hover:text-text-primary border-transparent'
}

const buttonSizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
  xl: 'px-8 py-4 text-xl'
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className,
  disabled,
  onClick,
  type = 'button'
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={cn(
        // Base styles
        'relative inline-flex items-center justify-center',
        'font-medium rounded-lg border transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-action-blue focus:ring-offset-2 focus:ring-offset-bg-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        
        // Variant styles
        buttonVariants[variant],
        
        // Size styles
        buttonSizes[size],
        
        className
      )}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
    >
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"
        />
      )}
      
      {icon && !loading && (
        <span className="mr-2 flex items-center">
          {icon}
        </span>
      )}
      
      {children}
    </motion.button>
  )
}

// Badge Component
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger'
}

export function Badge({ 
  variant = 'default', 
  className,
  children,
  ...props 
}: BadgeProps) {
  const badgeVariants = {
    default: 'bg-action-blue text-white',
    secondary: 'bg-bg-secondary text-text-secondary border border-border-primary',
    success: 'bg-success text-white',
    warning: 'bg-warning text-black',
    danger: 'bg-danger text-white'
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        badgeVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { buttonVariants }
export default Button