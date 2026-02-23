import * as React from "react"
import { X } from "lucide-react"

interface DialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    children: React.ReactNode
}

const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => onOpenChange(false)}
            />
            <div className="relative z-50 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                {children}
            </div>
        </div>
    )
}

const DialogContent: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return (
        <div className={`bg-white rounded-2xl shadow-2xl p-6 ${className}`}>
            {children}
        </div>
    )
}

const DialogHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return <div className={`mb-4 ${className}`}>{children}</div>
}

const DialogTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return <h2 className={`text-2xl font-bold text-gray-900 ${className}`}>{children}</h2>
}

const DialogDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return <p className={`text-gray-600 ${className}`}>{children}</p>
}

const DialogFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return <div className={`mt-6 flex gap-3 justify-end ${className}`}>{children}</div>
}

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter }
