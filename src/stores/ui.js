import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    openProfessionForm: false
  })
})
