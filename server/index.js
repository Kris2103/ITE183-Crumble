import { attachRooms } from './rooms.js'
import express from 'express'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'

const app = express()
const server = createServer(app)
attachRooms(new Server(server))

const directory = path => fileURLToPath(new URL(path, import.meta.url))
app.use(express.static(directory('../public/')))
app.use('/vendor/three', express.static(directory('../node_modules/three/build/')))

server.listen(process.env.PORT || 3000, () => {
  console.log(`Crumble running at http://localhost:${server.address().port}`)
})
