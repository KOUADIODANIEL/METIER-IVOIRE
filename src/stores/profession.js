import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { Notify } from "quasar";
import { data } from "autoprefixer";

export const useProfessionStore = defineStore("Profession", {
  state: () => ({
    professions: [],
    profession: {},
  }),

  actions: {
    // ✅ Récupérer tous les rôles
    async getAll() {
      await api
        .get("professions/")
        .then((response) => {
          this.professions = response.data;
          console.log(data)
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec du chargement des rôles. Vérifiez le backend.",
            type: "negative",
          });
        });
    },

    async getCategoriesStats() {
      const res = await api.get("professions/categories/");
      this.categoriesStats = res.data;
    },

    async getByCategory(categoryId) {
      const res = await api.get(`professions/by-category/${categoryId}/`);
      this.categoryResults = res.data.results;
      return res.data;
    },

    // async getById(id) {
    //   const res = await api.get(`professions/${id}/`);
    //   this.profession = res.data;
    //   return res.data;
    // },

    async getCategoriesWithTotals() {
      const res = await api
      .get('professions/categories/')
      this.professions = res.data
    },


    async getProfessionsByCategory(id) {
      const res = await api.get(`professions/${id}/categories/`)
      this.professions = res.data.results
      this.total = res.data.total
    },

    async create(payload) {
      await api
        .post("professions/add/", payload)
        .then(() => {
          Notify.create({
            position: "top",
            message: "Le compte professionnel a été créé avec succès.",
            type: "positive",
          });
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec lors de la création du compte professionnel.",
            type: "negative",
          });
        });
    },

    async getById(id) {
      return await api.get(`professions/${id}/`)
        .then(res => res.data)
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Impossible de récupérer ce rôle.",
            type: "negative",
          });
          return null;
        });
    },

    // Mettre à jour un compte professionnel
    async update(id, payload) {
      await api
        .put(`professions/${id}/change/`, payload)
        .then(() => {
          Notify.create({
            position: "top",
            message: "Le compte professionnel a été modifié avec succès.",
            type: "positive",
          });
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec lors de la modification du compte professionnel.",
            type: "negative",
          });
        });
    },

  },

  persist: true,
});
