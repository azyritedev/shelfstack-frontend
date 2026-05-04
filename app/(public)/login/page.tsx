import LoginForm from "@/components/forms/LoginForm";
import { LogIn } from "lucide-react";

export default function LoginPage() {
    return <div className="grid flex-1 lg:grid-cols-2">
        <div className="flex flex-col gap-4 p-6 md:p-10">
            <div className="flex justify-center gap-2 md:justify-start">
                <a href="#" className="flex items-center gap-2 font-medium">
                    <div className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
                        <LogIn className="size-4" />
                    </div>
                    Log In
                </a>
            </div>
            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-xs">
                    <LoginForm />
                </div>
            </div>
        </div>
        <div className="relative hidden bg-muted lg:block topo-bg-light dark:topo-bg-dark">
        </div>
    </div>

}