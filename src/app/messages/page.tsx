'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
    MessageSquare, Send, Loader2, ArrowLeft, User,
    Clock, DollarSign
} from 'lucide-react'

interface Conversation {
    id: string
    otherUser: { id: string; name: string; email: string }
    quote?: { id: string; price: number; serviceRequest: { id: string; title: string } }
    booking?: { id: string; agreedPrice: number; status: string }
    lastMessage: Message
    unreadCount: number
}

interface Message {
    id: string
    senderId: string
    receiverId: string
    content: string
    createdAt: string
    isRead: boolean
    sender: { id: string; name: string }
    receiver: { id: string; name: string }
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedConv, setSelectedConv] = useState<Conversation | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [userId, setUserId] = useState<string | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const pollRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        fetchUser()
        fetchConversations()
        return () => {
            if (pollRef.current) clearInterval(pollRef.current)
        }
    }, [])

    useEffect(() => {
        if (selectedConv) {
            fetchMessages()
            // Poll for new messages every 5 seconds
            pollRef.current = setInterval(fetchMessages, 5000)
            return () => {
                if (pollRef.current) clearInterval(pollRef.current)
            }
        }
    }, [selectedConv])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const fetchUser = async () => {
        try {
            const res = await fetch('/api/auth/me')
            const data = await res.json()
            if (data.success) {
                setUserId(data.data.id)
            }
        } catch (err) {
            console.error('Failed to fetch user:', err)
        }
    }

    const fetchConversations = async () => {
        try {
            const res = await fetch('/api/messages/conversations')
            const data = await res.json()
            if (data.success) {
                setConversations(data.data)
            }
        } catch (err) {
            console.error('Failed to fetch conversations:', err)
        } finally {
            setLoading(false)
        }
    }

    const fetchMessages = async () => {
        if (!selectedConv) return
        try {
            const params = new URLSearchParams({ withUserId: selectedConv.otherUser.id })
            if (selectedConv.quote) params.set('quoteId', selectedConv.quote.id)
            if (selectedConv.booking) params.set('bookingId', selectedConv.booking.id)

            const res = await fetch(`/api/messages?${params}`)
            const data = await res.json()
            if (data.success) {
                setMessages(data.data)
            }
        } catch (err) {
            console.error('Failed to fetch messages:', err)
        }
    }

    const handleSend = async () => {
        if (!newMessage.trim() || !selectedConv || sending) return
        setSending(true)
        try {
            const body: any = {
                receiverId: selectedConv.otherUser.id,
                content: newMessage,
            }
            if (selectedConv.quote) body.quoteId = selectedConv.quote.id
            if (selectedConv.booking) body.bookingId = selectedConv.booking.id

            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            })
            const data = await res.json()
            if (data.success) {
                setMessages([...messages, data.data])
                setNewMessage('')
            }
        } catch (err) {
            console.error('Failed to send message:', err)
        } finally {
            setSending(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto py-8 px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Messages</h1>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
                    <div className="flex h-full">
                        {/* Conversations List */}
                        <div className={`w-full md:w-80 border-r flex flex-col ${selectedConv ? 'hidden md:flex' : ''}`}>
                            <div className="p-4 border-b">
                                <h2 className="font-semibold text-gray-900">Conversations</h2>
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                {conversations.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                        <p>No conversations yet</p>
                                    </div>
                                ) : (
                                    conversations.map((conv) => (
                                        <div
                                            key={conv.id}
                                            onClick={() => setSelectedConv(conv)}
                                            className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${selectedConv?.id === conv.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <User className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between">
                                                        <div className="font-medium text-gray-900 truncate">{conv.otherUser.name}</div>
                                                        {conv.unreadCount > 0 && (
                                                            <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                                                                {conv.unreadCount}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {conv.quote && (
                                                        <div className="text-xs text-gray-500 truncate">
                                                            Re: {conv.quote.serviceRequest.title}
                                                        </div>
                                                    )}
                                                    <div className="text-sm text-gray-500 truncate">
                                                        {conv.lastMessage.content}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div className={`flex-1 flex flex-col ${!selectedConv ? 'hidden md:flex' : ''}`}>
                            {selectedConv ? (
                                <>
                                    {/* Chat Header */}
                                    <div className="p-4 border-b flex items-center gap-3">
                                        <button
                                            onClick={() => setSelectedConv(null)}
                                            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                                        >
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-gray-900">{selectedConv.otherUser.name}</div>
                                            {selectedConv.quote && (
                                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                                    <DollarSign className="w-4 h-4" />
                                                    ${selectedConv.quote.price} - {selectedConv.quote.serviceRequest.title}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {messages.map((msg) => (
                                            <div
                                                key={msg.id}
                                                className={`flex ${msg.senderId === userId ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div
                                                    className={`max-w-[70%] rounded-2xl px-4 py-2 ${msg.senderId === userId
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-100 text-gray-900'
                                                        }`}
                                                >
                                                    <p>{msg.content}</p>
                                                    <div className={`text-xs mt-1 ${msg.senderId === userId ? 'text-blue-100' : 'text-gray-500'
                                                        }`}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Input */}
                                    <div className="p-4 border-t">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                                placeholder="Type a message..."
                                                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                            <button
                                                onClick={handleSend}
                                                disabled={!newMessage.trim() || sending}
                                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl transition-colors flex items-center gap-2"
                                            >
                                                {sending ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <Send className="w-5 h-5" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-gray-500">
                                    <div className="text-center">
                                        <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                                        <p>Select a conversation to start chatting</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
