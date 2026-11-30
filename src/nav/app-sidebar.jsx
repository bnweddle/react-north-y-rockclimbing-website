import { navItems } from "@/nav/navigation"
import { pageHref, pageLocation } from "@/nav/page-paths"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function AppSidebar({ currentPath }) {
  return (
    <Sidebar collapsible="icon" className="app-sidebar">
      <SidebarContent>
        <div className="sidebar-brand">
          <img src={`${pageLocation(window.location.pathname).base}climbing-logo.svg`} alt="" />
          <div className="sidebar-brand-text">
            <span style={{ fontFamily: "BiotripCapsBold" }}>North Y</span>
            <strong style={{ fontFamily: "BiotripCapsBold" }}>Rock Climbing</strong>
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupContent>

            <SidebarMenu>

              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>

                    <SidebarMenuButton
                    className="app-sidebar-link"
                    data-nav-color={item.color}
                    isActive={currentPath === item.url}
                    render={<a href={pageHref(item.url)} />}
                    >
                    <item.icon />
                    <span style={{ fontFamily: "BiotripCapsBold" }}>{item.title}</span>
                    </SidebarMenuButton>

                </SidebarMenuItem>
              ))}

            </SidebarMenu>

          </SidebarGroupContent>

        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  )
}