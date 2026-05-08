import Link from "next/link"
import Logo from "./Logo"
import LoginButton from "./LoginButton"

export default function Navigation() {
  return (
    <nav className="flex items-center border-b px-8 py-4">
      <div>
        <Link href="/">
          <Logo />
          <span className="text-lg font-bold">Shelfstack</span>
        </Link>
      </div>
      <div className="ml-auto">
        <LoginButton />
      </div>
    </nav>
  )
}
