<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useCategorieStore } from 'src/stores/categorie'
import { useVilleStore } from 'src/stores/ville'
import { api } from 'src/boot/axios'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const isPageLoading = ref(false)
const page = ref(Number(route.query.page) || 1)
const $q = useQuasar()
const categorieStore = useCategorieStore()
const villeStore = useVilleStore()
const categories = ref([])
const villes = ref([])
const perPage = 6
const categoriesStats = ref([])
const totalResults = computed(() => categoriesStats.value.length)
const totalPages = computed(() => Math.ceil(totalResults.value / perPage))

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

const paginatedCategories = computed(() => {
  const start = (page.value - 1) * perPage
  return categoriesStats.value.slice(start, start + perPage)
})

const selectionnerCategorie = (nom_category) => {
  router.push(`/categorie/${nom_category}`)
}

onMounted(async () => {
  $q.loading.show()
  await categorieStore.getAll()
  categories.value = categorieStore.categories
  $q.loading.hide()
})

  onMounted(async () => {
    $q.loading.show()
    await villeStore.getAll()
    villes.value = villeStore.villes
    $q.loading.hide()
  })

  onMounted(async () => {
  const res = await api.get('professions/categories/')
  categoriesStats.value = res.data
})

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

const getCategoryStyle = (nom) => {
  return categoryStyles[nom] || { icon: 'business', color: 'grey' }
}


</script>
<template>
  <q-page class="q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
  <q-card
      style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)"
      class="bg-proj text-white">
    <div class="">
    <!-- Texte -->
      <div class="text-section text-center">
        <div class="text-h4 text-bold q-mb-sm text-white">
          <span class="text-bold text-h3">
          Toutes les catégories de professionnels de métiers
          </span>
      </div>
      <div class="text-h5 q-mb-md text-white">
        Découvrez toutes les catégories d'entreprises disponibles sur <br>
        <span class="text-bold text-h5 text-capitalize">RepertoireMétiers</span>.
       </div>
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
        <div v-for="cat in paginatedCategories" :key="cat.id" class="col-12 col-md-4">
          <q-card class="category-card card-recherche">
            <q-card-section class="category-content">
            <div
                class="category-icon"
                :style="{ color: getCategoryStyle(cat.nom_category) }">
                <q-icon
                  :name="getCategoryStyle(cat.nom_category).icon"
                  size="80px"
                  color="white"
                />
              </div>
              <div class="category-title">
                {{ cat.nom_category }}
              </div>
              <div class="category-subtitle">
                <span class="text-h6"></span>
              </div>
              <div class="category-subtitle">
                <span class="category-number">{{ cat.total }}</span> entreprise(s)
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
                label="Voir toutes les entreprises"
                icon-right="arrow_forward"
                @click="selectionnerCategorie(cat.nom_category)"/>
            </q-card-section>
          </q-card>
      </div>
      </transition-group>


    </div>
     <!-- <div class="row justify-center q-mt-xl"> -->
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
  </q-page>
</template>
<style scoped>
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

  .bg-proj {
    background-color: #d35400;
    height: 200px;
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

</style>
