import React, { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { Bus, MapPin, Calendar, User, LayoutDashboard, ChevronRight, ArrowLeft, LogOut, Ticket, X, DollarSign } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import SeatPicker from './components/SeatPicker'
import CheckoutModal from './components/CheckoutModal'
import AdminPanel from './components/AdminPanel'
import Auth from './components/Auth'
import logoImg from './logo.png'

export default function App() {
    const [excursions, setExcursions] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedExcursion, setSelectedExcursion] = useState(null)
    const [selectedSeats, setSelectedSeats] = useState([])
    const [showCheckout, setShowCheckout] = useState(false)
    const [view, setView] = useState('home') // 'home', 'admin', 'auth', 'my-trips'
    const [session, setSession] = useState(null)
    const [authReason, setAuthReason] = useState(null) // 'admin', 'booking', 'my-trips'
    const [currentTime, setCurrentTime] = useState(new Date())
    const [adminError, setAdminError] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterDate, setFilterDate] = useState('')
    const [filterPrice, setFilterPrice] = useState('')
    const [viewingDetails, setViewingDetails] = useState(null)
    const [siteSettings, setSiteSettings] = useState({})
    const [userReservations, setUserReservations] = useState([])
    const [reservationsLoading, setReservationsLoading] = useState(false)

    useEffect(() => {
        fetchExcursions()
        fetchSiteSettings()

        // Auth management
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
            if (session && view === 'auth') {
                const isAdmin = session.user.user_metadata?.is_admin || session.user.email === 'wellguedes@gmail.com'
                if (authReason === 'admin') {
                    if (isAdmin) setView('admin')
                    else {
                        setView('home')
                        setAdminError('Acesso restrito apenas para administradores.')
                        setTimeout(() => setAdminError(null), 5000)
                    }
                }
                else if (authReason === 'my-trips') setView('my-trips')
                else if (authReason === 'booking') {
                    setView('home')
                    // A reserva continuará onde parou porque selectedExcursion ainda está setado
                } else setView('home')
            }
        })

        // Clock timer
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)

        return () => {
            subscription.unsubscribe()
            clearInterval(timer)
        }
    }, [view, authReason])

    useEffect(() => {
        if (view === 'my-trips' && session) {
            fetchUserReservations()
        }
    }, [view, session])

    async function fetchExcursions() {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('excursions')
                .select('*')
                .eq('status', 'active')
                .order('date', { ascending: true })

            if (error) throw error
            setExcursions(data || [])
        } catch (error) {
            console.error('Error fetching excursions:', error.message)
        } finally {
            setLoading(false)
        }
    }

    async function fetchSiteSettings() {
        try {
            const { data, error } = await supabase.from('site_settings').select('key, value')
            if (error) throw error
            const settingsObj = {}
            data.forEach(s => {
                settingsObj[s.key] = s.value
            })
            setSiteSettings(settingsObj)
        } catch (error) {
            console.error('Error fetching site settings:', error.message)
        }
    }

    async function fetchUserReservations() {
        try {
            setReservationsLoading(true)
            const { data, error } = await supabase
                .from('reservations')
                .select(`
                    *,
                    excursions (
                        id,
                        title,
                        date,
                        time,
                        origin,
                        price,
                        image_url
                    )
                `)
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: false })

            if (error) throw error
            setUserReservations(data || [])
        } catch (error) {
            console.error('Error fetching reservations:', error.message)
        } finally {
            setReservationsLoading(false)
        }
    }

    const handleBooking = async (userData, method) => {
        if (!session) {
            setAuthReason('booking')
            setView('auth')
            return
        }
        try {
            // Criar array de promessas para inserir cada assento
            const insertPromises = selectedSeats.map(seatMs => {
                return supabase.from('reservations').insert({
                    excursion_id: selectedExcursion.id,
                    user_id: session.user.id,
                    seat_number: seatMs,
                    payment_status: 'paid', // Simulado como pago
                    payment_method: method
                })
            })

            await Promise.all(insertPromises)

            // Atualizar UI
            setShowCheckout(false)
            setSelectedSeats([])
            setSelectedExcursion(null)
            fetchExcursions() // Atualizar disponibilidade

            // Se estivermos na view 'my-trips', atualizar a lista
            if (view === 'my-trips') fetchUserReservations()

            // Retorna sucesso para o modal saber que pode fechar/avançar
            return true

        } catch (error) {
            console.error('Erro ao processar reserva:', error.message)
            return false // Indica erro
        }
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        setSession(null)
        setView('home')
    }

    const openAdmin = () => {
        if (!session) {
            setAuthReason('admin')
            setView('auth')
        } else {
            const isAdmin = session.user.user_metadata?.is_admin || session.user.email === 'wellguedes@gmail.com'
            if (isAdmin) {
                setView('admin')
            } else {
                setAdminError('Desculpe, você não tem permissão para acessar o Painel Admin.')
                setTimeout(() => setAdminError(null), 4000)
            }
        }
    }

    const openMyTrips = () => {
        if (!session) {
            setAuthReason('my-trips')
            setView('auth')
        } else {
            setView('my-trips')
        }
    }

    if (view === 'auth') {
        return <Auth onAuthComplete={() => { }} onBack={() => setView('home')} />
    }

    const isAdminAuthorized = session && (session.user.user_metadata?.is_admin === true || session.user.email === 'wellguedes@gmail.com')
    if (view === 'admin' && isAdminAuthorized) {
        return <AdminPanel onBack={() => { setView('home'); fetchExcursions(); }} onSettingsUpdate={fetchSiteSettings} />
    }

    if (view === 'my-trips' && session) {
        return (
            <div className="min-h-screen bg-[#f8f9f2] text-[#1a200f]">
                <nav className="p-4 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setView('home')}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <h2 className="text-xl font-bold text-slate-900">Minhas Viagens</h2>
                    </div>
                </nav>
                <main className="max-w-4xl mx-auto px-4 py-12">
                    <div className="text-center mb-10">
                        <Ticket className="w-16 h-16 text-[#4a5d23] mx-auto mb-4" />
                        <h1 className="text-3xl font-black text-slate-900 mb-2">Suas Reservas</h1>
                        <p className="text-slate-500 font-medium">Acompanhe suas próximas aventuras.</p>
                    </div>

                    {reservationsLoading ? (
                        <div className="text-center py-20 text-slate-400">Carregando suas viagens...</div>
                    ) : userReservations.length === 0 ? (
                        <div className="glass-card p-12 rounded-[3rem] text-center">
                            <p className="text-slate-500 font-medium mb-8">Você ainda não tem viagens reservadas.</p>
                            <button
                                onClick={() => setView('home')}
                                className="px-8 py-4 bg-[#4a5d23] text-white rounded-2xl font-black shadow-xl shadow-[#4a5d23]/20"
                            >
                                VER EXCURSÕES
                            </button>
                        </div>
                    ) : (
                        <div className="grid gap-6">
                            {userReservations.map(reservation => (
                                <div key={reservation.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 items-center">
                                    <div className="w-full md:w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0">
                                        <img
                                            src={reservation.excursions?.image_url || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2017&auto=format&fit=crop"}
                                            className="w-full h-full object-cover"
                                            alt={reservation.excursions?.title}
                                        />
                                    </div>
                                    <div className="flex-1 text-center md:text-left">
                                        <h3 className="text-xl font-black text-slate-900 mb-2">{reservation.excursions?.title}</h3>
                                        <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-slate-500 font-medium mb-4">
                                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-[#4a5d23]" /> {new Date(reservation.excursions?.date).toLocaleDateString()}</span>
                                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-[#f5c542]" /> {reservation.excursions?.origin || 'Recife'}</span>
                                            <span className="flex items-center gap-1"><Ticket className="w-4 h-4 text-slate-400" /> Poltrona {reservation.seat_number}</span>
                                        </div>
                                        <span className="inline-block px-3 py-1 bg-[#4a5d23]/10 text-[#4a5d23] text-[10px] font-black uppercase tracking-widest rounded-full">
                                            Confirmado
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        )
    }

    if (selectedExcursion) {
        return (
            <div className="min-h-screen bg-[#f8f9f2] text-[#1a200f]">
                <nav className="p-4 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSelectedExcursion(null)}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <h2 className="text-xl font-bold text-slate-900 line-clamp-1">{selectedExcursion.title}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                        {session && (
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-500 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest border border-slate-200"
                            >
                                <LogOut className="w-4 h-4" />
                                Sair
                            </button>
                        )}
                    </div>
                </nav>

                <main className="max-w-4xl mx-auto px-4 py-12 pb-32">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Escolha sua Poltrona</h1>
                        <p className="text-slate-500">Toque em um assento disponível para reservar.</p>
                    </motion.div>

                    <div className="glass-card p-6 md:p-8 rounded-[2.5rem] mb-12 overflow-x-auto">
                        <SeatPicker
                            excursionId={selectedExcursion.id}
                            layoutId={selectedExcursion.vehicle_layout_id}
                            capacity={selectedExcursion.capacity}
                            selectedSeats={selectedSeats}
                            onSelect={(seats) => setSelectedSeats(seats)}
                        />
                    </div>

                    <AnimatePresence>
                        {selectedSeats.length > 0 && (
                            <motion.div
                                initial={{ y: 100 }}
                                animate={{ y: 0 }}
                                exit={{ y: 100 }}
                                className="fixed bottom-0 left-0 right-0 p-6 bg-white/95 backdrop-blur-xl border-t border-slate-200 z-50 shadow-[0_-12px_40px_rgba(15,23,42,0.15)]"
                            >
                                <div className="max-w-4xl mx-auto flex items-center justify-between">
                                    <div className="flex items-center gap-8">
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-2">Assentos</p>
                                            <p className="text-2xl font-black text-slate-900 leading-none">
                                                {selectedSeats.map(s => `P-${s.toString().padStart(2, '0')}`).join(', ')}
                                            </p>
                                        </div>
                                        <div className="h-10 w-px bg-slate-100"></div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-2">Total</p>
                                            <p className="text-2xl font-black text-[#4a5d23] leading-none">
                                                R$ {(selectedSeats.length * parseFloat(selectedExcursion.price)).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (!session) {
                                                setAuthReason('booking')
                                                setView('auth')
                                            } else {
                                                setShowCheckout(true)
                                            }
                                        }}
                                        className="px-12 py-5 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-2xl shadow-[#4a5d23]/30 transform hover:scale-105 active:scale-95"
                                    >
                                        {session ? 'Finalizar Reserva' : 'Login para Continuar'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {showCheckout && (
                        <CheckoutModal
                            seats={selectedSeats}
                            excursion={selectedExcursion}
                            user={session.user}
                            onCancel={() => setShowCheckout(false)}
                            onConfirm={handleBooking}
                        />
                    )}
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#f8f9f2] text-[#1a200f]">
            <nav className="border-b border-slate-100 bg-white/70 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20 items-center">
                        <div className="flex items-center gap-3 group px-4 py-2 bg-[#fdfbf7] rounded-2xl border border-slate-100 shadow-sm">
                            <img src={logoImg} alt="GesTour Logo" className="w-8 h-8 object-contain group-hover:rotate-12 transition-transform duration-500" />
                            <span className="text-xl font-black text-slate-900 tracking-tighter uppercase italic">{siteSettings.site_title || 'GesTour App'}</span>
                        </div>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={openMyTrips}
                                className="text-sm font-bold text-slate-400 hover:text-[#4a5d23] transition-colors uppercase tracking-widest text-[10px]"
                            >
                                Minhas Viagens
                            </button>
                            <div className="flex items-center gap-3">
                                {(!session || (session && (session.user.user_metadata?.is_admin || session.user.email === 'wellguedes@gmail.com'))) && (
                                    <button
                                        onClick={openAdmin}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-slate-50 text-[#4a5d23] rounded-xl text-xs font-black transition-all border border-slate-200 uppercase tracking-widest"
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Admin
                                    </button>
                                )}
                                {session && (
                                    <button
                                        onClick={handleLogout}
                                        className="p-2.5 text-slate-300 hover:text-red-500 transition-colors"
                                        title="Sair"
                                    >
                                        <LogOut className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <AnimatePresence>
                {adminError && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 30 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-6"
                    >
                        <div className="bg-red-500 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 border-2 border-red-400">
                            <X className="w-5 h-5 flex-shrink-0" />
                            <p className="text-sm font-black uppercase tracking-tighter leading-tight">{adminError}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {session && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-slate-100 rounded-3xl shadow-sm"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-[#4a5d23]/10 rounded-2xl flex items-center justify-center text-[#4a5d23]">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Bem-vindo(a) de volta</p>
                                <p className="text-xl font-black text-slate-900 tracking-tighter uppercase whitespace-nowrap">
                                    {session.user.user_metadata?.full_name || 'Viajante'}
                                </p>
                            </div>
                        </div>
                        <div className="h-10 w-px bg-slate-100 hidden md:block"></div>
                        <div className="flex items-center gap-4 px-2">
                            <Calendar className="w-5 h-5 text-[#4a5d23]" />
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                                    {currentTime.toLocaleDateString('pt-BR', { weekday: 'long' })}
                                </p>
                                <p className="text-sm font-black text-slate-900 leading-none">
                                    {currentTime.toLocaleDateString('pt-BR')} • {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            <header className="relative pt-32 pb-44 overflow-hidden bg-slate-900">
                <div className="absolute inset-0 z-0">
                    <img
                        src={siteSettings.hero_bg_image_url || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop"}
                        className="w-full h-full object-cover opacity-40"
                        alt="Background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-slate-900/60 to-[#f8f9f2]"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="inline-block px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-[10px] font-black uppercase tracking-[0.3em] mb-8 border border-white/20">
                            {siteSettings.welcome_message || 'Sua próxima aventura começa aqui'}
                        </span>
                        <h1 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9]">
                            {siteSettings.hero_title || 'Explore o mundo com o GesTour'}
                        </h1>
                        <p className="text-xl text-slate-300 max-w-2xl mx-auto font-medium mb-12">
                            {siteSettings.hero_subtitle || 'Encontre as melhores excursões religiosas, gastronômicas e de aventura.'}
                        </p>

                        <div className="max-w-4xl mx-auto p-4 bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row items-center gap-4 border border-white">
                            <div className="flex-1 w-full bg-slate-50 p-4 rounded-2xl flex items-center gap-3 border border-slate-100">
                                <MapPin className="w-5 h-5 text-[#4a5d23]" />
                                <input
                                    type="text"
                                    placeholder="Para onde vamos?"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="bg-transparent w-full outline-none font-bold text-slate-900"
                                />
                            </div>
                            <div className="w-full md:w-48 bg-slate-50 p-4 rounded-2xl flex items-center gap-3 border border-slate-100">
                                <Calendar className="w-5 h-5 text-[#4a5d23]" />
                                <input
                                    type="date"
                                    value={filterDate}
                                    onChange={e => setFilterDate(e.target.value)}
                                    className="bg-transparent w-full outline-none font-bold text-slate-900 text-sm"
                                />
                            </div>
                            <div className="w-full md:w-48 bg-slate-50 p-4 rounded-2xl flex items-center gap-3 border border-slate-100">
                                <DollarSign className="w-5 h-5 text-[#4a5d23]" />
                                <input
                                    type="number"
                                    placeholder="Até R$"
                                    value={filterPrice}
                                    onChange={e => setFilterPrice(e.target.value)}
                                    className="bg-transparent w-full outline-none font-bold text-slate-900 text-sm"
                                />
                            </div>
                            <button className="w-full md:w-auto px-10 py-5 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 uppercase text-xs tracking-widest">
                                Buscar
                            </button>
                        </div>
                    </motion.div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-20 relative z-20">
                <div className="flex items-center justify-between mb-12">
                    <h2 className="text-3xl font-black text-slate-900">Destinos em Destaque</h2>
                    <div className="h-px flex-1 mx-8 bg-slate-200"></div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-96 rounded-[2.5rem] bg-white animate-pulse border border-slate-100 shadow-sm"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                        {excursions
                            .filter(ex => ex.title.toLowerCase().includes(searchTerm.toLowerCase()))
                            .filter(ex => !filterDate || ex.date === filterDate)
                            .filter(ex => !filterPrice || parseFloat(ex.price) <= parseFloat(filterPrice))
                            .map(excursion => (
                                <motion.div
                                    key={excursion.id}
                                    whileHover={{ y: -10 }}
                                    className="group bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden hover:border-[#4a5d23]/30 transition-all hover:shadow-2xl hover:shadow-slate-900/5 flex flex-col"
                                >
                                    <div className="relative h-56 overflow-hidden">
                                        <img
                                            src={excursion.image_url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2070&auto=format&fit=crop"}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            alt={excursion.title}
                                        />
                                        <div className="absolute top-4 left-4">
                                            <span className="px-4 py-2 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-[#4a5d23] uppercase tracking-widest shadow-lg">
                                                {excursion.vehicle_type === 'bus' ? 'Ônibus G7' : 'Van Executiva'}
                                            </span>
                                        </div>
                                        {excursion.show_urgency_badge && (
                                            <div className="absolute top-4 right-4">
                                                <motion.div
                                                    animate={{
                                                        scale: [1, 1.05, 1],
                                                        opacity: [0.9, 1, 0.9]
                                                    }}
                                                    transition={{
                                                        duration: 2,
                                                        repeat: Infinity,
                                                        ease: "easeInOut"
                                                    }}
                                                    className="px-4 py-2 bg-red-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg shadow-red-600/40 border border-red-400"
                                                >
                                                    Últimas Vagas
                                                </motion.div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-8 flex-1 flex flex-col">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-[#4a5d23] uppercase tracking-[0.2em] mb-3">
                                            <MapPin className="w-4 h-4 text-[#f5c542]" />
                                            Saindo de: {excursion.origin || 'Recife'}
                                        </div>
                                        <div className="flex justify-between items-start mb-6">
                                            <h3 className="text-2xl font-black text-slate-900 leading-tight group-hover:text-[#4a5d23] transition-colors line-clamp-2">
                                                {excursion.title}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-4 text-slate-500 mb-8 font-bold">
                                            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 text-xs text-[#4a5d23]">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(excursion.date).toLocaleDateString('pt-BR')}
                                            </div>
                                            <div className="text-2xl font-black text-slate-900 ml-auto">
                                                <span className="text-[10px] text-slate-400 block -mb-1 text-right">A PARTIR DE</span>
                                                R$ {excursion.price}
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-3 mt-auto">
                                            <button
                                                onClick={() => setViewingDetails(excursion)}
                                                className="text-[11px] font-black text-[#4a5d23] hover:text-[#3d4d1d] uppercase tracking-widest flex items-center gap-2 mx-auto py-2 transition-all hover:gap-3"
                                            >
                                                Ver Detalhes do Destino
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => setSelectedExcursion(excursion)}
                                                className="w-full py-4 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 flex items-center justify-center gap-2"
                                            >
                                                Reservar Vaga
                                            </button>
                                            {excursion.whatsapp_number && (
                                                <a
                                                    href={`https://wa.me/${excursion.whatsapp_number.replace(/\D/g, '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-full py-4 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#25D366]/20 flex items-center justify-center gap-2"
                                                >
                                                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                    </svg>
                                                    Chamar no WhatsApp
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                    </div>
                )}
            </main>

            <AnimatePresence>
                {viewingDetails && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md"
                        onClick={() => setViewingDetails(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl relative"
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setViewingDetails(null)}
                                className="absolute top-6 right-6 z-10 p-3 bg-white/20 hover:bg-white/40 text-white rounded-2xl backdrop-blur-md transition-all border border-white/30"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            <div className="h-64 relative">
                                <img
                                    src={viewingDetails.image_url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2070&auto=format&fit=crop"}
                                    className="w-full h-full object-cover"
                                    alt={viewingDetails.title}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                <div className="absolute bottom-8 left-10">
                                    <h2 className="text-3xl font-black text-white mb-2">{viewingDetails.title}</h2>
                                    <div className="flex items-center gap-4">
                                        <span className="text-white/80 text-sm font-bold flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-[#f5c542]" /> {viewingDetails.origin || 'Saindo de Recife'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="p-10">
                                <div className="mb-8">
                                    <h4 className="text-[10px] font-black text-[#4a5d23] uppercase tracking-[0.2em] mb-4">SOBRE ESTE DESTINO</h4>
                                    <p className="text-slate-600 font-medium leading-relaxed">
                                        {viewingDetails.destination_details || 'Informações turísticas e roteiro em breve.'}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between pt-8 border-t border-slate-100">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">VALOR POR PESSOA</p>
                                        <p className="text-3xl font-black text-slate-900">R$ {viewingDetails.price}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setSelectedExcursion(viewingDetails)
                                            setViewingDetails(null)
                                        }}
                                        className="px-10 py-5 bg-[#4a5d23] text-white rounded-2xl font-black hover:bg-[#3d4d1d] transition-all shadow-xl shadow-[#4a5d23]/20"
                                    >
                                        GARANTIR MINHA VAGA
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

