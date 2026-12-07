import type { SessionUser } from '#shared/types/session'
import type { UserRole } from '#shared/domain/roles'
import { ROLE_LABELS } from '#shared/domain/roles'
import { can, type Permission } from '#shared/domain/permissions'

export function useAuth() {
  const session = useState<SessionUser | null>('auth:session', () => null)

  const user = computed<SessionUser>(() => session.value ?? {
    id: '',
    name: '',
    email: '',
    role: 'client',
    customerId: null,
    initials: '',
    avatarColor: '#79cee8'
  })

  const isAuthenticated = computed(() => Boolean(session.value))
  const role = computed<UserRole>(() => session.value?.role ?? 'client')
  const roleLabel = computed(() => ROLE_LABELS[role.value])

  async function login(email: string, password: string): Promise<{ ok: boolean; statusCode?: number; message?: string }> {
    try {
      const response = await $fetch<{ user: SessionUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      session.value = response.user
      return { ok: true }
    } catch (error) {
      const value = error as { statusCode?: number; data?: { message?: string }; message?: string }
      return { ok: false, statusCode: value.statusCode ?? 0, message: value.data?.message ?? value.message }
    }
  }

  async function logout(): Promise<void> {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      session.value = null
    }
  }

  function allow(permission: Permission): boolean {
    return can(role.value, permission)
  }

  return { user, session, isAuthenticated, role, roleLabel, login, logout, allow }
}
