
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, } from 'vue-router'
import { api } from 'boot/axios'
import { useProfessionStore } from 'src/stores/profession'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const professionStore = useProfessionStore()
const route = useRoute()
const profession = ref({})
const categories = ref([])

onMounted(async () => {
  $q.loading.show()
  await professionStore.getAll()
  categories.value = professionStore.categories
  $q.loading.hide()

})

onMounted(async () => {
  const { data } = await api.get(`/professions/${route.params.id}/`)
  profession.value = data
})

const getCommuneName = (id) => {
  if (!id || !categories.value.length) return '...'
  const found = categories.value.find(v => Number(v.id) === Number(id))
  return found ? found.commune : 'Inconnu'
}

</script>
<template>
  <q-page class="bg-main q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
<!-- <q-page class="bg-proj q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md"> -->
  <div class="q-pa-xl" v-if="profession">
     <div class="container q-pa-xl">
      <!-- Fil d’Ariane -->
      <div class="breadcrumb text-white q-mb-xl">
        <!-- Accueil  ›  Entreprises  ›  {{ profession.specialite }}  ›  <b>{{ profession.metier }}</b> -->
      </div>

      <div class="row q-col-gutter-xl items-start">

        <!-- COLONNE GAUCHE -->
        <div class="col-12 col-md-8">

          <div class="title-row q-mb-lg">
            <q-icon name="business" color="white" size="42px" class="q-mr-md icon-bg"/>
            <div>
              <div class="title-main text-white">{{ profession.metier }}</div>
              <q-icon name="category" color="yellow" size="24px" class="q-mr-sm"/>
              <div class="subtitle">{{ profession.specialite }}</div>
            </div>
          </div>

          <div class="badges q-mb-lg">
            <span class="badge yellow"><q-icon name="location_on"/> Abidjan</span>
            <span class="badge green"><q-icon name="check_circle"/> Vérifié</span>
            <span class="badge blue"><q-icon name="visibility"/> 72 vues</span>
          </div>

          <div class="address q-mb-lg">
            <q-icon name="pin_drop" color="orange" size="24px" class="q-mr-sm"/>
            <!-- {{ getCommuneName(profession.commune) }}, -->
            {{ getCommuneName(profession.commune) }} -
            {{ profession.localisation }}
          </div>

          <div class="description">
            {{ profession.biographie }}
          </div>
        </div>

        <!-- COLONNE DROITE (Contact) -->
        <div class="col-12 col-md-4">
          <q-card class="contact-card">

            <div class="contact-title">Contactez-nous</div>
            <div class="contact-sub">Prenez contact directement</div>

            <q-btn class="contact-btn green">
              <q-icon name="call"/>  {{ profession.telephone }}
            </q-btn>

            <q-btn class="contact-btn green">
              <q-icon name="whatsapp"/> WhatsApp
            </q-btn>

            <q-btn class="contact-btn purple">
              <q-icon name="mail"/>  {{ profession.email }}
            </q-btn>

            <q-btn class="contact-btn light">
              <q-icon name="public"/> {{ profession.site_web }}
            </q-btn>
          </q-card>
        </div>
      </div>
    </div>
  </div>


  </q-page>
  <!-- SECTION INFORMATIONS -->
<div class="info-section row q-col-gutter-xl q-mt-xl">
  <!-- À PROPOS -->
  <div class="col-12 col-md-8">
    <q-card class="info-card">
      <div class="info-header">
        <q-icon name="info" color="blue" size="40px" />
        <span>À propos</span>
      </div>
      <div class="info-content">
        <p>
          <b class="text-h3 text-bold">&backcong;
            {{ profession.nom_entreprise }}</b><br/>
            {{ profession.biographie }}
        </p>

        <!-- <p class="q-mt-md"><b>Nos principaux services :</b></p> -->

        <!-- <ol>
          <li><b>GREN ECO PLUS</b><br/>
            Service spécialisé dans le <b>nettoyage, l'entretien et l’aménagement</b>
            des espaces agricoles et verts.
          </li>

          <li class="q-mt-sm">
            <b>TIBA</b><br/>
            Une application de prestation de services reliant agriculteurs,
            prestataires et particuliers pour des interventions rapides.
          </li>

          <li class="q-mt-sm">
            <b>Accompagnement Agricole</b><br/>
            Programme personnalisé de la mise en culture à la commercialisation.
          </li>

          <li class="q-mt-sm">
            <b>Formation en Agriculture</b><br/>
            Formations pratiques et théoriques dans divers domaines agricoles.
          </li>
        </ol> -->

        <!-- BANNIÈRE -->


      </div>
    </q-card>
  </div>

  <!-- COLONNE DROITE -->
  <div class="col-12 col-md-4">

    <!-- CONTACT -->
    <q-card class="side-card q-mb-lg">
      <div class="side-header">
        <!-- <q-icon name="call" /> -->
        <span>Contacts</span>
      </div>

      <div class="side-item green">
        <q-icon name="call" size="25px"/>
        <span>{{profession.telephone}}</span>
      </div>
      <div class="side-item purple">
        <q-icon name="mail" size="25px"/>
        <span>{{profession.email}}</span>
      </div>
      <div class="side-item orange">
        <q-icon name="place" size="25px"/>
                <span>{{profession.localisation}}</span>

      </div>
    </q-card>

    <!-- HORAIRES -->
    <!-- <q-card class="side-card">
      <div class="side-header">
        <q-icon name="schedule" />
        <span>Horaires</span>
      </div>

      <div class="time-row" v-for="h in horaires" :key="h.jour" :class="{ active: h.jour === 'Vendredi' }">
        <span>{{ h.jour }}</span>
        <span>{{ h.heure }}</span>
      </div>
    </q-card> -->

  </div>
</div>

</template>
<style scoped>
.bg-main {
  min-height: 100vh;
  background: linear-gradient(135deg, #055d97, #101139);
}

.container {
  max-width: 1300px;
  margin: auto;
}

.breadcrumb {
  opacity: 0.9;
}

.title-row {
  display: flex;
  align-items: center;
}

.icon-bg {
  background: rgba(255,255,255,0.15);
  padding: 14px;
  border-radius: 12px;
}

.title-main {
  font-size: 48px;
  font-weight: 800;
  color: #111;
}

.subtitle {
  color: #e0e0e0;
  font-size: 22px;
}

.badges {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.badge {
  padding: 8px 14px;
  border-radius: 999px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.yellow { background: #ffd54f; color: #000 }
.green { background: #2ecc71; color: white }
.blue { background: #3498db; color: white }

.address {
  font-size: 18px;
  color: #f0f0f0;
}

.description {
  color: #eaeaea;
  line-height: 1.7;
  font-size: 20px;
  max-width: 700px;
}

.contact-card {
  background: rgba(255,255,255,0.18);
  border-radius: 20px;
  padding: 32px;
  backdrop-filter: blur(10px);
}

.contact-title {
  font-size: 28px;
  color: white;
  font-weight: 700;
}

.contact-sub {
  color: #e0e0e0;
  margin-bottom: 24px;
}

.contact-btn {
  width: 100%;
  margin-bottom: 14px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 600;
  padding: 14px 0;
}

.contact-btn.green { background: #2ecc71; color: white }
.contact-btn.purple { background: #9b59b6; color: white }
.contact-btn.light { background: rgba(255,255,255,0.3); color: white }
</style>




<style scoped>
  .info-section { max-width: 1300px; margin: auto; }

.info-card, .side-card {
  border-radius: 20px;
  padding: 24px;
  background: white;
  box-shadow: 0 10px 25px rgba(0,0,0,0.05);
}

.info-header, .side-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 16px;
}

.info-content p, .info-content li {
  line-height: 1.7;
  color: #444;
  font-size: 18px;
  margin-bottom: 12px;
}

.chat-banner {
  background: linear-gradient(135deg, #2c2f36, #121418);
  border-radius: 14px;
  padding: 20px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-title { font-size: 22px; font-weight: 700; }
.chat-sub { font-size: 13px; opacity: .8; }

.side-item {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  margin-bottom: 10px;
  font-weight: 600;
}

.side-item.green { background: #e9f9f1; color: #1a7f4c; }
.side-item.purple { background: #f1e9fb; color: #6a3bb8; }
.side-item.orange { background: #fff2e8; color: #d35400; }

.time-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 6px;
  font-weight: 600;
}

.time-row.active {
  background: #e9f9f1;
  color: #1a7f4c;
}

.telep {
  width: 130% !important;
  border-radius: 10px !important;
  height: 60px !important;
}
.rounded-20px {
  border-radius: 20px !important;
}

.shadow-4 {
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  background-color: rgb(124, 184, 232);
}

.text-caption {
  font-size: 0.75rem !important;
  line-height: 1.2;
}

.q-btn {
  text-transform: none !important;
  font-weight: 600 !important;
}



.header-blue {
  background: linear-gradient(135deg, #774606 0%, #3d91f5 100%);
  border-radius: 20px 20px 0 0;
}

.detail-card {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,123,255,0.2);
  transition: transform 0.3s;
  background-color: #c6d6e8;
  height: 1000px;
}

.card-recherche {
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,123,255,0.2);
  transition: transform 0.3s;
}

.card-recherche:hover {
  transform: translateY(-5px);
}

.btn-action {
  border-radius: 25px !important;
  text-transform: none !important;
  font-weight: 600;
}

</style>
