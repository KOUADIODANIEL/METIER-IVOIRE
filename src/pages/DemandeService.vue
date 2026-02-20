<!-- eslint-disable no-unused-vars -->
<script setup>
import { ref, onMounted, computed } from "vue";
import { useServiceStore } from "src/stores/service";
import { useUtilisateurStore } from "src/stores/user";
import { useQuasar, Notify } from "quasar";
import { api } from "src/boot/axios";

const dialogVote = ref(false)
const selectedVote = ref(null)
const dialogConfirmRdv = ref(false)
const serviceStore = useServiceStore();
const utilisateurStore = useUtilisateurStore();
const userStore = useUtilisateurStore();
const $q = useQuasar();
const dialogRdv = ref(false)
const selectedProfession = ref({})
const rdvDate = ref('')
const rdvTime = ref('')
// const selected = ref({});
const filter = ref('');
const categorieToDelete = ref(null);
const dialogDelete = ref(false);
const confirmChecked = ref(false)
const selectedRdv = ref(null)
const dialogTravail = ref(false)
const travailChecked = ref(false)
const selectedTravail = ref(null)

const totalTravailOK = computed(() => {
  return serviceStore.services.filter(
    s => String(s.travail_effectue).toUpperCase() === 'OK'
  ).length
})

// Totaux calculés automatiquement
const totalAttente = computed(() =>
  serviceStore.services.filter(s => s.etat_service === 'attente').length
)
// const totalEffectue = computed(() =>
//   serviceStore.services.filter(s => s.travail_effectue === 'ok').length
// )
const totalAccepte = computed(() =>
  serviceStore.services.filter(s => s.etat_service === 'accepte').length
)
const totalrefuse = computed(() =>
  serviceStore.services.filter(s => s.etat_service === 'refuse').length
)

const totalGeneral = computed(() => serviceStore.services.length)

const openConfirmDialog = (rdv) => {
  selectedRdv.value = rdv
  // selectedRdv.value = row
  confirmChecked.value = false
  dialogConfirmRdv.value = true
}

const isProfessionnel = computed(() => {
  return userStore.utilisateur?.profile_user === "professionnel" || userStore.utilisateur?.profile_user === "administrateur";
});

const columns = [
  {
    name: "demandeur_service",
    required: true,
    label: "Demandeur",
    align: "left",
    field: (row) => row.demandeur_service?.full_name || row.demandeur_service?.username || "—",
    format: (val) => `${val}`,
    sortable: true,
  },
  { name: "professionnel_choisi",
  label: "Professionnel",
  align: "left",
  field: (row) => row.professionnel_choisi?.full_name || "N/A",
  sortable: true },

  { name: "description_taches", label: "Description taches", align: "left", field: "description_taches", sortable: true },
  { name: "etat_service", label: "Statut", align: "left", field: "etat_service", sortable: true },
  { name: "prix_service", label: "Montant", align: "left", field: "prix_service", sortable: true },
  { name: "date_prevue_service", label: "Date", align: "left", field: "date_prevue_service", sortable: true },
  { name: "heure_prevue_service", label: "Heure", align: "left", field: "heure_prevue_service", sortable: true },
  { name: "actions", label: "Actions", align: "center", field: "actions" },
]

// Charger tous les services au montage
onMounted(async () => {
  $q.loading.show();
  await serviceStore.getAll();
  $q.loading.hide();
});

const selected = ref({
  id: null,
  rdvDate: '',
  rdvTime: ''
})

const validerTravail = async () => {
  try {
    await api.patch(`services/${selectedTravail.value.id}/travail/`, {
      travail_effectue: 'OK'
    })

    //  Mise à jour locale immédiate
    const index = serviceStore.services.findIndex(
      s => s.id === selectedTravail.value.id
    )

    if (index !== -1) {
      serviceStore.services[index].travail_effectue = 'OK'
    }

    $q.notify({
      type: 'positive',
      message: 'Travail marqué comme effectué '
    })

    dialogTravail.value = false

  } catch (err) {
    console.log(err)
    $q.notify({
      type: 'negative',
      message: 'Erreur lors de la mise à jour ❌'
    })
  }
}


const GetById = async (val) => {
  $q.loading.show();
  try {
    const response = await api.get(`services/${val}`);
    const data = response.data;
    selected.value = {
      id: data.id,
      rdvDate: data.date_prevue_service
        ? data.date_prevue_service.includes('T')
          ? data.date_prevue_service.split('T')[0]
          : data.date_prevue_service
        : '',
      rdvTime: data.heure_prevue_service
        ? data.heure_prevue_service.substring(0, 5)
        : ''
    };
    dialogRdv.value = true;
  } catch (err) {
    Notify.create({
      position: "top",
      message: "Échec du chargement du RDV",
      type: "negative",
    });
  }
  $q.loading.hide();
};


const deleteCategorie = async () => {
  if (!categorieToDelete.value) return;
  $q.loading.show();
  try {
    await serviceStore.deleteRole(categorieToDelete.value); // ton store
    await serviceStore.getAll(); // recharge la liste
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

const confirmDelete = (id) => {
  categorieToDelete.value = id;
  dialogDelete.value = true;
};

const confirmerRdv = async (etat) => {
  try {
    if (!selectedRdv.value?.id) {
      $q.notify({
        type: 'negative',
        message: 'Aucun RDV sélectionné'
      });
      return;
    }

    // PATCH du statut choisi
    await api.patch(`services/${selectedRdv.value.id}/update_statut/`, {
      etat_service: etat
    });

    // Mise à jour locale
    const index = serviceStore.services.findIndex(
      s => s.id === selectedRdv.value.id
    );
    if (index !== -1) {
      serviceStore.services[index].etat_service = etat;
    }

    $q.notify({
      type: 'positive',
      message: `Rendez-vous ${etat === 'accepte' ? 'accepté' : 'refusé'} avec succès `
    });

    dialogConfirmRdv.value = false;

  } catch (err) {
    console.log(err);
    $q.notify({
      type: 'negative',
      message: 'Erreur lors de la confirmation du RDV ❌'
    });
  }
};


const etatColor = (etat) => {
  if (!etat) return 'grey'

  const normalized = String(etat).toLowerCase().trim()

  if (normalized === 'attente') return 'orange'
  if (normalized === 'accepte' || normalized === 'accepté' || normalized === 'accept') return 'green'
  if (normalized === 'refuse' || normalized === 'refusé' || normalized === 'refus') return 'red'

  // Par défaut orange si c'est lié à attente, sinon gris
  return normalized.includes('attente') ? 'orange' : 'grey'
}


// const selectedRdv = ref(null)
const validerConfirmationRdv = async () => {
  try {
    dialogConfirmRdv.value = false
    // await confirmerRdv()
    console.log("OBJET RDV COMPLET :", selectedRdv.value)
    console.log("ID ENVOYÉ :", selectedRdv.value?.id)
    await api.patch(`services/${selectedRdv.value.id}/update_statut/`, {
      etat_service: 'accepte'
    })
    const index = serviceStore.services.findIndex(
      s => s.id === selectedRdv.value.id
    )
    if (index !== -1) {
      serviceStore.services[index].etat_service = 'accepte'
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


//  Fonction d'ouverture du popup
const openTravailDialog = (row) => {
  selectedTravail.value = row
  travailChecked.value = false
  dialogTravail.value = true
}

const handleUpdate = async () => {
  if (!selected.value.rdvDate || !selected.value.rdvTime) {
    Notify.create({ message: "Veuillez renseigner la date et l'heure", type: "negative" });
    return;
  }

  $q.loading.show();

  try {
    const payload = {
      date_prevue_service: selected.value.rdvDate,
      heure_prevue_service: selected.value.rdvTime
    };

    await api.patch(`services/${selected.value.id}/change/`, payload);

    // Mise à jour locale
    const index = serviceStore.services.findIndex(s => s.id === selected.value.id);
    if (index !== -1) {
      serviceStore.services[index].date_prevue_service = selected.value.rdvDate;
      serviceStore.services[index].heure_prevue_service = selected.value.rdvTime;
    }

    Notify.create({ message: "Rendez-vous modifié avec succès ", type: "positive" });
    dialogRdv.value = false;
  } catch (err) {
    console.log(err.response?.data || err);
    Notify.create({ message: "Erreur lors de la mise à jour ❌", type: "negative" });
  }

  $q.loading.hide();
};

const confirmerTravail = async () => {
  try {
    await api.patch(`services/${selected.value.id}/travail/`, {
      travail_effectue: selected.value.travail_effectue
    })
    $q.notify({ type: 'positive', message: 'Mise à jour du travail effectuée ' })
    await serviceStore.getAll()
  } catch (err) {
    console.log(err)
    $q.notify({ type: 'negative', message: 'Erreur lors de la mise à jour ❌' })
  }
}


// ✅ Ouvrir le popup
const openVoteDialog = (row) => {
  selectedVote.value = row
  dialogVote.value = true
}

// ✅ Dégradé dynamique
const getVoteColor = (n) => {
  const colors = {
    1: 'background: #ff9800;',
    2: 'background: #fbc02d;',
    3: 'background: #cddc39;',
    4: 'background: #8bc34a;',
    5: 'background: #4caf50;'
  }
  return colors[n]
}

const envoyerVote = async (note) => {
  try {
    if (!selectedVote.value?.user_professionnel?.id) {
      $q.notify({
        type: 'negative',
        message: 'Professionnel introuvable ❌'
      })
      return
    }
    const payload = {
      note: note,
      professionnel_choisi: selectedVote.value.user_professionnel.id
    }

    console.log("📤 Données envoyées :", payload)

    const response = await api.post("notation/add/", payload)

    console.log("✅ Réponse serveur :", response.data)

    $q.notify({
      type: 'positive',
      message: `Note ${note}/5 enregistrée ✅`
    })
     // Fermer le pop automatiquement après 3 secondes
    setTimeout(() => {
      dialogVote.value = false
    }, 3000)

    // dialogVote.value = false

  } catch (err) {
    console.log("❌ ERREUR VOTE COMPLÈTE :", err)
    console.log("❌ DATA :", err.response?.data)
    console.log("❌ STATUS :", err.response?.status)

    $q.notify({
      type: 'negative',
      message: err.response?.data?.detail || "Erreur lors du vote ❌"
    })
  }
}


</script>

<template>
  <q-page class="bg-proj">
    <div class="q-pa-md">

      <!-- Barre de recherche et bouton -->


      <!-- Statistiques RDV centrées, juste sous les boutons -->
        <div class="q-pa-md row justify-center items-center q-gutter-md">
    <q-card class="my-card">
       <q-card-section class="text-center bg-orange text-white q-pa-md">
        <div class="text-h6">En attente</div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="center">
        <div class="text-h4 text-center">{{ totalAttente }}</div>
      </q-card-actions>
    </q-card>

    <q-card class="my-card">
       <q-card-section class="text-center bg-green text-white q-pa-md">
        <div class="text-h6">Accepté(s)</div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="center">
        <div class="text-h4 text-center">{{ totalAccepte }}</div>
      </q-card-actions>
    </q-card>
    <q-card class="my-card">
       <q-card-section class="text-center bg-red text-white q-pa-md">
        <div class="text-h6">Refué(s)</div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="center">
        <div class="text-h4 text-center">{{ totalrefuse }}</div>
      </q-card-actions>
    </q-card>
    <q-card class="my-card">
       <q-card-section class="text-center bg-primary text-white q-pa-md">
        <div class="text-h6">Effectué(s) / Succès</div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="center">
        <div class="text-h4 text-center">{{ totalTravailOK }}</div>
      </q-card-actions>
    </q-card>
    <q-card class="my-card">
       <q-card-section class="text-center bg-grey-8 text-white q-pa-md">
        <div class="text-h6">Total</div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="center">
        <div class="text-h4 text-center">{{ totalGeneral }}</div>
      </q-card-actions>
    </q-card>
    </div>


      <!-- Table des demandes de services -->
      <q-table
        card-class="bg-grey-1 text-grey-10"
        table-header-class="text-uppercase bg-secondary text-white"
        flat
        bordered
        title="Liste de toutes mes demandes de services"
        :rows="serviceStore.services"
        :columns="columns"
        row-key="demandeur_service"
        rows-per-page-label="Nombre de lignes par page"
        :rows-per-page-options="[9, 30, 60, 90, 0]"
        no-results-label="Aucune donnée trouvée"
        :filter="filter"
      >
        <template v-slot:body-cell-actions="props">
          <q-td auto-width>
            <q-btn

              label="Modifier RDV"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="q-px-md"
              :disable="props.row.etat_service === 'accepte' || props.row.etat_service === 'accepté'"
              @click="GetById(props.row.id)"
            />
            <!-- <q-btn
              v-if="isProfessionnel"
              glossy
              label="Confirmer le RDV"
              size="sm"
              unelevated
              dense
              color="green"
              rounded
              class="q-px-md q-ml-md"
              @click="openConfirmDialog(props.row)"
            /> -->
            <q-btn
  v-if="isProfessionnel"
  glossy
  label="Confirmer le RDV"
  size="sm"
  unelevated
  dense
  rounded
  class="q-px-md q-ml-md"
  :color="props.row.etat_service === 'accepte' || props.row.etat_service === 'accepté'
    ? 'grey'
    : 'green'"
  :disable="props.row.etat_service === 'accepte' || props.row.etat_service === 'accepté'"
  @click="openConfirmDialog(props.row)"
/>
          <q-btn
            glossy
            label="Supprimer"
            size="sm"
            unelevated
            dense
            color="negative"
            rounded
            class="q-px-md q-ml-md"
            :disable="props.row.etat_service === 'accepte' || props.row.etat_service === 'accepté'"
            @click="confirmDelete(props.row.id)"
          />
          <q-btn
            v-if="isProfessionnel"
            glossy
            label="Travail OK / NOK"
            size="sm"
            unelevated
            dense
            :color="props.row.travail_effectue === 'OK' ? 'grey-5' : 'blue'"
            :disable="props.row.travail_effectue === 'OK'"
            rounded
            class="q-px-md q-ml-md"
            @click="openTravailDialog(props.row)"
          />
          <q-btn
            glossy
            label="Voter ?"
            size="sm"
            unelevated
            dense
            color="purple"
            rounded
            class="q-px-md q-ml-md"
            @click="openVoteDialog(props.row)"
          />
        </q-td>
      </template>

<!-- <template v-slot:body-cell-statut="props">
  <q-td align="center">
    <q-badge
      :label="props.row.etat_service"
      class="text-bold"
      :color="props.row.etat_service === 'attente' ? 'orange' : 'green'"
      text-color="white"
    />
  </q-td>
</template> -->
<template v-slot:body-cell-statut="props">
  <q-td align="center">
    <q-badge
      :label="props.row.etat_service"
      class="text-bold"
      :class="[
        props.row.etat_service === 'accepte' ? 'bg-green text-white pulse-animate' : 'bg-orange text-white'
      ]"
    />
  </q-td>
</template>

      <template v-slot:body-cell-etat_service="props">
  <q-td align="center">
    <q-badge
      :label="props.row.etat_service"
      class="text-bold"
      :color="etatColor(props.row.etat_service)"
      text-color="white"
    />
  </q-td>
</template>


        <template v-slot:top-right>
          <q-btn
            icon="search"

            glossy
            rounded
            label="Recherchez un autre RDV"
            color="primary"
            unelevated
            :to="{ name: 'professions' }"
          />
          <q-input
            dense
            outlined
            v-model="filter"
            label="Rechercher un service"
            class="q-mx-md"
            lazy-rules
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>

        </template>

      </q-table>
<!-- Statistiques RDV -->
      <!-- <div class="row q-col-gutter-md q-mb-md">
        <q-card class="col-auto bg-orange text-white q-pa-md" flat bordered>
          <div class="text-h6 text-center">En attente</div>
          <div class="text-h4 text-center">{{ totalAttente }}</div>
        </q-card>

        <q-card class="col-auto bg-green text-white q-pa-md" flat bordered>
          <div class="text-h6 text-center">Acceptés</div>
          <div class="text-h4 text-center">{{ totalAccepte }}</div>
        </q-card>

        <q-card class="col-auto bg-grey-8 text-white q-pa-md" flat bordered>
          <div class="text-h6 text-center">Total RDV</div>
          <div class="text-h4 text-center">{{ totalGeneral }}</div>
        </q-card>
      </div> -->


      <!-- POPUP DE VOTE AVEC DÉGRADÉ ORANGE → VERT -->
      <q-dialog v-model="dialogVote">
  <q-card class="q-pa-md" style="min-width: 400px">

    <q-card-section class="text-center">
      <div class="text-h6">Noter le professionnel</div>
      <div class="text-grey">
        {{ selectedVote?.user_professionnel?.first_name }}
        {{ selectedVote?.user_professionnel?.last_name }}
      </div>
    </q-card-section>

    <q-card-section class="row justify-center q-gutter-md">
      <q-btn
        v-for="n in 5"
        :key="n"
        :label="n"
        class="text-white text-bold"
        :style="getVoteColor(n)"
        rounded
        size="lg"
        @click="envoyerVote(n)"
      />
    </q-card-section>

    <q-card-actions align="center">
      <q-btn label="Annuler" color="negative" rounded v-close-popup />
    </q-card-actions>

  </q-card>
</q-dialog>

      <!-- POPUP DE CONFIRMATION (À LA FIN DE TON TEMPLATE) -->
      <q-dialog v-model="dialogTravail" persistent>
        <q-card style="min-width: 400px" class="q-pa-md">
          <q-card-section class="text-center">
            <div class="text-h6">Confirmation du travail effectué</div>
            <div class="q-mt-sm text-grey-8">
              Cochez la case pour confirmer que le travail a bien été effectué
            </div>
          </q-card-section>
          <q-card-section>
            <q-checkbox
              v-model="travailChecked"
              label="Je confirme que le travail est effectué"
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
              label="Valider"
              color="positive"
              rounded
              :disable="!travailChecked"
              @click="validerTravail"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>




      <q-dialog v-model="dialogRdv" persistent>
  <q-card class="q-pa-md" style="min-width: 450px;">
    <q-card-section class="text-center">
      <div style="min-width: 400px">
              <q-form @submit="handleUpdate" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-12">
                    <q-item-section>
                       <!-- <div class="text-h6 q-mb-md">Prendre un Rendez-vous</div> -->
                        <div class="text-h6 q-mb-md">Mettre à jour un Rendez-vous</div>
      <div class="q-pa-sm bg-orange-2 text-orange-10 text-h6 text-center rounded-borders">
        ⚠️ Attention : Vous êtes sur le point de confirmer un rendez-vous.
        Assurez-vous que le professionnel est disponible à la date souhaitée !
      </div>
      <div class="q-mt-md text-left">
        <q-input
          filled

          label="Date du RDV"
          type="date"
          dense
          v-model="selected.rdvDate"
          :rules="[val => !!val || 'Veuillez sélectionner une date']"
        />
        <q-input
          filled
          v-model="selected.rdvTime"
          label="Heure du RDV"
          type="time"
          dense
          :rules="[val => !!val || 'Veuillez sélectionner une heure']"
          class="q-mt-sm"
        />
      </div>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-form>



              </div>

    </q-card-section>

    <q-separator class="q-my-md" />

    <q-card-actions align="right">
      <q-btn label="Annuler" color="negative" rounded @click="dialogRdv = false"/>
      <q-btn label="Confirmer modification du RDV" color="positive" rounded @click="confirmerRdv"/>
    </q-card-actions>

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

<!-- <q-dialog v-model="dialogConfirmRdv" persistent>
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
</q-dialog> -->
<q-dialog v-model="dialogConfirmRdv" persistent>
  <q-card style="min-width: 400px" class="q-pa-md">
    <q-card-section class="text-center">
      <div class="text-h6">Confirmation du rendez-vous pour le professionnel :</div>
      <q-card-section>
        <div class="text-h5">
          <b>👤</b>
          {{ selectedRdv?.user_professionnel?.last_name }}
          {{ selectedRdv?.user_professionnel?.first_name }} du metier
          {{ selectedRdv?.metier }}
        </div>
      </q-card-section>
      <div class="q-mt-sm text-grey-8">
        NB : Veuillez confirmer ou refuser ce RDV.
      </div>
    </q-card-section>

    <q-card-actions align="center">
      <q-btn
        label="Accepter"
        color="green"
        rounded
        @click="confirmerRdv('accepte')"
      />
      <q-btn
        label="Refuser"
        color="negative"
        rounded
        @click="confirmerRdv('refuse')"
      />
      <q-btn
        label="Annuler"
        color="grey"
        rounded
        v-close-popup
      />
    </q-card-actions>
  </q-card>
</q-dialog>

    </div>
  </q-page>
</template>

<style lang="sass">
.my-card
  width: 100%
  max-width: 250px
</style>
