// import { defineRouter } from '#q-app/wrappers'
// import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
// import routes from './routes'

// /*
//  * If not building with SSR mode, you can
//  * directly export the Router instantiation;
//  *
//  * The function below can be async too; either use
//  * async/await or return a Promise which resolves
//  * with the Router instance.
//  */

// export default defineRouter(function (/* { store, ssrContext } */) {
//   const createHistory = process.env.SERVER
//     ? createMemoryHistory
//     : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

//   const Router = createRouter({
//     scrollBehavior: () => ({ left: 0, top: 0 }),
//     routes,

//     // Leave this as is and make changes in quasar.conf.js instead!
//     // quasar.conf.js -> build -> vueRouterMode
//     // quasar.conf.js -> build -> publicPath
//     history: createHistory(process.env.VUE_ROUTER_BASE)
//   })

//   return Router
// })

// import { route } from 'quasar/wrappers'
// import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
// import routes from './routes'
// import { useUtilisateurStore } from 'src/stores/user'

// export default route(function( /* { store, ssrContext } */ ) {
//     const createHistory = process.env.SERVER ?
//         createMemoryHistory :
//         (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

//     const Router = createRouter({
//         scrollBehavior: () => ({ left: 0, top: 0 }),
//         routes,
//         history: createHistory(process.env.VUE_ROUTER_BASE)
//     })

//     Router.beforeEach((to, from, next) => {
//   const store = useUtilisateurStore();

//   const pagesProtegees = ["utilisateurs", "roles", "categories"];

//   // 1️⃣ Interdiction NON connecté
//   if (!store.isAuthenticated && pagesProtegees.includes(to.name)) {
//     return next({
//       name: "login",
//       query: { next: to.fullPath }
//     });
//   }

//   // 2️⃣ Déjà connecté → empêcher d’aller au login
//   if (to.name === "login" && store.isAuthenticated) {
//     return next({ name: "professions" });
//   }

//   next();
// });


//     return Router
// })

// import { defineRouter } from '#q-app/wrappers'
// import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
// import routes from './routes'

// /*
//  * If not building with SSR mode, you can
//  * directly export the Router instantiation;
//  *
//  * The function below can be async too; either use
//  * async/await or return a Promise which resolves
//  * with the Router instance.
//  */

// export default defineRouter(function (/* { store, ssrContext } */) {
//   const createHistory = process.env.SERVER
//     ? createMemoryHistory
//     : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

//   const Router = createRouter({
//     scrollBehavior: () => ({ left: 0, top: 0 }),
//     routes,

//     // Leave this as is and make changes in quasar.conf.js instead!
//     // quasar.conf.js -> build -> vueRouterMode
//     // quasar.conf.js -> build -> publicPath
//     history: createHistory(process.env.VUE_ROUTER_BASE)
//   })

//   return Router
// })


// index.js
import { route } from 'quasar/wrappers'
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useUtilisateurStore } from 'src/stores/user'
import { Notify } from 'quasar'

export default route(function () {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : (process.env.VUE_ROUTER_MODE === 'history'
        ? createWebHistory
        : createWebHashHistory)

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE)
  })
  Router.beforeEach((to, from, next) => {
    const store = useUtilisateurStore();
    const pagesProtegees = ["utilisateurs", "roles",];
    // Utilisateur NON connecté
    if (!store.isAuthenticated && pagesProtegees.includes(to.name)) {

      Notify.create({
        message: "⚠️ Vous n'êtes pas autorisé à accéder à cette page. Veuillez vous connecter.",
        color: "negative",
        icon: "lock",
        position: "top",
        timeout: 2000
      });
      return next({
        name: "professions",
        query: { next: to.fullPath }
      });
    }
    // Déjà connecté → on bloque l’accès au login
    if (to.name === "login" && store.isAuthenticated) {
      return next({ name: "professions" });
    }
    next();
  });
  return Router
})


















