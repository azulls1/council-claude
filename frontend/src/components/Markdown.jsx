import { useEffect, useRef, useState, useId } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import './Markdown.css';

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'strict',
  fontFamily: 'inherit',
});

/** Renderiza un bloque ```mermaid como diagrama. Si falla, muestra el código. */
function Diagram({ code }) {
  const ref = useRef(null);
  const [error, setError] = useState(null);
  const id = 'mmd' + useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    let vivo = true;
    mermaid
      .render(id, code)
      .then(({ svg }) => {
        if (vivo && ref.current) ref.current.innerHTML = svg;
      })
      .catch((e) => vivo && setError(e?.message || 'diagrama inválido'));
    return () => {
      vivo = false;
    };
  }, [code, id]);

  if (error) {
    return (
      <div className="diagram-error">
        <div className="diagram-error-label">No se pudo dibujar el diagrama</div>
        <pre>{code}</pre>
      </div>
    );
  }

  return <div className="diagram" ref={ref} />;
}

/**
 * Markdown completo: tablas y listas de tareas (GFM), diagramas mermaid,
 * y enlaces que abren en pestaña nueva.
 */
export default function Markdown({ children }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ inline, className, children, ...props }) {
            const lenguaje = /language-(\w+)/.exec(className || '')?.[1];
            const texto = String(children).replace(/\n$/, '');

            if (!inline && lenguaje === 'mermaid') {
              return <Diagram code={texto} />;
            }
            if (inline) {
              return (
                <code className="inline-code" {...props}>
                  {children}
                </code>
              );
            }
            return (
              <pre className="code-block">
                <code className={className} {...props}>
                  {children}
                </code>
              </pre>
            );
          },
          table({ children }) {
            return (
              <div className="table-wrap">
                <table>{children}</table>
              </div>
            );
          },
          a({ href, children }) {
            return (
              <a href={href} target="_blank" rel="noreferrer noopener">
                {children}
              </a>
            );
          },
        }}
      >
        {children || ''}
      </ReactMarkdown>
    </div>
  );
}
