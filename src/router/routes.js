const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('pages/HomePage.vue') },
      {
        path: 'explore/:systemId?/:partId?',
        name: 'explore',
        component: () => import('pages/ExplorerPage.vue'),
        meta: { fullscreen: true }
      },
      { path: 'diseases', name: 'diseases', component: () => import('pages/DiseasesPage.vue') },
      { path: 'quiz', name: 'quiz', component: () => import('pages/QuizPage.vue') },
      { path: 'cards', name: 'cards', component: () => import('pages/CardsPage.vue') },
      { path: 'glossary', name: 'glossary', component: () => import('pages/GlossaryPage.vue') },
      { path: 'about', name: 'about', component: () => import('pages/AboutPage.vue') }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', name: 'notFound', component: () => import('pages/ErrorNotFound.vue') }]
  }
]

export default routes
