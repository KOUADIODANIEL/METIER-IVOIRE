<script setup>
import { ref, computed } from 'vue'
import { useUtilisateurStore } from 'src/stores/user'
import { useRouter } from 'vue-router'

const userStore = useUtilisateurStore()
const router = useRouter()

const leftDrawerOpen = ref(false)

// Menu Admin
const linksListAdmin = [
  { title: 'Users', icon: 'settings', to: 'utilisateurs' },
  { title: 'Roles', icon: 'checklist_rtl', to: 'roles' },
]

// Menu Gestion (toujours visible)
const linksListGestion = [
  { title: 'Professions', icon: 'work', to: 'professions' },
  { title: 'Demandes services', icon: 'help_center', to: 'services' },
  { title: 'Notations', icon: 'edit_note', to: 'notations' },
  { title: 'Historiques', icon: 'view_timeline', to: 'historiques' },
  { title: 'Categories', icon: 'category', to: 'categories' },
]

// Utilisateur connecté ?
const isLoggedIn = computed(() => userStore.isAuthenticated)

// Admin ?
const isAdmin = computed(
  () => isLoggedIn.value && userStore.utilisateur?.profile_user === 'administrateur',
)

// ADMINISTRATION visible uniquement si admin connecté
const filteredAdminLinks = computed(() => {
  return isAdmin.value ? linksListAdmin : []
})

// GESTION visible dans tous les cas
const filteredGestionLinks = computed(() => linksListGestion)

const logout = () => {
  userStore.logout()
  router.push({ name: 'login' })
}

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const goToLogin = () => router.push({ name: 'login' })
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white" height-hint="58">
      <q-toolbar class="bg-secondary">
        <q-btn dense round icon="menu" @click="toggleLeftDrawer" class="bg-negative text-white" />

        <q-toolbar-title>
          <q-btn label="Metiers Ivoire v1.0" flat to="/" />
        </q-toolbar-title>

        <div class="q-gutter-sm row items-center no-wrap">
          <q-btn
            v-if="isLoggedIn"
            @click="logout"
            label="Déconnexion"
            icon="logout"
            color="negative"
            unelevated
          />
          <q-btn
            v-else
            @click="goToLogin"
            label="Se connecter"
            icon="login"
            color="orange"
            unelevated
          />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="bg-grey-3" :width="250">
      <q-scroll-area class="fit">
        <q-list padding>
          <!-- Identifiants visibles SEULEMENT quand connecté -->
          <q-item class="bg-grey-3" v-if="isLoggedIn">
            <q-item-section>
              <q-item-label overline>
                Connecté(e) :
                <strong
                  >{{ userStore.utilisateur?.first_name }}
                  {{ userStore.utilisateur?.last_name }}</strong
                >
              </q-item-label>
              <q-item-label caption>
                Commune : <strong>{{ userStore.utilisateur?.commune }}</strong>
              </q-item-label>
              <q-item-label caption>
                Métier : <strong>{{ userStore.utilisateur?.metier }}</strong>
              </q-item-label>
              <q-item-label caption>
                Statut : <strong>{{ userStore.utilisateur?.is_active }}</strong>
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <!-- ADMINISTRATION (SEULEMENT si admin connecté) -->
        <q-separator spaced v-if="filteredAdminLinks.length" />
        <q-item-label header v-if="filteredAdminLinks.length">ADMINISTRATION</q-item-label>

        <q-list>
          <q-item
            v-for="link in filteredAdminLinks"
            :key="link.to"
            clickable
            v-ripple
            :to="{ name: link.to }"
            exact
            active-class="text-white bg-primary"
          >
            <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
            <q-item-section>{{ link.title }}</q-item-section>
          </q-item>
        </q-list>

        <!-- GESTION (TOUJOURS VISIBLE) -->
        <q-separator spaced />
        <q-item-label header>GESTION</q-item-label>

        <q-list>
          <q-item
            v-for="link in filteredGestionLinks"
            :key="link.to"
            clickable
            v-ripple
            :to="{ name: link.to }"
            exact
            active-class="text-white bg-primary"
          >
            <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
            <q-item-section>{{ link.title }}</q-item-section>
          </q-item>
        </q-list>
      </q-scroll-area>
    </q-drawer>
    <q-footer class="bg-grey-1 text-center" elevated>
      <div class="marquee-container">
        <span class="marquee-text">
          Groupement des professionnels de métiers en Côte d'Ivoire, by Adjoumani
        </span>
      </div>
    </q-footer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
<style scoped>
.marquee-container {
  width: 100%;
  overflow: hidden;
  position: relative;
  background-color: #f5f5f5; /* optionnel */
}

.marquee-text {
  display: inline-block;
  white-space: nowrap;
  padding-left: 100%; /* départ à droite */
  animation: marquee 15s linear infinite;
  font-weight: bolder;
  color: rgb(212, 89, 0);
}

@keyframes marquee {
  0% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(-100%);
  }
}

.tit-q {
  font-weight: bolder;
  font-size: 1em;
  color: rgb(212, 89, 0);
  text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.5);
}
</style>
