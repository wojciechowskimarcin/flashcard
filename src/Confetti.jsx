import { useEffect, useRef } from 'react'

/**
 * Animacja konfetti na canvas — pokazuje się przy wyniku 100%.
 */
export default function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    const COLORS = ['#a78bfa','#34d399','#60a5fa','#fbbf24','#f87171','#fff']
    const pieces = Array.from({ length: 120 }, () => ({
      x:   Math.random() * canvas.width,
      y:   Math.random() * -canvas.height,
      w:   6 + Math.random() * 8,
      h:   10 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vy:  2.5 + Math.random() * 3,
      vx:  (Math.random() - 0.5) * 2,
      vr:  (Math.random() - 0.5) * 0.15,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: 0.85 + Math.random() * 0.15,
    }))

    let raf
    let running = true

    const draw = () => {
      if (!running) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      let allGone = true
      pieces.forEach(p => {
        p.y   += p.vy
        p.x   += p.vx
        p.rot += p.vr
        p.vy  += 0.04  // grawitacja

        if (p.y < canvas.height + 20) allGone = false

        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      })

      if (!allGone) raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => { running = false; cancelAnimationFrame(raf) }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 999,
      }}
    />
  )
}
