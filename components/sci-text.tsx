export function SciText({ children }: { children: string }) {
  const parts = children.split(/(Mucuna\s+pruriens)/gi)
  return <>{parts.map((p, i) => (/Mucuna\s+pruriens/i.test(p) ? <em key={i}>{p}</em> : <span key={i}>{p}</span>))}</>
}
