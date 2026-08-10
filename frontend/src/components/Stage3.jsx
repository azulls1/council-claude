import Markdown from './Markdown';
import { IconGavel } from './Icons';
import { nombreCorto, estiloDe } from '../models';
import './Stage3.css';

export default function Stage3({ finalResponse }) {
  if (!finalResponse) return null;

  return (
    <section className="stage stage3">
      <header className="stage-head">
        <span className="stage-icon"><IconGavel /></span>
        <div>
          <h3 className="stage-title">Etapa 3 · Respuesta del consejo</h3>
          <p className="stage-sub">
            El presidente leyó todas las respuestas y las evaluaciones, y las sintetizó.
          </p>
        </div>
        <span className="badge-modelo" style={estiloDe(finalResponse.model)}>
          <span className="punto" />
          {nombreCorto(finalResponse.model)}
        </span>
      </header>

      <div className="final-cuerpo">
        <Markdown>{finalResponse.response}</Markdown>
      </div>
    </section>
  );
}
