import PetsList from '@/components/PetsList';

export default function AdopcionPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <PetsList status="adoption" title="Mascotas en Adopción" />
      </div>
    </div>
  );
}
