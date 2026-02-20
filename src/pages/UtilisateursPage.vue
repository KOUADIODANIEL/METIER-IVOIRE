<!-- eslint-disable no-unused-vars -->
<script setup>
import { ref, onMounted, computed } from 'vue'
import { useUtilisateurStore } from 'src/stores/user'
import { useRoleStore } from 'src/stores/role'
import { useQuasar, Notify } from 'quasar'
import { api } from 'src/boot/axios'
const utilisateurStore = useUtilisateurStore()
const $q = useQuasar()
const roleStore = useRoleStore()
const userStore = useUtilisateurStore()
const previewPhoto = ref(null)
const dialog_new = ref(false)
const dialog_update = ref(false)
const filter = ref(null)

const new_object = ref({
  username: '',
  last_name: '',
  first_name: '',
  email: '',
  password: '',
  telephone: '',
  profile_user: 'client',
  adresse: '',
  latitude: '',
  longitude: '',
  is_verified: true,
  photo_profile: null,
  showPassword:false, // 👈 Toujours invisible à l’ouverture

})

// Calcul de la force du mot de passe pour new_object
const newPasswordStrength = computed(() => {
  let score = 0
  const pwd = new_object.value.password || ''

  if (pwd.length >= 8) score += 0.25
  if (/[A-Z]/.test(pwd)) score += 0.25
  if (/[0-9]/.test(pwd)) score += 0.25
  if (/[^A-Za-z0-9]/.test(pwd)) score += 0.25

  return score
})

const newPasswordStrengthColor = computed(() => {
  if (newPasswordStrength.value < 0.4) return 'negative'
  if (newPasswordStrength.value < 0.7) return 'warning'
  return 'positive'
})

const selected = ref({})
const dialogDelete = ref(false)
const categorieToDelete = ref(null)

const columns = [
  {
    name: 'username',
    label: 'Noms et prénom(s)',
    align: 'left',
    field: (row) => row.full_name,
    format: (val) => `${val}`,
    sortable: true,
  },
  { name: 'profile_user', label: 'Profil', align: 'left', field: 'profile_user' },
  { name: 'adresse', label: 'Adresse', align: 'left', field: 'adresse' },
  { name: 'photo_profile', label: 'Photo', align: 'center', field: (row) => row.photo_profile },
  { name: 'is_verified', label: 'Statut', align: 'center', field: 'is_verified' },
  { name: 'actions', label: 'Actions', align: 'center', field: 'actions' },
]

// Charger tous les rôles au montage
onMounted(async () => {
  $q.loading.show()
  await utilisateurStore.getAll()
  await roleStore.getAll()
  $q.loading.hide()
})

const handleCreate = async () => {
  $q.loading.show()
  try {
    await utilisateurStore.create(new_object.value)
    await utilisateurStore.getAll()
    dialog_new.value = false
    new_object.value = {
      username: null,
      last_name: null,
      first_name: null,
      email: null,
      password: null,
      telephone: null,
      profile_user: 'client',
      adresse: null,
      latitude: null,
      longitude: null,
      is_verified: true,
      photo_profile: null,
      showPassword: false,

    }
  } catch (err) {
    // Notify.create({ message: "Erreur lors de la création", type: "negative" });
  }
  $q.loading.hide()
}

const annulerCreation = () => {
  dialog_new.value = false
  new_object.value = {
    username: null,
    last_name: null,
    first_name: null,
    email: null,
    password: null,
    telephone: null,
    profile_user: 'client',
    adresse: null,
    latitude: null,
    longitude: null,
    is_verified: true,
    photo_profile: null,
  }
}

function handleFile(e) {
  new_object.value.photo_profile = e.target.files[0]
}

// Charger un rôle pour modification
const GetById = async (val) => {
  $q.loading.show()
  try {
    const response = await api.get(`utilisateurs/${val}`)
    selected.value = response.data
    dialog_update.value = true
  } catch (err) {
    Notify.create({
      position: 'top',
      message: "Échec du chargement du rôle. Veuillez contacter l'administrateur",
      type: 'negative',
    })
  }
  $q.loading.hide()
}

// Mettre à jour un rôle
// const handleUpdate = async () => {
//   if (!selected.value.nom_category || !selected.value.description_category) {
//     Notify.create({
//       message: 'Veuillez renseigner le libellé et au moins une autorisation',
//       type: 'negative',
//     })
//     return
//   }

//   $q.loading.show()
//   try {
//     await utilisateurStore.update(selected.value.id, selected.value)
//     await utilisateurStore.getAll()
//     dialog_update.value = false
//   } catch (err) {
//     // Notify.create({ message: "Erreur lors de la mise à jour", type: "negative" });
//   }
//   $q.loading.hide()
// }

// Annuler modification
const annulerModification = () => {
  dialog_update.value = false
  selected.value = {}
}

// Supprimer après confirmation
const deleteCategorie = async () => {
  if (!categorieToDelete.value) return

  $q.loading.show()
  try {
    await utilisateurStore.deleteRole(categorieToDelete.value) // ton store
    await utilisateurStore.getAll() // recharge la liste
    Notify.create({
      message: 'Catégorie supprimée avec succès',
      type: 'positive',
      position: 'top',
    })
  } catch (err) {
    Notify.create({
      message: 'Erreur lors de la suppression',
      type: 'negative',
      position: 'top',
    })
  }
  $q.loading.hide()
  dialogDelete.value = false
}

// Ouvrir la popup de confirmation
const confirmDelete = (id) => {
  categorieToDelete.value = id
  dialogDelete.value = true
}
const HandleUpdateUser = async () => {
  const fields = [
    "username",
    "first_name",
    "last_name",
    "email",
    "telephone",
    "adresse",
    "latitude",
    "longitude",
    "profile_user"
  ];

  // Vérifier les champs textuels
  for (const field of fields) {
    if (!selected.value[field] || selected.value[field].toString().trim() === "") {
      Notify.create({
        message: `Le champ ${field} est obligatoire`,
        type: "negative",
      });
      return;
    }
  }

  $q.loading.show();

  try {
    await userStore.update(selected.value.id, selected.value);
    dialog_update.value = false;
  } catch (err) {
    Notify.create({
      message: "Erreur lors de la mise à jour",
      type: "negative",
    });
  }

  $q.loading.hide();
};

const handlePhotoUpload = (file) => {
  if (!file) return;

  selected.value.photo_profile = file;

  // Prévisualisation
  previewPhoto.value = URL.createObjectURL(file);
};

const dialogPassword = ref(false);
const password = ref('');
const confirmPassword = ref('');
const selectedUser = ref(null);
// Inputs
const passwordForm = ref({
  id: null,
  new_password: "",
  confirm_password: ""
});

// Show/hide password
const showPassword = ref(false);
const showConfirmPassword = ref(false);

// Validation rules
const passwordRules = [
  val => !!val || "Le mot de passe est obligatoire",
  val => val.length >= 8 || "Minimum 8 caractères",
  val => /[A-Za-z]/.test(val) || "Doit contenir une lettre",
  val => /[0-9]/.test(val) || "Doit contenir un chiffre"
];

// Password strength meter
const passwordStrength = computed(() => {
  let score = 0;
  const pwd = passwordForm.value.new_password;

  if (pwd.length >= 8) score += 0.25;
  if (/[A-Z]/.test(pwd)) score += 0.25;
  if (/[0-9]/.test(pwd)) score += 0.25;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 0.25;

  return score;
});

const passwordStrengthColor = computed(() => {
  if (passwordStrength.value < 0.4) return "negative";
  if (passwordStrength.value < 0.7) return "warning";
  return "positive";
});

const selectedUserPhoto = ref(null);
const selectedUserEmail = ref("");
// Open dialog
const openPasswordDialog = (row) => {
  passwordForm.value.id = row.id;
  passwordForm.value.new_password = "";
  passwordForm.value.confirm_password = "";
   // ➕ Ajout pour afficher la photo et le mail
  selectedUserPhoto.value = row.photo_profile;   // URL de la photo
  selectedUserEmail.value = row.email;

  showPassword.value = false;
  showConfirmPassword.value = false;
  dialogPassword.value = true;
};

// Submit
// const updatePassword = async () => {
//   if (passwordForm.value.new_password !== passwordForm.value.confirm_password) {
//     return Notify.create({
//       message: "Les mots de passe ne correspondent pas",
//       color: "negative"
//     });
//   }

//   try {
//     const payload = new FormData();
//     payload.append("password", passwordForm.value.new_password);

//     await api.put(
//       `/utilisateurs/${passwordForm.value.id}/change_password/`,
//       payload
//     );

//     Notify.create({
//       message: "Mot de passe modifié avec succès",
//       color: "positive"
//     });

//     dialogPassword.value = false;
//   } catch (error) {
//     Notify.create({
//       message: "Erreur lors de la mise à jour du mot de passe",
//       color: "negative"
//     });
//   }
//     $q.loading.show();
//   await userStore.changePassword(selectedUser.value.id, password.value);
//   $q.loading.hide();
//   dialogPassword.value = false;
//   password.value = '';
//   confirmPassword.value = '';
// };
const updatePassword = async () => {
  if (passwordForm.value.new_password !== passwordForm.value.confirm_password) {
    return Notify.create({
      message: "Les mots de passe ne correspondent pas",
      color: "negative"
    });
  }

  $q.loading.show();  // ← On démarre le loader AVANT l’API

  try {
    const payload = new FormData();
    payload.append("password", passwordForm.value.new_password);

    await api.put(
      `/utilisateurs/${passwordForm.value.id}/change_password/`,
      payload
    );

    Notify.create({
      message: "Mot de passe modifié avec succès",
      color: "positive",
      position: "top"
    });

    dialogPassword.value = false;
    passwordForm.value.new_password = "";
    passwordForm.value.confirm_password = "";

  } catch (error) {
    Notify.create({
      message: "Erreur lors de la mise à jour du mot de passe",
      color: "negative"
    });

  } finally {
    $q.loading.hide();  // ← Toujours caché même en cas d’erreur
  }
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
        title="Liste de toutes les utilisateurs"
        :rows="utilisateurStore.utilisateurs"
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

              glossy
              label="Mettre à jour"
              size="sm"
              unelevated
              dense
              color="primary"
              rounded
              class="actions q-px-md"
              @click="GetById(props.row.id)"
            />
            <template v-slot:loading>
              <q-spinner-facebook />
            </template>

            <q-btn

              icon="lock_reset"
              glossy
              color="orange"
              label="Password"
              size="sm"
              class="q-px-md q-ml-md"
              dense
              rounded
              unelevated
              @click="openPasswordDialog(props.row)"
              >
            </q-btn>
          </q-td>
        </template>
        <template v-slot:top-right>
          <q-input
            dense
            outlined
            v-model="filter"
            label="Rechercher un utililisateur"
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
            label="Nouvel utilisateur"
            color="primary"
            unelevated
            @click="dialog_new = true"
          />
        </template>
        <template v-slot:body-cell-photo_profile="props">
          <q-td :props="props">
            <q-img
              :src="props.row.photo_profile || '/images/avatar.png'"
              style="
                width: 50px;
                height: 50px;
                border-radius: 50%;
                object-fit: cover;
                transition: transform 0.2s;
              "
              class="hover-zoom"
            />
          </q-td>
        </template>
        <template v-slot:body-cell-is_verified="props">
          <q-td :props="props">
            <q-chip
              :label="props.row.is_verified ? 'ACTIF' : 'INACTIF'"
              :color="props.row.is_verified ? 'green' : 'red'"
              text-color="white"
              dense
              square
            />
          </q-td>
        </template>
        <template v-slot:body-cell-profile_user="props">
          <q-td :props="props">
            {{ props.row.profile_user.toUpperCase() }}
          </q-td>
        </template>
      </q-table>
      <!-- Dialog: Nouveau utilisateur -->
      <q-dialog v-model="dialog_new" persistent>
        <q-card style="min-width: 800px">
          <q-card-section>
            <div class="text-h5 text-center">Création d'une nouveau utilisateur</div>
          </q-card-section>
          <q-card-section>
            <div>
              <q-form @submit="handleCreate" enctype="multipart/form-data" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Login *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="new_object.username"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Mot de passe *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          :type="new_object.showPassword ? 'text' : 'password'"
                          dense
                          outlined
                          v-model="new_object.password"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        >
                          <template v-slot:append>
                            <q-icon
                              :name="new_object.showPassword ? 'visibility' : 'visibility_off'"
                              class="cursor-pointer"
                              @click="new_object.showPassword = !new_object.showPassword"
                            />
                          </template>
                        </q-input>
                        <!-- Mesure de sécurité du mot de passe -->
                        <q-linear-progress
                          class="q-mt-xs"
                          :value="newPasswordStrength"
                          size="8px"
                          :color="newPasswordStrengthColor"
                          rounded
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Nom *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          style="text-transform: uppercase"
                          dense
                          outlined
                          v-model="new_object.last_name"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Prénom(s) *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          style="text-transform: uppercase"
                          dense
                          outlined
                          v-model="new_object.first_name"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Profil utilisateur *</q-item-label>
                      <q-item-label caption>
                        <q-select
                          v-model="new_object.profile_user"
                          :options="[
                            { label: 'Administrateur', value: 'asministrateur' },
                            { label: 'Professionnel', value: 'professionnel' },
                            { label: 'Client', value: 'client' },

                          ]"
                          emit-value
                          map-options
                          outlined
                          dense
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Email *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="email"
                          dense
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
                      <q-item-label>Telephone *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          type="number"
                          dense
                          outlined
                          :maxlength="10"
                          v-model="new_object.telephone"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Adresse *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          style="text-transform: uppercase"
                          dense
                          outlined
                          v-model="new_object.adresse"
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
                      <q-item-label>Photo *</q-item-label>
                      <q-item-label caption>
                        <input type="file" @change="handleFile" />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label caption>
                        <q-checkbox
                          indeterminate-value="maybe"
                          v-model="new_object.is_verified"
                          label="Changer le statut de l'utilisateur"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>

                <div class="text-center">
                  <q-btn glossy rounded unelevated label="Créer" type="submit" color="primary" />
                  <q-btn
                    glossy
                    rounded
                    unelevated
                    class="q-mx-sm"
                    @click="annulerCreation"
                    label="Annuler"
                    color="negative"
                  />
                </div>
              </q-form>
            </div>
          </q-card-section>
        </q-card>
      </q-dialog>
      <!-- Dialog: Mettre à jour utilisateur -->
      <q-dialog v-model="dialog_update" persistent>
        <q-card style="min-width: 800px">
          <q-card-section>
            <div class="text-h6">Mettre à jour un utilisateur</div>
          </q-card-section>
          <q-card-section>
            <div>
              <q-form @submit="HandleUpdateUser" enctype="multipart/form-data" class="q-gutter-md">
                <q-list class="row q-col-gutter-xs">
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label caption>
                        <div class="row justify-center q-my-md">
                          <q-img
                            :src="previewPhoto || selected.photo_profile"
                            style="width: 100px; height: 100px; border-radius: 10px"
                            spinner-color="grey"
                            spinner-size="30px"
                          />
                        </div>
                        <!-- INPUT FILE POUR UPLOAD -->
                        <q-input
                          type="file"
                          accept="image/*"
                          dense
                          outlined
                          @update:model-value="handlePhotoUpload"
                          hint="Chager de photo ?"
                          class="q-mt-md"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Login *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.username"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Nom *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.last_name"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Prénom(s) *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.first_name"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Profil utilisateur *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                           v-model="selected.profile_user"
                            @update:model-value="val => selected.profile_user = val ? val.toUpperCase() : ''"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Email *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.email"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Numéro de tелефone *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.telephone"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-6">
                    <q-item-section>
                      <q-item-label>Adresse *</q-item-label>
                      <q-item-label caption>
                        <q-input
                          dense
                          outlined
                          v-model="selected.adresse"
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
                          dense
                          outlined
                          v-model="selected.longitude"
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
                          dense
                          outlined
                          v-model="selected.latitude"
                          lazy-rules
                          :rules="[(val) => (val && val.length > 0) || 'Ce champ est obligatoire']"
                        />
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                  <q-item class="col-12">
                    <q-item-section>
                      <q-item-label caption>
                        <q-checkbox
                          indeterminate-value="maybe"
                          v-model="selected.is_verified"
                          label="Changer le statut de l'utilisateur"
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
  <q-dialog v-model="dialogPassword">
  <q-card style="min-width: 500px">

    <q-card-section>
      <div class="text-h6">Modifier le mot de passe</div>
    </q-card-section>
        <q-card-section class="row items-center q-gutter-md">
      <q-avatar size="80px">
        <img :src="selectedUserPhoto" alt="photo utilisateur"/>
      </q-avatar>

      <div class="column">
        <div class="text-subtitle1">{{ selectedUserEmail }}</div>
      </div>
    </q-card-section>
    <q-card-section class="q-gutter-md">
      <!-- Nouveau Mot de passe -->
      <q-input
        outlined
        dense
        :type="showPassword ? 'text' : 'password'"
        v-model="passwordForm.new_password"
        label="Nouveau mot de passe"
        :rules="passwordRules"
      >
        <template v-slot:append>
          <q-icon
            :name="showPassword ? 'visibility' : 'visibility_off'"
            class="cursor-pointer"
            @click="showPassword = !showPassword"
          />
        </template>
      </q-input>
      <!-- Validation de la force du mot de passe -->
      <q-linear-progress
        :value="passwordStrength"
        size="8px"
        :color="passwordStrengthColor"
        rounded
      />
      <!-- Confirmer le mot de passe -->
      <q-input
        outlined
        dense
        :type="showConfirmPassword ? 'text' : 'password'"
        v-model="passwordForm.confirm_password"
        label="Confirmer le mot de passe"
        :rules="[(val) => val === passwordForm.new_password || 'Les mots de passe ne correspondent pas']"
      >
        <template v-slot:append>
          <q-icon
            :name="showConfirmPassword ? 'visibility' : 'visibility_off'"
            class="cursor-pointer"
            @click="showConfirmPassword = !showConfirmPassword"
          />
        </template>
      </q-input>
      <!-- Checkbox afficher / masquer -->
      <q-checkbox
        v-model="showPassword"
        label="Afficher le mot de passe"
      />

    </q-card-section>
<q-card-actions align="right">
<div class="row justify-end q-mt-md">
            <q-btn  label="Annuler" color="negative" unelevated rounded v-close-popup />
            <q-btn  label="Modifier" color="primary" @click="updatePassword" rounded class="q-ml-lg" />
          </div>
</q-card-actions>
  </q-card>
</q-dialog>


    </div>
  </q-page>
</template>

<style>
.hover-zoom:hover {
  transform: scale(1.2);
}
.action-btn {
  margin-left: 6px;
  margin-right: 6px;
}

</style>
