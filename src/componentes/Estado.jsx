import { useState } from "react";
import { CODIGO_DESCUENTO, ETAPAS, USUARIO_REGISTRADO, buscarDistribuidor, pesos } from "../datos.js";
import { diaYHora, duracion } from "../horario.js";
import LineaTiempo from "./LineaTiempo.jsx";
import Qr from "./Qr.jsx";
import { LuCheck } from "react-icons/lu";
import { FaTriangleExclamation } from "react-icons/fa6";
import { MdNotificationsActive } from "react-icons/md";

export default function Estado({
  cuenta, pedido, contactar, seguimiento, reloj, cupon,
  onCerrarAviso, onCancelar, onNuevoPedido, onInicio,
}) {
  const { etapas, idx, pedidoAt, despachoAt, entregaAt, plazoMs, montos, numero } = seguimiento;
  const actual = etapas[idx];
  const [confirmaCancelar, setConfirmaCancelar] = useState(false);
  // La hora de despacho solo se menciona si la entrega real supera el plazo del distribuidor.
  const entregaMayorAPlazo = entregaAt - pedidoAt > plazoMs;
  const enEspera = ["realizado", "comunicado", "camino"].includes(actual);
  // E3: el atraso se detecta también si el pedido sigue en «Pedido realizado» (el chofer no fue comunicado).
  // Las etapas no avanzan solas: cambian solo con una confirmación real (decisión de diseño 3).
  const atrasado = enEspera && reloj >= entregaAt;
  // E3: se puede cancelar hasta antes de que el pedido salga en camino.
  const cancelable = ["pago", "realizado", "comunicado"].includes(actual);
  const tieneDescuento = cuenta === "invitado" || cupon;
  // Si pagó en línea, el descuento ya se aplicó al pagar: no hay QR que mostrar al chofer.
  const muestraDescuento = tieneDescuento && pedido.pago === "recibir";
  const tiempoRestante = reloj < despachoAt ? duracion(plazoMs) : duracion(Math.max(entregaAt - reloj, 0));
  const distribuidor = buscarDistribuidor(pedido.distribuidor);
  const esHabitual = cuenta === "registrado" && pedido.distribuidor === USUARIO_REGISTRADO.distribuidorHabitual;

  return (
    <section className="pantalla">
      {/* E3: aviso explícito de que el pedido quedó creado, con ambas formas de pago. */}
      {seguimiento.avisoCreado && (
        <div className="capa" role="dialog" aria-modal="true" aria-labelledby="titulo-creado">
          <div className="popup">
            <p className="popup-icono" aria-hidden="true"><LuCheck /></p>
            <p id="titulo-creado" className="destacado">Pedido creado con éxito</p>
            <p className="suave">Número de pedido: {numero}</p>
            {pedido.pago === "ahora" && <p className="suave">Pago en línea confirmado (simulado).</p>}
            {pedido.pago === "ahora" && montos.descuento > 0 && (
              <p className="suave">Cupón de descuento aplicado.</p>
            )}
            <button className="boton espacio-arriba" onClick={onCerrarAviso}>Aceptar</button>
          </div>
        </div>
      )}

      {confirmaCancelar && (
        <div className="capa" role="dialog" aria-modal="true" aria-labelledby="titulo-cancelar">
          <div className="popup pila">
            <p id="titulo-cancelar" className="destacado">¿Cancelar el pedido {numero}?</p>
            <p className="suave">Esta acción no se puede deshacer.</p>
            {pedido.pago === "ahora" && <p className="suave">Se le devolverá el pago en línea (simulado).</p>}
            <button className="boton peligro" onClick={onCancelar}>Sí, cancelar pedido</button>
            <button className="boton secundario" onClick={() => setConfirmaCancelar(false)}>No, mantener pedido</button>
          </div>
        </div>
      )}

      <div className="tarjeta">
        <p className="estado-actual">{ETAPAS[actual]}</p>
        {actual === "frente" && <p className="texto-normal">Salga a recibirlo.</p>}
        {actual === "finalizado" && <p className="texto-normal">Su pedido ha sido entregado con éxito.</p>}
      </div>

      <div className="tarjeta">
        <LineaTiempo etapas={etapas} idx={idx} />
      </div>

      {enEspera && (
        <div className={`bloque ${atrasado ? "alerta" : "info"}`}>
          {/* E3: en vez de «0 minutos», se indica que el plazo venció (la alerta de abajo da la acción). */}
          <p><strong>Tiempo estimado para la entrega:</strong> {atrasado ? `plazo de ${duracion(plazoMs)} vencido` : tiempoRestante}</p>
          <p>
            <strong>Hora de entrega estimada:</strong> {diaYHora(entregaAt, reloj)}
            {atrasado && <span className="vencida"> (vencida)</span>}
          </p>
        </div>
      )}

      {/* E3: orden por gravedad: plazo vencido, alerta con contacto y, al final, el horario de atención. */}
      {atrasado && (
        <div className="bloque alerta" role="alert">
          <p className="titulo-alerta"><FaTriangleExclamation className="icono-alerta" aria-hidden="true" /> Su pedido se encuentra atrasado</p>
          <p>Puede contactar directamente a su distribuidor para reportar este atraso.</p>
          <button className="boton" onClick={() => contactar("distribuidor", pedido.distribuidor)}>
            Llamar a {distribuidor.nombre}
          </button>
        </div>
      )}

      <div className="bloque info">
        <p>
          Los horarios de atención son de lunes a viernes de 6:00 a 20:00, sin incluir feriados
          {actual === "realizado" && entregaMayorAPlazo
            ? `, por lo que su pedido será despachado ${diaYHora(despachoAt, reloj)}.`
            : "."}
        </p>
      </div>

      {actual === "camino" && muestraDescuento && (
        <div className="bloque discreto">
          <p>Aquí tiene su código de descuento:</p>
          <p className="codigo">{CODIGO_DESCUENTO}</p>
        </div>
      )}

      {actual === "frente" && muestraDescuento && (
        <div className="bloque info">
          <p>Muestre este QR o código de descuento al chofer para acceder a estos beneficios.</p>
          <div className="qr">
            <Qr />
            <span className="codigo grande">{CODIGO_DESCUENTO}</span>
          </div>
        </div>
      )}

      {actual === "frente" && pedido.pago === "recibir" && (
        <div className="bloque recordatorio">
          <p><MdNotificationsActive className="icono-recordatorio" aria-hidden="true" /> <strong>Recordatorio:</strong> Pagar {pesos(montos.total)} al chofer.</p>
        </div>
      )}

      {actual === "finalizado" && (
        <>
          <div className="bloque alerta" role="alert">
            <p>Si usted no fue quien recibió el pedido, por favor comuníquese con servicio al cliente.</p>
            <button className="boton" onClick={() => contactar("servicio")}>Contactar a servicio al cliente</button>
          </div>
        </>
      )}

      <details className="tarjeta resumen">
        <summary>Resumen del pedido {numero}</summary>
        <dl>
          <dt>Cilindro</dt><dd>{pedido.tamano} kg</dd>
          <dt>Dirección</dt><dd>{pedido.direccion}</dd>
          <dt>Distribuidor</dt>
          <dd>
            {distribuidor.nombre}
            {esHabitual && <span className="chip">Habitual</span>}
          </dd>
          <dt>Pago</dt><dd>{pedido.pago === "ahora" ? "Pagado en línea (simulado)" : "Pagará al recibir"}</dd>
          {montos.descuento > 0 && <><dt>Descuento</dt><dd>−{pesos(montos.descuento)}</dd></>}
          <dt>Total</dt><dd>{pesos(montos.total)}</dd>
        </dl>
      </details>

      {cancelable && (
        <button className="boton peligro-secundario" onClick={() => setConfirmaCancelar(true)}>Cancelar pedido</button>
      )}

      {/* E3: salida del flujo sin reiniciar la interfaz, bajo el resumen. */}
      {actual === "finalizado" && (
        <>
          <button className="boton" onClick={onNuevoPedido}>Hacer un nuevo pedido</button>
          <button className="boton secundario" onClick={onInicio}>Volver al inicio</button>
        </>
      )}
    </section>
  );
}
