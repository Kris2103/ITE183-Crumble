// Fit names against the actual bounds of already placed labels, including
// the local label's thicker border. Prefer space above each bunny.
export function placeLabels(labels, width, height) {
  const placed = []
  for (const box of labels.sort((a, b) => b.y - a.y)) {
    const { w, h } = box
    box.left = Math.max(2, Math.min(width - w - 2, box.x - w / 2))
    const preferred = Math.min(height - h - 2, Math.max(2, box.y - h))
    // Only names that overlap sideways need to be checked for vertical space.
    const near = placed.filter(other =>
      box.left + w + 3 > other.left && other.left + other.w + 3 > box.left)
    const above = near.map(other => other.top - h - 3).filter(y => y <= preferred)
    const below = near.map(other => other.top + other.h + 3).filter(y => y > preferred)
    const candidates = [preferred, ...above.sort((a,b) => b-a), ...below.sort((a,b) => a-b)]
    box.top = candidates.find(y => y >= 2 && y + h <= height - 2 &&
      near.every(other => y + h + 2 <= other.top || other.top + other.h + 2 <= y)
    ) ?? preferred
    placed.push(box)
  }
}
