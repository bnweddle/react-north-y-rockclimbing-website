import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpIcon, ChevronDownIcon, InfoIcon, SparkleIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { FaSkullCrossbones } from "react-icons/fa6"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  FloatingPanel,
  FloatingPanelCloseTrigger,
  FloatingPanelContent,
  FloatingPanelControl,
  FloatingPanelHeader,
  FloatingPanelTitle,
  FloatingPanelTrigger,
} from "@/components/ui/floating-panel"
import formatDate, { getRouteAgeStatus } from "@/lib/formatDate"
import { supabase } from "@/lib/supabaseClient"
import { pageHref } from "@/nav/page-paths"


const routeAgeIcons = {
  new: { Icon: SparkleIcon, label: "New route", title: "NEW", description: "Under 1 month old" },
  aging: { Icon: TriangleAlertIcon, label: "Route is at least 9 months old", title: "WARNING", description: "9-12 months old" },
  overdue: { Icon: FaSkullCrossbones, label: "Route is more than a year old", title: "OVERDUE", description: "Over 1 year old" },
}

// for making sure route grades are sorted in natural numeric order without case sensitivity
const naturalOrder = new Intl.Collator("en", { numeric: true, sensitivity: "base" })

function filterOptions(routes, field) {
  return [...new Set(routes
    .map((route) => route[field])
    .filter((value) => value != null && value !== "")
    .map(String))].sort(naturalOrder.compare)
}

function RouteFilter({ label, value, onChange, children }) {
  return (
    <div className="relative">
      <Badge
        render={<select />}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        variant={value ? "default" : "secondary"}
        className="min-h-11 cursor-pointer appearance-none px-3 pr-8 text-sm"
      >
        {children}
      </Badge>
      <ChevronDownIcon aria-hidden="true" className={`pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 ${value ? "text-primary-foreground" : "text-secondary-foreground"}`} />
    </div>
  )
}

function compareRouteDates(a, b, order, dateField) {
  const first = Date.parse(a[dateField])
  const second = Date.parse(b[dateField])

  if (Number.isNaN(first)) return Number.isNaN(second) ? 0 : 1
  if (Number.isNaN(second)) return -1
  return order === "oldest" ? first - second : second - first
}

function compareRouteGrades(a, b, order) {
  const first = a.route_grade
  const second = b.route_grade

  if (!first) return second ? 1 : 0
  if (!second) return -1
  return order === "easiest"
    ? naturalOrder.compare(first, second)
    : naturalOrder.compare(second, first)
}

function compareRouteColorNames(a, b) {
  const first = a.color_name
  const second = b.color_name

  if (!first) return second ? 1 : 0
  if (!second) return -1
  return naturalOrder.compare(first, second)
}

function RouteDateBadge({ date, isPast, setDate }) {
  const indicator = isPast ? null : routeAgeIcons[getRouteAgeStatus(date)]

  if (isPast) {
    return (
      <Badge variant="secondary" className="text-lg" style={{ fontFamily: "Bellfast" }}>
        <span className="relative top-[0.1em]">
          <span className="sr-only">Set </span>{formatDate(setDate) || "Unknown"}
          {" - "}
          <span className="sr-only">removed </span>{formatDate(date) || "Unknown"}
        </span>
      </Badge>
    )
  }

  return (
    <Badge variant="secondary" className="gap-2 text-lg [&>svg]:size-7! [&>svg.lucide]:stroke-[2.5]" style={{ fontFamily: "Bellfast" }}>
      {indicator && <indicator.Icon aria-hidden="true" />}
      <span className="relative top-[0.1em]">{formatDate(date)}</span>
      {indicator && <span className="sr-only">{indicator.label}</span>}
    </Badge>
  )
}

function textColorStyle(value) {
  if (!value) return {}

  if (/^linear-gradient\s*\(/i.test(value.trim())) {
    return {
      backgroundImage: value,
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }
  }

  return { color: value }
}

function centeredLegendGeometry(width, height, contentHeight) {
  const size = {
    width: Math.min(320, Math.max(0, width - 32)),
    height: Math.min(contentHeight, Math.max(0, height - 32)),
  }

  return {
    size,
    position: { x: (width - size.width) / 2, y: (height - size.height) / 2 },
  }
}

export default function RoutesPage({ isPast = false }) {
  const [routes, setRoutes] = useState([])
  const [sortOrder, setSortOrder] = useState(isPast ? "newest" : "")
  const [wall, setWall] = useState("")
  const [grade, setGrade] = useState("")
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [showLegend, setShowLegend] = useState(false)
  const [legendGeometry, setLegendGeometry] = useState(null)
  const [legendHeader, setLegendHeader] = useState(null)
  const [legendContent, setLegendContent] = useState(null)
  const scrollRegionRef = useRef(null)

  useLayoutEffect(() => {
    if (!showLegend || !legendHeader || !legendContent) return

    function centerLegend() {
      // Ignore the opening scale animation and allow for rounded layout heights.
      const contentHeight = legendHeader.offsetHeight + legendContent.offsetHeight + 2
      setLegendGeometry(centeredLegendGeometry(window.innerWidth, window.innerHeight, contentHeight))
    }

    const observer = new ResizeObserver(centerLegend)
    observer.observe(legendHeader)
    observer.observe(legendContent)
    centerLegend()
    window.addEventListener("resize", centerLegend)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", centerLegend)
    }
  }, [showLegend, legendHeader, legendContent])

  function changeFilter(setFilter, value) {
    setFilter(value)
    scrollRegionRef.current?.scrollTo({ top: 0, behavior: "instant" })
    setShowBackToTop(false)
  }

  function scrollToTop() {
    const region = scrollRegionRef.current
    if (!region) return

    region.focus({ preventScroll: true })
    region.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  const walls = filterOptions(routes, "wall")
  const grades = filterOptions(routes, "route_grade")
  const visibleRoutes = routes.filter((route) => (
    (!wall || String(route.wall) === wall) &&
    (!grade || route.route_grade === grade)
  ))

  if (sortOrder === "newest" || sortOrder === "oldest") {
    visibleRoutes.sort((a, b) => compareRouteDates(
      a,
      b,
      sortOrder,
      isPast ? "date_to_remove" : "date_created",
    ))
  } else if (sortOrder === "easiest" || sortOrder === "hardest") {
    visibleRoutes.sort((a, b) => compareRouteGrades(a, b, sortOrder))
  } else if (sortOrder === "color") {
    visibleRoutes.sort(compareRouteColorNames)
  }
  const noMatches = routes.length > 0 && visibleRoutes.length === 0

  useEffect(() => {
    async function getRoutes() {
      let query = supabase
        .from('routes')
        .select()
        .order('wall', { ascending: true })

      query = isPast
        ? query
          .not('date_to_remove', 'is', null)
          .order('date_to_remove', { ascending: false, nullsFirst: false })
        : query
          .is('date_to_remove', null)
          .order('date_created', { ascending: false })

      const { data, error } = await query

      if (error) {
        console.error(error)
        return
      }

      setRoutes(data)
    }

    getRoutes()
  }, [isPast])

  useEffect(() => {
    let active = true
    const loadedFonts = []

    routes.forEach((route) => {
      if (!route.font_path) return

      const { data } = supabase.storage.from('Fonts').getPublicUrl(route.font_path)
      const font = new FontFace(`route-font-${route.route_id}`, `url(${JSON.stringify(data.publicUrl)})`)

      font.load().then((loadedFont) => {
        if (active) {
          document.fonts.add(loadedFont)
          loadedFonts.push(loadedFont)
        }
      }).catch((error) => {
        console.error(`Failed to load font for route ${route.route_id}:`, error)
      })
    })

    return () => {
      active = false
      loadedFonts.forEach((font) => document.fonts.delete(font))
    }
  }, [routes])

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <section
        ref={scrollRegionRef}
        className="info-page routes-page relative flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-6 scrollbar-none md:px-8 md:py-8"
        aria-labelledby="routes-title"
        tabIndex={0}
        onScroll={(event) => setShowBackToTop(event.currentTarget.scrollTop > 100)}
      >
        <header className="page-header flex shrink-0 flex-wrap items-end justify-between gap-4 text-left">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 id="routes-title" className="m-0 text-3xl font-semibold tracking-tight text-foreground md:text-4xl" style={{ fontFamily: "BiotripCapsBold" }}>{isPast ? "Past Routes" : "Routes"}</h1>
              {!isPast && (
                <FloatingPanel
                  open={showLegend}
                  onOpenChange={({ open }) => {
                    if (open) setLegendGeometry(centeredLegendGeometry(window.innerWidth, window.innerHeight, 280))
                    setShowLegend(open)
                  }}
                  defaultSize={{ width: 320, height: 280 }}
                  size={legendGeometry?.size}
                  position={legendGeometry?.position}
                  onPositionChange={({ position }) => setLegendGeometry((current) => ({ ...current, position }))}
                  resizable={false}
                  allowOverflow={false}
                  closeOnEscape
                >
                  <FloatingPanelTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="relative size-8 cursor-pointer rounded-full bg-(--theme-tint) text-(--theme-color) after:absolute after:-inset-1.5 hover:bg-(--theme-color) hover:text-white" aria-label="Route icon legend" aria-expanded={showLegend}>
                      <InfoIcon aria-hidden="true" className="size-4" />
                    </Button>
                  </FloatingPanelTrigger>
                  {showLegend && createPortal(
                    <div aria-hidden="true" className="fixed inset-0 z-50 bg-black/10 backdrop-blur-sm" onClick={() => setShowLegend(false)} />,
                    document.body,
                  )}
                  <FloatingPanelContent positionerClassName="z-[51]!" className="max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] rounded-xl border-0 bg-card text-card-foreground ring-1 ring-foreground/10 shadow-[-2px_2px_4px_rgba(0,0,0,0.12)]">
                    <div ref={setLegendHeader} className="shrink-0">
                      <FloatingPanelHeader className="rounded-t-xl border-0 bg-transparent pt-3">
                        <FloatingPanelTitle className="text-lg" style={{ fontFamily: "BiotripCapsBold" }}>Routes Icon Legend</FloatingPanelTitle>
                        <FloatingPanelControl>
                          <FloatingPanelCloseTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" aria-label="Close route icon legend">
                              <XIcon aria-hidden="true" />
                            </Button>
                          </FloatingPanelCloseTrigger>
                        </FloatingPanelControl>
                      </FloatingPanelHeader>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto">
                      <div ref={setLegendContent} className="flex flex-col gap-4 p-4">
                        <ul className="flex flex-col gap-2">
                          {Object.entries(routeAgeIcons).map(([status, { Icon, title, description }]) => (
                            <li key={status} className="flex items-center gap-2 text-sm sm:text-base">
                              <Icon aria-hidden="true" className="size-5 shrink-0" />
                              <span><strong>{title}:</strong> {description}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-muted-foreground">After routes are over 9 months old, route setters will begin planning to remove or update them in order of their age.</p>
                      </div>
                    </div>
                  </FloatingPanelContent>
                </FloatingPanel>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {isPast ? "Explore previously removed routes." : "Explore the routes currently on the wall."}
            </p>
          </div>
          <a className={buttonVariants({ variant: "outline", size: "lg", className: "route-page-link" })} href={pageHref(isPast ? "/routes" : "/routes/past")}>
            {isPast ? "Active Routes" : "Past Routes"}
          </a>
        </header>
        <div role="group" aria-label="Route filters" className="flex shrink-0 flex-wrap gap-2">
          <RouteFilter label="Sort" value={sortOrder} onChange={(value) => changeFilter(setSortOrder, value)}>
            {!isPast && <option value="">Sort: Wall order</option>}
            <option value="newest">{isPast ? "Sort: Most recently removed" : "Sort: Newest first"}</option>
            <option value="oldest">{isPast ? "Sort: Oldest removed first" : "Sort: Oldest first"}</option>
            <option value="easiest">Sort: Easiest first</option>
            <option value="hardest">Sort: Hardest first</option>
            <option value="color">Sort: Color</option>
          </RouteFilter>
          <RouteFilter label="Wall" value={wall} onChange={(value) => changeFilter(setWall, value)}>
            <option value="">All walls</option>
            {walls.map((value) => <option key={value} value={value}>Wall #{value}</option>)}
          </RouteFilter>
          <RouteFilter label="Route grade" value={grade} onChange={(value) => changeFilter(setGrade, value)}>
            <option value="">All grades</option>
            {grades.map((value) => <option key={value} value={value}>{value}</option>)}
          </RouteFilter>
        </div>
        {noMatches && (
          <p role="status" className="p-4 text-center text-sm text-muted-foreground">
            No routes match these filters.
          </p>
        )}

        <div>
          {visibleRoutes.map((route) => (
            <div key={route.route_id} className="pt-1">
              <div className="p-1">
                <Card style={{ background: route.hold_color }}>
                  <CardContent className="@container">
                    <div className={`mb-2 grid grid-cols-2 items-center gap-2 p-2 ${isPast ? "@min-[480px]:grid-cols-[minmax(max-content,1fr)_auto_minmax(0,1fr)]" : "@min-[320px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"}`}>
                      <div className={`col-start-1 row-start-1 justify-self-start ${isPast ? "col-span-2 @min-[480px]:col-span-1" : ""}`}>
                        <RouteDateBadge
                          date={isPast ? route.date_to_remove : route.date_created}
                          isPast={isPast}
                          setDate={isPast ? route.date_created : undefined}
                        />
                      </div>
                      <Badge variant="secondary" className={`row-start-2 text-lg ${isPast ? "col-start-1 justify-self-start @min-[480px]:col-start-2 @min-[480px]:row-start-1 @min-[480px]:justify-self-center" : "col-span-2 justify-self-center @min-[320px]:col-span-1 @min-[320px]:col-start-2 @min-[320px]:row-start-1"}`} style={{ fontFamily: "Bellfast" }}>
                        <span className="relative top-[0.1em]">{`WALL #${route.wall}`}</span>
                      </Badge>
                      <Badge variant="secondary" className={`col-start-2 justify-self-end text-xl text-black ${isPast ? "row-start-2 @min-[480px]:col-start-3 @min-[480px]:row-start-1" : "row-start-1 @min-[320px]:col-start-3"}`} style={{ fontFamily: "Bellfast" }}>
                        <span className="relative top-[0.1em]">
                          {route.route_grade}
                        </span>
                      </Badge>
                    </div>
                    <div className="flex flex-col p-2" style={{ background: "white" }}>
                      <span
                        className="text-3xl font-semibold"
                        style={{
                          ...textColorStyle(route.color_value),
                          fontFamily: route.font_path ? `route-font-${route.route_id}` : undefined,
                        }}
                      >
                        {route.route_name}
                      </span>
                      <span style={{ fontFamily: "Bellfast", fontSize: "20px" }}>{route.route_notes}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </section>
      {showBackToTop && (
        <Button
          type="button"
          className="absolute right-5 bottom-5 z-1 h-11 cursor-pointer px-3 shadow-md"
          onClick={scrollToTop}
        >
          <ArrowUpIcon aria-hidden="true" />
          Back to top
        </Button>
      )}
    </div>
  )
}
