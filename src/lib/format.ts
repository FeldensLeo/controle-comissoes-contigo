export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function parseToLocalDate(value: string | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const dateOnly = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
    const [year, month, day] = dateOnly.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Data no padrão brasileiro: 28/07/26 */
export function formatDate(value: string | Date) {
  const date = parseToLocalDate(value);
  if (!date) return "—";
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = pad2(date.getFullYear() % 100);
  return `${day}/${month}/${year}`;
}

/** Data e hora no padrão brasileiro: 28/07/26 14:30 */
export function formatDateTime(value: string | Date) {
  const date = parseToLocalDate(value);
  if (!date) return "—";
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = pad2(date.getFullYear() % 100);
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/** Converte dd/mm/aaaa ou dd/mm/aa → yyyy-mm-dd */
export function brDateToIso(brDate: string): string | null {
  const cleaned = brDate.trim().replace(/[^\d/]/g, "");
  const match = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += 2000;

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Converte yyyy-mm-dd → dd/mm/aaaa (para inputs) */
export function isoToBrDate(iso: string): string {
  if (!iso) return "";
  const dateOnly = iso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return "";
  const [year, month, day] = dateOnly.split("-");
  return `${day}/${month}/${year}`;
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function saleStatusLabel(status: string) {
  switch (status) {
    case "paid":
    case "partially_paid":
      return "Pago";
    case "confirmed":
    case "draft":
      return "Pendente";
    case "cancelled":
      return "Cancelado";
    default:
      return status;
  }
}

export function purchaseStatusLabel(status: string) {
  switch (status) {
    case "confirmed":
      return "Confirmada";
    case "draft":
      return "Rascunho";
    case "cancelled":
      return "Cancelada";
    default:
      return status;
  }
}
