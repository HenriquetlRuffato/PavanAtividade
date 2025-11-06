import { useMemo, useState } from "react"
import { Chart } from "react-google-charts"

export default function App() {
  // Mock inicial
  const [points, setPoints] = useState([
    { label: "Produto A", value: 120, when: new Date().toISOString() },
    { label: "Produto B", value: 90, when: new Date(Date.now() - 86400000).toISOString() },
    { label: "Produto C", value: 60, when: new Date(Date.now() - 2 * 86400000).toISOString() },
  ])

  // Formulário
  const [label, setLabel] = useState("")
  const [value, setValue] = useState("")
  const [when, setWhen] = useState("")

  // Opções dos gráficos
  const [title, setTitle] = useState("Vendas por Produto")
  const [xAsDate, setXAsDate] = useState(true)

  // API (Beeceptor, etc.)
  const [endpoint, setEndpoint] = useState("https://<seu-subdominio>.free.beeceptor.com/dados")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const safeNumber = (v) => {
    if (typeof v === "number") return v
    if (!v) return 0
    const n = Number(String(v).replace(",", "."))
    return Number.isFinite(n) ? n : 0
  }

  const addPoint = () => {
    const trimmed = label.trim()
    if (!trimmed) return
    const v = safeNumber(value)
    const w = when?.trim() || new Date().toISOString()
    setPoints((p) => [...p, { label: trimmed, value: v, when: w }])
    setLabel("")
    setValue("")
    setWhen("")
  }

  const clearAll = () => setPoints([])
  const popOne = () => setPoints((prev) => prev.slice(0, -1))
  const randomize = () =>
    setPoints((prev) => prev.map((r) => ({ ...r, value: Math.round(Math.random() * 200) })))

  const loadFromApi = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(endpoint)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      // Aceita { items: [...] } ou um array direto
      const items = Array.isArray(data) ? data : (data?.items ?? [])
      const mapped = items
        .map((x) => ({
          label: String(x.label ?? x.name ?? x.id ?? "Item"),
          value: safeNumber(x.value ?? x.qty ?? x.amount ?? 0),
          when: x.when ? String(x.when) : undefined,
        }))
        .filter((x) => x.label && Number.isFinite(x.value))

      if (!mapped.length) throw new Error("Nenhum item válido encontrado no JSON")
      setPoints(mapped)
    } catch (e) {
      setError(e?.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  // Dados para os gráficos
  const barData = useMemo(() => {
    const header = ["Item", "Valor"]
    const rows = points.map((p) => [p.label, p.value])
    return [header, ...rows]
  }, [points])

  const pieData = barData

  const lineData = useMemo(() => {
    const header = [xAsDate ? "Data/Hora" : "Índice", "Valor"]
    const rows = points
      .map((p, i) => {
        const x = xAsDate
          ? (p.when ? new Date(p.when) : new Date(Date.now() + i * 60000))
          : i + 1
        return [x, p.value]
      })
      .sort((a, b) => {
        if (!xAsDate) return a[0] - b[0]
        return a[0].getTime() - b[0].getTime()
      })
    return [header, ...rows]
  }, [points, xAsDate])

  const commonCard = "rounded-2xl shadow-md border border-white/10 bg-slate-900/40 p-4"
  const grid = "grid grid-cols-1 xl:grid-cols-3 gap-4"

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Google Charts · React Demo</h1>
          <div className="flex gap-2 items-end">
            <input
              className="px-3 py-2 rounded-lg bg-slate-800/70 border border-white/10 text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título dos gráficos"
            />
            <label className="text-sm inline-flex items-center gap-2 select-none">
              <input
                type="checkbox"
                className="accent-white"
                checked={xAsDate}
                onChange={(e) => setXAsDate(e.target.checked)}
              />
              Eixo X por Data/Hora (linha)
            </label>
          </div>
        </header>

        {/* Inserção de dados */}
        <section className={commonCard}>
          <h2 className="text-lg font-medium mb-3">Inserir/Editar Dados</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              className="px-3 py-2 rounded-lg bg-slate-800/70 border border-white/10"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label (ex.: Produto X)"
            />
            <input
              className="px-3 py-2 rounded-lg bg-slate-800/70 border border-white/10"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Valor (ex.: 123.45)"
            />
            <input
              type="datetime-local"
              className="px-3 py-2 rounded-lg bg-slate-800/70 border border-white/10"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              placeholder="Quando (opcional)"
            />
            <button
              onClick={addPoint}
              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500"
            >
              Adicionar
            </button>
            <div className="flex gap-2">
              <button
                onClick={popOne}
                className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
              >
                Remover último
              </button>
              <button
                onClick={randomize}
                className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
              >
                Randomizar
              </button>
              <button
                onClick={clearAll}
                className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500"
              >
                Limpar
              </button>
            </div>
          </div>
        </section>


        {/* Gráficos */}
        <section className={grid}>
          <div className={commonCard}>
            <h3 className="font-medium mb-2">Gráfico de Barras (ColumnChart)</h3>
            <Chart
              chartType="ColumnChart"
              width="100%"
              height="320px"
              data={barData}
              options={{
                title,
                legend: { position: "none" },
                backgroundColor: "transparent",
                hAxis: { textStyle: { color: "#cbd5e1" } },
                vAxis: { textStyle: { color: "#cbd5e1" }, viewWindow: { min: 0 } },
                titleTextStyle: { color: "#e2e8f0" },
              }}
              loader={<div>Carregando...</div>}
            />
          </div>

          <div className={commonCard}>
            <h3 className="font-medium mb-2">Gráfico de Linha (LineChart)</h3>
            <Chart
              chartType="LineChart"
              width="100%"
              height="320px"
              data={lineData}
              options={{
                title,
                backgroundColor: "transparent",
                legend: { position: "none" },
                hAxis: {
                  title: xAsDate ? "Data/Hora" : "Índice",
                  format: xAsDate ? "dd/MM HH:mm" : undefined,
                  textStyle: { color: "#cbd5e1" },
                  titleTextStyle: { color: "#94a3b8" },
                },
                vAxis: { textStyle: { color: "#cbd5e1" }, viewWindow: { min: 0 } },
                titleTextStyle: { color: "#e2e8f0" },
              }}
              loader={<div>Carregando...</div>}
            />
          </div>

          <div className={commonCard}>
            <h3 className="font-medium mb-2">Gráfico de Pizza (PieChart)</h3>
            <Chart
              chartType="PieChart"
              width="100%"
              height="320px"
              data={pieData}
              options={{
                title,
                backgroundColor: "transparent",
                legend: { textStyle: { color: "#cbd5e1" } },
                titleTextStyle: { color: "#e2e8f0" },
                pieHole: 0.4,
              }}
              loader={<div>Carregando...</div>}
            />
          </div>
        </section>

        {/* Tabela de dados atuais */}
        <section className={commonCard}>
          <h2 className="text-lg font-medium mb-3">Dados atuais ({points.length})</h2>
          {points.length === 0 ? (
            <p className="text-slate-400">Nenhum dado. Adicione itens ou carregue de uma API.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-300">
                    <th className="px-2 py-1">#</th>
                    <th className="px-2 py-1">Label</th>
                    <th className="px-2 py-1">Valor</th>
                    <th className="px-2 py-1">Quando</th>
                  </tr>
                </thead>
                <tbody>
                  {points.map((r, i) => (
                    <tr key={i} className="odd:bg-slate-900/30">
                      <td className="px-2 py-1 text-slate-400">{i + 1}</td>
                      <td className="px-2 py-1">{r.label}</td>
                      <td className="px-2 py-1 tabular-nums">{r.value}</td>
                      <td className="px-2 py-1 text-slate-400">
                        {r.when ? new Date(r.when).toLocaleString() : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
