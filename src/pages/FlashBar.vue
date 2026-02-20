<template>
  <div v-if="messages.length" class="flash-bar">
    <div class="flash-label">FLASH INFOS</div>

    <q-carousel
      v-model="slide"
      animated
      infinite
      autoplay
      arrows="false"
      navigation="false"
      height="40px"
      transition-prev="slide-right"
      transition-next="slide-left"
    >
      <q-carousel-slide
        v-for="(m, i) in messages"
        :key="m.id"
        :name="i"
      >
        <div class="flash-text">
          {{ m.message }}
        </div>
      </q-carousel-slide>
    </q-carousel>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useFlashStore } from 'stores/flash'

const store = useFlashStore()
const slide = ref(0)

onMounted(() => {
  store.fetchActive()
})

const messages = computed(() => store.activeFlashes)
</script>
