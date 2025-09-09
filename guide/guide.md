# XSS Lab E-commerce - Comprehensive Learning Environment

## 🎯 Lab Overview
Lab e-commerce modern dengan Next.js yang mengandung berbagai jenis DOM XSS dan postMessage vulnerabilities yang mencerminkan real-world scenarios di bug bounty targets.

## 📁 Project Structure

```
xss-lab-ecommerce/
├── package.json
├── next.config.js
├── GUIDE.md
├── pages/
│   ├── _app.js                 # Main app wrapper
│   ├── index.js               # Landing page
│   ├── auth/
│   │   ├── login.js           # Login page - DOM XSS via URL params
│   │   ├── register.js        # Register page - Location.hash vulnerability
│   │   └── oauth.js           # OAuth callback - postMessage vuln
│   ├── products/
│   │   ├── index.js           # Product listing - Search XSS
│   │   └── [id].js            # Product detail - iframe.src vuln
│   ├── cart/
│   │   └── index.js           # Shopping cart - localStorage XSS
│   ├── checkout/
│   │   ├── index.js           # Checkout page - postMessage validation bypass
│   │   ├── payment.js         # Payment form - window.location vuln
│   │   └── confirm.js         # Payment confirmation - CSRF token extraction
│   └── user/
│       ├── orders.js          # Order history - JWT extraction
│       └── profile.js         # Profile page - sessionStorage vuln
├── components/
│   ├── Layout.js              # Main layout component
│   ├── Navbar.js              # Navigation with search
│   ├── PaymentWidget.js       # External payment iframe
│   └── SocialLogin.js         # Social login popup handler
├── utils/
│   ├── api.js                 # Mock API functions
│   ├── auth.js                # Authentication utilities
│   └── storage.js             # Storage management
├── public/
│   ├── payment-frame.html     # External payment iframe
│   └── oauth-popup.html       # OAuth popup window
└── styles/
    └── globals.css            # Global styles
```

## 🔍 Vulnerability Distribution by Feature

### 1. Authentication Flow
- **login.js**: DOM XSS via URL parameter dengan filter bypass
- **register.js**: location.hash reflection dengan validation evasion  
- **oauth.js**: postMessage vulnerability dengan origin validation bypass

### 2. Product Features
- **products/index.js**: Search functionality dengan advanced XSS filter
- **products/[id].js**: iframe.src vulnerability dengan URL validation

### 3. Shopping Flow
- **cart/index.js**: localStorage manipulation dengan XSS persistence
- **checkout/index.js**: postMessage communication dengan payment widget
- **payment.js**: window.location vulnerability dengan CSRF protection

### 4. User Dashboard
- **orders.js**: JWT token extraction dari API responses
- **profile.js**: sessionStorage vulnerability dengan CSP bypass

## 🎓 Learning Progression

### Phase 1: Basic Discovery (Start Here)
1. Analyze login.js untuk understand DOM source/sink
2. Practice dengan developer tools untuk trace data flow
3. Identify injection points menggunakan console debugging

### Phase 2: Bypass Techniques
1. Study validation methods di setiap component
2. Learn advanced payload crafting untuk bypass filters
3. Understand different execution contexts

### Phase 3: Impact Maximization
1. Cookie extraction techniques
2. localStorage/sessionStorage data theft
3. Token interception dan API key extraction
4. Data exfiltration via fetch() ke external server

## 🛠 Setup Instructions

```bash
# 1. Initialize project
npm install

# 2. Run development server
npm run dev

# 3. Access lab di http://localhost:3000

# 4. Setup external server untuk data exfiltration (optional)
# Buat simple HTTP server untuk menerima stolen data
```

## 🔬 Debugging Methodology

### Tools Yang Digunakan:
1. **Browser DevTools**: Inspect DOM, set breakpoints
2. **Console Injection**: Test payloads secara dynamic
3. **Network Tab**: Monitor API calls dan data leakage
4. **Application Tab**: Inspect storage mechanisms

### Testing Approach:
1. **Static Analysis**: Review source code untuk identify sinks
2. **Dynamic Testing**: Inject via console untuk verify exploitability  
3. **Impact Assessment**: Extract sensitive data untuk prove business risk

## 🎯 Success Metrics

Anda berhasil menyelesaikan lab ketika mampu:
- [ ] Identify semua vulnerability di setiap component
- [ ] Craft working exploits untuk extract cookies
- [ ] Steal JWT tokens, CSRF tokens, dan API keys
- [ ] Exfiltrate data via fetch() ke external server
- [ ] Bypass semua validation mechanisms yang ada

## ⚠️ Ethical Usage

Lab ini dibuat untuk:
- Educational purposes dalam controlled environment
- Skill development untuk ethical bug hunting
- Understanding real-world vulnerability patterns

**Jangan gunakan techniques ini di aplikasi tanpa proper authorization!**

---
## 🛠 Setup Instructions
 
# 1. Initialize project
npm install

# 2. Run development server
npm run dev

# 3. Access lab di http://localhost:3000

# 4. Setup external server untuk data exfiltration (optional)
python3 -m http.server 8000