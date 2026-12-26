
'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { getToken, removeToken } from '@/lib/token'


const api = 'http://127.0.0.1:3000/api/v1'

type Workspace = {
    id: string
    name: string
    slug: string
}

const Dashboard = () => {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([])
    const [projectCount, setProjectCount] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function getDashboardInfo() {
            const token = getToken()

            if (!token) {
                removeToken()
                window.location.href = '/login'
                return
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }

            try {
                const { data } = await axios.get(api + '/workspaces/', config)

                const workspaceList = Array.isArray(data) ? data : data.data || []

                setWorkspaces(workspaceList)

                let totalProjects = 0

                for (const workspace of workspaceList) {
                    try {
                        const { data } = await axios.get(
                            api + '/workspaces/' + workspace.slug + '/projects/',
                            config
                        )

                        const projects = Array.isArray(data) ? data : data.data || []

                        totalProjects += projects.length
                    } catch (error) {
                        console.error(error)
                    }
                }

                setProjectCount(totalProjects)
            } catch (error: any) {
                console.error(error)

                if (error.response?.status === 401) {
                    removeToken()
                    window.location.href = '/login'
                }
            }

            setLoading(false)
        }

        getDashboardInfo()
    }, [])

    async function Logout() {
        const token = getToken()
        const refreshToken = localStorage.getItem('refresh_token')

        try {
            if (token && refreshToken) {
                await axios.post(
                    api + '/auth/logout',
                    {
                        refresh_token: refreshToken
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
            }
        } catch (error) {
            console.error(error)
        }

        removeToken()
        window.location.href = '/login'
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white">

            <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#111113] p-6 lg:flex lg:flex-col">

                <div className="mb-10 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold">
                        T
                    </div>

                    <div>
                        <h1 className="text-lg font-bold">TaskFlow</h1>
                        <p className="text-xs text-zinc-500">Project management</p>
                    </div>
                </div>

                <div className="mb-8 rounded-xl border border-white/10 bg-[#18181b] p-3">
                    <p className="text-xs text-zinc-500">Your workspace area</p>
                    <p className="mt-1 truncate text-sm font-semibold">All workspaces</p>
                    <p className="mt-1 text-xs text-zinc-600">
                        {loading ? 'Loading...' : `${workspaces.length} workspaces`}
                    </p>
                </div>

                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Main menu
                </p>

                <div className="space-y-1">
                    <div className="flex items-center gap-3 rounded-xl bg-violet-500/10 px-4 py-3 text-sm font-medium text-violet-400">
                        <span>▦</span>
                        Dashboard
                    </div>

                    <button
                        onClick={() => window.location.href = '/workspaces'}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                        <span>▣</span>
                        Workspace
                    </button>
                </div>

                <div className="mt-auto">
                    <button
                        onClick={Logout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <span>↪</span>
                        Log out
                    </button>
                </div>

            </aside>

            <div className="lg:pl-64">

                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-[#09090b]/90 px-5 backdrop-blur-xl sm:px-8">

                    <div>
                        <h2 className="font-semibold">Dashboard</h2>
                        <p className="text-xs text-zinc-500">
                            Your TaskFlow overview
                        </p>
                    </div>

                </header>

                <main className="mx-auto max-w-7xl p-5 sm:p-8">

                    <div className="mb-10">
                        <p className="mb-2 text-sm font-medium text-violet-400">
                            OVERVIEW
                        </p>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Welcome to TaskFlow
                        </h1>

                        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                            Manage your team's work in one place. Organize projects,
                            create and track issues, assign tasks to team members,
                            and follow your team's progress.
                        </p>
                    </div>

                    <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-zinc-500">Total workspaces</p>
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-xl text-violet-400">
                                    ▣
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold">
                                {loading ? '...' : workspaces.length}
                            </p>

                            <p className="mt-2 text-xs text-zinc-600">
                                Workspaces you belong to
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-zinc-500">Total projects</p>
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-xl text-blue-400">
                                    ◈
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold">
                                {loading ? '...' : projectCount}
                            </p>

                            <p className="mt-2 text-xs text-zinc-600">
                                Projects across your workspaces
                            </p>
                        </div>

                    </div>

                    <div className="mb-8 rounded-2xl border border-white/10 bg-[#111113] p-6 sm:p-8">
                        <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                            About TaskFlow
                        </p>

                        <h2 className="mt-3 text-xl font-bold">
                            Everything your team needs to stay organized
                        </h2>

                        <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-500">
                            TaskFlow is a project management application. You can
                            create workspaces for your teams, organize work into
                            projects, manage issues, set project states and labels,
                            assign tasks to team members, and discuss work through
                            comments. You can also organize work with cycles and
                            modules and keep track of notifications.
                        </p>

                        <button
                            onClick={() => window.location.href = '/workspaces'}
                            className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
                        >
                            Go to Workspace →
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                            <span className="text-2xl text-violet-400">▣</span>
                            <h3 className="mt-4 font-semibold">Workspaces</h3>
                            <p className="mt-2 text-sm leading-6 text-zinc-500">
                                Create separate spaces for your teams and manage
                                their members.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                            <span className="text-2xl text-blue-400">◈</span>
                            <h3 className="mt-4 font-semibold">Projects & Issues</h3>
                            <p className="mt-2 text-sm leading-6 text-zinc-500">
                                Organize projects, track issues, set priorities,
                                and assign tasks.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                            <span className="text-2xl text-emerald-400">♢</span>
                            <h3 className="mt-4 font-semibold">Team collaboration</h3>
                            <p className="mt-2 text-sm leading-6 text-zinc-500">
                                Work together using comments, project members,
                                and notifications.
                            </p>
                        </div>

                    </div>

                </main>
            </div>
        </div>
    )
}

export default Dashboard
