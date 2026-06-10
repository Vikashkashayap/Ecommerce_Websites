interface ProductRow {
  _id: string;
  name: string;
  image?: string;
  sold?: number;
  rating?: number;
  numReviews?: number;
}

interface TopProductsPanelProps {
  title: string;
  products: ProductRow[];
  type: 'sales' | 'rating';
}

export default function TopProductsPanel({ title, products, type }: TopProductsPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full">
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/80">
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="p-4">
        {products.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No data available yet</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {products.map((p, i) => (
              <li key={p._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="w-6 text-xs font-bold text-gray-400 shrink-0">{i + 1}</span>
                {p.image ? (
                  <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0 bg-gray-100" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {type === 'sales'
                      ? `${p.sold ?? 0} sold`
                      : `★ ${(p.rating ?? 0).toFixed(1)} (${p.numReviews ?? 0} reviews)`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
