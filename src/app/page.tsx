import { LoginForm } from "@/components/login-form";
import { Icons } from "@/components/icons";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <Icons.logo className="h-12 w-12 mb-4 text-primary" />
          <h1 className="text-3xl font-headline font-bold text-primary">
            PharmaChain
          </h1>
          <p className="text-muted-foreground mt-2">
            Sign in to manage your pharmacy inventory.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
