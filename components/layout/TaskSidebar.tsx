
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import axios from 'axios'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Workspace = {
    id: string
    name: string
    slug: string
}

type Project = {
    id: string
    name: string
    identifier: string
    is_archived: boolean
}

const TaskSidebar = () => {
    const pathname = usePathname()

    const [workspaces, setWorkspaces] = useState<Workspace[]>([])
    const [projects, setProjects] = useState<Project[]>([])
    const [workspaceSlug, setWorkspaceSlug] = useState('')
    const [showWorkspaces, setShowWorkspaces] = useState(false)
    const [loading, setLoading] = useState(true)

    const parts = pathname.split('/')
    const routeWorkspace = parts[1] === 'workspaces' && parts[2] !== 'undefined'
        ? parts[2]
        : ''

    const projectId = parts[3] === 'projects' ? parts[4] : ''

    useEffect(() => {
        async function getWorkspaces() {
            const token = getToken()

            if (!token) {
                setLoading(false)
                return
            }

            try {
                const { data } = await axios.get(api + '/workspaces/', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const result = Array.isArray(data) ? data : data.data || []

                setWorkspaces(result)

                if (routeWorkspace) {
                    setWorkspaceSlug(routeWorkspace)
                } else if (result.length > 0) {
                    setWorkspaceSlug(result[0].slug)
                }

            } catch (error) {
                console.error(error)
            }

            setLoading(false)
        }

        getWorkspaces()
    }, [routeWorkspace])

    useEffect(() => {
        async function getProjects() {
            const token = getToken()

            if (!token || !workspaceSlug) {
                setProjects([])
                return
            }

            try {
                const { data } = await axios.get(
                    api + '/workspaces/' + workspaceSlug + '/projects/',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                setProjects(Array.isArray(data) ? data : data.data || [])

            } catch (error) {
                console.error(error)
                setProjects([])
            }
        }

        getProjects()
    }, [workspaceSlug])

    const currentWorkspace = workspaces.find(
        item => item.slug === workspaceSlug
    )

    const projectUrl = '/workspaces/' + workspaceSlug + '/projects/' + projectId

    return (
        <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-white/10 bg-[#111113] lg:flex">

            <div className="border-b border-white/10 p-5">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold">
                        T
                    </div>

                    <div>
                        <h1 className="font-bold text-white">TaskFlow</h1>
                        <p className="text-xs text-zinc-500">Project management</p>
                    </div>
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto p-4">

                <div className="relative mb-7">

                    <button
                        onClick={() => setShowWorkspaces(!showWorkspaces)}
                        className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#1b1b1f] p-3 text-left transition hover:bg-[#242428]"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 font-bold text-violet-400">
                            {currentWorkspace?.name?.charAt(0).toUpperCase() || 'W'}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                Workspace
                            </p>

                            <p className="truncate text-sm font-semibold text-white">
                                {loading ? 'Loading...' : currentWorkspace?.name || 'Select workspace'}
                            </p>
                        </div>

                        <span className="text-zinc-400">⌄</span>
                    </button>

                    {showWorkspaces && (
                        <div className="absolute left-0 top-full z-50 mt-2 w-full rounded-xl border border-white/10 bg-[#202024] p-2 shadow-2xl">

                            <p className="px-3 py-2 text-xs font-semibold text-zinc-500">
                                YOUR WORKSPACES
                            </p>

                            {workspaces.map(workspace => (
                                <button
                                    key={workspace.id}
                                    onClick={() => {
                                        setWorkspaceSlug(workspace.slug)
                                        setShowWorkspaces(false)
                                        window.location.href = '/workspaces/' + workspace.slug
                                    }}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-bold text-violet-400">
                                        {workspace.name.charAt(0).toUpperCase()}
                                    </span>

                                    <span className="truncate">{workspace.name}</span>

                                    {workspace.slug === workspaceSlug && (
                                        <span className="ml-auto text-violet-400">✓</span>
                                    )}
                                </button>
                            ))}

                            <div className="my-2 border-t border-white/10" />

                            <Link
                                href="/workspaces"
                                onClick={() => setShowWorkspaces(false)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-violet-400 transition hover:bg-violet-500/10"
                            >
                                <span className="text-lg">+</span>
                                Add workspace
                            </Link>
                        </div>
                    )}

                </div>

                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    General
                </p>

                <div className="space-y-1">

                    <Link
                        href="/dashboard"
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                            pathname === '/dashboard'
                                ? 'bg-violet-500/15 text-violet-400'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                        <span>▦</span>
                        Dashboard
                    </Link>

                    <Link
                        href="/workspaces"
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                            pathname === '/workspaces'
                                ? 'bg-violet-500/15 text-violet-400'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                        <span>▣</span>
                        Workspace
                    </Link>

                </div>

                {workspaceSlug && (
                    <>
                        <div className="mb-3 mt-8 flex items-center justify-between px-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                                Projects
                            </p>

                            <Link
                                href={'/workspaces/' + workspaceSlug + '/projects'}
                                className="text-lg text-zinc-500 hover:text-white"
                                title="View projects"
                            >
                                +
                            </Link>
                        </div>

                        <div className="space-y-1">

                            {projects.filter(project => !project.is_archived).map(project => (
                                <Link
                                    key={project.id}
                                    href={'/workspaces/' + workspaceSlug + '/projects/' + project.id}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                                        projectId === project.id
                                            ? 'bg-violet-500/15 text-violet-400'
                                            : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-bold">
                                        {project.name.charAt(0).toUpperCase()}
                                    </span>

                                    <span className="truncate">{project.name}</span>
                                </Link>
                            ))}

                            {!loading && projects.length === 0 && (
                                <p className="px-3 py-2 text-xs text-zinc-600">
                                    No projects yet
                                </p>
                            )}

                        </div>
                    </>
                )}

                {projectId && (
                    <>
                        <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Current project
                        </p>

                        <div className="space-y-1">

                            <Link
                                href={projectUrl}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                                    pathname === projectUrl
                                        ? 'bg-violet-500/15 text-violet-400'
                                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                ◈ Overview
                            </Link>

                            <Link
                                href={projectUrl + '/issues'}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                                    pathname.includes('/issues')
                                        ? 'bg-violet-500/15 text-violet-400'
                                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                ☷ Issues
                            </Link>

                            <Link
                                href={projectUrl + '/settings'}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                                    pathname.includes('/settings')
                                        ? 'bg-violet-500/15 text-violet-400'
                                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                ⚙ States & Labels
                            </Link>

                        </div>
                    </>
                )}

            </div>

            <div className="border-t border-white/10 p-4">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                >
                    ← Back to dashboard
                </Link>
            </div>

        </aside>
    )
}

export default TaskSidebar
