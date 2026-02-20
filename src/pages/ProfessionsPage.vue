<script setup>
import { ref, onMounted, computed, watch} from "vue";
import { useProfessionStore } from "src/stores/profession";
import { useCategorieStore } from "src/stores/categorie";
import { useQuasar,  } from "quasar";
import { api } from "src/boot/axios";
import { useRouter, useRoute } from "vue-router";
import { useVilleStore } from "src/stores/ville";

const route = useRoute()
const router = useRouter()
const isPageLoading = ref(false)
const page = ref(Number(route.query.page) || 1)
const $q = useQuasar()
const categorieStore = useCategorieStore()
const professionStore = useProfessionStore()
const villeStore = useVilleStore()
const professions = ref([])
const villes = ref([])
const isLoadingVilles = ref(false)
const categories = ref([])
const professionsStats = ref([])
const perPage = 6
const totalResults = computed(() => professionsStats.value.length)
const totalPages = computed(() => Math.ceil(totalResults.value / perPage))
const popularCategories = ref([])
// const popularVilles = ref([])

const loadVillesPopulaires = async () => {
  isLoadingVilles.value = true
  try {
    const res = await api.get('professions/villes/populaires/')
    villes.value = res.data
  } finally {
    isLoadingVilles.value = false
  }
}

onMounted(() => {
  loadVillesPopulaires()
})

const stats = ref({
  professions: 0,
  categories: 0,
  villes: 0
})

onMounted(async () => {
  const catRes = await api.get('/professions/categories/')
  const villeRes = await api.get('/professions/villes/')

  categories.value = catRes.data.slice(0, 8)
  villes.value = villeRes.data.slice(0, 8)
})

onMounted(async () => {
  const res = await api.get('stats/global/')
  stats.value = res.data
})


const changePage = async (newPage) => {
  if (newPage < 1 || newPage > totalPages.value) return
  await showPageLoader(async () => {
    page.value = newPage
    router.replace({ query: { ...route.query, page: newPage } })
  })
}

watch(() => route.query.page, (val) => {
  const p = Number(val) || 1
  if (p !== page.value) page.value = p
})

watch(() => route.query.page, (val) => {
  const p = Number(val) || 1
  if (p !== page.value) page.value = p
})

const showPageLoader = async (fn) => {
  $q.loading.show({
    message: 'Chargement...',
    spinnerColor: 'white',
  })
  await fn()
  setTimeout(() => {
    $q.loading.hide()
  }, 500)
}

const paginatedProfessions = computed(() => {
  const start = (page.value - 1) * perPage
  return professionsStats.value.slice(start, start + perPage)
})

onMounted(async () => {
  $q.loading.show()
  await professionStore.getAll()
  professions.value = professionStore.professions
  $q.loading.hide()
})

onMounted(async () => {
    $q.loading.show()
    await villeStore.getAll()
    villes.value = villeStore.villes
    $q.loading.hide()
  })

onMounted(async () => {
  $q.loading.show()
  await categorieStore.getAll()
  categories.value = categorieStore.categories
  $q.loading.hide()
})

onMounted(async () => {
  const res = await api.get('professions/professions/')
  professionsStats.value = res.data
})

const selectionnerProfession = (nom_category) => {
  router.push(`/categorie/${nom_category}`)
}
const categoryStyles = {
  Agroalimentaire: { icon: 'local_florist', color: '#2e7d00' },
  Administrations: { icon: 'account_balance', color: '#c62828' },
  Télecommunication: { icon: 'wifi', color: '#0277bd' },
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

const getCategoryStyle = (nom) => {
  return categoryStyles[nom] || { icon: 'business', color: 'grey' }
}

onMounted(async () => {
  const res = await api.get('professions/categories/populaires/')
  popularCategories.value = res.data
})

// onMounted(async () => {
//   const res = await api.get('professions/categories/populaires/')
//   popularVilles.value = res.data
// })

// const fetchVilles = async () => {
//   try {
//     const res = await api.axios.get('professions/villes/populaires/')
//     villes.value = res.data.results
//   } catch (err) {
//     console.error(err)
//   }
// }
// const fetchVilles = async () => {
//   const res = await api.axios.get('professions/villes/populaires/')
//   villes.value = res.data.results
// }

// const fetchVilles = async () => {
//   const res = await api.axios.get('professions/villes/populaires/')
//   villes.value = res.data.results
// }

// onMounted(fetchVilles)
const fetchVilles = async () => {
  const res = await api.get('professions/villes/populaires/')
  villes.value = res.data
}

onMounted(fetchVilles)

// onMounted(() => {
//   fetchVilles()
// })

// Génère la liste unique des communes avec leur total
// const communesUniques = computed(() => {
//   const map = new Map()
//   villes.value.forEach((item) => {
//     if (!map.has(item.commune)) {
//       map.set(item.commune, {
//         commune: item.commune,
//         total: item.total
//       })
//     }
//   })
//   return Array.from(map.values())
// })

// Action au clic sur une commune
// const selectionnerCommune = (commune) => {
//   console.log('Commune sélectionnée :', commune)
// }

</script>
<template>
  <q-page class="q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
  <q-card
      style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)"
      class="bg-proj text-white">
    <div class="">

      <div class="text-section text-center">
        <div class="text-h4 text-bold q-mb-sm text-white">
          <span class="text-bold text-h3">
          Tous les professionnels de métiers en Côte d'Ivoire
          </span>
      </div>
      <div class="text-h5 q-mb-md text-white">
        Découvrez toutes les professionnel(le)s des de métiers d'entreprises disponibles sur <br>
        <span class="text-bold text-h5 text-capitalize">RepertoireMétiers</span>.
       </div>
    </div>
    <div class="row q-col-gutter-md">
      <div class="col-auto stat-block">
          <div class="stat-number">{{ stats.professions.toLocaleString() }}</div>
          <div class="stat-label">Entreprises</div>
        </div>
       <div class="col-auto stat-block">
          <div class="stat-number">{{ stats.categories }}</div>
          <div class="stat-label">Catégories</div>
        </div>
        <div class="col-auto stat-block">
          <div class="stat-number">{{ stats.villes }}</div>
          <div class="stat-label">Villes</div>
        </div>
    </div>
  </div>
</q-card>

<div class="q-my-xl text-center">
  <div class="text-h4 text-bold q-mb-sm">
    Catégories populaires
  </div>
  <div class="text-subtitle2 text-grey-7 q-mb-xl">
    Découvrez les entreprises les plus recherchées par catégorie
  </div>
  <div class="row q-col-gutter-lg justify-center">
    <div
      v-for="cat_popu in popularCategories"
      :key="cat_popu.id"
      class="col-12 col-sm-6 col-md-4 col-lg-2">
      <q-card class="category-box">
        <div class="category-top">
          <q-icon name="apartment" size="42px" />
        </div>
        <q-card-section>
          <div class="text-bold text-subtitle1 q-mb-xs">
            {{ cat_popu.nom_category }}
          </div>

          <div class="text-grey-7 text-caption">
            {{ cat_popu.total.toLocaleString() }} entreprises
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
  <q-btn
    unelevated
    glossy=""
    icon="search"
    flat
    rounded
    class="q-mt-xl category-bouton"
    label="Voir toutes les catégories"
    icon-right="arrow_forward"
    to="/categories"
  />
</div>
<br><br>
<q-card class="stats-card row q-col-gutter-xl q-pa-md q-mb-xl q-ml-md q-mr-md">
  <!-- CATEGORIES -->
  <div class="col-12 col-md-6">
    <div class="header green">
      <q-icon name="category" size="30px"/>
      Catégories populaires
    </div>
    <div class="list">
      <div v-for="cat in categories" :key="cat.nom_category" class="item">
        <div class="left">
          <q-icon name="business" class="text-blue" size="20px"/>
          {{ cat.nom_category }}
        </div>
        <div class="badge">{{ cat.total }}</div>
      </div>
    </div>
    <div class="footer-link">
       <q-btn
    unelevated
    glossy=""
    icon="search"
    flat
    rounded
    class="q-mt-xl category-bouton"
    label="Voir toutes les catégories"
    icon-right="arrow_forward"
    to="/categories"
  />
    </div>
  </div>

  <!-- VILLES -->
  <div class="col-12 col-md-6">
    <div class="header orange">
      <q-icon name="location_on" size="30px"/>
      Villes populaires
    </div>
    <div class="list">
      <!-- <div  v-for="ville in villes" :key="ville.commune" class="item"> -->
      <!-- <div v-for="ville in villes" :key="ville.commune__id" class="item">
        <div class="left">
          <q-icon name="place" class="text-orange" size="20px"/>
            {{ ville.commune__nom }}
        </div>
        <div class="badge">{{ ville.total }}</div>
      </div> -->
      <div v-for="ville in villes" :key="ville.commune__id" class="item">
        <div class="left">
          <q-icon name="place" class="text-orange" size="20px" />
          {{ ville.commune__nom }}
        </div>
        <div class="badge">{{ ville.total }}</div>
      </div>
    </div>
    <div class="footer-link orange-text">
    <q-btn
    unelevated
    glossy=""
    icon="search"
    flat
    rounded
    class="q-mt-xl category-bouton"
    label="Voir toutes les villes"
    icon-right="arrow_forward"
    to="/villes"/>
    </div>
  </div>
</q-card>

<div class="card-subtitle text-center text-green text-h4 q-mb-xl">
</div>
  <div class="row justify-center q-my-lg" v-if="isPageLoading">
  <q-spinner-dots size="50px" color="primary" />
</div>
<div class="row q-col-gutter-xl">
      <transition-group
        v-if="!isPageLoading"
        name="fade-slide"
        tag="div"
        class="row q-col-gutter-xl">
        <div v-for="prof in paginatedProfessions" :key="prof.id" class="col-12 col-md-4">
          <q-card class="category-card card-recherche">
            <q-card-section class="category-content">
            <div
                class="category-icon"
                :style="{ color: getCategoryStyle(prof.nom_category).color, backgroundColor: getCategoryStyle(prof.nom_category).color  }">
                <q-icon
                  :name="getCategoryStyle(prof.nom_category).icon"
                  size="80px"
                  color="white"
                />
              </div>
              <div class="category-title">
                {{ prof.nom_category }}
              </div>
              <div class="category-subtitle">
                <span class="text-h6"></span>
              </div>
              <div class="category-subtitle">
                <span class="category-number">{{ prof.total }}</span> entreprise(s)
                <q-icon
              name="arrow_downward"
              size="30px"
              color="red"
            />
              </div>
              <q-btn
                unelevated
                glossy=""
                icon="search"
                class="category-btn"
                label="Voir tous les metiers"
                icon-right="arrow_forward"
                @click="selectionnerProfession(prof.nom_category)"/>
            </q-card-section>
          </q-card>
      </div>
      </transition-group>


</div>

  <div class="row items-center justify-center q-gutter-sm q-mt-xl">

  <q-btn
    flat
    class="text-bold text-h6"
    color="red"
    icon="chevron_left"
    label="Précédent"
    :disable="page === 1"
    @click="page > 1 && changePage(page - 1)"
  />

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
    flat
    class="text-bold text-h6"
    color="orange"
    label="Suivant"
    icon-right="chevron_right"
    :disable="page === totalPages"
    @click="page < totalPages && changePage(page + 1)"
  />
</div>
<br><br><br><br>
<q-card class="cta-business q-mt-xl q-mb-xl q-pa-md">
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
          <!-- <q-btn
            class="q-mt-lg q-ml-md cta-btn"
            unelevated
            rounded
            label="Decouvrez nos offres"
            icon-right="arrow_forward"
          /> -->
        </div>
      </div>
    </q-card>
  </q-page>
</template>
<style scoped>
   .cta-business {
  border-radius: 18px;
  padding: 42px 48px;
  /* width: 50%; */
  /* text-align: center; */
  background: linear-gradient(135deg, #6b63ff, #7a70ff);
  box-shadow: 0 14px 36px rgba(0,0,0,0.1);
}

  .stats-card {
  border-radius: 20px;
  overflow: hidden;
  padding: 0;
  padding-right: 30px;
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

.header {
  font-weight: 700;
  font-size: 18px;
  padding: 16px;
  color: white;
  display: flex;
  align-items: center;
  border-radius: 10px;
  gap: 8px;
}

.green { background: #10b981; }
.orange { background: #f59e0b; }

.list { padding: 16px; }

.item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
  padding: 12px 14px;
  border-radius: 12px;
  margin-bottom: 10px;
}

.left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
}

.badge {
  background: #e5e7eb;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 13px;
}

.footer-link {
  text-align: center;
  padding: 14px;
  font-weight: 600;
  cursor: pointer;
}

.orange-text { color: #f59e0b; }

  .category-box {
  border-radius: 16px;
  overflow: hidden;
  transition: 0.3s;
}

.category-box:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 25px rgba(0,0,0,0.12);
}

.category-top {
  height: 110px;
  background: linear-gradient(135deg, #6a5cff, #845bff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

  .fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.35s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.stat-block {
  text-align: center;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  /* color: orange; */
}

.stat-label {
  opacity: 0.9;
  margin-top: 4px;
}
  .bg-proj {
    background-color: #d35400;
    height: 280px;
    border-radius: 12px;
    padding: 30px;
  }
  .card-recherche {
  transition: all 0.35s ease;
  border-radius: 18px;
  overflow: hidden;
}

.card-recherche:hover {
  transform: translateY(-8px) scale(1.01);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.15);
}
.card-recherche:hover .image-box {
  transform: scale(1.05);
}

.category-card {
  margin-bottom: 10px;
  height: 500px;
  /* width: 400px; */
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.category-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
  background: #bf6205;
}

 /* .card-recherche {
  transition: all 0.35s ease;
  border-radius: 18px;
  overflow: hidden;
} */

.card-recherche:hover {
  transform: translateY(-8px) scale(1.01);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.15);
}
.card-recherche:hover .image-box {
  transform: scale(1.05);
}

.category-content {
  height: 100%;
  padding: 40px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  text-align: center;
}

.category-icon {
  width: 1000px;
  height: 130px;
  /* background: #bf6205; */
  background: #686de0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 30px rgba(189, 175, 16, 0.45);
}

.category-title {
  font-size: 30px;
  font-weight: 800;
  color: #952b08;
  margin-top: 16px;
}

.category-subtitle {
  font-size: 30px;
  color: #6b7280;
}

.category-number {
  font-weight: 700;
}

.category-btn {
  width: 100%;
  border-radius: 999px;
  padding: 16px 0;
  font-size: 16px;
  font-weight: 700;
  border: 2px solid #d35400;
  /* background: #bf6205; */
  color: #130f40;
  box-shadow: 0 12px 30px rgba(0, 184, 148, 0.4);
}
.category-btn:hover {
  background: #d35400;
  color: white;
}

.category-bouton:hover {
  background: #d35400;
  color: white;
}

.category-bouton {
  border-radius: 999px;
  border: 2px solid #d35400;
  /* background: #bf6205; */
  color: #130f40;
  box-shadow: 0 12px 30px rgba(0, 184, 148, 0.4);
}

</style>
