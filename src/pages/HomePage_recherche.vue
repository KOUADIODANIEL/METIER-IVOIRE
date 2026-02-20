<script setup>
import { ref, onMounted, computed} from 'vue'
import { useQuasar,  } from 'quasar'
import { useCategorieStore } from "src/stores/categorie";
import { useProfessionStore } from "src/stores/profession";
import { useVilleStore } from 'src/stores/ville'

const $q = useQuasar()
const categorieStore = useCategorieStore();
const professionStore = useProfessionStore();
const villeStore = useVilleStore();
// const userStore = useUtilisateurStore();
const show = ref(false)
const categories = ref([])
// const villes = ref([])
const selectedCategory = ref(null);
const selectedVille = ref(null);
const villes = ref([])

const showResults = ref(false)
const visibleCount = ref(12)

const handleSearch = async () => {
  await professionStore.searchProfessions({
    // search: lang.value,
    categorie: selectedCategory.value,
    ville: selectedVille.value
  })

  visibleCount.value = 12
  showResults.value = true
}

const handleReset = () => {
  // lang.value = null
  selectedCategory.value = null
  selectedVille.value = null
  professionStore.reset()
  showResults.value = false
}

const displayedResults = computed(() =>
  professionStore.professions.slice(0, visibleCount.value)
)

// const villesParColonnes = computed(() => {
//   const nbColonnes = 6   // comme sur ton image
//   const colonnes = Array.from({ length: nbColonnes }, () => [])

//   villes.value.forEach((ville, index) => {
//     colonnes[index % nbColonnes].push(ville)
//   })

//   return colonnes
// })

const communesParColonnes = computed(() => {
  const nbColonnes = 6
  const colonnes = Array.from({ length: nbColonnes }, () => [])

  communesUniques.value.forEach((commune, index) => {
    colonnes[index % nbColonnes].push(commune)
  })

  return colonnes
})

// 🔥 communes uniques
const communesUniques = computed(() => {
  const map = new Map()

  villes.value.forEach(item => {
    if (!map.has(item.commune)) {
      map.set(item.commune, {
        commune: item.commune
      })
    }
  })

  return Array.from(map.values())
})


onMounted(async () => {
  $q.loading.show()
  await categorieStore.getAll()
  categories.value = categorieStore.categories
  $q.loading.hide()

})

onMounted(async () => {
  $q.loading.show()
  await villeStore.getAll()
  villes.value = villeStore.villes
  $q.loading.hide()

})

onMounted(() => {
  const consent = localStorage.getItem('cookie_consent')
  if (!consent) {
    show.value = true
  }
})

/* AU CHARGEMENT DE LA PAGE */
onMounted(() => {
  const cookieConsent = localStorage.getItem('cookie_consent')

  if (!cookieConsent) {
    show.value = true
  }
})

/* ACTIONS */
const accept = () => {
  localStorage.setItem('cookie_consent', 'accepted')
  show.value = false
}

const refuse = () => {
  localStorage.setItem('cookie_consent', 'refused')
  show.value = false
}

const configure = () => {
  // ouvrir une page ou un autre dialog de paramètres
  console.log('Configurer les cookies')
}
</script>
<template>
<q-page class="bg-proj">
<q-dialog v-model="show" persistent>
    <q-card class="q-pa-lg" style="max-width: 700px; width: 100%;">

      <!-- TITRE -->
      <div class="row items-center q-mb-md">
        <q-icon name="cookie" size="32px" class="q-mr-sm" />
        <div class="text-h6 text-orange text-bold">
          UTILISATION DES COOKIES ET DES DONNÉES PERSONNELLES
        </div>
      </div>

      <q-separator class="q-mb-md" />

      <!-- TEXTE -->
      <div class="text-body1 q-mb-md">
        Afin de vous permettre d’avoir une expérience positive et confiante de nos services,
        nous utilisons des cookies. Cette installation est subordonnée à votre consentement.
        Veuillez cliquer ci-dessous pour continuer la navigation.
      </div>

      <div class="q-mb-lg">
        Pour en savoir plus sur notre politique de cookies, cliquez
        <a href="#" class="text-red text-bold"> ici </a>.<br />
        Pour connaître notre politique de confidentialité, cliquez
        <a href="#" class="text-red text-bold"> ici </a>.
      </div>
      <div class="row justify-center q-gutter-md">
        <q-btn
          label="TOUT ACCEPTER"
          color="positive"
          unelevated
          @click="accept"
        />
        <q-btn
          label="REFUSER"
          color="orange"
          unelevated
          @click="refuse"
        />
        <q-btn
          label="PARAMETRES"
          color="dark"
          unelevated
          @click="configure"
        />
      </div>
    </q-card>
  </q-dialog>
    <q-card
  class="hero-card text-white col-12 flex flex-center"
  style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)">
      <q-card-section class="q-py-xxl">
        <div class="text-center text-h2 text-bold q-mb-md">
          Trouvez les meilleurs professionnels de métiers de Côte d'Ivoire ici.
        </div>
        <div class="card-subtitle text-center text-h4">Découvrez, comparez et contactez facilement les professionnels de métiers près de chez vous.</div>
          <div class="text-center text-subtitle1 q-mb-lg">
        </div>
        <q-card class="q-pa-md bg-white text-grey-9 search-card">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                dense
                rounded
                outlined
                v-model="lang"
                label="Que recherchez-vous">
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>
            <div class="col-12 col-md-4">
              <q-select
                rounded
                dense
                outlined
                v-model="selectedCategory"
                :options="categories"
                option-label="nom_category"
                option-value="id"
                emit-value
                map-options
                label="Catégories *"
                placeholder="Toutes les régions"
                class="custom-select">
                <template #prepend>
                  <q-icon name="work" />
                </template>
              </q-select>
            </div>
            <div class="col-12 col-md-4">
              <q-select
                 rounded
                dense
                outlined
                v-model="selectedVille"
                :options="villes"
                option-label="quartier"
                option-value="id"
                emit-value
                map-options
                label="Villes *"
                class="custom-select"
              >
                <template #prepend>
                  <q-icon name="location_city" />
                </template>
              </q-select>
            </div>
          </div>
          <div class="row justify-center q-mt-lg">
            <q-btn
            rounded
              color="orange"
              icon="search"
              label="Rechercher"
              unelevated
              @click="handleSearch"
              size="lg"/>
          </div>
        </q-card>


      </q-card-section>
    </q-card>

    <div class="row items-center q-mb-md">
  <div class="text-h6">
    {{ professionStore.total }} résultats trouvés
  </div>

  <q-space />

  <q-btn
    flat
    color="negative"
    label="Annuler la recherche"
    icon="close"
    @click="handleReset"
  />
</div>

<div class="row q-col-gutter-lg">
  <div
    v-for="item in displayedResults"
    :key="item.id"
    class="col-12 col-md-4"
  >
    <q-card class="q-pa-md">
      <q-card-section>
        <div class="text-h6">{{ item.nom }}</div>
        <div class="text-grey">
          {{ item.categorie.nom }}
        </div>
        <div class="q-mt-sm">
          📍 {{ item.ville.nom }}
        </div>
      </q-card-section>

      <q-card-actions align="between">
        <q-btn color="primary" flat label="Voir détails" />
        <q-btn color="green" icon="call" label="Appeler" />
      </q-card-actions>
    </q-card>
  </div>
</div>


<div class="text-center q-mt-lg">
  <div class="q-mb-sm text-grey">
    Affichage de {{ displayedResults.length }} sur {{ professionStore.total }} résultats
  </div>

  <q-btn
    v-if="visibleCount < professionStore.total"
    color="primary"
    label="Voir tout"
    @click="visibleCount += 12"
  />
</div>


    <br><br>
    <q-card class="q-py-xxl q-px-xl card-recherche">
      <div class="text-left text-h2 text-bold q-mb-md">
          <q-icon name="search"></q-icon>
          Resultats de recherche
        </div>
        <span class="text-h4">90 000 résultats trouvés</span>
    <div class="row q-col-gutter-lg">
      <div
        v-for="item in 6"
        :key="item"
        class="col-12 col-md-4"
      >

    <q-card class="result-card">

  <!-- HEADER STATUS -->
  <div class="status-bar">
    <div class="status-left">
      <q-icon name="check_circle" size="18px" />
      <span>Ouvert</span>
    </div>

    <q-btn
      flat
      round
      dense
      icon="favorite_border"
      class="favorite-btn"
    />
  </div>

  <!-- IMAGE -->
  <q-card-section class="image-section">
    <q-icon name="home" size="60px" color="grey-6" />
    <q-btn
      round
      flat
      dense
      icon="share"
      class="share-btn"
    />
  </q-card-section>

  <!-- CONTENU -->
  <q-card-section>

    <!-- TITRE -->
    <div class="text-h6 text-bold q-mb-sm">
      ADJOUMANI Coiffure & Couture
    </div>
    <!-- CATEGORY & VILLE -->
    <div class="row items-center q-gutter-sm text-grey-7 q-mb-sm">
      <q-icon name="business" class="btn-action" size="40px" />
      <span >Artisans</span>
      <q-icon name="place" size="40px" />
      <span>Abidjan</span>
    </div>
    <!-- ADRESSE -->
    <div class="row items-start q-gutter-sm text-grey-8 q-mb-md">
      <q-icon name="location_on" class="btn-action" size="40px" />
      <span>
        Angré Petro-Ivoire Cocody Abidjan - Côte d’Ivoire
      </span>
    </div>
    <!-- ACTIONS -->
    <div class="row items-center q-gutter-md">
      <q-btn
        color="orange"
        rounded
        unelevated
        icon="visibility"
        label="Voir détails"
        class="btn-action"
      />
      <q-btn
        color="green-6"
        rounded
        unelevated
        icon="call"
        label="Appeler"
        class="btn-action"
      />
      <!-- <q-btn
        round
        color="green"
        unelevated
        icon="whatsapp"
      /> -->
    </div>
  </q-card-section>
</q-card>
 </div>
  </div>
    </q-card>

     <q-card
      class="my-card col-12 hero-card card-recherche">
    <q-card-section>
    </q-card-section>
      <q-card-section>
  <!-- TITRE -->
  <div class="text-center text-green text-h2 text-bold q-mb-md">
    Portail des professionnels de métiers en chiffre
  </div>
  <div class="card-subtitle text-center text-grey text-h4 q-mb-xl">
    A la découverte des statistiques des professionnels de métiers <br>
    en Côte d'Ivoire
  </div>
  <!-- ROW DES 3 CARDS -->
  <!-- <div class="row q-col-gutter-md justify-center"> -->
    <div class="row q-col-gutter-xl justify-center ">
    <!-- CARD 1 -->
    <div class="col-6 col-md-4">
      <q-card class="stat-card q-mb-md blue">
        <q-card-section class="row items-center q-pa-lg">
          <div class="col text-center">
            <div class="text-h2 text-weight-bold">4 658</div>
            <div class="text-subtitle1 stat-label">Professionnels de métiers</div>
          </div>
          <q-icon name="people" size="48px" color="blue" />
        </q-card-section>
      </q-card>
    </div>
    <!-- CARD 2 -->
    <div class="col-6 col-md-4">
      <q-card class="stat-card q-mb-md green">
        <q-card-section class="row items-center q-pa-lg">
          <div class="col text-center">
            <div class="text-h2 text-weight-bold">4 654</div>
            <div class="text-subtitle1 stat-label">Categories de métiers</div>
          </div>
          <q-icon name="work" size="48px" color="green" />
        </q-card-section>
      </q-card>
    </div>
    <!-- CARD 3 -->
    <div class="col-6 col-md-4">
      <q-card class="stat-card q-mb-md orange">
        <q-card-section class="row items-center q-pa-lg">
          <div class="col text-center">
            <div class="text-h2 text-weight-bold">25 853</div>
            <div class="text-subtitle1 stat-label">Localités</div>
          </div>
          <q-icon name="location_city" size="48px" color="orange" />
        </q-card-section>
      </q-card>
    </div>
  </div>
</q-card-section>
    </q-card>
    <q-card
      class="my-card text-white col-12 hero-cardEntreprise card-recherche"
      style="background: radial-gradient(circle, #35a2ff 0%, #014a88 100%)"
    >
      <q-card-section>
        <!-- TITRE -->
        <div class="text-center text-h2 text-bold q-mb-md">
          Vous êtes propriétaire d'une entreprise ?
        </div>
        <!-- <div class="text-center text-subtitle1 q-mb-lg">
          <q-icon name="place" /> Abidjan, Côte d'Ivoire
        </div> -->
        <div class="card-subtitle text-center text-h4">
          Rejoignez des milliers d'entreprises qui font confiance à AnnuaireCI pour développer leur activité
        </div>
        <!-- CARD DES FILTRES -->
          <div class="text-center text-subtitle1 q-mb-lg">
        </div>
        <!-- BOUTON EN BAS ET CENTRÉ -->
        <div class="row justify-center q-mt-lg">
         <q-btn
        rounded
        color="white"
        text-color="orange"
        bg-
        icon="add"
        label="Ajouter mon entreprise"
        class="q-px-lg"
      />
         <q-btn
        rounded
        icon="star"
        color="white"
        text-color="orange"
        bg-color="orange"
        label="Voir nos tarifs ici"
        class="q-px-md q-ml-lg"
      />
        </div>
      </q-card-section>
    </q-card>
     <div class="text-center text-green text-h2 text-bold q-mb-md card-recherche">
          Catégories populaires
        </div>
         <div class="card-subtitle text-center text-grey text-h4 q-mb-xl">
          Explorez les secteurs d'activité <br>les plus dynamiques de Côte d'Ivoire
        </div>
          <div class="row q-col-gutter-xl">
            <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="flatware" size="100px" color="white" />
                </div>

                <!-- Titre -->
                <div class="category-title">
                  RESTAURANTS
                </div>

                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>

                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="local_hospital" size="100px" color="white" />
                </div>

                <!-- Titre -->
                <div class="category-title">
                  SANTE
                </div>

                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>

                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="account_balance" size="100px" color="white" />
                </div>

                <!-- Titre -->
                <div class="category-title">
                  BTP
                </div>

                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>

                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
        </div>
        <div class="row q-col-gutter-xl">
            <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="deskphone" size="100px" color="white" />
                </div>
                <!-- Titre -->
                <div class="category-title">
                  TELECOMMUNICATIONS
                </div>
                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>
                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="sports_football" size="100px" color="white" />
                </div>
                <!-- Titre -->
                <div class="category-title">
                  SPORTS
                </div>
                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>
                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-md-4">
              <q-card class="category-card">
                <q-card-section class="category-content">
                <!-- Icône -->
                <div class="category-icon">
                  <q-icon name="directions_car" size="100px" color="white" />
                </div>
                <!-- Titre -->
                <div class="category-title">
                  VOYAGES
                </div>

                <!-- Sous-titre -->
                <div class="category-subtitle">
                  <span class="category-number">3,934</span> entreprises
                </div>

                <!-- Bouton -->
                <q-btn
                  unelevated
                  class="category-btn"
                  label="Voir toutes"
                  icon-right="arrow_forward"
                />
              </q-card-section>
            </q-card>
          </div>
        </div>
        <q-card class="card-recherche">
          <div class="text-center text-black text-h2 text-bold q-mb-md">
          Rechercher par commune
        </div>
        <div class="q-pa-xl q-mb-xl rounded-borders ">

  <!-- TITRE -->
<!-- <div class="row q-col-gutter-xl">

    <div
      v-for="(colonne, index) in villesParColonnes"
      :key="index"
      class="col-6 col-md-2"
    >
      <div
        v-for="ville in colonne"
        :key="ville.id"
        class="ville-item q-mb-md"
        @click="selectedVille = ville.id"
      >
        {{ ville.commune }}
      </div>
    </div>

  </div> -->
  <div class="row q-col-gutter-xl hero-commune">

    <div
      v-for="(colonne, index) in communesParColonnes"
      :key="index"
      class="col-6 col-md-2"
    >
      <div
        v-for="commune in colonne"
        :key="commune.commune"
        class="ville-item q-mb-md"
        @click="selectionnerCommune(commune.commune)"
      >
        {{ commune.commune }}
      </div>
    </div>

  </div>
</div>
        </q-card>

</q-page>
</template>
<style scoped>
  .card-recherche{
    margin-bottom: 150px;
    margin-top: 150px;
  }
  .result-card {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
}

/* STATUS BAR */
.status-bar {
  background:#040145;
  color: white;
  padding: 10px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.favorite-btn {
  background: white;
  color: #16c784;
}

/* IMAGE */
.image-section {
  position: relative;
  height: 300px;
  background: #eef3f8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.share-btn {
  position: absolute;
  right: 12px;
  bottom: 12px;
  background: white;
}

/* BOUTONS */
.btn-action {
  min-width: 130px;
  color: red;
}

  .search-card {
  background: rgba(0, 0, 0, 0.55);
  border-radius: 20px;
}

  .ville-item {
    font-size: 16px;
    color: #5f6c7b;
    cursor: pointer;
  }
.ville-item:hover {
  color: #000;
  text-decoration: underline;
}
.ville-item {
  font-size: 25px;
  color: #5f6c7b;
  cursor: pointer;
  transition: color 0.2s ease;
}

.ville-item:hover {
  color: #bf6205;
  text-decoration: underline;
}
  /* BG orange au hover */
.custom-option:hover {
  background-color: #ff9800 !important;
  color: white;
}
/* Garde la couleur quand sélectionné */
.q-item--active.custom-option {
  background-color: #ff9800 !important;
  color: white;
}
.option-label {
  font-size: 1px;
  font-weight: 500;
}
.custom-select {
  font-size: 18px;
  color: orange;
}
.custom-select .q-field__control {
  min-height: 56px; /* défaut ≈ 40px */
}
.custom-option {
  transition: background-color 0.2s ease;
}
  .category-card {
    margin-bottom: 60px;
    height: 500px;
    /* width: 400px; */
    border-radius: 24px;
    background: #ffffff;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    position: relative;
    overflow: hidden;
  }

/* Ligne verte en haut */
.category-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
  background: #bf6205;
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

/* Icône */
.category-icon {
  width: 130px;
  height: 130px;
  background: #bf6205;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 30px rgba(189, 175, 16, 0.45);
}

/* Texte */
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
  color: #bf6205;
  font-weight: 700;
}

/* Bouton */
.category-btn {
  width: 100%;
  border-radius: 999px;
  padding: 16px 0;
  font-size: 16px;
  font-weight: 700;
  background: #bf6205;
  color: white;
  box-shadow: 0 12px 30px rgba(0, 184, 148, 0.4);
}

  .stat-label {
  font-size: 20px;
  font-weight: bold;
  color: #64748b;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-top: 40px;
}
  .hero-cardEntreprise{
    min-height: 50vh;
    margin-bottom: 20px;
    /* margin-top: 30px; */
    /* background-color:grey; */
  }
  .hero-commune{
    min-height: 20vh;
    margin-bottom: 5px;
    margin-top: 2px;
    /* background-color:grey; */
  }
  .hero-card {
  min-height: 7vh;      /* ⬅️ GRAND espace haut + bas */
  padding-top: 120px;    /* ⬅️ espace au-dessus du titre */
  padding-bottom: 120px; /* ⬅️ espace sous le bloc blanc */
}

 /* .stat-card {
  height: 320px;
  border-radius: 20px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
  background: #ffffff;
  position: relative;
  overflow: hidden;
} */


/* Hauteur personnalisée */
.custom-select .q-field__control {
  min-height: 500px; /* augmente la hauteur */
}

/* Bordure orange au focus */
.custom-select.q-field--focused .q-field__control {
  border-color: orange !important;
  box-shadow: 0 0 0 2px rgba(255,165,0,0.3); /* optionnel, halo léger */
}
.col-fixed {
  width: 300px;
  min-width: 300px;
  max-width: 300px;
}
.full-row {
  display: flex;
  align-items: stretch;
}

.bordered-strong {
  border: 2px solid #044680;
  border-radius: 12px;
}
.col-fixed {
  width: 300px;
  min-width: 300px;
  max-width: 300px;
}

.col.flex-grow-1 {
  flex-grow: 1;
}

/* .stat-card {
  min-height: 130px;
  max-height: 130px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  margin-bottom: 12px;
  padding-left: 8px;
} */

/* .stat-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 6px;
  height: 100%;
  background: linear-gradient(180deg, #8a2be2, #a855f7);
  border-radius: 4px 0 0 4px;
} */

/* .stat-card.pink::before {
  background: linear-gradient(180deg, #ff4ecb, #e73ab7);
}
.stat-card.orange::before {
  background: linear-gradient(180deg, #ffb400, #ff8800);
}
.stat-card.vert::before {
  background: linear-gradient(180deg, #068706, #068706);
}
.stat-card.rouge::before {
  background: linear-gradient(180deg, #d40404, #d40404);
}
.stat-card.noir::before {
  background: linear-gradient(180deg, #0c0e0d, #0c0e0d);
}

  .full-height {
  height: 100%;
} */
 .stat-card {
  min-height: 250px;
  max-height: 130px;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  margin-bottom: 12px;
  padding-left: 8px;
}

.stat-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 6px;
  height: 100%;
  background: linear-gradient(180deg, #8a2be2, #a855f7);
  border-radius: 4px 0 0 4px;
}

.stat-card.green::before {
  background: linear-gradient(180deg, #048004, #078e10);
}
.stat-card.blue::before {
  background: linear-gradient(180deg, #0d04ae, #0428bb);
}
.stat-card.orange::before {
  background: linear-gradient(180deg, #ffb400, #ff8800);
}
.stat-card.vert::before {
  background: linear-gradient(180deg, #068706, #068706);
}
.stat-card.rouge::before {
  background: linear-gradient(180deg, #d40404, #d40404);
}
.stat-card.noir::before {
  background: linear-gradient(180deg, #0c0e0d, #0c0e0d);
}

  .full-height {
  height: 100%;
}
</style>
<style scoped>
/* .full-row { display: flex; align-items: stretch; width: 100%; }
.col-fixed { width: 300px; min-width: 300px; max-width: 300px; display: flex; flex-direction: column; gap: 12px; }
.dashboard-col { flex: 1; display: flex; flex-direction: column; }
.stat-card { min-height: 130px; max-height: 130px; border-radius: 12px; overflow: hidden; position: relative; padding-left: 8px; margin-bottom: 12px; }
.stat-card::before { content: ""; position: absolute; left: 0; top: 0; width: 6px; height: 100%; background: linear-gradient(180deg, #8a2be2, #a855f7); border-radius: 4px 0 0 4px; }
.full-height { height: 100%; }
.bordered-strong { border: 2px solid #044680; border-radius: 12px; } */
</style>
