type Product = {
  name: string;
  orders: number;
  revenue: string;
  color: string;
};

const products: Product[] = [
  { name: 'Apple Airpods P2',    orders: 12, revenue: '538 200',  color: 'bg-blue-400' },
  { name: 'Caramel',             orders: 9,  revenue: '960 000',  color: 'bg-orange-400' },
  { name: 'Dreampiring Jogging', orders: 7,  revenue: '84 000',   color: 'bg-purple-400' },
  { name: 'Ankara You',          orders: 5,  revenue: '125 000',  color: 'bg-green-400' },
];

export function TopProducts() {
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4">
        <div className="flex items-center gap-2 mb-3">
          {['Produits', 'Clients', 'Commandes'].map((tab, i) => (
            <button
              key={tab}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors
                ${i === 0 ? 'bg-primary text-primary-content' : 'opacity-50 hover:opacity-80'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {products.map((p) => (
            <div key={p.name} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg ${p.color} shrink-0`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{p.name}</p>
                <p className="text-xs opacity-50">{p.orders} commandes</p>
              </div>
              <p className="text-sm font-semibold shrink-0">{p.revenue}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
