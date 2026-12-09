import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import MainLayout, { BareLayout } from '../layouts/MainLayout'
import RouteError from '../pages/NotFound/RouteError'

const loaders = {
  Home: () => import('../pages/Home/Home'),
  Explore: () => import('../pages/Explore/Explore'),
  CourseDetails: () => import('../pages/CourseDetails/CourseDetails'),
  Tracks: () => import('../pages/Tracks/Tracks'),
  Learning: () => import('../pages/Learning/Learning'),
  Dashboard: () => import('../pages/Dashboard/Dashboard'),
  Challenges: () => import('../pages/Challenges/Challenges'),
  Challenge: () => import('../pages/Challenges/Challenge'),
  Profile: () => import('../pages/Profile/Profile'),
  NotFound: () => import('../pages/NotFound/NotFound'),
}

const Home = lazy(loaders.Home)
const Explore = lazy(loaders.Explore)
const CourseDetails = lazy(loaders.CourseDetails)
const Tracks = lazy(loaders.Tracks)
const Learning = lazy(loaders.Learning)
const Dashboard = lazy(loaders.Dashboard)
const Challenges = lazy(loaders.Challenges)
const Challenge = lazy(loaders.Challenge)
const Profile = lazy(loaders.Profile)
const NotFound = lazy(loaders.NotFound)

/* Pré-carregar as restantes páginas quando o browser estiver livre: navegação instantânea */
if (typeof window !== 'undefined') {
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200))
  window.addEventListener('load', () => idle(() => Object.values(loaders).forEach((load) => load())), { once: true })
}

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/cursos', element: <Explore /> },
      { path: '/cursos/:courseId', element: <CourseDetails /> },
      { path: '/trilhas', element: <Tracks /> },
      { path: '/painel', element: <Dashboard /> },
      { path: '/desafios', element: <Challenges /> },
      { path: '/perfil', element: <Profile /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    element: <BareLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/aprender/:courseId/:lessonId', element: <Learning /> },
      { path: '/desafios/:exerciseId', element: <Challenge /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })
