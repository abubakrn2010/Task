'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Issue = {
  id: string
  sequence_id: number | string
  title: string
  description: string | null
  state_id: string
  priority: string
  parent_id: string | null
  estimate_points: number | null
  start_date: string | null
  due_date: string | null
  sort_order: number
  assignees: any[]
  labels: any[]
}

type StateItem = {
  id: string
  name: string
  color: string
}

type LabelItem = {
  id: string
  name: string
  color: string
}

type Comment = {
  id: string
  body: string
  parent_comment_id: string | null
  created_at: string
  author: {
    id: string
    display_name: string
    avatar_url: string | null
  }
}

type RelationIssue = {
  id: string
  sequence_id: number | string
  title: string
  priority: string
  state_id: string
  project_id: string
}

type Relation = {
  id: string
  issue_id: string
  related_issue_id: string
  relation_type: string
  related_issue: RelationIssue
}

type Relations = {
  blocks: Relation[]
  blocked_by: Relation[]
  relates_to: Relation[]
  duplicates: Relation[]
}

type Activity = {
  id: string
  action: string
  field: string | null
  old_value: string | null
  new_value: string | null
  created_at: string
  actor: {
    display_name: string
    avatar_url: string | null
  }
}

type Attachment = {
  id: string
  file_name: string
  file_size: number
  mime_type: string
  created_at: string
  download_url: string
  uploaded_by: {
    display_name: string
  }
}

export default function IssueDetailsPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const projectId = params.projectId as string
  const issueId = params.issueId as string

  const base = `${api}/workspaces/${workspaceSlug}/projects/${projectId}`
  const issueUrl = `${base}/issues/${issueId}`

  const [issue, setIssue] = useState<Issue | null>(null)
  const [states, setStates] = useState<StateItem[]>([])
  const [labels, setLabels] = useState<LabelItem[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [relations, setRelations] = useState<Relations>({
    blocks: [],
    blocked_by: [],
    relates_to: [],
    duplicates: []
  })
  const [activity, setActivity] = useState<Activity[]>([])
  const [attachments, setAttachments] = useState<Attachment[]>([])

  const [tab, setTab] = useState('comments')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [stateId, setStateId] = useState('')
  const [priority, setPriority] = useState('medium')
  const [parentId, setParentId] = useState('')
  const [estimate, setEstimate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [dueDate, setDueDate] = useState('')

  const [assigneeId, setAssigneeId] = useState('')
  const [labelId, setLabelId] = useState('')
  const [commentBody, setCommentBody] = useState('')
  const [replyTo, setReplyTo] = useState('')
  const [editCommentId, setEditCommentId] = useState('')
  const [editCommentBody, setEditCommentBody] = useState('')

  const [relatedIssueId, setRelatedIssueId] = useState('')
  const [relationType, setRelationType] = useState('relates_to')
  const [file, setFile] = useState<File | null>(null)

  const headers = { Authorization: `Bearer ${getToken()}` }

  async function getIssue() {
    try {
      const { data } = await axios.get(issueUrl, { headers })

      setIssue(data)
      setTitle(data.title || '')
      setDescription(data.description || '')
      setStateId(data.state_id || '')
      setPriority(data.priority || 'medium')
      setParentId(data.parent_id || '')
      setEstimate(data.estimate_points === null ? '' : String(data.estimate_points))
      setStartDate(data.start_date || '')
      setDueDate(data.due_date || '')
    } catch (error) {
      console.error(error)
      setError('Could not load issue.')
    } finally {
      setLoading(false)
    }
  }

  async function getOptions() {
    try {
      const [stateResponse, labelResponse] = await Promise.all([
        axios.get(`${base}/states/`, { headers }),
        axios.get(`${base}/labels/`, { headers })
      ])

      setStates(stateResponse.data)
      setLabels(labelResponse.data)
    } catch (error) {
      console.error(error)
    }
  }

  async function getComments() {
    try {
      const { data } = await axios.get(`${issueUrl}/comments/`, { headers })
      setComments(data)
    } catch (error) {
      console.error(error)
    }
  }

  async function getRelations() {
    try {
      const { data } = await axios.get(`${issueUrl}/relations/`, { headers })
      setRelations(data)
    } catch (error) {
      console.error(error)
    }
  }

  async function getActivity() {
    try {
      const { data } = await axios.get(`${issueUrl}/activity/?limit=50`, { headers })
      setActivity(data.data)
    } catch (error) {
      console.error(error)
    }
  }

  async function getAttachments() {
    try {
      const { data } = await axios.get(`${issueUrl}/attachments/`, { headers })
      setAttachments(data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    getIssue()
    getOptions()
    getComments()
    getRelations()
    getActivity()
    getAttachments()
  }, [workspaceSlug, projectId, issueId])

  async function updateIssue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    try {
      const body = {
        title,
        description,
        state_id: stateId || null,
        priority,
        parent_id: parentId || null,
        estimate_points: estimate ? Number(estimate) : null,
        start_date: startDate || null,
        due_date: dueDate || null
      }

      const { data } = await axios.patch(issueUrl, body, { headers })
      setIssue({ ...issue!, ...data })
      setError('')
    } catch (error) {
      console.error(error)
      setError('Could not update issue.')
    }
  }

  async function addAssignee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      await axios.post(
        `${issueUrl}/assignees`,
        { user_id: assigneeId },
        { headers }
      )
      setAssigneeId('')
      getIssue()
    } catch (error) {
      console.error(error)
      setError('Could not add assignee.')
    }
  }

  async function removeAssignee(userId: string) {
    try {
      await axios.delete(`${issueUrl}/assignees/${userId}`, { headers })
      getIssue()
    } catch (error) {
      console.error(error)
      setError('Could not remove assignee.')
    }
  }

  async function addLabel(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      await axios.post(
        `${issueUrl}/labels`,
        { label_id: labelId },
        { headers }
      )
      setLabelId('')
      getIssue()
    } catch (error) {
      console.error(error)
      setError('Could not add label.')
    }
  }

  async function removeLabel(id: string) {
    try {
      await axios.delete(`${issueUrl}/labels/${id}`, { headers })
      getIssue()
    } catch (error) {
      console.error(error)
      setError('Could not remove label.')
    }
  }

  async function addComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      await axios.post(
        `${issueUrl}/comments/`,
        {
          body: commentBody,
          parent_comment_id: replyTo || null
        },
        { headers }
      )

      setCommentBody('')
      setReplyTo('')
      getComments()
    } catch (error) {
      console.error(error)
      setError('Could not add comment.')
    }
  }

  async function saveComment(commentId: string) {
    try {
      await axios.patch(
        `${issueUrl}/comments/${commentId}`,
        { body: editCommentBody },
        { headers }
      )

      setEditCommentId('')
      setEditCommentBody('')
      getComments()
    } catch (error) {
      console.error(error)
      setError('Could not edit comment. Only the author or an admin can edit it.')
    }
  }

  async function deleteComment(commentId: string) {
    if (!window.confirm('Delete this comment?')) return

    try {
      await axios.delete(`${issueUrl}/comments/${commentId}`, { headers })
      getComments()
    } catch (error) {
      console.error(error)
      setError('Could not delete comment.')
    }
  }

  async function addRelation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      await axios.post(
        `${issueUrl}/relations/`,
        {
          related_issue_id: relatedIssueId,
          relation_type: relationType
        },
        { headers }
      )

      setRelatedIssueId('')
      getRelations()
    } catch (error) {
      console.error(error)
      setError('Could not add relation.')
    }
  }

  async function deleteRelation(linkId: string) {
    if (!window.confirm('Delete this relation?')) return

    try {
      await axios.delete(`${issueUrl}/relations/${linkId}`, { headers })
      getRelations()
    } catch (error) {
      console.error(error)
      setError('Could not delete relation.')
    }
  }

  async function uploadAttachment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return

    try {
     
      const { data } = await axios.post(
        `${issueUrl}/attachments/`,
        {
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type || 'application/octet-stream'
        },
        { headers }
      )

     
      await axios.put(data.upload.url, file, {
        headers: data.upload.headers
      })

      setFile(null)
      getAttachments()
    } catch (error) {
      console.error(error)
      setError('Could not upload attachment.')
    }
  }

  async function deleteAttachment(attachmentId: string) {
    if (!window.confirm('Delete this attachment?')) return

    try {
    
      await axios.delete(`${base}/attachments/${attachmentId}`, { headers })
      getAttachments()
    } catch (error) {
      console.error(error)
      setError('Could not delete attachment.')
    }
  }

  async function deleteIssue() {
    if (!window.confirm('Delete this issue?')) return

    try {
      await axios.delete(issueUrl, { headers })
      window.location.href = `/workspaces/${workspaceSlug}/projects/${projectId}/issues`
    } catch (error) {
      console.error(error)
      setError('Could not delete issue.')
    }
  }

  function stateName(id: string) {
    return states.find(item => item.id === id)?.name || 'Unknown'
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString()
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-zinc-400">
        Loading issue...
      </main>
    )
  }

  if (!issue) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-white">
        {error || 'Issue not found.'}
      </main>
    )
  }

  const relationGroups = [
    { name: 'Blocks', key: 'blocks' as const },
    { name: 'Blocked by', key: 'blocked_by' as const },
    { name: 'Relates to', key: 'relates_to' as const },
    { name: 'Duplicates', key: 'duplicates' as const }
  ]

  return (
    <main className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/workspaces/${workspaceSlug}/projects/${projectId}/issues`}
          className="text-sm text-zinc-400 hover:text-white"
        >
          ← Back to issues
        </Link>

        <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-500">
              Issue #{issue.sequence_id}
            </p>
            <h1 className="mt-2 text-3xl font-semibold">{issue.title}</h1>
          </div>

          <button
            onClick={deleteIssue}
            className="rounded-lg border border-red-500/30 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
          >
            Delete issue
          </button>
        </div>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_320px]">
          <section>
            <form
              onSubmit={updateIssue}
              className="rounded-xl border border-zinc-800 bg-[#111113] p-6"
            >
              <h2 className="mb-5 text-lg font-semibold">Issue details</h2>

              <label className="mb-2 block text-sm text-zinc-300">Title</label>
              <input
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
              />

              <label className="mb-2 block text-sm text-zinc-300">
                Description
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="mb-4 min-h-32 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">State</label>
                  <select
                    value={stateId}
                    onChange={e => setStateId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  >
                    {states.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                    <option value="none">None</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Parent issue ID
                  </label>
                  <input
                    value={parentId}
                    onChange={e => setParentId(e.target.value)}
                    placeholder="Optional UUID"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Estimate points
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={estimate}
                    onChange={e => setEstimate(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Start date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Due date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  />
                </div>
              </div>

              <button className="mt-5 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium hover:bg-indigo-400">
                Save changes
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-2 border-b border-zinc-800">
              {[
                ['comments', 'Comments'],
                ['relations', 'Relations'],
                ['activity', 'Activity'],
                ['attachments', 'Attachments']
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={`px-4 py-3 text-sm ${
                    tab === value
                      ? 'border-b-2 border-indigo-400 text-white'
                      : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'comments' && (
              <section className="mt-5 space-y-4">
                <form
                  onSubmit={addComment}
                  className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
                >
                  <h2 className="mb-3 font-medium">
                    {replyTo ? 'Write a reply' : 'Add a comment'}
                  </h2>
                  {replyTo && (
                    <button
                      type="button"
                      onClick={() => setReplyTo('')}
                      className="mb-3 text-xs text-zinc-400 hover:text-white"
                    >
                      Cancel reply
                    </button>
                  )}
                  <textarea
                    required
                    value={commentBody}
                    onChange={e => setCommentBody(e.target.value)}
                    placeholder="Write your comment..."
                    className="min-h-24 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                  <button className="mt-3 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">
                    Send comment
                  </button>
                </form>

                {comments.map(comment => (
                  <div
                    key={comment.id}
                    className={`rounded-xl border border-zinc-800 bg-[#111113] p-5 ${
                      comment.parent_comment_id ? 'ml-8' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">
                          {comment.author?.display_name || 'Unknown user'}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {formatDate(comment.created_at)}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setReplyTo(comment.id)
                            setTab('comments')
                          }}
                          className="text-xs text-indigo-300 hover:text-indigo-200"
                        >
                          Reply
                        </button>
                        <button
                          onClick={() => {
                            setEditCommentId(comment.id)
                            setEditCommentBody(comment.body)
                          }}
                          className="text-xs text-zinc-400 hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteComment(comment.id)}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {editCommentId === comment.id ? (
                      <div className="mt-4">
                        <textarea
                          value={editCommentBody}
                          onChange={e => setEditCommentBody(e.target.value)}
                          className="min-h-20 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm"
                        />
                        <div className="mt-2 flex gap-3">
                          <button
                            onClick={() => saveComment(comment.id)}
                            className="text-sm text-indigo-300"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditCommentId('')}
                            className="text-sm text-zinc-400"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 whitespace-pre-wrap text-sm text-zinc-300">
                        {comment.body}
                      </p>
                    )}
                  </div>
                ))}

                {comments.length === 0 && (
                  <p className="rounded-xl border border-zinc-800 p-6 text-sm text-zinc-500">
                    No comments yet.
                  </p>
                )}
              </section>
            )}

            {tab === 'relations' && (
              <section className="mt-5 space-y-4">
                <form
                  onSubmit={addRelation}
                  className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
                >
                  <h2 className="mb-4 font-medium">Add issue relation</h2>
                  <input
                    required
                    value={relatedIssueId}
                    onChange={e => setRelatedIssueId(e.target.value)}
                    placeholder="Related issue UUID"
                    className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  />
                  <select
                    value={relationType}
                    onChange={e => setRelationType(e.target.value)}
                    className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  >
                    <option value="blocks">Blocks</option>
                    <option value="blocked_by">Blocked by</option>
                    <option value="relates_to">Relates to</option>
                    <option value="duplicates">Duplicates</option>
                  </select>
                  <button className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">
                    Add relation
                  </button>
                </form>

                {relationGroups.map(group => (
                  <div
                    key={group.key}
                    className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
                  >
                    <h3 className="mb-3 font-medium">{group.name}</h3>
                    {relations[group.key].length === 0 ? (
                      <p className="text-sm text-zinc-500">No issues.</p>
                    ) : (
                      relations[group.key].map(relation => (
                        <div
                          key={relation.id}
                          className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 py-3 first:border-0"
                        >
                          <div>
                            <p className="text-xs text-zinc-500">
                              #{relation.related_issue?.sequence_id}
                            </p>
                            <p className="text-sm">
                              {relation.related_issue?.title || relation.related_issue_id}
                            </p>
                          </div>
                          <button
                            onClick={() => deleteRelation(relation.id)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </section>
            )}

            {tab === 'activity' && (
              <section className="mt-5 rounded-xl border border-zinc-800 bg-[#111113] p-5">
                {activity.length === 0 ? (
                  <p className="text-sm text-zinc-500">No activity found.</p>
                ) : (
                  <div className="space-y-5">
                    {activity.map(item => (
                      <div key={item.id} className="border-b border-zinc-800 pb-4 last:border-0">
                        <p className="text-sm">
                          <span className="font-medium">
                            {item.actor?.display_name || 'Someone'}
                          </span>{' '}
                          <span className="text-zinc-400">{item.action}</span>
                          {item.field && (
                            <span className="text-zinc-300"> · {item.field}</span>
                          )}
                        </p>
                        {(item.old_value || item.new_value) && (
                          <p className="mt-1 text-xs text-zinc-500">
                            {item.old_value || 'Empty'} → {item.new_value || 'Empty'}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-zinc-600">
                          {formatDate(item.created_at)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === 'attachments' && (
              <section className="mt-5 space-y-4">
                <form
                  onSubmit={uploadAttachment}
                  className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
                >
                  <h2 className="mb-4 font-medium">Upload attachment</h2>
                  <input
                    type="file"
                    onChange={e => setFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-4 file:py-2 file:text-sm file:text-white"
                  />
                  <button
                    disabled={!file}
                    className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400 disabled:opacity-50"
                  >
                    Upload file
                  </button>
                </form>

                <div className="overflow-hidden rounded-xl border border-zinc-800">
                  {attachments.map(item => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-[#111113] p-4 last:border-0"
                    >
                      <div>
                        <a
                          href={item.download_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-indigo-300 hover:text-indigo-200"
                        >
                          {item.file_name}
                        </a>
                        <p className="mt-1 text-xs text-zinc-500">
                          {(item.file_size / 1024).toFixed(1)} KB · {item.mime_type}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteAttachment(item.id)}
                        className="text-sm text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  ))}

                  {attachments.length === 0 && (
                    <p className="bg-[#111113] p-6 text-sm text-zinc-500">
                      No attachments yet.
                    </p>
                  )}
                </div>
              </section>
            )}
          </section>

          <aside className="space-y-5">
            <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
              <h2 className="mb-4 font-semibold">Assignees</h2>

              <form onSubmit={addAssignee} className="space-y-3">
                <input
                  required
                  value={assigneeId}
                  onChange={e => setAssigneeId(e.target.value)}
                  placeholder="User UUID"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm"
                />
                <button className="w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium hover:bg-indigo-400">
                  Add assignee
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {(issue.assignees || []).map((person: any) => {
                  const id = person.user_id || person.id
                  const name = person.display_name || person.user?.display_name || person.email || id

                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-zinc-900 p-3"
                    >
                      <span className="truncate text-sm">{name}</span>
                      <button
                        onClick={() => removeAssignee(id)}
                        className="text-xs text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  )
                })}
                {(!issue.assignees || issue.assignees.length === 0) && (
                  <p className="text-sm text-zinc-500">No assignees.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
              <h2 className="mb-4 font-semibold">Labels</h2>

              <form onSubmit={addLabel} className="space-y-3">
                <select
                  required
                  value={labelId}
                  onChange={e => setLabelId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm"
                >
                  <option value="">Select label</option>
                  {labels.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
                <button className="w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium hover:bg-indigo-400">
                  Add label
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2">
                {(issue.labels || []).map((item: any) => {
                  const id = item.label_id || item.id
                  const label = item.name || item.label?.name || labels.find(label => label.id === id)?.name || id

                  return (
                    <span
                      key={id}
                      className="flex items-center gap-2 rounded-full bg-zinc-800 px-3 py-1.5 text-xs"
                    >
                      {label}
                      <button
                        onClick={() => removeLabel(id)}
                        className="text-red-400"
                      >
                        ×
                      </button>
                    </span>
                  )
                })}
                {(!issue.labels || issue.labels.length === 0) && (
                  <p className="text-sm text-zinc-500">No labels.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
              <h2 className="mb-3 font-semibold">Information</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">State</span>
                  <span>{stateName(issue.state_id)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">Priority</span>
                  <span>{issue.priority}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">Estimate</span>
                  <span>{issue.estimate_points ?? '—'}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">Due date</span>
                  <span>{issue.due_date || '—'}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}