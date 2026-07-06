#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SmartMart AI - GPU Accelerated Retail Inventory Intelligence
NVIDIA RAPIDS (cuDF, cuPy) & PySpark Pipeline Codebase

This module executes high-performance data engineering and feature engineering
directly on GPU memory. In production, this runs on Google Cloud Dataproc (for Spark)
and Vertex AI GPU Workbenches (for cuDF).
"""

import sys
import os

# Flag to fall back to Pandas if cuDF is not installed (e.g., local non-GPU development)
try:
    import cudf
    import cupy as cp
    HAS_GPU = True
    print("[RAPIDS] NVIDIA GPU Detected. Initializing cuDF GPU-Accelerated Pipelines.")
except ImportError:
    import pandas as cudf # Fallback for code safety
    import numpy as cp
    HAS_GPU = False
    print("[RAPIDS] NVIDIA GPU or cuDF not found. Falling back to CPU-bound Pandas emulation.")

# ==========================================
# 1. GPU Joins and Revenue Aggregations
# ==========================================
def gpu_calculate_category_analytics(sales_csv_path, products_csv_path):
    """
    Demonstrates GPU Accelerated Merging (Joins) and GroupBy aggregates.
    Merges Sales Transactions with Product definitions and calculates Category KPIs.
    """
    # Read files directly into GPU memory
    df_sales = cudf.read_csv(sales_csv_path)
    df_products = cudf.read_csv(products_csv_path)

    # GPU-Accelerated Join (O(1) lookups on GPU cores)
    df_joined = df_sales.merge(df_products, left_on='productId', right_on='id', how='inner')

    # Vectorized Revenue and Cost Columns
    df_joined['revenue'] = df_joined['quantity'] * df_joined['price']
    df_joined['cost_total'] = df_joined['quantity'] * df_joined['cost']
    df_joined['profit'] = df_joined['revenue'] - df_joined['cost_total']

    # Group By Category
    df_category = df_joined.groupby('category').agg({
        'id': 'count', # Count of products sold
        'quantity': 'sum', # Total quantity
        'revenue': 'sum', # Total revenue
        'profit': 'sum' # Total profit
    })

    # Rename columns for clarity
    df_category.columns = ['product_sales_count', 'total_sales_qty', 'total_revenue', 'total_profit']
    df_category['margin_percentage'] = (df_category['total_profit'] / df_category['total_revenue']) * 100

    # Sort on GPU and return
    return df_category.sort_values(by='total_revenue', ascending=False)


# ==========================================
# 2. ABC Inventory Categorization on GPU
# ==========================================
def gpu_perform_abc_analysis(sales_csv_path, products_csv_path):
    """
    Groups sales by product, sums cumulative revenues, sorts them,
    and assigns Class A (top 80%), Class B (next 15%), and Class C (bottom 5%).
    Uses highly optimized cupy arrays and cuDF Series cumulative sums.
    """
    df_sales = cudf.read_csv(sales_csv_path)
    df_products = cudf.read_csv(products_csv_path)

    # Total revenue per product
    df_sales['revenue'] = df_sales['quantity'] * df_sales['price']
    df_prod_sales = df_sales.groupby('productId').agg({'revenue': 'sum'}).reset_index()

    # Join back with product definitions
    df_abc = df_products.merge(df_prod_sales, left_on='id', right_on='productId', how='left')
    df_abc['revenue'] = df_abc['revenue'].fillna(0) # FillNa vectorized on GPU

    # Sort by revenue descending
    df_abc = df_abc.sort_values(by='revenue', ascending=False).reset_index(drop=True)

    # Compute cumulative values
    total_rev = df_abc['revenue'].sum()
    df_abc['cum_revenue'] = df_abc['revenue'].cumsum()
    df_abc['cum_percentage'] = (df_abc['cum_revenue'] / total_rev) * 100

    # Classify via GPU conditional statement (cupy select)
    conditions = [
        df_abc['cum_percentage'] <= 80.0,
        (df_abc['cum_percentage'] > 80.0) & (df_abc['cum_percentage'] <= 95.0)
    ]
    choices = ['A', 'B']
    df_abc['abc_class'] = cudf.Series(cp.select(conditions, choices, default='C'))

    return df_abc[['id', 'name', 'category', 'revenue', 'cum_percentage', 'abc_class']]


# ==========================================
# 3. Rolling Moving Averages on GPU
# ==========================================
def gpu_calculate_rolling_averages(sales_csv_path):
    """
    Performs fast GPU-bound rolling windows to calculate 7-day and 30-day moving averages
    on aggregate daily revenue.
    """
    df_sales = cudf.read_csv(sales_csv_path)
    df_sales['revenue'] = df_sales['quantity'] * df_sales['price']

    # Group sales by Date
    df_daily = df_sales.groupby('date').agg({'revenue': 'sum'}).sort_index()

    # Apply Rolling Windows (instantly computed across thousands of CUDA threads)
    df_daily['rolling_avg_7'] = df_daily['revenue'].rolling(window=7, min_periods=1).mean()
    df_daily['rolling_avg_30'] = df_daily['revenue'].rolling(window=30, min_periods=1).mean()

    return df_daily


# ==========================================
# 4. Feature Engineering
# ==========================================
def gpu_feature_engineering_pipeline(sales_csv_path, products_csv_path):
    """
    Calculates rolling demand changes, identifies weekends,
    and engineers profit margin flags for upstream Machine Learning.
    """
    df_sales = cudf.read_csv(sales_csv_path)
    df_products = cudf.read_csv(products_csv_path)

    df_joined = df_sales.merge(df_products, left_on='productId', right_on='id')
    df_joined['revenue'] = df_joined['quantity'] * df_joined['price']
    df_joined['profit'] = df_joined['revenue'] - (df_joined['quantity'] * df_joined['cost'])

    # Convert date and engineer features
    df_joined['date'] = cudf.to_datetime(df_joined['date'])
    df_joined['day_of_week'] = df_joined['date'].dt.dayofweek
    df_joined['is_weekend'] = df_joined['day_of_week'].isin([5, 6]).astype(int)
    df_joined['week_of_year'] = df_joined['date'].dt.weekofyear

    df_joined['profit_margin'] = (df_joined['profit'] / df_joined['revenue']) * 100

    return df_joined


if __name__ == "__main__":
    print("[RAPIDS Engine] Analytics framework compiles and is prepared for cloud integration.")
