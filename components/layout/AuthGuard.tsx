'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { usePathname } from 'next/navigation'
import { getToken, removeToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

const AuthGuard = ({ children }: { children: React.ReactNode}) => {
    const pathname = usePathname()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (pathname === '/login' || pathname === '/register') {
            setLoading(false)
            return
        }

        setLoading(true)

        const token = getToken()

        if (!token) {
            removeToken()
            window.location.href = '/login'
            return
        }

        async function checkUser() {
            try {
                await axios.get(api + '/auth/me', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                setLoading(false)
            } catch (error) {
                console.error(error)
                removeToken()
                window.location.href = '/login'
            }
        }

        checkUser()

        const interval = setInterval(() => {
            if (getToken() !== token) {
                removeToken()
                window.location.href = '/login'
            }
        }, 1000)

        return () => clearInterval(interval)

    }, [pathname])

    if (pathname === '/login' || pathname === '/register') {
        return children
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
                Loading...
            </div>
        )
    }

    return children
}

export default AuthGuard