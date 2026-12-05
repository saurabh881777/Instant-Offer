⚡ INSTANT Offer — Hyper-Local Print + QR Ad & Live Offer Marketplace

INSTANT Offer एक फुल-स्टैक (Full-Stack) हाइपर-लोकल विज्ञापन और लाइव ऑफर मार्केटप्लेस है। यह ब्रांड्स और लोकल व्यवसायों को रोज़मर्रा के सामानों — जैसे चाय के कप (Tea Cups), ज़ेरॉक्स कवर शीट, किराना पेपर बैग, और ऑटो रिक्शा हुड — पर डायनामिक QR कोड के साथ अपने ऑफर प्रिंट करने और रियल-टाइम ग्राहक लीड्स ट्रैक करने की सुविधा देता है।

✨ मुख्य विशेषताएं (Key Features)

🖨️ Print + Digital QR Bridge: हर फिजिकल प्रिंट (कप/बैग/शीट) पर एक डायनामिक QR कोड जो ग्राहकों को सीधे कूपन क्लेम पेज पर ले जाता है।

🎁 Live Offer Wall (offers.html): ग्राहकों के लिए इलाके और कैटेगरी के अनुसार लाइव डिस्काउंट कूपन खोजने और अनलॉक करने का प्लेटफॉर्म।

📷 In-Browser Camera QR Scanner (claim.html): मोबाइल कैमरा से सीधे कप या बैग का QR स्कैन करके 48-घंटे की वैधता वाला यूनिक कूपन कोड जनरेट करने की सुविधा।

📊 Real-Time Client Analytics (client-dashboard.html): हर कैंपेन के लिए यूनिक 4-Digit Security PIN, एरिया-वाइज स्कैन रिपोर्ट, CSV लीड एक्सपोर्ट और Geo-Tagged (GPS) वितरण फोटो प्रूफ।

🏪 Anti-Fraud Merchant Terminal (verify.html): दुकानदारों के लिए कूपन कोड वेरिफाई और लॉक करने का सुरक्षित पोर्टल ताकि एक कूपन दोबारा इस्तेमाल न हो सके।

🤝 Partner & Printer Onboarding (partner.html): चाय की दुकानों, ठेलों, ऑटो चालकों और प्रिंटिंग प्रेस पार्टनर्स के लिए ऑनलाइन रजिस्ट्रेशन व बचत कैलकुलेटर।

👑 Founder Super Admin HQ (admin.html): कैंपेन अप्रूवल, प्रिंटिंग प्रेस असाइनमेंट, पार्टनर वेरिफिकेशन और GPS प्रूफ अपलोड करने का प्राइवेट एडमिन पैनल।

🌐 Bilingual & Dual Theme: सभी पेजों पर Hinglish / English भाषा स्विचर और Dark / Light Mode सपोर्ट।

🗂️ प्रोजेक्ट स्ट्रक्चर (Project Architecture)

instant-offer/
├── index.html             # Page 01: Home, Ad Space Catalog & Live Price Calculator
├── offers.html            # Page 02: Live Offer Wall & Coupon Claim Marketplace
├── claim.html             # Page 03: Mobile Camera QR Scanner & Coupon Generator
├── client-dashboard.html  # Page 04: PIN-Protected Advertiser ROI & Leads Portal
├── verify.html            # Page 05: Store Cashier Coupon Verification Terminal
├── partner.html           # Page 06: Shopkeeper, Auto & Printing Press Onboarding
├── admin.html             # Page 07: Private Founder Super Admin Control Panel
├── auth.html              # Page 08: Unified Login & Signup (Brand, Partner, Customer)
├── pitch.html             # Page 09: B2B Media Kit, Rate Card & Comparison Deck
├── server.js              # Node.js + Express REST API Backend Server
├── database.sql           # MySQL Database Schema & Sample Seed Data
├── package.json           # Node.js Dependencies (express, mysql2, cors)
└── README.md              # Project Documentation


🛠️ उपयोग की गई तकनीकें (Tech Stack)

Frontend: HTML5, Tailwind CSS, Vanilla JavaScript (ES6+), html5-qrcode

Backend: Node.js, Express.js, Crypto (SHA-256 Password Hashing)

Database: MySQL (mysql2 Connection Pool)

🚀 लोकल कंप्यूटर पर चलाने का तरीका (Local Setup Guide)

1. MySQL Database सेटअप करें

MySQL Workbench या phpMyAdmin खोलें।

database.sql फाइल का पूरा कोड चलाएं — इससे instant_offer_db डेटाबेस और सभी 5 टेबल (users, campaigns, leads_coupons, geo_proofs, partner_applications) बन जाएंगी।

2. Backend कॉन्फ़िगर करें

server.js खोलें और अपने MySQL पासवर्ड के अनुसार लाइन 39 अपडेट करें:

password: process.env.DB_PASSWORD || 'आपका_MySQL_पासवर्ड',


3. पैकेज इंस्टॉल करें और सर्वर चालू करें

npm install
node server.js


सर्वर चालू होने के बाद ब्राउज़र में http://localhost:3000 खोलें।

🔐 डेमो एक्सेस क्रेडेंशियल्स (Testing Credentials)

Client Dashboard (client-dashboard.html): Campaign ID: #CMP-104 | PIN: 4829 (या नया ऑर्डर बुक करके अपना यूनिक PIN प्राप्त करें)

Merchant Verify Portal (verify.html): Store PIN: 2005 | Sample Valid Code: CHAI-4810

Founder Admin Panel (admin.html): Master PIN: 2005

📄 License

© 2026 INSTANT Offer Technologies. Built for Hyper-Local Print & Digital Marketing.
