import { defineStore } from 'pinia'
import { api } from 'boot/axios' // import api from 'boot/axios'

export const useFlashStore = defineStore('flash', {
  state: () => ({
    flashes: [],
    activeFlashes: []
  }),

  actions: {
    async fetchActive() {
      const res = await api.get('flash/active/')
      this.activeFlashes = res.data
    },

    async fetchAll() {
      const res = await api.get('flash/list/')
      this.flashes = res.data
    },

    async toggle(id) {
      await api.patch(`flash/toggle/${id}/`)
      await this.fetchAll()
      await this.fetchActive()
    },

    async create(payload) {
      await api.post('flash/create/', payload)
      await this.fetchAll()
    }
  }
})
