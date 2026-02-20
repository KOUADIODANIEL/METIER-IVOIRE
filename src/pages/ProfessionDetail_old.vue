<template>
  <q-page class="bg-grey-1">
    <div class="q-pa-md">
      <q-card class="detail-card bg-white max-w-6xl m-auto">
        <!-- Header bleu comme image -->
        <div class="header-blue q-py-lg q-px-xl text-white text-center">
          <div class="text-h4 text-bold">
            <q-icon name="business" class="btn-action" size="40px"/>
            ADJOUMANI METIERS
            <!-- {{ profession.metier }} -->
          </div>
          <div class="text-h6">{{ profession.specialite }}</div>
          <!-- <q-icon name="business" size="32px" class="q-mr-sm" /> -->
        </div>

        <!-- Contenu détails -->
         <div class="row q-col-gutter-lg q-pa-xl q-pb-none q-px-xl text-grey-7 text-bold q-mt-xl">
  <q-card class="q-pa-xl shadow-4 rounded-20px">
    <q-card-section class="q-py-xl">

      <!-- Coordonnées exactement comme l'image -->
      <div class="row q-gutter-lg q-mb-2xl">
        <!-- <div class="col-12 text-h6 text-bold text-green q-mb-sm">
          <strong class="text-white tex-center">Contactez-nous </strong><br>Prenez contact directement
        </div> -->
        <div class="col-6 text-center">
          <q-btn class="text-h6 text-bold telep text-white bg-green q-mb-sm q-mr-sm q-mt-sm">
            <q-icon name="phone"></q-icon>+225 07 08 23 45 04
          </q-btn>
        </div>
        <div class="col-6 text-center">
          <div class="text-h6 text-bold text-green q-mb-sm">
            <q-icon name="whatsapp" size="24px" class="q-mr-xs" />
            WhatsApp
          </div>
          <div class="text-grey-7 text-caption text-bold">Message</div>
        </div>
      </div>

      <!-- Localisation (gardée de votre code) -->
      <div class="row q-gutter-md q-mb-xl">
        <div class="col-12">
          <div class="row items-center">
            <q-icon name="location_on" size="32px" color="grey-7" class="q-mr-sm" />
            <div class="text-grey-7 text-body1">{{ profession.localisation }}</div>
          </div>
        </div>
      </div>

      <!-- Boutons footer adaptés à l'image -->
      <div class="row q-gutter-md justify-center">
        <q-btn
          icon="mail"
          color="blue"
          round
          unelevated
          size="sm"
          class="text-weight-bold"
        />
        <q-btn
          label="Site web"
          color="purple"
          rounded
          unelevated
          class="text-weight-bold q-px-lg"
        />
      </div>

    </q-card-section>
  </q-card>
</div>



      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, } from 'vue-router'

const route = useRoute()
const profession = ref({})

onMounted(async () => {
  const { id } = route.params  // Utilisé immédiatement
  if (id) {
    // Récupérez vos données (exemple avec store ou API)
    // profession.value = await store.fetchProfession(id)
    console.log('Chargement profession:', id)  // Debug temporaire
  }
})
</script>



<style scoped>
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
