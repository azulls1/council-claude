import { useState } from 'react';
import Markdown from './Markdown';
import { IconVoices } from './Icons';
import { nombreCorto, proveedor, estiloDe } from '../models';
import './Stage1.css';

export default function Stage1({ responses }) {
  const [activa, setActiva] = useState(0);

  if (!responses || responses.length === 0) return null;

  const actual = responses[activa];

  return (
    <section className="stage stage1">
      <header className="stage-head">
        <span className="stage-icon"><IconVoices /></span>
        <div>
          <h3 className="stage-title">Etapa 1 · Opiniones independientes</h3>
          <p className="stage-sub">
            Cada modelo respondió por separado, sin ver lo que dijeron los demás.
          </p>
        </div>
        <span className="stage-count">{responses.length} respuestas</span>
      </header>

      <div className="tabs" role="tablist">
        {responses.map((r, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={activa === i}
            className={`tab ${activa === i ? 'active' : ''}`}
            style={estiloDe(r.model)}
            onClick={() => setActiva(i)}
          >
            <span className="punto" />
            {nombreCorto(r.model)}
          </button>
        ))}
      </div>

      <div className="tab-content" key={activa}>
        <div className="respuesta-head">
          <span className="badge-modelo" style={estiloDe(actual.model)}>
            <span className="punto" />
            {nombreCorto(actual.model)}
          </span>
          <span className="proveedor">{proveedor(actual.model)}</span>
          <span className="largo">{(actual.response || '').length} caracteres</span>
        </div>
        <Markdown>{actual.response}</Markdown>
      </div>
    </section>
  );
}
