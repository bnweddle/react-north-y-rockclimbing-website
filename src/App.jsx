import { lazy, Suspense } from "react"
import './App.css'
import { AppSidebar } from "@/nav/app-sidebar"
import { MobileBottomNav } from "@/nav/mobile-bottom-nav"
import { navItems } from "@/nav/navigation"
import { pageHref, pageLocation } from "@/nav/page-paths"
import {
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const HomePage = lazy(() => import("@/pages/home"))
const RoutesPage = lazy(() => import("@/pages/routes"))
const ClassesPage = lazy(() => import("@/pages/classes"))
const ContactPage = lazy(() => import("@/pages/contact"))

function App() {
  const currentPath = pageLocation(window.location.pathname).page
  const navigationPath = currentPath === "/routes/past" ? "/routes" : currentPath

  let page
  switch (currentPath) {
    case "/":
      page = <HomePage />
      break
    case "/routes":
      page = <RoutesPage key="active-routes" />
      break
    case "/routes/past":
      page = <RoutesPage key="past-routes" isPast />
      break
    case "/classes":
      page = <ClassesPage />
      break
    case "/contact":
      page = <ContactPage />
      break
    default:
      page = (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
          <h1>Page not found</h1>
          <a className="underline" href={pageHref("/")}>Go to Home</a>
        </div>
      )
  }

  return (
    <SidebarProvider className="h-dvh min-h-0 overflow-hidden">
      <div className="hidden md:block">
        <AppSidebar currentPath={navigationPath} />
      </div>

      <main
        className="page-shell flex min-h-0 min-w-0 flex-1 flex-col pb-[calc(var(--spacing)*14+env(safe-area-inset-bottom,0px))] md:pb-0"
        data-nav-color={navItems.find((item) => item.url === navigationPath)?.color}
      >
        <div className="hidden shrink-0 items-center p-2 md:flex">
          <SidebarTrigger className="navigation-toggle" />
        </div>

        <Suspense fallback={null}>{page}</Suspense>
      </main>

      <div className="md:hidden">
        <MobileBottomNav currentPath={navigationPath} />
      </div>
    </SidebarProvider>
  )
}

export default App
