<template>
  <q-page class="bg-main q-pa-md q-mt-md q-mb-md q-ml-md q-mr-md">
  <q-card class="q-pa-md bg-white text-black">
    <div class="text-h6 q-mb-md text-bold">Gestion Flash Infos et Alertes</div>
    <q-input v-model="message" type="textarea" label="Message flash" outlined />
    <q-btn label="Ajouter" color="orange" class="q-mt-lg" icon="add" @click="add" />
    <q-list bordered class="q-mt-lg">
      <q-item v-for="f in store.flashes" :key="f.id">
        <q-item-section>{{ f.message }}</q-item-section>
        <q-item-section side>
          <q-toggle
            :model-value="f.is_active"
            @update:model-value="store.toggle(f.id)"
            color="green"/>
        </q-item-section>
      </q-item>
    </q-list>
  </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useFlashStore } from 'stores/flash'

const store = useFlashStore()
const message = ref('')

onMounted(() => store.fetchAll())

const add = async () => {
  if (!message.value) return
  await store.create({ message: message.value })
  message.value = ''
}
</script>
