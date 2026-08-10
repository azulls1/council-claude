import { IconCouncil, IconVoices, IconScale, IconGavel, IconArrowDown } from './Icons';
import './Welcome.css';

const ETAPAS = [
  {
    n: 1,
    icono: <IconVoices size={22} />,
    titulo: 'Opiniones independientes',
    texto: 'Tu pregunta va a cada modelo por separado. Ninguno ve lo que responden los demás.',
    clase: 'e1',
  },
  {
    n: 2,
    icono: <IconScale size={22} />,
    titulo: 'Se evalúan entre sí',
    texto: 'Cada uno lee las respuestas ajenas con las identidades ocultas y las ordena por precisión, para que nadie favorezca a los de su casa.',
    clase: 'e2',
  },
  {
    n: 3,
    icono: <IconGavel size={22} />,
    titulo: 'Síntesis del presidente',
    texto: 'Un modelo designado toma todo —respuestas y evaluaciones— y redacta la conclusión.',
    clase: 'e3',
  },
];

export default function Welcome({ onNewConversation, hayConversacion }) {
  return (
    <div className="welcome">
      <div className="welcome-inner">
        <span className="welcome-icono"><IconCouncil size={34} /></span>
        <h2>
          {hayConversacion ? 'Haz tu consulta' : 'Consejo de modelos'}
        </h2>
        <p className="welcome-lead">
          En vez de preguntarle a un solo modelo, varios responden, se critican
          entre sí y uno redacta la conclusión.
        </p>

        <div className="etapas">
          {ETAPAS.map((e, i) => (
            <div key={e.n} className="etapa-wrap">
              <div className={`etapa ${e.clase}`}>
                <div className="etapa-top">
                  <span className="etapa-icono">{e.icono}</span>
                  <span className="etapa-num">Etapa {e.n}</span>
                </div>
                <h3>{e.titulo}</h3>
                <p>{e.texto}</p>
              </div>
              {i < ETAPAS.length - 1 && (
                <span className="flecha"><IconArrowDown size={16} /></span>
              )}
            </div>
          ))}
        </div>

        {!hayConversacion && (
          <button className="welcome-btn" onClick={onNewConversation}>
            Empezar una consulta
          </button>
        )}

        <p className="welcome-pie">
          Puedes pegar un documento completo en la pregunta. Los miembros del
          consejo <strong>no tienen herramientas</strong>: solo leen lo que les escribas.
        </p>
      </div>
    </div>
  );
}
