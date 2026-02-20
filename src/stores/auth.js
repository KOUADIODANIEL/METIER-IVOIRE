import { defineStore } from 'pinia'
import { api } from 'src/boot/axios'
import { Notify } from 'quasar'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    access: null,
    refresh: null,
    user: null,
    token_expiration: null,
    refreshInterval: null,
  }),
  actions: {
    async login(email, password) {
      try {
        const res = await api.post('utilisateurs/login/', { email, password })
        this.setTokens(res.data.access, res.data.refresh)
        this.user = res.data.user
        Notify.create({ type: 'positive', message: 'Connexion réussie' })
        return true
      } catch (err) {
        Notify.create({ type: 'negative', message: err.response?.data?.error || 'Erreur connexion' })
        return false
      }
    },

    setTokens(access, refresh) {
      this.access = access
      this.refresh = refresh
      const payload = JSON.parse(atob(access.split('.')[1]))
      this.token_expiration = payload.exp * 1000
      this.startAutoRefresh()
    },

    startAutoRefresh() {
      if (this.refreshInterval) clearInterval(this.refreshInterval)

      this.refreshInterval = setInterval(async () => {
        const now = Date.now()
        if (!this.token_expiration || now > this.token_expiration - 30000) { // 30s avant l'expiration
          await this.refreshToken()
        }
      }, 10000) // check toutes les 10 secondes
    },

    async refreshToken() {
      if (!this.refresh) return this.logout()
      try {
        const res = await api.post('utilisateurs/token/refresh/', { refresh: this.refresh })
        this.setTokens(res.data.access, this.refresh)
        console.log('Token rafraîchi automatiquement')
      } catch {
        this.logout()
        Notify.create({ type: 'negative', message: 'Session expirée, veuillez vous reconnecter.' })
      }
    },

    logout() {
      this.access = null
      this.refresh = null
      this.user = null
      this.token_expiration = null
      if (this.refreshInterval) clearInterval(this.refreshInterval)
      Notify.create({ type: 'positive', message: 'Déconnexion réussie' })
    },

    isAuthenticated() {
      return !!this.access && Date.now() < this.token_expiration
    },

    isAdmin() {
      return this.user?.profile_user === 'admin'
    },

    isClient() {
      return this.user?.profile_user === 'client'
    },
  },
  persist: true
})
