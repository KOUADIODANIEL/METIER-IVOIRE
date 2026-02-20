import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { Notify } from "quasar";

export const useCategorieStore = defineStore("Categorie", {
  state: () => ({
    categories: [],
    categorie: {},
  }),

  actions: {
    // Recharger la liste des categories
    async getAll() {
      await api
        .get("categories/")
        .then((response) => {
          this.categories = response.data;
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec du chargement des categories. Vérifiez le backend.",
            type: "negative",
          });
        });
    },

    async getCategoriesWithTotals() {
      const res = await api.get('categories/professions/')
      this.categories = res.data
    },

    async getProfessionsByCategory(id) {
      const res = await api.get(`categories/${id}/groupes/`)
      this.categories = res.data.results
      this.total = res.data.total
    },


    // Créer un rôle sans authentification
    async create(payload) {
      await api
        .post("categories/add/", payload)
        .then(() => {
          Notify.create({
            position: "top",
            message: "Le rôle a été créé avec succès.",
            type: "positive",
          });
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec lors de la création du rôle.",
            type: "negative",
          });
        });
    },

    async getById(id) {
      return await api.get(`categories/${id}/`)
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

    // ✅ Mettre à jour un rôle
    // async update(id, payload) {
    //   await api
    //     .put(`categories/${id}/change/`, payload)
    //     .then(() => {
    //       Notify.create({
    //         position: "top",
    //         message: "Le rôle a été modifié avec succès.",
    //         type: "positive",
    //       });
    //     })
    //     .catch(() => {
    //       Notify.create({
    //         position: "top",
    //         message: "Échec lors de la modification du rôle.",
    //         type: "negative",
    //       });
    //     });
    // },
    async update(id, payload) {
    await api
    .put(`categories/${id}/change/`, payload)
    .then(() => {
      Notify.create({
        position: "top",
        message: "Le rôle a été modifié avec succès.",
        type: "positive",
      });
      this.getAll(); // recharger la liste
    })
    .catch(() => {
      Notify.create({
        position: "top",
        message: "Échec lors de la modification du rôle.",
        type: "negative",
      });
    });
},


    async deleteRole(id) {
  await api
    .delete(`categories/${id}/delete/`)
    .then(() => {
      Notify.create({
        position: "top",
        message: "Le rôle a été supprimé avec succès.",
        type: "positive",
      });
      this.getAll(); // Recharger la liste
    })
    .catch(() => {
      Notify.create({
        position: "top",
        message: "Échec lors de la suppression du rôle.",
        type: "negative",
      });
    });
}

  },

  persist: true,
});
