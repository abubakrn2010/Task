
'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { getToken, removeToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Workspace = {
    id: string
    name: string
    slug: string
    owner_id: string
    created_at: string
    updated_at: string
}

const Workspaces = () => {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const [modal, setModal] = useState('')
    const [selected, setSelected] = useState<Workspace | null>(null)

    const [name, setName] = useState('')
    const [slug, setSlug] = useState('')

    function makeSlug(value: string) {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
    }

    async function getWorkspaces() {
        const token = getToken()

        if (!token) {
            removeToken()
            window.location.href = '/login'
            return
        }

        try {
            const { data } = await axios.get(api + '/workspaces/', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setWorkspaces(Array.isArray(data) ? data : data.data || [])
        } catch (error: any) {
            console.error(error)

            if (error.response?.status === 401) {
                removeToken()
                window.location.href = '/login'
            } else {
                setError('Could not load workspaces. Please try again.')
            }
        }

        setLoading(false)
    }

    useEffect(() => {
        getWorkspaces()
    }, [])

    function openCreate() {
        setSelected(null)
        setName('')
        setSlug('')
        setError('')
        setModal('create')
    }

    function openEdit(workspace: Workspace) {
        setSelected(workspace)
        setName(workspace.name)
        setSlug(workspace.slug)
        setError('')
        setModal('edit')
    }

    async function saveWorkspace(e: any) {
        e.preventDefault()

        const token = getToken()

        if (!token) {
            removeToken()
            window.location.href = '/login'
            return
        }

        setSaving(true)
        setError('')

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }

            if (modal === 'create') {
                const { data } = await axios.post(
                    api + '/workspaces/',
                    {
                        name: name,
                        slug: slug || makeSlug(name)
                    },
                    config
                )

                setWorkspaces([...workspaces, data])
            }

            if (modal === 'edit' && selected) {
                const { data } = await axios.patch(
                    api + '/workspaces/' + selected.slug,
                    {
                        name: name,
                        slug: slug
                    },
                    config
                )

                setWorkspaces(workspaces.map(item =>
                    item.id === selected.id ? data : item
                ))
            }

            setModal('')
            setSelected(null)
        } catch (error: any) {
            console.error(error)
            setError('Could not save workspace. Please try again.')
        }

        setSaving(false)
    }

    async function deleteWorkspace() {
        if (!selected) return

        const token = getToken()

        if (!token) {
            removeToken()
            window.location.href = '/login'
            return
        }

        setSaving(true)
        setError('')

        try {
            await axios.delete(api + '/workspaces/' + selected.slug, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setWorkspaces(workspaces.filter(item => item.id !== selected.id))
            setModal('')
            setSelected(null)
        } catch (error: any) {
            console.error(error)
            setError('Could not delete workspace. Please try again.')
        }

        setSaving(false)
    }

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
                    <p className="text-xs text-zinc-500">Workspace area</p>
                    <p className="mt-1 text-sm font-semibold">All workspaces</p>
                    <p className="mt-1 text-xs text-zinc-600">
                        {workspaces.length} workspaces
                    </p>
                </div>

                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Main menu
                </p>

                <div className="space-y-1">
                    <button
                        onClick={() => window.location.href = '/dashboard'}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                        <span>▦</span>
                        Dashboard
                    </button>

                    <div className="flex items-center gap-3 rounded-xl bg-violet-500/10 px-4 py-3 text-sm font-medium text-violet-400">
                        <span>▣</span>
                        Workspace
                    </div>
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
                        <h2 className="font-semibold">Workspace</h2>
                        <p className="text-xs text-zinc-500">
                            Manage all your workspaces
                        </p>
                    </div>

                </header>

                <main className="mx-auto max-w-7xl p-5 sm:p-8">

                    <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                        <div>
                            <p className="mb-2 text-sm font-medium text-violet-400">
                                YOUR WORKSPACES
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                All workspaces
                            </h1>

                            <p className="mt-3 text-sm text-zinc-500">
                                Create and manage your teams and projects.
                            </p>
                        </div>

                        <button
                            onClick={openCreate}
                            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
                        >
                            + New workspace
                        </button>

                    </div>

                    {error && !modal && (
                        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Your workspaces</h2>
                            <p className="mt-1 text-xs text-zinc-500">
                                Select a workspace to open its projects.
                            </p>
                        </div>

                        <span className="rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-xs text-zinc-400">
                            {workspaces.length} total
                        </span>
                    </div>

                    {loading ? (
                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-12 text-center text-sm text-zinc-500">
                            Loading workspaces...
                        </div>
                    ) : workspaces.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111113] px-6 py-20 text-center">

                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-3xl text-violet-400">
                                ▣
                            </div>

                            <h3 className="text-lg font-semibold">
                                No workspaces yet
                            </h3>

                            <p className="mt-2 text-sm text-zinc-500">
                                Create your first workspace to get started.
                            </p>

                            <button
                                onClick={openCreate}
                                className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
                            >
                                Create workspace
                            </button>

                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                            {workspaces.map((workspace, index) => (
                                <div
                                    key={workspace.id}
                                    className="rounded-2xl border border-white/10 bg-[#111113] p-5 transition hover:border-violet-500/40 hover:bg-[#151518]"
                                >

                                    <div className="mb-6 flex items-start justify-between">

                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-lg font-bold text-violet-400">
                                            {workspace.name.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openEdit(workspace)}
                                                className="rounded-lg px-3 py-2 text-xs text-zinc-400 transition hover:bg-white/10 hover:text-white"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setSelected(workspace)
                                                    setError('')
                                                    setModal('delete')
                                                }}
                                                className="rounded-lg px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                    </div>

                                    <h3 className="text-lg font-semibold">
                                        {workspace.name}
                                    </h3>

                                    <p className="mt-2 truncate text-xs text-zinc-500">
                                        {workspace.slug}
                                    </p>

                                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">

                                        <span className="text-xs text-zinc-600">
                                            Workspace {index + 1}
                                        </span>

                                        <button
                                            onClick={() => window.location.href = '/workspaces/' + workspace.slug}
                                            className="text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                                        >
                                            Open workspace →
                                        </button>

                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </main>
            </div>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

                    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#18181b] p-6 shadow-2xl">

                        {modal === 'delete' ? (
                            <>
                                <h2 className="text-xl font-bold">
                                    Delete workspace?
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Are you sure you want to delete "{selected?.name}"?
                                    This action cannot be undone.
                                </p>

                                {error && (
                                    <p className="mt-4 text-sm text-red-400">
                                        {error}
                                    </p>
                                )}

                                <div className="mt-8 flex justify-end gap-3">

                                    <button
                                        onClick={() => setModal('')}
                                        className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={deleteWorkspace}
                                        disabled={saving}
                                        className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-red-500 disabled:opacity-50"
                                    >
                                        {saving ? 'Deleting...' : 'Delete'}
                                    </button>

                                </div>
                            </>
                        ) : (
                            <>
                                <h2 className="text-xl font-bold">
                                    {modal === 'create' ? 'Create workspace' : 'Edit workspace'}
                                </h2>

                                <p className="mt-2 text-sm text-zinc-500">
                                    Enter your workspace information below.
                                </p>

                                <form onSubmit={saveWorkspace} className="mt-6 space-y-5">

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                                            Workspace name
                                        </label>

                                        <input
                                            value={name}
                                            onChange={(e) => {
                                                setName(e.target.value)

                                                if (modal === 'create') {
                                                    setSlug(makeSlug(e.target.value))
                                                }
                                            }}
                                            placeholder="My workspace"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                                            Workspace slug
                                        </label>

                                        <input
                                            value={slug}
                                            onChange={(e) => setSlug(e.target.value)}
                                            placeholder="my-workspace"
                                            required
                                            className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
                                        />

                                        <p className="mt-2 text-xs text-zinc-600">
                                            Used in your workspace URL.
                                        </p>
                                    </div>

                                    {error && (
                                        <p className="text-sm text-red-400">
                                            {error}
                                        </p>
                                    )}

                                    <div className="flex justify-end gap-3 pt-3">

                                        <button
                                            type="button"
                                            onClick={() => setModal('')}
                                            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
                                        >
                                            {saving ? 'Saving...' : modal === 'create' ? 'Create' : 'Save changes'}
                                        </button>

                                    </div>

                                </form>
                            </>
                        )}

                    </div>
                </div>
            )}

        </div>
    )
}

export default Workspaces
