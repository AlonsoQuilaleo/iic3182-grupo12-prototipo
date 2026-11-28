import { buscarDistribuidor } from "../datos.js";

// Las respuestas describen el comportamiento del prototipo (E3: alineadas con lo que realmente ocurre).
const PREGUNTAS = [
  {
    pregunta: "¿Qué hago si mi pedido se atrasa?",
    respuesta:
      "Si su pedido no llega a la hora de entrega estimada, se mostrará un aviso para contactar directamente a su distribuidor.",
  },
  {
    pregunta: "¿Cómo uso mi descuento o QR?",
    respuesta:
      "Si paga al recibir, cuando el camión esté frente a su domicilio la pantalla mostrará su QR y su código para mostrárselos al chofer. Si paga en línea, el descuento ya viene aplicado en el total y no necesita QR.",
  },
  {
    pregunta: "¿Cuál es el horario de atención?",
    respuesta:
      "De lunes a viernes, de 6:00 a 20:00, sin incluir feriados. Si pide fuera de ese horario, la pantalla le indica cuándo se despachará antes de confirmar.",
  },
];

export default function Ayuda({ cuenta, contactar, onVolver, distribuidorActivo }) {
  return (
    <section className="pantalla">
      <h1>¿Necesitas ayuda?</h1>

      <div className="tarjeta">
        <h2>Preguntas frecuentes</h2>
        {PREGUNTAS.map((p) => (
          <details key={p.pregunta}>
            <summary>{p.pregunta}</summary>
            <p>{p.respuesta}</p>
          </details>
        ))}
      </div>

      <div className="tarjeta pila">
        <h2>Contacto</h2>
        {distribuidorActivo ? (
          // E3: con un pedido activo se ofrece su distribuidor, sea invitado o registrado.
          <>
            <p className="suave">Llamar a la distribuidora de su pedido actual:</p>
            <button className="boton" onClick={() => contactar("distribuidor", distribuidorActivo)}>
              {buscarDistribuidor(distribuidorActivo).nombre}
            </button>
            <hr className="separador" />
          </>
        ) : (
          cuenta === "registrado" && (
            <>
              <button className="boton" onClick={() => contactar("distribuidor")}>
                Llamar a su distribuidor habitual
              </button>
              <hr className="separador" />
            </>
          )
        )}
        <button className="boton secundario" onClick={() => contactar("servicio")}>
          Servicio al cliente
        </button>
      </div>

      <button className="boton secundario" onClick={onVolver}>Volver</button>
    </section>
  );
}
