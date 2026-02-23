'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Calendar, momentLocalizer, View } from 'react-big-calendar'
import moment from 'moment'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, DollarSign, MapPin, User, X, Plus } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const localizer = momentLocalizer(moment)

interface CalendarEvent {
    id: string
    title: string
    start: Date
    end: Date
    resource?: {
        bookingId: string
        customerName: string
        customerEmail: string
        serviceAddress: string
        price: number
        status: string
    }
}

export default function ProviderCalendar() {
    const [events, setEvents] = useState<CalendarEvent[]>([])
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
    const [view, setView] = useState<View>('month')
    const [date, setDate] = useState(new Date())
    const [loading, setLoading] = useState(true)
    const [isLeadsPaused, setIsLeadsPaused] = useState(false)

    useEffect(() => {
        loadBookings()
    }, [])

    const loadBookings = async () => {
        try {
            const [bRes, pRes] = await Promise.all([
                fetch('/api/provider/bookings'),
                fetch('/api/provider/onboarding')
            ])
            const bData = await bRes.json()
            const pData = await pRes.json()

            if (pData.success && pData.data.provider) {
                setIsLeadsPaused(pData.data.provider.isLeadsPaused || false)
            }

            if (bData.success) {
                const calendarEvents: CalendarEvent[] = bData.data.map((booking: any) => ({
                    id: booking.id,
                    title: `${booking.user?.name || 'Booking'} - ${booking.agreedPrice}`,
                    start: new Date(booking.scheduledDate),
                    end: new Date(
                        new Date(booking.scheduledDate).getTime() + 2 * 60 * 60 * 1000
                    ), // Default 2 hours
                    resource: {
                        bookingId: booking.id,
                        customerName: booking.user?.name || 'N/A',
                        customerEmail: booking.user?.email || 'N/A',
                        serviceAddress: booking.serviceAddress || 'N/A',
                        price: booking.agreedPrice,
                        status: booking.status,
                    },
                }))

                setEvents(calendarEvents)
            }
        } catch (error) {
            console.error('Failed to load bookings:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSelectEvent = useCallback((event: CalendarEvent) => {
        setSelectedEvent(event)
    }, [])

    const handleSelectSlot = useCallback((slotInfo: any) => {
        // Handle creating a new booking or blocking time
        console.log('Selected slot:', slotInfo)
    }, [])

    const toggleLeadsPause = async () => {
        // API call to pause/resume leads
        try {
            const res = await fetch('/api/provider/pause-leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paused: !isLeadsPaused }),
            })
            const data = await res.json()
            if (data.success) {
                setIsLeadsPaused(!isLeadsPaused)
            }
        } catch (error) {
            console.error('Failed to toggle leads:', error)
        }
    }

    const eventStyleGetter = (event: CalendarEvent) => {
        const status = event.resource?.status || ''
        let backgroundColor = '#3B82F6' // blue

        if (status === 'completed') backgroundColor = '#10B981' // green
        else if (status === 'cancelled') backgroundColor = '#EF4444' // red
        else if (status === 'in_progress') backgroundColor = '#F59E0B' // orange

        return {
            style: {
                backgroundColor,
                borderRadius: '8px',
                opacity: 0.9,
                color: 'white',
                border: 'none',
                display: 'block',
                fontWeight: '500',
                fontSize: '0.875rem',
                padding: '2px 6px',
            },
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-gray-600">Loading calendar...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Calendar</h1>
                            <p className="text-gray-600">Manage your bookings and availability</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={toggleLeadsPause}
                                className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${isLeadsPaused
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-orange-600 hover:bg-orange-700 text-white'
                                    }`}
                            >
                                {isLeadsPaused ? 'Resume Leads' : 'Pause Leads'}
                            </button>
                            <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2">
                                <Plus className="w-5 h-5" />
                                Block Time
                            </button>
                        </div>
                    </div>
                </div>

                {/* Calendar */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                    <div className="calendar-container" style={{ height: 'calc(100vh - 300px)', minHeight: '600px' }}>
                        <Calendar
                            localizer={localizer}
                            events={events}
                            startAccessor="start"
                            endAccessor="end"
                            style={{ height: '100%' }}
                            onSelectEvent={handleSelectEvent}
                            onSelectSlot={handleSelectSlot}
                            selectable
                            view={view}
                            onView={setView}
                            date={date}
                            onNavigate={setDate}
                            eventPropGetter={eventStyleGetter}
                            views={['month', 'week', 'day', 'agenda']}
                            step={30}
                            showMultiDayTimes
                            defaultView="week"
                        />
                    </div>
                </div>

                {/* Event Details Modal */}
                <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
                    <DialogContent className="max-w-md">
                        <button
                            onClick={() => setSelectedEvent(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <DialogHeader>
                            <DialogTitle>Booking Details</DialogTitle>
                        </DialogHeader>
                        {selectedEvent && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                                    <User className="w-5 h-5 text-blue-600" />
                                    <div>
                                        <div className="text-sm text-gray-600">Customer</div>
                                        <div className="font-semibold text-gray-900">
                                            {selectedEvent.resource?.customerName}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
                                    <Clock className="w-5 h-5 text-purple-600" />
                                    <div>
                                        <div className="text-sm text-gray-600">Scheduled</div>
                                        <div className="font-semibold text-gray-900">
                                            {moment(selectedEvent.start).format('MMM D, YYYY h:mm A')}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                                    <DollarSign className="w-5 h-5 text-green-600" />
                                    <div>
                                        <div className="text-sm text-gray-600">Price</div>
                                        <div className="font-semibold text-gray-900">
                                            ${selectedEvent.resource?.price.toFixed(2)}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl">
                                    <MapPin className="w-5 h-5 text-orange-600" />
                                    <div>
                                        <div className="text-sm text-gray-600">Location</div>
                                        <div className="font-semibold text-gray-900">
                                            {selectedEvent.resource?.serviceAddress}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4 border-t">
                                    <button className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all">
                                        View Details
                                    </button>
                                    <button className="flex-1 px-4 py-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 rounded-xl font-semibold transition-all">
                                        Contact
                                    </button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>

            <style jsx global>{`
        .rbc-calendar {
          font-family: inherit;
        }

        .rbc-header {
          padding: 12px 8px;
          font-weight: 600;
          color: #1f2937;
          background-color: #f3f4f6;
          border-bottom: 2px solid #e5e7eb;
        }

        .rbc-today {
          background-color: #dbeafe;
        }

        .rbc-off-range {
          color: #9ca3af;
        }

        .rbc-event {
          border-radius: 8px;
          padding: 4px 8px;
        }

        .rbc-event-label {
          font-size: 0.75rem;
        }

        .rbc-toolbar {
          padding: 16px;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 16px;
        }

        .rbc-toolbar button {
          padding: 8px 16px;
          border: 1px solid #d1d5db;
          background: white;
          border-radius: 8px;
          font-weight: 500;
          color: #374151;
          transition: all 0.2s;
        }

        .rbc-toolbar button:hover {
          background: #f3f4f6;
          border-color: #9ca3af;
        }

        .rbc-toolbar button.rbc-active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

        .rbc-month-view,
        .rbc-time-view,
        .rbc-agenda-view {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }

        .rbc-time-slot {
          border-top: 1px solid #f3f4f6;
        }

        .rbc-current-time-indicator {
          background-color: #ef4444;
          height: 2px;
        }
      `}</style>
        </div>
    )
}
