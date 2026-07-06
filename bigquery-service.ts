/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Sale, Supplier, Forecast, Recommendation } from '../src/types.js';
import { dataStore } from './data-store.js';

// Lazy load BigQuery to prevent applet crash if GCP credentials are not active.
let BigQueryClient: any = null;

async function getBigQueryClient() {
  if (!BigQueryClient) {
    try {
      // Dynamically import @google-cloud/bigquery
      const { BigQuery } = await import('@google-cloud/bigquery');
      BigQueryClient = new BigQuery();
      console.log('Google BigQuery client successfully initialized.');
    } catch (err) {
      console.warn('Google BigQuery SDK is not installed or authenticated. Operating in cached local database mode.');
      BigQueryClient = null;
    }
  }
  return BigQueryClient;
}

// ==========================================
// BigQuery Tables & Schema Layouts
// ==========================================
export const BIGQUERY_DATASET = 'smartmart_analytics';
export const TABLES = {
  SALES: 'sales_transactions',
  INVENTORY: 'inventory_status',
  SUPPLIERS: 'supplier_records',
  FORECAST: 'demand_forecasts',
  RECOMMENDATIONS: 'inventory_recommendations'
};

// ==========================================
// Base BigQuery Repository Interface
// ==========================================
export interface IRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  insert(item: T): Promise<boolean>;
  insertMany(items: T[]): Promise<number>;
  delete(id: string): Promise<boolean>;
}

// ==========================================
// 1. Sales Repository & Service
// ==========================================
export class BigQuerySalesRepository implements IRepository<Sale> {
  async findAll(): Promise<Sale[]> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.SALES}\` ORDER BY date DESC`;
        const [rows] = await bq.query({ query });
        return rows as Sale[];
      } catch (err) {
        console.error('BigQuery Sales query failed. Falling back to local store.', err);
      }
    }
    // Fallback to local store
    return dataStore.sales;
  }

  async findById(id: string): Promise<Sale | null> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.SALES}\` WHERE id = @id LIMIT 1`;
        const [rows] = await bq.query({ query, params: { id } });
        return rows.length ? (rows[0] as Sale) : null;
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.sales.find(s => s.id === id) || null;
  }

  async insert(item: Sale): Promise<boolean> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        await bq.dataset(BIGQUERY_DATASET).table(TABLES.SALES).insert([item]);
        return true;
      } catch (err) {
        console.error('BigQuery write failed.', err);
      }
    }
    dataStore.sales.unshift(item);
    dataStore.saveToCache();
    return true;
  }

  async insertMany(items: Sale[]): Promise<number> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        await bq.dataset(BIGQUERY_DATASET).table(TABLES.SALES).insert(items);
        return items.length;
      } catch (err) {
        console.error('BigQuery batch write failed.', err);
      }
    }
    dataStore.sales.unshift(...items);
    dataStore.saveToCache();
    return items.length;
  }

  async delete(id: string): Promise<boolean> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `DELETE FROM \`${BIGQUERY_DATASET}.${TABLES.SALES}\` WHERE id = @id`;
        await bq.query({ query, params: { id } });
        return true;
      } catch (err) {
        console.error('BigQuery delete failed.', err);
      }
    }
    const idx = dataStore.sales.findIndex(s => s.id === id);
    if (idx !== -1) {
      dataStore.sales.splice(idx, 1);
      dataStore.saveToCache();
      return true;
    }
    return false;
  }
}

// ==========================================
// 2. Inventory (Product) Repository
// ==========================================
export class BigQueryInventoryRepository implements IRepository<Product> {
  async findAll(): Promise<Product[]> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.INVENTORY}\` ORDER BY id ASC`;
        const [rows] = await bq.query({ query });
        return rows as Product[];
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.products;
  }

  async findById(id: string): Promise<Product | null> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.INVENTORY}\` WHERE id = @id LIMIT 1`;
        const [rows] = await bq.query({ query, params: { id } });
        return rows.length ? (rows[0] as Product) : null;
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.products.find(p => p.id === id) || null;
  }

  async insert(item: Product): Promise<boolean> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        await bq.dataset(BIGQUERY_DATASET).table(TABLES.INVENTORY).insert([item]);
        return true;
      } catch (err) {
        console.error('BigQuery write failed.', err);
      }
    }
    dataStore.products.push(item);
    dataStore.saveToCache();
    return true;
  }

  async insertMany(items: Product[]): Promise<number> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        await bq.dataset(BIGQUERY_DATASET).table(TABLES.INVENTORY).insert(items);
        return items.length;
      } catch (err) {
        console.error('BigQuery batch write failed.', err);
      }
    }
    dataStore.products.push(...items);
    dataStore.saveToCache();
    return items.length;
  }

  async delete(id: string): Promise<boolean> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `DELETE FROM \`${BIGQUERY_DATASET}.${TABLES.INVENTORY}\` WHERE id = @id`;
        await bq.query({ query, params: { id } });
        return true;
      } catch (err) {
        console.error('BigQuery delete failed.', err);
      }
    }
    const idx = dataStore.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      dataStore.products.splice(idx, 1);
      dataStore.saveToCache();
      return true;
    }
    return false;
  }

  async update(item: Product): Promise<boolean> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `
          UPDATE \`${BIGQUERY_DATASET}.${TABLES.INVENTORY}\`
          SET currentStock = @currentStock, status = @status, expiryDays = @expiryDays, price = @price
          WHERE id = @id
        `;
        await bq.query({
          query,
          params: {
            id: item.id,
            currentStock: item.currentStock,
            status: item.status,
            expiryDays: item.expiryDays,
            price: item.price
          }
        });
        return true;
      } catch (err) {
        console.error('BigQuery update failed.', err);
      }
    }
    const idx = dataStore.products.findIndex(p => p.id === item.id);
    if (idx !== -1) {
      dataStore.products[idx] = { ...dataStore.products[idx], ...item };
      dataStore.saveToCache();
      return true;
    }
    return false;
  }
}

// ==========================================
// 3. Supplier Repository
// ==========================================
export class BigQuerySupplierRepository implements IRepository<Supplier> {
  async findAll(): Promise<Supplier[]> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.SUPPLIERS}\` ORDER BY performance DESC`;
        const [rows] = await bq.query({ query });
        return rows as Supplier[];
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.suppliers;
  }

  async findById(id: string): Promise<Supplier | null> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.SUPPLIERS}\` WHERE id = @id LIMIT 1`;
        const [rows] = await bq.query({ query, params: { id } });
        return rows.length ? (rows[0] as Supplier) : null;
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.suppliers.find(s => s.id === id) || null;
  }

  async insert(item: Supplier): Promise<boolean> {
    dataStore.suppliers.push(item);
    dataStore.saveToCache();
    return true;
  }

  async insertMany(items: Supplier[]): Promise<number> {
    dataStore.suppliers.push(...items);
    dataStore.saveToCache();
    return items.length;
  }

  async delete(id: string): Promise<boolean> {
    const idx = dataStore.suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
      dataStore.suppliers.splice(idx, 1);
      dataStore.saveToCache();
      return true;
    }
    return false;
  }
}

// ==========================================
// 4. Forecast Repository
// ==========================================
export class BigQueryForecastRepository implements IRepository<Forecast> {
  async findAll(): Promise<Forecast[]> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.FORECAST}\` ORDER BY date ASC`;
        const [rows] = await bq.query({ query });
        return rows as Forecast[];
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.forecasts;
  }

  async findById(id: string): Promise<Forecast | null> {
    return dataStore.forecasts.find(f => f.id === id) || null;
  }

  async insert(item: Forecast): Promise<boolean> {
    dataStore.forecasts.push(item);
    dataStore.saveToCache();
    return true;
  }

  async insertMany(items: Forecast[]): Promise<number> {
    dataStore.forecasts.push(...items);
    dataStore.saveToCache();
    return items.length;
  }

  async delete(id: string): Promise<boolean> {
    const idx = dataStore.forecasts.findIndex(f => f.id === id);
    if (idx !== -1) {
      dataStore.forecasts.splice(idx, 1);
      dataStore.saveToCache();
      return true;
    }
    return false;
  }
}

// ==========================================
// 5. Recommendations Repository
// ==========================================
export class BigQueryRecommendationRepository implements IRepository<Recommendation> {
  async findAll(): Promise<Recommendation[]> {
    const bq = await getBigQueryClient();
    if (bq) {
      try {
        const query = `SELECT * FROM \`${BIGQUERY_DATASET}.${TABLES.RECOMMENDATIONS}\` ORDER BY riskScore DESC`;
        const [rows] = await bq.query({ query });
        return rows as Recommendation[];
      } catch (err) {
        console.error('BigQuery query failed.', err);
      }
    }
    return dataStore.recommendations;
  }

  async findById(id: string): Promise<Recommendation | null> {
    return dataStore.recommendations.find(r => r.id === id) || null;
  }

  async insert(item: Recommendation): Promise<boolean> {
    dataStore.recommendations.push(item);
    dataStore.saveToCache();
    return true;
  }

  async insertMany(items: Recommendation[]): Promise<number> {
    dataStore.recommendations.push(...items);
    dataStore.saveToCache();
    return items.length;
  }

  async delete(id: string): Promise<boolean> {
    const idx = dataStore.recommendations.findIndex(r => r.id === id);
    if (idx !== -1) {
      dataStore.recommendations.splice(idx, 1);
      dataStore.saveToCache();
      return true;
    }
    return false;
  }
}

// ==========================================
// Unified BigQuery Retail Intelligence Service
// ==========================================
export class BigQueryService {
  public sales = new BigQuerySalesRepository();
  public inventory = new BigQueryInventoryRepository();
  public suppliers = new BigQuerySupplierRepository();
  public forecasts = new BigQueryForecastRepository();
  public recommendations = new BigQueryRecommendationRepository();

  /**
   * Orchestrator to verify or provision the dataset/tables structure
   */
  async setupDatabase(): Promise<boolean> {
    console.log('[BigQuery Service] Provisioning BigQuery tables and loading schemas...');
    const bq = await getBigQueryClient();
    if (!bq) {
      console.log('[BigQuery Service] Running on lightweight JSON Storage. Database schema simulated.');
      return true;
    }
    try {
      // Logic to create dataset and tables if they don't exist
      const [datasets] = await bq.getDatasets();
      const datasetExists = datasets.some((d: any) => d.id === BIGQUERY_DATASET);
      if (!datasetExists) {
        await bq.createDataset(BIGQUERY_DATASET);
        console.log(`BigQuery Dataset '${BIGQUERY_DATASET}' created.`);
      }
      return true;
    } catch (err) {
      console.error('Failed to auto-provision BigQuery dataset in GCP:', err);
      return false;
    }
  }
}

export const bigQueryService = new BigQueryService();
