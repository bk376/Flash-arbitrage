'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glow?: 'none' | 'blue' | 'cyan' | 'success' | 'warning'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  animate?: boolean
  onClick?: () => void
}

const glowClasses = {
  none: '',
  blue: 'hover:shadow-glow-blue',
  cyan: 'hover:shadow-glow-cyan',
  success: 'hover:shadow-glow-success',
  warning: 'hover:shadow-warning'
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6'
}

export function Card({
  children,
  className,
  hover = true,
  glow = 'blue',
  padding = 'md',
  animate = true,
  onClick
}: CardProps) {
  const MotionComponent = animate ? motion.div : 'div'
  
  const motionProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
    whileHover: hover ? { scale: 1.02, y: -2 } : undefined,
  } : {}

  return (
    <MotionComponent
      className={cn(
        // Base styles
        'bg-gradient-dark rounded-xl border border-border-primary',
        'backdrop-blur-sm transition-all duration-300',
        
        // Hover effects
        hover && 'hover:border-border-hover cursor-pointer',
        hover && 'hover:shadow-card-hover',
        
        // Glow effects
        glowClasses[glow],
        
        // Padding
        paddingClasses[padding],
        
        // Shadow
        'shadow-card',
        
        className
      )}
      onClick={onClick}
      {...motionProps}
    >
      {children}
    </MotionComponent>
  )
}

export function CardHeader({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between mb-4',
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardTitle({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <h3
      className={cn(
        'text-lg font-semibold text-text-primary',
        className
      )}
    >
      {children}
    </h3>
  )
}

export function CardContent({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'text-text-secondary',
        className
      )}
    >
      {children}
    </div>
  )
}

export default Card