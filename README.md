# TaskFlow

Aplicação web de gerenciamento de tarefas desenvolvida com HTML, CSS e JavaScript puro.

## Objetivo

O TaskFlow permite organizar atividades, definir prioridades, acompanhar status e visualizar indicadores simples de produtividade.

## Funcionalidades

- Cadastro, edição e exclusão de tarefas (CRUD)
- Prioridades baixa, média e alta
- Status pendente, em andamento e concluída
- Busca por título ou descrição
- Filtro por prioridade e visualização por status/data
- Indicadores de tarefas
- Persistência com LocalStorage
- Layout responsivo

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6+)
- LocalStorage

## Como executar

1. Clone ou baixe este repositório.
2. Abra a pasta do projeto no VS Code.
3. Abra `index.html` no navegador (ou utilize a extensão Live Server).

Não é necessário instalar dependências.

## Estrutura

```text
taskflow/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── README.md
└── .gitignore
```

## Armazenamento

As tarefas são armazenadas localmente no navegador usando a chave `taskflow.tasks`. Limpar os dados do navegador pode apagar as tarefas salvas.

## Próximas melhorias

- Ordenação por prazo e prioridade
- Confirmação de exclusão em modal próprio
- Testes automatizados
- Exportação de tarefas
- Autenticação e sincronização em servidor

## Créditos e transparência

Projeto original desenvolvido para fins de estudo e portfólio, com assistência de IA no planejamento, implementação inicial e revisão. As alterações, testes e extensões realizados durante o aprendizado devem ser documentados pelo responsável pelo repositório.
