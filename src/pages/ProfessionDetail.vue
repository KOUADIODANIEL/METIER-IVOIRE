
<script setup>
import { ref, onMounted, computed} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from 'boot/axios'
import { useQuasar, Notify } from "quasar";
// import { useUserStore } from 'src/stores/user'
import { useUtilisateurStore } from 'src/stores/user'
import { useVilleStore } from 'src/stores/ville'

const userStore = useUtilisateurStore();
const router = useRouter()
const $q = useQuasar()
const villeStore = useVilleStore()
const route = useRoute()
const profession = ref({})
const villes = ref([])
const similaires = ref([])
const avis = ref([])
const moyenne = ref(0)
const totalAvis = ref(0)
const loadingAvis = ref(false)
const isLoggedIn = computed(() => userStore.isAuthenticated)

const newAvis = ref({
  note: 0,
  commentaire: ''
})

// const isAdmin = computed(() => {
//   return userStore.user?.is_staff === true || userStore.user?.profile_user === true
// })
// const isAdmin = computed(() => {
//   return userStore.user?.profile_user === 'admin'
// })
// Fonction de chargement des avis---------------------------------------
const fetchAvis = async () => {
  const res = await api.get(`professions/${route.params.id}/avis/`)
  avis.value = res.data.avis
  moyenne.value = res.data.moyenne
  totalAvis.value = res.data.total
}

const envoyerAvis = async () => {
  if (!isLoggedIn.value) {
    router.push({ name: 'login' })
    return
  }

  if (newAvis.value.commentaire.length < 20) {
    Notify.create({ type: 'negative', message: 'Minimum 20 caractères requis' })
    return
  }

  loadingAvis.value = true

  try {
    await api.post(`professions/${route.params.id}/avis/add/`, newAvis.value)
    Notify.create({ type: 'positive', message: 'Merci pour votre avis 🙏' })
    newAvis.value.note = 0
    newAvis.value.commentaire = ''
    fetchAvis()
  } finally {
    loadingAvis.value = false
  }
}

onMounted(fetchAvis)
// ------------------------------------------------------

const goToDetail = (id) => {
  // router.push({
  //   name: 'detail-profession',
  //   params: { id }
  // })
  router.push(`/profession/${id}`)
}
const fetchProfession = async () => {
  const res = await api.get(`professions/${route.params.id}/`)
  profession.value = res.data
}

const fetchSimilaires = async () => {
  if (!profession.value?.id) return

  const res = await api.get(
    `professions/${profession.value.id}/similaires/`
  )
  similaires.value = res.data
}

onMounted(async () => {
  await fetchProfession()
  await fetchSimilaires()
})

// ------------------------------------------------------

onMounted(async () => {
  $q.loading.show()
  await villeStore.getAll()
  villes.value = villeStore.villes
  $q.loading.hide()

})

onMounted(async () => {
  const { data } = await api.get(`/professions/${route.params.id}/`)
  profession.value = data
})

const getCommuneName = (id) => {
  if (!id || !villes.value.length) return '...'
  const found = villes.value.find(v => Number(v.id) === Number(id))
  return found ? found.commune : 'Inconnu'
}
</script>
<template>
  <q-page class="bg-main q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
    <div class="q-pa-xl" v-if="profession">
      <div class="container q-pa-xl">
        <div class="breadcrumb text-white q-mb-xl">
          <span class="text-h6">Accueil  ›  Professionnels  ›  </span><b class="text-h5 text-bold">{{ profession.metier }}</b>
        </div>
        <div class="row q-col-gutter-xl items-start">
          <div class="col-12 col-md-8">
            <div class="title-row q-mb-lg">
                <q-icon name="business" color="white" size="42px" class="q-mr-md icon-bg"/>
                <div>
                  <div class="title-main text-white">{{ profession.metier }}</div>
                  <q-icon name="category" color="yellow" size="24px" class="q-mr-sm"/>
                  <div class="subtitle">{{ profession.specialite }}</div>
                </div>
            </div>
            <div class="badges q-mb-lg">
              <span class="badge yellow"><q-icon name="location_on"/> Abidjan</span>
              <span class="badge green"><q-icon name="check_circle"/> Vérifié</span>
              <span class="badge blue"><q-icon name="visibility"/> 72 vues</span>
              <span class="badge purple"><q-icon name="star_rate"/>Total avis : {{ totalAvis }}</span>
              <span class="badge orange"><q-icon name="rate_review"/>Moyenne avis : {{ moyenne.toFixed(1) }} / 5 </span>
            </div>
            <div class="address q-mb-lg">
              <q-icon name="pin_drop" color="orange" size="24px" class="q-mr-sm"/>
              <!-- {{ getCommuneName(profession.commune) }}, -->
              {{ getCommuneName(profession.commune) }} -
              {{ profession.localisation }}
            </div>
            <div class="description">
              {{ profession.biographie }}
            </div>
          </div>
          <div class="col-12 col-md-4">
            <q-card class="contact-card">
              <div class="contact-title">Contactez-nous</div>
              <div class="contact-sub">Prenez contact directement</div>
              <q-btn class="contact-btn green">
                <q-icon name="call"/>  {{ profession.telephone }}
              </q-btn>
              <q-btn class="contact-btn green">
                <q-icon name="whatsapp"/> WhatsApp
              </q-btn>
              <q-btn class="contact-btn purple">
                <q-icon name="mail"/>  {{ profession.email }}
              </q-btn>
              <q-btn class="contact-btn light">
                <q-icon name="public"/> {{ profession.site_web }}
              </q-btn>
            </q-card>
          </div>
        </div>
      </div>
    </div>
  </q-page>
  <!-- SECTION INFORMATIONS -->
  <div class="info-section row q-col-gutter-xl q-mt-xl">
  <!-- À PROPOS -->
  <div class="col-12 col-md-8">
    <q-card class="info-card">
      <div class="info-header">
        <q-icon name="info" color="blue" size="40px" />
        <span>À propos</span>
      </div>
      <div class="info-content">
        <p>
          <b class="text-h3 text-bold">&backcong;
            {{ profession.nom_entreprise }}</b><br/>
            {{ profession.biographie }}
        </p>
      </div>
    </q-card>
  </div>
  <!-- COLONNE DROITE -->
  <div class="col-12 col-md-4">
    <!-- CONTACT -->
    <q-card class="side-card q-mb-xl q-mr-xl bg-grey-4">
      <div class="side-header">
        <!-- <q-icon name="call" /> -->
        <span>Contacts</span>
      </div>
      <div class="side-item green">
        <q-icon name="call" size="25px"/>
        <span>{{profession.telephone}}</span>
      </div>
      <div class="side-item purple">
        <q-icon name="mail" size="25px"/>
        <span>{{profession.email}}</span>
      </div>
      <div class="side-item orange">
        <q-icon name="place" size="25px"/>
          <span>{{profession.localisation}}</span>
      </div>
    </q-card>
  </div>
</div>
<div class="info-section row q-col-gutter-xl q-mt-xl">
  <!-- À PROPOS -->
  <div class="col-12 col-md-8">
    <q-card class="info-card">
      <div class="info-header">
        <q-icon name="place" color="orange" size="52px" />
        <span class="text-h5 text-weight-bold q-ml-md">Localisation</span>
      </div>
      <div class="info-content">
          <div class="map-wrapper">
            <div id="map"></div>
          </div>
        </div>
      <div class="row justify-center q-mt-lg q-gutter-md">
          <q-btn rounded size="lg" color="primary" icon="map" label="Google Maps" class="map-btn" />
          <q-btn rounded size="lg" color="cyan" icon="navigation" label="Waze" class="map-btn" />
        </div>
    </q-card>
  </div>


  <!-- COLONNE DROITE -->
  <div class="col-12 col-md-4">
    <!-- CONTACT -->
    <q-card class="side-card q-mb-lg q-mr-lg bg-grey-9">
      <div class="side-header text-white">
        <!-- <q-icon name="call" /> -->
        <span>Importants !!!
        </span>
      </div>

      <div class="side-item green">
        <q-icon name="call" size="25px"/>
        <span>{{profession.telephone}}</span>
      </div>
      <div class="side-item purple">
        <q-icon name="mail" size="25px"/>
        <span>{{profession.email}}</span>
      </div>
      <div class="side-item orange">
        <q-icon name="place" size="25px"/>
          <span>{{profession.localisation}}</span>
      </div>
    </q-card>
  </div>

  <!-- <div class="col-12">
    <q-card class="side-card bg-grey-3">
      <div class="side-header">
        <q-icon name="category" color="blue" size="40px"/>
        <span>Les specialités de <mark>{{profession.metier}}</mark> similaires
        </span>
      </div>
    </q-card>
  </div> -->

  <div class="q-my-xl text-center col-12 info-similaire">
    <div class="side-header q-mb-md q-mt-md text-grey">
      <q-icon name="category" class="text-white bg-blue" size="40px" />
      <span>
        Métiers similaires
      </span>
    </div>
          <div class="row q-col-gutter-lg justify-center info-header">
    <div
    v-if="similaires.length === 0"
    class="text-grey text-center q-mt-md"
  >
    <span class="text-bold text-red">Aucun métier similaire trouvé</span>
  </div>
      <div
        v-for="item in similaires"
        :key="item.id"
        class="col-12 col-sm-6 col-md-4 col-lg-2">
       <q-card class="category-box cursor-pointer"
        @click="goToDetail(item.id)">
        <div class="category-top">
          <q-icon name="apartment" size="42px" />
        </div>
          <q-card-section class="text-center">
            <div class="text-h6 q-mt-sm">{{ item.metier }}</div>
            <div class="text-caption">
              Chez <span class="text-bold">{{ item.nom_entreprise }}</span>
            </div>
          </q-card-section>
          <div v-if="similaires.length === 0" class="text-grey text-center q-mt-md">
            Aucun métier similaire trouvé
          </div>
        </q-card>
      </div>
    </div>
  <!-- </q-card> -->
</div>
<!-- MOYENNE -->
<div class="q-mb-lg">
  <div class="text-h5 text-weight-bold">Votre moyenne génerale :</div>
  <q-rating
    :model-value="moyenne"
    size="28px"
    readonly
    color="amber"
  />
  <div class="text-caption text-grey">
    <span class="text-weight-bold text-h5">{{ moyenne.toFixed(1) }}/5</span> pour un total de {{ totalAvis }} avis recueillis
  </div>
</div>

<!-- DONNER AVIS -->
<div class="col-12 q-mt-xl">
  <!-- <div class="side-header">
    <q-icon name="comment" color="blue" size="40px"/>
    <span>Donner votre avis</span>
  </div> -->
  <q-card class="q-pa-xl avis-card q-mb-xl">
  <div class="text-h5 text-weight-bold">
    <q-icon name="comment" color="blue" size="40px"/>
    Donner votre avis</div>
  <div class="text-grey q-mb-lg text-subtitle1">
    Soyez le premier à donner votre avis sur cette société.
  </div>

  <div class="q-mb-md">
    <div class="text-weight-medium"> Votre note ( cliquez sur les etoiles)</div>
    <q-rating
      v-model="newAvis.note"
      size="50px"
      color="amber"
    />
  </div>

  <div class="q-mb-md">
    <div class="text-weight-medium">Votre avis</div>
    <q-input
      v-model="newAvis.commentaire"
      type="textarea"
      placeholder="Laissez un commentaire..."
      outlined
      autogrow
    />
    <div class="text-caption text-grey">(au moins 20 caractères)</div>
  </div>

  <q-btn
    unelevated
    rounded
    color="amber"
    text-color="black"
    icon="send"
    label="Envoyer votre note/avis"
    :loading="loadingAvis"
    @click="envoyerAvis"
  />
</q-card>
</div>


<!-- <div v-if="isAdmin"> -->
<!-- LISTE DES AVIS -->
 <div class="col-12 q-mt-xl text-h5 text-weight-bold">
  Tes avis sur {{ profession.metier }} de {{ profession.nom_entreprise }} à {{ profession.localisation }}
 </div>
<div v-if="avis.length" class="col-12 q-mt-xl">
  <q-card
    v-for="a in avis"
    :key="a.id"
    class="q-pa-md q-mb-md"
  >
    <div class="row items-center justify-between">
      <div class="text-weight-bold">{{ a.user_name }}</div>
      <q-rating :model-value="a.note" readonly size="20px" color="amber" />
    </div>
    <div class="q-mt-sm">{{ a.commentaire }}</div>
  </q-card>
</div>
<!-- </div> -->


<div v-else class="text-grey text-center">
  Aucun avis pour le moment
</div>
<!-- <div v-else class="text-grey text-center q-mt-xl">
  🔒 Cette section est réservée aux administrateurs
</div> -->


</div>

</template>
<style scoped>
  .avis-card {
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,.08);
}

  .avis-card {
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,.08);
}

  .category-box {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.category-box:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.15);
}

  .category-top {
  height: 110px;
  background: linear-gradient(135deg, #6a5cff, #845bff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}
    .category-box {
  border-radius: 16px;
  overflow: hidden;
  transition: 0.3s;
}

.category-box:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 25px rgba(0,0,0,0.12);
}
  .similar-card {
  background: linear-gradient(135deg, #6a5cff, #4b7bec);
  color: white;
  border-radius: 16px;
  transition: transform 0.3s ease;
}

.similar-card:hover {
  transform: translateY(-5px);
}

.side-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: bold;
  /* color:red; */
}

/* .map-wrapper {
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
} */
.map-wrapper {
  height: 340px;
  width: 100%;
  border-radius: 18px;
  overflow: hidden;
}
.bg-main {
  min-height: 100vh;
  background: linear-gradient(135deg, #055d97, #101139);
}

.container {
  max-width: 1300px;
  margin: auto;
}

.breadcrumb {
  opacity: 0.9;
}

.title-row {
  display: flex;
  align-items: center;
}

.icon-bg {
  background: rgba(255,255,255,0.15);
  padding: 14px;
  border-radius: 12px;
}

.title-main {
  font-size: 48px;
  font-weight: 800;
  color: #111;
}

.subtitle {
  color: #e0e0e0;
  font-size: 22px;
}

.badges {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.badge {
  padding: 8px 14px;
  border-radius: 999px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.yellow { background: #ffd54f; color: #000 }
.green { background: #2ecc71; color: white }
.blue { background: #3498db; color: white }
.purple { background: #9b59b6; color: white }
.orange { background: #e67e22; color: white }

.address {
  font-size: 18px;
  color: #f0f0f0;
}

.description {
  color: #eaeaea;
  line-height: 1.7;
  font-size: 20px;
  max-width: 700px;
}

.contact-card {
  background: rgba(255,255,255,0.18);
  border-radius: 20px;
  padding: 32px;
  backdrop-filter: blur(10px);
}

.contact-title {
  font-size: 28px;
  color: white;
  font-weight: 700;
}

.contact-sub {
  color: #e0e0e0;
  margin-bottom: 24px;
}

.contact-btn {
  width: 100%;
  margin-bottom: 14px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 600;
  padding: 14px 0;
}

.contact-btn.green { background: #2ecc71; color: white }
.contact-btn.purple { background: #9b59b6; color: white }
.contact-btn.light { background: rgba(255,255,255,0.3); color: white }
</style>

<style scoped>
  .info-section { max-width: 1300px; margin: auto; }

.info-card, .side-card {
  border-radius: 20px;
  padding: 24px;
  background: white;
  box-shadow: 0 10px 25px rgba(0,0,0,0.45);
}

.info-similaire {
  border-radius: 20px;
  padding: 24px;
  background: white;
  box-shadow: 0 10px 25px rgba(0,0,0,0.45);
}

.info-header, .side-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 16px;
}

.info-content p, .info-content li {
  line-height: 1.7;
  color: #444;
  font-size: 18px;
  margin-bottom: 12px;
}

.chat-banner {
  background: linear-gradient(135deg, #2c2f36, #121418);
  border-radius: 14px;
  padding: 20px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-title { font-size: 22px; font-weight: 700; }
.chat-sub { font-size: 13px; opacity: .8; }

.side-item {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  margin-bottom: 10px;
  font-weight: 600;
}

.side-item.green { background: #e9f9f1; color: #1a7f4c; }
.side-item.purple { background: #f1e9fb; color: #6a3bb8; }
.side-item.orange { background: #fff2e8; color: #d35400; }

.time-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 6px;
  font-weight: 600;
}

.time-row.active {
  background: #e9f9f1;
  color: #1a7f4c;
}

.telep {
  width: 130% !important;
  border-radius: 10px !important;
  height: 60px !important;
}
.rounded-20px {
  border-radius: 20px !important;
}

.shadow-4 {
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  background-color: rgb(124, 184, 232);
}

.text-caption {
  font-size: 0.75rem !important;
  line-height: 1.2;
}

.q-btn {
  text-transform: none !important;
  font-weight: 600 !important;
}



.header-blue {
  background: linear-gradient(135deg, #774606 0%, #3d91f5 100%);
  border-radius: 20px 20px 0 0;
}

.detail-card {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,123,255,0.2);
  transition: transform 0.3s;
  background-color: #c6d6e8;
  height: 1000px;
}

.card-recherche {
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,123,255,0.2);
  transition: transform 0.3s;
}

.card-recherche:hover {
  transform: translateY(-5px);
}

.btn-action {
  border-radius: 25px !important;
  text-transform: none !important;
  font-weight: 600;
}

</style>
