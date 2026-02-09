# 💼 Walmart Cost Calculator V2

> Component-Based Product Cost Analysis & Export Tool for Walmart Sourcing

[![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-blue?style=for-the-badge&logo=github)](https://YOUR_USERNAME.github.io/cost-calculator-v2/)

---

## 🚀 Quick Start

### Option 1: GitHub Pages (Recommended)
Visit the live demo: **https://YOUR_USERNAME.github.io/cost-calculator-v2/**

### Option 2: Run Locally
1. Clone this repo or download ZIP
2. Open `index.html` in your browser
3. Start calculating costs!
4. Export to PDF, Excel, or PowerPoint

---

## 📁 File Structure

```
Cost anlysis platform v2/
├── index.html              # Main application (OPEN THIS!)
├── Logo.png                # Walmart logo
├── css/
│   └── app.css             # All styles
├── js/
│   ├── calculator.js       # Core calculation logic
│   ├── ui.js               # User interface functions
│   ├── output.js           # Output generation
│   └── exports-new.js      # PDF/Excel/PPT export
├── README.md              # This file
└── README-V1.md           # Original V1 documentation
```

---

## ✨ What's New in V2?

### Copied from V1 (Fully Working)
- ✅ All calculation formulas
- ✅ Complete UI components
- ✅ Export to PDF, Excel, PowerPoint
- ✅ All styling and layouts
- ✅ Chart visualization

### Ready for You to Modify
- 🛠️ Clean code structure
- 🛠️ Well-organized files
- 🛠️ Easy to add new formulas
- 🛠️ Simple to restructure sections

---

## 📝 Making Changes

### To Modify Calculations:
1. Open `js/calculator.js`
2. Find the function you want to change
3. Update the formula
4. Save and refresh browser

### To Change UI:
1. Open `index.html` for structure
2. Open `css/app.css` for styling
3. Open `js/ui.js` for interactions

### To Add New Sections:
1. Add HTML in `index.html`
2. Add styling in `css/app.css`
3. Add logic in `js/calculator.js`
4. Add UI handlers in `js/ui.js`

---

## 💡 Key Features

- **🧮 Cost Calculator**: Complete L2/L3/L4 breakdown
- **💱 Currency Conversion**: Multi-currency support
- **📄 PDF Export**: Professional reports
- **📊 Excel Export**: Spreadsheets with formulas
- **📊 PowerPoint Export**: Presentation slides
- **📊 Charts**: Visual cost distribution
- **💾 No Installation**: Just open and run!

---

## 🔧 File Descriptions

### JavaScript Files

| File | Purpose | Lines |
|------|---------|-------|
| `calculator.js` | Core calculation formulas | ~250 |
| `ui.js` | UI interactions & updates | ~2500 |
| `output.js` | Result display generation | ~550 |
| `exports-new.js` | PDF/Excel/PPT export logic | ~420 |

### CSS Files

| File | Purpose | Size |
|------|---------|------|
| `app.css` | All application styles | 27 KB |

---

## 📚 Documentation

- **README-V1.md** - Original V1 documentation
- **CHANGELOG.md** - Version history (for future Node.js version)
- **PROJECT_SUMMARY.md** - Architecture details (for future Node.js version)
- **SETUP.md** - Node.js setup guide (for advanced version)

---

## 👾 Advanced Version (Optional)

There's also a modern Node.js version in the `src/` folder with:
- Modular architecture
- IndexedDB storage
- Auto-save
- Testing framework

**To use it:** See `SETUP.md` for Node.js installation

**But you don't need it!** The standalone `index.html` works great!

---

## 🛠️ Customization Guide

### Example: Change Material Calculation Formula

1. Open `js/calculator.js`
2. Find `function calculateMaterialRow(index)`
3. Modify the formula:

```javascript
// OLD FORMULA:
const dollarsPerLbs = (ppw * ratio / 100) * ratePerKg * wasteMultiplier / 1000 / exchangeRate;

// YOUR NEW FORMULA:
const dollarsPerLbs = YOUR_CUSTOM_FORMULA_HERE;
```

4. Save and refresh!

---

## ❓ Need Help?

**Contact:**
- **Name:** Gnanamoorthy Raju
- **Email:** gnanamoorthy.raju0@walmart.com
- **Team:** Home Sourcing

---

## 📝 Notes

- No installation required
- No internet connection needed (after first load)
- Works on all modern browsers
- All data stays in your browser
- Export features work offline

---

---

## 🌐 Hosting on GitHub Pages

1. **Create a new repository** on GitHub
2. **Push your code:**
   ```bash
   cd "Cost anlysis platform v2"
   git init
   git add .
   git commit -m "Initial commit - Cost Calculator V2.29"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/cost-calculator-v2.git
   git push -u origin main
   ```
3. **Enable GitHub Pages:**
   - Go to repo Settings → Pages
   - Source: Deploy from branch
   - Branch: `main` / `/ (root)`
   - Save!
4. **Access your live app** at: `https://YOUR_USERNAME.github.io/cost-calculator-v2/`

---

**Built with ❤️ for Walmart Sourcing Team**

*Version 2.29 - Production Ready*
