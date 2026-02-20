<script setup>
import { computed, ref , onMounted } from 'vue'
// import { computed, ref  } from 'vue'
import { useUtilisateurStore } from 'src/stores/user'
import { useRouter } from 'vue-router'
import { useUIStore } from 'src/stores/ui'
// import api from 'src/boot/axios'
import { api } from 'src/boot/axios'
import { useQuasar } from 'quasar'
import { useFlashStore } from 'stores/flash'

const flashStore = useFlashStore()
// const store = useFlashStore()
const slide = ref(0)

onMounted(() => {
  flashStore.fetchActive()
})

const messages = computed(() => flashStore.activeFlashes)

const userStore = useUtilisateurStore()
const router = useRouter()
const uiStore = useUIStore()
const email = ref('')
const $q = useQuasar()

const contact = ref({
  email: '',
  nom: '',
  objet: '',
  message: ''
})
const status = ref('neutral') // 'neutral', 'success', 'error'
const sending = ref(false)        // pour désactiver le bouton
const confirmation = ref('')      // texte de confirmation dans le card

// const envoyer = async () => {
//   if (!contact.value.nom || !contact.value.objet || !contact.value.message) {
//     $q.notify({ type: 'negative', message: 'Veuillez remplir tous les champs ✏️' })
//     return
//   }
//   const MIN_LOADING_TIME = 1000
//   $q.loading.show({ message: 'Envoi du message...' })
//   const startTime = Date.now()
//   try {
//     const response = await api.post('contact/', contact.value)
//     const elapsed = Date.now() - startTime
//     const remaining = MIN_LOADING_TIME - elapsed
//     if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining))

//     if (response.data.success) {
//       $q.notify({ type: 'positive', message: response.data.message })
//       contact.value.nom = ''
//       contact.value.objet = ''
//       contact.value.email = ''
//       contact.value.message = ''
//     }
//   } catch (error) {
//     console.error('Erreur contact:', error)
//     $q.notify({ type: 'negative', position: 'top', message: 'Oops ! Impossible d’envoyer le message 😅' })
//   } finally {
//     $q.loading.hide()
//   }
// }
const envoyer = async () => {
  confirmation.value = ''
  status.value = 'neutral'
  if (!contact.value.nom || !contact.value.objet || !contact.value.message) {
    $q.notify({ type: 'negative', position: 'top', message: 'Veuillez remplir tous les champs ✏️' })
    confirmation.value = '⚠️ Veuillez remplir tous les champs obligatoires.'
    status.value = 'error'
    return
  }

  // Validation email côté front
  if (contact.value.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(contact.value.email)) {
      $q.notify({ type: 'negative', position: 'top', message: 'Votre addreesse email est invalide' })
      // confirmation.value = '⚠️ Email invalide.'
      status.value = 'error'
      return
    }
  }
  sending.value = true
  $q.loading.show({ message: 'Envoi du message...' })
  const MIN_LOADING_TIME = 1200
  const startTime = Date.now()
  try {
    const response = await api.post('contact/', contact.value)
    const elapsed = Date.now() - startTime
    const remaining = MIN_LOADING_TIME - elapsed
    if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining))
    if (response.data.success) {
      confirmation.value = `✅ ${response.data.message}`
      contact.value.nom = ''
      contact.value.email = ''
      contact.value.objet = ''
      contact.value.message = ''
    }
    $q.notify({ type: 'positive', position: 'top', message: response.data.message })
  } catch (error) {
    console.error('Erreur contact:', error)
    $q.notify({ type: 'negative', position: 'top', message: 'Oops ! Impossible d’envoyer le message 😅' })
    // confirmation.value = '❌ Oops ! Impossible d’envoyer le message. Veuillez réessayer.'
    status.value = 'error'
  } finally {
    sending.value = false
    $q.loading.hide()
  }
}
const openForm = () => {
  uiStore.openProfessionForm = true
  router.push('/professions')
}

const subscribe = async () => {
  if (!email.value) {
    $q.notify({ type: 'negative', message: 'Veuillez entrer un email valide ✉️' })
    return
  }

  const MIN_LOADING_TIME = 1200 // durée minimum du loader en ms
  $q.loading.show({ message: 'Enregistrement en cours...' })

  const startTime = Date.now()

  try {
    const response = await api.post('newsletter/subscribe/', { email: email.value })

    // on calcule le temps écoulé
    const elapsed = Date.now() - startTime
    const remaining = MIN_LOADING_TIME - elapsed
    if (remaining > 0) {
      await new Promise(resolve => setTimeout(resolve, remaining)) // attendre le reste
    }

    if (response.data.created) {
      $q.notify({
        type: 'positive',
        position: 'top',
        message: `🎉 Merci ${email.value} ! Votre abonnement a été enregistré avec succès.`
      })
      email.value = '' // reset du champ
    } else {
      $q.notify({
        type: 'warning',
        position: 'top',
        message: `⚠️ Ce mail (${email.value}) est déjà abonné à la newsletter.`
      })
    }

  } catch (error) {
    console.error('ERREUR NEWSLETTER:', error)
    $q.notify({
      type: 'negative',
      position: 'top',
      message: 'Oops ! Une erreur est survenue. Veuillez réessayer 😅'
    })
  } finally {
    $q.loading.hide()
  }
}

// Menu Admin
const linksListAdmin = [
  { title: 'Users', icon: 'settings', to: 'utilisateurs' },
  { title: 'Roles', icon: 'checklist_rtl', to: 'roles' },
  { title: 'Historiques', icon: 'view_timeline', to: 'historiques' },
  { title: 'Villes Admin', icon: 'edit_note', to: 'villes-admin' },
  { title: 'Professions Admin', icon: 'work', to: 'professions-admin' },
  { title: 'Categories Admin', icon: 'category', to: 'categories-admin' },
  { title: 'Flash Admin', icon: 'help_center', to: 'flash-admin' },
]
// Menu Gestion
const linksListGestion = [
  { title: 'Accueil', icon: 'home', to: 'accueil' },
  { title: 'Professionnels', icon: 'work', to: 'professions' },
  { title: 'Demandes services', icon: 'help_center', to: 'services' },
  { title: 'Categories', icon: 'category', to: 'categories' },
  { title: 'Villes', icon: 'edit_note', to: 'villes' },
]
// Utilisateur connecté ?
const isLoggedIn = computed(() => userStore.isAuthenticated)

// Admin ?
const isAdmin = computed(() =>
  isLoggedIn.value && userStore.utilisateur?.profile_user === 'administrateur'
)
// const isProfessionnel = computed(() => {
//   return userStore.utilisateur?.profile_user === "professionnel" || userStore.utilisateur?.profile_user === "administrateur";
// });

// Filtres des liens
const filteredAdminLinks = computed(() => (isAdmin.value ? linksListAdmin : []))
const filteredGestionLinks = computed(() => linksListGestion)

// const logout = () => {
//   userStore.logout()
//   router.push({ name: 'login' })
// }
const logout = () => {
  userStore.logout()
  router.push({ name: 'login' })
}
const goToLogin = () => router.push({ name: 'login' })

const goToRegister = () => {
  router.push({ name: 'login' })
}
</script>

<template>
  <q-layout view="hHh lpR lFf">
  <!-- <q-layout view="lHh Lpr lFf"> -->
  <q-header elevated class="bg-white text-grey-9">
    <div class="tricolor-bar">
      <span class="orange"></span>
      <span class="white"></span>
      <span class="green"></span>
    </div>
      <div class="top-bar">
      <div class="row items-center q-px-lg full-width">
        <div class="top-text">
          <!-- <q-icon name="place" size="18px" /> -->
        <div class="subt-q"> BIENVENUE SUR REPERTOIRE METIERS IVOIRE
        </div>
          <span class="">
          </span>
        </div>
        <q-space />
        <!-- <q-btn flat round icon="dark_mode" /> -->
        <q-btn
           v-if="isLoggedIn"
            @click="logout"
            label="Déconnexion"
            icon="logout"
            color="negative"
            unelevated/>
        <!-- <q-btn
            v-else
            @click="goToLogin"
            label="Se connecter"
            icon="login"
            color="orange"
            unelevated
          /> -->
          <q-btn
  v-else
  label="Se connecter"
  icon="person"
  color="orange"
  glossy=""
  unelevated
>
  <q-menu
    anchor="bottom right"
    self="top right"
    transition-show="jump-down"
    transition-hide="jump-up"
  >
    <q-list style="min-width: 180px">
      <q-item clickable v-close-popup @click="goToLogin">
        <q-item-section avatar>
          <q-icon name="login" color="primary" />
        </q-item-section>
        <q-item-section>Se connecter</q-item-section>
      </q-item>

      <q-separator />
      <q-separator />
      <q-separator />
      <q-item clickable v-close-popup @click="goToRegister">
        <q-item-section avatar>
          <q-icon name="person_add" color="green"/>
        </q-item-section>
        <q-item-section>Votre compte</q-item-section>
      </q-item>
      <q-separator />
      <q-separator />
      <q-separator />
      <q-item clickable v-close-popup @click="goToRegister">
        <q-item-section avatar>
          <q-icon name="person_add" color="purple" />
        </q-item-section>
        <q-item-section>Créer un compte</q-item-section>
      </q-item>
    </q-list>
  </q-menu>
</q-btn>
      </div>
    </div>
<!--  -->
<!-- <div v-if="messages.length" class="flash-bar">
    <div class="flash-label">FLASH INFOS</div>
    <q-carousel
      v-model="slide"
      animated
      infinite
      autoplay
      arrows="false"
      navigation="false"
      height="40px"
      transition-prev="slide-right"
      transition-next="slide-left">
    <div class="flash-content">
    </div>
      <q-carousel-slide
        v-for="(m, i) in messages"
        :key="m.id"
        :name="i"
      >
        <div class="flash-text">
          {{ m.message }}
        </div>
      </q-carousel-slide>
    </q-carousel>
  </div> -->
  <div v-if="messages.length" class="flash-bar">
  <div class="flash-label">
    FLASH INFOS
  </div>

  <!-- <q-carousel
    v-model="slide"
    animated
    infinite
    autoplay
    :arrows="false"
    :navigation="false"
    height="48px"
    class="flash-carousel"
    transition-prev="slide-right"
    transition-next="slide-left"
  > -->
  <q-carousel
  v-model="slide"
  animated
  infinite
  autoplay
  :autoplay-interval="22000"
  :arrows="false"
  :navigation="false"
  height="48px"
  class="flash-carousel"
  transition-prev="fade"
  transition-next="fade"
>

    <q-carousel-slide
      v-for="(m, i) in messages"
      :key="m.id"
      :name="i"
      class="flash-slide"
    >
  <div class="flash-content">
    <div class="flash-text">
        {{ m.message }}
      </div>
  </div>
    </q-carousel-slide>
  </q-carousel>
</div>

<!-- <div class="flash-bar">
  <div class="flash-label">FLASH INFOS</div>

  <div class="flash-content">
    <div class="flash-text">
      Nos promotions prennent fin bientôt — Faites vite vos abonnements avant le
      <span class="deadline">31 / 01 / 2026 à minuit</span>
    </div>
  </div>
</div> -->
    <q-toolbar class="q-px-lg q-py-sm">
      <!-- LOGO -->
      <div class="row items-center q-gutter-sm">
        <q-avatar size="62px" color="green-1" text-color="green">
          <q-icon name="store" />
        </q-avatar>
        <div>
          <div class="text-weight-bold text-orange">Repertoire</div>
          <div class="text-caption text-green">CÔTE D'IVOIRE</div>
        </div>
      </div>
      <q-space />
      <!-- MENU HORIZONTAL -->
      <div class="row items-center q-gutter-lg">
        <q-btn
          v-for="link in filteredGestionLinks"
          :key="link.to"
          flat
          no-caps
          class="menu-link"
          :to="{ name: link.to }"
          :exact="true"
          active-class="menu-link-active"
        >
          {{ link.title }}
        </q-btn>

        <q-btn
          v-for="link in filteredAdminLinks"
          :key="link.to"
          flat
          no-caps
          class="menu-link"
          :to="{ name: link.to }"
          active-class="text-white bg-primary"
        >
          {{ link.title }}
        </q-btn>
      </div>
      <q-space />
      <q-btn
        rounded
        color="orange"
        text-color="white"
        icon="add"
        size="20px"
        label="Ajouter mon entreprise"
        class="q-px-lg q-mr-md q-ml-md q-mt-md q-mb-md"
        @click="openForm"
      />
    </q-toolbar>
  </q-header>
  <q-page-container class="bg-proj q-pa-md q-mb-md q-ml-md q-mr-md">
    <router-view />
  </q-page-container>
  <q-separator dark />

    <!-- <q-footer class="footer-bg "> -->
    <footer class="footer-bg">
  <div class="q-pa-xl">
    <div class="row q-col-gutter-xl">
      <div class="col-12 col-md-3">
        <div class="text-h3 text-bold q-mb-md text-white">Repertoire ProMétiers</div>
        <p class="text-grey-4 text-h5">
          L'annuaire de référence des professionnels de metiers de Côte d'Ivoire.
          Trouvez facilement les services dont vous avez besoin près de chez vous.
        </p>
        <div class="row q-gutter-md q-mt-md">
          <q-btn flat round icon="fab fa-facebook" />
          <q-btn flat round icon="fab fa-twitter" />
          <q-btn flat round icon="fab fa-instagram" />
          <q-btn flat round icon="fab fa-linkedin" />
        </div>
      </div>
      <div class="col-12 col-md-3">
        <div class="text-h3 text-bold q-mb-md text-white">Liens rapides</div>
        <ul class="footer-list">
          <li><a href="#">Toutes les entreprises</a></li>
          <li><a href="#">Catégories</a></li>
          <li><a href="#">Villes</a></li>
          <li class="text-red">
            <a href="#" class="text-red">🩸 Pharmacies de Garde</a>
          </li>
          <li><a href="#">Blog</a></li>
          <li><a href="#">Ajouter une entreprise</a></li>
          <li class="text-orange">
            <a href="#" class="text-orange">👑 Nos tarifs</a>
          </li>
          <li>
            <div class="q-mt-lg">
              <q-btn label="Voir Statistiques" size="lg" color="orange" to="stats" />

          </div>
          </li>

        </ul>

      </div>
      <div class="col-12 col-md-3">
        <div class="text-h3 text-bold q-mb-md text-white">Support</div>
        <ul class="footer-list">
          <li><a href="#">Centre d'aide</a></li>
          <li><a href="#">Nous contacter</a></li>
          <li><a href="#">FAQ</a></li>
          <li><a href="#">Signaler un problème</a></li>
        </ul>
      </div>
      <div class="col-12 col-md-3">
        <div class="text-h3 text-bold q-mb-md text-white">Légal</div>
        <ul class="footer-list">
          <li><a href="#">Mentions légales</a></li>
          <li><a href="#">Politique de confidentialité</a></li>
          <li><a href="#">Conditions d'utilisation</a></li>
          <li><a href="#">Politique des cookies</a></li>
        </ul>
      </div>



  <div class="col-12 col-md-6 my-card">
    <div class="newsletter-box q-pa-xl">
      <div class="newsletter-icon q-mb-md">
        <q-icon name="mail" size="48px" color="white" />
      </div>
      <div class="text-h4 text-bold text-white q-mb-sm">
        Newsletter (Restez informé)
      </div>
      <div class="text-subtitle1 text-grey-3 q-mb-lg">
        Inscrivez-vous à la newsletter pour recevoir des informations <br>
        liées à RepertoireMetiers et à son environnement !
      </div>
      <q-input
        filled
        outlined
        glossy
        v-model="email"
        placeholder="Votre email"
        class="newsletter-input q-mb-md bg-white"
      />
      <q-btn
        rounded
        size="lg"
        color="white"
        text-color="orange"
        class="full-width"
        icon="send"
        label="S'abonner"
        @click="subscribe"
      />
    </div>
  </div>
  <div class="col-12 col-md-6 my-card">
    <div class="newsletter-box q-pa-xl">
      <div class="text-h4 text-bold text-white q-mb-sm">
        Nous contacter <q-icon name="sms"></q-icon>
      </div>
      <q-input
        filled
        outlined
        glossy
        v-model="contact.email"
        placeholder="Votre adresse email"
        class="newsletter-input q-mb-md bg-white"
      />
      <q-input
        filled
        outlined
        glossy
        v-model="contact.nom"
        placeholder="Votre nom"
        class="newsletter-input q-mb-md bg-white"
      />
      <q-input
        filled
        outlined
        glossy
        v-model="contact.objet"
        placeholder="Objet"
        class="newsletter-input q-mb-md bg-white"
      />
      <q-input
        filled
        outlined
        glossy
        v-model="contact.message"
        type="textarea"
        placeholder="Message"
        class="newsletter-input q-mb-md bg-white"
      />
      <q-btn
        rounded
        size="lg"
        color="green"
        text-color="white"
        class="full-width category-btn"
        icon="send"
        :label="sending ? 'Envoi...' : 'Envoyer'"
        :disable="sending"
        @click="envoyer"
      />
       <div v-if="confirmation" class="q-mt-md text-white">
        {{ confirmation }}
      </div>
    </div>
  </div>
  </div>
  </div>
  <q-separator dark />
  <div class="row items-center q-pa-md text-grey-5 text-h5">
    <div class="col-12 col-md-6">
      © 2025 Annuaire des Professionnels de MetiersCI.<br>Tous droits réservés.
    </div>
    <div class="col-12 col-md-6 text-right">
      Groupement des professionnels de métiers en Côte d'Ivoire. <br>by Adjoumani
    </div>
  </div>
</footer>
</q-layout>
</template>

<style scoped>
.flash-bar {
  display: flex;
  align-items: center;
  width: 100%;
  background: #000;
  overflow: hidden;
}

.flash-label {
  background: orange;
  color: #000;
  font-weight: bold;
  padding: 0 20px;
  height: 48px;
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.flash-carousel {
  flex: 1;
}

.flash-slide {
  display: flex;
  align-items: center;
  justify-content: center;
  display: inline-flex;
  align-items: center;
  gap: 80px; /* espace entre messages */
  /* animation: scroll-left 15s linear infinite; */
}



/* .flash-bar {
  display: flex;
  align-items: center;
  width: 100%;
  background: #000;
  color: #fff;
  overflow: hidden;
} */

/* .flash-label {
  background: orange;
  color: #000;
  font-weight: bold;
  padding: 10px 20px;
  white-space: nowrap;
} */

.flash-marquee {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.flash-text {
  display: inline-block;
  white-space: nowrap;
  padding-left: 75%;
  animation: scroll-flash 20s linear infinite;
  font-size: 30px;
  font-weight: 600;
  /* color: #920707; */
  font-family: Georgia, "Times New Roman", Times, serif;
  text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.9);
  color: rgb(248, 4, 4);
}

@keyframes scroll-flash {
  0% {
    transform: translateX(20%);
  }
  100% {
    transform: translateX(-100%);
  }
}
/* @keyframes marquee {
  0%   { transform: translateX(0%); }
  100% { transform: translateX(-100%); }
} */


  .q-menu {
  border-radius: 12px;
}

.q-item:hover {
  background: rgba(255, 152, 0, 0.08);
  color: white;
}

  .subt-q {
  margin-left: 410px;
  font-weight: bolder;
  font-size: 1.4em;
  letter-spacing: 0.2em;
  /* color: orangered; */
  font-family: Georgia, "Times New Roman", Times, serif;
  text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.9);
  color: rgb(2, 41, 148);
  /* letter-spacing: 2px; */
  font-size: 30px;
}
.category-btn:hover {
  background: #d35400;
  color: white;
}
  .my-card{
     /* width: 100%; */
    max-width: 2500px;
    /* background-color: #fff; */
  }

.newsletter-box {
  background: linear-gradient(135deg, #7b6cff, #6b5cff);
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 15px 40px rgba(0,0,0,.2);
}

.newsletter-input .q-field__control {
  background: rgba(255,255,255,0.25) !important;
  color: white;
}

.newsletter-input input::placeholder {
  color: rgba(255,255,255,0.7);
}

.newsletter-box {
  background: linear-gradient(135deg, #7b6cff, #6b5cff);
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 15px 40px rgba(0,0,0,.2);
  transition: all 0.4s ease;
}

/* .newsletter-box:hover {
  transform: translateY(-6px) scale(1.01);
  box-shadow: 0 25px 60px rgba(0,0,0,.35);
} */

@media (max-width: 600px) {
  .newsletter-box {
    padding: 24px !important;
    border-radius: 16px;
  }

  .newsletter-box .text-h4 {
    font-size: 1.3rem;
  }
}

.flash-bar {
  display: flex;
  align-items: center;
  border: 1px solid #e0e0e0;
  background: #fff;
  overflow: hidden;
  height: 52px;
  font-family: Arial, sans-serif;
}

.flash-content:hover .flash-text {
  animation-play-state: paused;
}

.flash-label {
  background: #ff9800;
  color: white;
  font-weight: 700;
  padding: 0 22px;
  height: 100%;
  font-weight: bold;
  font-size: 20px;
  display: flex;
  align-items: center;
  letter-spacing: .5px;
}

.flash-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}



.deadline {
  background: #000;
  color: #ffeb3b;
  padding: 4px 10px;
  border-radius: 6px;
  margin-left: 6px;
  font-weight: 700;
}

@keyframes scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-100%); }
}

  /* .footer-bg {
  background: linear-gradient(13deg, #090a09, #1c2541);
} */
.footer-bg{
  background: #2f2f2f;
}
.footer-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-list li {
  margin-bottom: 10px;
  font-size: 1.9em;
}

.footer-list a {
  color: #d1d5db;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-list a:hover {
  color: orange;
  text-decoration: underline;
}

  .footer{
    height: 600px;
    position: absolute;
    background-color: #f80606;
  }
  .top-bar {
  height: 50px;
  background: #ffffff;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
}

.top-text {
  font-size: 14px;
  font-weight: 500;
  /* font-size: 2em; */
  /* text-align: center; */
}

.lang-select {
  width: 130px;
  margin-right: 8px;
}

.login-btn {
  font-weight: 600;
  color: #ff7a00;
}

.main-header {
  min-height: 100px;
}

.title-main {
  font-size: 22px;
  font-weight: 700;
}

.subtitle-main {
  font-size: 13px;
  color: #009e49;
}

.menu-link {
  font-size: 17px;
  font-weight: 600;
}

.menu-link:hover {
  color: #ff7a00;
}

.marquee-container {
  width: 100%;
  height: 40px;
  overflow: hidden;
  position: relative;
  background-color: #f5f5f5;
}

/* .marquee-text {
  display: inline-block;
  white-space: nowrap;
  font-size: 2em;
  padding-left: 100%;
  animation: marquee 15s linear infinite;
  font-weight: bolder;
  color: rgb(189, 5, 180);
} */

@keyframes marquee {
  0%   { transform: translateX(0%); }
  100% { transform: translateX(-100%); }
}
/* =========================
   BARRE ORANGE BLANC VERT
========================= */
.tricolor-bar {
  display: flex;
  height: 6px;
  width: 100%;
}

.tricolor-bar span {
  flex: 1;
}

.tricolor-bar .orange {
  background-color: #ff7a00;
}

.tricolor-bar .white {
  background-color: #ffffff;
}

.tricolor-bar .green {
  background-color: #009e49;
}

/* =========================
   HEADER PRINCIPAL
========================= */
.main-header {
  min-height: 95px;
  padding-top: 10px;
  padding-bottom: 10px;
}

/* =========================
   MENU HORIZONTAL
========================= */
.menu-link {
  font-size: 20px;
  font-weight: 600;
  color: #2f2f2f;
  position: relative;
  transition: color 0.3s ease;
}

/* Hover ORANGE */
.menu-link:hover {
  color: #ff7a00 !important;
}

/* Lien actif */
.menu-link.q-router-link--active {
  color: #ff7a00;
  font-weight: 700;
}

/* Effet underline animé */
.menu-link::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -6px;
  width: 0;
  height: 3px;
  background-color: #ff7a00;
  transition: width 0.3s ease;
}

.menu-link:hover::after,
.menu-link.q-router-link--active::after {
  width: 100%;
}

/* =========================
   LOGO / TITRE
========================= */
.q-toolbar-title,
.text-weight-bold {
  font-size: 30px;
}

.text-caption {
  font-size: 25px;
}

</style>
