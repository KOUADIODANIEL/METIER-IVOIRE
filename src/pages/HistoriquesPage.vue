<!-- eslint-disable no-unused-vars -->
<script setup>
import { ref, onMounted } from "vue";
import { useHistoriqueStore } from "src/stores/historique";
import { useQuasar, Notify } from "quasar";
import { api } from "src/boot/axios";

const historiqueStore = useHistoriqueStore();
const $q = useQuasar();
const filter = ref(null);
const selected = ref({});
const columns = [
  {
    name: "utilisateur",
    required: true,
    label: "Auteur",
    align: "left",
    field: (row) => row.full_name || "—",
    format: (val) => `${val}`,
    sortable: true,
  },
  { name: "action_menee", label: "Actions menées", align: "center", field: "action_menee" },
  { name: "created_at", label: "Date", align: "center",
    field: (row) => new Date(row.created_at).toLocaleString("fr-FR", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
   },
];

// Charger tous les rôles au montage
onMounted(async () => {
  $q.loading.show();
  await historiqueStore.getAll();
  $q.loading.hide();
});



// Charger un rôle pour modification
const GetById = async (val) => {
  $q.loading.show();
  try {
    const response = await api.get(`roles/${val}`);
    selected.value = response.data;

  } catch (err) {
    Notify.create({
      position: "top",
      message: "Échec du chargement du rôle. Veuillez contacter l'administrateur",
      type: "negative",
    });
  }
  $q.loading.hide();
};

</script>

<template>
  <q-page class="bg-proj">
    <div class="q-pa-md">
      <!-- Table des rôles -->
      <q-table
        card-class="bg-grey-1 text-grey-10"
        table-header-class="text-uppercase bg-secondary text-white"
        flat
        bordered
        title="Liste de toutes les historiques"
        :rows="historiqueStore.historiques"
        :columns="columns"
        row-key="id"
        rows-per-page-label="Nombre de lignes par page"
        :rows-per-page-options="[15, 30, 60, 90, 0]"
        no-results-label="Aucune donnée trouvée"
        :filter="filter"
      >
        <template v-slot:body-cell-actions="props">
          <q-td auto-width>
            <q-btn
              label="Mettre à jour"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="q-px-md"
              @click="GetById(props.row.id)"
            />

        </q-td>
      </template>

        <template v-slot:top-right>
          <q-input
            dense
            outlined
            v-model="filter"
            label="Rechercher une historique"
            class="q-mx-md"
            lazy-rules
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>
      </q-table>

    </div>
  </q-page>
</template>
