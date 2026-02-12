import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Check, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
    return twMerge(clsx(inputs))
}

export default function SeatPicker({ excursionId, layoutId, onSelect, selectedSeats = [], capacity }) {
    const [layout, setLayout] = useState(null)
    const [reservedSeats, setReservedSeats] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (layoutId && excursionId) {
            fetchData()
        }
    }, [layoutId, excursionId])

    async function fetchData() {
        try {
            setLoading(true)
            // Fetch layout
            const { data: layoutData, error: layoutError } = await supabase
                .from('vehicle_layouts')
                .select('*')
                .eq('id', layoutId)
                .single()

            if (layoutError) throw layoutError
            setLayout(layoutData)

            // Fetch reservations for this excursion
            const { data: resData, error: resError } = await supabase
                .from('reservations')
                .select('seat_number')
                .eq('excursion_id', excursionId)
                .neq('payment_status', 'cancelled')

            if (resError) throw resError
            setReservedSeats(resData.map(r => r.seat_number))
        } catch (error) {
            console.error('Error fetching seat data:', error.message)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="h-64 flex items-center justify-center text-slate-500">Carregando mapa de assentos...</div>
    if (!layout) return <div className="text-red-400">Layout não encontrado.</div>

    const isVan = layout.name?.toLowerCase().includes('van')
    const gridStyle = {
        display: 'grid',
        gridTemplateRows: isVan ? `repeat(${layout.cols}, minmax(0, 1fr))` : `repeat(2, minmax(0, 1fr)) 3.5rem repeat(2, minmax(0, 1fr))`,
        gridAutoFlow: 'column',
        gap: '0.8rem 1.25rem',
    }

    const toggleSeat = (id) => {
        if (selectedSeats.includes(id)) {
            onSelect(selectedSeats.filter(s => s !== id))
        } else {
            onSelect([...selectedSeats, id])
        }
    }

    return (
        <div className="flex flex-col items-center w-full">
            {/* Bus Shell Container - Compact Horizontal Orientation */}
            <div className="relative bg-white p-2 md:p-4 rounded-2xl border-2 border-slate-100 shadow-lg flex flex-row-reverse items-center w-full max-w-4xl overflow-hidden">

                {/* Simplified Cockpit Area (Right) */}
                <div className="flex flex-col items-center justify-center px-4 border-l border-slate-100 bg-slate-50/30 h-[160px] rounded-r-xl min-w-[60px] relative">
                    <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center shadow-lg mb-2">
                        <div className="w-4 h-4 border border-slate-500 rounded-full flex items-center justify-center">
                            <div className="w-3 h-0.5 bg-slate-500 rotate-45 absolute"></div>
                            <div className="w-3 h-0.5 bg-slate-500 -rotate-45 absolute"></div>
                        </div>
                    </div>
                    <span className="text-[6px] font-black text-slate-400 uppercase tracking-widest text-center">Motorista</span>
                </div>

                {/* Seats Grid with Full Visibility Logic */}
                <div
                    style={{
                        ...gridStyle,
                        gridTemplateRows: isVan ? `repeat(${layout.cols}, minmax(0, 1fr))` : `repeat(2, minmax(0, 1fr)) 1rem repeat(2, minmax(0, 1fr))`,
                        gridAutoFlow: 'initial', // Avoid conflicts with absolute placement
                        display: 'grid',
                        gap: '0.4rem 0.6rem'
                    }}
                    className="flex-1 px-4 py-2"
                >
                    {Array.from({ length: Number(capacity) || (layout.seats?.length || 0) }, (_, i) => {
                        const seatNum = i + 1
                        const seatId = seatNum // Using number as ID for dynamic generation

                        const isReserved = reservedSeats.includes(seatId)
                        const isSelected = selectedSeats.includes(seatId)

                        // Technical Placement Rule (Reversed):
                        // Numbering starts from Driver (Right) -> Back (Left)
                        const totalCols = Math.ceil((Number(capacity) || (layout.seats?.length || 0)) / 4)
                        const colPos = totalCols - Math.floor(i / 4)
                        const mod = i % 4

                        let rowPos;
                        if (isVan) {
                            rowPos = (i % layout.cols) + 1;
                        } else {
                            if (mod === 0) rowPos = 1;      // Window Top (Seat 1, 5...)
                            else if (mod === 1) rowPos = 2; // Aisle Top (Seat 2, 6...)
                            else if (mod === 2) rowPos = 5; // Window Bottom (Seat 3, 7...)
                            else rowPos = 4;                // Aisle Bottom (Seat 4, 8...)
                        }

                        return (
                            <div
                                key={seatId}
                                className="flex flex-col items-center justify-center p-0"
                                style={{
                                    gridRow: rowPos,
                                    gridColumn: colPos
                                }}
                            >
                                <motion.button
                                    whileHover={!isReserved ? { scale: 1.05 } : {}}
                                    whileTap={!isReserved ? { scale: 0.95 } : {}}
                                    disabled={isReserved}
                                    onClick={() => toggleSeat(seatId)}
                                    className={cn(
                                        "relative transition-all flex flex-col items-center",
                                        isReserved ? "opacity-20 cursor-not-allowed" : "cursor-pointer"
                                    )}
                                >
                                    {/* Seat Back - Ultra Compact */}
                                    <div className={cn(
                                        "w-6 h-7 rounded-t-lg rounded-b-sm border-2 mb-[-2px] transition-all flex items-center justify-center relative z-10 text-[7px] font-black",
                                        isReserved ? "bg-slate-200 border-slate-300" :
                                            isSelected ? "bg-[#4a5d23] border-[#f5c542] text-white shadow-lg shadow-[#4a5d23]/30" :
                                                "bg-white border-slate-200 text-slate-400"
                                    )}>
                                        {seatNum.toString().padStart(2, '0')}
                                    </div>
                                    {/* Seat Base - Ultra Compact */}
                                    <div className={cn(
                                        "w-8 h-2 rounded-sm border-2 transition-all",
                                        isReserved ? "bg-slate-200 border-slate-300" :
                                            isSelected ? "bg-[#3d4d1d] border-[#f5c542]" :
                                                "bg-slate-50 border-slate-200"
                                    )}></div>

                                    {isSelected && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute -top-1.5 -right-0.5 bg-[#f5c542] text-[#4a5d23] rounded-full p-0 shadow-lg z-20 border border-white"
                                        >
                                            <Check className="w-1.5 h-1.5 stroke-[4]" />
                                        </motion.div>
                                    )}
                                </motion.button>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Compact Legend */}
            <div className="mt-8 flex flex-wrap justify-center gap-8 text-[9px] font-black uppercase tracking-widest text-slate-400">
                <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded bg-white border border-slate-200"></div>
                    <span>Livre</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded bg-[#4a5d23] border border-[#f5c542]"></div>
                    <span className="text-[#4a5d23]">Selecionado</span>
                </div>
                <div className="flex items-center gap-3 opacity-40">
                    <div className="w-4 h-4 rounded bg-slate-300 border border-slate-400"></div>
                    <span>Ocupado</span>
                </div>
            </div>
        </div>
    )
}
