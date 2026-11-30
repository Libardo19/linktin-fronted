    'use client'

    import { createContext, useContext, useState, useEffect } from 'react'
    import { useRouter } from 'next/navigation'
    import Cookies from 'js-cookie'
    import {
    login as loginService,
    register as registerService,
    logout as logoutService,
    getMe,
    } from '../services/auth.service'
    import { disconnectSocket } from '../services/socket.service'

    const AuthContext = createContext(null)

    const PANEL = { candidato: '/dashboardcandidato', empresa: '/dashboardempresa', admin: '/dashboardadmin' }

    export function AuthProvider({ children }) {
    const [usuario,  setUsuario]  = useState(null)
    const [cargando, setCargando] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const verificarSesion = async () => {
        const token = Cookies.get('linktin_token')
        if (!token) { setCargando(false); return }
        try {
            const data = await getMe()
            setUsuario(data)
        } catch {
            Cookies.remove('linktin_token')
            setUsuario(null)
        } finally {
            setCargando(false)
        }
        }
        verificarSesion()
    }, [])

    // Redirige al panel del rol; si proxy.js mandó al login con ?next=<ruta del mismo panel>, vuelve a ella
    const irAlPanel = (tipo) => {
        const panel = PANEL[tipo] || '/'
        const next = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('next') : null
        router.push(next && next.startsWith(panel) ? next : panel)
    }

    const login = async ({ email, password }) => {
        const data = await loginService({ email, password })
        setUsuario(data.usuario)
        irAlPanel(data.usuario.tipo)
        return data
    }

    // El registro ya deja la sesión iniciada (el servicio guarda la cookie con el token)
    const register = async (formData) => {
        const data = await registerService(formData)
        setUsuario(data.usuario)
        irAlPanel(data.usuario.tipo)
        return data
    }

    const logout = () => {
        logoutService()
        disconnectSocket()
        setUsuario(null)
        router.replace('/')
    }

    return (
        <AuthContext.Provider value={{ usuario, cargando, login, logout, register }}>
        {children}
        </AuthContext.Provider>
    )
    }

    export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
    return context
    }