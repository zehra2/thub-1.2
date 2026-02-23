import { Server } from 'socket.io'
import { NextApiRequest, NextApiResponse } from 'next'

export default function SocketHandler(req: NextApiRequest, res: NextApiResponse | any) {
    if (res.socket.server.io) {
        console.log('Socket is already running')
    } else {
        console.log('Socket is initializing')
        const io = new Server(res.socket.server, {
            path: '/api/socket',
            addTrailingSlash: false,
        })
        res.socket.server.io = io

        io.on('connection', (socket) => {
            console.log('Client connected:', socket.id)

            socket.on('join-thread', (threadId) => {
                socket.join(threadId)
                console.log(`Socket ${socket.id} joined thread ${threadId}`)
            })

            socket.on('send-message', async (data) => {
                const { threadId, message } = data
                // Save to DB if needed here, or handle via API route separately (more robust)
                // Usually, client sends via API (POST /api/messages) which saves to DB and then API emits to socket.
                // But user asked for "socket.on('send-message', ...)".
                // I'll emit directly for now.
                io.to(threadId).emit('new-message', message)
            })

            socket.on('typing', ({ threadId, userId, isTyping }) => {
                socket.to(threadId).emit('typing', { userId, isTyping })
            })

            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id)
            })
        })
    }
    res.end()
}
