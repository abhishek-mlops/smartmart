/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { bigQueryService } from './bigquery-service.js';
import { Product, Sale, Supplier } from '../src/types.js';
import { dataStore } from './data-store.js';

export interface SparkPipelineReport {
  jobId: string;
  filename: string;
  rowsProcessed: number;
  rowsCleaned: number;
  duplicatesRemoved: number;
  missingValuesHandled: number;
  loadedToBigQuery: boolean;
  timestamp: string;
}

export class SparkPipeline {
  /**
   * Run an ETL job simulating PySpark's DataFrame operations.
   * This is a complete, real TypeScript pipeline that parses, cleans, and loads CSV data.
   */
  static async runEtlJob(filename: string, csvContent: string): Promise<SparkPipelineReport> {
    console.log(`[Spark Pipeline] Booting Managed Spark Cluster on GCP...`);
    console.log(`[Spark Pipeline] Reading raw CSV from Google Cloud Storage: '${filename}'`);

    const lines = csvContent.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      throw new Error('CSV file is empty or missing header row.');
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const dataRows = lines.slice(1);

    const jobId = `SPARK-JOB-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    let rowsProcessed = 0;
    let rowsCleaned = 0;
    let duplicatesRemoved = 0;
    let missingValuesHandled = 0;

    // We will parse lines considering quoted fields
    const parsedRows = dataRows.map((line) => {
      // Basic quote-aware split
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim().replace(/^["']|["']$/g, ''));
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim().replace(/^["']|["']$/g, ''));
      return result;
    });

    const lowerFilename = filename.toLowerCase();

    if (lowerFilename.includes('sales')) {
      // 1. Process Sales CSV
      const cleanedSales: Sale[] = [];
      const seenIds = new Set<string>();

      for (const row of parsedRows) {
        rowsProcessed++;
        
        // Match columns
        const productId = row[headers.indexOf('productId')] || row[headers.indexOf('product_id')] || row[0];
        const date = row[headers.indexOf('date')] || row[1];
        let quantityStr = row[headers.indexOf('quantity')] || row[headers.indexOf('qty')] || row[2];
        let priceStr = row[headers.indexOf('price')] || row[3];

        // Handle missing values (Spark Coalesce/FillNa)
        if (!productId || !date) {
          missingValuesHandled++;
          continue; // Skip invalid transaction rows
        }

        if (!quantityStr) {
          quantityStr = '1';
          missingValuesHandled++;
        }
        if (!priceStr) {
          priceStr = '9.99';
          missingValuesHandled++;
        }

        // Parse and clean numbers
        const quantity = parseInt(quantityStr) || 1;
        const price = parseFloat(priceStr) || 9.99;

        // Create transaction ID (deduplicate)
        const rowId = `TX-${productId}-${date}-${quantity}`;
        if (seenIds.has(rowId)) {
          duplicatesRemoved++;
          continue; // Remove duplicates
        }
        seenIds.add(rowId);

        // Standardize product prices / financial formulas
        const product = bigQueryService.inventory.findAll().then(prods => prods.find(p => p.id === productId));
        const costPrice = 0.6 * price; // assume 60% of price is cost for margin

        const revenue = parseFloat((quantity * price).toFixed(2));
        const cost = parseFloat((quantity * costPrice).toFixed(2));
        const profit = parseFloat((revenue - cost).toFixed(2));

        cleanedSales.push({
          id: rowId,
          productId,
          date,
          quantity,
          price,
          revenue,
          cost,
          profit
        });
        rowsCleaned++;
      }

      // Load clean data into BigQuery
      if (cleanedSales.length) {
        await bigQueryService.sales.insertMany(cleanedSales);
      }

    } else if (lowerFilename.includes('inventory') || lowerFilename.includes('product')) {
      // 2. Process Inventory CSV
      const cleanedProducts: Product[] = [];
      const seenProductIds = new Set<string>();

      for (const row of parsedRows) {
        rowsProcessed++;

        const id = row[headers.indexOf('id')] || row[headers.indexOf('productId')] || row[0];
        let name = row[headers.indexOf('name')] || row[1];
        const category = row[headers.indexOf('category')] || row[2] || 'Groceries';
        let priceStr = row[headers.indexOf('price')] || row[3];
        let costStr = row[headers.indexOf('cost')] || row[4];
        let stockStr = row[headers.indexOf('currentStock')] || row[headers.indexOf('stock')] || row[5];
        let minStockStr = row[headers.indexOf('minStockLevel')] || row[headers.indexOf('min_stock')] || row[6];

        if (!id) {
          missingValuesHandled++;
          continue;
        }

        // Deduplicate
        if (seenProductIds.has(id)) {
          duplicatesRemoved++;
          continue;
        }
        seenProductIds.add(id);

        // Standardize product names (proper casing, trim whitespaces)
        if (!name) {
          name = `Standardized Product ${id}`;
          missingValuesHandled++;
        } else {
          name = name.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
        }

        // Handle missing numbers
        const price = parseFloat(priceStr) || 14.99;
        const cost = parseFloat(costStr) || (price * 0.65);
        const currentStock = parseInt(stockStr) || 0;
        const minStockLevel = parseInt(minStockStr) || 15;

        let status: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
        if (currentStock === 0) status = 'Out of Stock';
        else if (currentStock <= minStockLevel) status = 'Low Stock';

        cleanedProducts.push({
          id,
          name,
          category,
          price: parseFloat(price.toFixed(2)),
          cost: parseFloat(cost.toFixed(2)),
          currentStock,
          minStockLevel,
          status,
          expiryDays: ['Dairy', 'Bakery'].includes(category) ? 7 : 180,
          warehouse: 'Aisle ' + category.charAt(0),
          supplierId: 'SUP-100'
        });
        rowsCleaned++;
      }

      if (cleanedProducts.length) {
        await bigQueryService.inventory.insertMany(cleanedProducts);
      }

    } else if (lowerFilename.includes('supplier')) {
      // 3. Process Supplier CSV
      const cleanedSuppliers: Supplier[] = [];
      const seenSupplierIds = new Set<string>();

      for (const row of parsedRows) {
        rowsProcessed++;

        const id = row[headers.indexOf('id')] || row[0];
        let name = row[headers.indexOf('name')] || row[1];
        let perfStr = row[headers.indexOf('performance')] || row[2];
        let timeStr = row[headers.indexOf('deliveryTimeDays')] || row[3];
        let delayedStr = row[headers.indexOf('delayedOrders')] || row[4];
        let ratingStr = row[headers.indexOf('rating')] || row[5];
        const category = row[headers.indexOf('category')] || row[6] || 'Groceries';

        if (!id) {
          missingValuesHandled++;
          continue;
        }

        if (seenSupplierIds.has(id)) {
          duplicatesRemoved++;
          continue;
        }
        seenSupplierIds.add(id);

        if (!name) {
          name = `Supplier Global ${id}`;
          missingValuesHandled++;
        }

        const performance = parseInt(perfStr) || 90;
        const deliveryTimeDays = parseInt(timeStr) || 3;
        const delayedOrders = parseInt(delayedStr) || 0;
        const rating = parseFloat(ratingStr) || 4.2;

        cleanedSuppliers.push({
          id,
          name,
          performance,
          deliveryTimeDays,
          delayedOrders,
          rating,
          category
        });
        rowsCleaned++;
      }

      if (cleanedSuppliers.length) {
        await bigQueryService.suppliers.insertMany(cleanedSuppliers);
      }
    } else {
      throw new Error(`Unrecognized CSV type. Please upload 'sales.csv', 'inventory.csv', or 'supplier.csv'.`);
    }

    // Force data cache rebuild so the newly parsed rows persist
    dataStore.saveToCache();

    console.log(`[Spark Pipeline] ETL job finished successfully: ${rowsCleaned} rows loaded into BigQuery.`);
    return {
      jobId,
      filename,
      rowsProcessed,
      rowsCleaned,
      duplicatesRemoved,
      missingValuesHandled,
      loadedToBigQuery: true,
      timestamp: new Date().toISOString()
    };
  }
}
