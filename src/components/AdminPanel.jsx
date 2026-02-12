import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, Trash2, Users, Calendar, Clock, DollarSign, ChevronLeft, Save, LogOut, MapPin } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AdminPanel({ onBack, onSettingsUpdate }) {
    const [excursions, setExcursions] = useState([])
    const [layouts, setLayouts] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('excursions') // 'excursions' | 'settings'
    const [settings, setSettings] = useState([])
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingExcursionId, setEditingExcursionId] = useState(null)
    const [newExcursion, setNewExcursion] = useState({
        title: '',
        description: '',
        date: '',
        time: '',
        price: '',
        vehicle_type: 'bus',
        vehicle_layout_id: '',
        origin: '',
        image_url: '',
        destination_details: '',
        show_urgency_badge: false,
        capacity: '',
        whatsapp_number: ''
    })
    const [statusMessage, setStatusMessage] = useState(null) // { type: 'success' | 'error', text: string }

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const [exRes, layRes, setRes] = await Promise.all([
                supabase.from('excursions').select('*').order('created_at', { ascending: false }),
                supabase.from('vehicle_layouts').select('id, name'),
                supabase.from('site_settings').select('*').order('category')
            ])
            setExcursions(exRes.data || [])
            setLayouts(layRes.data || [])
            setSettings(setRes.data || [])
            if (layRes.data?.length > 0) {
                setNewExcursion(prev => ({ ...prev, vehicle_layout_id: layRes.data[0].id }))
            }
        } catch (error) {
            console.error('Error fetching admin data:', error.message)
            setStatusMessage({ type: 'error', text: 'Erro ao carregar dados: ' + error.message })
            setTimeout(() => setStatusMessage(null), 4000)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (e) => {
        e.preventDefault()
        try {
            if (editingExcursionId) {
                const { error } = await supabase
                    .from('excursions')
                    .update(newExcursion)
                    .eq('id', editingExcursionId)
                if (error) throw error
                setStatusMessage({ type: 'success', text: 'Excursão atualizada com sucesso!' })
            } else {
                const { error } = await supabase.from('excursions').insert([newExcursion])
                if (error) throw error
                setStatusMessage({ type: 'success', text: 'Excursão criada com sucesso!' })
            }
            setTimeout(() => setStatusMessage(null), 4000)
            resetForm()
            fetchData()
        } catch (error) {
            setStatusMessage({ type: 'error', text: 'Erro ao salvar: ' + error.message })
            setTimeout(() => setStatusMessage(null), 4000)
        }
    }

    const startEditing = (ex) => {
        setNewExcursion({
            title: ex.title || '',
            description: ex.description || '',
            date: ex.date || '',
            time: ex.time || '',
            price: ex.price || '',
            vehicle_type: ex.vehicle_type || 'bus',
            vehicle_layout_id: ex.vehicle_layout_id || '',
            origin: ex.origin || '',
            image_url: ex.image_url || '',
            destination_details: ex.destination_details || '',
            show_urgency_badge: ex.show_urgency_badge || false,
            capacity: ex.capacity || '',
            whatsapp_number: ex.whatsapp_number || ''
        })
        setEditingExcursionId(ex.id)
        setShowAddForm(true)
    }

    const resetForm = () => {
        setNewExcursion({
            title: '',
            description: '',
            date: '',
            time: '',
            price: '',
            vehicle_type: 'bus',
            vehicle_layout_id: layouts.length > 0 ? layouts[0].id : '',
            origin: '',
            image_url: '',
            destination_details: '',
            show_urgency_badge: false,
            capacity: '',
            whatsapp_number: ''
        })
        setEditingExcursionId(null)
        setShowAddForm(false)
    }

    const handleDelete = async (id) => {
        if (!confirm('Tem certeza que deseja excluir esta excursão?')) return

        try {
            const { error } = await supabase
                .from('excursions')
                .delete()
                .eq('id', id)

            if (error) throw error

            setStatusMessage({ type: 'success', text: 'Excursão excluída com sucesso!' })
            setTimeout(() => setStatusMessage(null), 4000)
            fetchData()
        } catch (error) {
            setStatusMessage({ type: 'error', text: 'Erro ao excluir: ' + error.message })
            setTimeout(() => setStatusMessage(null), 4000)
        }
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        onBack()
    }

    const handleSaveSettings = async () => {
        try {
            setLoading(true)
            const updates = settings.map(s => ({
                id: s.id,
                key: s.key,
                value: s.value,
                label: s.label,
                category: s.category
            }))

            const { error } = await supabase.from('site_settings').upsert(updates)
            if (error) throw error

            if (onSettingsUpdate) onSettingsUpdate()
            setStatusMessage({ type: 'success', text: 'Configurações salvas com sucesso!' })
            setTimeout(() => setStatusMessage(null), 4000)
        } catch (error) {
            setStatusMessage({ type: 'error', text: 'Erro ao salvar: ' + error.message })
            setTimeout(() => setStatusMessage(null), 4000)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#fdfbf7] p-6 lg:p-12">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-16">
                    <div className="flex items-center gap-6">
                        <button onClick={onBack} className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-all font-black text-sm uppercase tracking-widest">
                            <ChevronLeft className="w-5 h-5" />
                            SAIR DO PAINEL
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 text-red-400 hover:text-red-600 transition-all font-black text-sm uppercase tracking-widest"
                        >
                            <LogOut className="w-5 h-5" />
                            LOGOUT
                        </button>
                    </div>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="flex items-center gap-2 px-8 py-4 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 uppercase text-xs tracking-widest"
                    >
                        <Plus className="w-5 h-5" />
                        NOVA EXCURSÃO
                    </button>
                </header>

                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <div className="w-2 h-12 bg-[#f5c542] rounded-full"></div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Painel de Gestão</h1>
                    </div>
                </div>

                <div className="flex gap-4 mb-12 bg-white/50 p-2 rounded-2xl border border-slate-100 w-fit">
                    <button
                        onClick={() => setActiveTab('excursions')}
                        className={`px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'excursions' ? 'bg-[#4a5d23] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Viagens e Vagas
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={`px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'bg-[#4a5d23] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Configurações do Site
                    </button>
                </div>

                <AnimatePresence>
                    {statusMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`fixed top-10 left-1/2 -translate-x-1/2 z-[110] px-8 py-4 rounded-2xl shadow-2xl font-black uppercase text-xs tracking-widest flex items-center gap-3 border ${statusMessage.type === 'success'
                                ? 'bg-[#4a5d23] text-white border-[#3d4d1d]'
                                : 'bg-red-500 text-white border-red-400'
                                }`}
                        >
                            {statusMessage.type === 'success' ? (
                                <Plus className="w-5 h-5" />
                            ) : (
                                <Trash2 className="w-5 h-5" />
                            )}
                            {statusMessage.text}
                        </motion.div>
                    )}
                </AnimatePresence>

                {activeTab === 'excursions' ? (
                    <>
                        {showAddForm && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white p-10 rounded-[2.5rem] mb-12 border border-slate-100 shadow-2xl shadow-slate-900/5"
                            >
                                <div className="flex justify-between items-center mb-10">
                                    <h2 className="text-2xl font-black text-slate-900">
                                        {editingExcursionId ? 'Editar Viagem' : 'Configurar Nova Viagem'}
                                    </h2>
                                    <button onClick={resetForm} className="text-slate-400 hover:text-red-500 font-bold text-xs uppercase tracking-widest">CANCELAR</button>
                                </div>
                                <form onSubmit={handleSave} className="space-y-12">
                                    {/* Sessão 1: Informações Básicas */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="md:col-span-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Título da Viagem</label>
                                            <input
                                                required
                                                value={newExcursion.title}
                                                onChange={e => setNewExcursion({ ...newExcursion, title: e.target.value })}
                                                placeholder="Ex: Excursão Porto de Galinhas"
                                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Detalhes e Pontos Turísticos</label>
                                            <textarea
                                                value={newExcursion.destination_details}
                                                onChange={e => setNewExcursion({ ...newExcursion, destination_details: e.target.value })}
                                                placeholder="Conte mais sobre o destino, o que visitar, paradas inclusas..."
                                                rows={3}
                                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all resize-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Sessão 2: Logística e Valor */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Data de Saída</label>
                                            <input
                                                type="date"
                                                required
                                                value={newExcursion.date}
                                                onChange={e => setNewExcursion({ ...newExcursion, date: e.target.value })}
                                                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Horário</label>
                                            <input
                                                type="time"
                                                required
                                                value={newExcursion.time}
                                                onChange={e => setNewExcursion({ ...newExcursion, time: e.target.value })}
                                                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Valor Unitário (R$)</label>
                                            <input
                                                type="number"
                                                required
                                                value={newExcursion.price}
                                                onChange={e => setNewExcursion({ ...newExcursion, price: e.target.value })}
                                                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Vagas Totais</label>
                                            <input
                                                type="number"
                                                required
                                                value={newExcursion.capacity}
                                                onChange={e => setNewExcursion({ ...newExcursion, capacity: e.target.value })}
                                                placeholder="Ex: 42"
                                                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">WhatsApp de Contato</label>
                                            <input
                                                type="text"
                                                value={newExcursion.whatsapp_number}
                                                onChange={e => setNewExcursion({ ...newExcursion, whatsapp_number: e.target.value })}
                                                placeholder="Ex: 81988776655"
                                                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                    </div>

                                    {/* Sessão 3: Visual e Veículo */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Local de Saída (Origem)</label>
                                            <input
                                                required
                                                value={newExcursion.origin}
                                                onChange={e => setNewExcursion({ ...newExcursion, origin: e.target.value })}
                                                placeholder="Ex: Recife (Praça do Derby)"
                                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">URL da Imagem do Destino</label>
                                            <input
                                                value={newExcursion.image_url}
                                                onChange={e => setNewExcursion({ ...newExcursion, image_url: e.target.value })}
                                                placeholder="https://exemplo.com/foto.jpg"
                                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Veículo e Layout</label>
                                            <select
                                                value={newExcursion.vehicle_layout_id}
                                                onChange={e => {
                                                    const layout = layouts.find(l => l.id === e.target.value)
                                                    setNewExcursion({ ...newExcursion, vehicle_layout_id: e.target.value, vehicle_type: layout?.name?.toLowerCase().includes('van') ? 'van' : 'bus' })
                                                }}
                                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 font-bold transition-all appearance-none"
                                            >
                                                {layouts.map(l => (
                                                    <option key={l.id} value={l.id}>{l.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="md:col-span-2 p-6 bg-[#fffafa] border border-red-50 rounded-2xl flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-none mb-1">Destaque de Urgência</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exibir alerta "Últimas Vagas" com pulso vermelho</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={newExcursion.show_urgency_badge}
                                                onChange={e => setNewExcursion({ ...newExcursion, show_urgency_badge: e.target.checked })}
                                            />
                                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                                        </label>
                                    </div>

                                    <div className="pt-6">
                                        <button className="w-full md:w-fit flex items-center justify-center gap-3 px-12 py-5 bg-[#4a5d23] text-white rounded-2xl font-black transition-all shadow-2xl shadow-[#4a5d23]/20 hover:bg-[#3d4d1d]">
                                            <Save className="w-5 h-5" />
                                            {editingExcursionId ? 'SALVAR ALTERAÇÕES' : 'PUBLICAR EXCURSÃO AGORA'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        )}

                        <div className="space-y-6">
                            {excursions.map(ex => (
                                <div key={ex.id} className="bg-white border border-slate-100 p-8 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-8 hover:border-[#4a5d23]/20 transition-all shadow-sm hover:shadow-xl hover:shadow-slate-900/5 group">
                                    <div className="flex items-center gap-8">
                                        <div className="p-5 bg-[#f8f9f2] rounded-[1.5rem] group-hover:scale-110 transition-transform">
                                            <Calendar className="w-8 h-8 text-[#4a5d23]" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-900 mb-2">{ex.title}</h3>
                                            <div className="flex gap-6 mt-1">
                                                <span className="text-sm text-slate-400 font-bold flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-[#4a5d23]" /> {new Date(ex.date).toLocaleDateString()}
                                                </span>
                                                <span className="text-sm text-slate-400 font-bold flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-[#4a5d23]" /> {ex.origin || 'Não definida'}
                                                </span>
                                                <span className="text-sm text-slate-400 font-bold flex items-center gap-2">
                                                    <DollarSign className="w-4 h-4 text-[#f5c542]" /> R$ {ex.price}
                                                </span>
                                            </div>
                                            {ex.image_url && (
                                                <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-sky-500 truncate max-w-xs bg-sky-50 px-2 py-1 rounded-md">
                                                    <Plus className="w-3 h-3" /> Imagem configurada
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button className="flex items-center gap-3 px-6 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-black transition-all border border-slate-100 uppercase tracking-widest">
                                            <Users className="w-4 h-4 text-[#4a5d23]" />
                                            PASSAGEIROS
                                        </button>
                                        <button
                                            onClick={() => startEditing(ex)}
                                            className="flex items-center gap-3 px-6 py-3.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-black transition-all border border-sky-100 uppercase tracking-widest"
                                        >
                                            EDITAR
                                        </button>
                                        <button
                                            onClick={() => handleDelete(ex.id)}
                                            className="p-3.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                                        >
                                            <Trash2 className="w-6 h-6" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl"
                    >
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900">Configurações Globais</h2>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Edite as informações exibidas no site</p>
                            </div>
                            <button
                                onClick={handleSaveSettings}
                                className="flex items-center gap-2 px-8 py-4 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 uppercase text-[10px] tracking-widest"
                            >
                                <Save className="w-4 h-4" />
                                SALVAR TUDO
                            </button>
                        </div>

                        <div className="space-y-8">
                            {['geral', 'home'].map(cat => (
                                <div key={cat} className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-black text-[#f5c542] uppercase tracking-[0.2em] bg-[#f5c542]/5 px-3 py-1 rounded-full">{cat}</span>
                                        <div className="h-px bg-slate-100 flex-1"></div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {settings.filter(s => s.category === cat).map(s => (
                                            <div key={s.id} className="space-y-3">
                                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{s.label}</label>
                                                {s.value.length > 100 ? (
                                                    <textarea
                                                        value={s.value}
                                                        onChange={e => {
                                                            const newSets = [...settings]
                                                            const idx = newSets.findIndex(set => set.id === s.id)
                                                            newSets[idx].value = e.target.value
                                                            setSettings(newSets)
                                                        }}
                                                        rows={3}
                                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-[#4a5d23]/5 focus:border-[#4a5d23]/20 font-bold transition-all resize-none"
                                                    />
                                                ) : (
                                                    <input
                                                        value={s.value}
                                                        onChange={e => {
                                                            const newSets = [...settings]
                                                            const idx = newSets.findIndex(set => set.id === s.id)
                                                            newSets[idx].value = e.target.value
                                                            setSettings(newSets)
                                                        }}
                                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-[#4a5d23]/5 focus:border-[#4a5d23]/20 font-bold transition-all"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    )
}
