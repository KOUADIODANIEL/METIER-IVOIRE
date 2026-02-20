import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { Notify } from "quasar";

export const useUtilisateurStore = defineStore("Utilisateur", {
  state: () => ({
    utilisateurs: [],
    utilisateur: {},
    // utilisateur: null,
    token: null,
    refresh: null,
    isAuthenticated: false,

  }),
//   getters: {
//   isAdmin() {
//     return this.utilisateur?.profile_user === "administrateur";
//   }
// },

  actions: {
    // Recharger la liste des utilisateurs
    async getAll() {
      await api
        .get("utilisateurs/")
        .then((response) => {
          this.utilisateurs = response.data;
        })
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Échec du chargement des utilisateurs. Vérifiez le backend.",
            type: "negative",
          });
        });
    },

async create(payload) {
  const formData = new FormData();
  for (const key in payload) {
    formData.append(key, payload[key]);
  }
  await api.post("utilisateurs/add/", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  })
  .then(() => {
    Notify.create({
      position: "top",
      message: "L'utilisateur a été créé avec succès.",
      type: "positive",
      timeout: 1500,
    });
  })
  .catch((err) => {
    console.log("ERREUR UPD USER:", err.response?.data)
    Notify.create({
      position: "top",
      message: "Échec lors de la création de l'utilisateur.",
      type: "negative",
    });
  });
},

    async getById(id) {
      return await api.get(`utilisateurs/${id}/`)
        .then(res => res.data)
        .catch(() => {
          Notify.create({
            position: "top",
            message: "Impossible de récupérer cet utilisateur.",
            type: "negative",
          });
          return null;
        });
    },
async update(id, payload) {
  const formData2 = new FormData();

  for (const key in payload) {
    if (key === "password" || key === "confirm_password") continue;
    if (key === "groups" && (!payload.groups || payload.groups.length === 0)) {
      continue;
    }
    if (key === "photo_profile") {
      if (payload.photo_profile instanceof File) {
        formData2.append("photo_profile", payload.photo_profile);
      }
      continue;
    }
    formData2.append(key, payload[key]);
  }
  for (let pair of formData2.entries()) {
  console.log("🔍 FORM DATA:", pair[0], "=", pair[1]);
}
    await api
    .put(`utilisateurs/${id}/change/`, formData2, {
      headers: { "Content-Type": "multipart/form-data" }
    })
    .then(() => {
      Notify.create({
        position: "top",
        message: "Utilisateur modifié avec succès.",
        type: "positive",
      });
      this.getAll();
    })
    .catch((err) => {
      console.log("❌ ERREUR UPD USER:", err.response?.data);
      Notify.create({
        position: "top",
        message: "Erreur lors de la modification.",
        type: "negative",
      });
    });
},

    async deleteUtilisateur(id) {
  await api
    .delete(`utilisateurs/${id}/delete/`)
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
},
async changePassword(id, newPassword) {
  try {
    const formData = new FormData();
    formData.append('password', newPassword);

    await api.put(`utilisateurs/${id}/change_password/`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    Notify.create({
      position: 'top',
      message: 'Mot de passe modifié avec succès',
      type: 'positive'
    });

  } catch (err) {
    console.log("❌ ERREUR CHANGE PASSWORD:", err.response?.data);
    Notify.create({
      position: 'top',
      message: 'Erreur lors du changement de mot de passe',
      type: 'negative'
    });
  }
},

// async login(payload) {
//       try {
//         const res = await api.post("utilisateurs/login/", payload);
//         console.log("UTILISATEUR RECU :", res.data.utilisateur);
//         this.token = res.data.access;
//         this.refresh = res.data.refresh;
//         this.utilisateur = res.data.utilisateur;

//         api.defaults.headers.common["Authorization"] = `Bearer ${this.token}`;

//         this.isAuthenticated = true; // <-- mettre à jour ici
//         // ✅ stocker le token pour que la session survive au reload
//         localStorage.setItem("token", this.token);
//         localStorage.setItem("refresh", this.refresh);
//         Notify.create({
//           message: "Bienvenue sur Metiers Ivoire",
//           icon: "check_circle",
//           color: "positive",
//           position: "top",
//           timeout: 2000,
//           classes: "premium-animation",
//         });
//         return true;
//       }
//       catch (err) {
//         console.log("❌ LOGIN ERROR:", err.response?.data);
//         this.isAuthenticated = false;
//         Notify.create({
//           message: "Échec de la connexion. Vérifiez vos identifiants.",
//           icon: "error",
//           color: "negative",
//           position: "top",
//           timeout: 2500,
//           classes: "premium-animation",
//         });
//         return false;
//       }
//     },
async login(payload) {
      try {
        console.log("LOGIN PAYLOAD =", payload);
        const res = await api.post("utilisateurs/login/", payload);
        this.token = res.data.access;
        this.refresh = res.data.refresh;
        this.utilisateur = res.data.utilisateur;
        api.defaults.headers.common["Authorization"] = `Bearer ${this.token}`;
        this.isAuthenticated = true;
        localStorage.setItem("token", this.token);
        localStorage.setItem("refresh", this.refresh);
        Notify.create({
          message: "Bienvenue sur la plateforme des professionnels de Metiers en cote d'Ivoire",
          icon: "check_circle",
          color: "positive",
          position: "top",
          timeout: 2000
        });
        return true;
      } catch (err) {
        console.log("LOGIN ERROR:", err.response?.data);
        this.isAuthenticated = false;
        this.utilisateur = null;
        Notify.create({
          message: "Échec de la connexion. Vérifiez vos identifiants.",
          icon: "error",
          color: "negative",
          position: "top",
          timeout: 2500
        });
        return false;
      }
    },

// logout() {
//       this.token = null;
//       this.refresh = null;
//       this.utilisateur = null;
//       this.isAuthenticated = false;
//       delete api.defaults.headers.common["Authorization"];
//     },
logout() {
      this.token = null;
      this.refresh = null;
      this.utilisateur = null;
      this.isAuthenticated = false;
      delete api.defaults.headers.common["Authorization"];
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
    },

    async init() {
  const token = localStorage.getItem("token")
  if (token) {
    this.token = token
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`
    this.isAuthenticated = true

    try {
      const res = await api.get("utilisateurs/auth/me/")
      this.utilisateur = res.data
    } catch (err) {
      console.log("Impossible de récupérer l'utilisateur :", err)
      this.logout()
    }
  }
},

async fetchMe() {
  try {
    // si token existe dans localStorage, on le met dans axios
    const token = localStorage.getItem("token");
    if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    const res = await api.get("utilisateurs/auth/me/");
    this.utilisateur = res.data;
    this.isAuthenticated = true;
  } catch (e) {
    console.log("❌ ME ERROR:", e);
    this.isAuthenticated = false;
    this.utilisateur = null;
  }
},

  },

  persist: true,
});
