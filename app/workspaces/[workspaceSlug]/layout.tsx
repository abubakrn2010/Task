
'use client'

import { useEffect, useState } from 'react'
import { useParams, usePathname } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Project = {
    id: string
    name: string
    identifier: string
    description: string
    is_archived: boolean
}

const WorkspaceLayout = ({
    children,
}: {
    children: React.ReactNode
}) => {
    const params = useParams<{ workspaceSlug: string }>()
    const workspaceSlug = params.workspaceSlug
    const pathname = usePathname()

    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)

    const parts = pathname.split('/')
    const currentProjectId = parts[3] === 'projects' ? parts[4] : ''

    useEffect(() => {
        async function getProjects() {
            const token = getToken()

            if (!token) {
                setLoading(false)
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
            }

            setLoading(false)
        }

        getProjects()
    }, [workspaceSlug])

    const projectUrl = '/workspaces/' + workspaceSlug + '/projects/' + currentProjectId

    function NavLink({
        href,
        children,
        active,
    }: {
        href: string
        children: React.ReactNode
        active: boolean
    }) {
        return (
            <Link
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    active
                        ? 'bg-violet-500/15 text-violet-400'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
            >
                {children}
            </Link>
        )
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white">

            <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-white/10 bg-[#111113] lg:flex">

                <div className="border-b border-white/10 p-5">
                    <Link href="/dashboard" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold">
                            T
                        </div>

                        <div>
                            <h1 className="font-bold">TaskFlow</h1>
                            <p className="text-xs text-zinc-500">Project management</p>
                        </div>
                    </Link>
                </div>

                <div className="flex-1 overflow-y-auto p-4">

                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Main menu
                    </p>

                    <div className="space-y-1">
                        <NavLink href="/dashboard" active={false}>
                            <span>▦</span>
                            Dashboard
                        </NavLink>

                        <NavLink
                            href={'/workspaces/' + workspaceSlug}
                            active={pathname === '/workspaces/' + workspaceSlug}
                        >
                            <span>▣</span>
                            Workspace overview
                        </NavLink>
                    </div>

                    <div className="mb-3 mt-8 flex items-center justify-between px-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Projects
                        </p>

                        <Link
                            href={'/workspaces/' + workspaceSlug + '/projects'}
                            className="text-lg text-zinc-500 hover:text-white"
                        >
                            +
                        </Link>
                    </div>

                    {loading ? (
                        <p className="px-3 py-3 text-xs text-zinc-500">
                            Loading projects...
                        </p>
                    ) : projects.length === 0 ? (
                        <p className="px-3 py-3 text-xs text-zinc-500">
                            No projects yet
                        </p>
                    ) : (
                        <div className="space-y-1">
                            {projects.filter(project => !project.is_archived).map(project => (
                                <Link
                                    key={project.id}
                                    href={'/workspaces/' + workspaceSlug + '/projects/' + project.id}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                                        currentProjectId === project.id
                                            ? 'bg-violet-500/15 text-violet-400'
                                            : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-xs font-bold">
                                        {project.name.charAt(0).toUpperCase()}
                                    </span>

                                    <span className="truncate">{project.name}</span>
                                </Link>
                            ))}
                        </div>
                    )}

                    {currentProjectId && (
                        <>
                            <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                                Current project
                            </p>

                            <div className="space-y-1">

                                <NavLink
                                    href={projectUrl}
                                    active={pathname === projectUrl}
                                >
                                    <span>◈</span>
                                    Overview
                                </NavLink>

                                <NavLink
                                    href={projectUrl + '/issues'}
                                    active={pathname.includes('/issues')}
                                >
                                    <span>☷</span>
                                    Issues
                                </NavLink>

                                <NavLink
                                    href={projectUrl + '/settings'}
                                    active={pathname.includes('/settings')}
                                >
                                    <span>⚙</span>
                                    States & Labels
                                </NavLink>

                            </div>
                        </>
                    )}

                </div>

                <div className="border-t border-white/10 p-4">
                    <p className="truncate px-3 text-xs text-zinc-500">
                        Workspace: {workspaceSlug}
                    </p>

                    <Link
                        href="/dashboard"
                        className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                        <span>←</span>
                        Back to dashboard
                    </Link>
                </div>

            </aside>

            <main className="min-h-screen lg:pl-64">
                {children}
            </main>

        </div>
    )
}

export default WorkspaceLayout
