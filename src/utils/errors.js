/* Traduz erros de JavaScript em feedback compreensível para iniciantes */
export function friendlyError(error) {
  const { name = 'Erro', message = '', line } = error
  const where = line ? ` (linha ${line})` : ''

  let m
  if (name === 'Tempo esgotado' || name === 'Espaço por preencher') return { title: name, detail: message }
  if (name === 'ReferenceError' && (m = /^(\S+) is not defined/.exec(message))) {
    return { title: `\`${m[1]}\` não está definido${where}`, detail: 'Confirma se escreveste o nome corretamente e se a variável ou função foi declarada antes de ser usada.' }
  }
  if (name === 'ReferenceError' && message.startsWith('Não encontrei')) return { title: 'Função não encontrada', detail: message.replace(/`/g, '') }
  if (name === 'ReferenceError' && /before initialization/.test(message)) {
    return { title: `Variável usada antes de ser declarada${where}`, detail: 'Com let e const, só podes usar a variável depois da linha onde a declaras.' }
  }
  if (name === 'TypeError' && (m = /(\S+) is not a function/.exec(message))) {
    return { title: `\`${m[1]}\` não é uma função${where}`, detail: 'Estás a chamar com () algo que não é uma função. Verifica o nome do método e o tipo do valor.' }
  }
  if (name === 'TypeError' && /Cannot read propert(y|ies) of (undefined|null)/.test(message)) {
    return { title: `Leitura de propriedade em undefined${where}`, detail: 'Estás a aceder a .algo num valor que é undefined ou null. Confirma índices de arrays e nomes de propriedades.' }
  }
  if (name === 'TypeError' && /Assignment to constant/.test(message)) {
    return { title: `Reatribuição de uma const${where}`, detail: 'Uma variável declarada com const não pode receber outro valor. Usa let se precisares de a alterar.' }
  }
  if (name === 'SyntaxError') {
    return { title: `Erro de sintaxe${where}`, detail: `O código não pôde ser lido: ${message}. Procura parênteses, chavetas ou aspas por fechar.` }
  }
  if (name === 'RangeError' && /call stack/.test(message)) {
    return { title: 'Recursão sem fim', detail: 'Uma função está a chamar-se a si própria sem parar. Confirma o caso base.' }
  }
  return { title: `${name}${where}`, detail: message }
}
