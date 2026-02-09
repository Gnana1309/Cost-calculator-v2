# Cost Analysis Platform V2 - Changelog

## 2026-01-28 - V2.30: Bath Overhead Formula Changed to Rate/Kg

### 🔧 Formula Change: Bath Overheads Now Use Rate/Kg

**Before:**
- Header: `Rate/Piece`
- Formula: `$/Piece = Rate/Piece ÷ Exchange Rate`

**After:**
- Header: `Rate/Kg`
- Formula: 
  - `$/Lbs = Rate/Kg ÷ (Exchange Rate × 2.2046)`
  - `$/Piece = (Rate/Kg × (PPW/1000)) ÷ Exchange Rate`

This matches how Materials and Process costs are calculated for Bath products.

**Files Modified:**
- `index.html` - Changed header label from "Rate/Piece" to "Rate/Kg"
- `js/ui.js` - Updated `addOverheadRow()` and `calculateOverheadRow()` functions

---

## 2026-01-28 - V2.29: Defective Allowance Tooltip

### 💡 UI Improvement: Tooltip for Defective Allowance

Converted the Defective Allowance note into a hover tooltip:

**Before:**
```
[Defective %] [Amount $]  💡 Defective Allowance: Enter the desired...
```

**After:**
```
[Defective %] [Amount $]  💡  <-- Hover for help
```

The hint text now appears as a styled tooltip popup when hovering over the 💡 icon.

**Files Modified:**
- `index.html` - Converted note to tooltip structure
- `css/app.css` - Added tooltip hover styles with fade animation

---

## 2026-01-27 - V2.28: Bedding Consumption in Output + UI Cleanup

### ✨ New: Consumption Shows in Output for Bedding

The output/print view now shows **department-specific fields**:

**Bath (Dept 20):**
```
| Size: 30x54 | GSM: 450 | PPW: 480g |
```

**Bedding (Dept 22):**
```
| Size: Queen | Thread Count: 300 | Consumption: 2.50 m/pc |
```

### 🧹 UI Cleanup: Removed "Piece" Label

Removed the redundant "Piece" label from the Consumption input field for Bedding Piece mode. Now it's just the input field next to the label.

**Before:**
```
Consumption (Meter/Pc): [ Piece ]
                        [ 0.00  ]
```

**After:**
```
Consumption (Meter/Pc): [ 0.00 ]
```

**Files Modified:**
- `js/ui.js` - Updated `updateProgramDetails()` to be department-aware
- `index.html` - Removed "Piece" label from consumption input

---

## 2026-01-27 - V2.27: Fixed Bedding L4.2 Consumption Field Visibility

### 🔧 Bug Fix: Consumption (Meter/Piece) Now Shows for Bedding

**Problem:**
The Consumption (Meter/Piece) field in L4.2 Manufacturing/Process section was not appearing when Bedding (Dept 22) was selected. The HTML elements existed but were never made visible due to:

1. **ID Mismatch**: `generateProcessConsumptionFields()` looked for `field-consumption-piece` and `field-consumption-sets`, but actual HTML IDs were `consumption-piece-container` and `consumption-sets-container`

2. **Missing Show/Hide Logic**: The parent `consumption-row` div was never shown when switching departments

**Solution:**
1. Fixed ID references in `generateProcessConsumptionFields()` function
2. Added logic to show/hide `consumption-row` based on department selection
3. Added calls to `generateProcessConsumptionFields()` in:
   - `updateDepartmentFields()` in department-data.js
   - `toggleComponentsField()` for both Piece and Sets modes

**Files Modified:**
- `index.html` - Fixed ID references and added function calls
- `js/department-data.js` - Added call to generateProcessConsumptionFields()

### ✅ Now Working:
```
Bedding (Dept 22) + Piece:
┌─────────────────────────────────────────────────────┐
│ L4.2 - Manufacturing / Process Costs                │
├─────────────────────────────────────────────────────┤
│ Consumption (Meter/Pc): [  Piece  ]                 │
│                         [   0.00  ]                 │
└─────────────────────────────────────────────────────┘

Bedding (Dept 22) + Sets:
┌─────────────────────────────────────────────────────┐
│ L4.2 - Manufacturing / Process Costs                │
├─────────────────────────────────────────────────────┤
│ Consumption (Meter/Pc): [Comp1] [Comp2] = [Total]   │
└─────────────────────────────────────────────────────┘
```

---

## 2026-01-23 - V2.26: Fixed Bath Process Table Alignment

### 🔧 Bug Fix: Bath Manufacturing/Process Rows Now Aligned

**Problem:**
```
┌──────────────────────────────────────────────────┐
│ Bath Process Table - BEFORE                      │
├──────────────────────────────────────────────────┤
│ Header: | Process | Rate/Kg | Waste | $/Lbs |   │
│ Row:      |Process|Rate/Kg  |Waste|$/Lbs    |   │
│            ↑ Misaligned! ❌                       │
└──────────────────────────────────────────────────┘
```

**Solution:**
```
┌──────────────────────────────────────────────────┐
│ Bath Process Table - AFTER                       │
├──────────────────────────────────────────────────┤
│ Header: | Process | Rate/Kg | Waste | $/Lbs |   │
│ Row:    | Process | Rate/Kg | Waste | $/Lbs |   │
│          ↑ Perfectly aligned! ✅                  │
└──────────────────────────────────────────────────┘
```

### 🔧 What Was Fixed:

**1. Added explicit grid to Bath header:**
```html
<!-- BEFORE - Relied on CSS -->
<div class="process-header">
  ...
</div>

<!-- AFTER - Explicit inline style -->
<div class="process-header" style="grid-template-columns: 220px 90px 80px 90px 90px 80px 200px 40px;">
  ...
</div>
```

**2. Added explicit grid to Bath rows:**
```javascript
// BEFORE - Relied on CSS class
row.className = 'process-row';

// AFTER - Explicit inline styles
row.style.display = 'grid';
row.style.gridTemplateColumns = '220px 90px 80px 90px 90px 80px 200px 40px';
row.style.gap = '8px';
```

### 📐 Bath Process Column Structure (8 columns):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Bath Manufacturing / Process Costs                                           │
├──────────────────────────────────────────────────────────────────────────────┤
│ Process Name | Rate/Kg | Waste% | $/Lbs | $/Piece | % Cost | Remarks | X    │
│ 220px        | 90px    | 80px   | 90px  | 90px    | 80px   | 200px   | 40px │
├──────────────┼─────────┼────────┼───────┼─────────┼────────┼─────────┼──────┤
│ [Dyeing___]  | [$15__] | [3%__] | [$X]  | [$X]    | [X%]   | [____]  | [×]  │
│ [Printing_]  | [$20__] | [5%__] | [$X]  | [$X]    | [X%]   | [____]  | [×]  │
└──────────────┴─────────┴────────┴───────┴─────────┴────────┴─────────┴──────┘
```

### 🆚 Comparison: Bath vs Bedding

**Bath Process (8 columns):**
```
| Process Name | Rate/Kg | Waste% | $/Lbs | $/Piece | % Cost | Remarks | X |
| 220px        | 90px    | 80px   | 90px  | 90px    | 80px   | 200px   | 40px |
```

**Bedding Process (9 columns):**
```
| Process | Consumption | Rate   | Waste% | $/Lbs | $/Piece | % Cost | Remarks | X |
| Name    | Meter/Pc    | /Meter |        |       |         |        |         |   |
| 150px   | 120px       | 100px  | 80px   | 90px  | 90px    | 90px   | 150px   | 40px |
          ↑ Extra column
```

### 🧪 Test It:

**Test Bath Alignment:**
```
1. Clear cache (Ctrl+Shift+R) ← MUST DO!

2. Select:
   - Department: 20 - Bath
   - Product Type: Piece

3. Go to L4.2 - Manufacturing/Process

4. Click "+ Add Process"

5. Check alignment:
   ✅ Process Name column lines up
   ✅ Rate/Kg column lines up
   ✅ Waste% column lines up
   ✅ $/Lbs column lines up
   ✅ $/Piece column lines up
   ✅ % of Cost column lines up
   ✅ Remarks column lines up
   ✅ Remove button lines up

6. Add multiple rows:
   ✅ All rows perfectly aligned
```

**Test Bedding Still Works:**
```
1. Change to:
   - Department: 22 - Bedding

2. Add Process:
   ✅ Bedding also aligned (9 columns)
   ✅ Consumption Meter/Pc column present
```

### ✅ Both Departments Now Aligned:

**Bath (8 columns):**
```
Header: |Process Name    |Rate/Kg|Waste|$/Lbs|$/Piece|%Cost|Remarks|
Row:    |Process Name    |Rate/Kg|Waste|$/Lbs|$/Piece|%Cost|Remarks|
         ↑ Perfect! ✅
```

**Bedding (9 columns):**
```
Header: |Process|Consumption|Rate  |Waste|$/Lbs|$/Piece|%Cost|Remarks|
Row:    |Process|Consumption|Rate  |Waste|$/Lbs|$/Piece|%Cost|Remarks|
         ↑ Perfect! ✅
```

### 🔧 Technical Details:

**Why explicit inline styles?**
- CSS classes can be overridden
- Inline styles have higher specificity
- Guarantees alignment in all cases
- Works even if CSS file fails to load

**Column widths chosen for:**
- Process Name: 220px (longest field)
- Rate/Kg: 90px (currency input)
- Waste%: 80px (percentage)
- $/Lbs: 90px (calculated result)
- $/Piece: 90px (calculated result)
- % of Cost: 80px (percentage)
- Remarks: 200px (text field)
- Remove: 40px (× button)

---

## 2026-01-23 - V2.25: Uniform Gray for All Calculated Fields

### 🎨 Visual Consistency: All Auto-Calculated Fields Now Gray

**Problem:**
```
$/Lbs:          [1.1234____] ▫️ Gray background  ✅
$/Piece:        [2.4567____] 🟡 Beige background ❌ Different!
% of Cost:      [15.23%____] 🟡 Beige background ❌ Different!
Thread Count:   [380_______] 🟩 Green background ❌ Different!
Defective $:    [$0.4567___] 🟨 Yellow background ❌ Different!

Inconsistent! Confusing!
```

**Solution:**
```
$/Lbs:          [1.1234____] ▫️ Gray ✅
$/Piece:        [2.4567____] ▫️ Gray ✅ Same!
% of Cost:      [15.23%____] ▫️ Gray ✅ Same!
Thread Count:   [380_______] ▫️ Gray ✅ Same!
Defective $:    [$0.4567___] ▫️ Gray ✅ Same!

Uniform! Clear!
```

### 🎨 New Uniform Color Scheme:

**Input Fields (Editable):**
```
⬜ White background (#ffffff)
🔵 Blue border (#0071ce)
✏️ User can type
```

**Calculated Fields (All Auto-Calculated):**
```
▫️ Gray background (#f0f0f0)
▫️ Gray border (#d0d0d0)
🔒 Readonly, can't edit
```

### 📊 What Changed:

**Before (Multiple Colors):**
| Field Type | Color | Why |
|-----------|-------|-----|
| $/Lbs | ▫️ Gray | Generic calc |
| $/Piece | 🟡 Beige | "Money" field |
| % of Cost | 🟡 Beige | "Money" field |
| Thread Count | 🟩 Green | "Formula" field |
| Defective $ | 🟨 Yellow | "Special" field |

❌ Too many colors! Confusing!

**After (Uniform Gray):**
| Field Type | Color | Why |
|-----------|-------|-----|
| $/Lbs | ▫️ Gray | Auto-calculated |
| $/Piece | ▫️ Gray | Auto-calculated |
| % of Cost | ▫️ Gray | Auto-calculated |
| Thread Count | ▫️ Gray | Auto-calculated |
| Defective $ | ▫️ Gray | Auto-calculated |
| ALL calculated fields | ▫️ Gray | Auto-calculated |

✅ One color! Simple!

### ✅ Thread Count Auto-Calculation Confirmed:

**Bedding Piece - Program Details:**
```
1. Select Department: 22 - Bedding
2. Select Product Type: Piece

3. Program Details section shows:
   ┌────────────────────────────────────────┐
   │ Ends/Inch:    [200________] ⬜ Input   │
   │ Picks/Inch:   [180________] ⬜ Input   │
   │ Thread Count: [380________] ▫️ Gray!   │
   │                ↑ Auto-calculated!      │
   └────────────────────────────────────────┘

4. Change Ends/Inch to 150:
   Thread Count updates to 330 ✅

5. Change Picks/Inch to 140:
   Thread Count updates to 290 ✅

Formula: Thread Count = Ends/Inch + Picks/Inch ✅
```

### 🧪 Test It:

**Test 1: Thread Count Auto-Calc**
```
1. Clear cache (Ctrl+Shift+R)

2. Select:
   - Department: 22 - Bedding
   - Product Type: Piece

3. In Program Details:
   - Ends/Inch: Type 200
   - Picks/Inch: Type 180
   
4. Check Thread Count field:
   ✅ Shows: 380 (auto-calculated!)
   ✅ Gray background
   ✅ Can't edit it

5. Change Ends to 250:
   ✅ Thread Count updates to 430
```

**Test 2: Uniform Gray Colors**
```
1. Go to L4.1 - Material section

2. Add a material row

3. Fill in:
   - Fiber: Cotton
   - Rate/Kg: 100
   - Consumption: 0.5
   - Waste: 5%

4. Check calculated fields:
   ✅ $/Lbs:     [1.1234] ▫️ Gray
   ✅ $/Piece:   [0.6300] ▫️ Gray (same!)
   ✅ % of Cost: [3.88%]  ▫️ Gray (same!)

5. All calculated fields have:
   ✅ Same gray background
   ✅ Same gray border
   ✅ Same gray text color
   ✅ Consistent look!
```

**Test 3: All Sections Uniform**
```
Check these calculated fields - all should be gray:

✅ Material: $/Lbs, $/Piece, % of Cost
✅ Process: $/Lbs, $/Piece, % of Cost
✅ CSP: $/Piece, % of Cost
✅ Packaging: $/Piece, % of Cost
✅ Overhead: $/Piece, % of Cost
✅ Profit: $/Piece, % of Cost
✅ Thread Count (Program Details)
✅ Component Weight (Sets)
✅ Defective Allowance Amount

All gray! ✅
```

### 📐 Visual Comparison:

**Before (Multiple Colors):**
```
┌──────────────────────────────────────────────┐
│ Material Row                                 │
├──────────────────────────────────────────────┤
│ Rate/Kg:   [$100_____] ⬜ White (input)      │
│ Waste%:    [5________] ⬜ White (input)      │
│                                              │
│ $/Lbs:     [$1.1234__] ▫️ Gray (calculated)  │
│ $/Piece:   [$0.6300__] 🟡 Beige (calculated) │
│ % of Cost: [3.88%____] 🟡 Beige (calculated) │
│             ↑ Different colors! ❌           │
└──────────────────────────────────────────────┘
```

**After (Uniform Gray):**
```
┌──────────────────────────────────────────────┐
│ Material Row                                 │
├──────────────────────────────────────────────┤
│ Rate/Kg:   [$100_____] ⬜ White (input)      │
│ Waste%:    [5________] ⬜ White (input)      │
│                                              │
│ $/Lbs:     [$1.1234__] ▫️ Gray (calculated)  │
│ $/Piece:   [$0.6300__] ▫️ Gray (calculated)  │
│ % of Cost: [3.88%____] ▫️ Gray (calculated)  │
│             ↑ Same color! ✅                 │
└──────────────────────────────────────────────┘
```

### 🎨 CSS Changes:

**Removed:**
```css
/* REMOVED - Different colors for different field types */
input[data-material="dollarpiece"][readonly] {
    background: #fff8dc !important; /* Beige */
}

input[id*="threadCount"][readonly] {
    background: #e8f5e9 !important; /* Green */
}

input[id="defectiveAllowanceAmount"][readonly] {
    background: #fff3cd !important; /* Yellow */
}
```

**Added:**
```css
/* ADDED - Uniform gray for ALL calculated fields */
input[readonly] {
    background: #f0f0f0 !important; /* Gray */
    border: 2px solid #d0d0d0 !important;
    color: #495057 !important;
}

/* All specific calculated fields use same styling */
input[data-material="dollarpiece"][readonly],
input[id*="threadCount"][readonly],
input[id="defectiveAllowanceAmount"][readonly] {
    /* All inherit uniform gray from above */
}
```

### ✅ Benefits:

- ✅ **Consistent:** All calculated fields look the same
- ✅ **Simple:** Only 2 colors (white input, gray calculated)
- ✅ **Clear:** Easy to distinguish input vs calculated
- ✅ **Professional:** Clean, uniform appearance
- ✅ **Less Confusing:** No need to remember color meanings

### 🎯 Summary:

**Input Fields:**
- ⬜ White background
- 🔵 Blue border
- ✏️ Editable

**ALL Calculated Fields:**
- ▫️ Gray background
- ▫️ Gray border
- 🔒 Readonly

Simple! Clear! Uniform! ✅

---

## 2026-01-23 - V2.24: Fixed Bedding Process Table Alignment

### 🔧 Bug Fix: Bedding Process Rows Misaligned with Header

**Problem:**
```
┌────────────────────────────────────────────────────────────┐
│ Bedding Process Table                                      │
├────────────────────────────────────────────────────────────┤
│ Header:  | Process | Consumption | Rate   | Waste | ... │
│ Row:        |Process|Consumption|Rate  |Waste| ... │
│              ↑ Misaligned! Columns don't match!       │
└────────────────────────────────────────────────────────────┘
```

**Root Cause:**
- CSS had `!important` rules forcing Bath column widths (8 columns)
- Bedding needs 9 columns (has Consumption Meter/Pc field)
- Inline styles in JS were being overridden by CSS `!important`

### 🔧 The Fix:

**Removed `!important` from CSS:**
```css
/* BEFORE - Forced Bath layout */
.process-row {
    grid-template-columns: 220px 90px 80px 90px 90px 80px 200px 40px !important;
                                                                    ^
                                                           Blocks override!
}

/* AFTER - Allows department-specific layouts */
.process-row {
    grid-template-columns: 220px 90px 80px 90px 90px 80px 200px 40px;
    /* Can be overridden by inline styles for Bedding */
}
```

**Bedding rows now use their inline styles:**
```javascript
// Bedding process row (9 columns)
row.style.gridTemplateColumns = '150px 120px 100px 80px 90px 90px 90px 150px 40px';
```

### 📊 Column Structure:

**Bath Process (8 columns):**
```
┌────────────────────────────────────────────────────────────────────────────────┐
│ Process Name | Rate/Kg | Waste% | $/Lbs | $/Piece | % Cost | Remarks | X │
├────────────────────────────────────────────────────────────────────────────────┤
│ 220px        | 90px    | 80px   | 90px  | 90px    | 80px   | 200px   | 40px │
└────────────────────────────────────────────────────────────────────────────────┘
```

**Bedding Process (9 columns):**
```
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Process | Consumption | Rate    | Waste% | $/Lbs | $/Piece | % Cost | Remarks | X │
│ Name    | Meter/Pc    | /Meter  |        |       |         |        |         |   │
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 150px   | 120px       | 100px   | 80px   | 90px  | 90px    | 90px   | 150px   | 40px │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
                ↑ Extra column for Consumption Meter/Pc!
```

### ✅ After Fix:

```
┌────────────────────────────────────────────────────────────┐
│ Bedding Process Table - Now Aligned!                      │
├────────────────────────────────────────────────────────────┤
│ Header:  | Process | Consumption | Rate   | Waste | ... │
│ Row:     | Process | Consumption | Rate   | Waste | ... │
│           ↑ Perfectly aligned! ✅                    │
└────────────────────────────────────────────────────────────┘
```

### 🔧 Additional Fixes:

**1. Fixed `.input-with-symbol` width:**
```css
/* BEFORE */
.input-with-symbol {
    position: relative;
    display: flex;
}

/* AFTER */
.input-with-symbol {
    position: relative;
    display: flex;
    width: 100%;  /* ← Takes full grid cell width */
}

.input-with-symbol input {
    width: 100%;  /* ← Input fills container */
    min-width: 0; /* ← Allows shrinking in grid */
}
```

### 🧪 Test It:

```
1. Clear cache (Ctrl+Shift+R) ← MUST DO!

2. Select:
   - Department: 22 - Bedding
   - Product Type: Piece

3. Go to L4.2 - Manufacturing/Process section

4. Click "+ Add Process"

5. Check alignment:
   ✅ Header: Process Name | Consumption | Rate | Waste | ...
   ✅ Row:    [Dyeing___] | [2.5______] | [$15] | [3%_] | ...
   ✅ Columns line up perfectly!

6. Add multiple rows:
   ✅ All rows align with header
   ✅ No shifting or misalignment

7. Compare with Bath:
   - Department: 20 - Bath
   - Add Process
   ✅ Bath has 8 columns (no Consumption field)
   ✅ Also aligned correctly!
```

### 📊 Before vs After:

**Before (Misaligned):**
```
Header: |Process Name    |Consumption|Rate  |Waste|
 Row:    |Process Name|Consumption  |Rate|Waste  |
          ↑ Shifted!    ↑ Wrong!   ↑ Off!
```

**After (Aligned):**
```
Header: |Process Name    |Consumption|Rate  |Waste|
Row:    |Process Name    |Consumption|Rate  |Waste|
         ↑ Perfect!       ↑ Good!    ↑ Yes!
```

### ✅ What's Fixed:

- ✅ Bedding process header matches row columns
- ✅ All 9 columns align perfectly
- ✅ Bath process still works (8 columns)
- ✅ Input fields take full cell width
- ✅ No more CSS `!important` blocking inline styles
- ✅ Clean, maintainable code

---

## 2026-01-23 - V2.23: Color-Coded Input vs Calculated Fields

### 🎨 Visual Enhancement: Color-Coded Field Types

**Problem:**
All input fields looked the same - users couldn't tell which fields to fill vs. which are auto-calculated! ❌

**Solution:**
Color-coded fields by type! ✅

### 🎨 Color Scheme:

**1️⃣ EDITABLE INPUT FIELDS - White/Blue**
```
┌────────────────────────────────────┐
│ Material Name: [Cotton_______] 🟯  │
│ ↑ White background, blue border    │
│ ↑ User can type here!              │
└────────────────────────────────────┘

Background: White (#ffffff)
Border: Blue (#0071ce)
Font: Bold black
Focus: Light blue glow
```

**2️⃣ CALCULATED FIELDS - Light Gray**
```
┌────────────────────────────────────┐
│ $/Lbs: [1.1234________] 🔒        │
│ ↑ Gray background                 │
│ ↑ Auto-calculated, readonly!      │
└────────────────────────────────────┘

Background: Light gray (#f0f0f0)
Border: Gray (#d0d0d0)
Font: Bold gray
Cursor: Not-allowed (locked)
```

**3️⃣ MONEY CALCULATED FIELDS - Light Beige**
```
┌────────────────────────────────────┐
│ $/Piece: [$2.4567_____] 💰      │
│ ↑ Beige background               │
│ ↑ Money calculations!            │
└────────────────────────────────────┘

Background: Light beige (#fff8dc)
Border: Khaki (#f0e68c)
Font: Bold brown
Used for: $/Lbs, $/Piece, % of Cost
```

**4️⃣ FORMULA FIELDS - Light Green**
```
┌────────────────────────────────────┐
│ Thread Count: [380_______] 🧮   │
│ ↑ Green background               │
│ ↑ Formula result!                │
└────────────────────────────────────┘

Background: Light green (#e8f5e9)
Border: Green (#a5d6a7)
Font: Bold green
Used for: Thread Count, Component Weight
```

**5️⃣ DEFECTIVE ALLOWANCE - Yellow**
```
┌────────────────────────────────────┐
│ Defective $: [$0.4567___] ⚠️    │
│ ↑ Yellow background              │
│ ↑ Special calculation!           │
└────────────────────────────────────┘

Background: Light yellow (#fff3cd)
Border: Gold (#ffc107)
Font: Bold brown
```

### 📋 Complete Field Type Guide:

| Field Type | Background | Border | Use |
|-----------|-----------|--------|-----|
| **Input Fields** | ⬜ White | 🔵 Blue | Material name, Rate/Kg, Ratio%, Waste% |
| **Calculated** | ▫️ Light Gray | ▫️ Gray | $/Lbs (generic) |
| **Money Results** | 🟡 Light Beige | 🟡 Khaki | $/Piece, % of Cost |
| **Formula Results** | 🟩 Light Green | 🟩 Green | Thread Count, Component Weight |
| **Defective $** | 🟨 Light Yellow | 🟨 Gold | Defective Allowance Amount |

### 📊 Visual Example - Material Row:

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Material Table                                                                      │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│ Name:      [Cotton____] ⬜ White - Type here!                                      │
│ Ratio%:    [100_______] ⬜ White - Type here!                                      │
│ Rate/Kg:   [$100______] ⬜ White - Type here!                                      │
│ Waste%:    [5_________] ⬜ White - Type here!                                      │
│                                                                                      │
│ $/Lbs:     [$1.1234___] ▫️ Gray - Auto-calculated!                               │
│ $/Piece:   [$2.4567___] 🟡 Beige - Auto-calculated!                              │
│ % of Cost: [15.23%____] 🟡 Beige - Auto-calculated!                              │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
       ↑ Fill these          ↑ Auto-calculated, don't touch!
```

### 🎯 Benefits:

- ✅ **Instant Recognition:** Know at a glance which fields to fill
- ✅ **Reduced Errors:** Won't accidentally try to edit calculated fields
- ✅ **Better Focus:** White fields = "fill me!"
- ✅ **Visual Hierarchy:** Different colors for different purposes
- ✅ **Professional Look:** Color-coded like Excel!

### 🖌️ Where It Applies:

**All Input Sections:**
- ✅ L4.1 - Material (Bath & Bedding, Piece & Sets)
- ✅ L4.2 - Manufacturing/Process
- ✅ L4.3 - CSP
- ✅ L4.4 - Packaging
- ✅ L4.5 - Overhead
- ✅ L4.6 - Profit
- ✅ Component sections (Sets)
- ✅ Program Details

### 🧪 Test It:

```
1. Clear cache (Ctrl+Shift+R) ← IMPORTANT!

2. Go to any section (Materials, Process, etc.)

3. Look at the fields:
   ✅ Input fields: White background, blue border
   ✅ Calculated fields: Gray/beige/green/yellow
   ✅ Clear visual difference!

4. Try clicking on a calculated field:
   ✅ Cursor changes to "not-allowed" 🚫
   ✅ Can't edit it!

5. Click on input field:
   ✅ Gets blue glow when focused
   ✅ Easy to type!
```

### 🎨 Color Examples:

**Bath Material Row:**
```
Material Name:    [Cotton_____] ← White (input)
Ratio%:           [100________] ← White (input)
Rate/Kg:          [$100_______] ← White (input)
Waste%:           [5__________] ← White (input)
$/Lbs:            [$1.1234____] ← Gray (calculated)
$/Piece:          [$0.6300____] ← Beige (money)
% of Cost:        [3.88%______] ← Beige (money)
```

**Bedding Material Row:**
```
Fiber:            [Cotton ▼____] ← White (dropdown)
Yarn Spec:        [30s/1______] ← White (input)
Rate/Kg:          [$100_______] ← White (input)
Consumption Kg/Pc:[0.5________] ← White (input)
Waste%:           [5__________] ← White (input)
$/Lbs:            [$1.1234____] ← Gray (calculated)
$/Piece:          [$0.6300____] ← Beige (money)
% of Cost:        [3.88%______] ← Beige (money)
```

**Thread Count (Bedding Piece):**
```
Ends/Inch:        [200________] ← White (input)
Picks/Inch:       [180________] ← White (input)
Thread Count:     [380________] ← Green (formula!)
                   ↑ Auto-adds Ends + Picks
```

**Defective Allowance:**
```
Defective %:      [3__________] ← White (input)
Allowance $:      [$0.4140____] ← Yellow (special!)
```

### 📊 CSS Implementation:

```css
/* Input fields - white */
input[type="text"]:not([readonly]),
input[type="number"]:not([readonly]) {
    background: #ffffff !important;
    border: 2px solid #0071ce !important;
}

/* Calculated fields - gray */
input[readonly] {
    background: #f0f0f0 !important;
    border: 2px solid #d0d0d0 !important;
    cursor: not-allowed !important;
}

/* Money fields - beige */
input[data-material="dollarpiece"][readonly],
input[data-material="percent"][readonly] {
    background: #fff8dc !important;
    border: 2px solid #f0e68c !important;
}
```

---

## 2026-01-23 - V2.22: Added Bath-Specific Component Name Suggestions

### 🛁 UX Improvement: Smart Component Name Placeholders

**Problem:**
All component name fields showed "e.g., Fitted Sheet" (Bedding-specific)
Even for Bath Sets! Confusing! ❌

**Solution:**
Department-specific placeholder suggestions! ✅

### 🛁 Bath Component Suggestions:

**When you select Bath (20) Sets:**
```
Component 1: [Bath towel____]  ← Suggested name
Component 2: [Hand towel____]  ← Suggested name
Component 3: [Wash cloth____]  ← Suggested name
Component 4: [Face towel____]  ← Suggested name
Component 5: [Bath mat______]  ← Suggested name
```

### 🛏️ Bedding Component Suggestions:

**When you select Bedding (22) Sets:**
```
Component 1: [Fitted Sheet__]  ← Suggested name
Component 2: [Flat Sheet____]  ← Suggested name
Component 3: [Pillowcase____]  ← Suggested name
Component 4: [Pillowcase____]  ← Suggested name (2nd)
Component 5: [Duvet Cover___]  ← Suggested name
```

### 📋 Complete Component Name Lists:

**Bath (Department 20):**
| Component | Suggested Name | Typical Use |
|-----------|---------------|-------------|
| 1 | Bath towel | Large towel |
| 2 | Hand towel | Medium towel |
| 3 | Wash cloth | Small cloth |
| 4 | Face towel | Face-size |
| 5 | Bath mat | Floor mat |
| 6+ | Bath towel | Default |

**Bedding (Department 22):**
| Component | Suggested Name | Typical Use |
|-----------|---------------|-------------|
| 1 | Fitted Sheet | Bottom sheet |
| 2 | Flat Sheet | Top sheet |
| 3 | Pillowcase | First pillow |
| 4 | Pillowcase | Second pillow |
| 5 | Duvet Cover | Comforter cover |
| 6+ | Fitted Sheet | Default |

### 💡 How It Works:

**Bath Example:**
```javascript
if (deptNumber === '20') {
    const bathNames = [
        'Bath towel',   // Component 1
        'Hand towel',   // Component 2
        'Wash cloth',   // Component 3
        'Face towel',   // Component 4
        'Bath mat'      // Component 5
    ];
    placeholder = bathNames[componentNum - 1] || 'Bath towel';
}
```

**Bedding Example:**
```javascript
if (deptNumber === '22') {
    const beddingNames = [
        'Fitted Sheet',  // Component 1
        'Flat Sheet',    // Component 2
        'Pillowcase',    // Component 3
        'Pillowcase',    // Component 4 (2nd)
        'Duvet Cover'    // Component 5
    ];
    placeholder = beddingNames[componentNum - 1] || 'Fitted Sheet';
}
```

### 🧪 Test It:

**Test Bath Sets:**
```
1. Clear cache (Ctrl+Shift+R)

2. Select:
   - Department: 20 - Bath
   - Product Type: Sets
   - Number of Components: 3

3. Check component name fields:
   ✅ Component 1: "Bath towel" (placeholder)
   ✅ Component 2: "Hand towel" (placeholder)
   ✅ Component 3: "Wash cloth" (placeholder)

4. Try 5 components:
   ✅ Component 4: "Face towel"
   ✅ Component 5: "Bath mat"
```

**Test Bedding Sets:**
```
1. Select:
   - Department: 22 - Bedding
   - Product Type: Sets
   - Number of Components: 4

2. Check component name fields:
   ✅ Component 1: "Fitted Sheet" (placeholder)
   ✅ Component 2: "Flat Sheet" (placeholder)
   ✅ Component 3: "Pillowcase" (placeholder)
   ✅ Component 4: "Pillowcase" (placeholder)
```

### ✅ Benefits:

- ✅ **Helpful Suggestions:** Users know what to enter
- ✅ **Department-Specific:** Bath shows towels, Bedding shows sheets
- ✅ **Realistic Examples:** Common product names
- ✅ **Still Editable:** Can type anything you want
- ✅ **Falls Back:** If >5 components, uses default

### 🎨 Visual Example:

**Bath Sets - 3 Components:**
```
┌────────────────────────────────────────────────────────────┐
│ L4.1.1 - Component 1: [Bath towel____________] Weight: 900g│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ L4.1.2 - Component 2: [Hand towel____________] Weight: 450g│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ L4.1.3 - Component 3: [Wash cloth____________] Weight: 200g│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘
```

**Bedding Sets - 4 Components:**
```
┌────────────────────────────────────────────────────────────┐
│ L4.1.1 - Component 1: [Fitted Sheet__] Ends: 200 Picks: 180│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ L4.1.2 - Component 2: [Flat Sheet____] Ends: 200 Picks: 180│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ L4.1.3 - Component 3: [Pillowcase____] Ends: 150 Picks: 140│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ L4.1.4 - Component 4: [Pillowcase____] Ends: 150 Picks: 140│
├────────────────────────────────────────────────────────────┤
│ [Material inputs...]                                       │
└────────────────────────────────────────────────────────────┘
```

---

## 2026-01-23 - V2.21: Fixed Defective Allowance % to Match Output Exactly

### ✅ Critical Fix: Input % Now Equals Output %

**Problem in V2.20b:**
```
User enters: 1%
Output shows: 0.97%  ❌ (NOT MATCHING!)

Why?
Old formula: Defective = (Cost Before Profit) × 1%
But then defective itself changes the grand total!
```

**Solution in V2.21:**
```
User enters: 1%
Output shows: 1.00%  ✅ (EXACT MATCH!)

New formula works backwards to ensure exact match!
```

### 📊 New Formula (Mathematical Proof):

**Goal:** Defective Allowance should be exactly X% of the final grand total

**Variables:**
- D = Defective Allowance amount (what we're solving for)
- C = Cost before profit (Material + Manufacturing + Packaging + Overhead)
- P = Profit items (not including defective allowance)
- X = Desired percentage (e.g., 1%)

**Equations:**
```
Grand Total = C + P + D

We want: D = (Grand Total) × (X / 100)

Substitute:
D = (C + P + D) × (X / 100)

Solve for D:
D = C×(X/100) + P×(X/100) + D×(X/100)
D - D×(X/100) = (C + P)×(X/100)
D × (1 - X/100) = (C + P)×(X/100)
D = [(C + P)×(X/100)] / (1 - X/100)

Simplify:
D = [(C + P) × X] / (100 - X)
```

**Final Formula:**
```javascript
Defective Allowance = [(C + P) × X] / (100 - X)
```

### 🧠 Example Calculation:

**Scenario:**
```
Material:       $5.250
Manufacturing:  $3.250
Packaging:      $2.100
Overhead:       $3.200
───────────────────────
C = $13.800

Profit Items:   $2.200
───────────────────────
P = $2.200

User enters: X = 1%
```

**Old Formula (WRONG):**
```
D = C × (X / 100)
D = $13.800 × 0.01
D = $0.138

Grand Total = $13.800 + $2.200 + $0.138 = $16.138

Actual %: ($0.138 / $16.138) × 100 = 0.855%  ❌
NOT 1%!
```

**New Formula (CORRECT):**
```
D = [(C + P) × X] / (100 - X)
D = [($13.800 + $2.200) × 1] / (100 - 1)
D = [$16.000 × 1] / 99
D = $16.000 / 99
D = $0.1616

Grand Total = $13.800 + $2.200 + $0.1616 = $16.1616

Actual %: ($0.1616 / $16.1616) × 100 = 1.000%  ✅
EXACTLY 1%!
```

### 📊 Comparison Table:

| Input % | Old Amount | Old Output % | New Amount | New Output % |
|---------|-----------|--------------|-----------|---------------|
| 1%      | $0.138    | 0.86% ❌     | $0.162    | 1.00% ✅      |
| 2%      | $0.276    | 1.71% ❌     | $0.327    | 2.00% ✅      |
| 3%      | $0.414    | 2.56% ❌     | $0.495    | 3.00% ✅      |
| 5%      | $0.690    | 4.27% ❌     | $0.842    | 5.00% ✅      |
| 10%     | $1.380    | 8.54% ❌     | $1.778    | 10.00% ✅     |

### ✅ Verification in Console:

**When you change the defective %, you'll see:**
```
✅ Defective Allowance Calculation:
   Input: 1%
   Cost Before Profit: $13.800
   Profit Items: $2.200
   Defective Amount: $0.1616
   Grand Total: $16.1616
   Output: 1.0000% (should match 1%)  ✅
```

### 🧪 Test It:

```
1. Clear cache (Ctrl+Shift+R)

2. Fill in all sections to get some totals

3. Go to L4.6 - Profit section

4. In the yellow Defective Allowance box:
   Type: 1
   
5. Open Console (F12) - See calculation details

6. Calculate and Preview Output

7. Check the profit section in output:
   ✅ Defective Allowance (1%)
   ✅ Should show EXACTLY 1.00% in the % column
   ✅ NOT 0.97% or 0.86%!

8. Try other percentages:
   - Type: 2   → Output: 2.00% ✅
   - Type: 3.5 → Output: 3.50% ✅
   - Type: 5   → Output: 5.00% ✅
   - Type: 10  → Output: 10.00% ✅
```

### 📝 Updated Info Text:

**Old:**
> Enter the percentage of total cost (excluding profit)...

**New:**
> Enter the desired percentage of the **final grand total**. The dollar amount is automatically calculated to ensure it equals exactly this percentage in the output.

### ⚠️ Validation:

- ✅ Prevents entering 100% or higher (would cause division by zero)
- ✅ Shows alert if invalid percentage entered
- ✅ Auto-resets to 0% if invalid

### 📊 Mathematical Edge Cases:

**Why we can't use 100%:**
```
If X = 100%:
D = [(C + P) × 100] / (100 - 100)
D = ... / 0  ❌ Division by zero!

This would mean defective allowance = 100% of total
Which is impossible (total can't be 100% defective!)
```

---

## 2026-01-23 - V2.20b: Defective Allowance - Editable Input After Profit Rows

### ✨ Updated: Defective Allowance Now Editable Input

**Changes from V2.20:**
- ❌ Removed dropdown (0%-10%)
- ✅ Now editable input field (type any percentage!)
- ✅ Moved AFTER profit rows (not before)
- ✅ Yellow/gold styling to stand out
- ✅ Supports decimal values (e.g., 3.5%)

### 📝 New Layout:

```
┌────────────────────────────────────────────────────────────┐
│ L4.6 - Profit and Govt Incentives                              │
├────────────────────────────────────────────────────────────┤
│                                                                │
│ 📈 Profit Table:                                               │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Profit/Incentive | Rate/Piece | $/Piece | % Cost    │ │
│ ├──────────────────┼────────────┼─────────┼───────────┤ │
│ │ Target Profit    | $2.50      | $2.50   | 15.23%    │ │
│ │ Govt Incentive   | -$0.30     | -$0.30  | -1.83%    │ │
│ └──────────────────┴────────────┴─────────┴───────────┘ │
│                                                                │
│ [+ Add Profit/Incentive]                                       │
│                                                                │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ 💡 DEFECTIVE ALLOWANCE (Yellow Box)                   │ │
│ ├───────────────────────────────────────────────────────┤ │
│ │ Defective Allowance %:  [3.5___] %  ✏️ Editable!      │ │
│ │                          ↓                             │ │
│ │ Allowance Amount:       [$0.483] 🔒 Auto-calc       │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                                │
│ Total Profit: $2.683 (includes defective!) ✅                 │
└────────────────────────────────────────────────────────────┘
         ↑ Defective section AFTER profit rows!
```

### ✏️ Editable Input Features:

**Input Field:**
- ✅ Type any percentage (not limited to 0-10%)
- ✅ Supports decimals (e.g., 2.5%, 3.75%, 4.2%)
- ✅ Min: 0%, Max: 100%
- ✅ Step: 0.1%
- ✅ Auto-calculates amount as you type

**Examples:**
```
Type: 3      → Allowance: $0.414
Type: 3.5    → Allowance: $0.483
Type: 4.25   → Allowance: $0.587
Type: 10     → Allowance: $1.380
Type: 0      → Allowance: $0.000
```

### 🎨 Yellow/Gold Styling:

**Visual Design:**
```
┌────────────────────────────────────────┐
│ 🟡 Yellow/Gold Background (#fff3cd)      │
│ 🟡 Gold Border (#ffc107)                  │
│ 🟡 Brown Text (#856404)                   │
│ 💡 Info icon and helpful text            │
└────────────────────────────────────────┘
Stands out from other sections!
```

### 📍 Position Change:

**Before (V2.20):**
```
L4.6 - Profit Header
↓
🟦 Defective Allowance (blue box - at top)
↓
Profit Table
↓
[+ Add Profit button]
```

**After (V2.20b):**
```
L4.6 - Profit Header
↓
Profit Table
↓
[+ Add Profit button]
↓
🟡 Defective Allowance (yellow box - at bottom) ✅
```

---

## 2026-01-23 - V2.20: Added Defective Allowance Dropdown to Profit

### 📦 New Feature: Defective Allowance Percentage

**Added to L4.6 - Profit Section:**
- Defective Allowance dropdown (0% - 10%)
- Auto-calculated allowance amount
- Included in total profit and grand total

### 📊 How It Works:

**Defective Allowance is calculated as:**
```
Defective Allowance = (Total Cost Before Profit) × (Defective %)

Total Cost Before Profit = Material + Manufacturing + Packaging + Overhead
```

**Example:**
```
Material:       $5.250
Manufacturing:  $3.250
Packaging:      $2.100
Overhead:       $3.200
──────────────────────────
Total Before Profit: $13.800

Defective Allowance (3%): $13.800 × 0.03 = $0.414 ✅
```

### 🎯 Dropdown Options:

```
┌────────────────────────────┐
│ Defective Allowance %    │
├────────────────────────────┤
│ 0% - No Allowance        │
│ 1%                       │
│ 2%                       │
│ 3% (Default)         ✅  │
│ 4%                       │
│ 5%                       │
│ 6%                       │
│ 7%                       │
│ 8%                       │
│ 9%                       │
│ 10%                      │
└────────────────────────────┘
```

### 💰 L4.6 Profit Section Layout:

```
┌────────────────────────────────────────────────────────────────┐
│ L4.6 - Profit and Govt Incentives                              │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ 📦 Defective Allowance Section                              │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Defective Allowance %:  [3% ▼]                       │ │
│ │ Allowance Amount:       [$0.4140 🔒] (auto-calc)     │ │
│ │                                                         │ │
│ │ 💡 Calculated as % of total cost (excluding profit) │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                                │
│ 📈 Profit/Incentive Items:                                   │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Name: Target Profit   Rate: $2.50   $/Piece: $2.50  │ │
│ │ Name: Govt Incentive  Rate: -$0.30  $/Piece: -$0.30 │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                                │
│ Total Profit: $2.614 (Includes defective allowance!) ✅        │
└────────────────────────────────────────────────────────────────┘
```

### 📊 Impact on Calculations:

**Grand Total Calculation:**
```
Material:              $5.250
Manufacturing:         $3.250
Packaging:             $2.100
Overhead:              $3.200
Profit Items:          $2.200
Defective Allowance:   $0.414  ← NEW!
───────────────────────────────
GRAND TOTAL:           $16.414 ✅
```

**Profit % of Cost:**
```
Profit Total (including defective): $2.614
Grand Total: $16.414

Profit % of Cost: ($2.614 / $16.414) × 100 = 15.93% ✅
```

### 📝 Output Display:

**In the output, defective allowance appears as:**
```
L4.5 - Profit
┌────────────────────────────────────────────────┐
│ Item Name                │ Cost ($) │ % of Total │
├──────────────────────────┼──────────┼────────────┤
│ Target Profit            │ $2.500   │ 15.23%     │
│ Govt Incentive           │ -$0.300  │ -1.83%     │
│ Defective Allowance (3%) │ $0.414   │ 2.52%      │ ← Shows!
├──────────────────────────┼──────────┼────────────┤
│ TOTAL                    │ $2.614   │ 15.93%     │
└──────────────────────────┴──────────┴────────────┘
```

### 🧪 Test It:

```
1. Clear cache (Ctrl+Shift+R)

2. Fill in data:
   - Materials: $5.250
   - Manufacturing (Process + CSP): $3.250
   - Packaging: $2.100
   - Overhead: $3.200
   
3. Go to L4.6 - Profit section

4. See Defective Allowance section at the top:
   ✅ Dropdown showing 3% (default)
   ✅ Allowance Amount showing $0.414 (auto-calculated)
   ✅ Info text explaining the calculation
   
5. Change dropdown to 5%:
   ✅ Allowance updates to $0.690
   ✅ Profit total updates
   ✅ Grand total updates
   
6. Add profit items:
   - Target Profit: $2.50
   - Govt Incentive: -$0.30
   
7. Check Profit Total:
   ✅ Should be: $2.614 (includes $0.414 defective allowance)
   
8. Calculate and Preview:
   ✅ Output shows "Defective Allowance (3%)" in profit section
   ✅ Grand total includes defective allowance
```

### ✅ Features:

- ✅ Dropdown with 11 options (0% - 10%)
- ✅ Default set to 3%
- ✅ Auto-calculates based on total cost before profit
- ✅ Updates immediately when dropdown changes
- ✅ Included in profit total display
- ✅ Included in grand total
- ✅ Shown in output with percentage label
- ✅ Works with PDF/Excel exports

---

## 2026-01-23 - V2.19: Combined L4.2 Process + L4.3 CSP into Manufacturing

### 🏭 L4 Output Restructure - 5 Sections Instead of 6

**Old L4 Structure (6 sections):**
```
L4.1 - Raw Materials
L4.2 - Manufacturing / Process Costs
L4.3 - CSP (Cut, Sew & Pack)
L4.4 - Packaging
L4.5 - Overhead
L4.6 - Profit
```

**New L4 Structure (5 sections):**
```
L4.1 - Material
L4.2 - Manufacturing  ← Combined Process + CSP!
L4.3 - Packaging      ← Was L4.4
L4.4 - Overhead       ← Was L4.5
L4.5 - Profit         ← Was L4.6
```

### 📊 Manufacturing Section Details:

**L4.2 - Manufacturing includes:**
- All Process items (Dyeing, Printing, Finishing, etc.)
- All CSP items (Cutting, Sewing, Packing, etc.)
- Combined total cost
- Combined percentage of total cost

**Example Output:**
```
┌─────────────────────────────────────────────┐
│ L4.2 - Manufacturing - $3.250 (20.08%)     │
├─────────────────────────────────────────────┤
│ Item Name              │ Cost ($) │ %      │
├────────────────────────┼──────────┼────────┤
│ Dyeing                 │ $0.460   │ 2.84%  │
│ Printing               │ $0.610   │ 3.77%  │
│ Finishing              │ $0.380   │ 2.35%  │
│ Cutting                │ $0.800   │ 4.94%  │
│ Sewing                 │ $0.700   │ 4.32%  │
│ Packing                │ $0.300   │ 1.85%  │
├────────────────────────┼──────────┼────────┤
│ TOTAL                  │ $3.250   │ 20.08% │
└────────────────────────┴──────────┴────────┘
```

### 🎨 Pie Chart Updated:

**Old Pie Chart (6 slices):**
- Material (blue)
- Process (yellow)
- CSP (green)
- Packaging (orange)
- Overhead (purple)
- Profit (red)

**New Pie Chart (5 slices):**
- Material (blue)
- Manufacturing (yellow) ← Combines Process + CSP
- Packaging (green)
- Overhead (purple)
- Profit (red)

### 📋 Summary Table Updated:

**Before:**
```
┌──────────────┬──────────┬──────────┐
│ Section      │ Cost ($) │ % Total  │
├──────────────┼──────────┼──────────┤
│ Material     │ $5.250   │ 32.45%   │
│ Process      │ $1.450   │ 8.96%    │
│ CSP          │ $1.800   │ 11.12%   │
│ Packaging    │ $2.100   │ 12.98%   │
│ Overhead     │ $3.200   │ 19.78%   │
│ Profit       │ $2.375   │ 14.68%   │
├──────────────┼──────────┼──────────┤
│ TOTAL        │ $16.175  │ 100.00%  │
└──────────────┴──────────┴──────────┘
```

**After:**
```
┌──────────────────┬──────────┬──────────┐
│ Section          │ Cost ($) │ % Total  │
├──────────────────┼──────────┼──────────┤
│ L4.1 - Material  │ $5.250   │ 32.45%   │
│ L4.2 - Manufact. │ $3.250   │ 20.08%   │ ← Combined!
│ L4.3 - Packaging │ $2.100   │ 12.98%   │
│ L4.4 - Overhead  │ $3.200   │ 19.78%   │
│ L4.5 - Profit    │ $2.375   │ 14.68%   │
├──────────────────┼──────────┼──────────┤
│ TOTAL            │ $16.175  │ 100.00%  │
└──────────────────┴──────────┴──────────┘
```

### ✅ What This Means:

**Input Form (Still Separate):**
- ✅ L4.2 - Manufacturing / Process Costs (input section)
- ✅ L4.3 - CSP (Cut, Sew & Pack) (input section)
- ✅ You still enter data separately!

**Output (Combined):**
- ✅ L4.2 - Manufacturing (shows both Process + CSP combined)
- ✅ Cleaner, more consolidated view
- ✅ Easier to read and understand

### 🧪 Test It:

```
1. Clear cache (Ctrl+Shift+R)
2. Fill in data:
   - Add materials
   - Add processes (Dyeing, Printing)
   - Add CSP items (Cutting, Sewing)
   - Add packaging, overhead, profit
   
3. Click "🧮 Calculate"
4. Click "👁️ Preview Output"

5. Check L4 Section:
   ✅ Shows 5 sections (not 6)
   ✅ L4.2 is "Manufacturing" (not "Process")
   ✅ Manufacturing includes both process + CSP items
   ✅ L4.3 is Packaging (not CSP)
   ✅ L4.4 is Overhead
   ✅ L4.5 is Profit
   
6. Check Pie Chart:
   ✅ Shows 5 slices (not 6)
   ✅ Manufacturing slice combines process + CSP
```

### 📦 Exports Also Updated:

- ✅ PDF export: Shows 5 L4 sections
- ✅ Excel export: Shows 5 L4 sections
- ✅ Preview: Shows 5 L4 sections
- ✅ Print: Shows 5 L4 sections

---

## 2026-01-23 - V2.18: Fixed Currency Symbol Updates

### 💱 Bug Fix: Currency Symbols Not Updating in UI

**Problem:**
- Calculations update when currency changes ✅
- But currency symbols (₹, €, $) in the UI don't update ❌
- Symbols are hardcoded when rows are created

**Example:**
```
1. Select INR currency → Symbol shows: ₹
2. Add material with Rate/Kg field showing: ₹ 100
3. Change to EUR currency
4. Calculations update ✅
5. But symbol still shows: ₹ 100 ❌ (Should show: € 100)
```

**Solution:**
- ✅ Created `updateAllCurrencySymbols()` function
- ✅ Finds all `.symbol-left` spans in the UI
- ✅ Updates only rate fields (not result fields like $/Lbs)
- ✅ Called automatically when currency changes

### 🔄 What Updates Now:

**When you change Currency From (INR → EUR):**
```
1. 💱 Symbols update: ₹ → €
   - Material Rate/Kg: ₹ → €
   - Process Rate/Kg or Rate/Meter: ₹ → €
   - CSP Rate/Piece: ₹ → €
   - Packaging Rate/Unit: ₹ → €
   - Overhead Rate: ₹ → €
   - Profit Rate: ₹ → €
   - Component Material Rate/Kg: ₹ → €

2. 🔄 Calculations recalculate

3. ✅ Everything is in sync!
```

### 🎯 Symbol Update Logic:

**Smart Filtering:**
```javascript
// Only update "from" currency symbols (rate fields)
// Don't update "to" currency symbols (always $)

Rate/Kg field:     ₹ → € ✅ (updates)
$/Lbs field:       $ → $ ✅ (doesn't update - always $)
$/Piece field:     $ → $ ✅ (doesn't update - always $)
```

**Fields That Update:**
- ✅ Material: Rate/Kg
- ✅ Process (Bath): Rate/Kg
- ✅ Process (Bedding): Rate/Meter
- ✅ CSP: Rate/Piece
- ✅ Packaging: Rate/Unit
- ✅ Overhead: Rate (percentage or flat)
- ✅ Profit: Rate (percentage or flat)
- ✅ Component Materials: Rate/Kg

**Fields That Don't Update (Correct!):**
- ✅ $/Lbs (always $)
- ✅ $/Piece (always $)
- ✅ Result fields (always $)

### 🧪 Test It:

**Test 1: Material Symbol Update**
```
1. Clear cache (Ctrl+Shift+R)
2. Department: 22 - Bedding
3. Product Type: Piece
4. Currency From: INR (₹)
5. Add Material:
   - Fiber: Cotton
   - Rate/Kg field shows: ₹ [____]
   - Enter: 100
   - Field shows: ₹ 100 ✅

6. Change Currency From: EUR (€)
   → Symbol updates: € 100 ✅
   → Calculations update ✅

7. Change to USD ($)
   → Symbol updates: $ 100 ✅
```

**Test 2: Process Symbol Update**
```
1. Add Bedding Process:
   - Process: Dyeing
   - Rate/Meter field shows: ₹ [____]
   - Enter: 15

2. Change Currency:
   - INR: ₹ 15 ✅
   - EUR: € 15 ✅
   - USD: $ 15 ✅
```

**Test 3: Sets Component Symbols**
```
1. Product Type: Sets, 2 Components
2. Component 1 - Add Material:
   - Rate/Kg: ₹ 100

3. Component 2 - Add Material:
   - Rate/Kg: ₹ 80

4. Change Currency to EUR:
   → Component 1: € 100 ✅
   → Component 2: € 80 ✅
```

### 📊 Console Output:

```
💱 Currency From changed to: EUR
💱 Updating all currency symbols to: €
  ✅ Updated 5 currency symbols
🔄 Recalculating everything (Bath/Bedding, Piece/Sets)...
  ...
✅ All calculations updated!
```

### 🔧 Technical Implementation:

**Function:**
```javascript
function updateAllCurrencySymbols() {
    const newSymbol = getCurrencySymbol();
    const allSymbols = document.querySelectorAll('.symbol-left');
    
    allSymbols.forEach(span => {
        const input = span.parentElement?.querySelector('input');
        const dataAttr = input?.dataset.material || input?.dataset.process || ...;
        
        // Only update rate fields (not result fields)
        if (dataAttr && dataAttr.includes('rate')) {
            span.textContent = newSymbol; // Update!
        }
    });
}
```

**Call Sequence:**
```javascript
fromCurrency.addEventListener('change', () => {
    updateAllCurrencySymbols(); // 1. Update symbols first
    recalculateEverything();     // 2. Then recalculate
});
```

---

## 2026-01-23 - V2.17: Fixed Auto-Recalc for Bath/Bedding/Piece/Sets

### 🐞 Critical Bug Fix: Auto-Recalculation Not Working

**Problem:**
- Auto-recalculation wasn't finding Bath/Bedding material rows
- Component materials (Sets) weren't being recalculated
- Selectors were too generic: `.material-row` didn't specify which table

**Root Cause:**
```javascript
// OLD - Too generic, missed rows in specific tables:
const materialRows = document.querySelectorAll('.material-row');

// PROBLEM: Didn't look inside #bathMaterialTable or #beddingMaterialTable!
```

**Solution:**
```javascript
// NEW - Explicit selectors for both tables:
const materialRows = document.querySelectorAll(
    '#bathMaterialTable .material-row, #beddingMaterialTable .material-row'
);

const processRows = document.querySelectorAll(
    '#bathProcessTable .process-row, #beddingProcessTable .process-row'
);

// ✅ Now finds rows in BOTH Bath and Bedding tables!
```

### ✅ What's Fixed:

| Scenario | Before | After |
|----------|--------|-------|
| **Bath - Piece** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Bath - Sets** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Bedding - Piece** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Bedding - Sets** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Process (Bath)** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Process (Bedding)** | ❌ Not recalculating | ✅ Recalculates instantly |
| **Component Materials** | ❌ Not recalculating | ✅ Recalculates instantly |

### 🔍 Enhanced Logging:

Now when you change currency/exchange rate, you'll see:
```
🔄 Recalculating everything (Bath/Bedding, Piece/Sets)...
  Department: 22, Product Type: Sets
  🔄 Recalculating single material rows (Bath & Bedding)...
    Found 0 material rows
  🔄 Recalculating process rows (Bath & Bedding)...
    Found 2 process rows
  Recalculating 4 components...
    ✅ Component 1 recalculated
    ✅ Component 2 recalculated
    ✅ Component 3 recalculated
    ✅ Component 4 recalculated
  ✅ Single rows recalculated
✅ All calculations updated!
```

### 🧪 Complete Test Matrix:

#### Test 1: Bath - Piece
```
1. Department: 20 - Bath
2. Product Type: Piece
3. Add material with Rate/Kg
4. Change Exchange Rate
   ✅ Material $/Piece updates instantly!
```

#### Test 2: Bath - Sets
```
1. Department: 20 - Bath
2. Product Type: Sets, 2 Components
3. Add materials to components
4. Change Exchange Rate
   ✅ All component materials update instantly!
```

#### Test 3: Bedding - Piece
```
1. Department: 22 - Bedding
2. Product Type: Piece
3. Add material with Consumption Kg/Pc
4. Change Exchange Rate
   ✅ Material $/Piece updates instantly!
```

#### Test 4: Bedding - Sets
```
1. Department: 22 - Bedding
2. Product Type: Sets, 4 Components
3. Add materials to components (Fiber dropdown)
4. Change Exchange Rate
   ✅ All component materials update instantly!
5. Change Currency From INR to EUR
   ✅ All symbols and calculations update!
```

#### Test 5: Process Rows (Both Departments)
```
Bath Process (Rate/Kg):
  Change Exchange Rate → ✅ Updates!
  
Bedding Process (Rate/Meter):
  Change Exchange Rate → ✅ Updates!
```

---

## 2026-01-23 - V2.16b: Enhanced Auto-Recalculation (Final Polish)

### ✨ Enhanced Recalculation System
- Improved event listener implementation
- Better error handling during recalculations
- Cleaner code with removed duplicate inline handlers

### 🔄 Auto-Recalculation Triggers (ALL WORKING!):

1. **Currency From** changes → 🔄 Recalculate everything instantly
2. **Currency To** changes → 🔄 Recalculate everything instantly
3. **Exchange Rate** input → 🔄 Recalculate everything as you type
4. **Product Weight (PPW)** input → 🔄 Recalculate everything as you type
5. **Any material field** changes → 🔄 Recalculate that section
6. **Any process field** changes → 🔄 Recalculate that section
7. **Component materials** changes → 🔄 Recalculate component totals

### 🎯 User Experience:

**Seamless Real-Time Updates:**
```
Type Exchange Rate: 8
→ Calculations update

Type Exchange Rate: 83
→ Calculations update

Type Exchange Rate: 83.5
→ Calculations update

✅ No "Calculate" button needed!
✅ No delays!
✅ Everything updates instantly!
```

**Currency Switching:**
```
Select: INR (₹)
→ All symbols update to ₹
→ All calculations refresh

Change to: EUR (€)
→ All symbols update to €
→ All calculations refresh

✅ Smooth transition!
✅ No stale data!
```

### 🛠️ Code Improvements:

**Before:**
```html
<input oninput="recalculateAllMaterialRows()" />
<!-- Inline handlers, hard to maintain -->
```

**After:**
```javascript
// Centralized event listeners (DOMContentLoaded)
exchangeRate.addEventListener('input', recalculateEverything);
ppwField.addEventListener('input', recalculateEverything);
fromCurrency.addEventListener('change', recalculateEverything);
toCurrency.addEventListener('change', recalculateEverything);

// ✅ Clean, maintainable, testable!
```

### 🧪 Complete Test Flow:

```
1. Open calculator (Ctrl+Shift+R to clear cache)
2. Select Department: 22 - Bedding
3. Select Currency From: INR
4. Type Exchange Rate: 83.5
   ✅ Fields show ₹ symbol
   
5. Add a material:
   - Rate/Kg: 100
   - Consumption: 0.5
   - Waste: 5%
   ✅ $/Piece auto-calculates instantly!
   
6. Change Exchange Rate to 90
   ✅ $/Piece updates immediately!
   
7. Change Currency to EUR
   ✅ Symbol changes to €
   ✅ All values recalculate!
   
8. For Sets: Add components
   ✅ Component materials also auto-update!
   
9. Change any value anywhere
   ✅ Everything recalculates in real-time!
```

---

## 2026-01-23 - V2.16: Fixed Currency Switching Recalculation Bug

### 🐞 Bug Fix: Currency Change Not Triggering Recalculations

**Problem:**
- User enters data with INR currency
- User switches to EUR
- Currency symbol and calculations don't update!
- All dollar values remain unchanged

**Root Cause:**
- No event listeners on `fromCurrency` and `toCurrency` dropdowns
- Changing currency didn't trigger any recalculations
- Component materials (Sets) weren't being recalculated on exchange rate changes

**Solution:**
- ✅ Added `change` event listeners to both currency dropdowns
- ✅ Created `recalculateEverything()` function that:
  - Recalculates all single material rows
  - Recalculates all process rows
  - Recalculates all CSP rows
  - Recalculates all packaging rows
  - Recalculates all overhead rows
  - Recalculates all profit rows
  - **Recalculates all component materials (for Sets)**
- ✅ Enhanced exchange rate input to also recalculate component materials

### 🔄 What Triggers Recalculations Now:

1. **Currency From** dropdown change → Recalculate everything
2. **Currency To** dropdown change → Recalculate everything
3. **Exchange Rate** input change → Recalculate everything (including components)
4. **PPW** (Product Weight) input change → Recalculate materials

### 🧪 Test Scenario:

**Before (Broken):**
```
1. Select INR currency
2. Enter material: Rate/Kg = 100 INR
3. Exchange Rate = 83.5
4. $/Piece = $1.20 ✅

5. Change to EUR currency
6. $/Piece = $1.20 ❌ (WRONG! Still using INR symbol internally)
```

**After (Fixed):**
```
1. Select INR currency (₹)
2. Enter material: Rate/Kg = 100 INR
3. Exchange Rate = 83.5
4. $/Piece = $1.20 ✅

5. Change to EUR currency (€)
6. 🔄 Auto-recalculates!
7. Currency symbol updates: ₹ → €
8. $/Piece recalculates with new exchange rate ✅
```

### 📊 Component Materials (Sets) Also Fixed:

**Before:**
- Exchange rate changes didn't recalculate component materials
- Component $/Piece values stayed stale

**After:**
- Exchange rate changes → All components recalculate ✅
- Currency changes → All components recalculate ✅

### 🛡️ Similar Issues Prevented:

Checked and confirmed these fields properly trigger recalculations:
- ✅ Department Number (via existing event listeners)
- ✅ Department Name (via existing event listeners)
- ✅ Product Type (via toggleComponentsField)
- ✅ PPW / Product Weight (via oninput)
- ✅ Exchange Rate (enhanced with component recalc)
- ✅ Currency From (NEW!)
- ✅ Currency To (NEW!)

### 📝 Technical Details:

**New Function:**
```javascript
function recalculateEverything() {
    // Recalculate all single rows
    recalculateAllMaterialRows();
    
    // Recalculate component materials (Sets)
    if (productType === 'Sets') {
        for each component:
            calculateComponentMaterialRow(rowId, componentNum);
    }
}
```

**Event Listeners:**
```javascript
fromCurrency.addEventListener('change', recalculateEverything);
toCurrency.addEventListener('change', recalculateEverything);
exchangeRate.addEventListener('input', recalculateComponentMaterials);
```

---

## 2026-01-23 - V2.15: Hide Ends/Picks for Bedding Sets Program Details

### 🎯 Simplified Program Details for Bedding Sets
- **Removed:** Ends/Inch and Picks/Inch fields from Program Details when Product Type = Sets
- **Kept:** Average Set Thread Count (auto-calculated from components)
- **Rationale:** Ends/Inch and Picks/Inch are component-specific, not set-level metrics

### 📋 Program Details Field Visibility:

**Bedding - Piece:**
```
┌──────────────┬──────────────┬────────────────────┐
│ Ends/Inch    │ Picks/Inch   │ Thread Count       │
├──────────────┼──────────────┼────────────────────┤
│ [200      ]  │ [180      ]  │ [380      ] 🔒     │
│  ✏️ Edit     │  ✏️ Edit     │  Auto-calculated   │
└──────────────┴──────────────┴────────────────────┘
```

**Bedding - Sets:**
```
┌─────────────────────────────────────────┐
│ Average Set Thread Count                │
├─────────────────────────────────────────┤
│ [335                          ] 🔒      │
│ Auto-calculated from components         │
└─────────────────────────────────────────┘

(No Ends/Inch or Picks/Inch at set level)
```

### 🔧 Component-Level Fields (Still Available):
Each component in a Bedding Set still has:
- Component 1: Ends/Inch, Picks/Inch → Thread Count
- Component 2: Ends/Inch, Picks/Inch → Thread Count
- Component N: Ends/Inch, Picks/Inch → Thread Count

Average calculated across all components! ✅

### ✅ Logic:
```
IF Department = Bedding (22) AND Product Type = Piece:
  → Show: Ends/Inch, Picks/Inch, Thread Count
  
IF Department = Bedding (22) AND Product Type = Sets:
  → Hide: Ends/Inch, Picks/Inch
  → Show: Average Set Thread Count (auto-calculated)
  → Components have their own Ends/Inch, Picks/Inch fields
```

---

## 2026-01-23 - V2.14: L4.1 % of Cost and Bedding Piece Thread Count

### 📊 L4.1 Grand Total - % of Cost Display
- **Changed:** Sets L4.1 grand total now shows **% of Cost** instead of "All Components"
- Displays what percentage of the total product cost is materials
- Updates automatically when any section changes
- Matches the format of other section totals

**Before:**
```
Total: $ 5.250   |   All Components
```

**After:**
```
Total: $ 5.250   |   % of Cost: 32.45%
```

### 🧵 Bedding Piece - Thread Count Fields
- **Added:** Ends/Inch, Picks/Inch, Thread Count fields for Bedding Piece
- Previously only available in Sets components, now in single Piece as well!
- Thread Count auto-calculates: **Ends/Inch + Picks/Inch**
- Read-only Thread Count field (blue border, disabled input)

**Bedding Piece Fields:**
```
┌───────────────────────────────────────────────────────────┐
│ Ends/Inch  │ Picks/Inch │ Thread Count                          │
├─────────────├─────────────├──────────────────────────────────────────┤
│   [200]    │   [180]    │   [380] 🔒 (Ends + Picks)           │
│            │            │   Auto-calculated!                     │
└─────────────┴─────────────┴──────────────────────────────────────────┘
```

### 🔄 Department-Specific Fields:

**Bath (Dept 20) - Piece:**
- GSM
- Product Weight (grams)

**Bedding (Dept 22) - Piece:**
- Ends/Inch ✨ NEW!
- Picks/Inch ✨ NEW!
- Thread Count (auto) ✨ NEW!

**Bedding (Dept 22) - Sets:**
- Each component has Ends/Inch, Picks/Inch, Thread Count
- Average Thread Count calculated across all components

### ✅ Formula:
```
Thread Count = Ends/Inch + Picks/Inch

Example:
Ends/Inch: 200
Picks/Inch: 180
Thread Count: 200 + 180 = 380 ✨
```

---

## 2026-01-23 - V2.13: Fixed Component % of Cost and Output Functions

### ✅ Bug Fixes:

#### 1. **Component Materials % of Cost** (L4.1.1, L4.1.2, L4.1.3...)
- Fixed `calculateComponentTotal()` to calculate % of cost for each material row
- Each component now shows correct % breakdown
- Component total row displays sum = 100% with color coding (green = 100%, red ≠ 100%)
- Works for both Bath and Bedding components

#### 2. **Output Functions** (Preview, Print, Export)
- Updated `calculate()` function to collect Bedding-specific fields:
  - **Fiber** instead of Material Name
  - **Yarn Specification** added to material names
  - Handles component materials correctly for Sets
- Fixed material data collection from both `#bathMaterialTable` and `#beddingMaterialTable`
- Fixed process data collection from both `#bathProcessTable` and `#beddingProcessTable`
- Preview, Print, and Export now work correctly for Bedding!

### 📊 Component % of Cost Display:
```
Component 1: Fitted Sheet
  Material 1: Cotton (30s/1) - $1.18 - 59.0% ✅
  Material 2: Polyester (40s/1) - $0.82 - 41.0% ✅
  ───────────────────────────────────────────
  TOTAL: $2.00 - 100% ✅ (Green)
```

### 📝 Output Data Collection:
- **Bath Materials:** Material Name + Specification
- **Bedding Materials:** Fiber + (Yarn Spec)
- **Sets:** Component Name - Material Name
- **Process:** Works for both Bath (Rate/Kg) and Bedding (Rate/Meter)

---

## 2026-01-23 - V2.12: Bedding Process with Meter-Based Calculations

### 🏭 L4.2 Manufacturing/Process - Bedding-Specific
- **Separate process table for Bedding (Department 22)**
- Meter-based consumption instead of Kg-based

### 📏 Bedding Process Columns:
1. **Process Name** - Dropdown/Editable
2. **Consumption Meter/Piece** - Meters per piece
3. **Rate/Meter** - Cost per meter
4. **Wastage %** - Waste percentage
5. **$/Lbs** - Auto-calculated
6. **$/Piece** - Auto-calculated
7. **% of Cost** - Auto-calculated percentage
8. **Remarks** - Notes field

### 🔢 Bedding Process Formulas:
```
$/Lbs = (Rate/Meter × (1 + Wastage%/100)) ÷ (Exchange Rate × 2.2046)

$/Piece = (Consumption Meter/Pc × Rate/Meter × (1 + Wastage%/100)) ÷ Exchange Rate
```

### ✅ Example Calculation:
```
Process: Dyeing
Consumption: 2.5 meters/piece
Rate: ₹15.00 per meter
Wastage: 3%
Exchange Rate: 83.50

$/Lbs = (15.00 × 1.03) ÷ (83.50 × 2.2046) = $0.0840
$/Piece = (2.5 × 15.00 × 1.03) ÷ 83.50 = $0.4628
```

### 🔄 Department-Specific Tables:
- **Bath (Dept 20):** Process with Rate/Kg (original)
- **Bedding (Dept 22):** Process with Consumption Meter/Pc + Rate/Meter
- Automatic table switching based on department

---

## 2026-01-23 - V2.11: Bedding Sets Component Support

### 📦 Bedding Sets (Multi-Component)
- **Full support for Bedding Sets** with multiple components
- Each component has Bedding-specific material table
- Fiber dropdown in component materials
- Consumption Kg/Pc based calculations per component

### 🧵 Component Material Features:
- **Fiber dropdown** for each material row in components
- **Blends & Other** editable options work in components
- **Consumption Kg/Pc** field instead of Ratio% for Bedding
- **Department-aware headers** (Bath vs Bedding)

### 📊 Component Calculations:
```
Bedding Component Material:
  $/Lbs = (Rate/Kg × (1 + Waste%/100)) ÷ (Exchange Rate × 2.2046)
  $/Piece = (Consumption Kg/Pc × Rate/Kg × (1 + Waste%/100)) ÷ Exchange Rate
```

### ✅ Example - 4-Piece Bedding Set:
```
Component 1: Fitted Sheet
  - Thread Count: 380 (200 + 180)
  - Material: Cotton, Consumption 0.45 kg, Rate $2.50/kg, Waste 5%
  - $/Piece: $1.18

Component 2: Flat Sheet  
  - Thread Count: 380 (200 + 180)
  - Material: Cotton, Consumption 0.40 kg, Rate $2.50/kg, Waste 5%
  - $/Piece: $1.05

Component 3 & 4: Pillowcases
  - Thread Count: 290 each
  - Material: Polyester Blend, Consumption 0.15 kg each

Average Set Thread Count: 335 ✨
```

---

## 2026-01-23 - V2.10: Bedding Calculations with Consumption Kg/Pc

### 🧮 Updated Bedding Calculation Formulas
- **Consumption Kg/Pc** field instead of Ratio%
- Department-specific calculation logic

### 📐 Bedding Formulas:
```
$/Lbs = (Rate/Kg × (1 + Waste%/100)) ÷ (Exchange Rate × 2.2046)

$/Piece = (Consumption Kg/Pc × Rate/Kg × (1 + Waste%/100)) ÷ Exchange Rate
```

### 🧵 Enhanced Fiber Selection:
- **Cotton** - Fixed option
- **Polyester** - Fixed option
- **Blends** - Editable! (e.g., "60/40 Cotton/Poly")
- **Other** - Editable! (custom fiber type)

### ✅ Example Calculation:
```
Fiber: Cotton
Yarn Spec: 30s/1
Rate/Kg: $2.50
Consumption Kg/Pc: 0.45 kg
Waste%: 5%
Exchange Rate: 1.0

$/Lbs = (2.50 × 1.05) ÷ (1.0 × 2.2046) = $1.1916
$/Piece = (0.45 × 2.50 × 1.05) ÷ 1.0 = $1.1813
```

---

## 2026-01-23 - V2.9: Bedding Material Table with Fiber Dropdown

### 🧵 Bedding-Specific L4.1 Raw Materials Table
- **New table structure for Bedding (Department 22)**
- Separate material table from Bath department

### 📊 New Bedding Columns:
1. **Fiber** - Dropdown selection (Cotton, Polyester, Blends, Other)
2. **Yarn Specification** - Text input
3. **Rate/Kg** - Price per kilogram
4. **Consumption/Piece** - Material consumption per piece
5. **Waste%** - Waste percentage
6. **$/Lbs** - Auto-calculated
7. **$/Piece** - Auto-calculated
8. **% of Cost** - Auto-calculated percentage
9. **Remarks** - Notes field

### 🔽 Fiber Dropdown Options:
- **Cotton** - 100% cotton fiber
- **Polyester** - 100% polyester fiber
- **Blends** - Cotton/Polyester blend
- **Other** - Custom fiber type (shows editable input)

### 🔄 Department-Specific Tables:
- **Bath (Dept 20):** Material Name, Specification, Ratio%, Rate/Kg, etc.
- **Bedding (Dept 22):** Fiber dropdown, Yarn Specification, Consumption/Piece, etc.
- Automatic table switching based on department selection

### ✅ Features:
- Dropdown selection for fiber types
- "Other" option with custom text input
- Clean grid-based layout
- Department-aware material row creation

---

## 2026-01-21 - V2.8: Single Row Component Alignment

### 📊 Perfect Single Row Layout
- All component fields aligned in ONE horizontal row
- No wrapping to multiple lines
- Clean, professional appearance
- Horizontal scrolling for narrow screens

### 🎨 Layout Structure

**Bath Component (Single Row):**
```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ L4.1.1 - Component 1: [Bath Towel] │ GSM: [450] │ Weight: [900] │ Total: $3.15 │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Bedding Component (Single Row):**
```
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ L4.1.1 - Component 1: [Sheet] │ Ends: [200] │ Picks: [180] │ TC: [380] │ Total: $2.50 │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 🔧 Technical Changes
- Removed `flex-wrap: wrap` from container
- Added `flex-shrink: 0` to all field groups
- Added `overflow-x: auto` for horizontal scroll if needed
- Fixed width for component name input (150px)
- All elements maintain position in one row

### ✅ Benefits
- Clean, professional appearance
- Easy to scan all fields
- Consistent layout
- No unexpected wrapping
- Horizontal scroll for smaller screens

---

## 2026-01-21 - V2.7: Thread Count Formula & Averaging

### 🔢 Bedding Thread Count Formula
- **Component Thread Count = Ends/Inch + Picks/Inch**
- Auto-calculated when you enter Ends or Picks
- Readonly field (gray background)
- Instant calculation

### 📊 Average Set Thread Count
- **Average Set Thread Count = Average of all component thread counts**
- Formula: (TC1 + TC2 + TC3 + ...) / Number of Components
- Auto-calculated from all components
- Rounded to nearest integer

### 🎨 Bedding Component Header
```
L4.1.1 - Component 1: [Fitted Sheet]
  🔵 Ends/Inch: [200] (editable)
  🔵 Picks/Inch: [180] (editable)
  🔵 Thread Count: [380] (auto: 200+180) 🔒
  Total: $X.XX
```

### 📝 Example Calculation

**4-Piece Bedding Set:**
```
Component 1 (Fitted Sheet):
  Ends: 200, Picks: 180
  → Thread Count: 380

Component 2 (Flat Sheet):
  Ends: 200, Picks: 180
  → Thread Count: 380

Component 3 (Pillowcase 1):
  Ends: 150, Picks: 140
  → Thread Count: 290

Component 4 (Pillowcase 2):
  Ends: 150, Picks: 140
  → Thread Count: 290

Average Set Thread Count:
  (380 + 380 + 290 + 290) / 4 = 335 ✨
```

### 🔄 Bath vs Bedding

**Bath Sets:**
- Total Set Weight = Sum of weights
- Formula: W1 + W2 + W3 + ...

**Bedding Sets:**
- Average Set Thread Count = Average of thread counts
- Formula: (TC1 + TC2 + TC3 + ...) / N

### ✅ Benefits
- No manual thread count calculation
- Accurate formula (Ends × Picks)
- Meaningful average for the set
- Real-time updates

---

## 2026-01-21 - V2.6: Bedding Department Fields

### 🏭 Department-Specific Component Fields

**Bath (Department 20):**
- 🔵 GSM
- 🔵 Product Weight (grams)
- Auto-calculated: Total Set Weight

**Bedding (Department 22):**
- 🔵 Ends/Inch
- 🔵 Picks/Inch
- 🔵 Thread Count
- Auto-calculated: Total Thread Count

### 🎨 Component Header Layout

**Bath Component:**
```
L4.1.1 - Component 1: [Name] | 🔵 GSM: [450] | 🔵 Weight: [900] | Total
```

**Bedding Component:**
```
L4.1.1 - Component 1: [Name] | 🔵 Ends/Inch: [200] | 🔵 Picks/Inch: [180] | 🔵 Thread Count: [380] | Total
```

### ✨ Auto-Calculation

**Bath Sets:**
- Total Set Weight = Sum of all component weights
- Field: readonly, auto-calculated

**Bedding Sets:**
- Total Thread Count = Sum of all component thread counts
- Field: readonly, auto-calculated

### 🔵 Blue Styling
- All department-specific fields styled in Walmart Blue (#0071ce)
- Labels and inputs both blue
- Bold text for emphasis

### 📊 Example

**Bath 3-Piece Set:**
```
Component 1: Bath Towel - Weight: 900g
Component 2: Hand Towel - Weight: 500g
Component 3: Wash Cloth - Weight: 200g
──────────────────────────────────────
Total Set Weight: 1600g (auto-calculated)
```

**Bedding 4-Piece Sheet Set:**
```
Component 1: Fitted Sheet - Thread Count: 300
Component 2: Flat Sheet - Thread Count: 300
Component 3: Pillowcase 1 - Thread Count: 100
Component 4: Pillowcase 2 - Thread Count: 100
──────────────────────────────────────
Total Thread Count: 800 (auto-calculated)
```

---

## 2026-01-21 - V2.5: Auto-Calculated Total Set Weight

### ✨ Auto-Calculation Feature
- **Total Set Weight = Automatic Formula** (sum of all component weights)
- **Real-time updates** when any component weight changes
- **No manual input** - system calculates automatically

### 🔒 Field Behavior
- **Sets:** Total Set Weight field is readonly (gray background)
- **Piece:** Product Weight field remains editable (white background)
- Visual indicators: Gray background + "Auto-calculated" placeholder

### 🔢 Formula
```
Total Set Weight = Component 1 Weight + Component 2 Weight + ... + Component N Weight

Example:
  Component 1: 900g
  Component 2: 500g
  Component 3: 200g
  ──────────────────
  Total: 1600g (auto-calculated) ✨
```

### ⚡ Update Triggers
- Typing in any component weight field
- Changing component weight
- Clearing component weight
- Instant recalculation

### ✅ Benefits
- No calculation errors
- Always accurate totals
- Data consistency guaranteed
- Better user experience

---

## 2026-01-21 - V2.4: Single Row Blue GSM & Weight

### ✅ Layout Changes
- **Single row layout** for component headers - All fields in one horizontal line
- **Light gray background** (#f8f9fa) for component headers
- **Responsive flexbox** with wrapping for smaller screens

### 🔵 Blue Styling (Walmart Blue #0071ce)
- **GSM label:** Blue color
- **GSM input:** Blue border + Blue text + Bold
- **Product Weight label:** Blue color
- **Product Weight input:** Blue border + Blue text + Bold

### 🔄 Program Details Label
- **Piece:** "Product Weight (grams)"
- **Sets:** "Total Set Weight (grams)"
- Automatic switching based on product type

### 🎨 Header Structure
```
┌──────────────────────────────────────────────────────────────────────┐
│ L4.1.1 - Comp 1: [Name] │ 🔵GSM: [450] │ 🔵Weight: [900] │ Total │
└──────────────────────────────────────────────────────────────────────┘
```

### 📊 Result
- Clean, professional one-row design
- Consistent Walmart blue branding
- Easy to scan and use
- Responsive and mobile-friendly

---

## 2026-01-21 - V2.3: Component-Specific GSM & Weight

### ✅ Added
- **GSM field** in each component section header
- **Product Weight field** in each component section header
- **Component-specific calculations** - Each L4.1.X uses its own weight
- **Auto-recalculation** when component weight changes
- **Two-row header layout** for component sections

### 🔄 Changed
- **Product Weight label** changes to "Total Set Weight" for Sets
- **Material calculations** now use component-specific weight
- **L4.2, L4.3, L4.4** still use total set weight from program details
- Removed "Materials" text from component headers

### 🎨 Header Structure
```
Row 1: L4.1.1 - Component 1: [Bath Towel]    Total: $ 3.15
Row 2: GSM: [450]    Product Weight (grams): [900]
```

### 💡 Calculation Logic
- L4.1.1 uses Component 1 weight (e.g., 900g)
- L4.1.2 uses Component 2 weight (e.g., 500g)
- L4.1.3 uses Component 3 weight (e.g., 200g)
- L4.2/L4.3/L4.4 use Total Set Weight (e.g., 1600g)

### 📊 Result
- Accurate per-component material costing
- Different weights per component
- Flexible component configuration
- Clear cost breakdown

---

## 2026-01-21 - V2.2: Component Names in Section Headers

### ✅ Added
- **Component name input fields** in each section header
- Inline editable component names (e.g., "Bath Towel", "Hand Towel")
- Blue-bordered, bold input fields for component names
- Placeholder text for guidance

### 🔄 Restored
- **Separate material sections** per component (L4.1.1, L4.1.2, etc.)
- **Component-specific calculations** and totals
- **Individual "Add Material" buttons** per component
- **Grand total aggregation** (L4.1 Total)

### 🎨 Header Structure
```
L4.1.1 - Component 1: [Bath Towel] Materials    Total: $ 3.15
                      ↑
              Editable name field!
```

### 📊 Result
- Component naming + Separate calculations
- Best of both worlds!
- Professional UI with inline editing
- Clear cost breakdown per component

---

## 2026-01-21 - V2.1: Component Names + Simplified Materials (REVERTED)

### ✅ Added
- **Component name input fields** - Name each component (e.g., "Bath Towel", "Hand Towel")
- **Responsive grid layout** for component names (auto-fit)

### 🔄 Changed
- **Single L4.1 material section** - All materials in one place (instead of per-component)
- **Simplified workflow** - One "Add Material" button for all materials

### ❌ Removed
- Separate L4.1.1, L4.1.2, L4.1.N material sections
- Component-specific "Add Material" buttons
- Component material totals (now single total)

### 📊 Result
- Component naming for documentation
- Simpler material management
- Cleaner UI
- Single material cost calculation

---

## 2026-01-21 - Component-Based Material Sections

### ✅ Added
- **Separate material sections** for each component in Sets
- **L4.1.1, L4.1.2, L4.1.N** - Individual component material costs
- **L4.1 Total** - Aggregate of all component sections
- **Dynamic section generation** based on number of components

### 🔧 Fixed
- **Alignment issue** - GSM (Bath) and Thread Count (Bedding) now in same grid position
- Department-specific fields properly aligned in 3-column grid

### 📊 How It Works
**Piece Products:**
- Single L4.1 section with materials

**Sets Products (e.g., 3 components):**
- L4.1.1 - Component 1 Materials (Bath Towel)
- L4.1.2 - Component 2 Materials (Hand Towel)
- L4.1.3 - Component 3 Materials (Wash Cloth)
- L4.1 Total = Sum of all components

### 📦 Benefits
- Track material costs per component
- Different materials per component possible
- Clear cost breakdown
- Accurate aggregation

### 📝 Documentation
- Created `COMPONENT_SECTIONS_GUIDE.md` - Complete guide with examples

---

## 2026-01-21 - Piece/Sets Feature with Component Splitting

### ✅ Added
- **Product Type** field: Piece or Sets
- **Number of Components** field (shown only when Sets selected)
- **Automatic material splitting** for Sets based on number of components
- Works for both Bath (20) and Bedding (22) departments

### 📊 How It Works
- **Piece**: Normal calculation (e.g., single towel)
- **Sets**: Material cost divided by number of components (e.g., 3-piece towel set)
  - Total weight 900g ÷ 3 components = 300g per component
  - Material cost split equally across all components

### 📦 Example Use Cases
**Bath (20):**
- 3-Piece Towel Set (Bath + Hand + Wash)
- 6-Piece Luxury Set

**Bedding (22):**
- 4-Piece Sheet Set (Fitted + Flat + 2 Pillowcases)
- 7-Piece Comforter Set

### 🔧 Files Modified
- `index.html` - Added Product Type and Components fields
- `js/ui.js` - Updated material calculation to split by components
- Added `toggleComponentsField()` and `getComponentDivisor()` functions

### 📝 Documentation
- Created `PIECE_SETS_GUIDE.md` - Complete guide with examples

---

## 2026-01-21 - Smart Department Dropdowns

### ✅ Added
- **Smart cascading dropdowns** for Department Number and Department Name
- Auto-population based on selected Retail Market
- Two-way sync between department number and name fields
- `js/department-data.js` - Department data management system

### 📝 Current Departments
**US Market:**
- 20 - Bath
- 22 - Bedding

**Other Markets:**
- Ready to add departments as needed

### 🔄 Changed
- Converted Department Number from text input to dropdown (index.html)
- Converted Department Name from text input to dropdown (index.html)
- Added department-data.js script reference to index.html

### 🗑️ Removed
- demo-smart-dropdowns.html (temporary demo file)
- update-department-dropdowns.html (temporary template)
- SMART_DROPDOWNS_GUIDE.md (temporary guide)
- MERGE_GUIDE.md (unused guide)

### 📁 Current File Structure
```
Cost anlysis platform v2/
├── index.html                  Main calculator (with smart dropdowns)
├── analyze-excel.html          Excel analysis tool
├── compare-sheets.html         Sheet comparison tool
├── Final L4 Format.xlsx        Excel template
├── Logo.png                    Walmart logo
├── README.md                   Documentation
├── START_HERE.md               Quick start guide
│
├── css/
│   └── app.css                 Styling
│
└── js/
    ├── calculator.js           Core calculations
    ├── department-data.js      Smart dropdown data ⭐ NEW
    ├── exports-new.js          Export functionality
    ├── output.js               Display results
    └── ui.js                   User interface
```

### 🎯 How to Add More Departments

Edit `js/department-data.js` and add to the market's array:

```javascript
'US': [
    { number: '20', name: 'Bath' },
    { number: '22', name: 'Bedding' },
    { number: '23', name: 'Home Textiles' },  // Add new dept here
],
```

### 🧪 Testing
1. Open index.html
2. Select "United States" from Retail Market
3. Verify Department dropdowns show only 20 (Bath) and 22 (Bedding)
4. Select dept 20 → Name auto-selects "Bath"
5. Select dept 22 → Name auto-selects "Bedding"

---

**Ready for production!** 🚀
