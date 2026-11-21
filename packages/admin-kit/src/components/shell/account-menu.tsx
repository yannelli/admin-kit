import { LogOut, Monitor, Moon, Palette, Sun } from 'lucide-react'
import { useLocation } from 'wouter'
import { usePrefs } from '../../hooks/prefs'
import { prefsStore, type Theme } from '../../lib/prefs'
import { Monogram } from '../people'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import type { AccountConfig } from './types'

/** Bottom of the sidebar: who is signed in, their links, the theme, and Sign out. */
export function AccountMenu({ account, customize, openCustomize }: { account: AccountConfig; customize: boolean; openCustomize: () => void }) {
  const { theme } = usePrefs()
  const [, navigate] = useLocation()
  const items = account.items ?? []
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="press flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-muted aria-expanded:bg-muted"
        aria-label={`Account: ${account.name}`}
      >
        <Monogram name={account.name} size="sm" tone="brand" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[0.9375rem] font-medium">{account.name}</span>
          {account.detail && <span className="truncate text-sm text-muted-foreground">{account.detail}</span>}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-64">
        {items.length > 0 && (
          <>
            <DropdownMenuGroup>
              {items.map((item) => {
                const Icon = item.icon
                return (
                  <DropdownMenuItem
                    key={item.label}
                    onClick={() => {
                      if (item.run) item.run()
                      else if (item.href && item.external) window.location.assign(item.href)
                      else if (item.href) navigate(item.href)
                    }}
                  >
                    <Icon />
                    {item.label}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuGroup>
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={(value) => prefsStore.set({ theme: value as Theme })}>
            <DropdownMenuRadioItem value="light">
              <Sun />
              Light
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">
              <Moon />
              Dark
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="system">
              <Monitor />
              Match this device
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          {customize && (
            <DropdownMenuItem onClick={openCustomize}>
              <Palette />
              Customize look
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        {account.onSignOut && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={account.onSignOut}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
