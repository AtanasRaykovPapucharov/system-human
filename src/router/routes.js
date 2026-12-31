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
      { path: 'er', name: 'er', component: () => import('pages/ErPage.vue') },
      { path: 'career', name: 'career', component: () => import('pages/CareerPage.vue') },
      { path: 'imaging', name: 'imaging', component: () => import('pages/ImagingPage.vue') },
      { path: 'lab', name: 'lab', component: () => import('pages/lab/LabHubPage.vue') },
      { path: 'lab/basics', name: 'lab-basics', component: () => import('pages/lab/DoseBasicsLab.vue') },
      { path: 'lab/phantom', name: 'lab-phantom', component: () => import('pages/lab/PhantomLab.vue') },
      { path: 'lab/radiation', name: 'lab-radiation', component: () => import('pages/lab/RadiationLab.vue') },
      { path: 'lab/linac', name: 'lab-linac', component: () => import('pages/lab/LinacLab.vue') },
      { path: 'lab/ct', name: 'lab-ct', component: () => import('pages/lab/CtLab.vue') },
      { path: 'lab/mri', name: 'lab-mri', component: () => import('pages/lab/MriLab.vue') },
      { path: 'lab/mammo', name: 'lab-mammo', component: () => import('pages/lab/MammoLab.vue') },
      { path: 'lab/pet', name: 'lab-pet', component: () => import('pages/lab/PetLab.vue') },
      { path: 'cards', name: 'cards', component: () => import('pages/CardsPage.vue') },
      { path: 'pharma', name: 'pharma', component: () => import('pages/PharmaPage.vue') },
      { path: 'hormones', name: 'hormones', component: () => import('pages/HormonesPage.vue') },
      { path: 'peptides', name: 'peptides', component: () => import('pages/PeptidesPage.vue') },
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
