<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api } from 'src/boot/axios'
import { useQuasar } from 'quasar'
import L from 'leaflet'
// import { onMounted, watch } from 'vue'

let map = null
let markersLayer = null
const $q = useQuasar()
const route = useRoute()
const professions = ref([])
const total = ref(0)
const page = ref(1)
const perPage = 3
const nom_commune = ref(route.params.nom_commune)
// const commune = route.params.commune
const communeId = ref(route.params.id)

const initMap = () => {
  map = L.map('map').setView([5.336, -4.026], 12) // Abidjan par défaut
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map)
  markersLayer = L.layerGroup().addTo(map)
}



// const professions = ref([])
// const total = ref(0)

// const chargerCommune = async () => {
//   const { data } = await api.get(`/professions/commune/${nom_commune.value}/`)
//   professions.value = data.results
//   total.value = data.total
// }
// const chargerCommune = async () => {
//   if (!communeId.value) return
//   try {
//     $q.loading.show()
//     const { data } = await api.get(`/professions/ville/${communeId.value}/`)
//     professions.value = data.results
//     total.value = data.total
//   } catch (error) {
//     console.error('Erreur chargement commune :', error)
//   } finally {
//     $q.loading.hide()
//   }
// }
const chargerCommune = async () => {
  if (!communeId.value) return   // ← PROTECTION OBLIGATOIRE
  try {
    $q.loading.show({ message: 'Chargement des professions...' })
    const { data } = await api.get(`/professions/ville/${communeId.value}/`)
    professions.value = data.results
    total.value = data.total
  } catch (error) {
    console.error('Erreur chargement commune :', error)
  } finally {
    $q.loading.hide()
  }
}




// watch(() => route.params.nom_commune, (val) => {
//   nom_commune.value = val
//   page.value = 1
//   chargerCommune()
// })
// watch(() => route.params.id, (val) => {
//   communeId.value = val
//   page.value = 1
//   chargerCommune()
// })
watch(() => route.params.id, (val) => {
  if (!val) return

  communeId.value = val
  page.value = 1
  chargerCommune()
}, { immediate: true })

const afficherProfessionnels = () => {
  if (!map || !markersLayer) return

  markersLayer.clearLayers()

  professions.value.forEach(p => {
    if (!p.latitude || !p.longitude) return

    L.marker([p.latitude, p.longitude])
      .addTo(markersLayer)
      .bindPopup(`<b>${p.nom}</b><br>${p.commune_name}`)
  })
}

watch(professions, () => {
  afficherProfessionnels()
})

onMounted(() => {
  initMap()
})




// onMounted(chargerCommune)

const paginatedProfessions = computed(() => {
  const start = (page.value - 1) * perPage
  return professions.value.slice(start, start + perPage)
})

onMounted(async () => {
  const { data } = await api.get(`/professions/ville/${communeId.value}/`)
  professions.value = data.results
  total.value = data.total
})

const categoryStyle = {

  }


const categoryStyles = {
  Agroalimentaire: { icon: 'local_florist', color: '#2e7d00' },
  Administrations: { icon: 'account_balance', color: '#c62828' },
  Télécommunication: { icon: 'wifi', color: '#0277bd' },
  Santé: { icon: 'local_hospital', color: 'teal' },
  Éducation: { icon: 'school', color: 'indigo' },
  Industrie: { icon: 'factory', color: 'blue' },
  "Agence de voyages": { icon: "flight_takeoff", color: "#1e88e5" },
  "Associations professionnelles": { icon: "groups", color: "#6d4c41" },
  "Auto & Moto": { icon: "directions_car", color: "#546e7a" },
  "Avocats et Conseils Juridiques": { icon: "gavel", color: "#5e35b1" },
  "Cabinets d'Avocats": { icon: "balance", color: "#3949ab" },
  "Commissionnaires en douane": { icon: "local_shipping", color: "#00897b" },
  "Communication & Publicité": { icon: "campaign", color: "#fb8c00" },
  "Hotels & Résidences": { icon: "hotel", color: "#8e24aa" },
  "Huissiers de Justice": { icon: "fact_check", color: "#6d4c41" },
  "Import & Export": { icon: "import_export", color: "#2e7d32" },
  "Maison et décoration": { icon: "chair", color: "#ef6c00" },
  "Mode & beauté": { icon: "spa", color: "#d81b60" },
  "Services Juridiques": { icon: "policy", color: "#283593" },
  "Transport aerien": { icon: "flight", color: "#0277bd" },
  "Transport maritime": { icon: "directions_boat", color: "#006064" },
  "Transport terrestre": { icon: "local_shipping", color: "#4e342e" },
  "Artisans": { icon: "handyman", color: "#6d4c41" },
  "Assurances": { icon: "verified_user", color: "#1e88e5" },

  "Banques": { icon: "account_balance", color: "#0d47a1" },
  "BTP": { icon: "construction", color: "#ef6c00" },
  "Cliniques": { icon: "local_hospital", color: "#c62828" },
  "Commerces": { icon: "store", color: "#2e7d32" },
  "Comptabilité": { icon: "calculate", color: "#1565c0" },
  "Dentistes": { icon: "medical_services", color: "#ad1457" },
  "Education": { icon: "school", color: "#283593" },
  "Emploi": { icon: "work", color: "#0277bd" },
  "Energies": { icon: "bolt", color: "#f9a825" },
  "Finances": { icon: "attach_money", color: "#1b5e20" },
  "Tourismes": { icon: "travel_explore", color: "#00695c" },
  "Immobilier": { icon: "home", color: "#5d4037" },
  "Informatique": { icon: "computer", color: "#263238" },
  "Laboratoire": { icon: "science", color: "#512da8" },
  "Manutention": { icon: "warehouse", color: "#37474f" },
  "Notaires": { icon: "description", color: "#455a64" },
  "Optiques": { icon: "visibility", color: "#006064" },
  "Pharmacies": { icon: "local_pharmacy", color: "#2e7d32" },
  "Restaurants": { icon: "restaurant", color: "#bf360c" },
  "Sport": { icon: "sports_soccer", color: "#2e7d32" }
}

const getCategoryStyle = (name) => {
  return categoryStyles[name] || { icon: 'category', color: '#546e7a' }
}

const getCategoryStyl = (name) => {
  return categoryStyle[name] || { icon: 'location_on', color: '#546e7a' }
}
</script>

<template>
<q-page class="bg-proj q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
    <div class="q-mb-xl">
      <div class="bg-main q-ml-xl q-mr-md q-pa-xl header-category">
        <div class="row items-center justify-between no-wrap" style="flex-wrap: nowrap;">
          <div class="text-section">
            <div class="text-h4 text-bold q-mb-sm text-white">
              Commune : <span class="text-bold text-h4 text-capitalize">{{ nom_commune }}</span>
            </div>
            <div class="text-body1 q-mb-md text-white">
              Trouvez tous les professionnels de metiers dans
              <span class="text-bold text-h6 text-capitalize">{{ nom_commune }}</span>, découvrez les business locaux,
              leurs services et contacts vérifiés.
              <br><br><span class="totaux">{{ total }}</span> professionnel(s) trouvé(s) dans cette commune.
            </div>
          </div>
          <q-icon
            :name="getCategoryStyl(nom_category).icon"
            size="120px"
            color="white"
          />
        </div>
      </div>
    </div>
  <div v-if="loading" class="row justify-center q-my-xl">
    <q-spinner color="primary" size="50px" />
  </div>
  <div v-else class="row q-col-gutter-lg">
  <!-- tes cartes ici -->
  </div>
    <transition-group name="fade" tag="div" class="row q-col-gutter-lg">
      <div
        v-for="p in paginatedProfessions"
        :key="p.id"
        class="col-12 col-md-4">
        <q-card class="entreprise-card card-flex">
        <!-- Bandeau image -->
        <div class="card-banner">
          <div class="verified-badge">
           <q-icon name="check_circle" size="16px" class="q-mr-xs" />
            Entreprise verifiée par RepertoireCI
          </div>
          <q-icon name="border_all" size="100px" class="banner-icon" />
        </div>
        <!-- Contenu -->
        <q-card-section class="card-content">
          <div class="text-h6 text-bold q-mb-lg metier">
            {{ p.metier }}
          </div>
          <!-- <q-chip
            dense
            icon="business"
            color="primary"
            outline
            class="q-mb-lg q-mr-sm q-mt-sm">
            {{ p.specialite }}
          </q-chip> -->
          <!-- <q-chip
            class="specialite-chip">
            <q-icon name="business" class="chip-icon" />
            <span class="chip-text">
              {{ p.category_profession?.nom_category }}
              {{ p.specialite?.length > 70 ? p.specialite.slice(0, 70) + '…' : p.specialite }}
            </span>
          </q-chip> -->

          <!-- <q-chip
            class="specialite-chip"
            :style="{ backgroundColor: getCategoryStyle(p.category_profession?.nom_category).color }"
            text-color="white"
          >
            <q-icon
              :name="getCategoryStyle(p.category_profession?.nom_category).icon"
              size="25px"
              class="q-mr-sm chip-icon"
            />
            <span>
            {{ p.category_profession?.nom_category }}

            </span>
          </q-chip> -->
          <q-chip
            class="specialite-chip"
            :style="{ backgroundColor: getCategoryStyle(p.category_profession?.nom_category).color }"
            text-color="white"
          >
          <q-icon
            :name="getCategoryStyle(p.category_profession?.nom_category).icon"
            size="25px"
            class="q-mr-sm chip-icon"
          />
          <span>
            {{ p.category_profession?.nom_category }}
          </span>
        </q-chip>

          <div class="text-body1 text-grey-7 q-mb-lg q-mt-xl">
            <!-- {{ p.biographie?.slice(0, 1100) }}... -->
              {{ p.biographie?.length > 300 ? p.biographie.slice(0, 300) + '…' : p.biographie }}
          </div>
          <q-separator class="q-mb-md q-mt-auto" />
          <q-btn
            text-color="white"
            class="full-width detail-btton text-bold btn-details"
            unelevated
            label="Voir tous les détails →"
            @click="$router.push({ name: 'detail-profession', params: { id: p.id } })">
          </q-btn>
        </q-card-section>
      </q-card>
      </div>
    </transition-group>

    <!-- </div> -->
  <!-- </div> -->
<div class="row justify-center q-mt-xl">
  <q-pagination
    v-model="page"
    :max="Math.ceil(total / perPage)"
    color="primary"
    size="30px"
    :max-pages="6"
    :ellipses="false"
    :boundary-numbers="true"
    :boundary-links="true"
    :direction-links="true"
    @update:model-value="changePage"
  />
</div>
   <div class="row q-mt-xl justify-center">
        <div class="col-12 col-md-10 col-lg-8">
    <q-card class="guide-card">

      <!-- Header -->
      <div class="guide-header">
        <div class="text-h4 text-bold text-white">Guide {{ nom_commune }}</div>
        <div class="text-subtitle1 text-white q-mt-sm">
          Comment choisir le meilleur professionnel dans "{{ nom_commune }}" en Côte d'Ivoire
        </div>
      </div>

      <!-- Body -->
      <q-card-section class="q-pa-xl">

        <div class="row q-col-gutter-xl">

          <div class="col-12 col-md-4 guide-item">
            <q-icon name="verified" size="42px" color="green" class="guide-icon" />
            <div class="guide-title">Entreprises vérifiées</div>
            <div class="guide-text">
              Toutes les entreprises affichant un badge “Vérifié” ont été contrôlées par notre équipe.
            </div>
          </div>

          <div class="col-12 col-md-4 guide-item">
            <q-icon name="map" size="42px" color="blue" class="guide-icon" />
            <div class="guide-title">Localisez facilement</div>
            <div class="guide-text">
              Trouvez les entreprises les plus proches de chez vous grâce à notre carte interactive.
            </div>
          </div>

          <div class="col-12 col-md-4 guide-item">
            <q-icon name="star" size="42px" color="yellow" class="guide-icon" />
            <div class="guide-title">Avis clients authentiques</div>
            <div class="guide-text">
              Des avis vérifiés pour vous aider à prendre les meilleures décisions.
            </div>
          </div>

        </div>
      </q-card-section>
    </q-card>
  </div>
      </div>


<!-- Call To Action Entreprises -->
<div class="row q-mt-xl justify-center">
  <div class="col-12 col-md-10 col-lg-8">
    <q-card class="cta-business">

      <div class="cta-content">
        <div class="cta-text">
          <div class="text-h4 text-bold text-white">
            Boostez, Développez, Propulsez et Augmentez votre activité et visibilité grâce à
            <span class="text-primary text-red">Repertoire ProMétiers</span>
          </div>
          <div class="text-body1 q-mt-md text-grey-7 q-mb-xl text-justify">
            <span class="text-white">Grace à Repertoire ProMétiers,
              augmentez votre visibilité en ligne et attirez de nouveaux clients en rejoignant
              le premier annuaire des professionnels de <em>{{ nom_commune }} </em> en Côte d'Ivoire.</span>
          </div>
          <q-btn
            class="q-mt-lg cta-btn"
            unelevated
            rounded
            icon="add"
            label="Ajouter votre entreprise"
          />
          <q-btn
            class="q-mt-lg q-ml-md cta-btn"
            unelevated
            rounded
            label="Decouvrez nos offres"
            icon-right="arrow_forward"
          />
        </div>
      </div>
    </q-card>
  </div>
</div>

<!-- <div id="map" style="height: 40px; border-radius: 12px" class="q-mb-lg"></div> -->
 <q-card class="map-card q-pa-md q-mb-lg">
  <!-- Titre -->
  <div class="row items-center q-mb-sm">
    <q-icon name="place" size="28px" color="orange" class="q-mr-sm" />
    <div class="text-h6 text-weight-bold">Localisation</div>
  </div>
  <!-- Conteneur carte -->
  <div class="map-wrapper">
    <div id="map"></div>
  </div>
  <!-- Boutons -->
  <div class="row justify-center q-gutter-md q-mt-md">
    <q-btn
      color="primary"
      icon="map"
      label="Google Maps"
      rounded
      unelevated
      @click="ouvrirGoogleMaps"
    />
    <q-btn
      color="cyan"
      icon="navigation"
      label="Waze"
      rounded
      unelevated
      @click="ouvrirWaze"
    />
  </div>

</q-card>



<!-- </div> -->
</q-page>
</template>
<style scoped>
  .map-wrapper {
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
}

  .map-card {
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,.08);
}

.map-wrapper {
  height: 280px;
  border-radius: 16px;
  overflow: hidden;
}

#map {
  width: 100%;
  height: 100%;
}

  .category-chip {
  font-weight: 600;
  border-radius: 1px;
  padding: 6px 14px;
}
.specialite-chip {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  padding: 6px 14px;
  border-radius: 18px;
  font-weight: 600;
  width: fit-content;     /* 🔑 largeur = contenu */
  max-width: 100%;
  gap: 1px;
  padding: 6px 12px;
}


  .specialite-chip {
  border-radius: 5px;
  padding: 6px 12px;
}

.specialite-chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(33, 150, 243, 0.45);
}



.btn-details {
  background-color: orange !important;
  transition: all 0.25s ease;
  width: fit-content;     /* 🔑 largeur = contenu */

}

.btn-details:hover {
  background-color: #ba4a00 !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(0,0,0,0.25);
}


.specialite-chip:hover {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 8px 18px rgba(0,0,0,0.25);
  filter: brightness(1.05);
}

.chip-icon {
  transition: transform 0.25s ease;
}

/* .specialite-chip:hover .chip-icon {
  transform: rotate(-5deg) scale(1.1);
} */

/* @media (max-width: 600px) {
  .specialite-chip {
    font-size: 0.85rem;
    padding: 6px 12px;
  }
} */

/* .chip-icon {
  font-size: 30px;
  margin-right: 6px;
} */

.chip-text {
  white-space: nowrap;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
}

  .header-category {
  border-radius: 18px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.15);
}
  .couleur{
    color: white;
  }
  .cta-business {
  border-radius: 18px;
  padding: 42px 48px;
  background: linear-gradient(135deg, #6b63ff, #7a70ff);
  box-shadow: 0 14px 36px rgba(0,0,0,0.1);
}

.cta-content {
  display: flex;
  justify-content: center;
}

.cta-text {
  max-width: 620px;
}

.cta-btn {
  background: white;
  color: #6b63ff;
  font-weight: 700;
  padding: 14px 26px;
}

.cta-btn:hover {
  transform: translateY(-1px);
}

  .guide-card {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08);
}

.guide-header {
  background: linear-gradient(135deg, #5b5bff, #6b63ff);
  padding: 28px 36px;
}

.guide-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.guide-icon {
  color: #5b5bff;
}

.guide-title {
  font-size: 18px;
  font-weight: 700;
}

.guide-text {
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
}

  .card-flex {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.card-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.detail-btton {
  margin-top: auto;
}

  .totaux{
    color: white;
    font-weight: 600;
    font-size: 1.5em;
  }
  .metier{
    border-radius: 18px 18px 0 0;
  }
  .detail-btton{
    /* border-radius: 0 0 18px 18px; */
    /* height: 50px; */
    width: 20px;
    height: 50px;
    /* color: tomato; */
  }

  .business-chip{
    text-transform: capitalize;
    font-weight: 600;
    /* font-size: 0.8em; */
    height: 30px;
    border-radius: 5px;
    background-color: rgb(9, 211, 211);

  }
  .bg-main {
  /* min-height: 100vh; */
    background: linear-gradient(135deg, #055d97, #101139);
    color: white;
  }
.entreprise-card {
  border-radius: 18px;
  background: white;
  height: 600px;
  /* margin-bottom: 10px; */
  margin-left: 40px;
  margin-top: 40px;
  overflow: hidden;
  /* box-shadow: 0 10px 30px rgba(211, 41, 41, 0.08); */
  box-shadow: 0 10px 30px;
  transition: transform .3s;
}

.entreprise-card:hover {
  transform: translateY(-6px);
}
.container {
  max-width: 1300px;
  margin: auto;
}
.card-banner {
  height: 160px;
  background: linear-gradient(135deg, #455afc, #794ce0);
  background-size: cover;
  background-position: center;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.banner-icon {
  color: rgba(255,255,255,.4);
}

.verified-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #22c55e;
  color: white;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  display: flex;
  align-items: center;
}
  .detail-btton {
  margin-top: auto;
}
  .business-chip{
    text-transform: capitalize;
    font-weight: 600;
    /* font-size: 0.8em; */
    height: 30px;
    border-radius: 5px;
    background-color: rgb(9, 211, 211);

  }
  .metier{
    border-radius: 18px 18px 0 0;
  }
  .card-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}
  .banner-icon {
  color: rgba(255,255,255,.4);
}

  .verified-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #22c55e;
  color: white;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  display: flex;
  align-items: center;
}
  .card-banner {
  height: 160px;
  background: linear-gradient(135deg, #455afc, #794ce0);
  background-size: cover;
  background-position: center;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}
  .card-flex {
  display: flex;
  flex-direction: column;
  height: 100%;
}
   .bg-main {
  /* min-height: 100vh; */
    background: linear-gradient(135deg, #055d97, #101139);
    color: white;
  }
  .entreprise-card {
  border-radius: 18px;
  background: white;
  height: 600px;
  /* margin-bottom: 10px; */
  margin-left: 40px;
  margin-top: 40px;
  overflow: hidden;
  /* box-shadow: 0 10px 30px rgba(211, 41, 41, 0.08); */
  box-shadow: 0 10px 30px;
  transition: transform .3s;
}
/* .entreprise-card:hover {
  transform: translateY(-6px);
} */
  .totaux{
    color: white;
    font-weight: 600;
    font-size: 1.5em;


  }
  .bg-main {
  /* min-height: 100vh; */
    background: linear-gradient(135deg, #055d97, #101139);
    color: white;
  }
  .metier{
    border-radius: 18px 18px 0 0;
  }
  .detail-btton{
    /* border-radius: 0 0 18px 18px; */
    height: 50px;
  }

  .business-chip{
    text-transform: capitalize;
    font-weight: 600;
    /* font-size: 0.8em; */
    height: 30px;
    border-radius: 5px;
    background-color: rgb(9, 211, 211);

  }


.entreprise-card:hover {
  transform: translateY(-6px);
}

.card-banner {
  height: 160px;
  background: linear-gradient(135deg, #5b6df8, #7a5cc2);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.banner-icon {
  color: rgba(255,255,255,.4);
}

.verified-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #22c55e;
  color: white;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  display: flex;
  align-items: center;
}
</style>
