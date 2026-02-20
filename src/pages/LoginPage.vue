<script setup>
import { ref, onMounted, computed } from "vue";
import { useUtilisateurStore } from "src/stores/user";
import { useRouter } from "vue-router";
// import { useUtilisateurStore } from 'src/stores/user'
import { useRoleStore } from 'src/stores/role'
import { useQuasar, Notify } from 'quasar'
// import { api } from 'src/boot/axios'

const $q = useQuasar()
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

function handleFile(e) {
  new_object.value.photo_profile = e.target.files[0]
}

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

const roleStore = useRoleStore()
// const userStore = useUtilisateurStore()
// const utilisateurStore = useUtilisateurStore()
const utilisateurStore = useUtilisateurStore();
const router = useRouter();
const dialog_new = ref(false)

onMounted(async () => {
  $q.loading.show({
  spinnerSize: 80,
  message: "Création du compte en cours...",
  boxClass: "premium-loader",
});

  await utilisateurStore.getAll()
  await roleStore.getAll()
  $q.loading.hide()
})

const form = ref({
  username: "",
  password: "",
});

const showPassword = ref(false);

// const handleCreate = async () => {
//   $q.loading.show({
//   spinnerSize: 80,
//   message: "Création du compte en cours...",
//   boxClass: "premium-loader",
// });

//   try {
//     await utilisateurStore.create(new_object.value)
//     await utilisateurStore.getAll()
//     dialog_new.value = false
//     new_object.value = {
//       username: null,
//       last_name: null,
//       first_name: null,
//       email: null,
//       password: null,
//       telephone: null,
//       profile_user: 'client',
//       adresse: null,
//       latitude: null,
//       longitude: null,
//       is_verified: true,
//       photo_profile: null,
//       showPassword: false,

//     }
//   } catch (error) {
//     console.log(error)
//     // Notify.create({ message: "Erreur lors de la création", type: "negative" });
//   }
//   $q.loading.hide()
// }
const handleCreate = async () => {
  $q.loading.show();

  try {
    await utilisateurStore.create(new_object.value);
    await utilisateurStore.getAll();

    dialog_new.value = false;

    // 🎉 Animation premium
    // Notify.create({
    //   message: "Compte créé avec succès 🎉",
    //   icon: "check_circle",
    //   color: "positive",
    //   textColor: "white",
    //   position: "center",
    //   timeout: 1500,
    //   classes: "premium-animation",
    // });

    // 🔁 Reset du formulaire
    new_object.value = {
      username: null,
      last_name: null,
      first_name: null,
      email: null,
      password: null,
      telephone: null,
      profile_user: "client",
      adresse: null,
      latitude: null,
      longitude: null,
      is_verified: true,
      photo_profile: null,
      showPassword: false,
    };

    // 🟢 Redirection automatique
    setTimeout(() => {
      router.push({ name: "professions" });
    }, 1200); // un petit délai pour que l’animation soit visible

  } catch (error) {
    console.log(error);
    Notify.create({
      message: "Erreur lors de la création",
      type: "negative",
      position: "center",
    });
  }

  $q.loading.hide();
};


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

const handleLogin = async () => {
  const ok = await utilisateurStore.login(form.value);

  if (ok) {
    const nextUrl = router.currentRoute.value.query.next || "/";
    const openRdv = router.currentRoute.value.query.openRdv || null;

    router.push({
      path: nextUrl,
      query: {
        openRdv: openRdv
      }
    });
  }
};

// Notify.create({
//   message: "Compte créé avec succès 🎉",
//   icon: "check_circle",
//   color: "positive",
//   textColor: "white",
//   position: "center",
//   timeout: 1500,
//   classes: "premium-animation",
// });


</script>

<template>
  <div class="fullscreen flex flex-center bg-grey-5">
    <q-card class="row no-wrap q-pa-none shadow-6" style="max-width: 900px; width: 90%; border-radius: 12px; overflow: hidden;">

      <!-- IMAGE METIER GAUCHE -->
      <div class="col-6 bg-orange text-white flex flex-center" style="position: relative; min-height: 500px;">
        <img src="src/assets/allo.jpeg" alt="Métier" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.9;">
        <div class="absolute-bottom q-pa-md text-h5" style="background: rgba(0,0,0,0.3); width: 100%; text-align: center;">
          Bienvenue dans Metiers Ivoire
        </div>
      </div>

      <!-- FORMULAIRE DROITE -->
      <div class="col-6 flex flex-center" style="padding: 40px; background: white; position: relative;">
        <!-- SEPARATEUR ORANGE VERTICAL -->
        <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background-color: orange;"></div>

        <div style="width: 100%;">
          <q-card-section class="text-h5 text-center q-mb-md">
            Connexion
          </q-card-section>

          <q-form @submit="handleLogin" class="q-gutter-md">

            <!-- Username -->
            <q-input
              outlined
              v-model="form.username"
              label="Nom d'utilisateur"
              autofocus
              :rules="[val => !!val || 'Ce champ est obligatoire']"
            >
              <template v-slot:prepend>
                <q-icon name="person" />
              </template>
            </q-input>

            <!-- Password -->
            <q-input
              outlined
              v-model="form.password"
              label="Mot de passe"
              :type="showPassword ? 'text' : 'password'"
              :rules="[val => !!val || 'Ce champ est obligatoire']"
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>

              <template v-slot:append>
                <q-icon
                  :name="showPassword ? 'visibility' : 'visibility_off'"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <q-btn
              label="Se connecter"
              color="primary"
              type="submit"
              unelevated
              rounded
              glossy
              class="full-width q-mt-lg q-py-sm text-weight-bold"
              style="border: 2px solid orange; border-radius: 8px;"
            />

          <q-card-section class="text-center text-h4">
            <q-icon
            name="arrow_drop_down_circle"></q-icon>
          </q-card-section>
            <q-btn
            unelevated
            glossy
            icon="person_add"
            class="full-width q-mt-lg q-py-sm text-weight-bold"
            style="border: 2px solid orange; border-radius: 8px;"
            rounded
            label="Créer un compte ici"
            color="orange"
            @click="dialog_new = true"
          />
          </q-form>
        </div>
      </div>
    </q-card>
  </div>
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
                            { label: 'Administrateur', value: 'administrateur' },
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
</template>

<style scoped>
/* Responsive */
@media (max-width: 900px) {
  .row.no-wrap {
    flex-direction: column !important;
  }
  .col-6 {
    width: 100% !important;
  }
  .row.no-wrap > .col-6:first-child {
    min-height: 250px;
  }
  .row.no-wrap > .col-6:last-child {
    padding: 20px !important;
  }
}
.premium-loader {
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 20px;
  animation: popIn 0.4s ease-out;
}
.premium-animation {
  animation: popIn 0.5s ease-out, glow 2s infinite ease-in-out;
  font-size: 18px;
  font-weight: bold;
  border-radius: 12px;
}

@keyframes glow {
  0% { box-shadow: 0 0 0px rgba(0, 255, 0, 0.4); }
  50% { box-shadow: 0 0 20px rgba(0, 255, 0, 0.7); }
  100% { box-shadow: 0 0 0px rgba(0, 255, 0, 0.4); }
}
.premium-animation {
  animation: popIn 0.5s ease-out;
  font-size: 18px;
  font-weight: bold;
  border-radius: 12px;
}

@keyframes popIn {
  0% { transform: scale(0.6); opacity: 0; }
  80% { transform: scale(1.05); opacity: 1; }
  100% { transform: scale(1); }
}

</style>
