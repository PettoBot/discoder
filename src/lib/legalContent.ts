export type LegalLang = 'en' | 'es' | 'pt';
export type LegalKind = 'terms' | 'privacy' | 'security';

export interface LegalTable {
  headers: string[];
  rows: string[][];
}

export interface LegalSection {
  id: string;
  h: string;
  p?: string[];
  list?: string[];
  table?: LegalTable;
}

export interface LegalDoc {
  title: string;
  subtitle: string;
  updated: string;
  effective: string;
  version: string;
  sections: LegalSection[];
}

export const LEGAL_DOCS: Record<LegalKind, Record<LegalLang, LegalDoc>> = {
  terms: {
    en: {
      title: 'Terms of Service',
      subtitle: 'Complete terms governing access to and use of Discoder (discoder.petto.sbs), a free and open-source visual studio for Discord.',
      updated: 'Last updated: December 27, 2026',
      effective: 'Effective: December 27, 2026',
      version: 'Version 1.0',
      sections: [
        {
          id: 'overview',
          h: '1. Acceptance of Terms & Scope',
          p: [
            '1.1 By accessing or using Discoder at https://discoder.petto.sbs (including /, /app/editor, /docs, /e/[data], and related API relay endpoints), you agree to be bound by these Terms of Service ("Terms"). If you do not agree, do not use the service.',
            '1.2 Discoder is a standalone, browser-based design and message-building web tool. It is not a Discord bot, does not require account registration, and is not affiliated with, endorsed by, or sponsored by Discord Inc.',
          ],
        },
        {
          id: 'definitions',
          h: '2. Definitions',
          list: [
            '2.1 "Service" means the Discoder web application, documentation, creative tools, and stateless API relay routes hosted at discoder.petto.sbs.',
            '2.2 "User" or "You" means any individual or entity accessing the Service.',
            '2.3 "Credentials" means any Discord Webhook URL, Bot Token, Channel ID, or Thread ID voluntarily supplied by you.',
            '2.4 "Content" means messages, embeds, Components V2 payloads, images, icons, badges, banners, JSON projects, and files created, uploaded, or transmitted through the Service.',
          ],
        },
        {
          id: 'eligibility',
          h: '3. Eligibility & Discord Compliance',
          list: [
            '3.1 You must meet the minimum age required by Discord Terms of Service in your country to use Discoder with Discord.',
            '3.2 Every message, attachment, and design published through Discoder must comply with Discord Terms of Service (https://discord.com/terms), Discord Community Guidelines (https://discord.com/guidelines), and Developer Policies.',
            '3.3 You are solely responsible for verifying that you hold the necessary server permissions before posting, editing, or automating messages in any Discord channel.',
          ],
        },
        {
          id: 'acceptable-use',
          h: '4. Acceptable Use & Prohibited Conduct',
          p: ['4.1 You agree NOT to use Discoder to:'],
          list: [
            '4.1.1 Send spam, mass unsolicited mentions, phishing links, scams, or deceptive impersonations.',
            '4.1.2 Upload, encode, or distribute malware, illegal content, or material infringing third-party copyrights or trademarks.',
            '4.1.3 Abuse, overload, or attempt to disrupt Discoder API relay routes, Cloudflare hosting, or Discord API rate limits.',
            '4.1.4 Bypass authentication, probe undocumented endpoints, or attempt unauthorized access to servers or another user data.',
            '4.1.5 Use /e/[data] shareable Embed Links to cloak malicious redirects or harmful destinations.',
          ],
        },
        {
          id: 'credentials',
          h: '5. User Credentials & Security Responsibility',
          list: [
            '5.1 You retain full responsibility for any Webhook URL or Bot Token entered in your browser.',
            '5.2 Discoder stores Credentials solely inside your browser localStorage and forwards them only to Discord API v10 when you click Send, Restore, Edit, or Inspect, or during automatic preview lookups (/api/bot-info, /api/webhook-info) shortly after loading saved credentials in the editor.',
            '5.3 Whenever interactive buttons, replies, or select menus are not needed, we strongly recommend using a channel-scoped Webhook instead of a Bot Token.',
            '5.4 If you suspect a Credential has been exposed, immediately delete the Webhook or click Reset Token in the Discord Developer Portal.',
          ],
        },
        {
          id: 'ip',
          h: '6. Open-Source License & Intellectual Property',
          list: [
            '6.1 Discoder source code is published under the MIT License (Copyright 2026 Liam) at https://github.com/PettoBot/discoder.',
            '6.2 You retain ownership of original designs, text, images, and JSON layouts you create with Discoder.',
            '6.3 Third-party assets included for convenience (such as Phosphor icons, Twemoji, and brand logos) remain the property of their respective creators and trademark owners. Use brand logos only in compliance with their respective brand guidelines.',
          ],
        },
        {
          id: 'third-party',
          h: '7. Third-Party Services & Optional Petto Handoff',
          list: [
            '7.1 Discoder interacts directly with Discord API v10 and is hosted on Cloudflare infrastructure.',
            '7.2 If you voluntarily click the Petto button inside an editor, your current message is encoded inside the URL fragment (#import=p1./p2.) and opened on https://petto.sbs. Any subsequent actions performed inside Petto are governed exclusively by Petto own bot terms and privacy policy.',
            '7.3 Discoder is not responsible for the availability, accuracy, or policies of external websites linked from user-created buttons or documentation.',
          ],
        },
        {
          id: 'warranty',
          h: '8. Disclaimer of Warranties & Limitation of Liability',
          p: [
            '8.1 THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.',
            '8.2 To the maximum extent permitted by applicable law, the maintainers and contributors shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including lost messages, server moderation actions, API rate limits, credential leaks caused on the user device, or service interruptions.',
          ],
        },
        {
          id: 'availability',
          h: '9. Service Changes & Termination',
          p: [
            '9.1 We may modify, suspend, or discontinue any feature of Discoder at any time without prior notice.',
            '9.2 Because Discoder is open source under the MIT License, you may also self-host or fork the repository independently in accordance with that license.',
          ],
        },
        {
          id: 'changes-contact',
          h: '10. Updates to Terms & Contact Information',
          p: [
            '10.1 We may revise these Terms as new features are introduced. Material changes will be reflected by updating the "Last updated" date and version at the top of this page.',
            '10.2 For questions regarding these Terms, contact juliancamilparratrujillo@gmail.com or open an issue at https://github.com/PettoBot/discoder/issues.',
          ],
        },
      ],
    },
    es: {
      title: 'Términos de Servicio',
      subtitle: 'Términos completos y propios que regulan el acceso y uso de Discoder (discoder.petto.sbs), un estudio web gratuito y open source para Discord.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      effective: 'Vigencia: 27 de diciembre de 2026',
      version: 'Versión 1.0',
      sections: [
        {
          id: 'overview',
          h: '1. Aceptación de los Términos y Alcance',
          p: [
            '1.1 Al acceder o utilizar Discoder en https://discoder.petto.sbs (incluyendo /, /app/editor, /docs, /e/[data] y las rutas de reenvío /api/), aceptas quedar sujeto a estos Términos de Servicio ("Términos"). Si no estás de acuerdo, no utilices el servicio.',
            '1.2 Discoder es una herramienta web independiente ejecutada en el navegador. No es un bot de Discord, no exige cuentas ni registro y no está afiliado, respaldado ni patrocinado por Discord Inc.',
          ],
        },
        {
          id: 'definitions',
          h: '2. Definiciones',
          list: [
            '2.1 "Servicio": la aplicación web Discoder, su documentación, herramientas creativas y rutas API sin estado alojadas en discoder.petto.sbs.',
            '2.2 "Usuario" o "Tú": toda persona o entidad que accede al Servicio.',
            '2.3 "Credenciales": cualquier URL de Webhook, Bot Token, Channel ID o Thread ID ingresado voluntariamente por el Usuario.',
            '2.4 "Contenido": mensajes, embeds, estructuras Components V2, imágenes, iconos, badges, banners, proyectos JSON y archivos creados, subidos o enviados mediante el Servicio.',
          ],
        },
        {
          id: 'eligibility',
          h: '3. Elegibilidad y Cumplimiento con Discord',
          list: [
            '3.1 Debes cumplir la edad mínima exigida por los Términos de Servicio de Discord en tu país para usar Discoder con Discord.',
            '3.2 Todo mensaje, adjunto o diseño publicado con Discoder debe cumplir los Términos de Servicio de Discord (https://discord.com/terms), las Normas de la Comunidad (https://discord.com/guidelines) y las políticas de desarrolladores.',
            '3.3 Eres el único responsable de contar con los permisos adecuados en el servidor antes de publicar, editar o automatizar mensajes en cualquier canal.',
          ],
        },
        {
          id: 'acceptable-use',
          h: '4. Uso Aceptable y Conductas Prohibidas',
          p: ['4.1 Aceptas NO utilizar Discoder para:'],
          list: [
            '4.1.1 Enviar spam, menciones masivas no solicitadas, enlaces de phishing, estafas o suplantaciones engañosas.',
            '4.1.2 Subir, codificar o distribuir malware, contenido ilegal o material que infrinja derechos de autor o marcas de terceros.',
            '4.1.3 Abusar, saturar o interferir con las rutas /api/ de Discoder, la infraestructura de Cloudflare o los límites de la API de Discord.',
            '4.1.4 Evadir controles, explorar endpoints no documentados o intentar acceder sin autorización a servidores o datos de terceros.',
            '4.1.5 Utilizar los enlaces compartibles /e/[data] para ocultar redirecciones maliciosas o destinos dañinos.',
          ],
        },
        {
          id: 'credentials',
          h: '5. Credenciales del Usuario y Seguridad',
          list: [
            '5.1 Mantienes la responsabilidad total sobre cualquier URL de Webhook o Bot Token introducido en tu navegador.',
            '5.2 Discoder almacena las Credenciales únicamente en el localStorage de tu navegador y solo las reenvía a Discord API v10 cuando pulsas Enviar, Restaurar, Editar o Inspeccionar, o durante las consultas automáticas de vista previa (/api/bot-info, /api/webhook-info) poco después de cargar credenciales guardadas en el editor.',
            '5.3 Cuando no necesites botones interactivos, respuestas ni select menus, recomendamos encarecidamente utilizar un Webhook limitado a un canal en lugar de un Bot Token.',
            '5.4 Si sospechas que una Credencial se filtró, elimina el Webhook o pulsa Reset Token en el Discord Developer Portal de inmediato.',
          ],
        },
        {
          id: 'ip',
          h: '6. Licencia Open Source y Propiedad Intelectual',
          list: [
            '6.1 El código fuente de Discoder se publica bajo la licencia MIT (Copyright 2026 Liam) en https://github.com/PettoBot/discoder.',
            '6.2 Conservas la propiedad de los diseños, textos, imágenes y proyectos JSON originales que crees con Discoder.',
            '6.3 Los recursos de terceros incluidos por comodidad (iconos Phosphor, Twemoji y logos de marcas) pertenecen a sus respectivos autores y titulares. Usa logos de marca únicamente conforme a sus propias guías.',
          ],
        },
        {
          id: 'third-party',
          h: '7. Servicios de Terceros e Integración Opcional con Petto',
          list: [
            '7.1 Discoder se comunica directamente con Discord API v10 y se aloja en infraestructura de Cloudflare.',
            '7.2 Solo si haces clic voluntariamente en el botón Petto dentro de un editor, tu mensaje se codifica en el fragmento de la URL (#import=p1./p2.) y se abre en https://petto.sbs. Todo uso posterior dentro de Petto se rige por las políticas propias del bot.',
            '7.3 Discoder no es responsable por la disponibilidad, exactitud o políticas de sitios externos enlazados desde botones o documentación.',
          ],
        },
        {
          id: 'warranty',
          h: '8. Exención de Garantías y Limitación de Responsabilidad',
          p: [
            '8.1 EL SERVICIO SE PROPORCIONA "TAL CUAL" Y "SEGÚN DISPONIBILIDAD", SIN GARANTÍAS DE NINGÚN TIPO, EXPRESAS NI IMPLÍCITAS.',
            '8.2 En la máxima medida permitida por la ley aplicable, los mantenedores y colaboradores no serán responsables por daños indirectos, incidentales, especiales o consecuentes, incluyendo pérdida de mensajes, sanciones de moderación, límites de API, filtraciones ocurridas en el dispositivo del usuario o interrupciones del servicio.',
          ],
        },
        {
          id: 'availability',
          h: '9. Cambios en el Servicio y Autohospedaje',
          p: [
            '9.1 Podemos modificar, suspender o retirar cualquier función de Discoder en cualquier momento sin previo aviso.',
            '9.2 Al ser open source bajo licencia MIT, también puedes alojar tu propia instancia o hacer fork del repositorio cumpliendo dicha licencia.',
          ],
        },
        {
          id: 'changes-contact',
          h: '10. Actualizaciones y Contacto',
          p: [
            '10.1 Podemos actualizar estos Términos conforme evolucione Discoder. Los cambios se reflejarán en la fecha y versión indicadas al inicio de esta página.',
            '10.2 Para consultas sobre estos Términos, escribe a juliancamilparratrujillo@gmail.com o abre un issue en https://github.com/PettoBot/discoder/issues.',
          ],
        },
      ],
    },
    pt: {
      title: 'Termos de Serviço',
      subtitle: 'Termos completos e próprios do Discoder (discoder.petto.sbs), estúdio web gratuito e open source para Discord.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      effective: 'Vigência: 27 de dezembro de 2026',
      version: 'Versão 1.0',
      sections: [
        {
          id: 'overview',
          h: '1. Aceitação dos Termos e Escopo',
          p: [
            '1.1 Ao acessar ou usar o Discoder em https://discoder.petto.sbs (incluindo /, /app/editor, /docs, /e/[data] e rotas /api/), você concorda com estes Termos de Serviço.',
            '1.2 O Discoder é uma ferramenta web independente no navegador. Não é um bot do Discord, não exige conta e não é afiliado à Discord Inc.',
          ],
        },
        {
          id: 'definitions',
          h: '2. Definições',
          list: [
            '2.1 "Serviço": aplicação web Discoder, documentação, ferramentas criativas e rotas /api/ em discoder.petto.sbs.',
            '2.2 "Usuário": qualquer pessoa ou organização que acessa o Serviço.',
            '2.3 "Credenciais": qualquer URL de Webhook, Bot Token, Channel ID ou Thread ID fornecido por você.',
            '2.4 "Conteúdo": mensagens, embeds, Components V2, imagens, ícones, badges, banners, JSON e arquivos enviados.',
          ],
        },
        {
          id: 'eligibility',
          h: '3. Elegibilidade e Conformidade com o Discord',
          list: [
            '3.1 Você deve cumprir a idade mínima exigida pelos Termos do Discord no seu país.',
            '3.2 Todo conteúdo deve respeitar os Termos de Serviço e Diretrizes da Comunidade do Discord.',
            '3.3 Você é responsável por possuir as permissões corretas antes de publicar ou editar mensagens.',
          ],
        },
        {
          id: 'acceptable-use',
          h: '4. Uso Aceitável e Condutas Proibidas',
          list: [
            '4.1 Não enviar spam, phishing, golpes ou falsificação de identidade.',
            '4.2 Não distribuir malware, conteúdo ilegal ou material que viole direitos autorais.',
            '4.3 Não abusar das rotas /api/, da Cloudflare ou dos limites da API do Discord.',
            '4.4 Não usar /e/[data] para mascarar redirecionamentos maliciosos.',
          ],
        },
        {
          id: 'credentials',
          h: '5. Credenciais e Responsabilidade',
          list: [
            '5.1 Você é totalmente responsável pelas credenciais inseridas no navegador.',
            '5.2 O Discoder salva credenciais apenas no localStorage e envia à Discord API v10 somente sob sua ação ou nas consultas automáticas de prévia (/api/bot-info, /api/webhook-info) ao carregar credenciais salvas no editor.',
            '5.3 Prefira Webhooks restritos a um canal sempre que não precisar de interações.',
            '5.4 Em caso de vazamento, exclua o Webhook ou redefina o Bot Token imediatamente.',
          ],
        },
        {
          id: 'ip',
          h: '6. Licença Open Source e Propriedade Intelectual',
          list: [
            '6.1 Código fonte sob licença MIT (Copyright 2026 Liam) em https://github.com/PettoBot/discoder.',
            '6.2 Você mantém a propriedade dos designs e textos originais criados.',
            '6.3 Recursos de terceiros (Phosphor, Twemoji e logos de marca) pertencem aos seus respectivos detentores.',
          ],
        },
        {
          id: 'third-party',
          h: '7. Serviços de Terceiros e Petto',
          list: [
            '7.1 Hospedagem via Cloudflare e comunicação direta com Discord API v10.',
            '7.2 Ao clicar voluntariamente em Petto, a mensagem vai no fragmento da URL (#import=) para petto.sbs, regido pelas políticas próprias do bot.',
          ],
        },
        {
          id: 'warranty',
          h: '8. Garantias e Limitação de Responsabilidade',
          p: ['8.1 O Serviço é fornecido "como está", sem garantias expressas ou implícitas. Os mantenedores não respondem por danos indiretos, quedas da API ou vazamentos no dispositivo do usuário.'],
        },
        {
          id: 'availability',
          h: '9. Alterações e Self-Hosting',
          p: ['9.1 Podemos alterar ou encerrar recursos a qualquer momento. Sob a licença MIT, você pode hospedar sua própria instância.'],
        },
        {
          id: 'changes-contact',
          h: '10. Atualizações e Contato',
          p: ['10.1 Dúvidas: juliancamilparratrujillo@gmail.com ou https://github.com/PettoBot/discoder/issues.'],
        },
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy Policy',
      subtitle: 'Complete privacy documentation explaining Discoder local-first architecture, exact browser storage keys, third-party services, and user rights.',
      updated: 'Last updated: December 27, 2026',
      effective: 'Effective: December 27, 2026',
      version: 'Version 1.0',
      sections: [
        {
          id: 'summary',
          h: '1. Privacy Summary (Local-First)',
          p: [
            '1.1 Discoder is built to minimize data collection by design. We do not operate user accounts, maintain a message database, run advertising trackers, or store Bot Tokens or Webhook URLs on any server.',
            '1.2 This policy applies solely to discoder.petto.sbs and is independent from the Petto Discord bot privacy policy.',
          ],
        },
        {
          id: 'storage',
          h: '2. Data Stored Locally in Your Browser',
          p: ['2.1 The following keys are written exclusively to your browser localStorage. Saved credentials may trigger automatic preview lookups (/api/bot-info, /api/webhook-info) when opening the editor, and message payloads are sent only when you click Send, Restore, Edit, or Inspect:'],
          table: {
            headers: ['Key / Category', 'Purpose', 'Retention'],
            rows: [
              ['dcb_v2_draft / dcb_embed_draft', 'Auto-saves your Components V2 and Embed drafts', 'Until cleared in browser'],
              ['dcb_token / dcb_channel / dcb_webhook', 'Optional credentials for fast resending', 'Until cleared in browser'],
              ['Saved webhooks & templates', 'Aliases and reusable message layouts', 'Until deleted by user'],
              ['Send history (last 10)', 'Recent sent message IDs for quick edits', 'Rolling limit of 10'],
              ['dcb_lang / dcb_sidebar_collapsed', 'Preferred language (ES/EN/PT) and sidebar state', 'Until cleared in browser'],
              ['dcb_seen_version / dcb_security_warned', 'Prevents repeating welcome tour or warning modals', 'Until cleared in browser'],
            ],
          },
        },
        {
          id: 'server',
          h: '3. Stateless API Relay Processing',
          list: [
            '3.1 Endpoints under /api/ (/api/send, /api/send-webhook, /api/embed-send, /api/edit, /api/restore, /api/bot-info, /api/webhook-info) act strictly as pass-through relays to Discord API v10.',
            '3.2 Request payloads, tokens, webhook URLs, and uploaded multipart files are processed in memory solely to fulfill your immediate request and are not logged or persisted.',
          ],
        },
        {
          id: 'cookies',
          h: '4. Cookies, Analytics & Tracking',
          list: [
            '4.1 Discoder does not set advertising cookies, cross-site tracking pixels, or fingerprinting scripts.',
            '4.2 Cloudflare infrastructure may process standard technical security headers (such as DDoS mitigation cookies where required by network protection).',
          ],
        },
        {
          id: 'third-parties',
          h: '5. Third-Party Services & External CDNs',
          list: [
            '5.1 Cloudflare Pages / Workers: hosting, TLS termination, and request routing.',
            '5.2 Discord API (discord.com / cdn.discordapp.com): receiving your messages, attachments, and webhook/bot lookups.',
            '5.3 Google Fonts & jsDelivr CDN: serving optional typography and Twemoji vector assets.',
            '5.4 Optional Petto Handoff (petto.sbs): triggered only when you click Petto; the message travels in the URL fragment (#import=), which browsers do not transmit to servers.',
            '5.5 GitHub API & Avatars (api.github.com / avatars.githubusercontent.com): visiting /contributors automatically fetches public contributor profiles and avatars directly from your browser.',
          ],
        },
        {
          id: 'share-links',
          h: '6. Shareable URLs & /e/[data] Embed Links',
          p: [
            '6.1 Copy-link URLs (#components/<state> and #embed/<state>) store the payload strictly inside the URL fragment (#), which browsers keep client-side.',
            '6.2 Embed Links (/e/[data]) encode OpenGraph metadata directly inside the URL path so Discord crawlers can render previews without a database. Do not include private or confidential data inside shareable URLs.',
          ],
        },
        {
          id: 'rights',
          h: '7. Data Control & User Rights (GDPR / CCPA Alignment)',
          list: [
            '7.1 Access & Export: you can export your drafts anytime via Export JSON or Save JSON in Photo Studio.',
            '7.2 Deletion: clearing site data / localStorage for discoder.petto.sbs removes 100% of stored preferences, drafts, templates, and credentials immediately.',
            '7.3 No Sale of Data: we never sell, rent, or broker personal information.',
          ],
        },
        {
          id: 'children',
          h: '8. Children Privacy',
          p: ['8.1 Discoder is not directed at children below the minimum age allowed under Discord Terms of Service in their jurisdiction. We do not knowingly collect personal data from children.'],
        },
        {
          id: 'contact',
          h: '9. Changes & Privacy Contact',
          p: [
            '9.1 Updates to this Privacy Policy will be posted on this page with an updated version and date.',
            '9.2 Contact: juliancamilparratrujillo@gmail.com or https://github.com/PettoBot/discoder/issues.',
          ],
        },
      ],
    },
    es: {
      title: 'Política de Privacidad',
      subtitle: 'Documentación completa sobre el funcionamiento local de Discoder, qué se guarda en tu navegador, terceros y derechos de control.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      effective: 'Vigencia: 27 de diciembre de 2026',
      version: 'Versión 1.0',
      sections: [
        {
          id: 'summary',
          h: '1. Resumen de Privacidad (Local-First)',
          p: [
            '1.1 Discoder está diseñado para minimizar al máximo la recopilación de datos. No tenemos cuentas de usuario, base de datos de mensajes, publicidad ni almacenamiento de Bot Tokens o Webhooks en servidores.',
            '1.2 Esta política aplica exclusivamente a discoder.petto.sbs y es independiente de la política del bot Petto.',
          ],
        },
        {
          id: 'storage',
          h: '2. Datos Almacenados Localmente en tu Navegador',
          p: ['2.1 Las siguientes claves se guardan únicamente en el localStorage de tu navegador. Al abrir el editor con credenciales guardadas pueden ejecutarse consultas automáticas de vista previa (/api/bot-info, /api/webhook-info), y los mensajes solo se envían cuando pulsas Enviar, Restaurar, Editar o Inspeccionar:'],
          table: {
            headers: ['Clave / Categoría', 'Finalidad', 'Retención'],
            rows: [
              ['dcb_v2_draft / dcb_embed_draft', 'Autoguardado de borradores V2 y Embeds', 'Hasta borrar datos del sitio'],
              ['dcb_token / dcb_channel / dcb_webhook', 'Credenciales opcionales para reenviar rápido', 'Hasta borrar datos del sitio'],
              ['Webhooks favoritos y plantillas', 'Alias y diseños reutilizables', 'Hasta que el usuario los borre'],
              ['Historial de envíos (últimos 10)', 'IDs recientes para editar o copiar', 'Límite rotativo de 10'],
              ['dcb_lang / dcb_sidebar_collapsed', 'Idioma elegido (ES/EN/PT) y estado del sidebar', 'Hasta borrar datos del sitio'],
              ['dcb_seen_version / dcb_security_warned', 'Evita repetir el tutorial o avisos ya leídos', 'Hasta borrar datos del sitio'],
            ],
          },
        },
        {
          id: 'server',
          h: '3. Procesamiento API Sin Estado',
          list: [
            '3.1 Las rutas bajo /api/ (/api/send, /api/send-webhook, /api/embed-send, /api/edit, /api/restore, /api/bot-info, /api/webhook-info) funcionan únicamente como puente directo hacia Discord API v10.',
            '3.2 Los cuerpos de petición, tokens, URLs de webhooks y archivos multipart se procesan en memoria solo para completar tu solicitud y no se registran ni almacenan.',
          ],
        },
        {
          id: 'cookies',
          h: '4. Cookies, Analítica y Rastreo',
          list: [
            '4.1 Discoder no utiliza cookies publicitarias, píxeles de seguimiento entre sitios ni scripts de perfilado.',
            '4.2 La infraestructura de Cloudflare puede aplicar cabeceras o cookies técnicas estrictamente necesarias para seguridad y protección contra ataques DDoS.',
          ],
        },
        {
          id: 'third-parties',
          h: '5. Servicios de Terceros y CDNs',
          list: [
            '5.1 Cloudflare Pages / Workers: alojamiento, cifrado TLS y enrutamiento.',
            '5.2 Discord API (discord.com / cdn.discordapp.com): recepción de tus mensajes, adjuntos y consultas de bot/webhook.',
            '5.3 Google Fonts y jsDelivr CDN: carga de fuentes tipográficas y vectores Twemoji.',
            '5.4 Integración opcional con Petto (petto.sbs): solo ocurre si pulsas Petto; el mensaje viaja en el fragmento (#import=), que los navegadores no envían a servidores.',
            '5.5 GitHub API y Avatares (api.github.com / avatars.githubusercontent.com): al visitar /contributors tu navegador consulta automáticamente perfiles y avatares públicos de colaboradores.',
          ],
        },
        {
          id: 'share-links',
          h: '6. Enlaces Compartibles y /e/[data]',
          p: [
            '6.1 Los enlaces de copiar (#components/<estado> y #embed/<estado>) guardan el mensaje solo en el fragmento (#), del lado del cliente.',
            '6.2 Los Embed Links (/e/[data]) codifican metadatos OpenGraph en la propia URL para generar vistas previas sin base de datos. No incluyas datos privados en enlaces compartibles.',
          ],
        },
        {
          id: 'rights',
          h: '7. Control de Datos y Derechos (RGPD / CCPA)',
          list: [
            '7.1 Acceso y exportación: exporta tus borradores en cualquier momento con Exportar JSON o Guardar JSON en Photo Studio.',
            '7.2 Eliminación total: borrar los datos del sitio / localStorage de discoder.petto.sbs elimina al instante el 100% de preferencias, borradores, plantillas y credenciales.',
            '7.3 No venta de datos: jamás vendemos, alquilamos ni comercializamos información personal.',
          ],
        },
        {
          id: 'children',
          h: '8. Privacidad de Menores',
          p: ['8.1 Discoder no está dirigido a menores por debajo de la edad mínima permitida por los Términos de Servicio de Discord en su país.'],
        },
        {
          id: 'contact',
          h: '9. Cambios y Contacto de Privacidad',
          p: [
            '9.1 Cualquier actualización se publicará aquí con fecha y versión actualizadas.',
            '9.2 Contacto: juliancamilparratrujillo@gmail.com o https://github.com/PettoBot/discoder/issues.',
          ],
        },
      ],
    },
    pt: {
      title: 'Política de Privacidade',
      subtitle: 'Documentação completa sobre a arquitetura local-first do Discoder, chaves salvas no navegador, terceiros e direitos do usuário.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      effective: 'Vigência: 27 de dezembro de 2026',
      version: 'Versão 1.0',
      sections: [
        {
          id: 'summary',
          h: '1. Resumo (Local-First)',
          p: ['1.1 O Discoder minimiza a coleta de dados por design: sem contas, sem banco de dados de mensagens e sem logs de tokens ou webhooks. Esta política é independente da política do bot Petto.'],
        },
        {
          id: 'storage',
          h: '2. Dados Salvos no Seu Navegador',
          table: {
            headers: ['Chave / Categoria', 'Finalidade', 'Retenção'],
            rows: [
              ['dcb_v2_draft / dcb_embed_draft', 'Salvamento automático de rascunhos V2 e Embeds', 'Até limpar dados do site'],
              ['dcb_token / dcb_channel / dcb_webhook', 'Credenciais opcionais para reenvio rápido', 'Até limpar dados do site'],
              ['Webhooks favoritos e templates', 'Apelidos e layouts reutilizáveis', 'Até exclusão pelo usuário'],
              ['Histórico (últimos 10)', 'IDs recentes para edição rápida', 'Limite rotativo de 10'],
              ['dcb_lang / dcb_sidebar_collapsed', 'Idioma (ES/EN/PT) e estado do sidebar', 'Até limpar dados do site'],
            ],
          },
        },
        {
          id: 'server',
          h: '3. Rotas /api/ Sem Estado',
          p: ['3.1 As rotas /api/ apenas encaminham a requisição direto à Discord API v10 em memória e descartam imediatamente sem registrar logs.'],
        },
        {
          id: 'cookies',
          h: '4. Cookies e Rastreamento',
          p: ['4.1 Não usamos cookies de publicidade nem rastreamento. Apenas proteção técnica padrão da Cloudflare.'],
        },
        {
          id: 'third-parties',
          h: '5. Serviços de Terceiros',
          list: [
            '5.1 Cloudflare Pages / Workers (hospedagem e TLS).',
            '5.2 Discord API (envio e inspeção de mensagens/webhooks).',
            '5.3 Google Fonts e jsDelivr CDN (fontes e Twemoji).',
            '5.4 Petto (somente ao clicar no botão Petto, via fragmento #import=).',
            '5.5 GitHub API e Avatares (api.github.com / avatars.githubusercontent.com): ao abrir /contributors seu navegador busca automaticamente perfis e avatares públicos de colaboradores.',
          ],
        },
        {
          id: 'share-links',
          h: '6. Links Compartilháveis e /e/[data]',
          p: ['6.1 Links de compartilhamento (#components/ e #embed/) ficam no fragmento do cliente. Não inclua dados confidenciais em /e/[data].'],
        },
        {
          id: 'rights',
          h: '7. Controle e Exclusão de Dados',
          p: ['7.1 Você pode exportar tudo via JSON e apagar 100% limpando o localStorage do navegador. Não vendemos dados.'],
        },
        {
          id: 'children',
          h: '8. Menores de Idade',
          p: ['8.1 Não é direcionado a menores abaixo da idade mínima exigida pelos Termos do Discord.'],
        },
        {
          id: 'contact',
          h: '9. Contato',
          p: ['9.1 juliancamilparratrujillo@gmail.com ou https://github.com/PettoBot/discoder/issues.'],
        },
      ],
    },
  },
  security: {
    en: {
      title: 'Security Policy',
      subtitle: 'Coordinated vulnerability disclosure, scope, active repository protections, and credential hygiene standards for Discoder.',
      updated: 'Last updated: December 27, 2026',
      effective: 'Effective: December 27, 2026',
      version: 'Version 1.0',
      sections: [
        {
          id: 'reporting',
          h: '1. Reporting a Vulnerability',
          p: ['1.1 Please do NOT disclose security vulnerabilities via public GitHub issues, Discord channels, or social media. Report privately via:'],
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Direct email: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          id: 'include',
          h: '2. What to Include in a Report',
          list: [
            '2.1 Affected route, endpoint, or component (for example /api/send or /app/editor#tools).',
            '2.2 Clear reproduction steps or minimal proof of concept.',
            '2.3 Potential impact assessment and any suggested remediation.',
          ],
        },
        {
          id: 'sla',
          h: '3. Response Targets & Coordinated Disclosure',
          list: [
            '3.1 Acknowledgement target: within 72 hours.',
            '3.2 Triage and initial assessment: within 7 days.',
            '3.3 Please allow reasonable time for a fix and release before publishing vulnerability details.',
          ],
        },
        {
          id: 'scope',
          h: '4. Scope',
          table: {
            headers: ['In Scope', 'Out of Scope'],
            rows: [
              ['discoder.petto.sbs web application', 'Third-party Discord API bugs'],
              ['Stateless /api/* relay endpoints', 'Denial-of-service / volumetric load tests'],
              ['XSS / injection in Markdown, ANSI, or /e/[data] previews', 'Social engineering or phishing'],
              ['Dependency vulnerabilities in package.json / pnpm-lock.yaml', 'Issues requiring physical access to user browser'],
            ],
          },
        },
        {
          id: 'controls',
          h: '5. Active Repository & Supply-Chain Protections',
          list: [
            '5.1 Branch protection on master enforces Pull Requests and green Node 22 build CI checks (including for admins).',
            '5.2 Force pushes and branch deletions are blocked; merges use merge commits to preserve complete audit history.',
            '5.3 GitHub Secret Scanning and Push Protection are enabled to reject leaked credentials.',
            '5.4 Dependabot security alerts and monthly grouped dependency updates are enabled.',
          ],
        },
        {
          id: 'safe-harbor',
          h: '6. Safe Harbor',
          p: ['6.1 Good-faith security research that follows this policy, avoids accessing other users data, and avoids service disruption will not be met with legal action from the Discoder maintainers.'],
        },
        {
          id: 'hygiene',
          h: '7. User Credential Hygiene',
          list: [
            '7.1 Prefer channel-scoped Webhooks over Bot Tokens whenever possible.',
            '7.2 Never commit tokens or webhook URLs to Git or paste them in public screenshots.',
            '7.3 Rotate exposed credentials immediately in Discord.',
          ],
        },
      ],
    },
    es: {
      title: 'Política de Seguridad',
      subtitle: 'Divulgación coordinada de vulnerabilidades, alcance, protecciones activas del repositorio y buenas prácticas de seguridad.',
      updated: 'Última actualización: 27 de diciembre de 2026',
      effective: 'Vigencia: 27 de diciembre de 2026',
      version: 'Versión 1.0',
      sections: [
        {
          id: 'reporting',
          h: '1. Reportar una Vulnerabilidad',
          p: ['1.1 NO publiques fallos de seguridad en issues públicos de GitHub, canales de Discord ni redes sociales. Repórtalos en privado mediante:'],
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Correo directo: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          id: 'include',
          h: '2. Qué Incluir en el Reporte',
          list: [
            '2.1 Ruta, endpoint o componente afectado (ej. /api/send o /app/editor#tools).',
            '2.2 Pasos claros de reproducción o prueba de concepto mínima.',
            '2.3 Impacto estimado y posible mitigación si la tienes.',
          ],
        },
        {
          id: 'sla',
          h: '3. Tiempos de Respuesta y Divulgación Coordinada',
          list: [
            '3.1 Acuse de recibo objetivo: en menos de 72 horas.',
            '3.2 Evaluación inicial: en un máximo de 7 días.',
            '3.3 Por favor da un margen razonable para publicar la corrección antes de divulgar detalles técnicos.',
          ],
        },
        {
          id: 'scope',
          h: '4. Alcance',
          table: {
            headers: ['Dentro del Alcance', 'Fuera del Alcance'],
            rows: [
              ['Aplicación web discoder.petto.sbs', 'Fallos propios de la API de Discord'],
              ['Endpoints de reenvío /api/*', 'Pruebas de denegación de servicio (DDoS)'],
              ['XSS o inyección en Markdown, ANSI o /e/[data]', 'Ingeniería social o phishing'],
              ['Vulnerabilidades en package.json / pnpm-lock.yaml', 'Ataques con acceso físico al navegador del usuario'],
            ],
          },
        },
        {
          id: 'controls',
          h: '5. Protecciones Activas del Repositorio',
          list: [
            '5.1 Protección de rama master: obliga Pull Request y check de build (Node 22) en verde para todos (incluidos admins).',
            '5.2 Force push y borrado de rama bloqueados; los merges usan merge commit real para conservar historial.',
            '5.3 Secret Scanning y Push Protection activos para bloquear fugas accidentales.',
            '5.4 Alertas de Dependabot y actualizaciones mensuales agrupadas activas.',
          ],
        },
        {
          id: 'safe-harbor',
          h: '6. Puerto Seguro (Safe Harbor)',
          p: ['6.1 La investigación de seguridad realizada de buena fe conforme a esta política, sin afectar a otros usuarios ni interrumpir el servicio, no será objeto de acciones legales por parte de los mantenedores de Discoder.'],
        },
        {
          id: 'hygiene',
          h: '7. Higiene de Credenciales para Usuarios',
          list: [
            '7.1 Prefiere Webhooks limitados a un canal frente a Bot Tokens siempre que sea posible.',
            '7.2 Nunca subas tokens ni URLs de webhooks a Git ni los muestres en capturas públicas.',
            '7.3 Rota de inmediato cualquier credencial expuesta en Discord.',
          ],
        },
      ],
    },
    pt: {
      title: 'Política de Segurança',
      subtitle: 'Divulgação coordenada de vulnerabilidades, escopo, proteções do repositório e boas práticas.',
      updated: 'Última atualização: 27 de dezembro de 2026',
      effective: 'Vigência: 27 de dezembro de 2026',
      version: 'Versão 1.0',
      sections: [
        {
          id: 'reporting',
          h: '1. Reportar uma Vulnerabilidade',
          list: [
            'GitHub Security Advisories: https://github.com/PettoBot/discoder/security/advisories/new',
            'Email: juliancamilparratrujillo@gmail.com',
          ],
        },
        {
          id: 'include',
          h: '2. O que Incluir',
          list: [
            '2.1 Rota ou componente afetado.',
            '2.2 Passos claros de reprodução.',
            '2.3 Impacto estimado e sugestão de correção.',
          ],
        },
        {
          id: 'sla',
          h: '3. Prazos de Resposta',
          list: [
            '3.1 Confirmação em até 72 horas.',
            '3.2 Triagem inicial em até 7 dias.',
          ],
        },
        {
          id: 'scope',
          h: '4. Escopo',
          table: {
            headers: ['No Escopo', 'Fora do Escopo'],
            rows: [
              ['Aplicação web discoder.petto.sbs', 'Bugs da própria API do Discord'],
              ['Endpoints /api/*', 'Ataques DDoS ou carga volumétrica'],
              ['XSS / injeção em previews ou /e/[data]', 'Engenharia social'],
              ['Dependências npm / pnpm-lock.yaml', 'Acesso físico ao dispositivo'],
            ],
          },
        },
        {
          id: 'controls',
          h: '5. Proteções do Repositório',
          list: [
            '5.1 Branch master protegida exigindo PR e build (Node 22) aprovado.',
            '5.2 Force push e exclusão bloqueados.',
            '5.3 Secret Scanning e Push Protection ativos.',
            '5.4 Dependabot ativo com atualizações mensais agrupadas.',
          ],
        },
        {
          id: 'safe-harbor',
          h: '6. Safe Harbor',
          p: ['6.1 Pesquisas de segurança de boa-fé seguindo esta política não sofrerão ações legais dos mantenedores.'],
        },
        {
          id: 'hygiene',
          h: '7. Higiene de Credenciais',
          list: [
            '7.1 Prefira Webhooks a Bot Tokens quando possível.',
            '7.2 Nunca publique tokens ou URLs de webhooks.',
            '7.3 Redefina credenciais expostas imediatamente no Discord.',
          ],
        },
      ],
    },
  },
};
