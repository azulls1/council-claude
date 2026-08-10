import { IconCouncil, IconPlus, IconChat } from './Icons';
import './Sidebar.css';

function cuando(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const hoy = new Date();
  const mismoDia = d.toDateString() === hoy.toDateString();
  return mismoDia
    ? d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

export default function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="marca">
          <span className="marca-icono"><IconCouncil size={22} /></span>
          <div>
            <h1>Consejo de modelos</h1>
            <span className="marca-sub">deliberación en tres etapas</span>
          </div>
        </div>
        <button className="nueva-btn" onClick={onNewConversation}>
          <IconPlus />
          Nueva consulta
        </button>
      </div>

      <nav className="conversation-list">
        {conversations.length === 0 ? (
          <div className="vacio">
            <IconChat size={22} />
            <span>Todavía no hay consultas</span>
          </div>
        ) : (
          conversations.map((c) => (
            <button
              key={c.id}
              className={`conversation-item ${c.id === currentConversationId ? 'active' : ''}`}
              onClick={() => onSelectConversation(c.id)}
            >
              <span className="conversation-title">{c.title || 'Sin título'}</span>
              <span className="conversation-meta">
                {c.message_count} mensajes
                {c.created_at && <><span className="sep">·</span>{cuando(c.created_at)}</>}
              </span>
            </button>
          ))
        )}
      </nav>

      <footer className="sidebar-footer">
        Corre en tu equipo · las conversaciones se guardan en <code>data/</code>
      </footer>
    </aside>
  );
}
