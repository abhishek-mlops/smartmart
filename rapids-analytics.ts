/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { bigQueryService } from './bigquery-service.js';
import { Product, Sale } from '../src/types.js';

export interface AbcClassification {
  productId: string;
  name: string;
  category: string;
  totalRevenue: number;
  cumulativePercentage: number;
  class: 'A' | 'B' | 'C';
}

export interface CategoryStats {
  category: string;
  productCount: number;
  totalSalesQty: number;
  totalRevenue: number;
  avgPrice: number;
  avgMargin: number;
}

export interface RollingAveragePoint {
  date: string;
  revenue: number;
  rollingAvg7: number;
  rollingAvg30: number;
}

export class RapidsAnalytics {
  /**
   * GPU-accelerated joins and revenue aggregation simulator.
   * Mirrors cuDF syntax:
   *   df_joined = df_sales.merge(df_products, on='productId')
   *   df_joined['revenue'] = df_joined['quantity'] * df_joined['price']
   */
  static async performJoinsAndAggregates(): Promise<CategoryStats[]> {
    const sales = await bigQueryService.sales.findAll();
    const products = await bigQueryService.inventory.findAll();

    // Perform Join
    const joined = sales.map(sale => {
      const prod = products.find(p => p.id === sale.productId);
      return {
        ...sale,
        category: prod?.category || 'Unclassified',
        cost: prod?.cost || 0,
        price: prod?.price || 0
      };
    });

    // Group By Category (cuDF groupby)
    const categoryMap = new Map<string, {
      pIds: Set<string>;
      qty: number;
      rev: number;
      cost: number;
    }>();

    joined.forEach(j => {
      if (!categoryMap.has(j.category)) {
        categoryMap.set(j.category, { pIds: new Set(), qty: 0, rev: 0, cost: 0 });
      }
      const stats = categoryMap.get(j.category)!;
      stats.pIds.add(j.productId);
      stats.qty += j.quantity;
      stats.rev += j.revenue;
      stats.cost += j.cost * j.quantity;
    });

    const categoryStats: CategoryStats[] = [];
    categoryMap.forEach((stats, category) => {
      const avgPrice = stats.qty > 0 ? stats.rev / stats.qty : 0;
      const profit = stats.rev - stats.cost;
      const avgMargin = stats.rev > 0 ? (profit / stats.rev) * 100 : 0;

      categoryStats.push({
        category,
        productCount: stats.pIds.size,
        totalSalesQty: stats.qty,
        totalRevenue: parseFloat(stats.rev.toFixed(2)),
        avgPrice: parseFloat(avgPrice.toFixed(2)),
        avgMargin: parseFloat(avgMargin.toFixed(2))
      });
    });

    return categoryStats.sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  /**
   * ABC Inventory Analysis using cumulative revenue percentages.
   * Mirrors:
   *   df['cum_sum'] = df['revenue'].cumsum()
   *   df['cum_pct'] = df['cum_sum'] / df['revenue'].sum()
   *   df['class'] = cupy.select([df['cum_pct'] <= 0.8, df['cum_pct'] <= 0.95], ['A', 'B'], default='C')
   */
  static async performAbcAnalysis(): Promise<AbcClassification[]> {
    const sales = await bigQueryService.sales.findAll();
    const products = await bigQueryService.inventory.findAll();

    // Sum revenue per product
    const productRevenueMap = new Map<string, number>();
    sales.forEach(s => {
      productRevenueMap.set(s.productId, (productRevenueMap.get(s.productId) || 0) + s.revenue);
    });

    const items = products.map(p => ({
      productId: p.id,
      name: p.name,
      category: p.category,
      totalRevenue: parseFloat((productRevenueMap.get(p.id) || 0).toFixed(2))
    }));

    // Sort descending by revenue
    items.sort((a, b) => b.totalRevenue - a.totalRevenue);

    const totalRevenueSum = items.reduce((acc, curr) => acc + curr.totalRevenue, 0);

    let cumulativeSum = 0;
    const classified: AbcClassification[] = items.map(item => {
      cumulativeSum += item.totalRevenue;
      const cumulativePercentage = totalRevenueSum > 0 ? (cumulativeSum / totalRevenueSum) * 100 : 0;
      
      let abcClass: 'A' | 'B' | 'C' = 'C';
      if (cumulativePercentage <= 80) abcClass = 'A';
      else if (cumulativePercentage <= 95) abcClass = 'B';

      return {
        ...item,
        cumulativePercentage: parseFloat(cumulativePercentage.toFixed(2)),
        class: abcClass
      };
    });

    return classified;
  }

  /**
   * Rolling Averages / moving averages calculation (e.g. 7-day and 30-day).
   * Mirrors cudf.Series.rolling(window=7).mean()
   */
  static async getDailyRollingAverages(): Promise<RollingAveragePoint[]> {
    const sales = await bigQueryService.sales.findAll();
    
    // Group sales by Date
    const dailyRevMap = new Map<string, number>();
    sales.forEach(s => {
      dailyRevMap.set(s.date, (dailyRevMap.get(s.date) || 0) + s.revenue);
    });

    // Sort dates
    const sortedDates = Array.from(dailyRevMap.keys()).sort();
    const points: RollingAveragePoint[] = [];

    for (let i = 0; i < sortedDates.length; i++) {
      const date = sortedDates[i];
      const revenue = dailyRevMap.get(date) || 0;

      // 7-day window
      let sum7 = 0;
      let count7 = 0;
      for (let j = Math.max(0, i - 6); j <= i; j++) {
        sum7 += dailyRevMap.get(sortedDates[j]) || 0;
        count7++;
      }
      const rollingAvg7 = count7 > 0 ? sum7 / count7 : 0;

      // 30-day window
      let sum30 = 0;
      let count30 = 0;
      for (let j = Math.max(0, i - 29); j <= i; j++) {
        sum30 += dailyRevMap.get(sortedDates[j]) || 0;
        count30++;
      }
      const rollingAvg30 = count30 > 0 ? sum30 / count30 : 0;

      points.push({
        date,
        revenue: parseFloat(revenue.toFixed(2)),
        rollingAvg7: parseFloat(rollingAvg7.toFixed(2)),
        rollingAvg30: parseFloat(rollingAvg30.toFixed(2))
      });
    }

    // Return the last 90 days for plotting to avoid performance degradation in charting
    return points.slice(-90);
  }

  /**
   * GPU Feature Engineering Pipeline.
   * Extends sales data with:
   *   - is_weekend: boolean flag
   *   - week_of_year: int
   *   - profit_margin: float percentage
   */
  static async performFeatureEngineering(): Promise<any[]> {
    const sales = await bigQueryService.sales.findAll();
    const products = await bigQueryService.inventory.findAll();

    return sales.slice(-200).map(sale => {
      const dateObj = new Date(sale.date);
      const isWeekend = [0, 6].includes(dateObj.getDay());
      const profitMargin = sale.revenue > 0 ? (sale.profit / sale.revenue) * 100 : 0;
      const p = products.find(prod => prod.id === sale.productId);

      return {
        transactionId: sale.id,
        productId: sale.productId,
        productName: p?.name || 'Unknown',
        date: sale.date,
        quantity: sale.quantity,
        revenue: sale.revenue,
        profitMargin: parseFloat(profitMargin.toFixed(2)),
        isWeekend,
        warehouse: p?.warehouse || 'Main Store'
      };
    });
  }
}
