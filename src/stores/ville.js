import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { Notify } from "quasar";

export const useVilleStore = defineStore("ville", {
  state: () => ({
    villes: [],
    ville: {},
  }),

  actions: {
    // Recharger la liste des villes
    async getAll() {
      await api
        .get("villes/")
        .then((response) => {
          this.villes = response.data;
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec du chargement des villes. Vérifiez le backend.",
            type: "negative",
          });
        });
    },

    // Créer un rôle sans authentification
    async create(payload) {
      await api
        .post("villes/add/", payload)
        .then(() => {
          Notify.create({
            position: "top",
            message: "La ville ou du quartier a été créé avec succès.",
            type: "positive",
          });
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec lors de la création de la ville ou du quartier.",
            type: "negative",
          });
        });
    },

    async getById(id) {
      return await api.get(`villes/${id}/`)
        .then(res => res.data)
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Impossible de récupérer cette ville.",
            type: "negative",
          });
          return null;
        });
    },

    // ✅ Mettre à jour un rôle
    // async update(id, payload) {
    //   await api
    //     .put(`roles/${id}/change/`, payload)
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
    .put(`villes/${id}/change/`, payload)
    .then(() => {
      Notify.create({
        position: "top",
        message: "La ville a été modifiée avec succès.",
        type: "positive",
      });
      this.getAll(); // recharger la liste
    })
    .catch(() => {
      Notify.create({
        position: "top",
        message: "Échec lors de la modification de la ville.",
        type: "negative",
      });
    });
},


    async deleteVille(id) {
  await api
    .delete(`villes/${id}/delete/`)
    .then(() => {
      Notify.create({
        position: "top",
        message: "La ville ou quatier a été supprimée avec succès.",
        type: "positive",
      });
      this.getAll(); // Recharger la liste
    })
    .catch(() => {
      Notify.create({
        position: "top",
        message: "Échec lors de la suppression de la ville ou du quartier.",
        type: "negative",
      });
    });
}

  },

  persist: true,
});
