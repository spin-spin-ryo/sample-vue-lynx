export interface LynxInputEvent {
  detail?: { value?: string }
}

export function lynxInputValue(event: LynxInputEvent): string {
  return event.detail?.value ?? ''
}

export function canLogin(email: string, password: string, submitting = false): boolean {
  return Boolean(email.trim() && password && !submitting)
}

export function canRegister(username: string, email: string, password: string, submitting = false): boolean {
  return Boolean(username.trim() && email.trim() && password.length >= 8 && !submitting)
}

export function canPublishArticle(title: string, description: string, body: string, saving = false): boolean {
  return Boolean(title.trim() && description.trim() && body.trim() && !saving)
}

export function addUniqueTag(tags: readonly string[], candidate: string): string[] {
  const tag = candidate.trim()
  return tag && !tags.includes(tag) ? [...tags, tag] : [...tags]
}

export function removeTag(tags: readonly string[], tag: string): string[] {
  return tags.filter(item => item !== tag)
}

export function paginationPageCount(count: number, pageSize: number): number {
  return Math.ceil(Math.max(0, count) / pageSize)
}

export function safeImageSource(source?: string | null): string {
  const value = source?.trim() ?? ''
  return /^https?:\/\//i.test(value) ? value : ''
}

export function avatarInitials(username: string): string {
  return username.trim().slice(0, 2).toUpperCase() || '?'
}
