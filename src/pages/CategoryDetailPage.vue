<template>
  <div class="q-pa-lg">
    <div class="text-h4 text-bold q-mb-lg">
      {{ categoryName }} — {{ total }} professionnels
    </div>

    <div class="row q-col-gutter-lg">
      <div v-for="p in store.categoryResults" :key="p.id"
           class="col-12 col-md-4">

        <q-card class="q-pa-md card-recherche">

          <div class="text-h6 text-bold">{{ p.metier }}</div>
          <div class="text-subtitle2">{{ p.specialite }}</div>
          <div class="text-grey">{{ p.localisation }}</div>

        </q-card>

      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useProfessionStore } from 'src/stores/profession'

const store = useProfessionStore()
const route = useRoute()

const total = ref(0)
const categoryName = ref('')

onMounted(async () => {
  const res = await store.getByCategory(route.params.id)
  total.value = res.total
  categoryName.value = res.category
})
</script>
