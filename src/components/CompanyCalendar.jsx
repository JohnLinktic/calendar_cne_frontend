import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import timeGridPlugin from "@fullcalendar/timegrid"
import interactionPlugin from "@fullcalendar/interaction"
import esLocale from "@fullcalendar/core/locales/es"
import Papa from "papaparse"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  RotateCw,
  Plus,
  Download,
  Monitor,
  ShieldCheck,
  Megaphone,
  ClipboardList,
  LifeBuoy,
  BarChart3,
  BookOpen,
  Landmark,
  Wifi,
  Users,
  IdCard,
  Presentation,
  Server,
} from "lucide-react"

import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Card, CardContent, CardHeader } from "./ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"

const sheetsConfig = {
  spreadsheetId: "19KhdY0IHhYTxxS6eG3JlMTg1gh7U4uHr",
  gid: "2033538575",
}

const enableSheets = false

const sheetCsvUrl = `https://docs.google.com/spreadsheets/d/${sheetsConfig.spreadsheetId}/export?format=csv&gid=${sheetsConfig.gid}`

const apiConfig = {
  baseUrl: import.meta.env.VITE_EVENTS_API || "",
}

const columnMap = {
  fecha: "Fecha",
  hora: "Hora",
  actividad: "Actividad",
  descripcion: "Descripcion",
  responsable: "Responsable",
  tipo: "Tipo",
  enlace: "Enlace",
  area: "Area",
}

const componentOptions = [
  "Apoyo en Puestos de Votación",
  "App_Asistencia y Reporte Real",
  "App_Consulta Credenciales",
  "BI-Análitica",
  "Cartilla ABC Testigos Electorales",
  "Ciberseguridad y Seguridad de la Información",
  "Cronograma PMO",
  "Estrategia de Comunicación",
  "Herramienta Custodio",
  "Medios de Capacitación - Actores Electorales",
  "Mesa de Ayuda",
  "SIMAE (Sistema Nacional de Monitoreo y Análitica Electoral)",
]

const componentIcons = {
  "Apoyo en Puestos de Votación": Landmark,
  "App_Asistencia y Reporte Real": Wifi,
  "App_Consulta Credenciales": IdCard,
  "BI-Análitica": BarChart3,
  "Cartilla ABC Testigos Electorales": BookOpen,
  "Ciberseguridad y Seguridad de la Información": ShieldCheck,
  "Cronograma PMO": ClipboardList,
  "Estrategia de Comunicación": Megaphone,
  "Herramienta Custodio": Server,
  "Medios de Capacitación - Actores Electorales": Presentation,
  "Mesa de Ayuda": LifeBuoy,
  "SIMAE (Sistema Nacional de Monitoreo y Análitica Electoral)": Users,
}

const fallbackEvents = [
  {
    id: "evt-101",
    Fecha: "2026-02-03",
    Hora: "09:30",
    Actividad: "Comité Ejecutivo",
    Descripcion: "Revisión mensual de KPIs y prioridades estratégicas.",
    Responsable: "María Torres",
    Tipo: "Dirección",
    Enlace: "https://meet.google.com/ejecutivo",
  },
]

const typeStyles = {
  Dirección: "bg-brand-800 text-white",
  Marketing: "bg-slate-700 text-white",
  Operaciones: "bg-brand-700 text-white",
  Talento: "bg-slate-600 text-white",
  Finanzas: "bg-brand-900 text-white",
  Producto: "bg-slate-800 text-white",
  Seguridad: "bg-brand-950 text-white",
  General: "bg-brand-700 text-white",
}

const areaStyles = {
  PMO: "bg-blue-600 text-white",
  Comunicaciones: "bg-slate-700 text-white",
  Operaciones: "bg-emerald-600 text-white",
  Talento: "bg-rose-500 text-white",
  Finanzas: "bg-indigo-700 text-white",
  Tecnología: "bg-cyan-700 text-white",
  Legal: "bg-amber-600 text-white",
  General: "bg-brand-700 text-white",
  "Sin área": "bg-slate-500 text-white",
}

const formatDateTime = (date) =>
  new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date)

const formatDateOnly = (date) =>
  new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
  }).format(date)

const formatShortTime = (date) =>
  new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)

const parseDateTime = (fecha, hora) => {
  if (!fecha) return null
  const safeHora = hora && hora.trim().length > 0 ? hora : "09:00"
  const date = new Date(`${fecha}T${safeHora}:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

const mapRowsToEvents = (rows) =>
  rows
    .map((item, index) => {
      const fecha = item[columnMap.fecha]
      const hora = item[columnMap.hora]
      const start = parseDateTime(fecha, hora)
      if (!start) return null
      const end = new Date(start.getTime() + 60 * 60 * 1000)
      return {
        id: item.id || `evt-${index + 1}`,
        title: item[columnMap.actividad] || "Actividad",
        start,
        end,
        extendedProps: {
          descripcion: item[columnMap.descripcion] || "Sin descripción.",
          responsable: item[columnMap.responsable] || "Sin asignar",
          tipo: item[columnMap.tipo] || "General",
          area: item[columnMap.area] || "Sin área",
          enlace: item[columnMap.enlace] || "",
          fecha,
          hora: hora || "09:00",
        },
      }
    })
    .filter(Boolean)

const mapApiEvents = (rows) =>
  rows
    .map((item, index) => {
      const start = parseDateTime(item.fecha, item.hora)
      if (!start) return null
      const end = new Date(start.getTime() + 60 * 60 * 1000)
      return {
        id: item.id || `api-${index + 1}`,
        title: item.actividad || "Actividad",
        start,
        end,
        extendedProps: {
          descripcion: item.descripcion || "Sin descripción.",
          responsable: item.responsable || "Sin asignar",
          tipo: item.tipo || "General",
          area: item.area || "Sin área",
          enlace: item.enlace || "",
          fecha: item.fecha,
          hora: item.hora || "09:00",
        },
      }
    })
    .filter(Boolean)

const normalizeText = (value) =>
  value
    ?.toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()

const monthMap = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  setiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11,
}

const parseMonthYearFromRow = (row) => {
  const joined = row.filter(Boolean).join(" ").trim()
  const match = joined.match(/([A-Za-zÁÉÍÓÚáéíóúñÑ]+)\s+(\d{4})/)
  if (!match) return null
  const monthName = normalizeText(match[1])
  const year = Number(match[2])
  if (!Number.isFinite(year) || !(monthName in monthMap)) return null
  return { month: monthMap[monthName], year }
}

const splitActivities = (text) => {
  if (!text) return []
  return text
    .split(/\n{2,}|\r{2,}/)
    .map((item) => item.replace(/\s+/g, " ").trim())
    .filter(Boolean)
}

const extractTipo = (text) => {
  const match = text.match(/^([^:]{2,40}):\s*(.*)$/)
  if (!match) return { tipo: "General", detalle: text }
  const tipo = match[1].trim()
  const detalle = match[2].trim()
  return {
    tipo: tipo.length > 0 ? tipo : "General",
    detalle: detalle.length > 0 ? detalle : text,
  }
}

const mapGridToEvents = (gridRows) => {
  if (!Array.isArray(gridRows) || gridRows.length < 4) return []

  const monthInfo = parseMonthYearFromRow(gridRows[0] || [])
  if (!monthInfo) return []

  const { month, year } = monthInfo
  const events = []

  let weekIndex = 0
  let previousDay = null
  let currentMonthOffset = 0

  for (let i = 2; i < gridRows.length; i++) {
    const row = gridRows[i] || []
    const dayNumbers = row
      .slice(0, 7)
      .map((cell) => Number.parseInt(cell, 10))

    const isWeekRow = dayNumbers.some((value) => Number.isFinite(value))
    if (!isWeekRow) continue

    const nextRow = gridRows[i + 1] || []

    for (let col = 0; col < 7; col++) {
      const dayNumber = dayNumbers[col]
      if (!Number.isFinite(dayNumber)) continue

      if (weekIndex === 0 && dayNumber > 20) {
        currentMonthOffset = -1
      } else if (previousDay !== null && dayNumber < previousDay) {
        currentMonthOffset += 1
      }

      const eventText = nextRow[col]
      if (eventText && eventText.toString().trim().length > 0) {
        const activities = splitActivities(eventText)
        activities.forEach((activity, idx) => {
          const { tipo, detalle } = extractTipo(activity)
          const eventDate = new Date(year, month + currentMonthOffset, dayNumber)
          const start = parseDateTime(
            eventDate.toISOString().slice(0, 10),
            "09:00"
          )
          const end = new Date(start.getTime() + 60 * 60 * 1000)
          const title =
            detalle.length > 60 ? `${detalle.slice(0, 57)}...` : detalle

          events.push({
            id: `grid-${year}-${month}-${dayNumber}-${col}-${idx}`,
            title,
            start,
            end,
            extendedProps: {
              descripcion: activity,
              responsable: "Sin asignar",
              tipo,
              area: "Sin área",
              enlace: "",
              fecha: eventDate.toISOString().slice(0, 10),
              hora: "09:00",
            },
          })
        })
      }

      previousDay = dayNumber
    }

    weekIndex += 1
  }

  return events
}

export default function CompanyCalendar() {
  const calendarRef = useRef(null)
  const refreshTimer = useRef(null)
  const [currentView, setCurrentView] = useState("dayGridMonth")
  const [calendarTitle, setCalendarTitle] = useState("")
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [filterType, setFilterType] = useState("Todos")
  const [filterArea, setFilterArea] = useState("Todas")
  const [eventsData, setEventsData] = useState([])
  const [localEvents, setLocalEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [editingEventId, setEditingEventId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isKioskMode, setIsKioskMode] = useState(false)
  const [now, setNow] = useState(new Date())
  const [formData, setFormData] = useState({
    fecha: "",
    hora: "09:00",
    actividad: "",
    descripcion: "",
    responsable: "",
    tipo: "",
    area: "",
    enlace: "",
  })
  const [formError, setFormError] = useState("")
  const [formSuccess, setFormSuccess] = useState("")

  const fetchEvents = useCallback(
    async ({ isInitial = false, isManual = false } = {}) => {
      try {
        setLoadError("")
        if (isInitial) setLoading(true)
        if (isManual) setIsRefreshing(true)
        if (apiConfig.baseUrl) {
          const response = await fetch(`${apiConfig.baseUrl}/events`, {
            cache: "no-store",
          })
          if (!response.ok) {
            throw new Error("No se pudo leer la API local.")
          }
          const data = await response.json()
          const mapped = mapApiEvents(Array.isArray(data) ? data : [])
          setEventsData(mapped.length ? mapped : mapRowsToEvents(fallbackEvents))
          if (isInitial) setLoading(false)
          return
        }
        if (!enableSheets) {
          setEventsData([])
          if (isInitial) setLoading(false)
          return
        }
        const response = await fetch(sheetCsvUrl, { cache: "no-store" })
        if (!response.ok) {
          throw new Error("No se pudo leer el CSV público.")
        }
        const csvText = await response.text()
        const parsed = Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header, index) => {
            const normalized = header?.trim()
            return normalized && normalized.length > 0
              ? normalized
              : `col_${index}`
          },
        })
        const fields = Array.isArray(parsed.meta?.fields)
          ? parsed.meta.fields
          : []
        const requiredFields = Object.values(columnMap)
        const missingFields = requiredFields.filter(
          (field) => !fields.includes(field)
        )

        const rows = Array.isArray(parsed.data) ? parsed.data : []
        if (missingFields.length > 0) {
          const gridParsed = Papa.parse(csvText, {
            header: false,
            skipEmptyLines: false,
          })
          const gridRows = Array.isArray(gridParsed.data)
            ? gridParsed.data
            : []
          const gridEvents = mapGridToEvents(gridRows)

          if (gridEvents.length === 0) {
            setEventsData(mapRowsToEvents(fallbackEvents))
            setLoadError(
              "No se pudo interpretar la hoja. Si usas calendario en cuadrícula, asegúrate de que el mes/año esté en la primera fila."
            )
            if (isInitial) setLoading(false)
            return
          }

          setEventsData(gridEvents)
          if (isInitial) setLoading(false)
          return
        }

        const mapped = mapRowsToEvents(rows)
        setEventsData(mapped.length ? mapped : mapRowsToEvents(fallbackEvents))
        if (isInitial) setLoading(false)
      } catch {
        setEventsData(mapRowsToEvents(fallbackEvents))
        if (isInitial) setLoading(false)
        setLoadError(
          "No se pudo sincronizar con Google Sheets. Mostrando datos de respaldo."
        )
      } finally {
        if (isManual) setIsRefreshing(false)
      }
    },
    []
  )

  useEffect(() => {
    fetchEvents({ isInitial: true })
    refreshTimer.current = setInterval(
      () => fetchEvents(),
      1000 * 60 * 5
    )

    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current)
    }
  }, [fetchEvents])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (apiConfig.baseUrl) return
    localStorage.removeItem("company-calendar-events")
    setLocalEvents([])
  }, [])

  const allEvents = useMemo(
    () => [...eventsData, ...localEvents],
    [eventsData, localEvents]
  )
  const todayKey = useMemo(() => {
    const today = new Date()
    return today.toISOString().slice(0, 10)
  }, [])
  const todayEvents = useMemo(() => {
    return allEvents
      .filter((event) => event.extendedProps.fecha === todayKey)
      .sort((a, b) => a.start.getTime() - b.start.getTime())
  }, [allEvents, todayKey])
  const availableTypes = useMemo(() => {
    const types = new Set(allEvents.map((event) => event.extendedProps.tipo))
    return ["Todos", ...Array.from(types)]
  }, [allEvents])
  const availableAreas = useMemo(() => {
    const areas = new Set(allEvents.map((event) => event.extendedProps.area))
    return ["Todas", ...Array.from(areas)]
  }, [allEvents])

  const events = useMemo(() => {
    let filtered = allEvents
    if (filterType !== "Todos") {
      filtered = filtered.filter(
        (event) => event.extendedProps.tipo === filterType
      )
    }
    if (filterArea !== "Todas") {
      filtered = filtered.filter(
        (event) => event.extendedProps.area === filterArea
      )
    }
    return filtered
  }, [allEvents, filterType, filterArea])

  const handleViewChange = (viewName) => {
    const api = calendarRef.current?.getApi()
    if (!api) return
    api.changeView(viewName)
    setCurrentView(viewName)
  }

  const handleNavigate = (action) => {
    const api = calendarRef.current?.getApi()
    if (!api) return
    if (action === "prev") api.prev()
    if (action === "next") api.next()
    if (action === "today") api.today()
  }

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event)
    setSheetOpen(true)
  }

  const renderEventContent = (eventInfo) => {
    const tipo = eventInfo.event.extendedProps.tipo
    const area = eventInfo.event.extendedProps.area || "Sin área"
    const areaClass = areaStyles[area] ?? "bg-brand-700 text-white"
    const typeClass = typeStyles[tipo] ?? "bg-brand-700 text-white"
    const hasArea = area && area !== "Sin área"
    const pillClass = hasArea ? areaClass : typeClass

    if (eventInfo.view.type === "dayGridMonth") {
      return (
        <div
          className={`w-full truncate rounded-full px-3 py-1 text-[12px] font-semibold ${pillClass}`}
        >
          {eventInfo.event.title}
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-slate-700">
          {eventInfo.timeText}
        </span>
        <span className="text-sm font-medium text-slate-900">
          {eventInfo.event.title}
        </span>
      </div>
    )
  }

  const handleFormChange = (field, value) => {
    setFormSuccess("")
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const resetForm = () => {
    setFormError("")
    setFormSuccess("")
    setEditingEventId(null)
    setFormData({
      fecha: "",
      hora: "09:00",
      actividad: "",
      descripcion: "",
      responsable: "",
      tipo: "",
      area: "",
      enlace: "",
    })
  }

  const handleAddEvent = () => {
    setFormError("")
    setFormSuccess("")
    if (!formData.fecha || !formData.actividad) {
      setFormError("Fecha y actividad son obligatorias.")
      return
    }

    const start = parseDateTime(formData.fecha, formData.hora)
    if (!start) {
      setFormError("Fecha u hora inválida.")
      return
    }
    const end = new Date(start.getTime() + 60 * 60 * 1000)

    if (apiConfig.baseUrl) {
      const payload = {
        fecha: formData.fecha,
        hora: formData.hora || "09:00",
        actividad: formData.actividad,
        descripcion: formData.descripcion || "Sin descripción.",
        responsable: formData.responsable || "Sin asignar",
        tipo: formData.tipo || "General",
        area: formData.area || "Sin área",
        enlace: formData.enlace || "",
      }

      setIsSaving(true)
      const endpoint = editingEventId
        ? `${apiConfig.baseUrl}/events/${editingEventId}`
        : `${apiConfig.baseUrl}/events`
      const method = editingEventId ? "PUT" : "POST"

      fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(() => fetchEvents({ isManual: true }))
        .then(() => {
          setEditingEventId(null)
          setFormSuccess(
            editingEventId
              ? "Actividad actualizada correctamente."
              : "Actividad guardada correctamente."
          )
        })
        .catch(() =>
          setFormError("No se pudo guardar en el backend. Intenta de nuevo.")
        )
        .finally(() => setIsSaving(false))

      resetForm()
      return
    }

    const newEvent = {
      id: `local-${Date.now()}`,
      title: formData.actividad,
      start,
      end,
      extendedProps: {
        descripcion: formData.descripcion || "Sin descripción.",
        responsable: formData.responsable || "Sin asignar",
        tipo: formData.tipo || "General",
        area: formData.area || "Sin área",
        enlace: formData.enlace || "",
        fecha: formData.fecha,
        hora: formData.hora || "09:00",
      },
    }

    const nextEvents = [newEvent, ...localEvents]
    setLocalEvents(nextEvents)
    localStorage.setItem(
      "company-calendar-events",
      JSON.stringify(nextEvents)
    )

    setFormSuccess("Actividad guardada correctamente.")
    resetForm()
  }

  const handleExportCsv = () => {
    const headers = [
      "Fecha",
      "Hora",
      "Actividad",
      "Descripcion",
      "Responsable",
      "Tipo",
      "Area",
      "Enlace",
    ]
    const source = apiConfig.baseUrl ? eventsData : localEvents
    const rows = source.map((event) => [
      event.extendedProps.fecha,
      event.extendedProps.hora,
      event.title,
      event.extendedProps.descripcion,
      event.extendedProps.responsable,
      event.extendedProps.tipo,
      event.extendedProps.area,
      event.extendedProps.enlace,
    ])
    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${(cell ?? "").toString().replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "eventos-calendario.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleEditEvent = (event) => {
    setEditingEventId(event.id)
    setFormData({
      fecha: event.extendedProps.fecha,
      hora: event.extendedProps.hora || "09:00",
      actividad: event.title,
      descripcion: event.extendedProps.descripcion || "",
      responsable: event.extendedProps.responsable || "",
      tipo: event.extendedProps.tipo || "",
      area: event.extendedProps.area || "",
      enlace: event.extendedProps.enlace || "",
    })
  }

  const handleDeleteEvent = (eventId) => {
    if (!apiConfig.baseUrl) return
    const confirmed = window.confirm(
      "¿Deseas eliminar esta actividad? Esta acción no se puede deshacer."
    )
    if (!confirmed) return
    setIsDeleting(true)
    fetch(`${apiConfig.baseUrl}/events/${eventId}`, { method: "DELETE" })
      .then(() => fetchEvents({ isManual: true }))
      .catch(() => setFormError("No se pudo eliminar en el backend."))
      .finally(() => setIsDeleting(false))
  }

  const handleToggleKiosk = () => {
    setIsKioskMode((prev) => !prev)
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.()
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsKioskMode(false)
      }
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px) and (max-width: 1024px)")
    const applyView = () => {
      if (media.matches) {
        handleViewChange("timeGridWeek")
      }
    }
    applyView()
    media.addEventListener?.("change", applyView)
    return () => media.removeEventListener?.("change", applyView)
  }, [])

  return (
    <div
      className={`min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10 ${
        isKioskMode ? "kiosk-mode" : ""
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white/70 p-4 shadow-sm backdrop-blur lg:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
            <div className="flex items-center gap-3 text-brand-800">
              <CalendarDays className="h-6 w-6" />
              <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
                Calendario Eventos CNE
              </h1>
            </div>
              <p className="max-w-2xl text-sm text-slate-500">
                Consulta la agenda institucional en tiempo real para
                planificación, coordinación y seguimiento.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Fecha
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatDateOnly(now)}
                  </span>
                </div>
                <div className="hidden h-10 w-px bg-slate-200 sm:block" />
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Hora actual
                  </span>
                  <span className="text-lg font-semibold text-brand-800">
                    {formatShortTime(now)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
              <Filter className="h-4 w-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-800">
                {calendarTitle || "Vista general"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={handleToggleKiosk}>
                <Monitor className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {isKioskMode ? "Salir pantalla completa" : "Pantalla completa"}
                </span>
                <span className="sm:hidden">
                  {isKioskMode ? "Salir" : "Pantalla"}
                </span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => fetchEvents({ isManual: true })}
                  disabled={isRefreshing}
                >
                  <RotateCw
                    className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  <span className="hidden sm:inline">Actualizar ahora</span>
                  <span className="sm:hidden">Actualizar</span>
                </Button>
                <Button variant="outline" onClick={() => handleNavigate("today")}>
                  Hoy
                </Button>
              </div>
              <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleNavigate("prev")}
                  aria-label="Anterior"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleNavigate("next")}
                  aria-label="Siguiente"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
                <Button
                  size="lg"
                  variant={currentView === "dayGridMonth" ? "default" : "ghost"}
                  onClick={() => handleViewChange("dayGridMonth")}
                  aria-label="Vista mensual"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span className="text-sm">Mes</span>
                </Button>
                <Button
                  size="lg"
                  variant={currentView === "timeGridDay" ? "default" : "ghost"}
                  onClick={() => handleViewChange("timeGridDay")}
                  aria-label="Vista diaria"
                >
                  <List className="h-4 w-4" />
                  <span className="text-sm">Día</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-800">
              {loading
                ? "Cargando eventos..."
                : `${events.length} eventos visibles`}
            </span>
            {!loading ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                {allEvents.length} total
              </span>
            ) : null}
          </div>
          <div className="flex w-full flex-col gap-2 sm:max-w-lg sm:flex-row">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                {availableTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterArea} onValueChange={setFilterArea}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Filtrar por área" />
              </SelectTrigger>
              <SelectContent>
                {availableAreas.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col gap-2 text-sm text-slate-500">
              <span>Componentes destacados:</span>
              <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                {componentOptions.map((component) => {
                  const Icon = componentIcons[component] ?? CalendarDays
                  return (
                    <Badge
                      key={component}
                      className="flex shrink-0 items-center gap-2 bg-slate-100 text-slate-700"
                    >
                      <Icon className="h-3.5 w-3.5 text-slate-500" />
                      <span className="whitespace-nowrap">{component}</span>
                    </Badge>
                  )
                })}
              </div>
            </div>
            {loadError ? (
              <p className="text-xs text-amber-600">{loadError}</p>
            ) : null}
          </CardHeader>
          <CardContent className="p-0">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              locale={esLocale}
              firstDay={1}
              dayHeaderFormat={{ weekday: "long" }}
              initialView={currentView}
              height="auto"
              headerToolbar={false}
              events={events}
              eventContent={renderEventContent}
              eventClick={handleEventClick}
              datesSet={(info) => setCalendarTitle(info.view.title)}
              dayMaxEvents={3}
              nowIndicator
            />
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Agenda de hoy
                </h2>
                <p className="text-sm text-slate-500">
                  {formatDateOnly(new Date())}
                </p>
              </div>
              <Badge variant="secondary">{todayEvents.length} actividades</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 p-6">
            {todayEvents.length === 0 ? (
              <p className="text-sm text-slate-500">
                No hay actividades registradas para hoy.
              </p>
            ) : (
              todayEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => handleEventClick({ event })}
                  className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-200 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base font-semibold text-slate-900">
                      {event.title}
                    </p>
                    <Badge
                      className={
                        areaStyles[event.extendedProps.area] ??
                        typeStyles[event.extendedProps.tipo] ??
                        "bg-brand-700 text-white"
                      }
                    >
                      {event.extendedProps.area || event.extendedProps.tipo}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                    <span>{formatShortTime(event.start)}</span>
                    <span>Área: {event.extendedProps.area}</span>
                    <span>Resp.: {event.extendedProps.responsable}</span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {!isKioskMode ? (
          <Card className="border-slate-200">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Registrar nueva actividad
                </h2>
                <p className="text-sm text-slate-500">
                  Completa el formulario para alimentar el calendario y exporta
                  el CSV si lo necesitas.
                </p>
              </div>
              <Button variant="outline" onClick={handleExportCsv}>
                <Download className="h-4 w-4" />
                Descargar CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 p-6">
            {formError ? (
              <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
                {formError}
              </p>
            ) : null}
            {formSuccess ? (
              <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {formSuccess}
              </p>
            ) : null}
            <div className="grid gap-4 md:grid-cols-3">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Fecha
                <input
                  type="date"
                  value={formData.fecha}
                  onChange={(event) =>
                    handleFormChange("fecha", event.target.value)
                  }
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-xs text-slate-400">
                  Obligatoria
                </span>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Hora
                <input
                  type="time"
                  value={formData.hora}
                  onChange={(event) =>
                    handleFormChange("hora", event.target.value)
                  }
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-xs text-slate-400">
                  Opcional (por defecto 09:00)
                </span>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Actividad
                <input
                  type="text"
                  value={formData.actividad}
                  onChange={(event) =>
                    handleFormChange("actividad", event.target.value)
                  }
                  placeholder="Ej. Mesa de ayuda"
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-xs text-slate-400">
                  Obligatoria
                </span>
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Tipo de actividad
                <input
                  type="text"
                  value={formData.tipo}
                  onChange={(event) =>
                    handleFormChange("tipo", event.target.value)
                  }
                  placeholder="Ej. Reunión, Capacitación"
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Área responsable (Componentes)
                <select
                  value={formData.area}
                  onChange={(event) =>
                    handleFormChange("area", event.target.value)
                  }
                  className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">Selecciona un componente</option>
                  {componentOptions.map((component) => (
                    <option key={component} value={component}>
                      {component}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Descripción
              <textarea
                rows={4}
                value={formData.descripcion}
                onChange={(event) =>
                  handleFormChange("descripcion", event.target.value)
                }
                placeholder="Detalles clave de la actividad"
                className="rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Responsable
                <input
                  type="text"
                  value={formData.responsable}
                  onChange={(event) =>
                    handleFormChange("responsable", event.target.value)
                  }
                  placeholder="Nombre de la persona"
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Enlace
                <input
                  type="url"
                  value={formData.enlace}
                  onChange={(event) =>
                    handleFormChange("enlace", event.target.value)
                  }
                  placeholder="https://"
                  className="h-10 rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleAddEvent}
                disabled={isSaving || !formData.fecha || !formData.actividad}
              >
                <Plus className="h-4 w-4" />
                {editingEventId ? "Actualizar actividad" : "Guardar actividad"}
              </Button>
              <Button
                variant="ghost"
                onClick={resetForm}
              >
                Limpiar
              </Button>
              {editingEventId ? (
                <Button
                  variant="outline"
                  onClick={() => setEditingEventId(null)}
                >
                  Cancelar edición
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
        ) : null}

        {!isKioskMode ? (
          <Card className="border-slate-200">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Gestión de actividades
                </h2>
                <p className="text-sm text-slate-500">
                  Edita o elimina actividades almacenadas en el backend.
                </p>
              </div>
              <Badge variant="outline">
                {apiConfig.baseUrl ? "API activa" : "API no configurada"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 p-6">
            {!apiConfig.baseUrl ? (
              <p className="text-sm text-slate-500">
                Configura `VITE_EVENTS_API` en `frontend/.env` para habilitar
                edición y eliminación desde la API.
              </p>
            ) : (
              <div className="grid gap-3">
                {eventsData.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No hay actividades registradas en el backend.
                  </p>
                ) : (
                  eventsData.map((event) => (
                    <div
                      key={event.id}
                      className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {event.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {event.extendedProps.fecha} ·{" "}
                          {event.extendedProps.hora}
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                          <span>Tipo: {event.extendedProps.tipo}</span>
                          <span>Área: {event.extendedProps.area}</span>
                          <span>
                            Responsable: {event.extendedProps.responsable}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          onClick={() => handleEditEvent(event)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={isDeleting}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
        ) : null}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Detalle de actividad</SheetTitle>
            <SheetDescription>
              Información completa y enlaces relevantes.
            </SheetDescription>
          </SheetHeader>

          {selectedEvent ? (
            <div className="mt-6 flex flex-col gap-4 text-sm text-slate-600">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {selectedEvent.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      className={
                        areaStyles[selectedEvent.extendedProps.area] ??
                        "bg-brand-700 text-white"
                      }
                    >
                      {selectedEvent.extendedProps.area || "Sin área"}
                    </Badge>
                    <Badge
                      className={
                        typeStyles[selectedEvent.extendedProps.tipo] ??
                        "bg-brand-700 text-white"
                      }
                    >
                      {selectedEvent.extendedProps.tipo}
                    </Badge>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  {selectedEvent.extendedProps.descripcion}
                </p>
              </div>

              <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Fecha
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDateOnly(selectedEvent.start)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Hora
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {selectedEvent.extendedProps.hora}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Responsable
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {selectedEvent.extendedProps.responsable}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Área
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {selectedEvent.extendedProps.area || "Sin área"}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Inicio - Fin
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDateTime(selectedEvent.start)} ·{" "}
                    {formatDateTime(selectedEvent.end)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  Enlace
                </p>
                {selectedEvent.extendedProps.enlace ? (
                  <a
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:text-brand-900"
                    href={selectedEvent.extendedProps.enlace}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir recurso
                  </a>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    Sin enlace asociado.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-slate-500">
              Selecciona un evento para ver el detalle.
            </p>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
