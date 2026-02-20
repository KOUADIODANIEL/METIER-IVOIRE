// import { defineBoot } from '#q-app/wrappers'

// // "async" is optional;
// // more info on params: https://v2.quasar.dev/quasar-cli-vite/boot-files
// export default defineBoot(async (/* { app, router, ... } */) => {
//   // something to do
// })

import { boot } from 'quasar/wrappers'
import { createPinia } from 'pinia'

const pinia = createPinia()

export default boot(({ app }) => {
  app.use(pinia)
})

export { pinia }
