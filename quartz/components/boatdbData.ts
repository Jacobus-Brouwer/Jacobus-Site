// The cells BoatDB's spreadsheet page shows: the title in three merged cells
// and the figures as read-only cells. Shared with the page's card face.

export type Title = { r: number; c: number; rows: number; text: string; kind: string }
export const TITLE: Title[] = [
  { r: 4, c: 2, rows: 2, text: "Boat", kind: "db-boat" },
  { r: 3, c: 3, rows: 3, text: "D", kind: "db-letter" },
  { r: 3, c: 4, rows: 3, text: "B", kind: "db-letter" },
]

// Read-only cells: value is what a formula sees, show what the cell displays.
export type Data = { value: string; show?: string; kind: "head" | "num" | "label" }
export const DATA: Record<string, Data> = {
  B7: { value: "Scale", kind: "head" },
  B8: { value: "13460", show: "13,460", kind: "num" },
  C8: { value: "active ORC certificates, 8,816 hulls", kind: "label" },
  B9: { value: "9400", show: "~9,400", kind: "num" },
  C9: { value: "older ones, via the Wayback Machine", kind: "label" },
  B10: { value: "695000", show: "~695,000", kind: "num" },
  C10: { value: "race results, 2005–2026", kind: "label" },
  B11: { value: "1967–2026", kind: "num" },
  C11: { value: "build years covered", kind: "label" },
  B13: { value: "Findings", kind: "head" },
  B14: { value: "0.0116", show: "1.16 %", kind: "num" },
  C14: { value: "APHD predicted from the certificate", kind: "label" },
  B15: { value: "0.0076", show: "0.76 %", kind: "num" },
  C15: { value: "between identical sister ships", kind: "label" },
  B16: { value: "-0.44", show: "−0.44", kind: "num" },
  C16: { value: "power of length in APHD (Froude: −0.5)", kind: "label" },
  B17: { value: "0.71", kind: "num" },
  C17: { value: "R² from length alone", kind: "label" },
  B18: { value: "0.005", show: "+0.5 %", kind: "num" },
  C18: { value: "more time per decade of design age", kind: "label" },
  B19: { value: "4", show: "4×", kind: "num" },
  C19: { value: "ballast's credit over crew's, under 8 m", kind: "label" },
}
