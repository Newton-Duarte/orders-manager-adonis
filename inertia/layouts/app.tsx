import Logo from '~/components/logo'
import { type ReactNode } from 'react'
import { House, Notebook, LogOut } from 'lucide-react'
import { Form } from '@adonisjs/inertia/react'
import FlashToasts from '~/components/flash_toasts'
import ThemeToggle from '~/components/theme_toggle'
import NavLink from '~/components/nav_link'
import { Counter } from '~/components/counter'
import { usePage } from '@inertiajs/react'

export default function AppLayout({ children }: { children: ReactNode }) {
  const { props } = usePage()
  return (
    <>
      <header className="header header--bar">
        <div className="header__inner">
          <Logo size={28} />
          <Counter />
          appName: {props.appName}
          <div className="header__right">
            <ThemeToggle />
            <Form route="session.destroy">
              <button type="submit" className="btn btn--secondary btn--sm">
                <LogOut size={15} /> Log out
              </button>
            </Form>
          </div>
        </div>
      </header>

      <nav className="subnav">
        <div className="subnav__inner">
          {/*
            Top-level app navigation. Add a NavLink here for every new area of
            your app. It marks itself active on the current page.
          */}
          <NavLink route="dashboard" className="subnav__item">
            <House size={14} />
            Dashboard
          </NavLink>
          <NavLink route="learning.index" className="subnav__item">
            <Notebook size={14} />
            Learning
          </NavLink>
          <a href="/learning">Learning</a>
          <NavLink route="about" className="subnav__item">
            <House size={14} />
            About
          </NavLink>
        </div>
      </nav>

      <div className="app-main">{children}</div>
      <FlashToasts />
    </>
  )
}
