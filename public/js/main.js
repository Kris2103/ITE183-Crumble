import { startGame } from './game.js'
import { createInput } from './input.js'

const canvas = document.querySelector('canvas')
const reset = document.querySelector('button')
const context = canvas.getContext('webgl2', { antialias: true, alpha: true })

if (context) {
  reset.addEventListener('click', startGame(canvas, context, createInput()))
} else {
  canvas.hidden = true
  reset.disabled = true
  document.querySelector('[role="alert"]').hidden = false
}
