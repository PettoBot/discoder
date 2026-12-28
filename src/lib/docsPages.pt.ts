import type { DocPageDef } from './docsTypes';

export const DOC_PAGES_PT: DocPageDef[] = [
  {
    id: 'getting-started',
    group: 'start',
    icon: 'bolt',
    title: 'Primeiros passos',
    summary: 'Envie sua primeira mensagem no Discord em cinco passos e conheça toda a estrutura do Discoder.',
    blocks: [
      { type: 'p', text: 'Discoder é um estúdio visual gratuito e open-source do Petto (petto.sbs) para criar mensagens de Components V2, Embeds clássicos, ícones de cargo, badges animados, profile kits e gráficos em camadas. Tudo roda direto no navegador, sem login e sem banco de dados.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Espaço de trabalho Components V2 no Discoder', caption: 'O editor do Discoder em /app/editor#components com barra lateral recolhível, árvore de componentes, preview fiel ao Discord e propriedades.' },
      { type: 'h2', id: 'first-message', text: 'Sua primeira mensagem em cinco passos' },
      {
        type: 'steps',
        items: [
          'Abra /app/editor#components para layouts modernos de Components V2 ou /app/editor#embed para embeds clássicos.',
          'Escolha Webhook (mais rápido, sem bot) ou Bot Token no topo do painel esquerdo.',
          'Cole a URL do seu Webhook do Discord, ou informe seu Bot Token e Channel ID de destino.',
          'Edite os blocos na árvore ou nos cartões, arraste imagens/arquivos locais e confira o preview ao vivo.',
          'Clique em Enviar (ou Ctrl + Enter) para publicar diretamente no seu canal do Discord.',
        ],
      },
      { type: 'cta', label: 'Abrir editor Components V2', href: '/app/editor#components', note: 'Já abre com um exemplo usando quase todos os blocos.' },
      { type: 'h2', id: 'routes', text: 'Todas as rotas do Discoder' },
      {
        type: 'table',
        headers: ['Rota', 'O que abre'],
        rows: [
          ['/app/editor#components', 'Construtor visual de Components V2'],
          ['/app/editor#embed', 'Embed Builder clássico com botões Link'],
          ['/app/editor#tools', 'Visão geral das 11 ferramentas e utilitários'],
          ['/app/editor#tools/icon-maker', 'Ícones de Cargo e Emojis (553 ícones)'],
          ['/app/editor#tools/badges', 'Badges Animados (ZIP GIF/PNG)'],
          ['/app/editor#tools/profile-kit', 'Profile Kit Animado (anel + banner)'],
          ['/app/editor#tools/studio', 'Discoder Photo Studio (editor multicamadas)'],
          ['/app/editor#tools/server-kit', 'Ícone do Servidor e Banner 960x540'],
          ['/app/editor#tools/emoji-splitter', 'Cortador de Emojis em grades'],
          ['/app/editor#tools/colored-text', 'Gerador de texto colorido ANSI'],
          ['/app/editor#tools/embed-links', 'Embed Links com preview OpenGraph'],
          ['/app/editor#tools/webhook-info', 'Inspetor de URL de Webhook'],
          ['/app/editor#tools/timestamps', 'Gerador de Timestamps dinâmicos'],
          ['/app/editor#tools/snowflake', 'Decodificador e codificador Snowflake'],
          ['/docs', 'Este portal de documentação'],
        ],
      },
      { type: 'h2', id: 'shortcuts', text: 'Atalhos de teclado' },
      {
        type: 'table',
        headers: ['Atalho', 'Ação', 'Onde'],
        rows: [
          ['Ctrl + Enter', 'Enviar mensagem ao Discord', 'Components V2 e Embed Builder'],
          ['Ctrl + S', 'Exportar payload JSON atual', 'Components V2 e Embed Builder'],
          ['Ctrl + Z / Ctrl + Y', 'Desfazer / Refazer alteração de camada', 'Discoder Photo Studio'],
          ['Ctrl + D', 'Duplicar camada selecionada', 'Discoder Photo Studio'],
          ['Setas', 'Mover levemente a camada selecionada', 'Discoder Photo Studio'],
          ['Delete', 'Excluir camada selecionada', 'Discoder Photo Studio'],
          ['Ctrl + K', 'Focar na busca da documentação', '/docs'],
        ],
      },
      { type: 'callout', tone: 'green', title: 'Privacidade local', body: 'Tokens de bot, URLs de webhooks, rascunhos, templates e histórico ficam apenas no localStorage do seu navegador. As rotas /api/ apenas encaminham a requisição ao Discord.' },
    ],
  },
  {
    id: 'send-modes',
    group: 'guides',
    icon: 'compass',
    title: 'Webhook ou Bot Token?',
    summary: 'Compare os recursos lado a lado para escolher o modo ideal.',
    blocks: [
      { type: 'h2', id: 'comparison', text: 'O que cada modo pode fazer' },
      {
        type: 'table',
        headers: ['Recurso', 'Webhook', 'Bot Token'],
        rows: [
          ['Embeds clássicos (até 10)', 'Sim', 'Sim'],
          ['Components V2 (Container, Section, Gallery, File)', 'Sim (with_components=true)', 'Sim'],
          ['Botões Link (estilo 5)', 'Sim', 'Sim'],
          ['Botões interativos (estilos 1-4)', 'Não (limite do Discord)', 'Sim'],
          ['Select Menus (String, User, Role, Channel)', 'Não (limite do Discord)', 'Sim'],
          ['Nome e avatar custom por mensagem', 'Sim', 'Não (usa perfil do bot)'],
          ['Enviar para tópicos (Threads)', 'Sim (Thread ID)', 'Sim (Thread ID)'],
          ['Responder mensagem existente', 'Não', 'Sim (Reply To ID)'],
          ['Editar mensagem existente', 'Sim (somente o mesmo webhook)', 'Sim (mensagens do próprio bot)'],
          ['Precisa convidar bot ao servidor', 'Não', 'Sim'],
        ],
      },
      { type: 'h2', id: 'which-one', text: 'Qual usar?' },
      {
        type: 'list',
        items: [
          'Use Webhook para anúncios, regras, boas-vindas, notas de atualização, embeds, galerias e botões de link. É mais seguro porque dá acesso a apenas um canal.',
          'Use Bot Token (ou Petto em petto.sbs) quando precisar de respostas nativas, botões interativos, select menus, cargos ou automações.',
        ],
      },
      { type: 'callout', tone: 'amber', title: 'Precisa de botões interativos sem hospedar um bot?', body: 'Clique em Petto na barra lateral para enviar sua mensagem direto para petto.sbs/dash/import, onde o Petto gerencia cargos, respostas e automação.' },
    ],
  },
  {
    id: 'webhooks',
    group: 'guides',
    icon: 'link',
    title: 'Enviar mensagens com Webhooks',
    summary: 'Crie um webhook no Discord, personalize nome/avatar, salve favoritos e evite limitações.',
    blocks: [
      { type: 'h2', id: 'create-webhook', text: 'Criar um webhook no Discord' },
      {
        type: 'steps',
        items: [
          'Abra as configurações do servidor ou clique com o botão direito no canal e escolha Editar canal.',
          'Vá em Integrações -> Webhooks -> Novo Webhook.',
          'Escolha o canal, defina nome e avatar se quiser e clique em Copiar URL do Webhook.',
          'Cole essa URL no campo Webhook no Discoder.',
        ],
      },
      { type: 'h2', id: 'branding', text: 'Personalizar nome e avatar' },
      { type: 'p', text: 'O Discoder permite sobrescrever o nome e o avatar do webhook por mensagem no botão de aparência. Sem avatar customizado, o preview usa ícones padrão de bot do Discord.' },
      { type: 'h2', id: 'saved-webhooks', text: 'Webhooks favoritos salvos' },
      { type: 'p', text: 'Salve webhooks usados com frequência localmente com um apelido para trocar de canal com um clique.' },
      { type: 'h2', id: 'inspect-webhook', text: 'Inspecionar uma URL de webhook' },
      { type: 'p', text: 'Use /app/editor#tools/webhook-info para ver nome, avatar, tipo, ID do canal e do servidor via POST /api/webhook-info.' },
      { type: 'cta', label: 'Abrir Webhook Info', href: '/app/editor#tools/webhook-info' },
      { type: 'h2', id: 'limits', text: 'O que webhooks podem ou não fazer' },
      {
        type: 'list',
        items: [
          'Um webhook só edita mensagens enviadas por ele mesmo.',
          'Webhooks não enviam botões interativos (estilos 1-4) nem select menus.',
          'Trate a URL como senha: quem tiver pode postar naquele canal. Recrie no Discord se vazar.',
        ],
      },
    ],
  },
  {
    id: 'bot-token',
    group: 'guides',
    icon: 'shield',
    title: 'Enviar com Bot Token',
    summary: 'Use seu Bot Token com segurança para respostas, blocos interativos e preview automático.',
    blocks: [
      { type: 'h2', id: 'setup-bot', text: 'Passos de configuração' },
      {
        type: 'steps',
        items: [
          'Abra o Discord Developer Portal e selecione sua aplicação (ou crie uma).',
          'Em Bot, copie o Bot Token. Nunca publique ou envie ao Git.',
          'Ative o Modo Desenvolvedor no Discord (Configurações -> Avançado -> Modo desenvolvedor).',
          'Clique com o botão direito no canal -> Copiar ID do canal.',
          'Mude o Discoder para Bot Token e cole os valores. O Discoder carrega nome e avatar do bot via GET /api/bot-info.',
        ],
      },
      { type: 'h2', id: 'permissions', text: 'Permissões necessárias do bot' },
      {
        type: 'list',
        items: [
          'Ver canal',
          'Enviar mensagens (ou Enviar mensagens em tópicos para Thread ID)',
          'Inserir links (embeds clássicos)',
          'Anexar arquivos (uploads locais)',
          'Ler histórico de mensagens (edição e Reply To)',
        ],
      },
      { type: 'callout', tone: 'red', title: 'Aviso de segurança', body: 'Um Bot Token dá controle total ao bot. O Discoder guarda apenas no localStorage do seu navegador e nunca registra em servidores. Se vazar, clique em Reset Token imediatamente.' },
    ],
  },
  {
    id: 'editing',
    group: 'guides',
    icon: 'pencil',
    title: 'Tópicos, Respostas e Edição',
    summary: 'Publique em tópicos, responda mensagens, restaure posts e compare mudanças com Diff.',
    blocks: [
      { type: 'h2', id: 'threads', text: 'Enviar para tópicos (Threads)' },
      { type: 'p', text: 'Cole o Thread ID no campo opcional Thread ID. Funciona com Webhook e Bot Token.' },
      { type: 'h2', id: 'replies', text: 'Responder a uma mensagem' },
      { type: 'p', text: 'No modo Bot Token, cole um Message ID em Reply To para enviar como resposta nativa do Discord.' },
      { type: 'h2', id: 'edit-restore', text: 'Editar e restaurar mensagens' },
      {
        type: 'steps',
        items: [
          'Cole um Message ID (ou URL completa da mensagem) no campo Message ID.',
          'Clique em Restaurar para carregar a mensagem real no editor.',
          'Faça suas edições e compare antigo vs novo no modal Diff.',
          'Clique em Enviar para atualizar a mensagem ao vivo via POST /api/edit.',
        ],
      },
      { type: 'callout', tone: 'amber', title: 'Convertendo mensagem clássica para Components V2', body: 'O Discord não permite misturar conteúdo/embeds legados com Components V2 na mesma mensagem. Ao editar para V2, o Discoder limpa o conteúdo e embeds antigos automaticamente.' },
    ],
  },
  {
    id: 'interactive-components',
    group: 'guides',
    icon: 'grid',
    title: 'Componentes interativos',
    summary: 'Botões, os cinco tipos de select menus, Overflow Menu, Collapsible e interações.',
    blocks: [
      { type: 'h2', id: 'buttons', text: 'Estilos de botão' },
      {
        type: 'table',
        headers: ['Estilo', 'Nome', 'Cor', 'Requer'],
        rows: [
          ['1', 'Primary', 'Blurple', 'custom_id + Bot'],
          ['2', 'Secondary', 'Cinza', 'custom_id + Bot'],
          ['3', 'Success', 'Verde', 'custom_id + Bot'],
          ['4', 'Danger', 'Vermelho', 'custom_id + Bot'],
          ['5', 'Link', 'Cinza + seta', 'url (funciona em Webhooks)'],
        ],
      },
      { type: 'h2', id: 'selects', text: 'Tipos de Select Menu' },
      {
        type: 'table',
        headers: ['Tipo', 'Menu', 'Uso'],
        rows: [
          ['3', 'String Select', 'Lista customizada com labels, values, descrições e emojis'],
          ['5', 'User Select', 'Escolher um ou mais usuários'],
          ['6', 'Role Select', 'Escolher cargos'],
          ['7', 'Mentionable Select', 'Usuários ou cargos combinados'],
          ['8', 'Channel Select', 'Escolher canais de texto, voz ou categorias'],
        ],
      },
      { type: 'h2', id: 'button-emojis', text: 'Formatos de emoji em botões' },
      {
        type: 'list',
        items: [
          'Emoji Unicode padrão: cole direto (renderizado com Twemoji no preview).',
          'Emoji custom estático: <:name:123456789012345678>',
          'Emoji custom animado: <a:name:123456789012345678>',
          'Formato curto aceito pelo Discoder: name:123456789012345678',
        ],
      },
      { type: 'callout', tone: 'blue', title: 'Bom saber', body: 'Webhooks não enviam controles interativos. Ao escolher um botão não-Link ou Select Menu, o Discoder exibe um aviso claro indicando a necessidade de um bot ou Petto.' },
    ],
  },
  {
    id: 'markdown',
    group: 'guides',
    icon: 'comment-alt',
    title: 'Markdown, Emojis e ANSI',
    summary: 'Referência completa de formatação: títulos, spoilers, menções, timestamps e cores ANSI.',
    blocks: [
      { type: 'h2', id: 'syntax', text: 'Sintaxe Markdown principal' },
      {
        type: 'code',
        title: 'Cola rápida de Markdown no Discord',
        code: `# Título 1   ## Título 2   ### Título 3
-# Texto pequeno
**negrito**  *itálico*  __sublinhado__  ~~tachado~~  ||spoiler||
\`código\`  > citação  >>> citação multilinha
[Texto do link](https://discoder.petto.sbs)
<@userId>  <#channelId>  <@&roleId>  @everyone  @here
<id:browse>  <id:customize>  <id:guide>  <id:linked-roles>
<:name:id>  <a:name:id>`,
      },
      { type: 'h2', id: 'timestamps', text: 'Formatos de timestamp dinâmico' },
      {
        type: 'table',
        headers: ['Sintaxe', 'Estilo', 'Exemplo'],
        rows: [
          ['<t:1766784000:t>', 'Hora curta', '16:20'],
          ['<t:1766784000:T>', 'Hora longa', '16:20:30'],
          ['<t:1766784000:d>', 'Data curta', '26/12/2025'],
          ['<t:1766784000:D>', 'Data longa', '26 dezembro 2025'],
          ['<t:1766784000:f>', 'Data e hora curta', '26 dezembro 2025 16:20'],
          ['<t:1766784000:F>', 'Data e hora longa', 'sexta, 26 dezembro 2025 16:20'],
          ['<t:1766784000:R>', 'Relativo', 'em 2 horas / há 3 dias'],
        ],
      },
      { type: 'h2', id: 'ansi', text: 'Códigos de cor ANSI' },
      {
        type: 'table',
        headers: ['Texto / Fundo', 'Cor', 'Modificadores'],
        rows: [
          ['30 / 40', 'Cinza', '0 = Reset'],
          ['31 / 41', 'Vermelho', '1 = Negrito'],
          ['32 / 42', 'Verde', '2 = Esmaecido'],
          ['33 / 43', 'Amarelo', '4 = Sublinhado'],
          ['34 / 44', 'Azul', ''],
          ['35 / 45', 'Magenta / Rosa', ''],
          ['36 / 46', 'Ciano', ''],
          ['37 / 47', 'Branco', ''],
        ],
      },
      {
        type: 'code',
        title: 'Exemplo de bloco ANSI',
        code: `\`\`\`ansi
\\x1b[1;32mONLINE\\x1b[0m   \\x1b[2;37mDiscoder v2.1\\x1b[0m
\\x1b[1;45m\\x1b[1;37m UPDATE \\x1b[0m  \\x1b[4;36mNovo portal de docs\\x1b[0m
\`\`\``,
      },
      { type: 'cta', label: 'Abrir editor ANSI ao vivo', href: '/app/editor#tools/colored-text' },
    ],
  },
  {
    id: 'message-links',
    group: 'guides',
    icon: 'globe',
    title: 'Links compartilháveis e Petto',
    summary: 'Gere links por código, troque códigos p1./p2. com o Petto e importe JSON do Discord.',
    blocks: [
      { type: 'h2', id: 'clean-urls', text: 'URLs limpas e compartilhamento' },
      { type: 'p', text: 'O Discoder mantém a URL limpa em /app/editor#components ou /app/editor#embed salvando rascunhos no localStorage. Clicar em Copiar link gera uma URL completa pronta para compartilhar.' },
      {
        type: 'code',
        title: 'Gerar link do Discoder (JavaScript)',
        code: `function makeDiscoderLink(mode, state) {
  // mode: "components" ou "embed"
  const encoded = btoa(encodeURIComponent(JSON.stringify(state)))
    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=/g, '');
  return \`https://discoder.petto.sbs/app/editor#\${mode}/\${encoded}\`;
}`,
      },
      { type: 'h2', id: 'petto-codes', text: 'Integração com o dashboard do Petto' },
      {
        type: 'list',
        items: [
          'Clicar em Petto envia a primeira mensagem para https://petto.sbs/dash/import#import=<code>.',
          'Códigos p1. levam Embeds clássicos; p2. levam Components V2.',
          'Como viaja no fragmento (#), nenhum servidor intermediário recebe os dados.',
          'Colar um código p1. ou p2. em Importar carrega de volta no editor correspondente.',
        ],
      },
      { type: 'h2', id: 'import-json', text: 'Importar JSON do Discord' },
      { type: 'p', text: 'Abra Importar para colar JSON bruto do Discord (Discohook, outro bot ou API). O Discoder converte tudo em blocos editáveis.' },
    ],
  },
  {
    id: 'troubleshooting',
    group: 'guides',
    icon: 'info',
    title: 'Permissões e soluções',
    summary: 'Entenda códigos de erro do Discord, permissões de canal e perguntas frequentes.',
    blocks: [
      { type: 'h2', id: 'errors', text: 'Códigos de erro comuns do Discord' },
      {
        type: 'table',
        headers: ['Código', 'Significado', 'Como resolver'],
        rows: [
          ['50035', 'Invalid Form Body', 'Veja o campo indicado no aviso (URL vazia, >4000 caracteres, falta label ou mistura V2/clásico).'],
          ['50001', 'Missing Access', 'Convide o bot e dê permissão de Ver canal.'],
          ['50013', 'Missing Permissions', 'Ative Enviar mensagens, Inserir links e Anexar arquivos no canal.'],
          ['10003', 'Unknown Channel', 'Copie o Channel ID novamente com Modo desenvolvedor ativo.'],
          ['401', 'Unauthorized', 'Bot Token inválido. Cole sem espaços/aspas ou redefina no Developer Portal.'],
          ['404', 'Not Found', 'Webhook excluído ou Message ID incorreto.'],
          ['429', 'Rate Limited', 'Aguarde alguns segundos e tente novamente.'],
        ],
      },
      { type: 'h2', id: 'faq', text: 'Perguntas frequentes' },
      { type: 'h3', text: 'Por que a permissão falha se o cargo do bot já tem?' },
      { type: 'p', text: 'Permissões por canal sobrescrevem cargos. Confira em Editar canal -> Permissões se há um X vermelho no cargo do bot ou em @everyone.' },
      { type: 'h3', text: 'Por que #welcome-card virou #tools/studio?' },
      { type: 'p', text: 'O editor de boas-vindas virou o Discoder Photo Studio multicamadas. Links antigos redirecionam automaticamente.' },
      { type: 'h3', text: 'Onde ficam salvos meus tokens e rascunhos?' },
      { type: 'p', text: 'Somente no localStorage do seu navegador. Limpar os dados do site apaga tudo.' },
    ],
  },
  {
    id: 'components-v2',
    group: 'features',
    icon: 'box',
    title: 'Editor Components V2',
    summary: 'Catálogo completo de blocos com tipos da API, árvore ramificada, multi-mensagem e JSON.',
    blocks: [
      { type: 'p', text: 'Components V2 usa a flag 32768 (1 << 15) do Discord para layouts estruturados. O Discoder traz árvore ramificada, preview fiel, seções colapsáveis e sequências multi-mensagem.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Construtor visual Components V2', caption: 'Espaço de trabalho Components V2 com Bot Token / Webhook, barra de blocos, árvore e propriedades.' },
      { type: 'h2', id: 'catalog', text: 'Catálogo de componentes' },
      {
        type: 'table',
        headers: ['Bloco', 'Tipo API', 'Opções e limites'],
        rows: [
          ['Container', '17', 'accent_color, spoiler e blocos filhos'],
          ['Text Display', '10', 'Markdown + ANSI; limite total de 4000 caracteres'],
          ['Section', '9', '1-3 textos com Thumbnail ou Botão à direita'],
          ['Thumbnail', '11', 'URL ou upload local, alt e spoiler'],
          ['Media Gallery', '12', 'Até 10 imagens com descrição e spoiler'],
          ['Separator / Divider', '14', 'Espaçamento (1 ou 2) e switch de linha visível'],
          ['File', '13', 'Arquivo local (attachment://file.ext) ou URL'],
          ['Collapsible', '24', 'Acordeão preview API com até 10 itens expansíveis'],
          ['Overflow Menu', 'Grupo', 'Menu compacto para ações secundárias'],
          ['Action Row', '1', 'Até 5 botões OU 1 select menu'],
          ['Button', '2', 'Estilos 1-5, label, custom_id/url, emoji e disabled'],
          ['Select Menus', '3 / 5 / 6 / 7 / 8', 'Texto, Usuário, Cargo, Mencionável e Canal'],
        ],
      },
      { type: 'h2', id: 'json-example', text: 'Exemplo de payload (JSON)' },
      {
        type: 'code',
        title: 'JSON de Components V2',
        code: `{
  "flags": 32768,
  "components": [
    {
      "type": 17,
      "accent_color": 16430136,
      "components": [
        {
          "type": 9,
          "components": [
            { "type": 10, "content": "### Bem-vindo ao Discoder\\nCrie Components V2 com facilidade." }
          ],
          "accessory": {
            "type": 11,
            "media": { "url": "https://discoder.petto.sbs/discoder-icon.png" },
            "description": "Discoder"
          }
        },
        { "type": 14, "divider": true, "spacing": 1 },
        {
          "type": 1,
          "components": [
            { "type": 2, "style": 5, "label": "Ver Docs", "url": "https://discoder.petto.sbs/docs" }
          ]
        }
      ]
    }
  ]
}`,
      },
      { type: 'cta', label: 'Abrir Components V2', href: '/app/editor#components' },
    ],
  },
  {
    id: 'embed-builder',
    group: 'features',
    icon: 'grid',
    title: 'Embed Builder clássico',
    summary: 'Até 10 embeds, 25 campos, upload local de imagens, botões Link, modo compacto e limites.',
    blocks: [
      { type: 'h2', id: 'limits-table', text: 'Limites oficiais de embeds no Discord' },
      {
        type: 'table',
        headers: ['Campo', 'Máximo', 'Notas'],
        rows: [
          ['Embeds por mensagem', '10', 'Texto combinado máximo de 6000 caracteres'],
          ['Conteúdo (fora do embed)', '2000', 'Texto acima dos embeds'],
          ['Título', '256', 'URL clicável opcional'],
          ['Descrição', '4096', 'Markdown, emojis, timestamps e ANSI'],
          ['Campos (Fields)', '25', 'Nome: 256, Valor: 1024, switch Inline'],
          ['Autor', '256', 'URL e icon_url opcionais'],
          ['Footer', '2048', 'icon_url e switch de timestamp ISO'],
          ['Upload local', '10 MB', 'Convertido para attachment://filename'],
        ],
      },
      { type: 'h2', id: 'features-list', text: 'Recursos do editor' },
      {
        type: 'list',
        items: [
          'Modo compacto na barra lateral para recolher todas as mensagens.',
          'Switches 3D estilo rosquinha para Inline e Timestamp.',
          'Arraste e solte imagens direto em Imagem e Thumbnail.',
          'Barra de formatação com menções, timestamps e seletor de emojis.',
        ],
      },
      { type: 'cta', label: 'Abrir Embed Builder', href: '/app/editor#embed' },
    ],
  },
  {
    id: 'workflows',
    group: 'features',
    icon: 'upload',
    title: 'Uploads, Templates e Exportação',
    summary: 'Anexos locais, templates salvos, histórico de envios, PNG 2x e arrays JSON.',
    blocks: [
      { type: 'h2', id: 'uploads', text: 'Upload local de arquivos' },
      { type: 'p', text: 'Arraste imagens (PNG, JPG, GIF, WebP) ou arquivos até 10 MB direto para o editor. O Discoder faz o preview imediato e envia como attachment://arquivo.ext.' },
      { type: 'h2', id: 'templates', text: 'Templates e histórico' },
      {
        type: 'list',
        items: [
          'Templates: salve layouts completos no localStorage e carregue quando quiser.',
          'Histórico: guarda os últimos 10 IDs enviados para copiar ou editar.',
          'Salvamento automático de rascunhos ao alternar entre modos.',
        ],
      },
      { type: 'h2', id: 'exports', text: 'Exportar JSON e PNG' },
      {
        type: 'list',
        items: [
          'Exportar JSON baixa o payload pronto para o Discord (ou array em multi-mensagem V2).',
          'Exportar PNG gera imagem nítida em escala 2x com html2canvas.',
        ],
      },
    ],
  },
  {
    id: 'tool-icon-maker',
    group: 'tools',
    icon: 'picture',
    title: 'Ícones de Cargo e Emojis',
    summary: '553 ícones curados, marcas coloridas, Twemoji, 15 formas, modo cutout e sets de 7 cargos.',
    blocks: [
      { type: 'h2', id: 'icon-library', text: 'Biblioteca de 553 ícones' },
      {
        type: 'list',
        items: [
          '332 vetores Phosphor sólidos curados.',
          '81 logos oficiais de marcas em cores originais.',
          '140 Twemoji coloridos do Discord com busca e categorias.',
        ],
      },
      { type: 'h2', id: 'role-sets', text: 'Sets de cargos e ZIP' },
      { type: 'p', text: 'Personalize 7 cargos lado a lado com paletas 3x2, preview real na lista de membros e exportação ZIP em 64, 128, 256 ou 512px.' },
      { type: 'cta', label: 'Abrir Ícones de Cargo e Emojis', href: '/app/editor#tools/icon-maker' },
    ],
  },
  {
    id: 'tool-badges',
    group: 'tools',
    icon: 'star',
    title: 'Animated Badge Maker',
    summary: '16 presets, 12 formas, animações contínuas e corte em emojis GIF/PNG em ZIP.',
    blocks: [
      {
        type: 'list',
        items: [
          '16 presets artesanais com formas geométricas e fontes customizadas.',
          '12 formatos incluindo Stamp, Notch e Tag.',
          'Animações suaves: Flow, Shine, Typing, Disco, Scroll e Snow.',
          'Exporta peças GIF animadas (.zip), PNG (.zip) ou banner inteiro.',
        ],
      },
      { type: 'cta', label: 'Abrir Animated Badge Maker', href: '/app/editor#tools/badges' },
    ],
  },
  {
    id: 'tool-profile-kit',
    group: 'tools',
    icon: 'user',
    title: 'Animated Profile Kit',
    summary: '16 presets ao vivo, 8 partículas, anéis contínuos e exportação GIF/PNG em ZIP.',
    blocks: [
      { type: 'image', src: '/assets/docs/profile-kit.png', alt: 'Editor Animated Profile Kit', caption: 'Presets ao vivo, preview real do perfil do Discord, cores do tema e exportação ZIP GIF/PNG.' },
      {
        type: 'list',
        items: [
          '16 presets animados ao vivo (Aurora, Sakura, Glitch, Ember, Deep sea, Tape, Blizzard, Hologram, Party, Hyperspace, Gold, Lovestruck e mais).',
          '8 efeitos de partículas incluindo bolhas, disco, warp e corações.',
          'Anéis contínuos sem pulos (Dashes, Bars, Comet, Spin, Shine).',
          'Exporta avatar e banner juntos em ZIP GIF ou PNG.',
        ],
      },
      { type: 'cta', label: 'Abrir Animated Profile Kit', href: '/app/editor#tools/profile-kit' },
    ],
  },
  {
    id: 'tool-studio',
    group: 'tools',
    icon: 'layers',
    title: 'Discoder Photo Studio',
    summary: 'Editor multicamadas estilo Photoshop para boas-vindas, avatares, banners e miniaturas.',
    blocks: [
      { type: 'image', src: '/assets/docs/studio-layers.png', alt: 'Camadas no Discoder Photo Studio', caption: 'Pilha de capas com visibilidade, bloqueio, reordenar, duplicar, apagar e controles diretos.' },
      { type: 'image', src: '/assets/docs/studio-canvas.png', alt: 'Canvas e switches no Discoder Photo Studio', caption: 'Aba Canvas com modelos, tamanhos e switches 3D estilo rosquinha.' },
      { type: 'h2', id: 'studio-features', text: 'Recursos principais' },
      {
        type: 'list',
        items: [
          'Camadas de Texto, Forma, Avatar, Ícone/Marca e Imagem.',
          'Arrastar, redimensionar, rotacionar e encaixe magnético ao centro.',
          'Undo/Redo funcional (Ctrl+Z / Ctrl+Y).',
          '10 modos de mesclagem, 8 filtros, sombras, máscaras, fundo transparente e grade.',
          'Salvar/Abrir projetos .json e exportar PNG, JPEG ou WebP em 1x ou 2x HD.',
        ],
      },
      { type: 'cta', label: 'Abrir Discoder Photo Studio', href: '/app/editor#tools/studio' },
    ],
  },
  {
    id: 'tool-server-splitter',
    group: 'tools',
    icon: 'globe',
    title: 'Server Kit e Emoji Splitter',
    summary: 'Ícones animados de servidor + banners 960x540 e cortador de imagens em grades.',
    blocks: [
      { type: 'h2', id: 'server-kit', text: 'Server Kit (#tools/server-kit)' },
      { type: 'image', src: '/assets/docs/server-kit.png', alt: 'Ícone animado e banner no Server Kit', caption: 'Ícone animado 512px e banner de convite 960x540 prontos para exportar em ZIP GIF/PNG.' },
      { type: 'p', text: 'Crie ícones animados de 512px e banners 960x540 com anéis, texto arrastável, overlays e partículas. Exporte em ZIP GIF/PNG.' },
      { type: 'cta', label: 'Abrir Server Kit', href: '/app/editor#tools/server-kit' },
      { type: 'h2', id: 'emoji-splitter', text: 'Emoji Grid Splitter (#tools/emoji-splitter)' },
      { type: 'image', src: '/assets/docs/emoji-splitter.png', alt: 'Editor Emoji Grid Splitter', caption: 'Filtros ao vivo, cantos arredondados, preview no chat e exportação em ZIP.' },
      { type: 'p', text: 'Arraste, dê zoom, gire, aplique filtros, arredonde cantos, adicione texto e baixe em 64, 128, 256, 320 ou 512px.' },
      { type: 'cta', label: 'Abrir Emoji Grid Splitter', href: '/app/editor#tools/emoji-splitter' },
    ],
  },
  {
    id: 'tool-utilities',
    group: 'tools',
    icon: 'hammer',
    title: 'Utilitários rápidos',
    summary: 'Texto ANSI, Embed Links, Webhook Info, Timestamps e Snowflake Decoder.',
    blocks: [
      {
        type: 'table',
        headers: ['Ferramenta', 'Rota', 'O que faz'],
        rows: [
          ['ANSI Colored Text', '/app/editor#tools/colored-text', 'Editor colorido ao vivo com presets e cópia segura do byte ESC.'],
          ['Embed Links', '/app/editor#tools/embed-links', 'URLs com preview OpenGraph (/e/[data]) e meta tags HTML.'],
          ['Webhook Info', '/app/editor#tools/webhook-info', 'Mostra avatar, nome, tipo, canal e servidor do webhook.'],
          ['Timestamp Generator', '/app/editor#tools/timestamps', 'Todos os formatos dinâmicos <t:...> com busca de fuso horário.'],
          ['Snowflake Decoder', '/app/editor#tools/snowflake', 'Decodifica IDs do Discord em data, worker, process e binário 64 bits.'],
        ],
      },
      { type: 'cta', label: 'Ver todas as 11 ferramentas', href: '/app/editor#tools' },
    ],
  },
  {
    id: 'api-self-host',
    group: 'developers',
    icon: 'settings',
    title: 'Rotas API e Self-Hosting',
    summary: 'As 7 rotas stateless do Astro, setup local, build e deploy Cloudflare Pages.',
    blocks: [
      { type: 'h2', id: 'endpoints', text: 'Endpoints do servidor' },
      {
        type: 'table',
        headers: ['Método', 'Rota', 'Descrição'],
        rows: [
          ['GET', '/api/bot-info', 'Retorna nome e avatar do bot com o header Bot Token.'],
          ['POST', '/api/send', 'Envia Components V2 com Bot Token (suporta arquivos multipart).'],
          ['POST', '/api/send-webhook', 'Envia Components V2 via Webhook com with_components=true.'],
          ['POST', '/api/embed-send', 'Envia Embeds clássicos via Bot Token ou Webhook.'],
          ['POST', '/api/edit', 'Edita uma mensagem existente do bot ou webhook.'],
          ['POST', '/api/restore', 'Carrega uma mensagem real do Discord de volta ao editor.'],
          ['POST', '/api/webhook-info', 'Consulta metadados públicos de uma URL de webhook.'],
        ],
      },
      { type: 'h2', id: 'local-dev', text: 'Rodar localmente' },
      {
        type: 'code',
        title: 'Clonar, instalar e compilar',
        code: `git clone https://github.com/PettoBot/discoder.git
cd discoder
npm install
npm run dev
npm run build`,
      },
      { type: 'h2', id: 'deploy', text: 'Deploy na Cloudflare Pages' },
      { type: 'p', text: 'Conecte o repositório com preset Astro, comando npm run build e pasta dist. Nenhuma variável de ambiente é necessária. Se usar pnpm, execute pnpm install uma vez localmente para incluir gifenc em pnpm-lock.yaml.' },
    ],
  },
  {
    id: 'privacy',
    group: 'developers',
    icon: 'eye',
    title: 'Privacidade e Segurança',
    summary: 'Como o Discoder lida com tokens, webhooks, rascunhos e licença open-source.',
    blocks: [
      {
        type: 'list',
        items: [
          'Sem banco de dados: sem contas, sem coleta de credenciais e sem armazenamento de mensagens.',
          'Apenas no navegador: tokens, webhooks, rascunhos, templates e histórico ficam no localStorage.',
          'Passagem direta: as rotas /api/ encaminham à Discord API v10 e descartam o corpo imediatamente.',
          'Open source sob licença MIT (Copyright 2026 Liam). Regido pelos Termos (/terms), Privacidade (/privacy) e Segurança (/security) próprios do Discoder.',
        ],
      },
    ],
  },
  {
    id: 'changelog',
    group: 'developers',
    icon: 'list',
    title: 'Changelog completo',
    summary: 'Todas as versões do Discoder da v2.1.0 até a v1.0.0.',
    blocks: [
      { type: 'image', src: '/assets/docs/docs-overview.png', alt: 'Portal /docs do Discoder', caption: 'O novo portal de documentação em 3 colunas no Discoder v2.1 com busca Ctrl+K e 3 idiomas completos.' },
      {
        type: 'table',
        headers: ['Versão', 'Data', 'Destaques'],
        rows: [
          ['v2.1.1', '2026-12-27', 'Segurança e APIs reforçadas (URLs de webhook e Snowflakes estritos, allowed_mentions opcional em embeds, User-Agent atualizado), fix de emoji.id no Petto, busca inteligente na /docs sem overflow, toasts compactos deduplicados, modal próprio de confirmação, conectores contínuos arredondados na árvore, rodapé 2x2 com margens de 20px, 703 KB a menos em SVGs e zero erros no tsc.'],
          ['v2.1.0', '2026-12-27', 'Rebrand para Discoder, ícones 3D âmbar e 2D branco, SEO discoder.petto.sbs + og.png, router /app/editor#components|embed|tools, switches 3D estilo rosquinha, polimento 3D suave, #tools/studio e este portal /docs de 21 páginas em EN/ES/PT com capturas reais.'],
          ['v2.0.0', '2026-12-27', 'Discoder Photo Studio com Undo/Redo, 553 ícones (Phosphor + 81 marcas + 140 Twemoji), Role Icon & Emoji Maker, Animated Badge Maker, Profile Kit, Server Kit, Emoji Splitter, editor ANSI, utilitários, sidebar recolhível, File/Collapsible/Overflow e tour guiado.'],
          ['v1.6.0', '2026-10-29', 'Suporte a Components V2 no botão Petto e links #import=; limpeza ao editar para V2 e avisos mais claros.'],
          ['v1.5.0', '2026-09-30', 'Botão Petto compartilhando mensagens no fragmento da URL (#import=p1./p2.).'],
          ['v1.4.0', '2026-09-30', 'Layout mobile com abas inferiores, modais em folha, tutorial renovado e integração Petto.'],
          ['v1.3.1', '2026-06-17', 'Reply To, exportação PNG 2x via html2canvas e avatar automático do bot.'],
          ['v1.3.0', '2026-06-15', 'Embed Builder clássico, modal de aparência, menções/timestamps/emojis, histórico, templates, diff e modo compacto.'],
          ['v1.2.0', '2026-06-15', 'Multi-mensagem, contador de 4000 caracteres e validações para erro 50035.'],
          ['v1.1.1', '2026-06-15', 'Botões/selects interativos no preview e ícones vetoriais.'],
          ['v1.1.0', '2026-06-15', 'Webhook V2 (with_components=true), tópicos, edição e restauração de mensagens.'],
          ['v1.0.0', '2026-05-15', 'Lançamento inicial: Components V2, Bot Token, live preview, Export JSON e estado na URL.'],
        ],
      },
    ],
  },
];
