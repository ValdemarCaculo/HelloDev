import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '../../components/ui'
import CodeBlock from '../../components/playground/CodeBlock'
import DecryptedText from '../../components/reactbits/DecryptedText'

export default function NotFound({ title = 'Esta página não existe', text = 'O endereço pode estar incompleto ou a página pode ter mudado de sítio.' }) {
  return (
    <section className="wrap grid min-h-[70svh] items-center gap-12 py-20 lg:grid-cols-2">
      <div className="grid content-start gap-4">
        <span className="eyebrow text-destructive!">
          <DecryptedText text="Erro 404" animateOn="view" speed={60} characters="0123456789#!?" />
        </span>
        <h1 className="text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)] leading-tight">{title}</h1>
        <p className="max-w-[46ch] text-lg text-muted-foreground">{text}</p>
        <div className="mt-4 flex flex-wrap gap-2">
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
