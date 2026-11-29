import { useProgress } from '../context/ProgressContext'
import { useMediaQuery } from './useMediaQuery'

/* Tema resolvido ('light' | 'dark'), seguindo a preferência guardada ou o sistema */
export function useTheme() {
  const { state } = useProgress()
  const systemLight = useMediaQuery('(prefers-color-scheme: light)')
  return state.prefs.theme === 'system' ? (systemLight ? 'light' : 'dark') : state.prefs.theme
}
