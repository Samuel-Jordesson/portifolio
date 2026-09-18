// Edite aqui o conteúdo do site.

export const avatar = '/logo.png'

export const intro =
  'Sou Engenheiro de Software e desenvolvedor de soluções digitais. Conheça abaixo alguns dos projetos que desenvolvi e empresas com as quais trabalhei.'

/*
  PROJETOS E POSTS DE EXEMPLO
  Os de verdade ficam no banco MySQL (tabelas `projects` e `posts`, ver db/schema.sql).
  Esta lista só é usada:
    - pelo `npm run db:setup`, pra preencher o banco vazio na primeira vez;
    - pelo site, quando a API não responde (ex: rodando só `npm run dev`).

  - slug: o endereço da página (ex: 'meu-app' → /projetos/meu-app). Sem espaço nem acento.
  - image: URL ou caminho em public/ (ex: '/projetos/meu-app.png'). Vazio = card cinza.
  - content: o texto da página. Aceita:
      parágrafos (separados por uma linha em branco)
      ## Título
      - item de lista
      ![descrição](/caminho/da/imagem.png)
*/

export const projects = [
  {
    slug: 'projeto-1',
    title: 'Projeto 1',
    summary: 'Resumo do projeto falando alguma coisa pra enfatizar.',
    year: '2026',
    tags: ['React', 'Node.js'],
    image: '',
    site: '', // link do projeto no ar (opcional)
    repo: '', // link do código (opcional)
    content: `Conte aqui sobre o projeto: qual era o problema, o que você construiu e qual foi o resultado.

## O desafio
Explique o contexto e o que precisava ser resolvido.

## A solução
- O que foi feito
- Tecnologias usadas
- Decisões importantes

## Resultado
Números, aprendizados ou o que mudou pro cliente.`,
  },
  {
    slug: 'projeto-2',
    title: 'Projeto 2',
    summary: 'Resumo do projeto falando alguma coisa pra enfatizar.',
    year: '2025',
    tags: ['Go', 'PostgreSQL'],
    image: '',
    site: '',
    repo: '',
    content: 'Conte aqui sobre o projeto.',
  },
  {
    slug: 'projeto-3',
    title: 'Projeto 3',
    summary: 'Resumo do projeto falando alguma coisa pra enfatizar.',
    year: '2025',
    tags: ['UI/UX'],
    image: '',
    site: '',
    repo: '',
    content: 'Conte aqui sobre o projeto.',
  },
  {
    slug: 'projeto-4',
    title: 'Projeto 4',
    summary: 'Resumo do projeto falando alguma coisa pra enfatizar.',
    year: '2024',
    tags: ['Python'],
    image: '',
    site: '',
    repo: '',
    content: 'Conte aqui sobre o projeto.',
  },
]

export const posts = [
  {
    slug: 'primeiro-post',
    title: 'Título do primeiro post',
    summary: 'Resumo do post falando alguma coisa pra enfatizar.',
    date: '10/02/2026',
    image: '',
    content: `Escreva aqui o texto do post.

## Um subtítulo
Mais um parágrafo de texto.

- Um item
- Outro item`,
  },
  {
    slug: 'segundo-post',
    title: 'Título do segundo post',
    summary: 'Resumo do post falando alguma coisa pra enfatizar.',
    date: '02/02/2026',
    image: '',
    content: 'Escreva aqui o texto do post.',
  },
  {
    slug: 'terceiro-post',
    title: 'Título do terceiro post',
    summary: 'Resumo do post falando alguma coisa pra enfatizar.',
    date: '20/01/2026',
    image: '',
    content: 'Escreva aqui o texto do post.',
  },
]

export const about = {
  bio: 'Samuel Jordesson, 23 anos, Engenheiro de Software, com 3 anos de experiência em desenvolvimento de software e mais de 6 anos com Web Design.',
  // value = texto; tech = logos (nomes disponíveis em src/TechIcon.jsx)
  items: [
    { label: 'Formação', value: 'Engenharia de Software' },
    { label: 'Stack', tech: ['Node.js', 'Go', 'C', 'Python', 'JavaScript'] },
    { label: 'Frameworks', tech: ['React', 'Express', 'Prisma'] },
    { label: 'Banco de dados', value: 'MySQL, PostgreSQL, MongoDB, Supabase' },
    { label: 'Design', value: 'UI/UX para sites e sistemas' },
  ],
}

// icon: instagram | github | linkedin | email
export const links = [
  { icon: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/samuel_jordesson/' },
  { icon: 'github', label: 'GitHub', url: 'https://github.com/Samuel-Jordesson' },
  { icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/samuel-jordesson/' },
  { icon: 'email', label: 'E-mail', url: 'mailto:samueljordesson77@gmail.com' },
]
