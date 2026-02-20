<script setup>
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useCategorieStore } from 'src/stores/categorie'
import { useVilleStore } from 'src/stores/ville'
import { api } from 'src/boot/axios'
import { useUIStore } from 'src/stores/ui'
import { useProfessionStore } from 'src/stores/profession'
import { useRouter, useRoute } from 'vue-router'

const categoriesStats = ref([])
const searchResults = ref([])
const store = useProfessionStore()
const router = useRouter()
const uiStore = useUIStore()
const route = useRoute()
const $q = useQuasar()
const categorieStore = useCategorieStore()
const villeStore = useVilleStore()
const show = ref(false)
const categories = ref([])
const selectedCategory = ref(null)
const selectedVille = ref(null)
const villes = ref([])
const lang = ref('')
const professions = ref([])
const total = ref(0)
const page = ref(1)
const perPage = 6
const hasSearched = ref(false)
const totalResults = ref(0)
const stats = ref({
  total_metiers: 0,
  total_categories: 0,
  total_villes: 0,
  total_professionnels: 0,
  total_quartiers: 0,
  total_communes: 0,
})

onMounted(async () => {
  const res = await api.get('professions/categories/')
  categoriesStats.value = res.data
})

// onMounted(() => {
//   show.value = true
// })
onMounted(() => {
  const alreadyShown = sessionStorage.getItem('cookie_dialog_shown')

  if (!alreadyShown) {
    show.value = true
    sessionStorage.setItem('cookie_dialog_shown', 'true')
  }
})
// onMounted(async () => {
//   const id = router.params.id
//   const res = await api.get(`professions/categories/${id}/`)
//   total.value = res.data.total
// })

// onMounted(() => {
//   store.getCategoriesStats()
// })
onMounted(async () => {
  const id = route.params.id   // ✅ CORRECT
  if (!id) return
  const res = await api.get(`professions/categories/${id}/`)
  total.value = res.data.total
})

onMounted(() => {
  store.getCategoriesStats()
})

// const selectionnerCommune = (commune) => {
//   router.push(`/ville/${commune.toLowerCase()}`)
// }
// const selectionnerCommune = (commune) => {
//   router.push(`/commune/${commune}`)
// }
// const selectionnerCommune = async (communeId) => {
//   if (!communeId) return
//   const res = await api.get(`professions/ville/${communeId}/`)
//   professions.value = res.data.results
// }
// const selectionnerCommune = async (communeId) => {
//   if (!communeId) {
//     console.warn('Commune ID manquant')
//     return
//   }
//   try {
//     $q.loading.show()

//     const res = await api.get(`professions/ville/${communeId}/`)
//     professions.value = res.data.results
//   } catch (error) {
//     console.error('Erreur chargement commune :', error)
//   } finally {
//     $q.loading.hide()
//   }
// }
const selectionnerCommune = async (communeId) => {
  if (!communeId) {
    console.warn('Commune ID manquant !')
    return
  }
  router.push({ name: 'profession-par-commune', params: { id: communeId } })
  try {
    $q.loading.show()
    const res = await api.get(`professions/ville/${communeId}/`)
    professions.value = res.data.results
  } catch (error) {
    console.error('Erreur chargement commune :', error)
  } finally {
    $q.loading.hide()
  }
}



// const selectionnerCategorie = (nom_category) => {
//   router.push(`/categorie/${nom_category.toLowerCase()}`)
// }
const selectionnerCategorie = (nom_category) => {
  // Ici on passe exactement le nom tel qu’en base pour éviter les problèmes
  router.push(`/categorie/${nom_category}`)
}
// const selectionnerCategorie = (nom_category) => {
//   // transforme en slug pour l'URL
//   const slug = nom_category.toLowerCase().replace(/\s+/g, '-')
//   router.push(`/categorie/${slug}`)
// }

const loadStats = async () => {
  const res = await api.get('/dashboard/statistiques/')
  stats.value = res.data
}

onMounted(() => {
  loadStats()
})

const openForm = () => {
  uiStore.openProfessionForm = true
  router.push('/professions')
}

const communesParColonnes = computed(() => {
  const nbColonnes = 6
  const communesTriees = [...communesUniques.value].sort((a, b) =>
    a.commune.localeCompare(b.commune, 'fr', { sensitivity: 'base' }),
  )
  const colonnes = Array.from({ length: nbColonnes }, () => [])
  communesTriees.forEach((commune, index) => {
    colonnes[index % nbColonnes].push(commune)
  })
  return colonnes
})

// const communesUniques = computed(() => {
//   const map = new Map()
//   villes.value.forEach((item) => {
//     if (!map.has(item.commune)) {
//       map.set(item.commune, {
//         commune: item.commune,
//       })
//     }
//   })
//   return Array.from(map.values())
// })
// const communesUniques = computed(() => {
//   const map = new Map()
//   villes.value.forEach(item => {
//     if (!map.has(item.commune)) {
//       map.set(item.commune, {
//         id: item.id,          // 👈 on garde l’ID
//         commune: item.commune
//       })
//     }
//   })
//   return Array.from(map.values())
// })
const communesUniques = computed(() => {
  const map = new Map()
  villes.value.forEach(item => {
    if (!map.has(item.commune) && item.id) {
      map.set(item.commune, {
        id: item.id,
        commune: item.commune
      })
    }
  })

  return Array.from(map.values())
})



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

// const categoriesWithAll = computed(() => [
//   { id: null, nom_category: 'Toutes les catégories' },
//   ...categories.value,
// ])
const categoriesWithAll = computed(() => {
  const uniqueCategories = [...categories.value]
    .sort((a, b) => a.nom_category.localeCompare(b.nom_category)) // 🔤 tri alphabétique
  return [
    { id: null, nom_category: 'Toutes les catégories' },
    ...uniqueCategories
  ]
})

// const villesWithAll = computed(() => [
//   { id: null, commune: 'Toutes les communes' },
//   ...villes.value,
// ])

const accept = () => {
  localStorage.setItem('cookie_consent', 'accepted')
  show.value = false
}

const refuse = () => {
  localStorage.setItem('cookie_consent', 'refused')
  show.value = false
}

const configure = () => {
  console.log('Configurer les cookies')
}

// import { computed } from 'vue'

const villesWithAll = computed(() => {
  const seen = new Set()
  const uniqueVilles = villes.value.filter(ville => {
    if (seen.has(ville.commune)) return false
    seen.add(ville.commune)
    return true
  })
  .sort((a, b) => a.commune.localeCompare(b.commune))

  return [
    { id: null, commune: 'Toutes les communes' },
    ...uniqueVilles
  ]
})

const handleSearch = async () => {
  hasSearched.value = true
  $q.loading.show()
  try {
    // const params = {
    //   q: lang.value,
    //   category: selectedCategory.value || 'all',
    //   ville: selectedVille.value || 'all',
    // }
    const params = {
      q: lang.value?.trim() || '',
      category: selectedCategory.value ?? 'all',
      ville: selectedVille.value ?? 'all'
    }
    const res = await api.get('professions/recherche/', { params })
    // professions.value = res.data.results
    searchResults.value = res.data.results
    totalResults.value = res.data.total
    // page.value = 1   // reset pagination sur nouvelle recherche
  } finally {
    $q.loading.hide()
  }
}

// const resetSearch = () => {
//   hasSearched.value = false
//   professions.value = []
//   totalResults.value = 0
//   lang.value = ''
//   selectedCategory.value = null
//   selectedVille.value = null
// }
const resetSearch = () => {
  hasSearched.value = false
  searchResults.value = []
  totalResults.value = 0
  page.value = 1
  lang.value = ''
  selectedCategory.value = null
  selectedVille.value = null
}

const paginatedResults = computed(() => {
  const start = (page.value - 1) * perPage
  return searchResults.value.slice(start, start + perPage)
})

const getCommuneName = (id) => {
  if (!id || !villes.value.length) return '...'
  const found = villes.value.find((v) => Number(v.id) === Number(id))
  return found ? found.commune : 'Inconnu'
}

const changePage = (newPage) => {
  page.value = newPage
  handleSearch()
}

const categoryStyles = {
  Agroalimentaire: {
    icon: 'local_florist',
    color: 'green'
  },
  Administrations: {
    icon: 'account_balance',
    color: 'red'
  },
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
  return categoryStyles[nom] || { icon: 'business', color: 'grey' }
}


</script>
<template>
  <q-page class="bg-proj q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
    <q-dialog v-model="show" persistent>
      <q-card class="q-pa-lg" style="max-width: 800px; width: 100%">
        <div class="q-mb-xl">
          <!-- <q-icon name="cookie" size="32px" class="q-mr-sm" color="orange"/> -->
          <div class="text-h5 text-bold text-center">
            Nous respectons la vie privée de nos utilisateurs.
<br />Vos données, vos choix.
          </div>
        </div>
        <div class="text-center q-mb-xl">
          <q-icon name="cookie" size="90px" class="q-mr-sm q-mb-lg" color="orange"/>
          </div>
        <q-separator class="q-mb-md" />
        <div class="q-mb-md text-h6 text-center">
          Repertoire ProMétiers et ses partenaires utilisent des cookies pour assurer
          le bon fonctionnement du site, mesurer l'audience et les contenus consultés ou personnaliser
          les contenus affichés.
          <br/><br/>Afin de vous permettre d’avoir une expérience positive et confiante de nos services, nous
          utilisons des cookies. Cette installation est subordonnée à votre consentement. Veuillez
          cliquer ci-dessous pour continuer la navigation.
        </div>

        <div class="q-mb-lg text-body2">
          👉 Consultez notre notre politique de cookies, cliquez
          <a href="#" class="text-red text-bold"> ici </a>.<br />
          👉 Consultez notre notre politique de confidentialité, cliquez
          <a href="#" class="text-red text-bold"> ici </a>.
        </div>
         <q-banner dense class="bg-grey-2 text-grey-10  q-pa-md rounded-borders text-center blink-text">
        <q-icon name="info" color="primary" class="q-mr-xl" size="30px"/>
        Vous pouvez accepter, refuser ou personnaliser votre choix à tout moment !!!.
      </q-banner>
      <q-separator class="q-mb-md" />
      <br>
        <div class="row justify-center q-gutter-md">
          <q-btn label="TOUT ACCEPTER" color="positive" glossy icon="check" @click="accept" />
          <q-btn label="REFUSER" color="negative" unelevated glossy @click="refuse" />
          <q-btn label="PARAMETRES" color="dark" unelevated glossy icon="settings" @click="configure" />
        </div>
      </q-card>
    </q-dialog>
    <q-card
      class="hero-card text-white col-12 flex flex-center"
      style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)">
      <q-card-section class="q-py-xxl">
        <div class="text-center text-h2 text-bold q-mb-md">
          Trouvez les meilleurs professionnels de métiers de Côte d'Ivoire ici.
        </div>
        <div class="card-subtitle text-center text-h4">
          Découvrez, comparez et contactez facilement les professionnels de métiers près de chez
          vous.
        </div>
        <div class="text-center text-subtitle1 q-mb-lg"></div>
        <q-card class="q-pa-md bg-white text-grey-9 search-card">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                dense
                rounded
                outlined
                v-model="lang"
                label="Que recherchez-vous"
                class="custom-select search-field"
              >
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>
            <div class="col-12 col-md-4">
              <q-select
                rounded
                dense
                outlined
                v-model="selectedCategory"
                :options="categoriesWithAll"
                option-label="nom_category"
                option-value="id"
                emit-value
                map-options
                label="Catégories *"
                class="custom-select search-field"
              >
                <template #prepend>
                  <q-icon name="work" />
                </template>
              </q-select>
            </div>
            <div class="col-12 col-md-4">
              <q-select
                rounded
                dense
                outlined
                input-debounce="0"
                v-model="selectedVille"
                :options="villesWithAll"
                option-label="commune"
                option-value="id"
                emit-value
                map-options
                label="Villes *"
                class="custom-select search-field"
              >
                <template #prepend>
                  <q-icon name="location_city" />
                </template>
              </q-select>
            </div>
          </div>
          <div class="row justify-center q-mt-lg">
            <q-btn
              rounded
              color="orange"
              icon="search"
              label="Rechercher"
              unelevated
              size="lg"
              @click="handleSearch"
            />
          </div>
        </q-card>
      </q-card-section>
    </q-card>
    <q-separator class="q-mt-xl" color="grey" size="10px" />
    <!-- <div class="q-mt-xl"> -->
    <div v-if="hasSearched" class="q-mt-xl">
      <div class="row items-center justify-between q-mb-lg">
        <div class="text-left text-h4 text-bold">
          <q-icon name="search" class="q-mr-sm" color="orange" />
          Résultats de recherche
        </div>
        <q-btn
          v-if="hasSearched"
          icon="refresh"
          color="red"
          flat
          label="Effacer la recherche"
          @click="resetSearch"
        />
      </div>
      <div class="row items-center q-mb-md">
        <span class="text-h5 text-bold">
          <span class="text-green text-bold text-h4">{{ totalResults }}</span>
          résultat<span v-if="totalResults > 1">s</span> trouvé<span v-if="totalResults > 1"
            >s</span
          >
        </span>
      </div>
      <div v-if="!professions.length" class="text-grey"></div>
      <div class="row q-col-gutter-lg">
        <div v-for="p in paginatedResults" :key="p.id" class="col-12 col-md-4">
          <q-card class="q-py-md q-px-xl card-recherche">
            <div class="image-box">
              <div class="status">
                <q-icon name="alarm" color="white" size="30px" class="q-mr-sm" />
                Ouvert, Lun - Vend : 08H00 - 17H00
              </div>
              <div class="top-actions">
                <q-btn flat round dense icon="favorite_border" class="favorite-btn" />
                <q-btn round dense flat icon="share" />
              </div>
              <q-icon class="icon-bg"
                :name="getCategoryStyle(p.category_profession?.nom_category).icon"
                size="64px"
                :style="{ color: getCategoryStyle(p.category_profession?.nom_category).color }"/>
            </div>
            <div class="card-content">
              <q-card-section>
              <div class="text-h5 text-bold q-mb-sm q-mt-sm text-secondary">
                {{ p.metier }}
              </div>
              <div class="row items-start text-grey-7 q-mb-md">
                <q-icon name="business" class="btn-act" size="30px" />
                  <strong class="text-h6">
                    {{ p.specialite?.length > 70 ? p.specialite.slice(0, 70) + '…' : p.specialite }}
                  </strong>
              </div>
              <div class="row items-center text-grey-7 q-mb-xs">
                <q-icon name="location_on" class="btn-act" size="30px" />
                <strong class="text-h5">{{ getCommuneName(p.commune) }}</strong>
              </div>
              <div class="row items-start text-grey-7 q-mb-md">
                <q-icon name="pin_drop" class="btn-action" size="30px" />
                <em class="">{{ p.localisation }}</em>
              </div>
              <div class="row justify-between">
                <q-btn
                  rounded
                  color="orange"
                  icon="visibility"
                  label="Voir détails"
                  unelevated
                  class="btn-action btn-action"
                  @click="$router.push({ name: 'detail-profession', params: { id: p.id } })"/>
                  <div class="row q-gutter-sm">
                  <q-btn
                    color="green-6"
                    rounded
                    unelevated
                    icon="call"
                    label="Appeler"
                    class="btn-action"/>
                </div>
              </div>
            </q-card-section>
            </div>
          </q-card>
        </div>
      </div>
    </div>
    <div class="column items-center q-mt-lg q-mb-xl"
      v-if="hasSearched && totalResults > 12">
      <div class="text-grey-7 text-subtitle2 q-mb-sm">
        <span class="text-bold">{{ totalResults }}</span> resultats trouvé(s),
        <span class="text-bold q-mr-sm">Affichage de la page: </span>
        <span class="text-bold text-h5">{{ page }}</span> sur
        <span class="text-bold text-h5">{{ Math.ceil(totalResults / perPage) }}</span>
      </div>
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
        <q-pagination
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
        />
        <q-btn
          class="text-bold text-h6"
          flat
          color="orange"
          label="Suivant"
          icon-right="chevron_right"
          :disable="page === Math.ceil(totalResults / perPage)"
          @click="page < Math.ceil(totalResults / perPage) && changePage(page + 1)"
        />
      </div>
    </div>
    <q-separator class="q-mt-xl" color="grey" size="10px" />
    <q-card class="my-card col-12 hero-card">
      <q-card-section> </q-card-section>
      <q-card-section>
        <div class="text-center text-green text-h2 text-bold q-mb-md">
          Portail des professionnels de métiers en chiffre
        </div>
        <div class="card-subtitle text-center text-grey text-h4 q-mb-xl">
          A la découverte des statistiques des professionnels de métiers <br />
          en Côte d'Ivoire
        </div>
        <div class="row q-col-gutter-xl justify-center">
          <div class="col-6 col-md-3">
            <q-card class="stat-card q-mb-md blue card-recherche">
              <q-card-section class="row items-center q-pa-lg">
                <div class="col text-center">
                  <div class="text-h3 text-weight-bold">
                    {{ stats.total_metiers }}
                  </div>
                  <div class="text-subtitle1 stat-label">Métiers</div>
                </div>
                <q-icon name="settings" size="70px" color="blue" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-md-3">
            <q-card class="stat-card q-mb-md red card-recherche">
              <q-card-section class="row items-center q-pa-lg">
                <div class="col text-center">
                  <div class="text-h3 text-weight-bold">
                    {{ stats.total_professionnels }}
                  </div>
                  <div class="text-subtitle1 stat-label">Professionnels</div>
                </div>
                <q-icon name="people" size="70px" color="red" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-md-3">
            <q-card class="stat-card q-mb-md green card-recherche">
              <q-card-section class="row items-center q-pa-lg">
                <div class="col text-center">
                  <div class="text-h3 text-weight-bold">
                    {{ stats.total_categories }}
                  </div>
                  <div class="text-subtitle1 stat-label">Categories</div>
                </div>
                <q-icon name="work" size="70px" color="green" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-md-3">
            <q-card class="stat-card q-mb-md orange card-recherche">
              <q-card-section class="row items-center q-pa-lg">
                <div class="col text-center">
                  <div class="text-h3 text-weight-bold">
                    {{ stats.total_communes }}
                  </div>
                  <div class="text-subtitle1 stat-label">Communes</div>
                </div>
                <q-icon name="location_on" size="70px" color="orange" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-md-3">
            <q-card class="stat-card q-mb-md purple card-recherche">
              <q-card-section class="row items-center q-pa-lg">
                <div class="col text-center">
                  <div class="text-h3 text-weight-bold">
                    {{ stats.total_quartiers }}
                  </div>
                  <div class="text-subtitle1 stat-label">Quartiers</div>
                </div>
                <q-icon name="pin_drop" size="70px" color="purple" />
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-card-section>
    </q-card>
    <q-separator class="q-mt-xl" color="grey" size="10px" />

    <q-card
      class="my-card text-white col-12 hero-cardEntreprise"
      style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)">
      <q-card-section>
        <div class="text-center text-h2 text-bold q-mb-md">
          Vous êtes propriétaire d'une entreprise ?
        </div>
        <div class="card-subtitle text-center text-h4">
          Rejoignez des milliers d'entreprises qui font confiance à RepertoireCI pour développer
          leur activité
        </div>
        <div class="text-center text-subtitle1 q-mb-lg"></div>
        <div class="row justify-center q-mt-lg">
          <q-btn
            rounded
            color="white"
            text-color="orange"
            size="20px"
            icon="add"
            label="Ajouter mon entreprise"
            class="q-mt-xl text-bold"
            @click="openForm"/>
          <q-btn
            rounded
            icon="star"
            color="white"
            size="20px"
            text-color="orange"
            bg-color="orange"
            label="Nos tarifications ? Cliquez ici"
            class="q-ml-lg q-px-md q-mt-xl text-bold"/>
        </div>
      </q-card-section>
    </q-card>
    <q-separator class="q-mt-xl" color="grey" size="10px" />

    <div class="text-center text-green text-h2 text-bold q-mb-md card-recherche">
      Catégories populaires
    </div>
    <div class="card-subtitle text-center text-grey text-h4 q-mb-xl">
      Explorez les secteurs d'activité <br />les plus dynamiques de Côte d'Ivoire
    </div>
    <div class="row q-col-gutter-xl">
      <!-- <div v-for="cat in professions" :key="cat.id" class="col-12 col-md-4"> -->
      <div v-for="cat in categoriesStats" :key="cat.id" class="col-12 col-md-4">
        <q-card class="category-card card-recherche">
          <q-card-section class="category-content">
            <!-- <div class="category-icon">
              <q-icon name="business" size="80px" color="white" />
            </div> -->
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
              <span class="category-number">{{ cat.total }}</span> entreprise(s)
            </div>
            <q-btn
              unelevated
              class="category-btn"
              label="Voir toutes"
              icon-right="arrow_forward"
              @click="selectionnerCategorie(cat.nom_category)"/>
          </q-card-section>
        </q-card>
      </div>
    </div>
    <q-separator class="q-mt-xl" color="grey" size="10px" />
    <q-card>
      <div class="text-center text-black text-h2 text-bold q-mb-md">
        Rechercher par Ville ou Commune
      </div>
      <div class="q-pa-xl q-mb-xl rounded-borders">
        <div class="row q-col-gutter-xl hero-commune">
          <div v-for="(colonne, index) in communesParColonnes" :key="index" class="col-6 col-md-2">
            <!-- <div
              v-for="commune in colonne"
              :key="commune.commune"
              class="ville-item q-mb-md"
              @click="selectionnerCommune(commune.commune)">
              {{ commune.commune }}
            </div> -->
            <!-- <div
              v-for="commune in colonne"
              :key="commune.id"
              class="ville-item q-mb-md"
              @click="selectionnerCommune(commune.id)">
              {{ commune.commune }}
            </div> -->
            <!-- <div
              v-for="commune in colonne"
              :key="commune.id"
              class="ville-item q-mb-md"
              @click="selectionnerCommune(commune.id)"
            >
              {{ commune.commune }}
            </div> -->
            <div
              v-for="commune in colonne"
              :key="commune.id"
              class="ville-item q-mb-md"
              @click="selectionnerCommune(commune.id)"
            >
              {{ commune.commune }}
            </div>
          </div>
        </div>
      </div>
    </q-card>
  </q-page>
</template>
<style scoped>

  .icon-bg {
    background-color: white;
    border-radius: 50%;
    width: 90px;
    height: 90px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .image-box q-icon {
  filter: drop-shadow(0 0 10px currentColor);
  transition: all .3s ease;
}

.q-card:hover .image-box q-icon {
  transform: scale(1.1) rotate(-4deg);
}

  /* ANIMATION CARDS   */
  .card-recherche {
  transition: all 0.35s ease;
  border-radius: 18px;
  overflow: hidden;
}

.card-recherche:hover {
  transform: translateY(-8px) scale(1.01);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.15);
}

.image-box {
  transition: transform 0.4s ease;
}

.card-recherche:hover .image-box {
  transform: scale(1.05);
}

/* Boutons */
.btn-action {
  transition: all 0.3s ease;
}

.btn-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

/* Badge */
.status {
  backdrop-filter: blur(6px);
  background: rgba(0, 0, 0, 0.35);
  border-radius: 12px;
  padding: 6px 14px;
}
/* --------------- ANIMATION CARDS ------------------ */


.result-card {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
}
.image-box {
  height: 300px;
  background: linear-gradient(#f0f4f8, #e9eef3);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.status {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #12c37f;
  color: white;
  padding: 4px 12px;
  border-radius: 10px;
  font-size: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.top-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Bordure orange au focus */
.custom-select.q-field--outlined.q-field--focused .q-field__control::before,
.custom-select.q-field--outlined.q-field--focused .q-field__control::after {
  border-color: orange !important;
}

/* Label orange */
.custom-select.q-field--focused .q-field__label {
  color: orange !important;
}

/* Icône prepend orange */
.custom-select.q-field--focused .q-icon {
  color: orange !important;
}

/* Survol option */
.q-item.q-item--clickable:hover {
  background-color: orange !important;
  color: white;
}

/* Option sélectionnée */
.q-item.q-item--active {
  background-color: #ff9800 !important;
  color: white;
}
:root {
  --q-orange: #ff9800;
}

.custom-select.q-field--focused .q-field__control::before,
.custom-select.q-field--focused .q-field__control::after {
  border-color: var(--q-orange) !important;
}

.q-item.q-item--clickable:hover {
  background-color: var(--q-orange) !important;
}

:deep(.custom-select.q-field--focused .q-field__control::before),
:deep(.custom-select.q-field--focused .q-field__control::after) {
  border-color: orange !important;
}

:deep(.q-item.q-item--clickable:hover) {
  background-color: orange !important;
}

/* .card-recherche{
    margin-bottom: -150px;
    margin-top: 150px;
    margin-left: 20px;
    margin-right: 20px;
    height: 500px;
    border-radius: 10px;
  } */
.result-card {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
}

/* STATUS BAR */
.status-bar {
  background: #040145;
  color: white;
  padding: 10px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.favorite-btn {
  background: white;
  color: #16c784;
}

/* IMAGE */
.image-section {
  position: relative;
  height: 300px;
  background: #eef3f8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.share-btn {
  position: absolute;
  right: 12px;
  bottom: 12px;
  background: white;
}

/* BOUTONS */
.btn-action {
  color: red;
}
.btn-act {
  color: rgb(9, 9, 114);
}

.search-card {
  background: rgba(0, 0, 0, 0.55);
  border-radius: 20px;
}

.ville-item {
  font-size: 16px;
  color: #5f6c7b;
  cursor: pointer;
}
.ville-item:hover {
  color: #000;
  text-decoration: underline;
}
.ville-item {
  font-size: 25px;
  color: #5f6c7b;
  cursor: pointer;
  transition: color 0.2s ease;
}

.ville-item:hover {
  color: #bf6205;
  text-decoration: underline;
}
/* BG orange au hover */
.custom-option:hover {
  background-color: #4c3108 !important;
  color: white;
}
/* Garde la couleur quand sélectionné */
.q-item--active.custom-option {
  background-color: #ff9800 !important;
  color: white;
}
.option-label {
  font-size: 1px;
  font-weight: 500;
}
.custom-select {
  font-size: 18px;
  color: orange;
}
.custom-select .q-field__control {
  min-height: 56px; /* défaut ≈ 40px */
}
.custom-option {
  transition: background-color 0.2s ease;
}
:deep(.q-item.q-item--clickable:hover) {
  background-color: #ff9800 !important;
  color: #ffffff !important;
}

:deep(.q-item.q-item--clickable:hover .q-item__label) {
  color: #ffffff !important;
}

:deep(.q-item.q-item--active) {
  background-color: #ff9800 !important;
  color: #ffffff !important;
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

/* Ligne verte en haut */
.category-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
  background: #bf6205;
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

/* Icône */
.category-icon {
  width: 130px;
  height: 130px;
  background: #bf6205;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 30px rgba(189, 175, 16, 0.45);
}

/* Texte */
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

/* Bouton */
.category-btn {
  width: 100%;
  border-radius: 999px;
  padding: 16px 0;
  font-size: 16px;
  font-weight: 700;
  background: #bf6205;
  color: white;
  box-shadow: 0 12px 30px rgba(0, 184, 148, 0.4);
}

.stat-label {
  font-size: 35px;
  font-weight: bold;
  color: #64748b;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-top: 40px;
}
.hero-cardEntreprise {
  min-height: 50vh;
  margin-bottom: 20px;
}
.hero-commune {
  min-height: 20vh;
  margin-bottom: 5px;
  margin-top: 2px;
  /* background-color:grey; */
}
.hero-card {
  min-height: 7vh; /* ⬅️ GRAND espace haut + bas */
  padding-top: 120px; /* ⬅️ espace au-dessus du titre */
  padding-bottom: 120px; /* ⬅️ espace sous le bloc blanc */
}

/* Hauteur personnalisée */
.custom-select .q-field__control {
  min-height: 500px; /* augmente la hauteur */
}

/* Bordure orange au focus */
.custom-select.q-field--focused .q-field__control {
  border-color: orange !important;
  box-shadow: 0 0 0 2px rgba(255, 165, 0, 0.3); /* optionnel, halo léger */
}
.col-fixed {
  width: 300px;
  min-width: 300px;
  max-width: 300px;
}
.full-row {
  display: flex;
  align-items: stretch;
}

.bordered-strong {
  border: 2px solid #044680;
  border-radius: 12px;
}
.col-fixed {
  width: 300px;
  min-width: 300px;
  max-width: 300px;
}

.col.flex-grow-1 {
  flex-grow: 1;
}

.stat-card {
  min-height: 250px;
  max-height: 130px;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  margin-bottom: 12px;
  padding-left: 8px;
}

.stat-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 6px;
  height: 100%;
  background: linear-gradient(180deg, #8a2be2, #a855f7);
  border-radius: 4px 0 0 4px;
}

.stat-card.green::before {
  background: linear-gradient(180deg, #048004, #078e10);
  width: 20px;
}
.stat-card.blue::before {
  background: linear-gradient(180deg, #0d04ae, #0428bb);
  width: 20px;
}
.stat-card.red::before {
  background: linear-gradient(180deg, #a00303, #a00505);
  width: 20px;
}
.stat-card.orange::before {
  background: linear-gradient(180deg, #ffb400, #ff8800);
  width: 20px;
}
.stat-card.purple::before {
  background: linear-gradient(180deg, #653cb6, #653cb9);
  width: 20px;
}
.stat-card.vert::before {
  background: linear-gradient(180deg, #068706, #068706);
  width: 20px;
}
.stat-card.rouge::before {
  background: linear-gradient(180deg, #d40404, #d40404);
  width: 20px;
}
.stat-card.noir::before {
  background: linear-gradient(180deg, #0c0e0d, #0c0e0d);
  width: 20px;
}

.full-height {
  height: 100%;
}
</style>
<style>
/* FORCER le hover des options du q-select */
.q-menu .q-item.q-item--clickable:hover {
  background-color: orange !important; /* orange */
}

.q-menu .q-item.q-item--clickable:hover .q-item__label {
  color: #ffffff !important; /* texte blanc */
}

/* Option sélectionnée */
.q-menu .q-item.q-item--active {
  background-color: #ff9800 !important;
}

.q-menu .q-item.q-item--active .q-item__label {
  color: #ffffff !important;
}
.q-menu .q-item {
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}
</style>
