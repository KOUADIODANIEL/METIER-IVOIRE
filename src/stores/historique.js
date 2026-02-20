  import { defineStore } from "pinia";
  import { api } from "src/boot/axios";
  import { Notify } from "quasar";

  export const useHistoriqueStore = defineStore("Historique", {
    state: () => ({
      historiques: [],
      historique: {},
    }),

    actions: {
      // Recharger la liste des categories
      async getAll() {
        await api
          .get("historiques/")
          .then((response) => {
            this.historiques = response.data;
          })
          .catch(() => {
            Notify.create({
              position: "top",
              message: "Échec du chargement des historiques. Vérifiez le backend.",
              type: "negative",
            });
          });
      },

  //     // Créer un rôle sans authentification
  //     async create(payload) {
  //       await api
  //         .post("categories/add/", payload)
  //         .then(() => {
  //           Notify.create({
  //             position: "top",
  //             message: "Le rôle a été créé avec succès.",
  //             type: "positive",
  //           });
  //         })
  //         .catch(() => {
  //           Notify.create({
  //             position: "top",
  //             message: "Échec lors de la création du rôle.",
  //             type: "negative",
  //           });
  //         });
  //     },

  //     async getById(id) {
  //       return await api.get(`categories/${id}/`)
  //         .then(res => res.data)
  //         .catch(() => {
  //           Notify.create({
  //             position: "top",
  //             message: "Impossible de récupérer ce rôle.",
  //             type: "negative",
  //           });
  //           return null;
  //         });
  //     },

  //     // ✅ Mettre à jour un rôle
  //     // async update(id, payload) {
  //     //   await api
  //     //     .put(`roles/${id}/change/`, payload)
  //     //     .then(() => {
  //     //       Notify.create({
  //     //         position: "top",
  //     //         message: "Le rôle a été modifié avec succès.",
  //     //         type: "positive",
  //     //       });
  //     //     })
  //     //     .catch(() => {
  //     //       Notify.create({
  //     //         position: "top",
  //     //         message: "Échec lors de la modification du rôle.",
  //     //         type: "negative",
  //     //       });
  //     //     });
  //     // },
  //     async update(id, payload) {
  //     await api
  //     .put(`categories/${id}/change/`, payload)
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
  //     .delete(`categories/${id}/delete/`)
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
