export function formatMileage(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function getLocation(address: string): string {
  const parts = address.split(",").map((part) => part.trim());
  if (parts.length < 2) return address;
  return `${parts[parts.length - 2]}, ${parts[parts.length - 1]}`;
}
