import { startGame } from './game.js'
import { createInput } from './input.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas')
const status = $('#status')
const context = canvas.getContext('webgl2', { antialias: true, alpha: true })

if (!context) {
  status.textContent = 'WebGL2 is unavailable. Enable hardware acceleration and restart your browser, or try a WebGL2-compatible browser.'
  $('#home').hidden = true
} else {
  connect(startGame(canvas, context))
}

function connect(game) {
  const socket = window.io()
  let active = false
  const input = createInput(() => active)
  let last = { x: 0, z: 0 }
  function sendInput() {
    if (!active || !socket.connected) return
    const next = input.read()
    if (next.x === last.x && next.z === last.z) return
    last = next
    socket.emit('move', next)
  }
  for (const event of ['keydown','keyup','blur']) window.addEventListener(event, sendInput)

  function show(room) {
    active = !!room?.active
    document.body.classList.toggle('playing', active)
    $('#home').hidden = !!room
    $('#lobby').hidden = !room || active
    $('#leave').hidden = !room
    $('footer').hidden = !active
    status.textContent = ''
    const preview = [{ id: 'preview', name: '', x: 0, z: 0 }]
    game.roster(room?.players ?? preview, socket.id, active)
    if (!active) {
      input.clear()
      last = { x: 0, z: 0 }
    }
    if (!room || active) return
    $('#invite').textContent = room.code
    $('#count').textContent = room.players.length + ' / 5'
    $('ul').replaceChildren(...room.players.map(player => {
      const item = document.createElement('li')
      item.style.setProperty('--color', player.color)
      item.textContent = player.name + (player.id === socket.id ? ' (you)' : '')
      if (player.id === room.host) {
        const badge = document.createElement('strong')
        badge.textContent = 'Host'
        item.append(badge)
      }
      return item
    }))
    const host = room.host === socket.id
    $('#start').hidden = !host
    $('#start').disabled = room.players.length < 2
    $('#waiting').textContent = !host ? 'Waiting for the host to start…' :
      room.players.length < 2 ? 'Invite at least one friend to start.' : ''
  }

  function send(event, data) {
    if (socket.connected) socket.emit(event, data)
    else status.textContent = 'Waiting for the server. Try again shortly.'
  }
  $('#code').onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault()
      $('#home').requestSubmit($('#join'))
    }
  }
  $('#home').onsubmit = event => {
    event.preventDefault()
    const name = $('#nickname').value.trim()
    if (!name) {
      status.textContent = 'Enter a nickname first.'
      return $('#nickname').focus()
    }
    send('enter', { name, create: event.submitter === $('#create'), code: $('#code').value })
  }
  $('#start').onclick = () => send('start')
  $('#leave').onclick = () => send('leave')
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#invite').textContent)
      $('#copy').textContent = 'Copied!'
      setTimeout(() => { $('#copy').textContent = 'Copy code' }, 1600)
    } catch {
      status.textContent = 'Select the room code and copy it manually.'
    }
  }
  socket.on('room', show)
  socket.on('positions', game.positions)
  socket.on('notice', message => { status.textContent = message })
  socket.on('connect', () => show(null))
  socket.on('connect_error', () => { status.textContent = 'Cannot reach the server. Retrying…' })
  socket.on('disconnect', () => {
    show(null)
    status.textContent = 'Connection lost. Reconnecting…'
  })
}
