import { Menu, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'wouter'
import { MOD_KEY } from '../../lib/keys'
import { Button } from '../ui/button'
import { Kbd } from '../ui/kbd'
import { Sheet, SheetContent, SheetTitle } from '../ui/sheet'
import { AccountMenu } from './account-menu'
import { CommandMenu } from './command-menu'
import { type AdminShellActions, AdminShellContext, useAdminShell } from './context'
import { CustomizePanel } from './customize-panel'
import { NavList } from './nav'
import type { AdminShellProps } from './types'

/** The pill-shaped search box at the top of the sidebar. It opens the command menu. */
function SearchButton() {
  const { openCommand } = useAdminShell()
  return (
    <button
      type="button"
      onClick={openCommand}
      className="press flex h-11 w-full items-center gap-3 rounded-full border bg-background px-4 text-[0.9375rem] text-muted-foreground hover:border-input hover:text-foreground"
    >
      <Search className="size-4.5" />
      <span className="flex-1 text-left">Search</span>
      <Kbd aria-label={`${MOD_KEY} K`} className="pointer-coarse:hidden">
        {MOD_KEY} K
      </Kbd>
    </button>
  )
}

function SidebarBody({ props }: { props: AdminShellProps }) {
  const { openCustomize } = useAdminShell()
  return (
    <>
      <div className="flex h-14 items-center px-2">{props.brand}</div>
      <SearchButton />
      <div className="-mx-1 flex-1 overflow-y-auto px-1 py-2">
        <NavList groups={props.nav} />
      </div>
      {props.account && <AccountMenu account={props.account} customize={!!props.customize} openCustomize={openCustomize} />}
    </>
  )
}

function MobileBar({ props }: { props: AdminShellProps }) {
  const [open, setOpen] = useState(false)
  const { openCommand } = useAdminShell()
  const [location] = useLocation()
  // Any navigation from inside the sheet closes it.
  useEffect(() => setOpen(false), [location])
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md lg:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu className="size-6" />
      </Button>
      <div className="flex min-w-0 flex-1 items-center [&_a]:text-lg">{props.mobileBrand ?? props.brand}</div>
      <Button variant="ghost" size="icon" onClick={openCommand} aria-label="Search">
        <Search className="size-5" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex w-[min(20rem,88vw)] flex-col gap-3 p-3 pt-14">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarBody props={props} />
        </SheetContent>
      </Sheet>
    </header>
  )
}

/**
 * The whole frame of an admin app: a sticky sidebar on desktop (brand, search, pill nav, account),
 * a top bar with a slide-out sheet on phones, the ⌘K command menu, and the Customize panel.
 * Pages render as children inside a centered column up to 72rem wide.
 */
export function AdminShell(props: AdminShellProps) {
  const [command, setCommand] = useState(false)
  const [customize, setCustomize] = useState(false)
  const actions = useMemo<AdminShellActions>(() => ({ openCommand: () => setCommand(true), openCustomize: () => setCustomize(true) }), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommand((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <AdminShellContext.Provider value={actions}>
      <a href="#main" className="sr-only z-50 rounded-full bg-foreground px-5 py-3 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-3 border-r bg-sidebar p-3 lg:flex">
          <SidebarBody props={props} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          {props.banner}
          <MobileBar props={props} />
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 outline-none sm:px-8 lg:px-12 lg:py-12">
            {props.children}
          </main>
        </div>
      </div>
      <CommandMenu
        open={command}
        onOpenChange={setCommand}
        nav={props.nav}
        commands={props.commands}
        customize={!!props.customize}
        openCustomize={actions.openCustomize}
      />
      {props.customize && <CustomizePanel open={customize} onOpenChange={setCustomize} />}
    </AdminShellContext.Provider>
  )
}
