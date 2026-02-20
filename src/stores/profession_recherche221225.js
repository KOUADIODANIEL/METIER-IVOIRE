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


  async searchProfessions(params) {
    const response = await api.get("professions/", { params })
    this.professions = response.data.results
    this.total = response.data.total
  },

  reset() {
    this.professions = []
    this.total = 0
  },


    async create(payload) {
      await api
        .post("professions/add/", payload)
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

    // ✅ Créer un rôle sans authentification
    // async create(payload) {
    //   await api
    //     .post("roles/add/", payload)
    //     .then(() => {
    //       Notify.create({
    //         position: "top",
    //         message: "Le rôle a été créé avec succès.",
    //         type: "positive",
    //       });
    //     })
    //     .catch(() => {
    //       Notify.create({
    //         position: "top",
    //         message: "Échec lors de la création du rôle.",
    //         type: "negative",
    //       });
    //     });
    // },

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

//     async update(id, payload) {
//   await api
//     .put(`roles/${id}/change/`, payload)
//     .then(() => {
//       Notify.create({
//         position: "top",
//         message: "Le rôle a été modifié avec succès.",
//         type: "positive",
//       });
//       this.getAll(); // recharger la liste
//     })
//     .catch(() => {
//       Notify.create({
//         position: "top",
//         message: "Échec lors de la modification du rôle.",
//         type: "negative",
//       });
//     });
// },


//     async deleteRole(id) {
//   await api
//     .delete(`roles/${id}/delete/`)
//     .then(() => {
//       Notify.create({
//         position: "top",
//         message: "Le rôle a été supprimé avec succès.",
//         type: "positive",
//       });
//       this.getAll(); // Recharger la liste
//     })
//     .catch(() => {
//       Notify.create({
//         position: "top",
//         message: "Échec lors de la suppression du rôle.",
//         type: "negative",
//       });
//     });
// }

  },

  persist: true,
});
