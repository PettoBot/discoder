export type LegalLang = 'en' | 'es' | 'pt';
export type LegalKind = 'terms' | 'privacy' | 'security';

export interface LegalSection {
  h: string;
  p?: string[];
  list?: string[];
}

export interface LegalDoc {
  title: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
}

export const LEGAL_DOCS: Record<LegalKind, Record<LegalLang, LegalDoc>> = {
  terms: {
    en: {
      title: 'Terms of Service',
      subtitle: 'Simple terms for using Discoder, a free and open-source web studio for Discord.',
      updated: 'Last updated: December 27, 2026',
      sections: [
        {
          h: '1. About Discoder',
          p: ['Discoder (discoder.petto.sbs) is a free, open-source browser tool maintained by Liam and contributors under the MIT License. It is a standalone web studio and is not a Discord bot, does not require user accounts, and is not affiliated with or endorsed by Discord Inc.'],
        },
        {
          h: '2. Acceptable use & Discord compliance',
          list: [
            'You must comply with Discord Terms of Service and Community Guidelines whenever you send messages, upload assets, or design graphics using Discoder.',
            'You are solely responsible for all messages, images, links, and files you publish with your Bot Token or Webhook URL.',
            'Do not use Discoder for spam, harassment, phishing, malware distribution, or any unlawful activity.',
          ],
        },
        {
          h: '3. Credentials & responsibility',
          list: [
            'Discoder lets you paste a Discord Webhook URL or Bot Token to publish messages directly through Discord API v10.',
            'You are responsible for keeping your credentials secret and revoking or rotating them in Discord if exposed.',
            'We recommend using channel-scoped Webhooks whenever possible instead of a Bot Token.',
          ],
        },
        {
          h: '4. Optional Petto handoff',
          p: ['If you explicitly click the Petto button inside an editor, your current message is encoded in the URL fragment (#import=) and opened on petto.sbs. Any actions taken inside Petto after that point are governed by Petto own terms and policies.'],
        },
        {
          h: '5. Open-source license & no warranty',
          p: ['Discoder source code is provided as-is under the MIT License without warranties of any kind. We are not liable for Discord API outages, deleted messages, rate limits, or third-party changes.'],
        },
        {
          h: '6. Changes & contact',
          p: ['We may update these terms as Discoder evolves. Questions or concerns can be sent to juliancamilparratrujillo@gmail.com or opened as an issue at github.com/PettoBot/discoder.'],
        },
      ],
    },
    es: {
      title: 'Términos de Servicio',
      subtitle: 'Términos claros y propios de Discoder como estudio web gratuito y open source para Discord.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      sections: [
        {
          h: '1. Sobre Discoder',
          p: ['Discoder (discoder.petto.sbs) es una herramienta web gratuita y de código abierto mantenida por Liam y colaboradores bajo licencia MIT. Es un estudio independiente: no es un bot de Discord, no exige cuentas ni registro y no está afiliado ni respaldado por Discord Inc.'],
        },
        {
          h: '2. Uso aceptable y cumplimiento de Discord',
          list: [
            'Debes cumplir los Términos de Servicio y las Normas de la Comunidad de Discord al enviar mensajes, subir archivos o crear gráficos con Discoder.',
            'Eres el único responsable de todo el contenido, enlaces, imágenes y archivos publicados con tu Bot Token o URL de Webhook.',
            'No uses Discoder para spam, acoso, phishing, distribución de malware ni actividades ilegales.',
          ],
        },
        {
          h: '3. Credenciales y responsabilidad',
          list: [
            'Discoder permite ingresar una URL de Webhook o un Bot Token para publicar mensajes directamente mediante la API v10 de Discord.',
            'Es tu responsabilidad proteger tus credenciales y rotarlas o eliminarlas en Discord si se filtran.',
            'Recomendamos usar Webhooks limitados a un canal siempre que sea posible en lugar de un Bot Token.',
          ],
        },
        {
          h: '4. Integración opcional con Petto',
          p: ['Solo si haces clic voluntariamente en el botón Petto dentro del editor, tu mensaje se codifica en el fragmento de la URL (#import=) y se abre en petto.sbs. Todo uso posterior dentro de Petto se rige por las políticas propias del bot.'],
        },
        {
          h: '5. Licencia open source y ausencia de garantías',
          p: ['El código de Discoder se ofrece tal cual bajo licencia MIT, sin garantías de ningún tipo. No nos hacemos responsables por caídas de la API de Discord, mensajes borrados, límites de frecuencia ni cambios de terceros.'],
        },
        {
          h: '6. Cambios y contacto',
          p: ['Estos términos pueden actualizarse cuando Discoder añada nuevas funciones. Puedes escribir a juliancamilparratrujillo@gmail.com o abrir un issue en github.com/PettoBot/discoder.'],
        },
      ],
    },
    pt: {
      title: 'Termos de Serviço',
      subtitle: 'Termos próprios e simples para usar o Discoder, um estúdio web gratuito e open source.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      sections: [
        {
          h: '1. Sobre o Discoder',
          p: ['Discoder (discoder.petto.sbs) é uma ferramenta web gratuita e open source mantida por Liam e colaboradores sob licença MIT. Não é um bot do Discord, não exige conta e não é afiliado à Discord Inc.'],
        },
        {
          h: '2. Uso aceitável e regras do Discord',
          list: [
            'Você deve seguir os Termos de Serviço e Diretrizes da Comunidade do Discord ao enviar mensagens ou criar gráficos com o Discoder.',
            'Você é totalmente responsável pelas mensagens, links, imagens e arquivos publicados com seu Bot Token ou URL de Webhook.',
            'Não use o Discoder para spam, assédio, phishing, malware ou qualquer atividade ilegal.',
          ],
        },
        {
          h: '3. Credenciais e responsabilidade',
          list: [
            'O Discoder permite informar um Webhook ou Bot Token para enviar diretamente via Discord API v10.',
            'Cabe a você manter suas credenciais em segurança e redefini-las no Discord caso sejam expostas.',
            'Sempre que possível, prefira Webhooks de canal único em vez de um Bot Token.',
          ],
        },
        {
          h: '4. Integração opcional com o Petto',
          p: ['Somente ao clicar no botão Petto dentro do editor, sua mensagem é codificada no fragmento da URL (#import=) e aberta em petto.sbs, passando a seguir os termos próprios do bot.'],
        },
        {
          h: '5. Licença open source e ausência de garantias',
          p: ['O código é fornecido como está sob licença MIT, sem garantias. Não nos responsabilizamos por indisponibilidade da API do Discord ou limites de taxa.'],
        },
        {
          h: '6. Contato',
          p: ['Dúvidas podem ser enviadas para juliancamilparratrujillo@gmail.com ou em github.com/PettoBot/discoder.'],
        },
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy Policy',
      subtitle: 'Discoder is local-first: zero accounts, zero database, and zero stored credentials.',
      updated: 'Last updated: December 27, 2026',
      sections: [
        {
          h: '1. Data stored in your browser only',
          p: ['Discoder saves the following items exclusively in your browser localStorage so the editors work smoothly across sessions:'],
          list: [
            'Draft messages for Components V2 and Embed Builder.',
            'Bot Token, Channel ID, Webhook URLs, and saved webhook aliases (only if you enter them).',
            'Saved local templates, last 10 sent message IDs, and UI preferences (language, collapsed sidebar).',
          ],
        },
        {
          h: '2. Zero server database & zero tracking',
          list: [
            'Discoder has no database, no login system, and no server-side logs of your tokens, webhooks, or messages.',
            'Stateless API routes under /api/ only forward requests directly to Discord API v10 and immediately discard them.',
            'We do not run advertising cookies or sell user data.',
          ],
        },
        {
          h: '3. Third-party infrastructure & links',
          list: [
            'Hosting: Cloudflare Pages / Workers processes standard HTTP network traffic required to serve the app and relay API calls.',
            'Discord API: sending, restoring, or inspecting messages/webhooks transmits the requested payload directly to discord.com.',
            'Static assets: web fonts may load from Google Fonts and icons/emojis may load from Discord CDN or jsDelivr Twemoji CDN.',
            'Optional Petto link: clicking Petto encodes your message inside the URL fragment (#import=), which browsers do not transmit to intermediate servers.',
          ],
        },
        {
          h: '4. Deleting your data',
          p: ['Because all saved data lives inside your browser, clearing site data / localStorage for discoder.petto.sbs removes everything immediately and permanently.'],
        },
        {
          h: '5. Contact',
          p: ['Privacy inquiries: juliancamilparratrujillo@gmail.com or github.com/PettoBot/discoder.'],
        },
      ],
    },
    es: {
      title: 'Política de Privacidad',
      subtitle: 'Discoder funciona en local: cero cuentas, cero base de datos y cero credenciales guardadas en servidores.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      sections: [
        {
          h: '1. Datos guardados solo en tu navegador',
          p: ['Discoder guarda los siguientes datos únicamente en el localStorage de tu navegador para conservar tu trabajo entre sesiones:'],
          list: [
            'Borradores de Components V2 y Embed Builder.',
            'Bot Token, Channel ID, URLs de webhooks y tus webhooks favoritos (solo si los ingresas).',
            'Plantillas locales, últimos 10 IDs enviados y preferencias de interfaz (idioma, sidebar colapsado).',
          ],
        },
        {
          h: '2. Cero base de datos y cero rastreo',
          list: [
            'Discoder no tiene base de datos, ni sistema de cuentas, ni registros de tus tokens, webhooks o mensajes.',
            'Las rutas /api/ sin estado solo reenvían tu petición directamente a Discord API v10 y descartan el contenido al instante.',
            'No usamos cookies publicitarias ni vendemos información.',
          ],
        },
        {
          h: '3. Servicios de terceros',
          list: [
            'Hosting: Cloudflare Pages / Workers gestiona el tráfico HTTP normal para servir la web y reenviar peticiones a Discord.',
            'API de Discord: al enviar, restaurar o inspeccionar webhooks/mensajes, los datos van directo a discord.com.',
            'Recursos estáticos: las fuentes se cargan desde Google Fonts y los Twemoji desde el CDN de Discord / jsDelivr.',
            'Integración opcional con Petto: al pulsar Petto, el mensaje viaja en el fragmento de la URL (#import=), que los navegadores nunca envían a servidores intermedios.',
          ],
        },
        {
          h: '4. Cómo borrar tus datos',
          p: ['Al estar todo en tu navegador, borrar los datos del sitio o el localStorage de discoder.petto.sbs elimina toda tu información al instante y de forma definitiva.'],
        },
        {
          h: '5. Contacto',
          p: ['Consultas de privacidad: juliancamilparratrujillo@gmail.com o github.com/PettoBot/discoder.'],
        },
      ],
    },
    pt: {
      title: 'Política de Privacidade',
      subtitle: 'O Discoder é local-first: zero contas, zero banco de dados e zero credenciais armazenadas em servidores.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      sections: [
        {
          h: '1. Dados salvos apenas no seu navegador',
          p: ['O Discoder armazena exclusivamente no localStorage do seu navegador:'],
          list: [
            'Rascunhos do Components V2 e Embed Builder.',
            'Bot Token, Channel ID, URLs de webhooks e favoritos (apenas se você informar).',
            'Templates locais, últimos 10 IDs enviados e preferências de idioma/layout.',
          ],
        },
        {
          h: '2. Zero banco de dados e zero rastreamento',
          list: [
            'Não há contas, banco de dados nem logs de tokens, webhooks ou mensagens.',
            'As rotas /api/ apenas encaminham a requisição direto para a Discord API v10 e descartam imediatamente.',
            'Não usamos cookies de publicidade nem vendemos dados.',
          ],
        },
        {
          h: '3. Infraestrutura de terceiros',
          list: [
            'Hospedagem: Cloudflare Pages / Workers processa o tráfego HTTP normal.',
            'Discord API: o envio/inspeção vai direto para discord.com.',
            'Assets: fontes via Google Fonts e emojis via CDN oficial / jsDelivr.',
            'Link opcional ao Petto: o código viaja no fragmento (#import=) da URL.',
          ],
        },
        {
          h: '4. Excluir seus dados',
          p: ['Basta limpar os dados do site / localStorage para discoder.petto.sbs no navegador.'],
        },
        {
          h: '5. Contato',
          p: ['Dúvidas: juliancamilparratrujillo@gmail.com ou github.com/PettoBot/discoder.'],
        },
      ],
    },
  },
  security: {
    en: {
      title: 'Security Policy',
      subtitle: 'How Discoder protects its repository, users, and how to report vulnerabilities privately.',
      updated: 'Last updated: December 27, 2026',
      sections: [
        {
          h: '1. Reporting a vulnerability',
          p: ['Please do not open a public GitHub issue for security issues. Report privately via:'],
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Email: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          h: '2. Repository protections',
          list: [
            'Branch protection on master requires Pull Requests and passing Node 22 build CI checks (even for admins).',
            'Force pushes and branch deletions are disabled; merges preserve commit history via merge commits.',
            'GitHub Secret Scanning and Push Protection are enabled to block accidental token leaks.',
            'Dependabot alerts and monthly grouped updates keep dependencies monitored.',
          ],
        },
        {
          h: '3. Credential hygiene tips for users',
          list: [
            'Prefer Discord Webhooks over Bot Tokens whenever interactive buttons or replies are not required.',
            'Never share screenshots or URLs containing your full Webhook URL or Bot Token.',
            'If you suspect a leak, delete the Webhook in Discord or click Reset Token in the Discord Developer Portal immediately.',
          ],
        },
      ],
    },
    es: {
      title: 'Política de Seguridad',
      subtitle: 'Cómo protege Discoder su repositorio y usuarios, y cómo reportar vulnerabilidades en privado.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      sections: [
        {
          h: '1. Reportar una vulnerabilidad',
          p: ['No abras un issue público para fallos de seguridad. Repórtalo en privado por cualquiera de estos medios:'],
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Correo: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          h: '2. Protecciones activas en el repositorio',
          list: [
            'La rama master exige Pull Request y check de build (Node 22) en verde para cualquier cambio.',
            'Bloqueados force pushes y borrado de rama; los merges usan merge commit real.',
            'Secret Scanning y Push Protection activos para impedir fugas accidentales de tokens.',
            'Alertas de Dependabot y actualizaciones mensuales agrupadas activas.',
          ],
        },
        {
          h: '3. Buenas prácticas para usuarios',
          list: [
            'Usa Webhooks en lugar de Bot Token siempre que no necesites botones interactivos ni respuestas.',
            'No compartas capturas ni enlaces donde aparezca tu URL de Webhook o Bot Token completo.',
            'Si sospechas una filtración, elimina el Webhook o pulsa Reset Token en el Discord Developer Portal de inmediato.',
          ],
        },
      ],
    },
    pt: {
      title: 'Política de Segurança',
      subtitle: 'Como o Discoder protege seu repositório e como reportar vulnerabilidades em privado.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      sections: [
        {
          h: '1. Reportar uma vulnerabilidade',
          p: ['Não abra issues públicos para falhas de segurança. Reporte em privado via:'],
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Email: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          h: '2. Proteções do repositório',
          list: [
            'A branch master exige Pull Request e build (Node 22) aprovado para qualquer alteração.',
            'Force push e exclusão de branch bloqueados; merges preservam todo o histórico.',
            'Secret Scanning e Push Protection ativados.',
            'Dependabot ativo com atualizações mensais agrupadas.',
          ],
        },
        {
          h: '3. Boas práticas para usuários',
          list: [
            'Prefira Webhooks a Bot Tokens quando não precisar de interações.',
            'Nunca compartilhe prints com sua URL de Webhook ou Bot Token.',
            'Em caso de vazamento, apague o Webhook ou redefina o Token imediatamente.',
          ],
        },
      ],
    },
  },
};
