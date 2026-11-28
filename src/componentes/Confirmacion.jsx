import { buscarDistribuidor, calcularTotal, pesos } from "../datos.js";
import { diaYHora, proximaApertura } from "../horario.js";

// Precio total y fecha de despacho antes de confirmar (E3, hallazgo de visibilidad y prevención de errores).

export const textoPago = (pago) =>
  pago === "ahora" ? "Pago en línea (simulado): no se cobrará nada" : "Pagará al recibir, en efectivo o medio electrónico";

export function Montos({ pedido, montos }) {
  return (
    <dl className="montos">
      <dt>Cilindro de {pedido.tamano} kg</dt>
      <dd>{pesos(montos.precio)}</dd>
      {montos.descuento > 0 && (
        <>
          <dt>Descuento del cupón</dt>
          <dd className="descuento">−{pesos(montos.descuento)}</dd>
        </>
      )}
      <dt className="total">Total a pagar</dt>
      <dd className="total">{pesos(montos.total)}</dd>
    </dl>
  );
}

export default function Confirmacion({ pedido, tieneDescuento, reloj, onConfirmar, onModificar }) {
  const distribuidor = buscarDistribuidor(pedido.distribuidor);
  const montos = calcularTotal(pedido, tieneDescuento);
  const despachoAt = proximaApertura(reloj);
  const entregaAt = new Date(despachoAt.getTime() + distribuidor.plazoMin * 60000);
  const fueraDeHorario = despachoAt > reloj;

  return (
    <section className="pantalla">
      <h1>Revise su pedido</h1>

      <div className="tarjeta">
        <p className="etiqueta">Su pedido</p>
        <dl className="detalle">
          <dt>Dirección</dt><dd>{pedido.direccion}</dd>
          <dt>Distribuidor</dt><dd>{distribuidor.nombre}</dd>
          <dt>Pago</dt><dd>{textoPago(pedido.pago)}</dd>
        </dl>
      </div>

      <div className="tarjeta">
        <p className="etiqueta">Precio</p>
        <Montos pedido={pedido} montos={montos} />
      </div>

      <div className={`bloque ${fueraDeHorario ? "alerta" : "info"}`}>
        {fueraDeHorario ? (
          <>
            <p className="titulo-alerta">Fuera del horario de atención</p>
            <p>Su pedido se despachará {diaYHora(despachoAt, reloj)}.</p>
          </>
        ) : (
          <p>Se despachará apenas confirme.</p>
        )}
        <p><strong>Entrega estimada:</strong> {diaYHora(entregaAt, reloj)}</p>
      </div>

      <button className="boton" onClick={onConfirmar}>Confirmar pedido</button>
      <button className="boton secundario" onClick={onModificar}>Modificar pedido</button>
    </section>
  );
}
