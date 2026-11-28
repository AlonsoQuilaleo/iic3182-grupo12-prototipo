import { useRef, useState } from "react";
import { DISTRIBUIDORES, PRECIOS, TAMANOS, USUARIO_REGISTRADO, pesos } from "../datos.js";

// E3: la dirección debe tener calle y número (antes se aceptaba «asd»).
// Revisión mínima de formato (una palabra de calle y luego un número): no verifica que la dirección exista.
export const direccionValida = (texto) => /[a-záéíóúñ]{3,}.*\s\d+/i.test(texto);

const plazoTexto = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}` : `${min} min`);

const ErrorCampo = ({ id, children }) => (
  <p id={id} className="error-campo" role="alert">{children}</p>
);

export default function Pedido({ cuenta, pedido, setPedido, onRevisar }) {
  const guardada = USUARIO_REGISTRADO.ultimoPedido.direccion;
  // El registrado parte con su dirección guardada; «Otra dirección» abre el campo de texto.
  // modo: "guardada" | "otra" | null (ninguna elegida).
  const [modo, setModo] = useState(pedido.direccion === guardada ? "guardada" : pedido.direccion ? "otra" : null);
  const [tocoDireccion, setTocoDireccion] = useState(false);
  // E3: el botón siempre se puede presionar; si falta algo, se marca en rojo cada campo y se sube al primero.
  const [intento, setIntento] = useState(false);
  const refs = { direccion: useRef(null), tamano: useRef(null), distribuidor: useRef(null), pago: useRef(null) };
  const cambiar = (campo, valor) => setPedido({ ...pedido, [campo]: valor });
  // E3: tocar una opción ya elegida la deselecciona.
  const alternar = (campo, valor) => cambiar(campo, pedido[campo] === valor ? null : valor);

  const dirOk = direccionValida(pedido.direccion);
  const errores = {
    direccion: !pedido.direccion.trim()
      ? "Debe ingresar su dirección."
      : !dirOk
        ? "Ingrese calle y número, por ejemplo: Las Orquídeas 123, Maipú."
        : null,
    tamano: !pedido.tamano && "Debe seleccionar el tamaño del cilindro.",
    distribuidor: !pedido.distribuidor && "Debe seleccionar un distribuidor.",
    pago: !pedido.pago && "Debe seleccionar una forma de pago.",
  };
  // La dirección mal escrita se avisa al salir del campo; lo vacío, recién al presionar el botón.
  const ver = (campo) =>
    campo === "direccion"
      ? (intento || (tocoDireccion && pedido.direccion.trim())) && errores.direccion
      : intento && errores[campo];

  const revisar = () => {
    const primero = Object.keys(errores).find((c) => errores[c]);
    if (!primero) return onRevisar();
    setIntento(true);
    const nodo = refs[primero].current;
    nodo.scrollIntoView({ behavior: "smooth", block: "center" });
    nodo.querySelector("input, button")?.focus({ preventScroll: true });
  };

  const elegirGuardada = () => {
    const quitar = modo === "guardada";
    setModo(quitar ? null : "guardada");
    cambiar("direccion", quitar ? "" : guardada);
  };
  const elegirOtra = () => {
    setModo(modo === "otra" ? null : "otra");
    cambiar("direccion", "");
  };

  const campoDireccion = (
    <input
      id="direccion"
      className={`campo ${ver("direccion") ? "con-error" : ""}`}
      value={pedido.direccion}
      placeholder="Calle, número y comuna"
      aria-invalid={ver("direccion") ? true : undefined}
      aria-describedby={ver("direccion") ? "error-direccion" : undefined}
      onChange={(e) => cambiar("direccion", e.target.value)}
      onBlur={() => setTocoDireccion(true)}
    />
  );

  return (
    <section className="pantalla">
      <h1>Su pedido</h1>

      <div className={`tarjeta ${ver("direccion") ? "tarjeta-error" : ""}`} ref={refs.direccion}>
        <label className="etiqueta" htmlFor="direccion">Dirección</label>
        {cuenta === "registrado" ? (
          <div className="pila">
            <button
              className={`opcion ${modo === "guardada" ? "elegida" : ""}`}
              aria-pressed={modo === "guardada"}
              onClick={elegirGuardada}
            >
              {guardada}
            </button>
            <button
              className={`opcion ${modo === "otra" ? "elegida" : ""}`}
              aria-pressed={modo === "otra"}
              onClick={elegirOtra}
            >
              Otra dirección
            </button>
            {modo === "otra" && campoDireccion}
          </div>
        ) : (
          campoDireccion
        )}
        {ver("direccion") && <ErrorCampo id="error-direccion">{errores.direccion}</ErrorCampo>}
      </div>

      <div className={`tarjeta ${ver("tamano") ? "tarjeta-error" : ""}`} ref={refs.tamano}>
        <p className="etiqueta">Tamaño del cilindro</p>
        <div className="opciones-grilla">
          {TAMANOS.map((t) => {
            const ultimo = cuenta === "registrado" && t === USUARIO_REGISTRADO.ultimoPedido.tamano;
            return (
              <button
                key={t}
                className={`opcion ${pedido.tamano === t ? "elegida" : ""}`}
                aria-pressed={pedido.tamano === t}
                onClick={() => alternar("tamano", t)}
              >
                {t} kg
                {ultimo && <span className="chip chip-bajo">Último pedido</span>}
              </button>
            );
          })}
        </div>
        {ver("tamano") && <ErrorCampo>{errores.tamano}</ErrorCampo>}
      </div>

      <div className={`tarjeta ${ver("distribuidor") ? "tarjeta-error" : ""}`} ref={refs.distribuidor}>
        <p className="etiqueta">Distribuidor</p>
        <div className="pila">
          {DISTRIBUIDORES.map((d) => {
            const habitual = cuenta === "registrado" && d.id === USUARIO_REGISTRADO.distribuidorHabitual;
            // E3: precio y tiempo de despacho para poder comparar.
            const precio = pedido.tamano
              ? pesos(PRECIOS[d.id][pedido.tamano])
              : `desde ${pesos(PRECIOS[d.id][TAMANOS[0]])}`;
            return (
              <button
                key={d.id}
                className={`opcion fila ${pedido.distribuidor === d.id ? "elegida" : ""}`}
                aria-pressed={pedido.distribuidor === d.id}
                onClick={() => alternar("distribuidor", d.id)}
              >
                <span>
                  {d.nombre}
                  {habitual && <span className="chip">Habitual</span>}
                  <span className="detalle-opcion">Despacho en {plazoTexto(d.plazoMin)}</span>
                </span>
                <span className="precio-opcion">{precio}</span>
              </button>
            );
          })}
        </div>
        {!pedido.tamano && !ver("distribuidor") && <p className="nota">Elija el tamaño para ver el precio exacto.</p>}
        {ver("distribuidor") && <ErrorCampo>{errores.distribuidor}</ErrorCampo>}
      </div>

      <div className={`tarjeta ${ver("pago") ? "tarjeta-error" : ""}`} ref={refs.pago}>
        <p className="etiqueta">Forma de pago</p>
        <div className="pila">
          <button
            className={`opcion ${pedido.pago === "ahora" ? "elegida" : ""}`}
            aria-pressed={pedido.pago === "ahora"}
            onClick={() => alternar("pago", "ahora")}
          >
            Pago en línea
            <span className="suave"> (simulado)</span>
          </button>
          <button
            className={`opcion ${pedido.pago === "recibir" ? "elegida" : ""}`}
            aria-pressed={pedido.pago === "recibir"}
            onClick={() => alternar("pago", "recibir")}
          >
            Pagar al recibir
            <span className="suave"> (efectivo o medio electrónico)</span>
          </button>
        </div>
        {ver("pago") && <ErrorCampo>{errores.pago}</ErrorCampo>}
      </div>

      <button className="boton" onClick={revisar}>Revisar y confirmar</button>
    </section>
  );
}
