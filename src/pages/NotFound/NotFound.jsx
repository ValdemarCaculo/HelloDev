import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '../../components/ui'
import CodeBlock from '../../components/playground/CodeBlock'
import styles from './NotFound.module.css'

export default function NotFound({ title = 'Esta página não existe', text = 'O endereço pode estar incompleto ou a página pode ter mudado de sítio.' }) {
  return (
    <section className={`wrap ${styles.page}`}>
      <div className={styles.copy}>
        <span className="label">Erro 404</span>
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        <div className={styles.actions}>
          <Button to="/cursos" variant="primary" icon={Compass}>
            Explorar cursos
          </Button>
          <Button to="/" variant="ghost" icon={ArrowLeft}>
            Voltar ao início
          </Button>
        </div>
      </div>
      <CodeBlock lang="javascript" title="router.js" copy={false} code={"const pagina = rotas.find((r) => r.caminho === location)\n\nif (!pagina) {\n  // estás aqui\n  return mostrar404()\n}"} />
    </section>
  )
}
