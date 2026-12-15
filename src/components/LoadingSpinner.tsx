export default function LoadingSpinner() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[rgb(47,5,73)]">
      <div
        role="status"
        aria-label="Carregando"
        className="h-10 w-10 animate-spin rounded-full border-4 border-white/25 border-t-white"
      />
    </main>
  )
}
