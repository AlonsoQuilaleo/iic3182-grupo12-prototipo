// Datos de prueba. Todo es ficticio: nombres, teléfonos, direcciones y códigos.

// plazoMin: tiempo de despacho ficticio de cada distribuidor (máximo 2 horas, el plazo estipulado).
export const DISTRIBUIDORES = [
  { id: "aromos", nombre: "Gas Los Aromos", telefono: "+56 9 0000 0001", plazoMin: 90 },
  { id: "roble", nombre: "Distribuidora El Roble", telefono: "+56 9 0000 0002", plazoMin: 120 },
  { id: "cordillera", nombre: "Gas Cordillera", telefono: "+56 9 0000 0003", plazoMin: 60 },
];

export const TAMANOS = [5, 11, 15, 45]; // kg

// Precios ficticios en pesos, por distribuidor y tamaño de cilindro.
export const PRECIOS = {
  aromos: { 5: 14990, 11: 23490, 15: 30490, 45: 89990 },
  roble: { 5: 14490, 11: 22990, 15: 29990, 45: 88490 },
  cordillera: { 5: 15490, 11: 23990, 15: 30990, 45: 90990 },
};

// Descuento ficticio del cupón, por tamaño (igual para todos los distribuidores).
export const DESCUENTO = { 5: 2000, 11: 4200, 15: 5200, 45: 12000 };

export const pesos = (n) => `$${n.toLocaleString("es-CL")}`;

export function calcularTotal(pedido, tieneDescuento) {
  if (!pedido.distribuidor || !pedido.tamano) return null;
  const precio = PRECIOS[pedido.distribuidor][pedido.tamano];
  const descuento = tieneDescuento ? DESCUENTO[pedido.tamano] : 0;
  return { precio, descuento, total: precio - descuento };
}

// Usuario registrado simulado: su distribuidor habitual y los datos de su último pedido.
export const USUARIO_REGISTRADO = {
  nombre: "Usuario de prueba",
  distribuidorHabitual: "aromos",
  ultimoPedido: { direccion: "Calle Ficticia 123, Santiago", tamano: 15 },
};

export const CODIGO_DESCUENTO = "AM-0000-PRUEBA";

export const SERVICIO_CLIENTE = { telefono: "+56 9 0000 0000" };

export const ETAPAS = {
  pago: "Pago confirmado",
  realizado: "Pedido realizado",
  comunicado: "Chofer comunicado sobre su pedido",
  camino: "Pedido en camino",
  frente: "Pedido frente a su domicilio",
  finalizado: "Pedido finalizado",
};

export const buscarDistribuidor = (id) => DISTRIBUIDORES.find((d) => d.id === id);
