/**
 * INSTANT Offer — Full-Stack Backend Server (Node.js + Express + MySQL)
 * Serves all 9 HTML pages from /public and provides REST APIs for MySQL.
 */

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Helper: Hash Password securely using SHA-256
function hashPassword(plainText) {
    return crypto.createHash('sha256').update(String(plainText)).digest('hex');
}

// Helper: Generate Random 4-Digit Unique PIN
function generateUniquePin() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve all 9 frontend HTML files placed inside 'public/' folder
app.use(express.static(__dirname));

// MySQL Database Connection Pool (Update password if needed)
const dbPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Saurabh8817@',
    database: process.env.DB_NAME || 'instant_offer_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verify MySQL Connection on Server Startup
dbPool.getConnection()
    .then(conn => {
        console.log('✅ Connected to MySQL Database: instant_offer_db');
        conn.release();
    })
    .catch(err => {
        console.error('❌ MySQL Connection Error:', err.message);
        console.error('👉 Tip: Check MySQL password in server.js and ensure database.sql has been imported.');
    });

// ============================================================================
// 1. API: Book a New Ad Campaign (Auto-generates Unique 4-Digit PIN in MySQL)
// ============================================================================
app.post('/api/campaigns', async (req, res) => {
    try {
        const { brand_name, phone, ad_medium, quantity, location_cluster, is_offer_boost, offer_headline, total_amount } = req.body;
        const campaign_code = '#CMP-' + Math.floor(100 + Math.random() * 900);
        const access_pin = generateUniquePin();
        const coupon_prefix = brand_name.replace(/[^A-Za-z]/g, '').substring(0, 4).toUpperCase() || 'INST';

        await dbPool.query(
            `INSERT INTO campaigns (campaign_code, access_pin, brand_name, phone, ad_medium, quantity, location_cluster, is_offer_boost, offer_headline, coupon_prefix, total_amount)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [campaign_code, access_pin, brand_name, phone, ad_medium, quantity, location_cluster, is_offer_boost ? 1 : 0, offer_headline || null, coupon_prefix, total_amount]
        );

        res.status(201).json({
            success: true,
            campaign_code,
            access_pin,
            message: 'Campaign booked & unique PIN generated in MySQL!'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to create campaign' });
    }
});

// Verify Campaign ID + Unique PIN for Client Dashboard Unlock
app.post('/api/campaigns/verify-pin', async (req, res) => {
    try {
        const { campaign_code, access_pin } = req.body;
        const formattedCode = campaign_code.trim().toUpperCase().startsWith('#')
            ? campaign_code.trim().toUpperCase()
            : '#' + campaign_code.trim().toUpperCase();

        const [rows] = await dbPool.query(
            'SELECT campaign_code, brand_name, ad_medium, quantity, location_cluster, is_offer_boost FROM campaigns WHERE campaign_code = ? AND access_pin = ?',
            [formattedCode, String(access_pin).trim()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid Campaign ID or Security PIN!' });
        }

        res.json({ success: true, campaign: rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Database verification failed' });
    }
});

// Get All Active Offer Campaigns (For offers.html)
app.get('/api/campaigns/offers', async (req, res) => {
    try {
        const [rows] = await dbPool.query('SELECT * FROM campaigns WHERE is_offer_boost = 1 ORDER BY created_at DESC');
        res.json({ success: true, offers: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================================================
// 2. API: Claim QR Coupon & Capture Lead (From claim.html & offers.html)
// ============================================================================
app.post('/api/coupons/claim', async (req, res) => {
    try {
        const { campaign_code, brand_name, customer_name, customer_phone, prefix, scan_source } = req.body;
        const campId = campaign_code || '#CMP-104';

        // Anti-Fraud Check: Prevent duplicate coupon for same phone & campaign
        const [existing] = await dbPool.query(
            'SELECT * FROM leads_coupons WHERE campaign_code = ? AND customer_phone = ?',
            [campId, customer_phone]
        );

        if (existing.length > 0) {
            return res.json({
                success: true,
                already_claimed: true,
                coupon: existing[0]
            });
        }

        // Generate Unique 8-char Coupon Code
        const randDigits = Math.floor(1000 + Math.random() * 9000);
        const coupon_code = `${(prefix || 'INST').toUpperCase()}-${randDigits}`;

        await dbPool.query(
            `INSERT INTO leads_coupons (campaign_code, brand_name, customer_name, customer_phone, coupon_code, scan_source, expires_at)
             VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 48 HOUR))`,
            [campId, brand_name, customer_name, customer_phone, coupon_code, scan_source || 'QR Scan']
        );

        res.status(201).json({
            success: true,
            already_claimed: false,
            coupon: { coupon_code, customer_name, customer_phone, status: 'Active' }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error generating coupon' });
    }
});

// ============================================================================
// 3. API: Merchant Coupon Verify & Redeem (From verify.html)
// ============================================================================
app.get('/api/coupons/check/:code', async (req, res) => {
    try {
        const code = req.params.code.trim().toUpperCase();
        const [rows] = await dbPool.query('SELECT * FROM leads_coupons WHERE coupon_code = ?', [code]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, status: 'INVALID', message: 'Coupon not found' });
        }

        res.json({ success: true, coupon: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/coupons/redeem/:code', async (req, res) => {
    try {
        const code = req.params.code.trim().toUpperCase();
        const [result] = await dbPool.query(
            `UPDATE leads_coupons SET status = 'Redeemed', redeemed_at = NOW() WHERE coupon_code = ? AND status = 'Active'`,
            [code]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ success: false, message: 'Coupon already redeemed or invalid' });
        }

        res.json({ success: true, message: 'Coupon locked & redeemed successfully!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================================================
// 4. API: Client Analytics & Geo-Proofs (From client-dashboard.html & admin.html)
// ============================================================================
app.get('/api/dashboard/:campaignCode', async (req, res) => {
    try {
        const campCode = decodeURIComponent(req.params.campaignCode);
        const [leads] = await dbPool.query('SELECT * FROM leads_coupons WHERE campaign_code = ? ORDER BY created_at DESC', [campCode]);
        const [proofs] = await dbPool.query('SELECT * FROM geo_proofs WHERE campaign_code = ? ORDER BY verified_at DESC', [campCode]);

        res.json({ success: true, leads, proofs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/admin/proofs', async (req, res) => {
    try {
        const { campaign_code, shop_name, units_supplied, gps_coordinates } = req.body;
        await dbPool.query(
            'INSERT INTO geo_proofs (campaign_code, shop_name, units_supplied, gps_coordinates) VALUES (?, ?, ?, ?)',
            [campaign_code, shop_name, units_supplied, gps_coordinates]
        );
        res.status(201).json({ success: true, message: 'Geo-Tagged proof saved!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Admin Overview: Fetch All Campaigns & Partner Applications
app.get('/api/admin/overview', async (req, res) => {
    try {
        const [campaigns] = await dbPool.query('SELECT * FROM campaigns ORDER BY created_at DESC');
        const [partners] = await dbPool.query('SELECT * FROM partner_applications ORDER BY created_at DESC');
        res.json({ success: true, campaigns, partners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Admin: Assign Printer & Update Campaign Status
app.put('/api/admin/campaigns/:code', async (req, res) => {
    try {
        const code = decodeURIComponent(req.params.code);
        const { assigned_printer, status } = req.body;
        await dbPool.query(
            'UPDATE campaigns SET assigned_printer = ?, status = ? WHERE campaign_code = ?',
            [assigned_printer, status, code]
        );
        res.json({ success: true, message: 'Campaign status & printer updated!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Admin: Approve Partner Application
app.put('/api/admin/partners/:code/approve', async (req, res) => {
    try {
        const code = decodeURIComponent(req.params.code);
        await dbPool.query('UPDATE partner_applications SET is_approved = 1 WHERE partner_code = ?', [code]);
        res.json({ success: true, message: 'Partner approved successfully!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============================================================================
// 5. API: Partner Onboarding & Unified Auth (From partner.html & auth.html)
// ============================================================================
app.post('/api/partners/register', async (req, res) => {
    try {
        const { role_type, owner_name, business_name, mobile, area_cluster, category_or_capability, address } = req.body;
        const partner_code = 'PRT-' + Math.floor(1000 + Math.random() * 9000);

        await dbPool.query(
            `INSERT INTO partner_applications (partner_code, role_type, owner_name, business_name, mobile, area_cluster, category_or_capability, address)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [partner_code, role_type, owner_name, business_name, mobile, area_cluster, category_or_capability, address]
        );

        res.status(201).json({ success: true, partner_code, message: 'Partner application registered!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/auth/register-or-login', async (req, res) => {
    try {
        const { mode, role, full_name, org_name, partner_type, mobile, password, area_cluster } = req.body;
        const hashedPwd = hashPassword(password);

        if (mode === 'signup') {
            const [existing] = await dbPool.query('SELECT id FROM users WHERE mobile = ?', [mobile]);
            if (existing.length > 0) {
                return res.status(400).json({ success: false, message: 'यह मोबाइल नंबर पहले से रजिस्टर्ड है! कृपया Login करें।' });
            }

            await dbPool.query(
                `INSERT INTO users (role, full_name, org_name, partner_type, mobile, password_hash, area_cluster)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [role, full_name || 'User', org_name || null, partner_type || null, mobile, hashedPwd, area_cluster || 'Bhawarkua']
            );
            return res.status(201).json({ success: true, message: 'Account & Encrypted Password saved in MySQL!' });
        } else {
            const [users] = await dbPool.query(
                'SELECT id, role, full_name, org_name, mobile, area_cluster FROM users WHERE mobile = ? AND role = ? AND password_hash = ?',
                [mobile, role, hashedPwd]
            );
            if (users.length === 0) {
                return res.status(401).json({ success: false, message: 'गलत Mobile Number, Role या Password!' });
            }
            return res.json({ success: true, user: users[0] });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Start Express Server
app.listen(PORT, () => {
    console.log(`🚀 INSTANT Offer Server running at http://localhost:${PORT}`);
});