-- ============================================================================
-- INSTANT Offer — Complete MySQL Database Schema
-- Run this script in phpMyAdmin or MySQL Workbench to create all tables
-- ============================================================================

CREATE DATABASE IF NOT EXISTS instant_offer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE instant_offer_db;

-- 1. Users Table (Brands, Partners, Customers)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role ENUM('brand', 'partner', 'customer') NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    org_name VARCHAR(150) DEFAULT NULL,
    partner_type VARCHAR(50) DEFAULT NULL,
    mobile VARCHAR(15) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    area_cluster VARCHAR(100) DEFAULT 'Bhawarkua',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Ad Campaigns & Orders Table
CREATE TABLE IF NOT EXISTS campaigns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campaign_code VARCHAR(20) NOT NULL UNIQUE,
    access_pin VARCHAR(10) NOT NULL,
    brand_name VARCHAR(150) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    ad_medium VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    location_cluster VARCHAR(100) NOT NULL,
    is_offer_boost TINYINT(1) DEFAULT 0,
    offer_headline VARCHAR(255) DEFAULT NULL,
    coupon_prefix VARCHAR(10) DEFAULT 'IND',
    total_amount DECIMAL(10, 2) NOT NULL,
    assigned_printer VARCHAR(100) DEFAULT 'Not Assigned',
    status ENUM('Pending Print', 'Printing', 'Distributing', 'Live', 'Completed') DEFAULT 'Pending Print',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Customer Leads & Unique Coupons Table
CREATE TABLE IF NOT EXISTS leads_coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campaign_code VARCHAR(20) NOT NULL,
    brand_name VARCHAR(150) NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(15) NOT NULL,
    coupon_code VARCHAR(25) NOT NULL UNIQUE,
    scan_source VARCHAR(100) DEFAULT 'Direct Web / QR',
    status ENUM('Active', 'Redeemed', 'Expired') DEFAULT 'Active',
    redeemed_at TIMESTAMP NULL DEFAULT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_phone_per_campaign (campaign_code, customer_phone)
);

-- 4. Geo-Tagged Photo Proofs Table
CREATE TABLE IF NOT EXISTS geo_proofs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campaign_code VARCHAR(20) NOT NULL,
    shop_name VARCHAR(150) NOT NULL,
    units_supplied INT NOT NULL,
    gps_coordinates VARCHAR(100) NOT NULL,
    photo_url VARCHAR(255) DEFAULT NULL,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Vendor & Partner Applications Table
CREATE TABLE IF NOT EXISTS partner_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    partner_code VARCHAR(20) NOT NULL UNIQUE,
    role_type ENUM('distributor', 'printer') NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    business_name VARCHAR(150) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    area_cluster VARCHAR(100) NOT NULL,
    category_or_capability VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    is_approved TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Seed Initial Sample Data for Testing (Each campaign has its own unique PIN)
-- ============================================================================
INSERT IGNORE INTO campaigns (campaign_code, access_pin, brand_name, phone, ad_medium, quantity, location_cluster, is_offer_boost, offer_headline, coupon_prefix, total_amount, assigned_printer, status)
VALUES 
('#CMP-104', '4829', 'Chai & Code Cafe', '9826041290', 'tea_cup', 10000, 'Bhawarkua', 1, 'FLAT ₹100 OFF on Coffee + Sandwich!', 'CHAI', 10625.00, 'Shreeji Cup Mfg', 'Live'),
('#CMP-109', '7391', 'Apex IAS Academy', '9755188231', 'xerox_sheet', 15000, 'Vijay Nagar', 1, '3 Days Free Demo + ₹1,500 Scholarship!', 'APEX', 13125.00, 'Mahakal Offset Press', 'Distributing');

INSERT IGNORE INTO leads_coupons (campaign_code, brand_name, customer_name, customer_phone, coupon_code, scan_source, status, expires_at)
VALUES
('#CMP-104', 'Chai & Code Cafe', 'Priya Patidar', '9755188231', 'CHAI-4810', '☕ Tea Cup #BHK-112', 'Active', DATE_ADD(NOW(), INTERVAL 48 HOUR)),
('#CMP-104', 'Chai & Code Cafe', 'Ankit Verma', '9826041290', 'CHAI-7392', '☕ Tea Cup #BHK-104', 'Redeemed', DATE_ADD(NOW(), INTERVAL 48 HOUR));