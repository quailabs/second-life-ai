export function formatCurrency(val: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(val);
}

export function formatPercent(val: number): string {
  return `${val.toFixed(1)}%`;
}

export function businessModelLabel(model: string): string {
  switch (model) {
    case "peak_shaving":
      return "Reducción de Picos";
    case "load_shifting":
      return "Desplazamiento";
    case "arbitrage":
      return "Arbitraje";
    case "surplus":
      return "Excedentes";
    case "temporal_decoupling":
      return "Desacoplamiento";
    default:
      return model;
  }
}
