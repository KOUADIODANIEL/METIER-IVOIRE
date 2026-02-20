<script setup>
import { ref, onMounted, watch } from 'vue'
import { Chart } from 'chart.js/auto'
import { api } from 'src/boot/axios'

const chartCat = ref(null)
const chartVille = ref(null)
let chartCatInstance = null
let chartVilleInstance = null

const charts = ref({
  categories: [],
  villes: []
})

const loadCharts = async () => {
  const res = await api.get('/dashboard/statistiques-avancees/')
  charts.value.categories = res.data.par_categories
  charts.value.villes = res.data.par_villes
}

// Graphique catégories
watch(() => charts.value.categories, (data) => {
  if (!data.length) return
  if (chartCatInstance) chartCatInstance.destroy()
  chartCatInstance = new Chart(chartCat.value, {
    type: 'doughnut',
    data: {
      labels: data.map(i => i.category_profession__nom_category || 'Autres'),
      datasets: [{ data: data.map(i => i.total), backgroundColor: ['#ff6384','#36a2eb','#ffce56','#4bc0c0','#9966ff'] }]
    },
    options: { responsive: true, plugins: { legend: { position: 'right' } } }
  })
})

// Graphique villes
watch(() => charts.value.villes, (data) => {
  if (!data.length) return
  if (chartVilleInstance) chartVilleInstance.destroy()
  chartVilleInstance = new Chart(chartVille.value, {
    type: 'bar',
    data: {
      labels: data.map(i => i.commune || 'Autres'),
      datasets: [{ label: 'Professionnels', data: data.map(i => i.total), backgroundColor: '#36a2eb' }]
    },
    options: { responsive: true }
  })
})
onMounted(loadCharts)
</script>

<template>
  <q-page padding>
    <div class="q-pa-md">
      <h3 class="text-h5 q-mb-md">Dashboard Statistiques</h3>
      <q-btn label="Retour  a l'accueil" color="primary" to="/accueil" />

      <div class="row q-gutter-md">
        <div class="col-12 col-md-12">
          <q-card>
            <q-card-section>
              <h6>Répartition par catégorie</h6>
              <canvas ref="chartCat"></canvas>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-md-12">
          <q-card>
            <q-card-section>
              <h6>Répartition par commune</h6>
              <canvas ref="chartVille"></canvas>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>
