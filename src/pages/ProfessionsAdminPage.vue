<script setup>
import { ref, onMounted, computed, watch} from "vue";
import { useProfessionStore } from "src/stores/profession";
import { useCategorieStore } from "src/stores/categorie";
import { useQuasar, Notify } from "quasar";
import { api } from "src/boot/axios";
import { useRouter } from "vue-router";
import { useUtilisateurStore } from 'src/stores/user'
import { useServiceStore } from "src/stores/service";
import { useVilleStore } from "src/stores/ville";
import { useUIStore } from 'src/stores/ui'

const uiStore = useUIStore()
const dialog_update = ref(false);
const categorieStore = useCategorieStore();
const villeStore = useVilleStore();
const route = useRouter();
const descriptionTaches = ref('');
const router = useRouter();
const userStore = useUtilisateurStore();
const useService = useServiceStore();
const professionStore = useProfessionStore();
const $q = useQuasar();
const filter = ref("");
const dialogRdv = ref(false)
const selectedProfession = ref({})
const rdvDate = ref('')
const rdvTime = ref('')
const selected = ref({});
// const router = useRouter();
const dialogConfirmRdv = ref(false)
const confirmChecked = ref(false)
const selectedRdv = ref(null)
const villes = ref([])
const dialog_new = ref(false);
const new_object = ref({
  nom_entreprise: '',
  category_profession: '',
  metier: '',
  specialite: '',
  telephone: '',
  localisation: '',
  email: '',
  site_web: '',
  commune: '',
  quartier: '',
  disponibilite: true,
  biographie: '',
  longitude: '',
  latitude: ''
})

watch(() => uiStore.openProfessionForm, (val) => {
  if (val) {
    dialog_new.value = true
    uiStore.openProfessionForm = false
  }
})

const openConfirmDialog = (rdv) => {
  selectedRdv.value = rdv
  // selectedRdv.value = row
  confirmChecked.value = false
  dialogConfirmRdv.value = true
}

const validerConfirmationRdv = async () => {
  try {
    dialogConfirmRdv.value = false
    // await confirmerRdv()
    console.log("OBJET RDV COMPLET :", selectedRdv.value)
    console.log("ID ENVOYÉ :", selectedRdv.value?.id)
    await api.patch(`services/${selectedRdv.value.id}/update_statut/`, {
      etat_service: 'accepte'
    })
    const index = useService.services.findIndex(
      s => s.id === selectedRdv.value.id
    )
    if (index !== -1) {
      useService.services[index].etat_service = 'accepte'
    }
    $q.notify({
      type: 'positive',
      position: 'top',
      message: 'Rendez-vous validé avec succès'
    })
    dialogConfirmRdv.value = false;
  } catch (err) {
    console.log(err)
    $q.notify({
      type: 'negative',
      position: 'top',
      message: 'Erreur lors de la validation du RDV'
    })
  }
}
const columns = [
  {
    name: "details",
    label: "",
    field: "details",
    sortable: false,
    align: "center"
  },
  {
    name: "user_professionnel",
    label: "Nom et prénom(s)",
    align: "left",
    field: (row) => row.user_professionnel?.full_name,
    sortable: true,
  },
  { name: "metier", label: "Métier", field: "metier", aligner: "center", sortable: true },
  { name: "telephone", label: "Num tel", align: "center", field: "telephone", sortable: true },
  // {
  //   name: "specialite",
  //   label: "Spécialité",
  //   field: "specialite",
  //   sortable: true,
  // },
  { name: "commune", label: "Commune", field: "commune", align:'center', sortable: true },
  // { name: "localisation", label: "Adresse exacte", field: "localisation", sortable: true },
  {
    name: "disponibilite",
    label: "Disponibilité",
    field: "disponibilite",
    sortable: true,
    align: "center",
  },
  { name: "actions", label: "Actions", align: "center", field: "actions" },
];

const isProfessionnel = computed(() => {
  return userStore.utilisateur?.profile_user === "professionnel" || userStore.utilisateur?.profile_user === "administrateur";
});

// Charger les professionnels au montage
onMounted(async () => {
  $q.loading.show();
  await professionStore.getAll();
  $q.loading.hide();
});

onMounted(async () => {
  $q.loading.show();
  await categorieStore.getAll();
  // console.log("Categories loaded:", categorieStore.categories);
  console.log("Première catégorie:", categorieStore.categories[0]);
  $q.loading.hide();
});

// onMounted(async () => {
//   $q.loading.show();
//   await villeStore.getAll();
//   villes.value = villeStore.villes
//   $q.loading.hide();
// });
onMounted(async () => {
  $q.loading.show()
  await villeStore.getAll()
  // Déduplication par nom de commune (insensible à la casse)
  const map = new Map()
  villeStore.villes.forEach(v => {
    const key = v.commune.trim().toLowerCase()
    if (!map.has(key)) {
      map.set(key, {
        ...v,
        // commune: v.commune.trim()
        commune: v.commune.trim().replace(/\b\w/g, c => c.toUpperCase())
      })
    }
  })
  // villes.value = Array.from(map.values())
  // 🔠 Tri alphabétique
  villes.value = Array.from(map.values()).sort((a, b) =>
    a.commune.localeCompare(b.commune, 'fr', { sensitivity: 'base' })
  )
  $q.loading.hide()
})


const getCommuneName = (communeId) => {
  const id = Number(communeId)
  const commune = villes.value.find(v => Number(v.id) === id)
  return commune ? commune.commune : 'Inconnu'
}



async function confirmerRdv() {
  if (!rdvDate.value || !rdvTime.value) {
    Notify.create({ message: 'Veuillez sélectionner la date et l’heure du RDV.', color: 'negative' });
    return;
  }
  if (!descriptionTaches.value) {
    Notify.create({ message: 'Veuillez saisir une description pour le RDV.', color: 'negative' });
    return;
  }
  if (!selectedProfession.value || !selectedProfession.value.user_professionnel) {
    Notify.create({ message: 'Impossible de récupérer le professionnel choisi.', color: 'negative' });
    return;
  }

  const data = {
    demandeur_service: userStore.utilisateur.id,
    professionnel_choisi: selectedProfession.value.id,
    description_taches: descriptionTaches.value,
    prix_service: selectedProfession.value.gamme_prix || 0,
    etat_service: 'attente',
    // statut: 'attente',
    date: rdvDate.value,
    heure: rdvTime.value,
    created_by: userStore.utilisateur.id,
    updated_by: userStore.utilisateur.id
  };

  try {
    // 1️⃣ Créer le RDV
    await api.post("services/add/", data);
    Notify.create({ message: 'Rendez-vous enregistré avec succès !', color: 'positive' });

    // 2️⃣ Mettre à jour la disponibilité
    await api.patch(`professions/${selectedProfession.value.id}/update_disponibilite/`, { disponibilite: false });

    // 3️⃣ Mettre à jour localement dans le store pour que la table se rafraîchisse
    const profIndex = professionStore.professions.findIndex(p => p.id === selectedProfession.value.id);
    if (profIndex !== -1) {
      professionStore.professions[profIndex].disponibilite = false;
    }

    // 4️⃣ Reset des champs et fermeture du dialog
    dialogRdv.value = false;
    rdvDate.value = '';
    rdvTime.value = '';
    descriptionTaches.value = '';

  } catch (err) {
    console.log(err.response?.data || err);
    Notify.create({ message: 'Erreur lors de l’enregistrement du RDV ou mise à jour disponibilité.', color: 'negative' });
  }
}


const handlePrendreRdv = (profession) => {
  if (!userStore.isAuthenticated) {
    Notify.create({
      message: "Veuillez vous connecter pour prendre un rendez-vous.",
      color: "orange-8",
      icon: "warning",
      position: "top",
      timeout: 1500,
    });

    router.push({ name: "login", query: { next: route.fullPath } });
    return;
  }

  selectedProfession.value = profession; // ⚠️ Très important
  dialogRdv.value = true;
};



const handleCreate = async () => {
  $q.loading.show();
  try {
    console.log("PAYLOAD AVANT ENVOI :", new_object.value);
    await professionStore.create(new_object.value);
    await professionStore.getAll();
    dialog_new.value = false;
    new_object.value = {
      nom_entreprise: null,
      category_profession: null,
      metier: null,
      telephone: null,
      commune: null,
      quartier: null,
      localisation: null,
      email: null,
      site_web: null,
      biographie: null,
      specialite: null,
      disponibilite: true,
      longitude: null,
      latitude: null
    };
  } catch (err) {
    console.log(err.response?.data || err);
  }
  $q.loading.hide();
};
// const handleCreate = async () => {
//   $q.loading.show();
//   try {
//     console.log("PAYLOAD AVANT ENVOI :", new_object.value);
//     await professionStore.create(new_object.value);
//     await professionStore.getAll();
//     dialog_new.value = false;
//     new_object.value = { nom_category: null, description_category: null };
//     // Notify.create({ message: "Rôle créé avec succès", type: "positive" });
//   } catch (err) {
//     console.log(err.response?.data || err);
//     // Notify.create({ message: "Erreur lors de la création", type: "negative" });
//   }
//   $q.loading.hide();
// };

const annulerCreation = () => {
  dialog_new.value = false;
  new_object.value = {
    nom_entreprise: null,
    category_profession: null,
    metier: null,
    specialite: null,
    telephone: null,
    localisation: null,
    email: null,
    site_web: null,
    commune: null,
    quartier: null,
    biographie: null,
    disponibilite: true,
    longitude: null,
    latitude: null
  };
};

const GetById = async (val) => {
  $q.loading.show();
  try {
    const response = await api.get(`professions/${val}`);
    selected.value = response.data;
    dialog_update.value = true;
  } catch (err) {
    console.log(err.response?.data || err);
    Notify.create({
      position: "top",
      message: "Échec du chargement du professionnel. Veuillez contacter l'administrateur",
      type: "negative",
    });
  }
  $q.loading.hide();
};

const annulerModification = () => {
  dialog_update.value = false;
  selected.value = {};
};

const handleUpdate = async () => {
  const requiredFields = [
    "category_profession",
    "nom_entreprise",
    "telephone",
    "localisation",
    "email",
    "site_web",
    "metier",
    "specialite",
    "commune",
    "quartier",
    "biographie",
    "longitude",
    "latitude"
  ];
  for (const field of requiredFields) {
    const value = selected.value[field];

    if (value === null || value === undefined || value === "") {
      Notify.create({
        message: `Veuillez renseigner le champ : ${field}`,
        type: "negative",
      });
      return;
    }
  }
  $q.loading.show();
  try {
    await professionStore.update(selected.value.id, { ...selected.value });
    await professionStore.getAll();
    dialog_update.value = false;

  } catch (err) {
    console.log(err.response?.data || err);
  } finally {
    $q.loading.hide();
  }
};

</script>

<template>
  <q-page class="q-pa-md">
    <q-table
      card-class="bg-grey-1 text-grey-10"
      table-header-class="text-uppercase bg-secondary text-white"
      flat
      bordered
      title="Liste de tous les professionnels de métiers  "
      :rows="professionStore.professions"
      :columns="columns"
      row-key="id"
      rows-per-page-label="Nombre de lignes par page"
      :rows-per-page-options="[10, 30, 60, 90, 0]"
      no-results-label="Aucune donnée trouvée"
      :filter="filter">
     <template v-slot:body-cell-commune="props">
    <q-td :props="props" class="text-center">
      {{ getCommuneName(props.row.commune) }}
    </q-td>
  </template>
      <!-- Barre de recherche -->
      <template v-slot:top-right>
          <q-btn
            v-if="isProfessionnel"
            outline
            glossy
            icon="add"
            rounded
            label="Créer un compte professionnel"
            color="primary"
            unelevated
            @click="dialog_new = true"
          />
        <q-input
          dense
          outlined
          v-model="filter"
          label="Rechercher un professionnel"
          class="q-mx-md"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
<!-- adjoumani -->


      <!-- Colonne Details avec bouton Add -->
      <template v-slot:body-cell-details="props">
        <q-td auto-width>

          <q-btn
            round
            dense
            color="grey-8"
            :icon="props.expand ? 'remove' : 'add'"
            @click="props.expand = !props.expand"
          />
        <q-dialog v-model="dialog_new"  persistent>
        <q-card class="q-pa-md" style="min-width: 800px">
          <q-card-section>
            <div class="text-h5 text-center">Création d'un compte professionnel</div>
          </q-card-section>
          <q-card-section>
            <div >
              <q-form @submit="handleCreate" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Nom de l'entreprise *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.nom_entreprise"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Catégorie professionnelle *</q-item-label>
                      <q-item-label caption>
                        <q-select
                          dense
                          outlined
                          v-model="new_object.category_profession"
                          :options="categorieStore.categories"
                          option-label="nom_category"
                          option-value="id"
                          emit-value
                          map-options
                          :rules="[val => !!val || 'Ce champ est obligatoire']"
                          label="Sélectionner une catégorie"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Metier *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.metier"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Telephone *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.telephone"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Commune *</q-item-label>
                      <q-item-label caption>
                        <!-- <q-select
                          dense
                          outlined
                          v-model="new_object.commune"
                          :options="villeStore.villes"
                          option-label="commune"
                          option-value="id"
                          emit-value
                          map-options
                          :rules="[val => !!val || 'Ce champ est obligatoire']"
                          label="Sélectionner une commune"
                        /> -->
                        <q-select
                          dense
                          outlined
                          v-model="new_object.commune"
                          :options="villes"
                          option-label="commune"
                          option-value="id"
                          emit-value
                          map-options
                          :rules="[val => !!val || 'Ce champ est obligatoire']"
                          label="Sélectionner une commune"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Quartier *</q-item-label>
                      <q-item-label caption>
                        <q-select
                          dense
                          outlined
                          v-model="new_object.quartier"
                          :options="villeStore.villes"
                          option-label="quartier"
                          option-value="id"
                          emit-value
                          map-options
                          :rules="[val => !!val || 'Ce champ est obligatoire']"
                          label="Sélectionner une commune"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Localisation OU Adresse *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.localisation"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Longitude *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="number"
                          dense
                          outlined
                          v-model="new_object.longitude"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Latitude *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="number"
                          dense
                          outlined
                          v-model="new_object.latitude"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Adresse mail *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          type="email"
                          outlined
                          v-model="new_object.email"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Site web *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.site_web"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Description de votre activité professionnelle en quelques lignes *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="textarea"
                          dense
                          outlined
                          v-model="new_object.biographie"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Services & Produits *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="textarea"
                          dense
                          outlined
                          v-model="new_object.specialite"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label caption>
                        <q-checkbox
                          indeterminate-value="maybe"
                          v-model="new_object.disponibilite"
                          label="Rendre disponible sur la plateforme"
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
                    label="Créer compte professionnel"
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

      <!-- Dialogue de mise à jour du compte professionnel -->
      <q-dialog v-model="dialog_update" seamless persistent>
        <q-card style="min-width: 800px">
          <q-card-section>
            <div class="text-h6">Mettre à jour le compte professionnel</div>
          </q-card-section>
          <q-card-section>
            <div>
              <q-form @submit="handleUpdate" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Nom de l'entreprise *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.nom_entreprise"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Categorie professionnelle *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.category_profession"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Metier *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.metier"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Telephone *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.telephone"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Communune *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.commune"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Quartier *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.quartier"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Localisation ou adresse *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.localisation"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Longitude *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.longitude"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Latitude *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.latitude"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Adresse Email *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          type="email"
                          v-model="selected.email"
                          lazy-rules
                          :rules="[
                            val => (val && val.length > 0) || 'Ce champ est obligatoire'
                          ]"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Site Web *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.site_web"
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
                      <q-item-label>Biographie professionnelle en quelques lignes *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.biographie"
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
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label>Spécialités *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          type="textarea"
                          style="height: 180px"
                          outlined
                          v-model="selected.specialite"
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
                      <q-item-label caption>
                        <q-checkbox
                          indeterminate-value="maybe"
                          v-model="selected.disponibilite"
                          label="Changer le statut de votre compte ?"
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
          <q-dialog v-model="props.expand">
            <q-layout view="Lhh lpR fff" container class="bg-white text-dark">
              <q-header class="bg-secondary">
                <q-toolbar>
                  <q-toolbar-title class="text-center">
                    <p>{{ props.row.user_professionnel?.full_name }}</p>Spécialité :
                    {{ props.row.specialite }}
                  </q-toolbar-title>
                  <q-btn flat v-close-popup round dense icon="close" />
                </q-toolbar>
              </q-header>
              <q-page-container>
                <q-page padding class="q-pa-md flex flex-col">
                  <div class="text-left">
                    <!-- <p><b>Nom :</b> {{ props.row.user_professionnel }}</p> -->
                    <p><b>Nom :</b> {{ props.row.user_professionnel?.last_name }} {{ props.row.user_professionnel?.first_name }}</p>
                    <p><b>Métier :</b> {{ props.row.metier }}</p>
                    <p><b>Ville/Commune :</b> {{ props.row.commune }}</p>
                    <p><b>Niveau :</b> {{ props.row.niveau_formation }}</p>
                    <p><b>Années d'expérience :</b> {{ props.row.annee_experience }}</p>
                    <p><b>Spécialité :</b> {{ props.row.specialite }}</p>
                    <p><b>Catégorie :</b> {{ props.row.category_profession?.nom_category }}</p>
                    <p>
                      <b>Disponibilité : </b>
                      <span :style="{ color: props.row.disponibilite ? 'green' : 'red', fontWeight: 'bold' }">
                        {{ props.row.disponibilite ? 'DISPONIBLE' : 'INDISPONIBLE' }}
                      </span>
                    </p>
                    <p><b>Note :</b> {{ props.row.avis }}</p>
                    <p><b>Nombre d'interventions :</b> {{ props.row.intervention }}</p>
                    <p><b>Moyenne mensuelle :</b> {{ props.row.mois }}</p>
                    <p><b>Moyenne hebdomadaire :</b> {{ props.row.semaine }}</p>
                    <p><b>Moyenne journalière :</b> {{ props.row.intervention }}</p>
                    <div>
                      <b>Score :</b>
                      <q-rating
                        v-model="props.row.avis"
                        size="1.5em"
                        color="primary"
                        icon="star_border"
                        icon-selected="star"
                        readonly
                      />
                    </div>
                    <!-- <div class="sl">

                      <q-card-actions align="right" class="q-mt-md" >
                        <q-btn label="Prendre RDV" color="orange" @click="handlePrendreRdv" />

                      </q-card-actions>
                      </div> -->

                  </div>
                </q-page>
              </q-page-container>
            </q-layout>
          </q-dialog>
        </q-td>
      </template>

      <!-- Colonne Actions avec Prendre RDV -->
      <template v-slot:body-cell-actions="props">
        <q-td auto-width>

          <q-btn
            class="text-bold text-white"
            :color="props.row.disponibilite ? 'orange' : 'grey'"
            :disable="!props.row.disponibilite"
            size="sm"
            label="Prendre RDV"
            @click="handlePrendreRdv(props.row)"
          />
          <q-btn
              v-if="isProfessionnel"
              outline=""
              glossy
              label="Mettre à jour"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="q-px-md q-ml-md"
              @click="GetById(props.row.id)"
            />
        <!-- <q-btn
              v-if="isProfessionnel"
              glossy
              label="Confirmer le RDV"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="q-px-md q-ml-md"
              @click="GetById(props.row.id)"
            /> -->
            <!-- <q-btn
      v-if="isProfessionnel"
      glossy
      label="Confirmer le RDV"
      size="sm"
      unelevated
      dense
      :color="props.row.disponibilite ? 'positive' : 'grey'"
      :disable="!props.row.disponibilite"
      rounded
      class="q-px-md q-ml-md"
      @click="confirmerRdv(props.row)"
    /> -->
    <q-btn
  v-if="isProfessionnel"
  glossy
  label="Confirmer le RDV"
  size="sm"
  unelevated
  dense
  :color="props.row.disponibilite ? 'positive' : 'grey'"
  :disable="!props.row.disponibilite"
  rounded
  class="q-px-md q-ml-md"
  @click="openConfirmDialog(props.row)"
/>

        </q-td>
      </template>

      <!-- Colonne Disponibilité -->
      <!-- <template v-slot:body-cell-disponibilite="props">
        <q-td class="text-center">
          <span :class="props.row.disponibilite ? 'text-green text-bold' : 'text-red text-bold'">
            {{ props.row.disponibilite ? 'DISPONIBLE' : 'INDISPONIBLE' }}
          </span>
        </q-td>
      </template> -->
      <template v-slot:body-cell-disponibilite="props">
  <q-td class="text-center">
    <q-badge
      :label="props.row.disponibilite ? 'Disponible' : 'Indisponible'"
      :color="props.row.disponibilite ? 'green' : 'red'"
      align="center"
      outline
      class="q-pa-xs"
    />
  </q-td>
</template>

    </q-table>




<q-dialog v-model="dialogConfirmRdv" persistent>
  <q-card style="min-width: 400px" class="q-pa-md">

    <q-card-section class="text-center">
      <div class="text-h6">Confirmation du rendez-vous pour le professionnel :
      </div>
      <q-card-section>
      <div class="text-h5">
    <b>👤</b>
    {{ selectedRdv?.user_professionnel?.last_name }}
    {{ selectedRdv?.user_professionnel?.first_name }} du metier
    {{ selectedRdv?.metier }}
  </div>
    </q-card-section>
      <div class="q-mt-sm text-grey-8">
       NB : Veuillez confirmer l'action en cochandant d'abord la case
      </div>
    </q-card-section>

    <q-card-section>
      <q-checkbox
        v-model="confirmChecked"
        label="Voulez-vous confirmer ce RDV pris ?"
        color="positive"
      />
    </q-card-section>

    <q-card-actions align="right">
      <q-btn
        label="Annuler"
        color="negative"
        rounded
        v-close-popup
      />

      <q-btn
        label="valider RDV"
        color="positive"
        rounded
        :disable="!confirmChecked"
        @click="validerConfirmationRdv"
      />
    </q-card-actions>

  </q-card>
</q-dialog>

<q-dialog v-model="dialogRdv" persistent>
  <q-card class="q-pa-md" style="min-width: 450px;">
    <q-card-section class="text-center">
      <div class="text-h6 q-mb-md">Prendre un Rendez-vous</div>
      <div class="q-pa-sm bg-orange-2 text-orange-10 text-h6 text-center rounded-borders">
        ⚠️ Attention : Vous êtes sur le point de confirmer un rendez-vous.
        Assurez-vous que le professionnel est disponible à la date souhaitée !
      </div>

      <div class="q-mt-md text-left">
        <q-input
          filled
          v-model="rdvDate"
          label="Date du RDV"
          type="date"
          dense
          :rules="[val => !!val || 'Veuillez sélectionner une date']"
        />
        <q-input
          filled
          v-model="rdvTime"
          label="Heure du RDV"
          type="time"
          dense
          :rules="[val => !!val || 'Veuillez sélectionner une heure']"
          class="q-mt-sm"
        />
        <q-input
          filled
          v-model="descriptionTaches"
          label="Description du RDV"
          type="textarea"
          dense
          class="q-mt-sm"
          :rules="[val => !!val || 'Veuillez saisir une description']"
        />
      </div>
    </q-card-section>

    <q-separator class="q-my-md" />

    <q-card-actions align="right">
      <q-btn label="Annuler RDV" color="negative" rounded @click="dialogRdv = false"/>
      <q-btn label="Prendre RDV" color="positive" rounded @click="confirmerRdv"/>
    </q-card-actions>
  </q-card>
</q-dialog>

  </q-page>
</template>
