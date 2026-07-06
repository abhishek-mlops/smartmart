import fs from 'fs';
import path from 'path';
import { Product, Sale, Supplier, Forecast, Recommendation, Alert, User } from '../src/types.js';

// Cache file path
const CACHE_FILE = path.join(process.cwd(), 'data_cache.json');

export class DataStore {
  public suppliers: Supplier[] = [];
  public products: Product[] = [];
  public sales: Sale[] = [];
  public forecasts: Forecast[] = [];
  public recommendations: Recommendation[] = [];
  public alerts: Alert[] = [];
  public users: User[] = [
    { id: '1', username: 'admin', role: 'Admin', fullName: 'Sarah Jenkins (Director)' },
    { id: '2', username: 'manager', role: 'Store Manager', fullName: 'Marcus Vance (Inventory Manager)' }
  ];

  constructor() {
    this.loadOrGenerate();
  }

  private loadOrGenerate() {
    if (fs.existsSync(CACHE_FILE)) {
      try {
        console.log('Loading SmartMart AI data from cache...');
        const cached = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
        this.suppliers = cached.suppliers || [];
        this.products = cached.products || [];
        this.sales = cached.sales || [];
        this.forecasts = cached.forecasts || [];
        this.recommendations = cached.recommendations || [];
        this.alerts = cached.alerts || [];
        console.log(`Successfully loaded cached data: ${this.products.length} products, ${this.sales.length} sales rows.`);
        return;
      } catch (err) {
        console.error('Failed to read cache file, re-generating data...', err);
      }
    }

    console.log('Generating realistic retail dataset (100 products, 365 days of sales)...');
    this.generateData();
    this.saveToCache();
  }

  public saveToCache() {
    try {
      fs.writeFileSync(CACHE_FILE, JSON.stringify({
        suppliers: this.suppliers,
        products: this.products,
        sales: this.sales,
        forecasts: this.forecasts,
        recommendations: this.recommendations,
        alerts: this.alerts
      }, null, 2), 'utf-8');
      console.log('SmartMart AI data saved to cache.');
    } catch (err) {
      console.error('Failed to write data to cache file:', err);
    }
  }

  private generateData() {
    // 1. Generate 10 Suppliers
    const supplierNames = [
      'Fresh Farms Agricultural Co.',
      'Global Pharma Logistics',
      'Acme Consumer Goods Wholesale',
      'BioMeds Healthcare Inc.',
      'Apex Beverages Distributing',
      'Elite Bakeries & Grains',
      'Organic Harvest Co-op',
      'Nova Personal Care Brands',
      'Metro Dairy Suppliers',
      'Pacific Seafood & Meats'
    ];

    const categories = ['Groceries', 'Pharmacy', 'Groceries', 'Pharmacy', 'Beverages', 'Bakery', 'Groceries', 'Personal Care', 'Dairy', 'Groceries'];

    this.suppliers = supplierNames.map((name, i) => {
      const rating = parseFloat((3.5 + Math.random() * 1.5).toFixed(1));
      const performance = Math.round(70 + Math.random() * 28);
      const deliveryTimeDays = Math.round(1 + Math.random() * 6);
      const delayedOrders = Math.round(Math.random() * 12);
      return {
        id: `SUP-${100 + i}`,
        name,
        performance,
        deliveryTimeDays,
        delayedOrders,
        rating,
        category: categories[i]
      };
    });

    // 2. Generate 100 Products across categories
    const categoriesList = ['Groceries', 'Dairy', 'Beverages', 'Pharmacy', 'Personal Care', 'Bakery'];
    const productTemplates: { [key: string]: string[] } = {
      'Groceries': ['Organic Quinoa', 'Gluten-Free Oats', 'Brown Basmati Rice', 'Extra Virgin Olive Oil', 'Pink Himalayan Salt', 'Organic Chia Seeds', 'Hickory Smoked Honey', 'Avocado Oil Spray', 'Whole Grain Penne', 'Premium Marinara Sauce', 'Canned Garbanzo Beans', 'Raw Unfiltered Honey', 'Coconut Flour', 'Maple Syrup Grade A', 'Roasted Almond Butter', 'Dijon Stoneground Mustard', 'White Truffle Oil', 'Gourmet Red Wine Vinegar'],
      'Dairy': ['Whole Grass-Fed Milk', 'Organic Greek Yogurt', 'Salted Creamery Butter', 'Sharp Cheddar Cheese Block', 'Almond Milk Unsweetened', 'Probiotic Kefir Drink', 'Heavy Whipping Cream', 'Sour Cream Cultured', 'Low-Fat Cottage Cheese', 'Grated Parmesan Tub', 'Provolone Cheese Slices', 'Mozzarella Fresh Ball', 'Organic Eggnog Season', 'Cage-Free Large Brown Eggs'],
      'Beverages': ['Premium Cold Brew Coffee', 'Sparkling Spring Water', 'Matcha Green Tea Powder', 'Diet Cola Zero', 'Natural Apple Cider', 'Probiotic Kombucha Ginger', 'Coconut Water Pure', 'English Breakfast Tea Bags', 'Artesian Mineral Water', 'Pomegranate Blueberry Juice', 'Elderberry Immune Shot', 'Ginger Beer Craft', 'Tomato Juice Zesty', 'Chai Latte Concentrate'],
      'Pharmacy': ['Ibuprofen 200mg Tablets', 'Paracetamol 500mg Caplets', 'Multivitamin Daily Formula', 'Allergy Relief Tablets', 'Cough Syrup Menthol', 'Vitamin C Zinc Gummies', 'Melatonin 5mg Sleep Aid', 'Digestive Enzyme Capsules', 'Antiseptic Throat Lozenges', 'First Aid Hydrocortisone', 'Daily Fiber Powder', 'Fish Oil Omega-3 Softgels', 'Echinacea Immunity Drops', 'Saline Nasal Spray'],
      'Personal Care': ['Foaming Tea Tree Handwash', 'Moisturizing Aloe Lotion', 'Charcoal Whitening Toothpaste', 'Sulfate-Free Tea Tree Shampoo', 'Eucalyptus Mint Body Wash', 'Hand Sanitizer Gel 70%', 'Bamboo Charcoal Face Mask', 'Hydrating Hyaluronic Serum', 'Organic Shea Butter Cream', 'Biodegradable Face Wipes', 'Natural Deodorant Stick', 'Argan Hair Therapy Oil'],
      'Bakery': ['Sourdough Loaf Sliced', 'Spelt Wheat Loaf', 'All-Butter Croissants', 'Blueberry Bran Muffins', 'Gluten-Free Chocolate Cookies', 'Brioche Burger Buns', 'Cinnamon Raisin Bagels', 'French Baguette Crisp', 'Multigrain Artisan Bread', 'Fudge Brownie Squares', 'Pecan Danish Pastry', 'Oatmeal Raisin Scones', 'Gluten-Free Banana Bread', 'Plain NY Style Bagels']
    };

    // Keep warehouse names
    const warehouses = ['Aisle A-West', 'Aisle B-North', 'Refrigerated Zone 1', 'Refrigerated Zone 2', 'Secure Cabinet A', 'Bakery Counter', 'Aisle C-East'];

    let productCount = 0;
    while (productCount < 100) {
      const category = categoriesList[productCount % categoriesList.length];
      const templates = productTemplates[category];
      const baseName = templates[Math.floor(Math.random() * templates.length)];
      const sizeModifier = ['(16oz)', '(32oz)', '(100ct)', '(500mg)', '(12-pack)', '(Single)', '(250g)'][Math.floor(Math.random() * 7)];
      const name = `${baseName} ${sizeModifier}`;

      // Prevent duplicate names
      if (this.products.some(p => p.name === name)) {
        continue;
      }

      // Financials
      const cost = parseFloat((1.5 + Math.random() * 25).toFixed(2));
      const markup = 1.25 + Math.random() * 0.75; // 25% to 100% markup
      const price = parseFloat((cost * markup).toFixed(2));

      // Stock levels
      const currentStock = Math.round(5 + Math.random() * 200);
      const minStockLevel = Math.round(15 + Math.random() * 50);

      let status: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
      if (currentStock === 0) status = 'Out of Stock';
      else if (currentStock <= minStockLevel) status = 'Low Stock';

      // Assign appropriate supplier
      const matchingSuppliers = this.suppliers.filter(s => s.category === category || s.category === 'Groceries');
      const supplier = matchingSuppliers[Math.floor(Math.random() * matchingSuppliers.length)] || this.suppliers[0];

      // Expiry info
      const isPerishable = ['Dairy', 'Bakery'].includes(category);
      const expiryDays = isPerishable ? Math.round(2 + Math.random() * 15) : Math.round(60 + Math.random() * 300);

      // Warehouse mapping
      let warehouse = warehouses[0];
      if (category === 'Dairy') warehouse = warehouses[2];
      else if (category === 'Bakery') warehouse = warehouses[5];
      else if (category === 'Pharmacy') warehouse = warehouses[4];
      else if (category === 'Beverages') warehouse = warehouses[3];
      else if (productCount % 3 === 0) warehouse = warehouses[1];
      else warehouse = warehouses[6];

      this.products.push({
        id: `PROD-${1000 + productCount}`,
        name,
        category,
        price,
        cost,
        currentStock,
        minStockLevel,
        status,
        expiryDays,
        warehouse,
        supplierId: supplier.id
      });

      productCount++;
    }

    // 3. Generate 365 Days of Daily Sales Records
    // Let's go back 365 days from today
    const salesHistoryDays = 365;
    const today = new Date();
    
    console.log('Generating sales records for 365 days...');

    this.products.forEach((product) => {
      // Establish baseline average daily sales for this product (e.g. 2 to 15 items per day)
      const baseDailyQty = 1 + Math.random() * 8;

      for (let dayOffset = salesHistoryDays; dayOffset >= 1; dayOffset--) {
        const saleDate = new Date(today);
        saleDate.setDate(today.getDate() - dayOffset);
        const dateStr = saleDate.toISOString().split('T')[0];

        // Seasonality & effects:
        // Day of week: weekends (Friday=5, Saturday=6, Sunday=0) have higher grocery sales
        const dayOfWeek = saleDate.getDay();
        let multiplier = 1.0;
        if (dayOfWeek === 5 || dayOfWeek === 6) multiplier *= 1.45; // weekend surge
        if (dayOfWeek === 0) multiplier *= 1.25;

        // Seasonality (Summer / Winter peaks)
        const month = saleDate.getMonth();
        if (product.category === 'Beverages' && [5, 6, 7].includes(month)) {
          multiplier *= 1.35; // summer beverage boost
        }
        if (product.category === 'Pharmacy' && [11, 0, 1].includes(month)) {
          multiplier *= 1.40; // winter pharmacy boost (cold/flu season)
        }

        // Random shock
        const randomFactor = 0.7 + Math.random() * 0.6;
        const finalQty = Math.round(baseDailyQty * multiplier * randomFactor);

        if (finalQty > 0) {
          const revenue = parseFloat((finalQty * product.price).toFixed(2));
          const cost = parseFloat((finalQty * product.cost).toFixed(2));
          const profit = parseFloat((revenue - cost).toFixed(2));

          this.sales.push({
            id: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
            productId: product.id,
            date: dateStr,
            quantity: finalQty,
            price: product.price,
            revenue,
            cost,
            profit
          });
        }
      }
    });

    // 4. Generate Demand Forecasts (Next 30 Days)
    console.log('Generating future demand forecasts (Next 30 days)...');
    this.products.forEach((product) => {
      // Baseline average daily sales
      const productSales = this.sales.filter(s => s.productId === product.id);
      const totalPastQty = productSales.reduce((acc, curr) => acc + curr.quantity, 0);
      const avgPastQty = totalPastQty / 365;

      for (let dayOffset = 1; dayOffset <= 30; dayOffset++) {
        const forecastDate = new Date(today);
        forecastDate.setDate(today.getDate() + dayOffset);
        const dateStr = forecastDate.toISOString().split('T')[0];

        // Next 30 days forecast trends:
        // Let's add a slight growth factor (1.05) or seasonal adjustment
        const dayOfWeek = forecastDate.getDay();
        let multiplier = 1.05;
        if (dayOfWeek === 5 || dayOfWeek === 6) multiplier *= 1.4; // weekend peak
        
        // Holiday boost for baking/groceries
        if (dayOffset === 10) multiplier *= 1.6; // simulated upcoming holiday

        const predictedDemand = Math.round(avgPastQty * multiplier * (0.9 + Math.random() * 0.2));
        const confidence = Math.round(75 + Math.random() * 20); // 75% to 95%
        const expectedRevenue = parseFloat((predictedDemand * product.price).toFixed(2));
        
        // If stock is below a certain safety range, recommend reordering
        const leadTime = this.suppliers.find(s => s.id === product.supplierId)?.deliveryTimeDays || 3;
        const safetyStock = Math.ceil(avgPastQty * leadTime * 1.5);
        let recommendedReorderQty = 0;
        if (product.currentStock < safetyStock) {
          recommendedReorderQty = Math.ceil(avgPastQty * 14); // 2-week supply reorder
        }

        this.forecasts.push({
          id: `FC-${product.id}-${dayOffset}`,
          productId: product.id,
          date: dateStr,
          predictedDemand,
          confidence,
          expectedRevenue,
          recommendedReorderQty
        });
      }
    });

    // 5. Generate Recommendations
    console.log('Generating active recommendations...');
    this.products.forEach((product) => {
      const supplier = this.suppliers.find(s => s.id === product.supplierId) || this.suppliers[0];
      const leadTime = supplier.deliveryTimeDays;
      
      // Calculate 7-day future predicted demand
      const productForecasts = this.forecasts.filter(f => f.productId === product.id).slice(0, 7);
      const predicted7DayDemand = productForecasts.reduce((acc, curr) => acc + curr.predictedDemand, 0);

      // Reorder trigger: current stock <= predicted demand over lead time + buffer
      const leadTimeDemand = Math.ceil((predicted7DayDemand / 7) * leadTime);
      const safetyStockBuffer = Math.ceil(leadTimeDemand * 0.5);
      const reorderPoint = leadTimeDemand + safetyStockBuffer;

      if (product.currentStock <= reorderPoint || product.currentStock <= product.minStockLevel) {
        const reorderQty = Math.ceil((predicted7DayDemand / 7) * 21); // reorder a 21-day supply
        const riskScore = product.currentStock <= leadTimeDemand ? 'High' : (product.currentStock <= reorderPoint ? 'Medium' : 'Low');

        let reason = `Current stock (${product.currentStock}) is below the required safety stock (${reorderPoint}) based on lead time of ${leadTime} days.`;
        if (riskScore === 'High') {
          reason = `CRITICAL: Stock will run out before supplier '${supplier.name}' delivers. Lead time: ${leadTime} days. Projected demand: ${leadTimeDemand} units.`;
        }

        this.recommendations.push({
          id: `REC-${product.id}`,
          productId: product.id,
          productName: product.name,
          currentStock: product.currentStock,
          predictedDemand: Math.round(predicted7DayDemand),
          recommendedQty: reorderQty,
          reason,
          leadTimeDays: leadTime,
          riskScore
        });
      }
    });

    // 6. Generate Alerts
    console.log('Generating system alerts...');
    const alertList: Alert[] = [];
    
    // Out of Stock Alerts
    const outOfStock = this.products.filter(p => p.currentStock === 0);
    outOfStock.forEach(p => {
      alertList.push({
        id: `ALT-OOS-${p.id}`,
        type: 'Out of Stock',
        title: `Product Out of Stock: ${p.name}`,
        message: `Product '${p.name}' is fully stocked out. Zero remaining in warehouse '${p.warehouse}'. Customer orders are blocking.`,
        severity: 'error',
        date: new Date().toISOString()
      });
    });

    // Low Stock Alerts (Severe ones)
    const lowStock = this.products.filter(p => p.currentStock > 0 && p.currentStock <= p.minStockLevel * 0.5);
    lowStock.slice(0, 5).forEach(p => {
      alertList.push({
        id: `ALT-LOW-${p.id}`,
        type: 'Low Stock',
        title: `Critical Low Stock: ${p.name}`,
        message: `Product '${p.name}' is at ${p.currentStock} units, which is 50% below its minimum required threshold (${p.minStockLevel}).`,
        severity: 'warning',
        date: new Date().toISOString()
      });
    });

    // Expiring Products
    const expiring = this.products.filter(p => p.expiryDays <= 5);
    expiring.slice(0, 4).forEach(p => {
      alertList.push({
        id: `ALT-EXP-${p.id}`,
        type: 'Expiring Products',
        title: `Impending Expiry: ${p.name}`,
        message: `Batch of '${p.name}' in '${p.warehouse}' expires in ${p.expiryDays} days. Immediate markdowns or disposal required.`,
        severity: 'warning',
        date: new Date().toISOString()
      });
    });

    // Supplier delay risk
    const lazySuppliers = this.suppliers.filter(s => s.performance < 75);
    lazySuppliers.forEach(s => {
      alertList.push({
        id: `ALT-SUP-${s.id}`,
        type: 'Late Supplier',
        title: `Supplier Delivery Risk: ${s.name}`,
        message: `Supplier performance score dropped to ${s.performance}% with ${s.delayedOrders} recent late deliveries. Hold upcoming purchase orders.`,
        severity: 'info',
        date: new Date().toISOString()
      });
    });

    // Sudden high demand alert
    const highDemandProds = this.products.filter(p => p.category === 'Beverages').slice(0, 2);
    highDemandProds.forEach(p => {
      alertList.push({
        id: `ALT-HD-${p.id}`,
        type: 'High Demand',
        title: `Unusual Surge: ${p.name}`,
        message: `Daily sales rate of '${p.name}' rose 35% above the 30-day moving average. Social media or summer seasonality active.`,
        severity: 'info',
        date: new Date().toISOString()
      });
    });

    // Revenue drop alert
    alertList.push({
      id: `ALT-REV-DROP`,
      type: 'Revenue Drop',
      title: 'Weekly Category Revenue Deficit',
      message: 'Dairy category weekly sales underperformed predictions by 12.4% due to cheese stockouts.',
      severity: 'warning',
      date: new Date().toISOString()
    });

    this.alerts = alertList;
  }
}
export const dataStore = new DataStore();
export default dataStore;
