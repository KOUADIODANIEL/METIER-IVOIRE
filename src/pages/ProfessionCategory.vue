<!-- eslint-disable no-unused-vars -->
<script setup>
import { ref, onMounted } from "vue";
import { useCategorieStore } from "src/stores/categorie";
import { useQuasar, Notify } from "quasar";
import { api } from "src/boot/axios";
import { useRouter } from "vue-router";

const route = useRouter();

const categorieStore = useCategorieStore();
const $q = useQuasar();

const dialog_new = ref(false);
const dialog_update = ref(false);
const filter = ref(null);
const total = ref(0)
const professions = ref([])

const new_object = ref({
  nom_category: null,
  description_category: null,
});

const selected = ref({});
const dialogDelete = ref(false);
const categorieToDelete = ref(null);

onMounted(async () => {
  const id = route.params.id
  const res = await api.get(`categories/${id}/professions/`)
  professions.value = res.data.results
  total.value = res.data.total
})

// const authorizations_list = [
//   'utilisateur',
//   'categorie',
//   'profession',
//   'service',
//   'notation',
//   'historique',
//   'role',
// ];

const columns = [
  {
    name: "nom_category",
    required: true,
    label: "Nom de la categorie",
    align: "left",
    field: (row) => row.nom_category,
    format: (val) => `${val}`,
    sortable: true,
  },
  { name: "description_category", label: "Description", align: "center", field: "description_category" },
  { name: "actions", label: "Actions", align: "center", field: "actions" },
];

// Charger tous les rôles au montage
onMounted(async () => {
  $q.loading.show();
  await categorieStore.getAll();
  $q.loading.hide();
});

// ---------------- METHODS -----------------

// Création d'un rôle
const handleCreate = async () => {
  $q.loading.show();
  try {
    await categorieStore.create(new_object.value);
    await categorieStore.getAll();
    dialog_new.value = false;
    new_object.value = { nom_category: null, description_category: null };
    // Notify.create({ message: "Rôle créé avec succès", type: "positive" });
  } catch (err) {
    // Notify.create({ message: "Erreur lors de la création", type: "negative" });
  }
  $q.loading.hide();
};

// Annuler création
const annulerCreation = () => {
  dialog_new.value = false;
  new_object.value = { nom_category: null, description_category: null };
};

// Charger un rôle pour modification
const GetById = async (val) => {
  $q.loading.show();
  try {
    const response = await api.get(`categories/${val}`);
    selected.value = response.data;
    dialog_update.value = true;
  } catch (err) {
    Notify.create({
      position: "top",
      message: "Échec du chargement du professions. Veuillez contacter l'administrateur",
      type: "negative",
    });
  }
  $q.loading.hide();
};

// Mettre à jour une categorie
const handleUpdate = async () => {
  if (!selected.value.nom_category || !selected.value.description_category) {
    Notify.create({
      message: "Veuillez renseigner les informations des champs",
      type: "negative",
    });
    return;
  }

  $q.loading.show();
  try {
    await categorieStore.update(selected.value.id, selected.value);
    await categorieStore.getAll();
    dialog_update.value = false;
    // Notify.create({ message: "Rôle mis à jour avec succès", type: "positive" });
  } catch (err) {
    // Notify.create({ message: "Erreur lors de la mise à jour", type: "negative" });
  }
  $q.loading.hide();
};

// Annuler modification
const annulerModification = () => {
  dialog_update.value = false;
  selected.value = {};
};

// Supprimer après confirmation
const deleteCategorie = async () => {
  if (!categorieToDelete.value) return;

  $q.loading.show();
  try {
    await categorieStore.deleteRole(categorieToDelete.value); // ton store
    await categorieStore.getAll(); // recharge la liste
    Notify.create({
      message: "Catégorie supprimée avec succès",
      type: "positive",
      position: "top",
    });
  } catch (err) {
    Notify.create({
      message: "Erreur lors de la suppression",
      type: "negative",
      position: "top",
    });
  }
  $q.loading.hide();
  dialogDelete.value = false;
};

// Ouvrir la popup de confirmation
const confirmDelete = (id) => {
  categorieToDelete.value = id;
  dialogDelete.value = true;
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
        title="Liste de toutes les categories"
        :rows="categorieStore.categories"
        :columns="columns"
        row-key="nom_category"
        rows-per-page-label="Nombre de lignes par page"
        :rows-per-page-options="[15, 30, 60, 90, 0]"
        no-results-label="Aucune donnée trouvée"
        :filter="filter"
      >
        <template v-slot:body-cell-actions="props">
          <q-td auto-width>
            <q-btn
              glossy
              label="Mettre à jour"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="q-px-md"
              @click="GetById(props.row.id)"
            />
          <!-- <q-btn
            label="Supprimer"
              size="sm"
              unelevated
              dense
              color="negative"
              rounded
              class="q-px-md"
              @click="deleteCategorie(props.row.id)"
          /> -->
          <q-btn
            glossy

            label="Supprimer"
            size="sm"
            unelevated
            dense
            color="negative"
            rounded
            class="q-px-md q-ml-md"
            @click="confirmDelete(props.row.id)"
          />

        </q-td>
      </template>

        <template v-slot:top-right>
          <q-input
            dense
            outlined
            v-model="filter"
            label="Rechercher une categorie"
            class="q-mx-md"
            lazy-rules
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn
            glossy
            icon="add"
            rounded
            label="Nouvelle categorie"
            color="primary"
            unelevated
            @click="dialog_new = true"
          />
        </template>
      </q-table>

      <!-- Dialog: nouvelle categorie -->
      <q-dialog v-model="dialog_new" persistent>
        <q-card style="min-width: 800px">
          <q-card-section>
            <div class="text-h5 text-center">Création d'une nouvelle categorie  </div>
          </q-card-section>
          <q-card-section>
            <div >
              <q-form @submit="handleCreate" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Nom de la categorie *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.nom_category"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>

                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Description *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          outlined
                          type="textarea"
                          v-model="new_object.description_category"
                          label="Description de la catégorie"
                          style="height: 180px"
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>

                <div>
                  <q-btn
        glossy

                    rounded
                    unelevated
                    label="Créer"
                    type="submit"
                    color="primary"
                  />
                  <q-btn
        glossy

                    rounded
                    unelevated
                    class="q-mx-sm"
                    @click="annulerCreation"
                    label="Annuler"
                    color="negative"
                  />
                   <!-- <q-btn outline rounded color="primary" label="Outline Rounded" /> -->
                </div>
              </q-form>
            </div>
          </q-card-section>
        </q-card>
      </q-dialog>

      <!-- Dialog: Mettre à jour rôle -->
      <q-dialog v-model="dialog_update" persistent>
        <q-card style="min-width: 800px">
          <q-card-section>
            <div class="text-h6">Mettre à jour la categorie</div>
          </q-card-section>
          <q-card-section>
            <div>
              <q-form @submit="handleUpdate" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Nom de la categorie *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.nom_category"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>

                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Description *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.description_category"
                          type="textarea"
                          style="height: 180px"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>

                <div>
                  <q-btn
        glossy

                    rounded
                    unelevated
                    label="Mettre à jour"
                    type="submit"
                    color="primary"
                  />
                  <q-btn
        glossy

                    rounded
                    unelevated
                    class="q-mx-sm"
                    @click="annulerModification"
                    label="Annuler"
                    color="negative"
                  />
                </div>
              </q-form>
            </div>
          </q-card-section>
        </q-card>
      </q-dialog>

      <q-dialog v-model="dialogDelete" persistent transition-show="scale" transition-hide="scale">
  <q-card class="q-pa-lg" style="min-width: 420px; border-radius: 18px">

    <!-- Icône Avertissement -->
    <q-card-section class="row justify-center q-mb-md">
      <q-icon
        name="warning"
        size="64px"
        class="text-negative"
      />
    </q-card-section>

    <!-- Titre -->
    <q-card-section class="text-center">
      <div class="text-h6 text-negative text-bold">
        Suppression définitive
      </div>
      <div class="text-body1 text-grey-8 q-mt-sm">
        Voulez-vous vraiment supprimer cette catégorie
        {{dialogDelete.description_category }}?
        <br />
        Cette action est <strong>irréversible</strong>.
      </div>
    </q-card-section>

    <q-separator spaced color="negative" />

    <!-- Boutons -->
    <q-card-actions align="center" class="q-mt-md">

      <q-btn

        label="Annuler"
        color="primary"
        glossy

        class="q-px-md q-py-sm"
        rounded
        unelevated
        @click="dialogDelete = false"
      />

      <q-btn
        label="Supprimer"
        color="negative"
        class="q-px-md q-py-sm text-white"
        rounded
        glossy
        icon="delete_forever"
        @click="deleteCategorie"
      />

    </q-card-actions>

  </q-card>
</q-dialog>

    </div>
  </q-page>
</template>
