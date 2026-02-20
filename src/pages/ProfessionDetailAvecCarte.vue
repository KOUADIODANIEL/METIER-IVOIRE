<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api } from 'boot/axios'
import { useVilleStore } from 'src/stores/ville'
import { useQuasar } from 'quasar'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

let map = null
let markersLayer = null
const $q = useQuasar()
const villeStore = useVilleStore()
const route = useRoute()
const profession = ref({})
const villes = ref([])
// const professions = ref([])

// ---------------------- Fonction d'initialisation de la carte ---------------------
const initMap = () => {
  map = L.map('map').setView([5.336, -4.026], 12) // Abidjan par défaut
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
  }).addTo(map)
  markersLayer = L.layerGroup().addTo(map)
}

const afficherProfessionnels = () => {
  if (!map || !markersLayer) return
  markersLayer.clearLayers()
  profession.value.forEach((p) => {
    if (!p.latitude || !p.longitude) return
    L.marker([p.latitude, p.longitude])
      .addTo(markersLayer)
      .bindPopup(`<b>${p.nom}</b><br>${p.commune_name}`)
  })
}

watch(profession, () => {
  afficherProfessionnels()
})

onMounted(() => {
  initMap()
})
// --------------------------------------------------------------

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
  const found = villes.value.find((v) => Number(v.id) === Number(id))
  return found ? found.commune : 'Inconnu'
}
</script>
<template>
  <q-page class="bg-main q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
    <!-- <q-page class="bg-proj q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md"> -->
    <div class="q-pa-xl" v-if="profession">
      <div class="container q-pa-xl">
        <!-- Fil d’Ariane -->
        <div class="breadcrumb text-white q-mb-xl">
          Accueil › Professionnels › {{ profession.specialite }} › <b>{{ profession.metier }}</b>
        </div>
        <div class="row q-col-gutter-xl items-start">
          <!-- COLONNE GAUCHE -->
          <div class="col-12 col-md-8">
            <div class="title-row q-mb-lg">
              <q-icon name="business" color="white" size="42px" class="q-mr-md icon-bg" />
              <div>
                <div class="title-main text-white">{{ profession.metier }}</div>
                <q-icon name="category" color="yellow" size="24px" class="q-mr-sm" />
                <div class="subtitle">{{ profession.specialite }}</div>
              </div>
            </div>

            <div class="badges q-mb-lg">
              <span class="badge yellow"><q-icon name="location_on" /> Abidjan</span>
              <span class="badge green"><q-icon name="check_circle" /> Vérifié</span>
              <span class="badge blue"><q-icon name="visibility" /> 72 vues</span>
            </div>

            <div class="address q-mb-lg">
              <q-icon name="pin_drop" color="orange" size="24px" class="q-mr-sm" />
              <!-- {{ getCommuneName(profession.commune) }}, -->
              {{ getCommuneName(profession.commune) }} -
              {{ profession.localisation }}
            </div>

            <div class="description">
              {{ profession.biographie }}
            </div>
          </div>

          <!-- COLONNE DROITE (Contact) -->
          <div class="col-12 col-md-4">
            <q-card class="contact-card">
              <div class="contact-title">Contactez-nous</div>
              <div class="contact-sub">Prenez contact directement</div>

              <q-btn class="contact-btn green">
                <q-icon name="call" /> {{ profession.telephone }}
              </q-btn>

              <q-btn class="contact-btn green"> <q-icon name="whatsapp" /> WhatsApp </q-btn>

              <q-btn class="contact-btn purple">
                <q-icon name="mail" /> {{ profession.email }}
              </q-btn>

              <q-btn class="contact-btn light">
                <q-icon name="public" /> {{ profession.site_web }}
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
            <b class="text-h3 text-bold">&backcong; {{ profession.nom_entreprise }}</b
            ><br />
            {{ profession.biographie }}
          </p>
        </div>
      </q-card>
    </div>

    <!-- COLONNE DROITE -->
    <div class="col-12 col-md-4">
      <!-- CONTACT -->
      <q-card class="side-card q-mb-lg">
        <div class="side-header">
          <!-- <q-icon name="call" /> -->
          <span>Contacts</span>
        </div>

        <div class="side-item green">
          <q-icon name="call" size="25px" />
          <span>{{ profession.telephone }}</span>
        </div>
        <div class="side-item purple">
          <q-icon name="mail" size="25px" />
          <span>{{ profession.email }}</span>
        </div>
        <div class="side-item orange">
          <q-icon name="place" size="25px" />
          <span>{{ profession.localisation }}</span>
        </div>
      </q-card>
    </div>
  </div>
  <div class="info-section row q-col-gutter-xl q-mt-xl">
    <!-- À PROPOS -->
    <!-- <div class="col-12 col-md-8">
    <q-card class="info-card">
      <div class="info-header">
        <q-icon name="place" color="orange" size="40px" />
        <span>Localisation</span>
      </div>
      <div class="info-content">
        <div class="map-wrapper">
          <div id="map"></div>
        </div>
      </div>
      <div class="info-content">
        <q-card class="info-card q-mb-lg q-mt-lg q-ml-lg">
          <q-btn class="q-mr-md q-pa-md" color="orange" label="Google MAPS">
            <q-icon name="map" />
          </q-btn>
          <q-btn class="q-mr-md q-pa-md q-ml-md" color="purple" label="Waze">
            <q-icon name="map" />
          </q-btn>
        </q-card>
      </div>
    </q-card>
  </div> -->

    <div class="col-12 col-md-8">
      <q-card class="info-card q-pa-lg">
        <!-- Header -->
        <div class="row items-center q-mb-md">
          <q-avatar color="orange-5" text-color="white" icon="place" size="52px" />
          <div class="text-h5 text-weight-bold q-ml-md">Localisation</div>
        </div>

        <!-- Map -->
        <div class="info-content">
          <div class="map-wrapper">
            <div id="map"></div>
          </div>
        </div>

        <!-- Buttons -->
        <div class="row justify-center q-mt-lg q-gutter-md">
          <q-btn rounded size="lg" color="primary" icon="map" label="Google Maps" class="map-btn" />
          <q-btn rounded size="lg" color="cyan" icon="navigation" label="Waze" class="map-btn" />
        </div>
      </q-card>
    </div>

    <!-- COLONNE DROITE -->
    <div class="col-12 col-md-4">
      <!-- CONTACT -->
      <q-card class="side-card q-mb-lg">
        <div class="side-header">
          <!-- <q-icon name="call" /> -->
          <span>Importants !!! </span>
        </div>

        <div class="side-item green">
          <q-icon name="call" size="25px" />
          <span>{{ profession.telephone }}</span>
        </div>
        <div class="side-item purple">
          <q-icon name="mail" size="25px" />
          <span>{{ profession.email }}</span>
        </div>
        <div class="side-item orange">
          <q-icon name="place" size="25px" />
          <span>{{ profession.localisation }}</span>
        </div>
      </q-card>
    </div>
  </div>
</template>
<style scoped>
.info-card {
  border-radius: 24px;
  border: 1px solid rgba(251, 3, 3, 0.05);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

.map-wrapper {
  height: 340px;
  border-radius: 18px;
  overflow: hidden;
}

#map {
  height: 100%;
  width: 100%;
}

.map-btn {
  padding: 12px 28px;
  font-weight: 600;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.map-wrapper {
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
}
.map-card {
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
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
  background: rgba(255, 255, 255, 0.15);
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

.yellow {
  background: #ffd54f;
  color: #000;
}
.green {
  background: #2ecc71;
  color: white;
}
.blue {
  background: #3498db;
  color: white;
}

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
  background: rgba(255, 255, 255, 0.18);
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

.contact-btn.green {
  background: #2ecc71;
  color: white;
}
.contact-btn.purple {
  background: #9b59b6;
  color: white;
}
.contact-btn.light {
  background: rgba(255, 255, 255, 0.3);
  color: white;
}
</style>

<style scoped>
.info-section {
  max-width: 1300px;
  margin: auto;
}

.info-card,
.side-card {
  border-radius: 20px;
  padding: 24px;
  background: white;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.info-header,
.side-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 16px;
}

.info-content p,
.info-content li {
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

.chat-title {
  font-size: 22px;
  font-weight: 700;
}
.chat-sub {
  font-size: 13px;
  opacity: 0.8;
}

.side-item {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  margin-bottom: 10px;
  font-weight: 600;
}

.side-item.green {
  background: #e9f9f1;
  color: #1a7f4c;
}
.side-item.purple {
  background: #f1e9fb;
  color: #6a3bb8;
}
.side-item.orange {
  background: #fff2e8;
  color: #d35400;
}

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
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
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
  box-shadow: 0 10px 30px rgba(0, 123, 255, 0.2);
  transition: transform 0.3s;
  background-color: #c6d6e8;
  height: 1000px;
}

.card-recherche {
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 123, 255, 0.2);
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
