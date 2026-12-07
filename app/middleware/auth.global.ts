const PUBLIC_ROUTES = new Set(['/', '/login'])

/** Закрывает приватные страницы на уровне маршрутов (сервер всё равно проверяет доступ). */
export default defineNuxtRouteMiddleware((to) => {
  const session = useState('auth:session')

  if (PUBLIC_ROUTES.has(to.path)) return
  if (to.path.startsWith('/requests') || to.path.startsWith('/dashboard') || to.path.startsWith('/profile') || to.path.startsWith('/admin')) {
    if (!session.value) {
      return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
    }
  }
})
