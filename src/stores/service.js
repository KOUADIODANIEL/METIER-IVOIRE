import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { Notify } from "quasar";

export const useServiceStore = defineStore("Service", {
  state: () => ({
    services: [],
    service: {},
  }),

  actions: {
    async getAll() {
      await api
        .get("services/")
        .then((response) => {
          this.services = response.data;
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec du chargement des demandes de service. Vérifiez le backend.",
            type: "negative",
          });
        });
    },

    async update(id, payload) {
  await api
    .patch(`services/${id}/change/`, payload)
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


    async deleteService(id) {
    await api
    .delete(`services/${id}/delete/`)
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
