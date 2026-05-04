import Link from "next/link";
import { Button } from "../ui/button";
import Logo from "./Logo";

export default function Navigation() {
    return <nav className="px-8 py-4 border-b flex items-center">
        <div>
            <Link href="/">
                <Logo />
                <span className="font-bold text-lg">Shelfstack</span>
            </Link>
        </div>
        <div className="ml-auto">
            <Button asChild>
                <Link href="/login">
                    Log In
                </Link>
            </Button>
        </div>
    </nav>
}