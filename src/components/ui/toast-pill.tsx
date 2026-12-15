"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { CheckIcon, CircleAlertIcon, LifeBuoyIcon, Loader2Icon, XIcon } from "lucide-react"

const HEIGHT = 40
const WIDTH = 350
const ROUNDNESS = 16
const BLUR = ROUNDNESS / 2
const PILL_PADDING = 10
const MIN_OPEN_HEIGHT = 90
const OPEN_AFTER_MS = 150
const CLOSE_AFTER_MS = 4000
const SWAP_CLOSE_MS = 200
const HEADER_EXIT_MS = 420

const PILL_TIMEOUT_MS = 6000
const PILL_TOAST_ID = "pill"

type ToastItem = ReturnType<typeof ToastPrimitive.useToastManager>["toasts"][number]

type View = Pick<ToastItem, "title" | "description" | "type">

type HeaderLayers = { current: View; previous: View | null }

const headerKey = (view: View) => `${view.type}-${String(view.title)}`

function PillIcon({ type }: { type: string | undefined }) {
  if (type === "error") return <XIcon aria-hidden="true" />
  if (type === "warning") return <CircleAlertIcon aria-hidden="true" />
  if (type === "info") return <LifeBuoyIcon aria-hidden="true" />
  if (type === "loading") return <Loader2Icon className="animate-spin" aria-hidden="true" />

  return <CheckIcon aria-hidden="true" />
}

function PillToast({ toast }: { toast: ToastItem }) {
  const filterId = `toast-pill-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const headerRef = React.useRef<HTMLDivElement>(null)
  const innerRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [view, setView] = React.useState<View>(toast)
  const [shownKey, setShownKey] = React.useState(toast.updateKey)
  const [layers, setLayers] = React.useState<HeaderLayers>({ current: toast, previous: null })
  const [pillWidth, setPillWidth] = React.useState(HEIGHT)
  const [contentHeight, setContentHeight] = React.useState(0)
  const [expanded, setExpanded] = React.useState(false)

  const hasDescription = Boolean(view.description)
  const open = hasDescription && expanded && view.type !== "loading"

  // A new message first closes the toast, then swaps in, so the old text
  // never sits inside a body sized for the new one.
  React.useEffect(() => {
    const upToDate =
      toast.updateKey === shownKey &&
      toast.title === view.title &&
      toast.description === view.description &&
      toast.type === view.type

    if (upToDate) return

    const swap = () => {
      setView(toast)
      setShownKey(toast.updateKey)
    }

    if (!open) {
      swap()
      return
    }

    setExpanded(false)
    const timer = setTimeout(swap, SWAP_CLOSE_MS)

    return () => clearTimeout(timer)
  }, [toast, view, shownKey, open])

  React.useLayoutEffect(() => {
    setLayers((state) =>
      headerKey(state.current) === headerKey(view)
        ? { ...state, current: view }
        : { current: view, previous: state.current },
    )
  }, [view])

  React.useEffect(() => {
    if (!layers.previous) return

    const timer = setTimeout(
      () => setLayers((state) => ({ ...state, previous: null })),
      HEADER_EXIT_MS,
    )

    return () => clearTimeout(timer)
  }, [layers.previous])

  const currentKey = headerKey(layers.current)

  React.useLayoutEffect(() => {
    const header = headerRef.current
    const inner = innerRef.current
    if (!header || !inner) return

    const style = getComputedStyle(header)
    const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)

    const measure = () => {
      setPillWidth(Math.max(HEIGHT, inner.scrollWidth + padding + PILL_PADDING))
      setContentHeight(contentRef.current?.scrollHeight ?? 0)
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(inner)
    if (hasDescription && contentRef.current) observer.observe(contentRef.current)

    return () => observer.disconnect()
    // A new header is a new element, so it has to be measured and watched again.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [hasDescription, currentKey])

  React.useEffect(() => {
    if (!hasDescription) return

    const openTimer = setTimeout(() => setExpanded(true), OPEN_AFTER_MS)
    const closeTimer = setTimeout(() => setExpanded(false), CLOSE_AFTER_MS)

    return () => {
      clearTimeout(openTimer)
      clearTimeout(closeTimer)
    }
    // Each new message gets its own open and close cycle.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [hasDescription, shownKey])

  const openHeight = Math.max(MIN_OPEN_HEIGHT, HEIGHT + contentHeight)
  const canvasHeight = hasDescription ? openHeight : HEIGHT
  const margin = BLUR * 2

  return (
    <ToastPrimitive.Root
      toast={toast}
      data-slot="toast-pill"
      data-open={open}
      style={
        {
          "--pill-height": `${open ? openHeight : HEIGHT}px`,
          "--pill-width": `${pillWidth}px`,
          "--pill-x": `${WIDTH - pillWidth}px`,
          "--pill-shape-height": `${open ? HEIGHT + BLUR * 3 : HEIGHT}px`,
          "--pill-body-height": `${open ? openHeight - HEIGHT : 0}px`,
        } as React.CSSProperties
      }
      onMouseEnter={() => setExpanded(hasDescription)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div data-slot="toast-pill-canvas">
        <svg
          width={WIDTH}
          height={canvasHeight}
          viewBox={`0 0 ${WIDTH} ${canvasHeight}`}
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              x={-margin}
              y={-margin}
              width={WIDTH + margin * 2}
              height={canvasHeight + margin * 2}
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={BLUR} result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
          <g filter={`url(#${filterId})`}>
            <rect data-slot="toast-pill-shape" rx={ROUNDNESS} ry={ROUNDNESS} />
            <rect
              data-slot="toast-pill-body"
              y={HEIGHT}
              width={WIDTH}
              rx={ROUNDNESS}
              ry={ROUNDNESS}
            />
          </g>
        </svg>
      </div>
      <div ref={headerRef} data-slot="toast-pill-header">
        <div data-slot="toast-pill-header-stack">
          <div
            key={currentKey}
            ref={innerRef}
            data-slot="toast-pill-header-inner"
            data-tone={layers.current.type}
          >
            <span data-slot="toast-pill-badge">
              <PillIcon type={layers.current.type} />
            </span>
            <ToastPrimitive.Title data-slot="toast-pill-title">
              {layers.current.title}
            </ToastPrimitive.Title>
          </div>
          {layers.previous && (
            <div
              key={headerKey(layers.previous)}
              data-slot="toast-pill-header-inner"
              data-tone={layers.previous.type}
              data-leaving="true"
              aria-hidden="true"
            >
              <span data-slot="toast-pill-badge">
                <PillIcon type={layers.previous.type} />
              </span>
              <span data-slot="toast-pill-title">{layers.previous.title}</span>
            </div>
          )}
        </div>
      </div>
      {hasDescription && (
        <div data-slot="toast-pill-content" data-visible={open}>
          <ToastPrimitive.Description ref={contentRef} data-slot="toast-pill-description">
            {view.description}
          </ToastPrimitive.Description>
        </div>
      )}
    </ToastPrimitive.Root>
  )
}

function PillToastViewport() {
  const { toasts } = ToastPrimitive.useToastManager()

  return (
    <ToastPrimitive.Viewport data-slot="toast-pill-viewport">
      {toasts.map((toast) => (
        <PillToast key={toast.id} toast={toast} />
      ))}
    </ToastPrimitive.Viewport>
  )
}

export { PILL_TIMEOUT_MS, PILL_TOAST_ID, PillToastViewport }
