import React, { useState, useEffect } from 'react'
import { User, Phone, CreditCard, ChevronRight, X, Ticket, MapPin } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CheckoutModal({ seats = [], excursion, user, onConfirm, onCancel }) {
    const [formData, setFormData] = useState({
        fullName: user?.user_metadata?.full_name || '',
        phone: user?.user_metadata?.phone || '',
        cpf: user?.user_metadata?.cpf || '',
        email: user?.email || ''
    })
    const [step, setStep] = useState(1) // 1: Info, 2: Payment Simulation

    // Ensure email is always updated if session user changes
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                email: user.email || '',
                fullName: prev.fullName || user.user_metadata?.full_name || ''
            }))
        }
    }, [user])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setStep(2)
    }

    const totalPrice = (seats.length * parseFloat(excursion.price)).toFixed(2)

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-lg bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl"
            >
                {/* Header with Title and Close Button */}
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 leading-tight">Finalizar Reserva</h3>
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Confirme seus dados e pagamento</p>
                    </div>
                    <button onClick={onCancel} className="p-2.5 hover:bg-slate-50 rounded-full transition-all border border-transparent hover:border-slate-200">
                        <X className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                <div className="p-8 overflow-y-auto max-h-[80vh]">
                    {/* Compact Booking Summary Card */}
                    <div className="bg-[#f8f9f2] border border-[#4a5d23]/10 rounded-3xl p-6 mb-8 flex items-center gap-5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                            <Ticket className="w-20 h-20 text-[#4a5d23]" />
                        </div>

                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md flex-shrink-0 animate-in fade-in zoom-in duration-700">
                            <img
                                src={excursion.image_url || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2017&auto=format&fit=crop"}
                                className="w-full h-full object-cover"
                                alt={excursion.title}
                            />
                        </div>

                        <div className="flex-1">
                            <h4 className="text-lg font-black text-slate-900 leading-tight mb-1">{excursion.title}</h4>
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                                <span className="text-[10px] font-black text-[#4a5d23] flex items-center gap-1.5 uppercase tracking-widest">
                                    <Ticket className="w-3 h-3" /> {seats.length} {seats.length === 1 ? 'Vaga' : 'Vagas'} ({seats.join(', ')})
                                </span>
                                <span className="text-[10px] font-black text-slate-400 flex items-center gap-1.5 uppercase tracking-widest">
                                    <MapPin className="w-3 h-3" /> {excursion.origin || 'Recife'}
                                </span>
                            </div>
                            <div className="mt-3 text-2xl font-black text-[#4a5d23]">
                                R$ {totalPrice}
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.form
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                onSubmit={handleSubmit}
                                className="space-y-6"
                            >
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Nome Completo</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                                            <input
                                                required
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                placeholder="Ex: Wellington Guedes"
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 placeholder:text-slate-300 font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">WhatsApp</label>
                                            <div className="relative group">
                                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                                                <input
                                                    required
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    placeholder="(81) 99999-9999"
                                                    className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">CPF (Opcional)</label>
                                            <input
                                                name="cpf"
                                                value={formData.cpf}
                                                onChange={handleChange}
                                                placeholder="000.000.000-00"
                                                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">E-mail</label>
                                        <input
                                            required
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="exemplo@email.com"
                                            className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="w-full flex items-center justify-center gap-3 py-5 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/30">
                                    ESCOLHER FORMA DE PAGAMENTO
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </motion.form>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="text-center py-4"
                            >
                                <div className="w-20 h-20 bg-[#f8f9f2] rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CreditCard className="w-10 h-10 text-[#4a5d23]" />
                                </div>
                                <h4 className="text-2xl font-black text-slate-900 mb-2">Simular Pagamento</h4>
                                <p className="text-sm font-bold text-slate-500 mb-10 leading-relaxed px-4">
                                    Como este é um MVP, o pagamento é simulado. Em breve teremos integração com Pix e Cartão real.
                                </p>

                                <div className="space-y-4">
                                    <button
                                        onClick={async () => {
                                            const success = await onConfirm(formData, 'pix');
                                            if (success) setStep(3);
                                        }}
                                        className="w-full py-5 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 flex items-center justify-center gap-3"
                                    >
                                        PAGAR COM PIX (SIMULADO)
                                    </button>
                                    <button
                                        onClick={async () => {
                                            const success = await onConfirm(formData, 'credit_card');
                                            if (success) setStep(3);
                                        }}
                                        className="w-full py-5 bg-[#f5c542] hover:bg-[#e4b532] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#f5c542]/20"
                                    >
                                        CARTÃO DE CRÉDITO (SIMULADO)
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-8"
                            >
                                <div className="w-24 h-24 bg-[#4a5d23] rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-[#4a5d23]/40">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                                    >
                                        <Ticket className="w-12 h-12 text-white" />
                                    </motion.div>
                                </div>
                                <h4 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Reserva Confirmada!</h4>
                                <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                                    Sua vaga para **{excursion.title}** foi reservada com sucesso. Preparamos tudo para sua melhor experiência!
                                </p>

                                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 mb-10 text-left">
                                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Passageiro</span>
                                        <span className="text-sm font-black text-slate-900">{formData.fullName}</span>
                                    </div>
                                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Destino</span>
                                        <span className="text-sm font-black text-slate-900">{excursion.title}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Poltronas</span>
                                        <span className="text-sm font-black text-[#4a5d23]">{seats.join(', ')}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4">
                                    <button
                                        onClick={() => {
                                            const printWindow = window.open('', '_blank');
                                            const receiptHtml = `
                                                <html>
                                                <head>
                                                    <title>Comprovante de Reserva - ${excursion.title}</title>
                                                    <style>
                                                        body { font-family: sans-serif; padding: 40px; color: #333; }
                                                        .receipt { max-width: 600px; margin: 0 auto; border: 2px solid #eee; padding: 40px; border-radius: 20px; }
                                                        .header { text-align: center; border-bottom: 2px solid #4a5d23; padding-bottom: 20px; margin-bottom: 30px; }
                                                        h1 { color: #4a5d23; margin: 0; }
                                                        .item { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 16px; border-bottom: 1px solid #f5f5f5; padding-bottom: 10px; }
                                                        .label { font-weight: bold; color: #666; flex: 1; }
                                                        .value { font-weight: 900; text-align: right; flex: 1; }
                                                        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; }
                                                    </style>
                                                </head>
                                                <body>
                                                    <div class="receipt">
                                                        <div class="header">
                                                            <h1>Comprovante de Reserva</h1>
                                                            <p>GesTour - Sua melhor experiência em viagens</p>
                                                        </div>
                                                        <div class="item"><div class="label">Passageiro:</div><div class="value">${formData.fullName}</div></div>
                                                        <div class="item"><div class="label">CPF:</div><div class="value">${formData.cpf || 'Não informado'}</div></div>
                                                        <div class="item"><div class="label">WhatsApp:</div><div class="value">${formData.phone}</div></div>
                                                        <div class="item"><div class="label">Destino:</div><div class="value">${excursion.title}</div></div>
                                                        <div class="item"><div class="label">Data:</div><div class="value">${new Date(excursion.date).toLocaleDateString()}</div></div>
                                                        <div class="item"><div class="label">Poltronas:</div><div class="value">${seats.join(', ')}</div></div>
                                                        <div class="item"><div class="label">Valor Pago:</div><div class="value">R$ ${totalPrice}</div></div>
                                                        <div class="footer">
                                                            <p>Este comprovante deve ser apresentado no momento do embarque.</p>
                                                            <p>Gerado em ${new Date().toLocaleString()}</p>
                                                        </div>
                                                    </div>
                                                    <script>window.print(); setTimeout(() => window.close(), 500);</script>
                                                </body>
                                                </html>
                                            `;
                                            printWindow.document.write(receiptHtml);
                                            printWindow.document.close();
                                        }}
                                        className="w-full py-5 bg-white border-2 border-slate-200 hover:border-[#4a5d23] text-slate-900 rounded-2xl font-black transition-all flex items-center justify-center gap-3"
                                    >
                                        IMPRIMIR COMPROVANTE (PDF)
                                    </button>
                                    <button
                                        onClick={onCancel}
                                        className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black transition-all shadow-xl shadow-slate-900/20 uppercase text-xs tracking-widest"
                                    >
                                        CONCLUÍDO
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    )
}
