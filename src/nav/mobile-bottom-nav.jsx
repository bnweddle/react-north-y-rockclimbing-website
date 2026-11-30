import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationItemIcon,
  BottomNavigationItemLabel,
  BottomNavigationList,
} from "@/components/ui/bottom-navigation"

import { navItems } from "@/nav/navigation"
import { pageHref } from "@/nav/page-paths"

export function MobileBottomNav({ currentPath }) {
  return (
    <BottomNavigation
      value={currentPath}
      activationMode="manual"
      onValueChange={({ value }) => {
        if (value !== currentPath) window.location.assign(pageHref(value))
      }}
    >
      
      <BottomNavigationList className="mobile-navigation">

        {navItems.map((item) => (
          <BottomNavigationItem
            key={item.url}
            value={item.url}
            className="mobile-navigation-item"
            data-nav-color={item.color}
          >

            <BottomNavigationItemIcon>
              <item.icon />
            </BottomNavigationItemIcon>

            <BottomNavigationItemLabel style={{ fontFamily: "BiotripCapsBold" }}>
              {item.title}
            </BottomNavigationItemLabel>

          </BottomNavigationItem>
        ))}

      </BottomNavigationList>

    </BottomNavigation>
  )
}