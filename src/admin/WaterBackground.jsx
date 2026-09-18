import { useEffect, useRef } from 'react'

// Fundo de água escura: o mouse faz ondas que se espalham e somem aos poucos.
// Simulação clássica de ondulação (dois "mapas de altura" alternados) num canvas
// de baixa resolução, esticado pela tela.
const SCALE = 4 // 1 célula da simulação = 4px na tela (mais leve)
const DAMPING = 0.975 // quanto a onda perde por frame (mais perto de 1 = dura mais)
const MOUSE_FORCE = 380
const LIGHT = 1.4 // intensidade do brilho nas cristas
const BASE = [11, 12, 15] // cor da água parada

export default function WaterBackground() {
  const canvasRef = useRef()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w, h, cur, prev, image, frame
    let last = null

    function resize() {
      w = Math.ceil(window.innerWidth / SCALE)
      h = Math.ceil(window.innerHeight / SCALE)
      canvas.width = w
      canvas.height = h
      cur = new Float32Array(w * h)
      prev = new Float32Array(w * h)
      image = ctx.createImageData(w, h)
      for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255
    }

    function drop(x, y, radius, force) {
      const cx = Math.round(x / SCALE)
      const cy = Math.round(y / SCALE)
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const px = cx + dx
          const py = cy + dy
          if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue
          const d = Math.hypot(dx, dy)
          if (d <= radius) cur[py * w + px] += force * (1 - d / (radius + 1))
        }
      }
    }

    // o mouse deixa um rastro de ondas (interpola pra não pular pontos quando anda rápido)
    function onMove(e) {
      const p = { x: e.clientX, y: e.clientY }
      if (last) {
        const dist = Math.hypot(p.x - last.x, p.y - last.y)
        const steps = Math.min(Math.ceil(dist / (SCALE * 2)), 20)
        for (let s = 1; s <= steps; s++) {
          const t = s / steps
          drop(last.x + (p.x - last.x) * t, last.y + (p.y - last.y) * t, 2, MOUSE_FORCE / steps)
        }
      }
      last = p
    }
    const onLeave = () => (last = null)
    const onClick = (e) => drop(e.clientX, e.clientY, 5, MOUSE_FORCE * 3)

    function step() {
      // propaga as ondas
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) / 2 - prev[i]) * DAMPING
        }
      }
      ;[cur, prev] = [prev, cur]

      // desenha: a inclinação da superfície vira brilho (luz vindo de cima à esquerda)
      const data = image.data
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          const shade = (cur[i - 1] - cur[i + 1] + cur[i - w] - cur[i + w]) * LIGHT
          const o = i * 4
          data[o] = BASE[0] + shade
          data[o + 1] = BASE[1] + shade
          data[o + 2] = BASE[2] + shade * 1.15
        }
      }
      ctx.putImageData(image, 0, 0)
      frame = requestAnimationFrame(step)
    }

    // uma gotinha de vez em quando, pra água nunca ficar morta
    const rain = setInterval(() => {
      if (!document.hidden) drop(Math.random() * window.innerWidth, Math.random() * window.innerHeight, 2, 160)
    }, 1400)

    resize()
    frame = requestAnimationFrame(step)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onClick)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(rain)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onClick)
    }
  }, [])

  return <canvas ref={canvasRef} className="water-bg" aria-hidden="true" />
}
