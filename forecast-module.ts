/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { bigQueryService } from './bigquery-service.js';
import { Forecast, Product, Sale } from '../src/types.js';
import { dataStore } from './data-store.js';

export interface ForecastSummaryPoint {
  date: string;
  predictedDemand: number;
  expectedRevenue: number;
  weatherEffect: string;
  holidayActive: boolean;
}

export interface ForecastReport {
  productId: string;
  productName: string;
  currentStock: number;
  avgPastDailySales: number;
  predictedDemand7Days: number;
  predictedDemand30Days: number;
  confidenceScore: number;
  recommendedReorderQty: number;
  expectedRevenue30Days: number;
  dailyPoints: ForecastSummaryPoint[];
}

export class ForecastModule {
  /**
   * Generates a 30-day forecast report for a specific product,
   * factoring in seasonality, holidays, day of week, and weather patterns.
   */
  static async generateProductForecast(productId: string): Promise<ForecastReport | null> {
    const product = await bigQueryService.inventory.findById(productId);
    if (!product) return null;

    const sales = await bigQueryService.sales.findAll();
    const productSales = sales.filter(s => s.productId === productId);

    // Calculate historical baseline daily average
    const totalQty = productSales.reduce((acc, curr) => acc + curr.quantity, 0);
    const avgPastDailySales = totalQty > 0 ? totalQty / 365 : 2.5; // fallback baseline

    const today = new Date();
    const dailyPoints: ForecastSummaryPoint[] = [];

    // Weather simulation variables (seasonal weather impacts)
    const simulatedWeatherConditions = [
      { condition: 'Clear Skies', effect: 1.0 },
      { condition: 'Heatwave', effect: 1.25, targetCategory: 'Beverages' },
      { condition: 'Rainstorm', effect: 0.85, targetCategory: 'Bakery' },
      { condition: 'Cold Snap', effect: 1.30, targetCategory: 'Pharmacy' },
      { condition: 'Mild Autumn', effect: 1.0 }
    ];

    let predictedDemand7Days = 0;
    let predictedDemand30Days = 0;
    let expectedRevenue30Days = 0;

    // Holidays calendar (e.g. Day 10 is Memorial Day/Labor Day, Day 24 is Christmas/Thanksgiving pre-sale)
    const holidays = [4, 11, 18, 25]; // Simulated promotional holiday dates in the next 30 days

    for (let dayOffset = 1; dayOffset <= 30; dayOffset++) {
      const forecastDate = new Date(today);
      forecastDate.setDate(today.getDate() + dayOffset);
      const dateStr = forecastDate.toISOString().split('T')[0];

      // 1. Day of Week Effect (Friday/Saturday/Sunday peak for groceries, bakery)
      const dayOfWeek = forecastDate.getDay();
      let dowsFactor = 1.0;
      if ([5, 6].includes(dayOfWeek)) {
        dowsFactor = ['Groceries', 'Dairy', 'Bakery'].includes(product.category) ? 1.45 : 1.15;
      } else if (dayOfWeek === 0) {
        dowsFactor = 1.25;
      }

      // 2. Holiday Indicator (Simulated upcoming events)
      const isHoliday = holidays.includes(dayOffset);
      const holidayFactor = isHoliday ? 1.65 : 1.0;

      // 3. Seasonality (Beverages boost in summer, Pharmacy boost in winter)
      let seasonalityFactor = 1.0;
      const month = forecastDate.getMonth();
      if (product.category === 'Beverages' && [5, 6, 7].includes(month)) {
        seasonalityFactor = 1.30;
      } else if (product.category === 'Pharmacy' && [11, 0, 1].includes(month)) {
        seasonalityFactor = 1.35;
      }

      // 4. Weather Indicator (Dynamic selection based on day offset)
      const weatherIdx = (dayOffset + month) % simulatedWeatherConditions.length;
      const weather = simulatedWeatherConditions[weatherIdx];
      let weatherFactor = 1.0;
      if (weather.targetCategory === product.category) {
        weatherFactor = weather.effect;
      }

      // Vectorized forecasting product calculation
      const predictedDemand = Math.ceil(
        avgPastDailySales * dowsFactor * holidayFactor * seasonalityFactor * weatherFactor
      );

      const expectedRevenue = parseFloat((predictedDemand * product.price).toFixed(2));

      if (dayOffset <= 7) {
        predictedDemand7Days += predictedDemand;
      }
      predictedDemand30Days += predictedDemand;
      expectedRevenue30Days += expectedRevenue;

      dailyPoints.push({
        date: dateStr,
        predictedDemand,
        expectedRevenue,
        weatherEffect: `${weather.condition} (${Math.round((weatherFactor - 1) * 100)}%)`,
        holidayActive: isHoliday
      });
    }

    // Confidence score based on historical consistency (variance/standard deviation mock)
    // Less sales records -> lower confidence. High sales -> higher confidence.
    const saleRecordCount = productSales.length;
    let confidenceScore = 88; // solid baseline
    if (saleRecordCount < 100) confidenceScore = 72;
    if (saleRecordCount < 10) confidenceScore = 55;
    if (saleRecordCount > 300) confidenceScore = 94;

    // Recommended reorder quantity formula:
    // Reorder qty = 30-day forecast demand - current stock + safety buffer
    const supplier = dataStore.suppliers.find(s => s.id === product.supplierId) || dataStore.suppliers[0];
    const leadTime = supplier.deliveryTimeDays;
    const safetyBuffer = Math.ceil(avgPastDailySales * leadTime * 0.5);
    const requiredStock = predictedDemand30Days + safetyBuffer;
    
    let recommendedReorderQty = 0;
    if (product.currentStock < requiredStock) {
      recommendedReorderQty = Math.max(0, requiredStock - product.currentStock);
      // round to nearest 5 for realistic packaging order
      recommendedReorderQty = Math.ceil(recommendedReorderQty / 5) * 5;
    }

    return {
      productId,
      productName: product.name,
      currentStock: product.currentStock,
      avgPastDailySales: parseFloat(avgPastDailySales.toFixed(2)),
      predictedDemand7Days,
      predictedDemand30Days,
      confidenceScore,
      recommendedReorderQty,
      expectedRevenue30Days: parseFloat(expectedRevenue30Days.toFixed(2)),
      dailyPoints
    };
  }

  /**
   * Generates a summary of forecasts across all products
   */
  static async getRecommendationEngineList(): Promise<any[]> {
    const products = await bigQueryService.inventory.findAll();
    const recommendations: any[] = [];

    for (const prod of products.slice(0, 20)) { // limit to top 20 for speed and display density
      const report = await this.generateProductForecast(prod.id);
      if (report && report.recommendedReorderQty > 0) {
        const supplier = dataStore.suppliers.find(s => s.id === prod.supplierId) || dataStore.suppliers[0];
        const riskScore = prod.currentStock <= (report.predictedDemand7Days / 7) * supplier.deliveryTimeDays ? 'High' : 'Medium';
        
        recommendations.push({
          productId: prod.id,
          productName: prod.name,
          category: prod.category,
          currentStock: prod.currentStock,
          predictedDemand: report.predictedDemand7Days,
          recommendedQty: report.recommendedReorderQty,
          reason: `Demand forecast predicts ${report.predictedDemand30Days} units needed in next 30 days. Current stock is insufficient for supplier's ${supplier.deliveryTimeDays}-day delivery lead time.`,
          leadTimeDays: supplier.deliveryTimeDays,
          riskScore
        });
      }
    }

    return recommendations.sort((a, b) => {
      if (a.riskScore === 'High' && b.riskScore !== 'High') return -1;
      if (a.riskScore !== 'High' && b.riskScore === 'High') return 1;
      return b.recommendedQty - a.recommendedQty;
    });
  }
}
export default ForecastModule;
