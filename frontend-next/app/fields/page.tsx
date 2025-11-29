"use client";
import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url: string) => axios.get(url).then((r) => r.data);

export default function FieldsPage() {
  const { data, error } = useSWR('/api/fields/', fetcher);

  if (error) return <div>Failed to load fields</div>;
  if (!data) return <div>Loading fields...</div>;

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Fields</h2>
      <div className="space-y-3">
        {data.map((f: any) => (
          <div key={f.id} className="p-3 bg-white rounded shadow">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{f.name}</div>
                <div className="text-sm text-slate-500">{f.size_ha ? `${f.size_ha.toFixed(2)} ha` : ''}</div>
                <div className="text-sm text-slate-500">{f.district_name || ''} • {f.soil_zone_name || ''}</div>
              </div>
              <div>
                <a href={`/fields/${f.id}`} className="text-sky-600">View</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
