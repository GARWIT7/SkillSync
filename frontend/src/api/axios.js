
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

let refreshPromise = null

// Attach access token to every API request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      localStorage.getItem('refreshToken')
    ) {
      originalRequest._retry = true

      try {
        if (!refreshPromise) {
  const refreshToken = localStorage.getItem('refreshToken')

  refreshPromise = axios.post(
    `${api.defaults.baseURL}users/token/refresh/`,
    { refresh: refreshToken }
  )
    .then((response) => {
      const newAccessToken = response.data.access

      localStorage.setItem('accessToken', newAccessToken)

      return newAccessToken
    })
    .finally(() => {
      refreshPromise = null
    })
}

const newAccessToken = await refreshPromise

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`

        return api(originalRequest)

      } catch (refreshError) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')

        window.location.href = '/'

        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api
