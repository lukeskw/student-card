export default function ServerError() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 bg-white text-gray-800 text-center">
      <h1 className="text-5xl font-bold mb-4">500</h1>
      <p className="text-xl">Erro interno do servidor</p>
      <p className="mt-2">Ocorreu um problema no servidor. Tente novamente mais tarde.</p>
    </main>
  )
}
