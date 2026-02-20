<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from 'src/boot/axios'

const route = useRoute()

const professionals = ref([])
const total = ref(0)

onMounted(async () => {
  const res = await api.get(`professions/categorie/${route.params.id}/`)
  professionals.value = res.data.results
  total.value = res.data.total
})
</script>

<template>
  <q-page class="q-pa-lg">

    <div class="text-h3 text-bold q-mb-md">
      {{ total }} professionnels trouvés
    </div>

    <div class="row q-col-gutter-lg">
      <div v-for="p in professionals" :key="p.id" class="col-12 col-md-4">
        <q-card class="q-pa-md">
          <div class="text-h5">{{ p.metier }}</div>
          <div>{{ p.specialite }}</div>
          <div>{{ p.localisation }}</div>
        </q-card>
      </div>
    </div>

  </q-page>
</template>
