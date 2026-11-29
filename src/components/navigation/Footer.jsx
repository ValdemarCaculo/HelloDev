import { Link } from 'react-router-dom'
import Logo from './Logo'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo />
          <p className="muted">Uma plataforma para aprender programação a escrever código. Esta versão funciona inteiramente no teu browser: o progresso fica guardado neste dispositivo.</p>
        </div>
        <nav aria-label="Aprender" className={styles.col}>
          <span className="label">Aprender</span>
          <Link to="/cursos">Cursos</Link>
          <Link to="/trilhas">Trilhas</Link>
          <Link to="/desafios">Desafios</Link>
        </nav>
        <nav aria-label="Conta" className={styles.col}>
          <span className="label">O teu espaço</span>
          <Link to="/painel">Painel</Link>
          <Link to="/perfil">Perfil e preferências</Link>
        </nav>
        <div className={styles.col}>
          <span className="label">Fontes abertas</span>
          <a href="https://github.com/gustavoguanabara" target="_blank" rel="noreferrer noopener">
            Curso em Vídeo
          </a>
          <a href="https://loiane.com/courses/" target="_blank" rel="noreferrer noopener">
            Loiane Groner
          </a>
          <a href="https://developer.mozilla.org/pt-BR/" target="_blank" rel="noreferrer noopener">
            MDN Web Docs
          </a>
        </div>
      </div>
      <div className={`wrap ${styles.bottom}`}>
        <span>Conteúdos de terceiros pertencem aos respetivos autores e estão sempre identificados com ligação para a fonte original.</span>
        <span className={styles.mono}>v0.1 · frontend-only</span>
      </div>
    </footer>
  )
}
