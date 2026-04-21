export default function HomePage() {
  return (
    <main>
      <iframe
        src="/prototype.html"
        title="Caravan Store"
        allow="payment *"
        loading="eager"
        fetchPriority="high"
      />
    </main>
  );
}
