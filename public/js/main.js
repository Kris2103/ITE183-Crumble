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
  let ready = false
  const input = createInput(() => ready || active)
  let last = { x: 0, z: 0 }
  function sendInput() {
    if (!active || !socket.connected) return
    const next = input.read()
    if (next.x === last.x && next.z === last.z) return
    last = next
    socket.emit('move', next)
  }
  for (const event of ['keydown','keyup','blur']) window.addEventListener(event, sendInput)

  function update(frame) {
    game.sync(frame)
    if (frame) $('time').textContent = frame.seconds.toFixed(1) + ' s'
  }

  function results(room, host) {
    const winner = room.standings.find(p => p.reason === 'winner')
    $('#outcome').textContent = winner ? winner.name + ' wins!' : "It's a draw!"
    $('#outcome').style.color = winner?.color ?? '#ffce64'
    $('ol').replaceChildren(...room.standings.map(p => {
      const item = document.createElement('li')
      item.style.setProperty('--color', p.color)
      item.dataset.rank = p.rank
      const name = document.createElement('span')
      name.textContent = p.name + (p.reason === 'left' ? ' (left)' : '')
      const time = document.createElement('strong')
      time.textContent = p.seconds.toFixed(2) + ' s'
      item.append(name, time)
      return item
    }))
    $('#again').hidden = $('#back').hidden = !host
    $('#again').disabled = room.players.length < 2
    $('#next').textContent = !host ? 'Waiting for the host…' :
      room.players.length < 2 ? 'Return to the lobby to invite another player.' : ''
  }

  function show(room) {
    const host = room?.host === socket.id
    const playing = room?.phase === 'playing'
    const finished = room?.phase === 'finished'
    ready = room?.phase === 'countdown'
    active = playing && room.players.some(p => p.id === socket.id && p.alive)
    const inGame = ready || playing
    document.body.classList.toggle('playing', inGame)
    $('#home').hidden = !!room
    $('#lobby').hidden = room?.phase !== 'lobby'
    $('#leave').hidden = !room
    $('#results').hidden = !finished
    $('#hud').hidden = !inGame
    $('#countdown').hidden = !ready
    $('#countdown').textContent = ready ? room.countdown : ''
    $('footer').hidden = !ready && !active
    status.textContent = ''
    const preview = [{ id: 'preview', name: '', x: 0, z: 0 }]
    game.roster(room?.players ?? preview, socket.id, inGame)
    update(room)
    if (!ready && !active) {
      input.clear()
      last = { x: 0, z: 0 }
    }
    if (!room) return
    if (finished) return results(room, host)
    if (inGame) {
      $('#remaining').textContent = room.players.filter(p => p.alive).length + ' left'
      $('#condition').textContent = ready ? 'Get ready' : active ? 'Alive' : 'Spectating'
      sendInput()
      return
    }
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
  $('#again').onclick = () => send('start')
  $('#back').onclick = () => send('lobby')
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
  socket.on('frame', update)
  socket.on('notice', message => { status.textContent = message })
  socket.on('connect', () => show(null))
  socket.on('connect_error', () => { status.textContent = 'Cannot reach the server. Retrying…' })
  socket.on('disconnect', () => {
    show(null)
    status.textContent = 'Connection lost. Reconnecting…'
  })
}
