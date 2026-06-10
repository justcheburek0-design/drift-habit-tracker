import React, { useEffect, useState } from 'react'

/**
 * DriftOrb — Visual representation of a habit's drift score.
 * 
 * The orb changes size, color, glow, and particle effects based on drift level:
 * - Unbreakable (90-100): Large, bright green, intense glow
 * - Deeply Rooted (75-89): Large, green, strong glow
 * - Growing (60-74): Medium, teal/green, moderate glow
 * - Developing (40-59): Medium, blue/purple, mild glow
 * - Fragile (20-39): Small, orange/red, weak glow
 * - Critical (0-19): Tiny, dark red, pulsing warning
 */
export default function DriftOrb({ score = 50, size = 120, animate = true, compact = false }) {
  const [displayScore, setDisplayScore] = useState(animate ? 0 : score)

  useEffect(() => {
    if (!animate) {
      setDisplayScore(score)
      return
    }
    const duration = 800
    const steps = 30
    const increment = score / steps
    let current = 0
    let step = 0

    const timer = setInterval(() => {
      step++
      current = Math.min(score, increment * step)
      setDisplayScore(Math.round(current * 10) / 10)
      if (step >= steps) clearInterval(timer)
    }, duration / steps)

    return () => clearInterval(timer)
  }, [score, animate])

  const getColor = (s) => {
    if (s >= 90) return { main: '#34d399', glow: 'rgba(52, 211, 153, 0.5)', bg: 'rgba(52, 211, 153, 0.1)' }
    if (s >= 75) return { main: '#10b981', glow: 'rgba(16, 185, 129, 0.4)', bg: 'rgba(16, 185, 129, 0.1)' }
    if (s >= 60) return { main: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.35)', bg: 'rgba(45, 212, 191, 0.1)' }
    if (s >= 40) return { main: '#6366f1', glow: 'rgba(99, 102, 241, 0.3)', bg: 'rgba(99, 102, 241, 0.08)' }
    if (s >= 20) return { main: '#f59e0b', glow: 'rgba(245, 158, 11, 0.25)', bg: 'rgba(245, 158, 11, 0.08)' }
    return { main: '#ef4444', glow: 'rgba(239, 68, 68, 0.3)', bg: 'rgba(239, 68, 68, 0.1)' }
  }

  const color = getColor(displayScore)
  const scale = 0.5 + (displayScore / 100) * 0.5
  const fontSize = compact ? 14 : 20

  // Particles for high drift
  const showParticles = displayScore > 60 && !compact
  const particleCount = Math.floor(displayScore / 25)

  return (
    <div style={{
      position: 'relative',
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}>
      {/* Outer glow */}
      <div style={{
        position: 'absolute',
        width: size * 0.9,
        height: size * 0.9,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color.glow} 0%, transparent 70%)`,
        filter: `blur(${size * 0.15}px)`,
        opacity: 0.6 + (displayScore / 100) * 0.4,
      }} />

      {/* Main orb */}
      <div style={{
        width: size * 0.7 * scale,
        height: size * 0.7 * scale,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${color.main}, ${color.bg})`,
        boxShadow: `0 0 ${size * 0.15}px ${color.glow}, inset 0 0 ${size * 0.1}px rgba(255,255,255,0.1)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 2,
        transition: 'all 0.3s ease',
        animation: displayScore < 20 ? 'orbPulse 1.5s ease-in-out infinite' : undefined,
      }}>
        <span style={{
          fontSize: fontSize * 1.5,
          fontWeight: 800,
          color: '#fff',
          textShadow: `0 0 10px ${color.glow}`,
          lineHeight: 1,
        }}>
          {Math.round(displayScore)}
        </span>
        {!compact && (
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
            drift
          </span>
        )}
      </div>

      {/* Particles */}
      {showParticles && Array.from({ length: particleCount }).map((_, i) => {
        const angle = (i / particleCount) * Math.PI * 2
        const radius = size * 0.45
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: color.main,
              boxShadow: `0 0 6px ${color.glow}`,
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              animation: `float ${2 + i * 0.5}s ease-in-out infinite`,
              opacity: 0.8,
            }}
          />
        )
      })}

      {/* Ring */}
      {!compact && (
        <div style={{
          position: 'absolute',
          width: size * 0.85,
          height: size * 0.85,
          borderRadius: '50%',
          border: `2px solid ${color.main}33`,
          zIndex: 1,
        }} />
      )}
    </div>
  )
}

export function DriftOrbMini({ score = 50 }) {
  return <DriftOrb score={score} size={60} animate={false} compact />
}
