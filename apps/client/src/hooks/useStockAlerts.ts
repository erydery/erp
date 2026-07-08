import { useEffect, useState } from 'react';
import { productsService } from '../services/products.service';
import type { Product } from '../types';

export type StockAlert = {
  product: Product;
  level: 'out' | 'low';
};

export function useStockAlerts() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);

  async function load() {
    try {
      const { products } = await productsService.list();
      const result: StockAlert[] = products
        .filter(p => p.isActive && p.stock <= 5)
        .map(p => ({ product: p, level: p.stock <= 0 ? 'out' : 'low' }))
        .sort((a, b) => a.product.stock - b.product.stock);
      setAlerts(result);
    } catch {
      // silencieux — les alertes ne doivent pas bloquer l'UI
    }
  }

  useEffect(() => {
    load();
    // Rafraîchir toutes les 2 minutes
    const interval = setInterval(load, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const outCount = alerts.filter(a => a.level === 'out').length;
  const lowCount = alerts.filter(a => a.level === 'low').length;

  return { alerts, outCount, lowCount, total: alerts.length, refresh: load };
}
