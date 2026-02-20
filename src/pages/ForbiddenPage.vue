<template>
  <q-page class="flex flex-center column bg-grey-2">
    <div class="text-center">
      <q-icon name="lock" size="5rem" color="orange" />
      <div class="text-h3 q-mt-md text-bold text-orange">
        Accès Interdit
      </div>
      <div class="text-subtitle1 q-mt-sm text-grey-8">
        Vous n'êtes pas autorisé à accéder à cette page.
      </div>

      <q-btn
        label="Retour à l'accueil"
        color="primary"
        unelevated
        class="q-mt-lg"
        @click="$router.push({ name: 'professions' })"
      />
    </div>
  </q-page>
</template>

<script setup>
// Rien de spécial ici, tout est géré via router
</script>

<style scoped>
.text-orange {
  color: #ff9800;
}
</style>
