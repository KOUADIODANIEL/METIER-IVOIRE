// const routes = [
//   {
//     path: '/',
//     component: () => import('layouts/MainLayout.vue'),
//     children: [
//       { path: '', component: () => import('src/pages/RolesPage.vue') }
//     ]
//   },

//   // Always leave this as last one,
//   // but you can also remove it
//   {
//     path: '/:catchAll(.*)*',
//     component: () => import('pages/ErrorNotFound.vue')
//   }
// ]

// export default routes
// import { useRouter } from 'vue-router'
// const router = useRouter()

// function goToPage(pageName) {
//   router.push({ name: pageName })
// }
const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('src/pages/HomePage.vue'), name: 'accueil' },
      { path: 'villes_admin', component: () => import('src/pages/VillesPage.vue'), name: 'villes-admin' },
      { path: 'villes', component: () => import('src/pages/ToutesVillesPage.vue'), name: 'villes' },
      { path: 'professions', component: () => import('src/pages/ProfessionsPage.vue'), name: 'professions' },
      { path: 'professions-admin', component: () => import('src/pages/ProfessionsAdminPage.vue'), name: 'professions-admin' },
      { path: 'login', component: () => import('src/pages/LoginPage.vue'), name: 'login' },
      { path: 'roles', component: () => import('src/pages/RolesPage.vue'), name: 'roles' },
      { path: 'utilisateurs', component: () => import('src/pages/UtilisateursPage.vue'), name: 'utilisateurs' },
      { path: 'categories', component: () => import('src/pages/ProfessionCategorie.vue'), name: 'categories' },
      { path: 'categories-admin', component: () => import('src/pages/ProfessionCategory.vue'), name: 'categories-admin' },
      { path: 'services', component: () => import('src/pages/DemandeService.vue'), name: 'services' },
      { path: 'historiques', component: () => import('src/pages/HistoriquesPage.vue'), name: 'historiques' },
      { path: 'stats', component: () => import('pages/StatsPage.vue'), name: 'stats' },
      { path: '/profession/:id', name: 'detail-profession', component: () => import('pages/ProfessionDetail.vue') },
      // { path: '/profession/:id', name: 'detail-categorie', component: () => import('pages/CategoriesDetail.vue') },
      { path: '/ville/:id', name: 'profession-par-commune', component: () => import('pages/ProfessionParVille.vue') },
      // { path: '/commune/:id', name: 'profession-par-commune', component: () => import('pages/ProfessionParVille.vue') },
      // {  path: '/categorie/:nom_category', ame: 'profession-par-categorie', component: () => import('pages/CategoryParProfession.vue') },
      { path: '/categorie/:nom_category', name: 'profession-par-categorie', component: () => import('pages/CategoryParProfession.vue') },
      {path: '/categorie/:id', name: 'category-profession', component: () => import('pages/CategoriePage.vue') },
      { path: 'flash-admin', name: 'flash-admin', component: () => import('pages/FlashAdmin.vue') },
      { path: 'flash', name: 'flash', component: () => import('pages/FlashBar.vue') }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
    name: 'notfound'
  }
];

export default routes;

