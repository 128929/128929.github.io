import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../../site-src/js/04-particles.js', import.meta.url), 'utf8')

function harness({ count = 4, width = 1200, height = 800, dpr = 3, reduced = false } = {}) {
  let canvas, next = 0
  const events = new Map(), frames = new Map(), timers = new Map()
  const drawing = { arcs: [], strokes: [], transforms: [] }
  const ctx = {
    clearRect() { drawing.arcs = []; drawing.strokes = [] },
    beginPath() {}, moveTo() {}, lineTo() {}, fill() {},
    arc(x, y, radius) { drawing.arcs.push({ x, y, radius }) },
    stroke() { drawing.strokes.push(this.strokeStyle) },
    setTransform(...args) { drawing.transforms.push(args) }
  }
  const window = {
    innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: () => ({ matches: reduced }),
    addEventListener(type, fn) { events.set(type, [...(events.get(type) || []), fn]) }
  }
  const document = {
    readyState: 'complete',
    getElementById: id => canvas?.id === id ? canvas : null,
    querySelector: () => count === null ? null : { innerText: String(count) },
    createElement: () => ({ style: {}, setAttribute() {}, getContext: () => ctx }),
    body: { firstChild: null, insertBefore(el) { canvas = el } }
  }
  const sandbox = {
    window, document, Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
    setTimeout(fn) { const id = ++next; timers.set(id, fn); return id },
    clearTimeout(id) { timers.delete(id) },
    requestAnimationFrame(fn) { const id = ++next; frames.set(id, fn); return id },
    cancelAnimationFrame(id) { frames.delete(id) }
  }
  const run = () => runInNewContext(source, sandbox)
  const flush = map => { const jobs = [...map.values()]; map.clear(); jobs.forEach(fn => fn()) }
  return {
    run, window, drawing, events, frames, get canvas() { return canvas },
    tick: () => flush(frames), flushTimers: () => flush(timers),
    emit: (name, event = {}) => (events.get(name) || []).forEach(fn => fn(event))
  }
}

test('desktop particles use article count, draw links, support mouse and do not intercept clicks', () => {
  const h = harness()
  h.run(); h.flushTimers()
  assert.equal(h.canvas.id, 'particle-canvas-dynamic')
  assert.match(h.canvas.style.cssText, /pointer-events:none/)
  assert.equal(h.canvas.width, 2400)
  assert.equal(h.canvas.height, 1600)
  assert.equal(h.drawing.arcs.length, 4)
  assert.ok(h.drawing.arcs.every(p => p.radius === 3))
  assert.equal(h.drawing.strokes.length, 6)
  h.emit('mousemove', { clientX: 600, clientY: 400 }); h.tick()
  assert.equal(h.drawing.strokes.length, 10)
  h.emit('mouseleave'); h.tick()
  assert.equal(h.drawing.strokes.length, 6)
  h.run(); h.flushTimers()
  assert.equal(h.events.get('mousemove').length, 1)
  assert.equal(h.frames.size, 1)
})

test('mobile radius, touch links and resize are retained', () => {
  const h = harness({ width: 375, height: 812, dpr: 1, count: 3 })
  h.run(); h.flushTimers()
  assert.ok(h.drawing.arcs.every(p => p.radius === 2))
  h.emit('touchstart', { touches: [{ clientX: 187.5, clientY: 406 }] }); h.tick()
  assert.equal(h.drawing.strokes.length, 6)
  h.emit('touchend'); h.tick()
  assert.equal(h.drawing.strokes.length, 3)
  h.window.innerWidth = 1100
  h.emit('resize'); h.flushTimers(); h.tick()
  assert.equal(h.canvas.width, 1100)
  assert.ok(h.drawing.arcs.every(p => p.radius === 3))
})

test('missing or invalid article count falls back to 50', () => {
  for (const count of [null, 0, 'invalid']) {
    const h = harness({ count })
    h.run(); h.flushTimers()
    assert.equal(h.drawing.arcs.length, 50)
  }
})

test('reduced motion preserves a static canvas without animation or mouse listeners', () => {
  const h = harness({ reduced: true })
  h.run(); h.flushTimers()
  assert.equal(h.canvas.id, 'particle-canvas-dynamic')
  assert.equal(h.drawing.arcs.length, 4)
  assert.equal(h.frames.size, 0)
  assert.equal(h.events.has('mousemove'), false)
  h.window.innerWidth = 800
  h.emit('resize'); h.flushTimers()
  assert.equal(h.canvas.width, 1600)
  assert.equal(h.frames.size, 0)
})
