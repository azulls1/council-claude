import { useState, useEffect, useRef } from 'react';
import Markdown from './Markdown';
import Stage1 from './Stage1';
import Stage2 from './Stage2';
import Stage3 from './Stage3';
import Welcome from './Welcome';
import { IconSend, IconCouncil } from './Icons';
import './ChatInterface.css';

function Cargando({ texto }) {
  return (
    <div className="stage-loading">
      <span className="spinner" />
      <span>{texto}</span>
    </div>
  );
}

export default function ChatInterface({
  conversation,
  onSendMessage,
  isLoading,
  onNewConversation,
}) {
  const [input, setInput] = useState('');
  const finRef = useRef(null);
  const areaRef = useRef(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, isLoading]);

  // La caja crece con el texto, hasta un tope
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 260) + 'px';
  }, [input]);

  const enviar = (e) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const teclas = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviar(e);
    }
  };

  if (!conversation) {
    return (
      <div className="chat-interface">
        <Welcome onNewConversation={onNewConversation} hayConversacion={false} />
      </div>
    );
  }

  const vacia = conversation.messages.length === 0;

  return (
    <div className="chat-interface">
      <div className="messages-container">
        {vacia ? (
          <Welcome hayConversacion />
        ) : (
          conversation.messages.map((msg, i) => (
            <div key={i} className="message-group">
              {msg.role === 'user' ? (
                <div className="user-message">
                  <div className="message-label">Tú</div>
                  <div className="message-content">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
              ) : (
                <div className="assistant-message">
                  <div className="message-label consejo">
                    <IconCouncil size={15} />
                    Consejo
                  </div>

                  {msg.loading?.stage1 && (
                    <Cargando texto="Etapa 1 · recogiendo opiniones independientes…" />
                  )}
                  {msg.stage1 && <Stage1 responses={msg.stage1} />}

                  {msg.loading?.stage2 && (
                    <Cargando texto="Etapa 2 · los modelos se evalúan entre sí…" />
                  )}
                  {msg.stage2 && (
                    <Stage2
                      rankings={msg.stage2}
                      labelToModel={msg.metadata?.label_to_model}
                      aggregateRankings={msg.metadata?.aggregate_rankings}
                    />
                  )}

                  {msg.loading?.stage3 && (
                    <Cargando texto="Etapa 3 · el presidente redacta la síntesis…" />
                  )}
                  {msg.stage3 && <Stage3 finalResponse={msg.stage3} />}
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && vacia && (
          <div className="loading-indicator">
            <span className="spinner" />
            <span>Consultando al consejo…</span>
          </div>
        )}

        <div ref={finRef} />
      </div>

      {vacia && (
        <form className="input-form" onSubmit={enviar}>
          <div className="input-caja">
            <textarea
              ref={areaRef}
              className="message-input"
              placeholder="Escribe tu pregunta, o pega un documento completo…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={teclas}
              disabled={isLoading}
              rows={3}
            />
            <button
              type="submit"
              className="send-button"
              disabled={!input.trim() || isLoading}
              title="Enviar (Enter)"
            >
              <IconSend size={17} />
              Consultar
            </button>
          </div>
          <div className="input-ayuda">
            <kbd>Enter</kbd> envía · <kbd>Shift</kbd>+<kbd>Enter</kbd> salto de línea
            <span className="sep">·</span>
            una consulta tarda entre uno y tres minutos
          </div>
        </form>
      )}
    </div>
  );
}
