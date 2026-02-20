<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from 'src/boot/axios'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'

const router = useRouter()
const $q = useQuasar()

// const loading = ref(false)
const route = useRoute()
// const nom_category = ref(route.params.nom_category)
const professions = ref([])
const total = ref(0)

const nom_category = route.params.nom_category
// const professions = ref([])
// const total = ref(0)
// const nom_category = ref(route.params.nom_category)

const page = ref(1)
const perPage = 6
const initPageFromUrl = () => {
  const p = parseInt(route.query.page)
  if (p && p > 0) page.value = p
}

// Résultats affichés selon la page
const paginatedProfessions = computed(() => {
  const start = (page.value - 1) * perPage
  const end = start + perPage
  return professions.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(professions.value.length / perPage)
})

const chargerCategorie = async () => {
  // loading.value = true
  $q.loading.show()
  const { data } = await api.get(`/professions/categorie/${nom_category.value}/`)
  professions.value = data.results
  total.value = data.total
  page.value = 1
  $q.loading.hide()
  // loading.value = false
}

// onMounted(() => {
//   chargerCategorie()
// })
onMounted(() => {
  initPageFromUrl()
  chargerCategorie()
})


watch(() => route.params.nom_category, (newVal) => {
  nom_category.value = newVal
  chargerCategorie()
})

watch(() => route.query.page, (newVal) => {
  if (newVal) page.value = parseInt(newVal)
})


// const changePage = (newPage) => {
//   page.value = newPage
//   window.scrollTo({ top: 0, behavior: 'smooth' })
// }
const changePage = (newPage) => {
  page.value = newPage
  $q.loading.show()
  router.replace({
    query: { ...route.query, page: newPage }
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
  $q.loading.hide()
}

// const changePage = (newPage) => {
//   page.value = newPage
//   $q.loading.show()
//   try {
//   router.replace({
//     query: { ...route.query, page: newPage }
//   })
//   }
//   finally {
//     $q.loading.hide()
//   }

//   // window.scrollTo({ top: 0, behavior: 'smooth' })
//   // $q.loading.hide()
// }

// const chargerCategorie = async () => {
//   const { data } = await api.get(`/professions/categorie/${nom_category.value}/`)
//   professions.value = data.results
//   total.value = data.total
// }

onMounted(async () => {
  const { data } = await api.get(`/professions/categorie/${nom_category}/`)
  professions.value = data.results
  total.value = data.total
})
// onMounted(async () => {
//   const { data } = await api.get(`/professions/categorie/${nom_category}/`)
//   professions.value = data.results
//   total.value = data.total
// })

// const page = ref(1)
const totalResults = ref(0)

// const changePage = (newPage) => {
//   page.value = newPage
//   // handleSearch()
// }

const categoryStyles = {
  Agroalimentaire: { icon: 'local_florist', color: '#2e7d00' },
  Administrations: { icon: 'account_balance', color: '#c62828' },
  // "Communication & Publicité": {icon: "campaign", color: "#fb8c00"},
  Télécommunication: {
    icon: 'wifi',
    color: 'blue'
  },
  Santé: {
    icon: 'local_hospital',
    color: 'teal'
  },
  Éducation: {
    icon: 'school',
    color: 'indigo'
  },
  Industrie: {
    icon: 'factory',
    color: 'blue'
  },
  "Agence de voyages": {
    icon: "flight_takeoff",
    color: "#1e88e5"
  },
  "Associations professionnelles": {
    icon: "groups",
    color: "#6d4c41"
  },
  "Auto & Moto": {
    icon: "directions_car",
    color: "#546e7a"
  },
  "Avocats et Conseils Juridiques": {
    icon: "gavel",
    color: "#5e35b1"
  },
  "Cabinets d'Avocats": {
    icon: "balance",
    color: "#3949ab"
  },
  "Commissionnaires en douane": {
    icon: "local_shipping",
    color: "#00897b"
  },
  "Communication & Publicité": {
    icon: "campaign",
    color: "#fb8c00"
  },
  "Hotels & Résidences": {
    icon: "hotel",
    color: "#8e24aa"
  },
  "Huissiers de Justice": {
    icon: "fact_check",
    color: "#6d4c41"
  },
  "Import & Export": {
    icon: "import_export",
    color: "#2e7d32"
  },
  "Maison et décoration": {
    icon: "chair",
    color: "#ef6c00"
  },
  "Mode & beauté": {
    icon: "spa",
    color: "#d81b60"
  },
  "Services Juridiques": {
    icon: "policy",
    color: "#283593"
  },
  "Transport aerien": {
    icon: "flight",
    color: "#0277bd"
  },
  "Transport maritime": {
    icon: "directions_boat",
    color: "#006064"
  },
  "Transport terrestre": {
    icon: "local_shipping",
    color: "#4e342e"
  },
  Alimentation: {
    icon: "local_dining",
    color: "#f57f17"
  },
    "Artisans": {
    icon: "handyman",
    color: "#6d4c41"
  },
  "Assurances": {
    icon: "verified_user",
    color: "#1e88e5"
  },
  "Banques": {
    icon: "account_balance",
    color: "#0d47a1"
  },
  "BTP": {
    icon: "construction",
    color: "#ef6c00"
  },
  "Cliniques": {
    icon: "local_hospital",
    color: "#c62828"
  },
  "Commerces": {
    icon: "store",
    color: "#2e7d32"
  },
  "Comptabilité": {
    icon: "calculate",
    color: "#1565c0"
  },
  "Dentistes": {
    icon: "medical_services",
    color: "#ad1457"
  },
  "Education": {
    icon: "school",
    color: "#283593"
  },
  "Emploi": {
    icon: "work",
    color: "#0277bd"
  },
  "Energies": {
    icon: "bolt",
    color: "#f9a825"
  },
  "Finances": {
    icon: "attach_money",
    color: "#1b5e20"
  },
  "Tourismes": {
    icon: "travel_explore",
    color: "#00695c"
  },
  "Immobilier": {
    icon: "home",
    color: "#5d4037"
  },
  "Informatique": {
    icon: "computer",
    color: "#263238"
  },
  "Laboratoire": {
    icon: "science",
    color: "#512da8"
  },
  "Manutention": {
    icon: "warehouse",
    color: "#37474f"
  },
  "Notaires": {
    icon: "description",
    color: "#455a64"
  },
  "Optiques": {
    icon: "visibility",
    color: "#006064"
  },
  "Pharmacies": {
    icon: "local_pharmacy",
    color: "#2e7d32"
  },
  "Restaurants": {
    icon: "restaurant",
    color: "#bf360c"
  },
  "Sport": {
    icon: "sports_soccer",
    color: "#2e7d32"
  },
  "Télecommunication": {
    icon: "wifi",
    color: "#0277bd"
  }
}

const getCategoryStyle = (nom) => {
  return categoryStyles[nom] || { icon: 'business', color: '#9e9e9e' }
}

</script>
<template>
<q-page class="bg-proj q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
<div class="q-mb-xl">

  <!-- <div class="bg-main q-ml-xl q-mr-md q-pa-xl"> -->
 <div
  class="bg-main q-ml-xl q-mr-md q-pa-xl header-category"
  :style="{ backgroundColor: getCategoryStyle(nom_category).color }">
  <div class="row items-center justify-between no-wrap" style="flex-wrap: nowrap;">
    <!-- Texte -->
    <div class="text-section">
      <div class="text-h4 text-bold q-mb-sm text-white">
        <!-- Les professionnels de métiers dans la catégorie : -->
        <span class="text-bold text-h4 text-capitalize">
         Catégorie : {{ nom_category }}
        </span>
      </div>
      <div class="text-body1 q-mb-md text-white">
        Trouvez les professionnels de métiers dans
        <span class="text-bold text-h6 text-capitalize">{{ nom_category }}</span>,
        découvrez les business locaux, leurs services et contacts vérifiés.
        <br><br><span class="totaux">{{ total }} </span> professionnel(s) trouvé(s) dans cette catégorie.
      </div>
    </div>
    <!-- Icône alignée à droite -->
    <q-icon
      :name="getCategoryStyle(nom_category).icon"
      size="120px"
      color="white"
    />
  </div>
</div>
  <div v-if="loading" class="row justify-center q-my-xl">
  <q-spinner color="primary" size="50px" />
</div>
<div v-else class="row q-col-gutter-lg">
</div>
<transition-group name="fade" tag="div" class="row q-col-gutter-lg">
       <div
          v-for="p in paginatedProfessions"
          :key="p.id"
          class="col-12 col-md-4">
      <!-- <q-card class="entreprise-card"> -->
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
            text-color="white"
            outline
            class="q-mb-lg q-mr-sm q-mt-sm business-chip">

              {{ p.specialite?.length > 70 ? p.specialite.slice(0, 70) + '…' : p.specialite }}
          </q-chip> -->
          <div class="text-body1 text-grey-7 q-mb-lg q-mt-xl">
            <!-- {{ p.biographie?.slice(0, 1100) }}... -->
              {{ p.biographie?.length > 300 ? p.biographie.slice(0, 300) + '…' : p.biographie }}
          </div>
          <q-separator class="q-mb-md q-mt-auto" />
          <q-btn
            text-color="white"
            class="full-width detail-btton text-bold btn-details"
            unelevated
            label="Voir les détails →"
            @click="$router.push({ name: 'detail-profession', params: { id: p.id } })">
          </q-btn>
        </q-card-section>
      </q-card>
    </div>
    </transition-group>
    <!-- Guide Commerce Card -->
</div>
<div class="text-grey-7 text-subtitle2 text-center">
<div class="text-grey-7 text-subtitle2 q-mb-sm">
<span class="text-bold q-mr-sm">Affichage de la page: </span>
  <span class="text-bold text-h5">{{ page }}</span> sur
  <span class="text-bold text-h5">{{ totalPages }}</span>
</div>
</div>
 <div class="column items-center q-mt-lg q-mb-xl">
  <div class="row items-center q-gutter-sm">
        <q-btn
          flat
          class="text-bold text-h6"
          color="red"
          icon="chevron_left"
          label="Précédent"
          :disable="page === 1"
          @click="page > 1 && changePage(page - 1)"
        />
        <!-- <q-pagination
          v-model="page"
          :max="Math.ceil(totalResults / perPage)"
          color="blue"
          size="30px"
          :max-pages="6"
          :ellipses="false"
          :boundary-numbers="true"
          :boundary-links="true"
          :direction-links="true"
          @update:model-value="changePage"
        /> -->
        <q-pagination
          v-model="page"
          :max="totalPages"
          color="blue"
          size="30px"
          :max-pages="6"
          :ellipses="false"
          :boundary-numbers="true"
          :boundary-links="true"
          :direction-links="true"
          @update:model-value="changePage"
        />

        <q-btn
          class="text-bold text-h6"
          flat
          color="orange"
          label="Suivant"
          icon-right="chevron_right"
          :disable="page === totalPages"
          @click="page < Math.ceil(totalResults / perPage) && changePage(page + 1)"
        />
      </div>
      </div>

      <div class="row q-mt-xl justify-center">
        <div class="col-12 col-md-10 col-lg-8">
    <q-card class="guide-card">

      <!-- Header -->
      <div class="guide-header">
        <div class="text-h4 text-bold text-white">Guide {{ nom_category }}</div>
        <div class="text-subtitle1 text-white q-mt-sm">
          Comment choisir le meilleur professionnel dans "{{ nom_category }}" en Côte d'Ivoire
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
              le premier annuaire des professionnels de <em>{{ nom_category }} </em> en Côte d'Ivoire.</span>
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

<!-- </div> -->
</q-page>
</template>
<style scoped>
  .detail-btton {
  margin-top: auto;
}
.detail-btton{
    /* border-radius: 0 0 18px 18px; */
    /* height: 50px; */
    width: 20px;
    height: 50px;
    /* color: tomato; */
  }
   .detail-btton {
  margin-top: auto;
}
.detail-btton{
    /* border-radius: 0 0 18px 18px; */
    height: 50px;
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

  .header-category {
  border-radius: 18px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.15);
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
    text-align: center;
    margin-top: 20px;
    margin-bottom: 20px;
    border-radius: 10px;
    /* background-color: rgb(194, 155, 227); */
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
    height: 40px;
    border-radius: 5px;
    background-color: rgb(9, 211, 211);

  }
  .bg-main {
  /* min-height: 100vh; */
    /* background: linear-gradient(135deg, #055d97, #101139); */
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
</style>
