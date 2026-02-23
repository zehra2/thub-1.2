'use client'

import { useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

let socket: Socket

export const useSocket = (threadId?: string) => {
    const [isConnected, setIsConnected] = useState(false)
    const [messages, setMessages] = useState<any[]>([])

    useEffect(() => {
        // Initialize socket connection
        // We call the API route first to ensure the socket server is running
        fetch('/api/socket').finally(() => {
            if (!socket) {
                socket = io({
                    path: '/api/socket',
                    addTrailingSlash: false,
                })
            }

            socket.on('connect', () => {
                setIsConnected(true)
                console.log('Socket connected:', socket.id)
                if (threadId) {
                    socket.emit('join-thread', threadId)
                }
            })

            socket.on('disconnect', () => {
                setIsConnected(false)
                console.log('Socket disconnected')
            })

            socket.on('new-message', (message: any) => {
                setMessages((prev) => [...prev, message])
            })

            // Listen for other events if needed
        })

        return () => {
            if (socket) {
                socket.disconnect()
                // Reset socket variable? Or keep it singleton?
                // Usually keeping it singleton is better for SPA, but for hook, recreate if unmount?
                // "socket" variable is outside component scope, so it persists.
                // Disconnecting might break other components using it.
                // Better to manage connection once at App level or check if confusing.
                // For now, simple disconnect on unmount is safest to clean up.
            }
        }
    }, [threadId])

    const sendMessage = (content: string, senderId: string) => {
        if (socket && threadId) {
            socket.emit('send-message', { threadId, message: { content, senderId, createdAt: new Date() } })
        }
    }

    return { socket, isConnected, messages, sendMessage }
}
