import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Autenticação | Pato League",
  description: "Entre ou crie sua conta na Pato League",
};

export default function AuthPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="font-title text-3xl font-semibold tracking-tight">
            Pato League
          </h1>
          <p className="font-subtitle mt-2 text-zinc-600 dark:text-zinc-400">
            Olá Guerreiro, seja bem-vindo ao Pato League!
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  );
}
