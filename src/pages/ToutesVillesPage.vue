<script setup>
import { ref, computed, watch, onMounted,  } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useVilleStore } from 'src/stores/ville'
import { api } from 'src/boot/axios'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const villeStore = useVilleStore()
const isPageLoading = ref(false)
const villes = ref([])
const page = ref(Number(route.query.page) || 1)
const perPage = 6
const totalResults = computed(() => uniqueVilles.value.length)
const totalPages = computed(() => Math.ceil(totalResults.value / perPage))

onMounted(async () => {
    $q.loading.show()
    await villeStore.getAll()
    villes.value = villeStore.villes
    $q.loading.hide()
  })

onMounted(async () => {
  const res = await api.get('professions/villes/')
  villesStats.value = res.data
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

const villesStats = ref([])

const uniqueVilles = computed(() => {
  const map = new Map()
  villesStats.value.forEach(v => {
    if (!map.has(v.commune)) {
      map.set(v.commune, v)
    }
  })
  return Array.from(map.values())
})

const paginatedVilles = computed(() => {
  const start = (page.value - 1) * perPage
  return uniqueVilles.value.slice(start, start + perPage)
})

watch(uniqueVilles, () => {
  if (page.value > totalPages.value) changePage(1)
})

const selectionnerCommune = (id) => {
  router.push(`/ville/${id}`)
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
          Toutes les communes ou villes
          </span>
      </div>
      <div class="text-h5 q-mb-md text-white">
        Trouvez des professionnels de matiers fiables dans toutes les villes de Côte d'Ivoire sur <br>
        <span class="text-bold text-h5 text-capitalize">RepertoireMétiers</span>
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
    <!-- <div
      v-for="commune in paginatedCommunes"
      :key="commune.id"
      class="col-12 col-md-4"> -->
        <div v-for="commune in paginatedVilles" :key="commune.id" class="col-12 col-md-4">
      <q-card class="category-card card-recherche">
        <q-card-section class="category-content">
          <div
                class="category-icon"
                >
                <q-icon
                  name="location_on"
                  size="80px"
                  color="white"
                />
                <!-- {{ commune.commune }} -->
              </div>


          <!-- <div class="text-h5 text-bold q-mb-sm"> -->
            <div class="category-title">
            {{ commune.commune }}

          </div>
           <span class="text-h6">Découvrez toutes les entreprises dans cette commune
            {{ commune.commune }} ici
            <q-icon
              name="arrow_downward"
              size="30px"
              color="red"
            />
          </span>
          <div class="category-subtitle">
                <span class="text-h6"></span>
              </div>
            <div class="category-subtitle">
                <!-- <span class="category-number">{{ commune.total }}</span> entreprise(s) -->
              </div>
          <!-- <q-btn
            outline
            color="orange"
            label="Voir les entreprises"
            icon-right="arrow_forward"
          /> -->
           <q-btn
                unelevated
                glossy=""
                icon="search"
                class="category-btn"
                label="Voir toutes les entreprises"
                icon-right="arrow_forward"
                @click="selectionnerCommune(commune.id)"/>
        </q-card-section>
      </q-card>
    </div>
  </transition-group>
</div>
  <!-- Pagination -->
  <div class="row items-center justify-center q-gutter-sm q-mt-xl">
    <!-- <q-btn
      flat
      class="text-bold text-h6"
      color="red"
      icon="chevron_left"
      label="Précédent"
      :disable="page === 1"
      @click="changePage(page - 1)"
    /> -->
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
      :max="totalPages"
      color="blue"
      size="30px"
      :max-pages="6"
      :ellipses="false"
      :boundary-numbers="true"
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

    <!-- <q-btn
      flat
      class="text-bold text-h6"
      color="orange"
      label="Suivant"
      icon-right="chevron_right"
      :disable="page === totalPages"
      @click="changePage(page + 1)"
    /> -->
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

.card-recherche {
  transition: all 0.35s ease;
  border-radius: 18px;
  overflow: hidden;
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
  background: #130f40;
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

  .bg-proj {
    background-color: #d35400;
    height: 200px;
    border-radius: 12px;
    padding: 30px;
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

</style>
