import { useCallback, useRef, useState } from 'react'

export const API_BASE_URL = 'http://localhost:3000'
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again.'
export const AUTH_USER_NAME_KEY = 'taskflow.userName'

export async function readMutationResponse(response, fallbackMessage, onUnauthorized) {
  if (response.status === 401 && onUnauthorized) {
    onUnauthorized()
    throw new Error(SESSION_EXPIRED_MESSAGE)
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an invalid response.')
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || fallbackMessage)
  }

  return result
}

export function useAuthSession() {
  const [authStatus, setAuthStatus] = useState('checking')
  const authStatusRef = useRef('checking')
  const [userName, setUserName] = useState(
    () => window.sessionStorage.getItem(AUTH_USER_NAME_KEY) || '',
  )
  const [authNotice, setAuthNotice] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [taskRefreshVersion, setTaskRefreshVersion] = useState(0)

  const expireSession = useCallback((message) => {
    window.sessionStorage.removeItem(AUTH_USER_NAME_KEY)
    setUserName('')
    setAuthNotice(message)
    authStatusRef.current = 'anonymous'
    setAuthStatus('anonymous')
    setTaskRefreshVersion((version) => version + 1)
  }, [])

  const handleSessionExpired = useCallback(() => {
    expireSession(SESSION_EXPIRED_MESSAGE)
  }, [expireSession])

  const handleAuthenticated = useCallback((user) => {
    window.sessionStorage.setItem(AUTH_USER_NAME_KEY, user.name)
    setUserName(user.name)
    setAuthNotice('')
    setLogoutError('')
    authStatusRef.current = 'authenticated'
    setAuthStatus('authenticated')
    setTaskRefreshVersion((version) => version + 1)
  }, [])

  const markAuthenticated = useCallback(() => {
    authStatusRef.current = 'authenticated'
    setAuthStatus('authenticated')
  }, [])

  async function logout() {
    if (loggingOut) {
      return
    }

    setLoggingOut(true)
    setLogoutError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      await readMutationResponse(response, 'Unable to log out.')
      window.sessionStorage.removeItem(AUTH_USER_NAME_KEY)
      setUserName('')
      setAuthNotice('You have been logged out.')
      authStatusRef.current = 'anonymous'
      setAuthStatus('anonymous')
      setTaskRefreshVersion((version) => version + 1)
    } catch (requestError) {
      setLogoutError(requestError.message || 'Unable to log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  function retrySessionCheck() {
    setTaskRefreshVersion((version) => version + 1)
  }

  function refreshTasks() {
    setTaskRefreshVersion((version) => version + 1)
  }

  return {
    authStatus,
    authStatusRef,
    userName,
    authNotice,
    loggingOut,
    logoutError,
    taskRefreshVersion,
    expireSession,
    handleSessionExpired,
    handleAuthenticated,
    markAuthenticated,
    logout,
    retrySessionCheck,
    refreshTasks,
  }
}
