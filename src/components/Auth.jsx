import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Mail, Lock, User, ArrowRight, Loader2, X, ChevronLeft, Eye, EyeOff, CreditCard, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Auth({ onAuthComplete, onBack }) {
    const [loading, setLoading] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [fullName, setFullName] = useState('')
    const [cpf, setCpf] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(true)
    const [error, setError] = useState(null)

    const handleAuth = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            if (isSignUp) {
                const { error, data } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                            cpf: cpf,
                        },
                    },
                })
                if (error) throw error
                if (data?.user && data?.session) {
                    onAuthComplete()
                } else {
                    setIsSuccess(true)
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (error) throw error
                onAuthComplete()
            }
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    if (isSuccess) {
        return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/20 backdrop-blur-2xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="w-full max-w-md bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl relative p-10 text-center"
                >
                    <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-tight mb-4">
                        Quase lá!
                    </h2>
                    <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                        Enviamos um link de confirmação para <span className="text-slate-900 font-bold">{email}</span>. Acesse seu e-mail para ativar sua conta.
                    </p>
                    <button
                        onClick={onBack}
                        className="w-full py-5 bg-[#4a5d23] text-white rounded-2xl font-black shadow-xl shadow-[#4a5d23]/20 transition-all active:scale-95"
                    >
                        VOLTAR PARA O SITE
                    </button>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/20 backdrop-blur-2xl">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl relative"
            >
                {/* Header decorativo */}
                <div className="h-32 bg-gradient-to-br from-[#4a5d23] to-[#3d4d1d] relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#f5c542] rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                    </div>
                </div>

                <button
                    onClick={onBack}
                    className="absolute top-6 left-6 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-all backdrop-blur-md z-10"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="p-10 -mt-12 bg-white rounded-t-[3rem] relative">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-tight">
                            {isSignUp ? 'Criar sua conta' : 'Bem-vindo de volta'}
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-sm px-4">
                            {isSignUp ? 'Junte-se ao GesTour App e comece sua jornada.' : 'Acesse seu painel e gerencie suas viagens.'}
                        </p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold rounded-2xl flex items-center gap-3 uppercase tracking-wider overflow-hidden"
                            >
                                <X className="w-4 h-4 flex-shrink-0" />
                                <span className="leading-tight">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {isSignUp && (
                            <>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                                    <input
                                        required
                                        type="text"
                                        placeholder="Nome Completo"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                                    />
                                </div>
                                <div className="relative group">
                                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                                    <input
                                        required
                                        type="text"
                                        placeholder="CPF (000.000.000-00)"
                                        value={cpf}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '').slice(0, 11)
                                            setCpf(val)
                                        }}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                                    />
                                </div>
                            </>
                        )}

                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                            <input
                                required
                                type="email"
                                placeholder="E-mail"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                            />
                        </div>

                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#4a5d23] transition-colors" />
                            <input
                                required
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#4a5d23]/10 focus:border-[#4a5d23] transition-all text-slate-900 font-bold placeholder:text-slate-300"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-[#4a5d23] transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>

                        {!isSignUp && (
                            <div className="flex items-center justify-between px-1">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <div className="relative flex items-center justify-center">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                            className="peer sr-only"
                                        />
                                        <div className="w-5 h-5 border-2 border-slate-200 rounded-md peer-checked:bg-[#4a5d23] peer-checked:border-[#4a5d23] transition-all font-bold"></div>
                                        <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                                            <path d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <span className="text-xs font-bold text-slate-400 group-hover:text-slate-600 transition-colors uppercase tracking-widest leading-none">Lembrar de mim</span>
                                </label>
                            </div>
                        )}

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full flex items-center justify-center gap-3 py-5 bg-[#4a5d23] hover:bg-[#3d4d1d] text-white rounded-2xl font-black transition-all shadow-xl shadow-[#4a5d23]/20 disabled:opacity-50 active:scale-95 mt-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {isSignUp ? 'CRIAR CONTA' : 'ENTRAR'}
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                        <button
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-[11px] font-black text-slate-400 hover:text-[#4a5d23] transition-colors uppercase tracking-widest"
                        >
                            {isSignUp ? 'Já tem uma conta? Faça login' : 'Não tem conta? Cadastre-se'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
