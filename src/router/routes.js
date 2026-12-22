const routes = [
  {
    path: '/login',
    component: () => import('../layouts/LoginLayout.vue'),
    children: [
      { path: '', name: 'login', component: () => import('../pages/LoginPage.vue') },
    ],
  },
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/IndexPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'students',
        name: 'students',
        component: () => import('../pages/StudentsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'students/:id',
        name: 'student',
        component: () => import('../pages/StudentPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('../pages/AboutPage.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue'),
  },
]

export default routes
