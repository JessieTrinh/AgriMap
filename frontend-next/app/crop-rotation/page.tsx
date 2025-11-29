"use client";
import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url: string) => axios.get(url).then((r) => r.data);

export default function CropRotationPage() {
  const { data, error } = useSWR('/api/crop-rotation/?field=', fetcher);

  if (error) return <div>Failed to load crop rotation</div>;
  if (!data) return <div>Select a field to view rotation</div>;

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Crop Rotation</h2>
      <p className="text-slate-500">Select a field to manage year-by-year crop usage (CRUD)</p>
    </section>
  );
}
