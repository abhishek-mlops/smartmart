export interface User {
  id: string;
  username: string;
  role: 'Admin' | 'Store Manager';
  fullName: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  currentStock: number;
  minStockLevel: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  expiryDays: number; // days until expiry
  warehouse: string;
  supplierId: string;
}

export interface Sale {
  id: string;
  productId: string;
  date: string; // YYYY-MM-DD
  quantity: number;
  price: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface Supplier {
  id: string;
  name: string;
  performance: number; // 0-100 score
  deliveryTimeDays: number; // average lead time
  delayedOrders: number; // count of delayed orders
  rating: number; // 1-5 stars
  category: string;
}

export interface Forecast {
  id: string;
  productId: string;
  date: string; // YYYY-MM-DD
  predictedDemand: number;
  confidence: number; // 0-100 percentage
  expectedRevenue: number;
  recommendedReorderQty: number;
}

export interface Recommendation {
  id: string;
  productId: string;
  productName: string;
  currentStock: number;
  predictedDemand: number;
  recommendedQty: number;
  reason: string;
  leadTimeDays: number;
  riskScore: 'Low' | 'Medium' | 'High';
}

export interface Alert {
  id: string;
  type: 'Low Stock' | 'Out of Stock' | 'Expiring Products' | 'High Demand' | 'Late Supplier' | 'Revenue Drop';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
  date: string;
}

export interface DashboardSummary {
  todayRevenue: number;
  inventoryValue: number;
  lowStockProducts: number;
  predictedRevenue: number;
  productsExpiringSoon: number;
  stockoutRisk: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface CategoryStats {
  category: string;
  totalRevenue: number;
  totalProfit: number;
  avgMargin: number;
  abcClass: 'A' | 'B' | 'C';
}

export interface RollingAveragePoint {
  date: string;
  revenue: number;
  rollingAvg7: number;
  rollingAvg30: number;
}

export interface SlideContent {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  bulletPoints?: string[];
  cards?: {
    title: string;
    description: string;
    icon?: string;
    meta?: string;
  }[];
  processSteps?: {
    step: string;
    title: string;
    description: string;
  }[];
  testStatus?: {
    app: string;
    status: 'Pass' | 'Fail';
    badge: string;
  }[];
  aboutItems?: {
    label: string;
    value: string;
  }[];
  customHTML?: string;
  presenterNotes: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

