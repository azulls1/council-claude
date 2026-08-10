import { useState } from 'react';
import Markdown from './Markdown';
import { IconScale, IconTrophy } from './Icons';
import { nombreCorto, estiloDe } from '../models';
import './Stage2.css';

/** Sustituye "Response A" por el nombre del modelo, solo para que tú lo leas. */
function desanonimizar(texto, mapa) {
  if (!mapa || !texto) return texto || '';
  let salida = texto;
  Object.entries(mapa).forEach(([etiqueta, modelo]) => {
    salida = salida.replace(new RegExp(etiqueta, 'g'), `**${nombreCorto(modelo)}**`);
  });
  return salida;
}

export default function Stage2({ rankings, labelToModel, aggregateRankings }) {
  const [activa, setActiva] = useState(0);

  if (!rankings || rankings.length === 0) return null;

  const actual = rankings[activa];
  const podio = aggregateRankings || [];

  return (
    <section className="stage stage2">
      <header className="stage-head">
        <span className="stage-icon"><IconScale /></span>
        <div>
          <h3 className="stage-title">Etapa 2 · Se evalúan entre sí</h3>
          <p className="stage-sub">
            Cada modelo leyó las respuestas de los demás <strong>con las identidades
            ocultas</strong> —«Respuesta A, B, C…»— y las ordenó por precisión.
          </p>
        </div>
      </header>

      {podio.length > 0 && (
        <div className="podio">
          <div className="podio-head">
            <IconTrophy />
            <span>Resultado agregado</span>
            <small>posición media entre todos los votos · menor es mejor</small>
          </div>
          <ol className="podio-lista">
            {podio.map((a, i) => (
              <li key={i} className="podio-item" style={estiloDe(a.model)}>
                <span className="podio-pos">{i + 1}</span>
                <span className="badge-modelo" style={estiloDe(a.model)}>
                  <span className="punto" />
                  {nombreCorto(a.model)}
                </span>
                <div className="podio-barra">
                  <div
                    className="podio-relleno"
                    style={{
                      width: `${Math.max(6, (1 - (a.average_rank - 1) / Math.max(1, podio.length - 1)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="podio-cifra">{a.average_rank.toFixed(2)}</span>
                <span className="podio-votos">{a.rankings_count} votos</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <h4 className="sub-title">Evaluación de cada miembro</h4>

      <div className="tabs" role="tablist">
        {rankings.map((r, i) => (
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
          <span className="nota">evaluó a los otros tres</span>
        </div>

        <Markdown>{desanonimizar(actual.ranking, labelToModel)}</Markdown>

        {actual.impugnaciones?.length > 0 && (
          <div className="impugnaciones">
            <div className="impug-label">
              Impugna {actual.impugnaciones.length}{' '}
              {actual.impugnaciones.length === 1 ? 'afirmación' : 'afirmaciones'}
            </div>
            <ul className="impug-lista">
              {actual.impugnaciones.map((im, i) => (
                <li key={i}>
                  {im.contra && (
                    <span className="badge-modelo" style={estiloDe(im.contra)}>
                      <span className="punto" />
                      {nombreCorto(im.contra)}
                    </span>
                  )}
                  {im.cita && <q className="impug-cita">{im.cita}</q>}
                  <span className="impug-motivo">{im.motivo}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {actual.parsed_ranking?.length > 0 && (
          <div className="orden-extraido">
            <div className="orden-label">Orden que interpretó el sistema</div>
            <ol className="orden-lista">
              {actual.parsed_ranking.map((etiqueta, i) => {
                const modelo = labelToModel?.[etiqueta];
                return (
                  <li key={i}>
                    <span className="orden-num">{i + 1}</span>
                    {modelo ? (
                      <span className="badge-modelo" style={estiloDe(modelo)}>
                        <span className="punto" />
                        {nombreCorto(modelo)}
                      </span>
                    ) : (
                      <span className="orden-crudo">{etiqueta}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      <p className="pie-nota">
        Los nombres aparecen en negrita <strong>solo para que tú los leas</strong>:
        durante la evaluación los modelos vieron etiquetas anónimas.
      </p>
    </section>
  );
}
