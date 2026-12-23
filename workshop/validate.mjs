import assert from 'node:assert/strict'
export function validate(designs) {
  const ids = new Set()
  assert(Array.isArray(designs) && designs.length <= 64)
  for (const { id, name, slot, parts } of designs) {
    assert(typeof id === 'string' && /^[a-z][a-z0-9-]{1,30}$/.test(id) && !ids.has(id), 'Unique lowercase IDs required')
    ids.add(id)
    assert(typeof name === 'string' && name.length <= 44 && name.trim())
    assert(['head', 'garden', 'green'].includes(slot))
    const [xmax, ymax, zmax] = {
      head: [0.62, 0.84, 0.62],
      garden: [1, 2.8, 0.76],
      green: [5.5, 5, 3.5],
    }[slot]
    assert(Array.isArray(parts) && parts.length <= 180 && parts.length > 0)
    for (const part of parts) {
      const [kind, color, x, y, z, w, h, d] = part
      assert(Array.isArray(part) && typeof color === 'string' && part.length === 8 && ['box', 'oval'].includes(kind) && /^#[0-9a-f]{6}$/i.test(color))
      assert([x, y, z, w, h, d].every(Number.isFinite) && Math.min(w, h, d) > 0)
      assert(
        Math.abs(x) + w / 2 <= xmax &&
          y + h / 2 <= ymax &&
          y - h / 2 >= -0.21 &&
          Math.abs(z) + d / 2 <= zmax,
        'Outside ' + slot + ' in ' + id,
      )
      if (slot === 'green')
        assert(
          Math.abs(z) - d / 2 > 0.65 || Math.abs(x) - w / 2 > 4.4 || y - h / 2 > 2.65,
          'Keep the meeting path open',
        )
    }
  }
}
