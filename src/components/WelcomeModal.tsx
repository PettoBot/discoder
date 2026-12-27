import React, { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import { Fi } from './Icons';
import { useT } from '../lib/i18n';

interface Props { onClose: () => void; mode?: 'v2' | 'embed' }

export const VERSION = '2.0.0';
export const SEEN_KEY = 'dcb_seen_version';

interface StepSpec {
  selector: string;
  prefer: 'right' | 'left' | 'bottom' | 'top';
  pad?: number;
  icon: string;
}

const V2_SPECS: StepSpec[] = [
  { selector: 'aside.sb', prefer: 'right', pad: 0, icon: 'list' },
  { selector: '.config-bar', prefer: 'right', pad: 4, icon: 'settings' },
  { selector: '.toolbar', prefer: 'right', pad: 4, icon: 'plus' },
  { selector: '.panel-left .panel-body', prefer: 'right', pad: 4, icon: 'box' },
  { selector: '.preview-column', prefer: 'left', pad: 4, icon: 'eye' },
  { selector: '.panel-right', prefer: 'left', pad: 4, icon: 'pencil' },
  { selector: '.sb-send', prefer: 'right', pad: 6, icon: 'bolt' },
];

const EMBED_SPECS: StepSpec[] = [
  { selector: 'aside.sb', prefer: 'right', pad: 0, icon: 'list' },
  { selector: '.config-bar', prefer: 'right', pad: 4, icon: 'settings' },
  { selector: '.eb-msg-card', prefer: 'right', pad: 4, icon: 'comment-alt' },
  { selector: '.eb-embed-card', prefer: 'right', pad: 4, icon: 'box' },
  { selector: '.preview-column', prefer: 'left', pad: 4, icon: 'eye' },
  { selector: '.sb-send', prefer: 'right', pad: 6, icon: 'bolt' },
];

type StepText = { title: string; desc: string; tip?: string };

const COPY: Record<string, {
  stepOf: (cur: number, total: number) => string;
  skip: string;
  back: string;
  next: string;
  done: string;
  steps: StepText[];
  embedSteps: StepText[];
}> = {
  en: {
    stepOf: (cur, total) => `STEP ${cur} OF ${total}`,
    skip: 'Close',
    back: 'Back',
    next: 'Next',
    done: 'Finish',
    steps: [
      {
        title: 'Sidebar & Modes',
        desc: 'Switch between Components V2 and classic Embeds anytime. Your draft saves automatically in both modes.',
        tip: 'Collapse it with the arrow at the top to gain extra workspace.',
      },
      {
        title: 'Send Setup',
        desc: 'Choose Bot Token or Webhook. You can also paste a Thread ID, reply to a message, or enter a Message ID to edit an existing post.',
        tip: 'Webhooks only allow link buttons and layout blocks.',
      },
      {
        title: 'Add Components',
        desc: 'Click any block to add it to your message: Container, Row, Button, Text, Section, Gallery, File, Collapsible, or Divider.',
        tip: 'Use the Button shortcut to insert a ready-to-edit row instantly.',
      },
      {
        title: 'Component Tree',
        desc: 'Organize your whole message structure here. Click any item to edit it, reorder with arrows, duplicate, delete, or fold branches.',
        tip: 'Click the green + on a Container or Row to nest blocks inside it.',
      },
      {
        title: 'Live Discord Preview',
        desc: 'See exactly how your message will look in Discord with Twemoji, markdown, ANSI colors, spoilers, timestamps, and collapsibles.',
        tip: 'Click spoilers or collapsibles right inside the preview to test them.',
      },
      {
        title: 'Properties Panel',
        desc: 'When you select a component, all of its settings appear here: text, color, URL, button style, custom emoji, or file upload.',
        tip: 'Buttons accept Unicode emojis, <:name:id>, <a:name:id>, and name:id.',
      },
      {
        title: 'Ready to Send',
        desc: 'Watch the character counter right above, then hit Send to publish straight to Discord. You can also export PNG or JSON from the sidebar.',
        tip: 'Shortcut: press Ctrl + Enter to send quickly.',
      },
    ],
    embedSteps: [
      {
        title: 'Sidebar & Modes',
        desc: 'Switch between classic Embeds and Components V2 anytime. Your draft saves automatically in both editors.',
        tip: 'Collapse the sidebar with the top arrow to get more room.',
      },
      {
        title: 'Send Setup',
        desc: 'Pick Webhook or Bot Token. Paste a Thread ID, Reply ID, or a Message ID / URL to edit an existing message.',
        tip: 'In Webhook mode, click the appearance card to change name and avatar.',
      },
      {
        title: 'Message Content & Toolbar',
        desc: 'Write message text above your embeds using the full formatting toolbar, mentions, timestamps, spoilers, and emojis.',
        tip: 'Fields auto-grow as you type so nothing gets cramped.',
      },
      {
        title: 'Embed Cards & Images',
        desc: 'Click an embed header to customize color, author, title, fields, footer, ANSI colors, and drag local images or thumbnails.',
        tip: 'Use link button rows below to add URL buttons with Unicode or <:name:id> emojis.',
      },
      {
        title: 'Live Discord Preview',
        desc: 'Preview your exact Discord message with Twemoji, custom emojis, nested lists, ANSI colors, spoilers, and link buttons.',
        tip: 'Click spoilers right inside the preview to test revealing them.',
      },
      {
        title: 'Ready to Send',
        desc: 'Hit Send to publish straight to Discord via Webhook or Bot Token. Export PNG or JSON from the sidebar anytime.',
        tip: 'Shortcut: press Ctrl + Enter to send quickly.',
      },
    ],
  },
  es: {
    stepOf: (cur, total) => `PASO ${cur} DE ${total}`,
    skip: 'Cerrar',
    back: 'Atrás',
    next: 'Siguiente',
    done: 'Listo',
    steps: [
      {
        title: 'Sidebar y Modos',
        desc: 'Cambia entre Components V2 y Embeds normales cuando quieras. Tu borrador se guarda automáticamente en ambos modos.',
        tip: 'Contráela con la flecha de arriba para ganar más espacio.',
      },
      {
        title: 'Configuración de envío',
        desc: 'Elige Bot Token o Webhook. También puedes poner Thread ID, responder a un mensaje o pegar un Message ID para editarlo.',
        tip: 'Los webhooks solo permiten botones de enlace y bloques visuales.',
      },
      {
        title: 'Agregar componentes',
        desc: 'Pulsa cualquier bloque para añadirlo al mensaje: Container, Row, Botón, Texto, Section, Gallery, File, Collapsible o Divider.',
        tip: 'El botón rápido "Botón" crea una fila lista para editar.',
      },
      {
        title: 'Árbol de componentes',
        desc: 'Organiza toda la estructura de tu mensaje. Selecciona un nodo para editarlo, muévelo con las flechas, duplícalo o pliega ramas.',
        tip: 'Usa el + verde en un Container o Row para meter bloques dentro.',
      },
      {
        title: 'Vista previa de Discord',
        desc: 'Mira en vivo cómo quedará en Discord con Twemoji, markdown, colores ANSI, spoilers, timestamps y desplegables.',
        tip: 'Puedes hacer clic en spoilers y collapsibles para probarlos.',
      },
      {
        title: 'Panel de propiedades',
        desc: 'Al seleccionar un componente aquí editas todo: texto, color, URL, estilo de botón, emoji personalizado o subida de archivos.',
        tip: 'En botones puedes usar Unicode, <:name:id>, <a:name:id> o name:id.',
      },
      {
        title: 'Listo para enviar',
        desc: 'Revisa el contador de caracteres arriba y pulsa Enviar para publicarlo en Discord. También puedes exportar PNG o JSON desde el menú.',
        tip: 'Atajo rápido: Ctrl + Enter para enviar.',
      },
    ],
    embedSteps: [
      {
        title: 'Sidebar y Modos',
        desc: 'Cambia entre Embeds normales y Components V2 cuando quieras. Tu borrador se guarda automáticamente en ambos editores.',
        tip: 'Contráela con la flecha superior para ganar más espacio.',
      },
      {
        title: 'Configuración de envío',
        desc: 'Elige Webhook o Bot Token. También puedes indicar Thread ID, responder o pegar el ID / URL de un mensaje para editarlo.',
        tip: 'En modo Webhook pulsa en apariencia para personalizar nombre y avatar.',
      },
      {
        title: 'Contenido y formato',
        desc: 'Escribe el texto superior con toda la barra de formato: menciones, timestamps, spoilers, código y emojis.',
        tip: 'Las cajas de texto crecen solas según las líneas que escribas.',
      },
      {
        title: 'Tarjetas de Embed e imágenes',
        desc: 'Pulsa en un embed para editar color, autor, título, campos, footer, ANSI y arrastrar imágenes o thumbnails desde tu equipo.',
        tip: 'Los botones inferiores son de enlace y aceptan Unicode o <:name:id>.',
      },
      {
        title: 'Vista previa de Discord',
        desc: 'Revisa cómo se verá en Discord con Twemoji, emojis custom, sub-viñetas, colores ANSI, spoilers y botones de enlace.',
        tip: 'Haz clic en los spoilers dentro del preview para probarlos.',
      },
      {
        title: 'Listo para enviar',
        desc: 'Pulsa Enviar para publicarlo directo en Discord por Webhook o Bot Token. Exporta PNG o JSON desde la barra lateral.',
        tip: 'Atajo rápido: Ctrl + Enter para enviar.',
      },
    ],
  },
  pt: {
    stepOf: (cur, total) => `PASSO ${cur} DE ${total}`,
    skip: 'Fechar',
    back: 'Voltar',
    next: 'Próximo',
    done: 'Concluir',
    steps: [
      {
        title: 'Sidebar e Modos',
        desc: 'Alterne entre Components V2 e Embeds clássicos quando quiser. Seu rascunho é salvo automaticamente nos dois modos.',
        tip: 'Recolha a barra na seta do topo para ganhar mais espaço.',
      },
      {
        title: 'Configuração de envio',
        desc: 'Escolha Bot Token ou Webhook. Também pode informar Thread ID, responder a uma mensagem ou colar um Message ID para editar.',
        tip: 'Webhooks aceitam apenas botões de link e blocos visuais.',
      },
      {
        title: 'Adicionar componentes',
        desc: 'Clique em qualquer bloco para adicioná-lo: Container, Row, Botão, Texto, Section, Gallery, File, Collapsible ou Divider.',
        tip: 'O atalho de Botão já cria uma linha pronta para editar.',
      },
      {
        title: 'Árvore de componentes',
        desc: 'Organize toda a estrutura da mensagem aqui. Clique para editar, reordene pelas setas, duplique, exclua ou recolha ramos.',
        tip: 'Use o + verde em um Container ou Row para aninhar blocos.',
      },
      {
        title: 'Pré-visualização do Discord',
        desc: 'Veja ao vivo como a mensagem fica no Discord com Twemoji, markdown, cores ANSI, spoilers, timestamps e collapsibles.',
        tip: 'Clique em spoilers e collapsibles para testar no preview.',
      },
      {
        title: 'Painel de propriedades',
        desc: 'Ao selecionar um componente, edite tudo aqui: texto, cor, URL, estilo do botão, emoji customizado ou upload de arquivos.',
        tip: 'Botões aceitam Unicode, <:name:id>, <a:name:id> e name:id.',
      },
      {
        title: 'Pronto para enviar',
        desc: 'Confira o contador de caracteres logo acima e clique em Enviar para publicar no Discord. Exporte PNG ou JSON pela barra lateral.',
        tip: 'Atalho: Ctrl + Enter para enviar rápido.',
      },
    ],
    embedSteps: [
      {
        title: 'Sidebar e Modos',
        desc: 'Alterne entre Embeds clássicos e Components V2 quando quiser. Seu rascunho fica salvo automaticamente nos dois editores.',
        tip: 'Recolha a barra na seta superior para ganhar mais espaço.',
      },
      {
        title: 'Configuração de envio',
        desc: 'Escolha Webhook ou Bot Token. Informe Thread ID, resposta ou cole o ID / URL de uma mensagem para editá-la.',
        tip: 'No modo Webhook, abra aparência para mudar nome e avatar.',
      },
      {
        title: 'Conteúdo e formatação',
        desc: 'Escreva o texto acima do embed com barra de formato, menções, timestamps, spoilers, código e emojis.',
        tip: 'Os campos crescem automaticamente conforme você digita.',
      },
      {
        title: 'Cartões de Embed e imagens',
        desc: 'Clique em um embed para editar cor, autor, título, campos, rodapé, ANSI e arrastar imagens ou thumbnails do seu dispositivo.',
        tip: 'Botões de link aceitam emojis Unicode ou <:name:id>.',
      },
      {
        title: 'Pré-visualização do Discord',
        desc: 'Veja exatamente como fica no Discord com Twemoji, emojis custom, listas aninhadas, ANSI, spoilers e botões de link.',
        tip: 'Clique em spoilers no preview para testar.',
      },
      {
        title: 'Pronto para enviar',
        desc: 'Clique em Enviar para publicar no Discord via Webhook ou Bot Token. Exporte PNG ou JSON pela barra lateral.',
        tip: 'Atalho: Ctrl + Enter para enviar rápido.',
      },
    ],
  },
};

type Rect = { top: number; left: number; width: number; height: number };

const CARD_W = 340;
const CARD_EST_H = 228;
const MARGIN = 16;

function computeCardPosition(rect: Rect | null, prefer: StepSpec['prefer'], vw: number, vh: number): { style: React.CSSProperties; arrow: string | null; isMobile: boolean } {
  if (vw <= 900) {
    return {
      style: {
        left: 12,
        right: 12,
        bottom: 'calc(92px + env(safe-area-inset-bottom, 0px))',
        width: 'auto',
      },
      arrow: null,
      isMobile: true,
    };
  }
  if (!rect) {
    return {
      style: {
        left: Math.max(12, Math.min(vw - CARD_W - 12, (vw - CARD_W) / 2)),
        top: Math.max(12, Math.min(vh - CARD_EST_H - 12, (vh - CARD_EST_H) / 2)),
        width: CARD_W,
      },
      arrow: null,
      isMobile: false,
    };
  }

  let left = 0;
  let top = 0;
  let arrow: string | null = null;

  const tryPlace = (side: StepSpec['prefer']): boolean => {
    if (side === 'right' && rect.left + rect.width + MARGIN + CARD_W <= vw - 12) {
      left = rect.left + rect.width + MARGIN;
      top = rect.top + Math.min(48, Math.max(0, (rect.height - CARD_EST_H) / 2));
      arrow = 'left';
      return true;
    }
    if (side === 'left' && rect.left - MARGIN - CARD_W >= 12) {
      left = rect.left - MARGIN - CARD_W;
      top = rect.top + Math.min(48, Math.max(0, (rect.height - CARD_EST_H) / 2));
      arrow = 'right';
      return true;
    }
    if (side === 'bottom' && rect.top + rect.height + MARGIN + CARD_EST_H <= vh - 12) {
      left = rect.left + rect.width / 2 - CARD_W / 2;
      top = rect.top + rect.height + MARGIN;
      arrow = 'top';
      return true;
    }
    if (side === 'top' && rect.top - MARGIN - CARD_EST_H >= 12) {
      left = rect.left + rect.width / 2 - CARD_W / 2;
      top = rect.top - MARGIN - CARD_EST_H;
      arrow = 'bottom';
      return true;
    }
    return false;
  };

  const order: StepSpec['prefer'][] = [prefer, 'right', 'left', 'bottom', 'top'];
  const placed = order.some(tryPlace);

  if (!placed) {
    return {
      style: {
        left: Math.max(12, Math.min(vw - CARD_W - 12, (vw - CARD_W) / 2)),
        top: Math.max(12, Math.min(vh - CARD_EST_H - 12, (vh - CARD_EST_H) / 2)),
        width: CARD_W,
      },
      arrow: null,
      isMobile: false,
    };
  }

  left = Math.max(12, Math.min(vw - CARD_W - 12, left));
  top = Math.max(12, Math.min(vh - CARD_EST_H - 16, top));

  return {
    style: { left, top, width: CARD_W },
    arrow,
    isMobile: false,
  };
}

export default function WelcomeModal({ onClose, mode = 'v2' }: Props) {
  const { lang } = useT();
  const c = COPY[lang] ?? COPY.en;
  const specs = mode === 'embed' ? EMBED_SPECS : V2_SPECS;
  const stepTexts = mode === 'embed' ? c.embedSteps : c.steps;
  const total = specs.length;
  const [step, setStep] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ vw: 1280, vh: 800 });

  const spec = specs[step];
  const text = stepTexts[step];
  const isFirst = step === 0;
  const isLast = step === total - 1;

  const close = useCallback(() => {
    try { localStorage.setItem(SEEN_KEY, VERSION); } catch { /* ignore */ }
    onClose();
  }, [onClose]);

  const measure = useCallback(() => {
    if (typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ vw, vh });

    const el = document.querySelector(spec.selector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (vw <= 900 && spec.selector === 'aside.sb') {
      setTargetRect(null);
      return;
    }
    if (r.width < 12 || r.height < 12 || r.right <= 2 || r.left >= vw - 2 || r.bottom <= 2 || r.top >= vh - 2) {
      setTargetRect(null);
      return;
    }
    const pad = spec.pad ?? 4;
    const left = Math.max(2, r.left - pad);
    const top = Math.max(2, r.top - pad);
    const width = Math.min(vw - left - 2, r.width + pad * 2);
    const height = Math.min(vh - top - 2, r.height + pad * 2);
    setTargetRect({ top, left, width, height });
  }, [spec]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    const id = window.setTimeout(measure, 80);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      window.clearTimeout(id);
    };
  }, [measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (isLast) close();
        else setStep(s => Math.min(total - 1, s + 1));
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStep(s => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, isLast, total]);

  const { style: cardStyle, arrow, isMobile } = computeCardPosition(targetRect, spec.prefer, viewport.vw, viewport.vh);
  const mobileHint = lang === 'es'
    ? 'Usa las pestañas inferiores o el menú para ir a esta sección en móvil.'
    : lang === 'pt'
      ? 'Use as abas inferiores ou o menu para abrir esta seção no celular.'
      : 'Use the bottom tabs or menu button to open this section on mobile.';

  return (
    <div className="spot-layer" role="dialog" aria-modal="true" aria-labelledby="spot-title">
      {/* Dimmer when no spotlight rect (does NOT close on outside click) */}
      {!targetRect && <div className="spot-fallback-dim" />}

      {/* Animated cutout spotlight */}
      {targetRect && (
        <div
          className="spot-hole"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        >
          <span className="spot-pulse" aria-hidden="true" />
        </div>
      )}

      {/* Click shield blocks editing outside; tour only closes via the X button or Finish */}
      <div className="spot-shield" />

      {/* Coaching tooltip card */}
      <div
        key={step}
        className={`spot-card${isMobile ? ' spot-card-mobile' : ''}${arrow ? ` arrow-${arrow}` : ''}`}
        style={cardStyle}
        onClick={e => e.stopPropagation()}
      >
        <div className="spot-head">
          <div className="spot-badge-row">
            <span className="spot-ic"><Fi name={spec.icon} style={{ fontSize: 13 }} /></span>
            <span className="spot-eyebrow">{c.stepOf(step + 1, total)}</span>
          </div>
          <button type="button" className="spot-x" onClick={close} aria-label={c.skip}>
            <Fi name="cross" style={{ fontSize: 13 }} />
          </button>
        </div>

        <h3 id="spot-title" className="spot-title">{text.title}</h3>
        <p className="spot-desc">{text.desc}</p>

        {text.tip && (
          <div className="spot-tip">
            <Fi name="bolt" style={{ fontSize: 12, color: '#60a5fa', flexShrink: 0, marginTop: 1 }} />
            <span>{text.tip}</span>
          </div>
        )}
        {isMobile && !targetRect && (
          <div className="spot-tip" style={{ marginTop: 8, color: '#9ea5ae' }}>
            <Fi name="info" size={12} style={{ color: '#fab438', flexShrink: 0, marginTop: 1 }} />
            <span>{mobileHint}</span>
          </div>
        )}

        <div className="spot-progress" aria-hidden="true">
          <div style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>

        <div className="spot-foot">
          <div className="spot-dots">
            {specs.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`spot-dot${i === step ? ' active' : i < step ? ' done' : ''}`}
                onClick={() => setStep(i)}
                aria-label={stepTexts[i].title}
              />
            ))}
          </div>
          <div className="spot-btns">
            {!isFirst && (
              <button type="button" className="spot-btn-sec" onClick={() => setStep(s => s - 1)}>{c.back}</button>
            )}
            <button
              type="button"
              className="spot-btn-pri"
              onClick={() => { if (isLast) close(); else setStep(s => s + 1); }}
            >
              {isLast ? c.done : c.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
