import { attachRooms } from './rooms.js'
import { isIPv4 } from 'node:net'
import express from 'express'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'

const app = express()
// Express serves the game files and Socket.IO uses the same server for live updates.
const server = createServer(app)
attachRooms(new Server(server))

const directory = path => fileURLToPath(new URL(path, import.meta.url))
app.use(express.static(directory('../public/')))
// This makes the installed Three.js files available to the browser.
app.use('/vendor/three', express.static(directory('../node_modules/three/build/')))

// Stay local unless the host selects an interface for a trusted LAN.
const host = process.env.CRUMBLE_HOST || '127.0.0.1'
if (!isIPv4(host) || host === '0.0.0.0') {
  throw new Error('Set CRUMBLE_HOST to a specific local IPv4 address or leave it unset.')
}
server.listen(process.env.PORT || 3000, host, () => {
  console.log(`Crumble running at http://${host}:${server.address().port}`)
})
