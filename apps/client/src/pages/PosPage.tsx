import { useEffect, useState } from 'react';
import { Search, Plus, Minus, Trash2, ShoppingCart, UserCheck, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsService } from '../services/products.service';
import { customersService } from '../services/customers.service';
import { ordersService } from '../services/orders.service';
import type { Product, Customer } from '../types';

type CartItem = { product: Product; quantity: number };

export function PosPage() {
  const [products,     setProducts]     = useState<Product[]>([]);
  const [customers,    setCustomers]    = useState<Customer[]>([]);
  const [cart,         setCart]         = useState<CartItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success,      setSuccess]      = useState(false);

  useEffect(() => {
    productsService.list().then(r => setProducts(r.products)).catch(() => {});
    customersService.list().then(r => setCustomers(r.customers)).catch(() => {});
  }, []);

  // Filtrage local
  const filteredProducts = products.filter(p =>
    p.isActive && p.stock > 0 &&
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredCustomers = customers.filter(c =>
    c.fullName.toLowerCase().includes(customerSearch.toLowerCase())
  );

  function addToCart(product: Product) {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error(`Stock insuffisant (max ${product.stock})`);
          return prev;
        }
        return prev.map(i => i.product.id === product.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId: string, delta: number) {
    setCart(prev => prev
      .map(i => i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i)
      .filter(i => i.quantity > 0)
    );
  }

  function removeFromCart(productId: string) {
    setCart(prev => prev.filter(i => i.product.id !== productId));
  }

  const total = cart.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0);

  async function handleCheckout() {
    if (!selectedCustomer) { toast.error('Sélectionnez un client'); return; }
    if (cart.length === 0)  { toast.error('Le panier est vide');    return; }
    setIsSubmitting(true);
    try {
      await ordersService.create({
        customerId: selectedCustomer.id,
        items: cart.map(i => ({ productId: i.product.id, quantity: i.quantity })),
      });
      setSuccess(true);
      setCart([]);
      setSelectedCustomer(null);
      // Rafraîchir les stocks
      productsService.list().then(r => setProducts(r.products)).catch(() => {});
      setTimeout(() => setSuccess(false), 3000);
      toast.success('Commande enregistrée !');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setIsSubmitting(false);
    }
  }

  const fmt = (v: number | string) => Number(v).toLocaleString('fr-FR');

  return (
    <div className="flex gap-4 h-[calc(100vh-theme(spacing.32))]">

      {/* ── Gauche : catalogue ──────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 gap-3">
        <div>
          <p className="text-xs opacity-50">Ventes</p>
          <h1 className="text-2xl font-bold">Point de vente</h1>
        </div>

        <label className="input input-bordered input-sm flex items-center gap-2">
          <Search size={14} className="opacity-40" />
          <input type="text" placeholder="Rechercher un produit..." className="grow"
            value={productSearch} onChange={e => setProductSearch(e.target.value)} />
        </label>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-1">
          {filteredProducts.length === 0 ? (
            <p className="col-span-2 text-center py-12 opacity-40 text-sm">Aucun produit disponible</p>
          ) : filteredProducts.map(p => {
            const inCart = cart.find(i => i.product.id === p.id)?.quantity ?? 0;
            return (
              <button key={p.id} onClick={() => addToCart(p)}
                className="card bg-base-100 shadow-sm hover:shadow-md transition-shadow text-left p-4 relative">
                {inCart > 0 && (
                  <span className="absolute top-2 right-2 badge badge-primary badge-sm">{inCart}</span>
                )}
                <p className="font-semibold text-sm">{p.name}</p>
                {p.description && <p className="text-xs opacity-50 mt-0.5 truncate">{p.description}</p>}
                <div className="flex items-center justify-between mt-2">
                  <p className="font-bold text-primary">{fmt(p.price)} FCFA</p>
                  <span className={`badge badge-xs ${p.stock < 5 ? 'badge-warning' : 'badge-ghost'}`}>
                    Stock: {p.stock}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Droite : panier ─────────────────────────────────────────────────── */}
      <div className="flex flex-col w-80 shrink-0 gap-3">

        {/* Sélection client */}
        <div className="card bg-base-100 shadow-sm p-3">
          <p className="text-xs font-semibold opacity-50 uppercase tracking-wide mb-2 flex items-center gap-1">
            <UserCheck size={12} /> Client
          </p>
          {selectedCustomer ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{selectedCustomer.fullName}</p>
                <p className="text-xs opacity-50">{selectedCustomer.email ?? selectedCustomer.phone ?? '—'}</p>
              </div>
              <button className="btn btn-ghost btn-xs text-error" onClick={() => setSelectedCustomer(null)}>
                <Trash2 size={12} />
              </button>
            </div>
          ) : (
            <>
              <label className="input input-bordered input-xs flex items-center gap-1 mb-2">
                <Search size={12} className="opacity-40" />
                <input type="text" placeholder="Rechercher un client..." className="grow"
                  value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} />
              </label>
              <div className="max-h-32 overflow-y-auto flex flex-col gap-0.5">
                {filteredCustomers.slice(0, 8).map(c => (
                  <button key={c.id} onClick={() => { setSelectedCustomer(c); setCustomerSearch(''); }}
                    className="text-left px-2 py-1.5 rounded hover:bg-base-200 text-sm transition-colors">
                    {c.fullName}
                    {c.email && <span className="text-xs opacity-50 ml-1">{c.email}</span>}
                  </button>
                ))}
                {filteredCustomers.length === 0 && (
                  <p className="text-xs opacity-50 text-center py-2">Aucun client trouvé</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Panier */}
        <div className="card bg-base-100 shadow-sm flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-base-200 flex items-center gap-2">
            <ShoppingCart size={14} />
            <p className="text-sm font-semibold">Panier</p>
            {cart.length > 0 && (
              <button className="btn btn-ghost btn-xs text-error ml-auto" onClick={() => setCart([])}>
                Vider
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full opacity-30 gap-2">
                <ShoppingCart size={32} />
                <p className="text-sm">Panier vide</p>
              </div>
            ) : cart.map(({ product: p, quantity: q }) => (
              <div key={p.id} className="flex items-center gap-2 py-2 border-b border-base-200 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-xs opacity-50">{fmt(p.price)} FCFA/u</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="btn btn-ghost btn-xs btn-circle" onClick={() => updateQty(p.id, -1)}>
                    <Minus size={12} />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{q}</span>
                  <button className="btn btn-ghost btn-xs btn-circle" onClick={() => updateQty(p.id, 1)}
                    disabled={q >= p.stock}>
                    <Plus size={12} />
                  </button>
                  <button className="btn btn-ghost btn-xs btn-circle text-error ml-1"
                    onClick={() => removeFromCart(p.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Total + validation */}
          <div className="p-3 border-t border-base-200">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold">Total</p>
              <p className="text-lg font-bold">{fmt(total)} <span className="text-xs opacity-50">FCFA</span></p>
            </div>
            <button onClick={handleCheckout} disabled={isSubmitting || cart.length === 0 || !selectedCustomer}
              className={`btn btn-primary w-full gap-2 ${success ? 'btn-success' : ''}`}>
              {success
                ? <><CheckCircle size={16} /> Commande enregistrée</>
                : isSubmitting
                  ? <span className="loading loading-spinner loading-sm" />
                  : <><ShoppingCart size={16} /> Valider la commande</>
              }
            </button>
            {!selectedCustomer && cart.length > 0 && (
              <p className="text-xs text-error text-center mt-1">Sélectionnez un client</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
