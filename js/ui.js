/**
 * UI Controller for L4 Costing Calculator
 * Handles all DOM interactions and user input
 */

let yarnCount = 0;
let materialCount = 0;
let blendCount = 0;
let processCount = 0;
let cspCount = 0;
let packagingCount = 0;
let overheadCount = 0;
let profitCount = 0;
let chartInstance = null;

/**
 * Get currency symbol from selected currency
 */
function getCurrencySymbol() {
    const fromCurrency = document.getElementById('fromCurrency');
    if (!fromCurrency || !fromCurrency.value) return '₹'; // Default to INR
    
    const currencySymbols = {
        'USD': '$', 'EUR': '€', 'GBP': '£', 'INR': '₹', 'CNY': '¥',
        'JPY': '¥', 'KRW': '₩', 'VND': '₫', 'BDT': '৳', 'PKR': '₨',
        'MXN': '$', 'BRL': 'R$', 'CAD': 'C$', 'AUD': 'A$', 'CHF': 'CHF',
        'SGD': 'S$', 'HKD': 'HK$', 'THB': '฿', 'IDR': 'Rp', 'MYR': 'RM',
        'PHP': '₱', 'TRY': '₺', 'ZAR': 'R', 'AED': 'د.إ', 'SAR': '﷼'
    };
    
    return currencySymbols[fromCurrency.value] || fromCurrency.value;
}

/**
 * Calculate grand total across all L4 sections
 */
function calculateGrandTotal() {
    let grandTotal = 0;
    
    // L4.1 Material Total
    const materialRows = document.querySelectorAll('.material-row');
    materialRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // L4.2 Process Total
    const processRows = document.querySelectorAll('.process-row');
    processRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-process="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // L4.3 CSP Total
    const cspRows = document.querySelectorAll('.csp-row');
    cspRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-csp="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // L4.4 Packaging Total
    const packagingRows = document.querySelectorAll('.packaging-row');
    packagingRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-packaging="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // L4.5 Overhead Total
    const overheadRows = document.querySelectorAll('.overhead-row');
    overheadRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-overhead="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // L4.6 Profit Total
    const profitRows = document.querySelectorAll('.profit-row');
    profitRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-profit="dollarpiece"]').value) || 0;
        grandTotal += dollarPiece;
    });
    
    // Add Defective Allowance
    const defectiveAllowance = parseFloat(document.getElementById('defectiveAllowanceAmount')?.value) || 0;
    grandTotal += defectiveAllowance;
    
    return grandTotal;
}

/**
 * Update all section header displays with current totals and % of cost
 */
function updateAllSectionHeaders() {
    const grandTotal = calculateGrandTotal();
    
    // Update each section's header display
    const sections = [
        { id: 'materialTotalDisplay', selector: '.material-row', attr: 'data-material' },
        { id: 'processTotalDisplay', selector: '.process-row', attr: 'data-process' },
        { id: 'cspTotalDisplay', selector: '.csp-row', attr: 'data-csp' },
        { id: 'packagingTotalDisplay', selector: '.packaging-row', attr: 'data-packaging' },
        { id: 'overheadTotalDisplay', selector: '.overhead-row', attr: 'data-overhead' },
        { id: 'profitTotalDisplay', selector: '.profit-row', attr: 'data-profit' }
    ];
    
    sections.forEach(section => {
        let sectionTotal = 0;
        const rows = document.querySelectorAll(section.selector);
        rows.forEach(row => {
            const dollarPiece = parseFloat(row.querySelector(`[${section.attr}="dollarpiece"]`).value) || 0;
            sectionTotal += dollarPiece;
        });
        
        // For profit section, add defective allowance
        if (section.id === 'profitTotalDisplay') {
            const defectiveAllowance = parseFloat(document.getElementById('defectiveAllowanceAmount')?.value) || 0;
            sectionTotal += defectiveAllowance;
        }
        
        const percentOfCost = grandTotal > 0 ? (sectionTotal / grandTotal * 100) : 0;
        const headerDisplay = document.getElementById(section.id);
        if (headerDisplay) {
            if (grandTotal > 0) {
                headerDisplay.innerHTML = `Total: $ ${sectionTotal.toFixed(3)} <span style="margin-left: 20px; padding-left: 20px; border-left: 2px solid #0071ce; color: #e67e22; font-weight: bold;">% of Cost: ${percentOfCost.toFixed(3)}%</span>`;
            } else {
                headerDisplay.innerHTML = `Total: $ ${sectionTotal.toFixed(3)}`;
            }
        }
    })
}

/**
 * Generate output when Calculate button is clicked
 */
function calculate() {
    try {
        console.log('Calculate function called!');
        
        // Update program details and date/time
        updateProgramDetails();
        updateOutputDateTime();
        
        // Get grand total from all L4 sections
        const grandTotal = calculateGrandTotal();
        console.log('Grand Total:', grandTotal);
        
        // Collect all L4 section data
        const l4Data = {
            material: { total: 0, items: [] },
            process: { total: 0, items: [] },
            csp: { total: 0, items: [] },
            packaging: { total: 0, items: [] },
            overhead: { total: 0, items: [] },
            profit: { total: 0, items: [] }
        };
        
        // Collect material data (both single and component materials)
        const productType = document.getElementById('productType')?.value;
        const deptNumber = document.getElementById('deptNumber')?.value;
        
        if (productType === 'Sets') {
            // Collect from all component sections
            const numComponents = parseInt(document.getElementById('numComponents')?.value) || 1;
            for (let i = 1; i <= numComponents; i++) {
                const container = document.getElementById(`materialInputs-${i}`);
                if (container) {
                    const componentName = document.getElementById(`componentName-${i}`)?.value || `Component ${i}`;
                    container.querySelectorAll('.material-row').forEach(row => {
                        const dollarPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
                        let name = '';
                        
                        // Get name based on department
                        if (deptNumber === '22') {
                            // Bedding: Use Fiber
                            const fiber = row.querySelector('[data-material="fiber"]')?.value || 'Fiber';
                            const yarnSpec = row.querySelector('[data-material="yarnspec"]')?.value || '';
                            name = yarnSpec ? `${fiber} (${yarnSpec})` : fiber;
                        } else {
                            // Bath: Use Material Name
                            name = row.querySelector('[data-material="name"]')?.value || 'Material';
                        }
                        
                        l4Data.material.total += dollarPiece;
                        l4Data.material.items.push({ name: `${componentName} - ${name}`, cost: dollarPiece });
                    });
                }
            }
        } else {
            // Collect from single material section
            document.querySelectorAll('#bathMaterialTable .material-row, #beddingMaterialTable .material-row').forEach(row => {
                const dollarPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
                let name = '';
                
                // Get name based on department
                if (deptNumber === '22') {
                    // Bedding: Use Fiber
                    const fiber = row.querySelector('[data-material="fiber"]')?.value || 'Fiber';
                    const yarnSpec = row.querySelector('[data-material="yarnspec"]')?.value || '';
                    name = yarnSpec ? `${fiber} (${yarnSpec})` : fiber;
                } else {
                    // Bath: Use Material Name
                    name = row.querySelector('[data-material="name"]')?.value || 'Material';
                }
                
                l4Data.material.total += dollarPiece;
                l4Data.material.items.push({ name, cost: dollarPiece });
            });
        }
        
        // Collect process data (from both Bath and Bedding tables)
        document.querySelectorAll('#bathProcessTable .process-row, #beddingProcessTable .process-row').forEach(row => {
            const dollarPiece = parseFloat(row.querySelector('[data-process="dollarpiece"]')?.value) || 0;
            const name = row.querySelector('[data-process="name"]')?.value || 'Process';
            l4Data.process.total += dollarPiece;
            l4Data.process.items.push({ name, cost: dollarPiece });
        });
        
        // Collect CSP data
        document.querySelectorAll('.csp-row').forEach(row => {
            const dollarPiece = parseFloat(row.querySelector('[data-csp="dollarpiece"]').value) || 0;
            const name = row.querySelector('[data-csp="name"]').value || 'CSP';
            l4Data.csp.total += dollarPiece;
            l4Data.csp.items.push({ name, cost: dollarPiece });
        });
        
        // Collect packaging data
        document.querySelectorAll('.packaging-row').forEach(row => {
            const dollarPiece = parseFloat(row.querySelector('[data-packaging="dollarpiece"]').value) || 0;
            const name = row.querySelector('[data-packaging="name"]').value || 'Packaging';
            l4Data.packaging.total += dollarPiece;
            l4Data.packaging.items.push({ name, cost: dollarPiece });
        });
        
        // Collect overhead data
        document.querySelectorAll('.overhead-row').forEach(row => {
            const dollarPiece = parseFloat(row.querySelector('[data-overhead="dollarpiece"]').value) || 0;
            const name = row.querySelector('[data-overhead="name"]').value || 'Overhead';
            l4Data.overhead.total += dollarPiece;
            l4Data.overhead.items.push({ name, cost: dollarPiece });
        });
        
        // Collect profit data
        document.querySelectorAll('.profit-row').forEach(row => {
            const dollarPiece = parseFloat(row.querySelector('[data-profit="dollarpiece"]')?.value) || 0;
            const name = row.querySelector('[data-profit="name"]')?.value || 'Profit';
            l4Data.profit.total += dollarPiece;
            l4Data.profit.items.push({ name, cost: dollarPiece });
        });
        
        // Add Defective Allowance to profit data
        const defectiveAllowance = parseFloat(document.getElementById('defectiveAllowanceAmount')?.value) || 0;
        const defectivePercent = parseFloat(document.getElementById('defectiveAllowance')?.value) || 0;
        if (defectiveAllowance > 0) {
            l4Data.profit.total += defectiveAllowance;
            l4Data.profit.items.push({ 
                name: `Defective Allowance (${defectivePercent}%)`, 
                cost: defectiveAllowance 
            });
        }
        
        // Store data for later use
        window.calculatedData = { l4Data, grandTotal };
        console.log('Stored data:', window.calculatedData);
        
        // Update Total and Difference in input form
        updateTotalAndDifference(grandTotal);
        
        alert('✅ Calculation complete! Click Preview to see results.');
        console.log('✅ Calculation complete! Click Preview to see results.');
        
    } catch (error) {
        console.error('Error during calculation:', error);
        alert('Error generating output. Please check your inputs.');
    }
}

/**
 * Update Total and Difference in input form
 */
function updateTotalAndDifference(grandTotal) {
    const fobQuoted = parseFloat(document.getElementById('fobQuoted')?.value) || 0;
    const totalDisplay = document.getElementById('totalDisplay');
    const differenceDisplay = document.getElementById('differenceDisplay');
    
    if (totalDisplay) {
        totalDisplay.value = grandTotal.toFixed(3);
    }
    
    if (differenceDisplay && fobQuoted > 0) {
        const difference = grandTotal - fobQuoted;
        const differencePercent = (difference / fobQuoted * 100);
        const sign = difference > 0 ? '+' : '';
        
        differenceDisplay.value = `${sign}${differencePercent.toFixed(3)}%`;
        
        // Color code
        if (grandTotal > fobQuoted) {
            differenceDisplay.style.color = 'red';
        } else {
            differenceDisplay.style.color = 'green';
        }
    }
}

/**
 * Show preview modal
 */
function showPreview() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        const { l4Data, grandTotal } = window.calculatedData;
    
        // Update program details and date/time
        updateProgramDetails();
        updateOutputDateTime();
        
        // Generate all outputs
        generateL2Output(l4Data, grandTotal);
        generateL3Output(l4Data, grandTotal);
        generateL4Output(l4Data, grandTotal);
        generatePieChart(l4Data, grandTotal);
    
    // Clone the output panel content into preview modal
        const outputPanel = document.getElementById('outputPanel');
        const previewContent = document.getElementById('previewContent');
        
        if (!outputPanel) {
            console.error('Output panel not found!');
            alert('Error: Output panel not found');
            return;
        }
        
        if (!previewContent) {
            console.error('Preview content not found!');
            alert('Error: Preview content not found');
            return;
        }
        
        console.log('Cloning content...');
        previewContent.innerHTML = outputPanel.innerHTML;
        console.log('Content cloned successfully');
    
        // Show modal
        const modal = document.getElementById('previewModal');
        if (!modal) {
            alert('ERROR: Modal element not found!');
            return;
        }
        
        modal.classList.add('show');
        console.log('Modal should be visible now');
        
        // Redraw pie chart in the cloned canvas
        setTimeout(() => {
            try {
                const previewCanvas = previewContent.querySelector('#costPieChart');
                if (previewCanvas) {
                    console.log('Redrawing pie chart in preview');
                    const ctx = previewCanvas.getContext('2d');
                    drawPieChartOnCanvas(ctx, previewCanvas, l4Data, grandTotal);
                } else {
                    console.error('Preview canvas not found');
                }
            } catch (error) {
                console.error('Error redrawing pie chart:', error);
            }
        }, 100);
        
    } catch (error) {
        alert('ERROR in showPreview: ' + error.message);
        console.error('Preview error:', error);
    }
}

/**
 * Close preview modal
 */
function closePreview() {
    document.getElementById('previewModal').classList.remove('show');
    console.log('Modal closed');
}

/**
 * Print output
 */
function printOutput() {
    console.log('printOutput called');
    console.log('calculatedData:', window.calculatedData);
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    // Generate output first
    const { l4Data, grandTotal} = window.calculatedData;
    updateProgramDetails();
    updateOutputDateTime();
    generateL2Output(l4Data, grandTotal);
    generateL3Output(l4Data, grandTotal);
    generateL4Output(l4Data, grandTotal);
    generatePieChart(l4Data, grandTotal);
    
    // Show output panel temporarily for printing
    const outputPanel = document.getElementById('outputPanel');
    outputPanel.style.display = 'block';
    
    // Print
    window.print();
    
    // Hide again after print dialog
    setTimeout(() => {
        outputPanel.style.display = 'none';
    }, 100);
}

// Export functions are now in exports-new.js

// Pre-filled process options (editable dropdown)
const processOptions = [
    'Weaving',
    'Fabric Dyeing',
    'Fabric Printing',
    'Any Additional Processing',
    'Yarn Dyeing',
    'Fabric Treatment (Brushing / Peaching)',
    'Other'
];

// Pre-filled CSP options (editable dropdown)
const cspOptions = [
    'Cut',
    'Sew',
    'Pack',
    'Embroidery'
];

// Pre-filled Packaging & Trims options (editable dropdown)
const packagingOptions = [
    'Carton Box Outer',
    'PDQ',
    'Pallet',
    'DPCI Label / carton Labels',
    'Poly Bag stickers / Labels',
    'Desiccant',
    'Polybag',
    'Velcro (Hook & loop) per piece',
    'Inner stiffeners',
    'Belly band / Hang tag / C-card',
    'Trims',
    'Wash Care Label, UPC Label',
    'RFID',
    'Sewing Thread',
    'Other Packaging'
];

// Pre-filled Over Heads options (editable dropdown)
const overheadOptions = [
    'Power',
    'Wages',
    'Operation Costs',
    'Depreciation',
    'Other Fixed Overheads',
    'Defective Allowance',
    'Inland Freight (rail / road)',
    'Average Origin Charges'
];

// Pre-filled Profit options (editable dropdown)
const profitOptions = [
    'Profit',
    'Govt Incentives'
];

// Initialize the application
window.addEventListener('DOMContentLoaded', () => {
    initializeForm();
    updateAllSectionHeaders(); // Initialize header displays
    updateOutputDateTime(); // Initialize date/time
    
    // Initialize all total rows to show even when empty
    calculateBlendTotal();
    recalculateAllMaterials();
    recalculateAllProcesses();
    recalculateAllCSPs();
    recalculateAllPackaging();
    recalculateAllOverheads();
    recalculateAllProfits();
    
    console.log('🐶 L4 Costing Calculator loaded!');
});

/**
 * Update output date and time with timezone (single line)
 */
function updateOutputDateTime() {
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    // Get timezone abbreviation
    const tzAbbr = new Date().toLocaleTimeString('en-us', {timeZoneName:'short'}).split(' ')[2] || 'UTC';
    
    const dateTimeHTML = `${day} ${month} ${year} | ${hours}:${minutes} ${tzAbbr}`;
    
    const outputDateTime = document.getElementById('outputDateTime');
    if (outputDateTime) {
        outputDateTime.innerHTML = dateTimeHTML;
    }
}

/**
 * Update program details in output (department-aware)
 * Bath (20): Shows GSM, PPW
 * Bedding (22): Shows Thread Count, Consumption
 */
function updateProgramDetails() {
    const retailMarket = document.getElementById('retailMarket')?.value || '-';
    const deptNumber = document.getElementById('deptNumber')?.value || '-';
    const deptName = document.getElementById('deptName')?.value || '-';
    const country = document.getElementById('countryOfOrigin')?.value || '-';
    const supplier = document.getElementById('supplierName')?.value || '-';
    const program = document.getElementById('programDescription')?.value || '-';
    const dimension = document.getElementById('productDimension')?.value || '-';
    const productType = document.getElementById('productType')?.value || '-';
    const currencyFrom = document.getElementById('fromCurrency')?.value || '-';
    const currencyTo = document.getElementById('toCurrency')?.value || '-';
    const exchange = document.getElementById('exchangeRate')?.value || '-';
    const fobQuoted = document.getElementById('fobQuoted')?.value || '-';
    
    // Department-specific fields
    let deptSpecificRow = '';
    
    if (deptNumber === '22') {
        // Bedding: Thread Count & Consumption
        const threadCount = document.getElementById('threadCount')?.value || '-';
        let consumption = '-';
        
        if (productType === 'Sets') {
            consumption = document.getElementById('processConsumptionTotal')?.value || '-';
        } else {
            consumption = document.getElementById('processConsumption')?.value || '-';
        }
        
        deptSpecificRow = `
            <tr>
                <td style="font-weight: bold;">Size:</td><td>${dimension}</td>
                <td style="font-weight: bold; padding-left: 6px;">Thread Count:</td><td>${threadCount}</td>
                <td style="font-weight: bold; padding-left: 6px;">Consumption:</td><td>${consumption} m/pc</td>
            </tr>
        `;
    } else {
        // Bath (default): GSM & PPW
        const gsm = document.getElementById('gsm')?.value || '-';
        const ppw = document.getElementById('ppw')?.value || '-';
        
        deptSpecificRow = `
            <tr>
                <td style="font-weight: bold;">Size:</td><td>${dimension}</td>
                <td style="font-weight: bold; padding-left: 6px;">GSM:</td><td>${gsm}</td>
                <td style="font-weight: bold; padding-left: 6px;">PPW:</td><td>${ppw}g</td>
            </tr>
        `;
    }
    
    // Calculate difference before template
    const total = window.calculatedData?.grandTotal || 0;
    const fobValue = parseFloat(fobQuoted) || 0;
    const difference = total - fobValue;
    const differencePercent = fobValue > 0 ? (difference / fobValue * 100) : 0;
    const differenceColor = total > fobValue ? 'red' : 'green';
    const differenceSign = difference > 0 ? '+' : '';
    const differenceText = `${differenceSign}${differencePercent.toFixed(3)}%`;
    
    const detailsHTML = `
        <table style="width: 100%; font-size: 0.48rem; line-height: 1.1;">
            <tr>
                <td style="font-weight: bold; width: 55px;">Market:</td><td style="width: 25%;">${retailMarket}</td>
                <td style="font-weight: bold; width: 40px; padding-left: 6px;">Dept:</td><td style="width: 20%;">${deptNumber}</td>
                <td style="font-weight: bold; width: 40px; padding-left: 6px;">Name:</td><td>${deptName}</td>
            </tr>
            <tr>
                <td style="font-weight: bold;">Country:</td><td>${country}</td>
                <td style="font-weight: bold; padding-left: 6px;">Supplier:</td><td colspan="3">${supplier}</td>
            </tr>
            <tr>
                <td style="font-weight: bold;">Program:</td><td colspan="5">${program}</td>
            </tr>
            ${deptSpecificRow}
            <tr>
                <td style="font-weight: bold;">From:</td><td>${currencyFrom}</td>
                <td style="font-weight: bold; padding-left: 6px;">To:</td><td>${currencyTo}</td>
                <td style="font-weight: bold; padding-left: 6px;">Rate:</td><td>${exchange}</td>
            </tr>
            <tr>
                <td style="font-weight: bold;">FOB Quoted:</td><td>$${fobQuoted}</td>
                <td style="font-weight: bold; padding-left: 6px;">Total:</td><td style="font-weight: bold;">$${total.toFixed(3)}</td>
                <td style="font-weight: bold; padding-left: 6px;">Difference:</td><td style="font-weight: bold; color: ${differenceColor};">${differenceText}</td>
            </tr>
        </table>
    `;
    
    const programDetails = document.getElementById('programDetails');
    if (programDetails) {
        programDetails.innerHTML = detailsHTML;
    }
}

/**
 * Initialize all form inputs
 */
function initializeForm() {
    // Don't add any default yarn rows - user will add their own
    // addYarnRow();
    // addYarnRow();
    // addYarnRow();

    // Initialize manufacturing inputs
    initializeManufacturing();
    
    // Initialize finishing inputs
    initializeFinishing();
    
    // Initialize packaging inputs
    initializePackaging();
    
    // Initialize overhead inputs
    initializeOverhead();
    
    // Initialize blend calculation listeners
    initializeBlendListeners();
}

/**
 * Add a material input row
 */
function addMaterialRow() {
    console.log('Add Material Row called');
    materialCount++;
    
    // Check department to determine which container and row type
    const deptNumber = document.getElementById('deptNumber')?.value;
    const currencySymbol = getCurrencySymbol();
    
    let container, row;
    
    if (deptNumber === '22') {
        // Bedding: Use Bedding-specific container and row structure
        container = document.getElementById('materialInputsBedding');
        if (!container) {
            console.error('materialInputsBedding container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'material-row';
        row.id = `material-${materialCount}`;
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '120px 150px 100px 100px 80px 90px 90px 90px 150px 40px';
        row.style.gap = '8px';
        row.style.marginBottom = '8px';
        row.innerHTML = `
            <select data-material="fiber" data-material-id="${materialCount}" onchange="handleFiberChange(${materialCount})" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                <option value="">Select Fiber</option>
                <option value="Cotton">Cotton</option>
                <option value="Polyester">Polyester</option>
                <option value="Blends">Blends</option>
                <option value="Other">Other</option>
            </select>
            <input type="text" placeholder="Yarn Spec" data-material="yarnspec" data-material-id="${materialCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-material="ratekg" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding-left: 25px;" />
            </div>
            <input type="number" step="0.001" placeholder="Kg/Pc" data-material="consumption" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-material="waste" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-material="dollarlbs" data-material-id="${materialCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-material="dollarpiece" data-material-id="${materialCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-material="percent" data-material-id="${materialCount}" readonly style="padding-right: 25px; background: #f5f5f5;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-material="remarks" data-material-id="${materialCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <button class="btn-remove" onclick="removeMaterialRow(${materialCount})" style="background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 18px; width: 30px; height: 30px;">×</button>
        `;
        
    } else {
        // Bath or default: Use original container and row structure
        container = document.getElementById('materialInputs');
        if (!container) {
            console.error('materialInputs container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'material-row';
        row.id = `material-${materialCount}`;
        row.innerHTML = `
            <input type="text" placeholder="Material name" data-material="name" data-material-id="${materialCount}" />
            <input type="text" placeholder="Specification" data-material="spec" data-material-id="${materialCount}" />
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-material="ratio" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-material="ratekg" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding-left: 25px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-material="waste" data-material-id="${materialCount}" oninput="calculateMaterialRow(${materialCount})" style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-material="dollarlbs" data-material-id="${materialCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-material="dollarpiece" data-material-id="${materialCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-material="percent" data-material-id="${materialCount}" readonly style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-material="remarks" data-material-id="${materialCount}" />
            <button class="btn-remove" onclick="removeMaterialRow(${materialCount})">×</button>
        `;
    }
    
    container.appendChild(row);
    console.log('Material row added:', materialCount, 'for dept:', deptNumber);
    recalculateAllMaterials();
}

function removeMaterialRow(id) {
    const row = document.getElementById(`material-${id}`);
    if (row) {
        row.remove();
        recalculateAllMaterials();
    }
}

// Handle Fiber dropdown change for Bedding
function handleFiberChange(id) {
    const fiberSelect = document.querySelector(`[data-material="fiber"][data-material-id="${id}"]`);
    const row = document.getElementById(`material-${id}`);
    
    if (!fiberSelect || !row) return;
    
    const selectedValue = fiberSelect.value;
    
    // Check if custom input already exists
    let customInput = row.querySelector('.fiber-custom-input');
    
    if (selectedValue === 'Blends' || selectedValue === 'Other') {
        // Show custom input for "Blends" or "Other"
        if (!customInput) {
            customInput = document.createElement('input');
            customInput.type = 'text';
            customInput.className = 'fiber-custom-input';
            customInput.placeholder = selectedValue === 'Blends' ? 'e.g., 60/40 Cotton/Poly' : 'Enter fiber type';
            customInput.style.cssText = 'padding: 8px; border: 1px solid #0071ce; border-radius: 4px; margin-left: 5px; width: 110px;';
            customInput.dataset.material = 'fiberCustom';
            customInput.dataset.materialId = id;
            
            // Insert after the dropdown
            fiberSelect.parentNode.appendChild(customInput);
        } else {
            // Update placeholder based on selection
            customInput.placeholder = selectedValue === 'Blends' ? 'e.g., 60/40 Cotton/Poly' : 'Enter fiber type';
        }
        customInput.style.display = 'inline-block';
    } else {
        // Hide custom input if it exists
        if (customInput) {
            customInput.style.display = 'none';
        }
    }
}

/**
 * Calculate material row values ($/Lbs, $/Piece)
 * 
 * BATH Formula (with Waste):
 * - $/Lbs = (Rate/Kg × (1 + Waste%/100)) ÷ (Exchange Rate × 2.2046)
 * - $/Piece = (Rate/Kg × (PPW_grams/1000) × (Ratio%/100) × (1 + Waste%/100)) ÷ Exchange Rate
 * 
 * BEDDING Formula (with Consumption Kg/Pc):
 * - $/Lbs = (Rate/Kg × (1 + Waste%/100)) ÷ (Exchange Rate × 2.2046)
 * - $/Piece = (Consumption Kg/Pc × Rate/Kg × (1 + Waste%/100)) ÷ Exchange Rate
 */
function calculateMaterialRow(id) {
    try {
        const deptNumber = document.getElementById('deptNumber')?.value;
        const rateKg = parseFloat(document.querySelector(`[data-material="ratekg"][data-material-id="${id}"]`)?.value) || 0;
        const wastePercent = parseFloat(document.querySelector(`[data-material="waste"][data-material-id="${id}"]`)?.value) || 0;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value) || 1;
        
        // Waste factor: 1 + (Waste% / 100)
        const wasteFactor = 1 + (wastePercent / 100);
        
        let dollarLbs, dollarPiece;
        
        if (deptNumber === '22') {
            // BEDDING: Use Consumption Kg/Pc
            const consumptionKgPc = parseFloat(document.querySelector(`[data-material="consumption"][data-material-id="${id}"]`)?.value) || 0;
            
            console.log(`Bedding Material ${id}: Consumption=${consumptionKgPc} Kg/Pc, Rate=${rateKg}, Waste=${wastePercent}%, ExRate=${exchangeRate}`);
            
            // $/Lbs = (Rate/Kg × Waste Factor) ÷ (Exchange Rate × 2.2046)
            dollarLbs = (rateKg * wasteFactor) / (exchangeRate * 2.2046);
            
            // $/Piece = (Consumption Kg/Pc × Rate/Kg × Waste Factor) ÷ Exchange Rate
            dollarPiece = (consumptionKgPc * rateKg * wasteFactor) / exchangeRate;
            
            console.log(`  $/Lbs=${dollarLbs.toFixed(4)}, $/Piece=${dollarPiece.toFixed(4)}`);
            
        } else {
            // BATH: Use Ratio% and PPW
            const ratioPercent = parseFloat(document.querySelector(`[data-material="ratio"][data-material-id="${id}"]`)?.value) || 0;
            const ppw = parseFloat(document.getElementById('ppw')?.value) || 0;
            
            // Get component divisor (1 for Piece, N for Sets with N components)
            const componentDivisor = typeof getComponentDivisor === 'function' ? getComponentDivisor() : 1;
            
            console.log(`Bath Material ${id}: Ratio=${ratioPercent}%, Rate=${rateKg}, Waste=${wastePercent}%, PPW=${ppw}g, Components=${componentDivisor}, ExRate=${exchangeRate}`);
            
            // $/Lbs = (Rate/Kg × Waste Factor) ÷ (Exchange Rate × 2.2046)
            dollarLbs = (rateKg * wasteFactor) / (exchangeRate * 2.2046);
            
            // $/Piece = (Rate/Kg × (PPW/1000) × (Ratio/100) × Waste Factor) ÷ (Exchange Rate × Component Divisor)
            const ppwKg = ppw / 1000;
            const ratioFactor = ratioPercent / 100;
            dollarPiece = (rateKg * ppwKg * ratioFactor * wasteFactor) / (exchangeRate * componentDivisor);
            
            console.log(`  $/Lbs=${dollarLbs.toFixed(4)}, $/Piece=${dollarPiece.toFixed(4)} (÷${componentDivisor} components)`);
        }
        
        document.querySelector(`[data-material="dollarlbs"][data-material-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-material="dollarpiece"][data-material-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        // Recalculate all percentages and totals
        recalculateAllMaterials();
    } catch (error) {
        console.error(`Error calculating material row ${id}:`, error);
    }
}

/**
 * Recalculate all material rows when PPW or Exchange Rate changes
 */
function recalculateAllMaterialRows() {
    console.log('  🔄 Recalculating single material rows (Bath & Bedding)...');
    
    // Recalculate materials from both Bath and Bedding tables
    const materialRows = document.querySelectorAll('#bathMaterialTable .material-row, #beddingMaterialTable .material-row');
    console.log(`    Found ${materialRows.length} material rows`);
    
    materialRows.forEach(row => {
        const idMatch = row.id.match(/material-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculateMaterialRow(id);
        }
    });
    
    console.log('  🔄 Recalculating process rows (Bath & Bedding)...');
    
    // Recalculate processes from both Bath and Bedding tables
    const processRows = document.querySelectorAll('#bathProcessTable .process-row, #beddingProcessTable .process-row');
    console.log(`    Found ${processRows.length} process rows`);
    
    processRows.forEach(row => {
        const idMatch = row.id.match(/process-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculateProcessRow(id);
        }
    });
    
    // Recalculate CSPs
    const cspRows = document.querySelectorAll('.csp-row');
    cspRows.forEach(row => {
        const idMatch = row.id.match(/csp-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculateCSPRow(id);
        }
    });
    
    // Recalculate Packaging
    const packagingRows = document.querySelectorAll('.packaging-row');
    packagingRows.forEach(row => {
        const idMatch = row.id.match(/packaging-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculatePackagingRow(id);
        }
    });
    
    // Recalculate Overheads
    const overheadRows = document.querySelectorAll('.overhead-row');
    overheadRows.forEach(row => {
        const idMatch = row.id.match(/overhead-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculateOverheadRow(id);
        }
    });
    
    // Recalculate Profits
    const profitRows = document.querySelectorAll('.profit-row');
    profitRows.forEach(row => {
        const idMatch = row.id.match(/profit-(\d+)/);
        if (idMatch) {
            const id = parseInt(idMatch[1]);
            calculateProfitRow(id);
        }
    });
}

/**
 * Recalculate all material percentages and totals
 */
function recalculateAllMaterials() {
    const deptNumber = document.getElementById('deptNumber')?.value;
    const allRows = document.querySelectorAll('.material-row');
    
    let totalRatio = 0;
    let totalConsumption = 0;
    let totalRateKg = 0;
    let totalWaste = 0;
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    // Calculate totals
    allRows.forEach(row => {
        const rateKg = parseFloat(row.querySelector('[data-material="ratekg"]')?.value) || 0;
        const waste = parseFloat(row.querySelector('[data-material="waste"]')?.value) || 0;
        const dollarLbs = parseFloat(row.querySelector('[data-material="dollarlbs"]')?.value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
        
        // Department-specific fields
        if (deptNumber === '22') {
            // Bedding: Use consumption
            const consumption = parseFloat(row.querySelector('[data-material="consumption"]')?.value) || 0;
            totalConsumption += consumption;
        } else {
            // Bath: Use ratio
            const ratio = parseFloat(row.querySelector('[data-material="ratio"]')?.value) || 0;
            totalRatio += ratio;
        }
        
        totalRateKg += rateKg;
        totalWaste += waste;
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages based on $/Piece total
    allRows.forEach(row => {
        const dollarPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
        const percent = totalDollarPiece > 0 ? (dollarPiece / totalDollarPiece * 100) : 0;
        const percentField = row.querySelector('[data-material="percent"]');
        if (percentField) {
            percentField.value = percent.toFixed(2);
        }
    });
    
    // Update total row (department-specific)
    const totalRowBath = document.getElementById('materialTotal');
    const totalRowBedding = document.getElementById('materialTotalBedding');
    
    if (count > 0) {
        const avgWaste = count > 0 ? totalWaste / count : 0;
        
        // Calculate actual total percentage (sum of all individual percentages)
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-material="percent"]')?.value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        if (deptNumber === '22' && totalRowBedding) {
            // Bedding total row
            totalRowBedding.innerHTML = `
                <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
                <div>-</div>
                <div>-</div>
                <div style="font-weight: bold;">${totalConsumption.toFixed(3)} kg</div>
                <div>${avgWaste.toFixed(2)} %</div>
                <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
                <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
                <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
                <div>-</div>
                <div></div>
            `;
            totalRowBedding.style.display = 'grid';
            totalRowBedding.style.gridTemplateColumns = '120px 150px 100px 100px 80px 90px 90px 90px 150px 40px';
            totalRowBedding.style.gap = '8px';
            totalRowBedding.style.padding = '12px 0';
            totalRowBedding.style.borderTop = '2px solid #0071ce';
            totalRowBedding.style.fontWeight = 'bold';
        } else if (totalRowBath) {
            // Bath total row
            const ratioColor = Math.abs(totalRatio - 100) < 0.01 ? '#27ae60' : '#e74c3c';
            
            totalRowBath.innerHTML = `
                <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
                <div>-</div>
                <div style="background: ${ratioColor}; padding: 8px; border-radius: 6px; color: white;">${totalRatio.toFixed(2)} %</div>
                <div>-</div>
                <div>${avgWaste.toFixed(2)} %</div>
                <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
                <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
                <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
                <div>-</div>
                <div></div>
            `;
        }
    } else {
        if (deptNumber === '22' && totalRowBedding) {
            totalRowBedding.innerHTML = `
                <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
                <div>-</div>
                <div>-</div>
                <div>-</div>
                <div>-</div>
                <div style="font-weight: bold;">$ 0.0000</div>
                <div style="font-weight: bold;">$ 0.0000</div>
                <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
                <div>-</div>
                <div></div>
            `;
        } else if (totalRowBath) {
            totalRowBath.innerHTML = `
                <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
                <div>-</div>
                <div>-</div>
                <div>-</div>
                <div>-</div>
                <div style="font-weight: bold;">$ 0.0000</div>
                <div style="font-weight: bold;">$ 0.0000</div>
                <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
                <div>-</div>
                <div></div>
            `;
        }
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Add a process row with pre-filled dropdown
 */
function addProcessRow() {
    processCount++;
    const deptNumber = document.getElementById('deptNumber')?.value;
    const currencySymbol = getCurrencySymbol();
    
    let container, row;
    
    // Build datalist options (allows selection AND custom text)
    let optionsHTML = '';
    processOptions.forEach(option => {
        optionsHTML += `<option value="${option}">`;
    });
    
    if (deptNumber === '22') {
        // BEDDING: Use Consumption Meter/Pc and Rate/Meter
        container = document.getElementById('processInputsBedding');
        if (!container) {
            console.error('processInputsBedding container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'process-row';
        row.id = `process-${processCount}`;
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '150px 100px 80px 90px 90px 90px 150px 40px';
        row.style.gap = '8px';
        row.style.marginBottom = '8px';
        row.innerHTML = `
            <input type="text" list="processList${processCount}" placeholder="Select or type process" data-process="name" data-process-id="${processCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <datalist id="processList${processCount}">
                ${optionsHTML}
            </datalist>
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-process="ratemeter" data-process-id="${processCount}" oninput="calculateProcessRow(${processCount})" style="padding-left: 25px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-process="waste" data-process-id="${processCount}" oninput="calculateProcessRow(${processCount})" style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-process="dollarlbs" data-process-id="${processCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-process="dollarpiece" data-process-id="${processCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-process="percent" data-process-id="${processCount}" readonly style="padding-right: 25px; background: #f5f5f5;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-process="remarks" data-process-id="${processCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <button class="btn-remove" onclick="removeProcessRow(${processCount})" style="background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 18px; width: 30px; height: 30px;">×</button>
        `;
        
    } else {
        // BATH: Use Rate/Kg
        container = document.getElementById('processInputs');
        if (!container) {
            console.error('processInputs container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'process-row';
        row.id = `process-${processCount}`;
        // Explicitly set Bath grid to match header
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '220px 90px 80px 90px 90px 80px 200px 40px';
        row.style.gap = '8px';
        row.style.marginBottom = '8px';
        row.innerHTML = `
            <input type="text" list="processList${processCount}" placeholder="Select or type process" data-process="name" data-process-id="${processCount}" />
            <datalist id="processList${processCount}">
                ${optionsHTML}
            </datalist>
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-process="ratekg" data-process-id="${processCount}" oninput="calculateProcessRow(${processCount})" style="padding-left: 25px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-process="waste" data-process-id="${processCount}" oninput="calculateProcessRow(${processCount})" style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-process="dollarlbs" data-process-id="${processCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-process="dollarpiece" data-process-id="${processCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-process="percent" data-process-id="${processCount}" readonly style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-process="remarks" data-process-id="${processCount}" />
            <button class="btn-remove" onclick="removeProcessRow(${processCount})">×</button>
        `;
    }
    
    container.appendChild(row);
    console.log('Process row added:', processCount, 'for dept:', deptNumber);
    recalculateAllProcesses();
}

function removeProcessRow(id) {
    const row = document.getElementById(`process-${id}`);
    if (row) {
        row.remove();
        recalculateAllProcesses();
    }
}

/**
 * Calculate process row values ($/Lbs, $/Piece)
 * 
 * BATH Formulas:
 * - $/Lbs = (Rate/Kg × (1 + Wastage%/100)) ÷ (Exchange Rate × 2.2046)
 * - $/Piece = (Rate/Kg × (PPW/1000) × (1 + Wastage%/100)) ÷ Exchange Rate
 * 
 * BEDDING Formulas:
 * - $/Lbs = (Rate/Meter × (1 + Wastage%/100)) ÷ (Exchange Rate × 2.2046)
 * - $/Piece = (Consumption Meter/Pc × Rate/Meter × (1 + Wastage%/100)) ÷ Exchange Rate
 */
function calculateProcessRow(id) {
    try {
        const deptNumber = document.getElementById('deptNumber')?.value;
        const wastePercent = parseFloat(document.querySelector(`[data-process="waste"][data-process-id="${id}"]`)?.value) || 0;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value) || 1;
        
        const wasteFactor = 1 + (wastePercent / 100);
        let dollarLbs, dollarPiece;
        
        if (deptNumber === '22') {
            // BEDDING: Use Consumption from HEADER and Rate/Meter from row
            const productType = document.getElementById('productType')?.value;
            let consumptionMeter = 0;
            
            if (productType === 'Piece') {
                // Get from single header input
                consumptionMeter = parseFloat(document.getElementById('processConsumption')?.value) || 0;
            } else if (productType === 'Sets') {
                // Get from total consumption (sum of all components)
                consumptionMeter = parseFloat(document.getElementById('processConsumptionTotal')?.value) || 0;
            }
            
            const rateMeter = parseFloat(document.querySelector(`[data-process="ratemeter"][data-process-id="${id}"]`)?.value) || 0;
            
            console.log(`Bedding Process ${id}: Consumption=${consumptionMeter} m/pc (from header), Rate=${rateMeter}/m, Waste=${wastePercent}%, ExRate=${exchangeRate}`);
            
            // $/Lbs = (Rate/Meter × Waste Factor) ÷ (Exchange Rate × 2.2046)
            dollarLbs = (rateMeter * wasteFactor) / (exchangeRate * 2.2046);
            
            // $/Piece = (Consumption Meter/Pc × Rate/Meter × Waste Factor) ÷ Exchange Rate
            dollarPiece = (consumptionMeter * rateMeter * wasteFactor) / exchangeRate;
            
            console.log(`  $/Lbs=${dollarLbs.toFixed(4)}, $/Piece=${dollarPiece.toFixed(4)}`);
            
        } else {
            // BATH: Use Rate/Kg
            const rateKg = parseFloat(document.querySelector(`[data-process="ratekg"][data-process-id="${id}"]`)?.value) || 0;
            const ppw = parseFloat(document.getElementById('ppw')?.value) || 0;
            
            console.log(`Bath Process ${id}: Rate=${rateKg}/kg, PPW=${ppw}g, Waste=${wastePercent}%, ExRate=${exchangeRate}`);
            
            // $/Lbs = (Rate/Kg × Waste Factor) ÷ (Exchange Rate × 2.2046)
            dollarLbs = (rateKg * wasteFactor) / (exchangeRate * 2.2046);
            
            // $/Piece = (Rate/Kg × (PPW/1000) × Waste Factor) ÷ Exchange Rate
            const ppwKg = ppw / 1000;
            dollarPiece = (rateKg * ppwKg * wasteFactor) / exchangeRate;
            
            console.log(`  $/Lbs=${dollarLbs.toFixed(4)}, $/Piece=${dollarPiece.toFixed(4)}`);
        }
        
        document.querySelector(`[data-process="dollarlbs"][data-process-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-process="dollarpiece"][data-process-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        recalculateAllProcesses();
    } catch (error) {
        console.error(`Error calculating process row ${id}:`, error);
    }
}

/**
 * Recalculate all process percentages and totals
 */
function recalculateAllProcesses() {
    const allRows = document.querySelectorAll('.process-row');
    
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    // Calculate totals
    allRows.forEach(row => {
        const dollarLbs = parseFloat(row.querySelector('[data-process="dollarlbs"]').value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-process="dollarpiece"]').value) || 0;
        
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages based on $/Piece total with adjustment to ensure 100%
    if (totalDollarPiece > 0) {
        const rowArray = Array.from(allRows);
        const dollarPieces = rowArray.map(row => parseFloat(row.querySelector('[data-process="dollarpiece"]').value) || 0);
        const rawPercents = dollarPieces.map(dp => (dp / totalDollarPiece) * 100);
        const roundedPercents = rawPercents.map(p => Math.round(p));
        const sum = roundedPercents.reduce((a, b) => a + b, 0);
        const diff = 100 - sum;
        
        // Adjust largest percentage to make total exactly 100
        if (diff !== 0) {
            const maxIndex = rawPercents.indexOf(Math.max(...rawPercents));
            roundedPercents[maxIndex] += diff;
        }
        
        rowArray.forEach((row, index) => {
            row.querySelector('[data-process="percent"]').value = roundedPercents[index];
        });
    } else {
        allRows.forEach(row => {
            row.querySelector('[data-process="percent"]').value = 0;
        });
    }
    
    // Update total row
    const totalRow = document.getElementById('processTotal');
    if (count > 0) {
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-process="percent"]').value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
            <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
            <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
            <div>-</div>
            <div></div>
        `;
    } else {
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
            <div>-</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Add a CSP row
 */
function addCSPRow() {
    cspCount++;
    const container = document.getElementById('cspInputs');
    const currencySymbol = getCurrencySymbol();
    
    const row = document.createElement('div');
    row.className = 'csp-row';
    row.id = `csp-${cspCount}`;
    
    // Build datalist options
    let optionsHTML = '';
    cspOptions.forEach(option => {
        optionsHTML += `<option value="${option}">`;
    });
    // Add editable "Other" option
    optionsHTML += `<option value="Other">`;
    
    row.innerHTML = `
        <input type="text" list="cspList${cspCount}" placeholder="Select or type CSP" data-csp="name" data-csp-id="${cspCount}" />
        <datalist id="cspList${cspCount}">
            ${optionsHTML}
        </datalist>
        <div class="input-with-symbol">
            <span class="symbol-left">${currencySymbol}</span>
            <input type="number" step="0.01" placeholder="0.00" data-csp="ratepiece" data-csp-id="${cspCount}" oninput="calculateCSPRow(${cspCount})" style="padding-left: 25px;" />
        </div>
        <div class="input-with-symbol">
            <input type="number" step="0.01" placeholder="0.00" data-csp="waste" data-csp-id="${cspCount}" oninput="calculateCSPRow(${cspCount})" style="padding-right: 25px;" />
            <span class="symbol-right">%</span>
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-csp="dollarlbs" data-csp-id="${cspCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-csp="dollarpiece" data-csp-id="${cspCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <input type="number" step="0.01" placeholder="0.00" data-csp="percent" data-csp-id="${cspCount}" readonly style="padding-right: 25px;" />
            <span class="symbol-right">%</span>
        </div>
        <input type="text" placeholder="Remarks" data-csp="remarks" data-csp-id="${cspCount}" />
        <button class="btn-remove" onclick="removeCSPRow(${cspCount})">×</button>
    `;
    
    container.appendChild(row);
    recalculateAllCSPs();
}

function removeCSPRow(id) {
    const row = document.getElementById(`csp-${id}`);
    if (row) {
        row.remove();
        recalculateAllCSPs();
    }
}

function calculateCSPRow(id) {
    try {
        const ratePiece = parseFloat(document.querySelector(`[data-csp="ratepiece"][data-csp-id="${id}"]`).value) || 0;
        const wastePercent = parseFloat(document.querySelector(`[data-csp="waste"][data-csp-id="${id}"]`).value) || 0;
        const ppw = parseFloat(document.getElementById('ppw').value) || 0;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate').value) || 1;
        
        const wasteFactor = 1 + (wastePercent / 100);
        const dollarPiece = (ratePiece * wasteFactor) / exchangeRate;
        
        // Calculate $/Lbs (convert piece rate to lbs rate)
        const ppwKg = ppw / 1000;
        const rateKg = ppwKg > 0 ? ratePiece / ppwKg : 0;
        const dollarLbs = (rateKg * wasteFactor) / (exchangeRate * 2.2046);
        
        document.querySelector(`[data-csp="dollarlbs"][data-csp-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-csp="dollarpiece"][data-csp-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        recalculateAllCSPs();
    } catch (error) {
        console.error(`Error calculating CSP row ${id}:`, error);
    }
}

function recalculateAllCSPs() {
    const allRows = document.querySelectorAll('.csp-row');
    
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    allRows.forEach(row => {
        const dollarLbs = parseFloat(row.querySelector('[data-csp="dollarlbs"]').value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-csp="dollarpiece"]').value) || 0;
        
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages with adjustment to ensure 100%
    if (totalDollarPiece > 0) {
        const rowArray = Array.from(allRows);
        const dollarPieces = rowArray.map(row => parseFloat(row.querySelector('[data-csp="dollarpiece"]').value) || 0);
        const rawPercents = dollarPieces.map(dp => (dp / totalDollarPiece) * 100);
        const roundedPercents = rawPercents.map(p => Math.round(p));
        const sum = roundedPercents.reduce((a, b) => a + b, 0);
        const diff = 100 - sum;
        
        if (diff !== 0) {
            const maxIndex = rawPercents.indexOf(Math.max(...rawPercents));
            roundedPercents[maxIndex] += diff;
        }
        
        rowArray.forEach((row, index) => {
            row.querySelector('[data-csp="percent"]').value = roundedPercents[index];
        });
    } else {
        allRows.forEach(row => {
            row.querySelector('[data-csp="percent"]').value = 0;
        });
    }
    
    const totalRow = document.getElementById('cspTotal');
    if (count > 0) {
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-csp="percent"]').value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
            <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
            <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
            <div>-</div>
            <div></div>
        `;
    } else {
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
            <div>-</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Add a Packaging row
 */
function addPackagingRow() {
    packagingCount++;
    const container = document.getElementById('packagingInputs');
    const currencySymbol = getCurrencySymbol();
    
    const row = document.createElement('div');
    row.className = 'packaging-row';
    row.id = `packaging-${packagingCount}`;
    
    // Build datalist options
    let optionsHTML = '';
    packagingOptions.forEach(option => {
        optionsHTML += `<option value="${option}">`;
    });
    
    row.innerHTML = `
        <input type="text" list="packagingList${packagingCount}" placeholder="Select or type packaging" data-packaging="name" data-packaging-id="${packagingCount}" />
        <datalist id="packagingList${packagingCount}">
            ${optionsHTML}
        </datalist>
        <div class="input-with-symbol">
            <span class="symbol-left">${currencySymbol}</span>
            <input type="number" step="0.01" placeholder="0.00" data-packaging="ratepiece" data-packaging-id="${packagingCount}" oninput="calculatePackagingRow(${packagingCount})" style="padding-left: 25px;" />
        </div>
        <div class="input-with-symbol">
            <input type="number" step="0.01" placeholder="0.00" data-packaging="waste" data-packaging-id="${packagingCount}" oninput="calculatePackagingRow(${packagingCount})" style="padding-right: 25px;" />
            <span class="symbol-right">%</span>
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-packaging="dollarlbs" data-packaging-id="${packagingCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-packaging="dollarpiece" data-packaging-id="${packagingCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <input type="number" step="0.01" placeholder="0.00" data-packaging="percent" data-packaging-id="${packagingCount}" readonly style="padding-right: 25px;" />
            <span class="symbol-right">%</span>
        </div>
        <input type="text" placeholder="Remarks" data-packaging="remarks" data-packaging-id="${packagingCount}" />
        <button class="btn-remove" onclick="removePackagingRow(${packagingCount})">×</button>
    `;
    
    container.appendChild(row);
    recalculateAllPackaging();
}

function removePackagingRow(id) {
    const row = document.getElementById(`packaging-${id}`);
    if (row) {
        row.remove();
        recalculateAllPackaging();
    }
}

function calculatePackagingRow(id) {
    try {
        let ratePiece = parseFloat(document.querySelector(`[data-packaging="ratepiece"][data-packaging-id="${id}"]`).value) || 0;
        const wastePercent = parseFloat(document.querySelector(`[data-packaging="waste"][data-packaging-id="${id}"]`).value) || 0;
        const ppw = parseFloat(document.getElementById('ppw').value) || 0;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate').value) || 1;
        const packagingName = document.querySelector(`[data-packaging="name"][data-packaging-id="${id}"]`).value || '';
        
        const nameLower = packagingName.toLowerCase();
        
        // Special handling for items that use Supplier Pack (Carton Box formula)
        if (nameLower.includes('carton box') || nameLower.includes('corrugate') || nameLower.includes('outer box') || nameLower.includes('outer carton') ||
            nameLower.includes('dpci') || nameLower.includes('carton label') ||
            nameLower.includes('pdq') || nameLower.includes('pallet')) {
            const supplierPack = parseFloat(document.getElementById('outerCasePack').value) || 1;
            ratePiece = ratePiece / supplierPack;
        }
        
        // Special handling for items that use Warehouse Pack (Polybag formula)
        if (nameLower.includes('polybag') || nameLower.includes('poly bag') ||
            nameLower.includes('poly bag sticker') || nameLower.includes('poly bag label')) {
            const warehousePack = parseFloat(document.getElementById('innerCasePack').value) || 1;
            ratePiece = ratePiece / warehousePack;
        }
        
        const wasteFactor = 1 + (wastePercent / 100);
        const dollarPiece = (ratePiece * wasteFactor) / exchangeRate;
        
        // Calculate $/Lbs (convert piece rate to lbs rate)
        const ppwKg = ppw / 1000;
        const rateKg = ppwKg > 0 ? ratePiece / ppwKg : 0;
        const dollarLbs = (rateKg * wasteFactor) / (exchangeRate * 2.2046);
        
        document.querySelector(`[data-packaging="dollarlbs"][data-packaging-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-packaging="dollarpiece"][data-packaging-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        recalculateAllPackaging();
    } catch (error) {
        console.error(`Error calculating packaging row ${id}:`, error);
    }
}

function recalculateAllPackaging() {
    const allRows = document.querySelectorAll('.packaging-row');
    
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    allRows.forEach(row => {
        const dollarLbs = parseFloat(row.querySelector('[data-packaging="dollarlbs"]').value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-packaging="dollarpiece"]').value) || 0;
        
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages with adjustment to ensure 100%
    if (totalDollarPiece > 0) {
        const rowArray = Array.from(allRows);
        const dollarPieces = rowArray.map(row => parseFloat(row.querySelector('[data-packaging="dollarpiece"]').value) || 0);
        const rawPercents = dollarPieces.map(dp => (dp / totalDollarPiece) * 100);
        const roundedPercents = rawPercents.map(p => Math.round(p));
        const sum = roundedPercents.reduce((a, b) => a + b, 0);
        const diff = 100 - sum;
        
        if (diff !== 0) {
            const maxIndex = rawPercents.indexOf(Math.max(...rawPercents));
            roundedPercents[maxIndex] += diff;
        }
        
        rowArray.forEach((row, index) => {
            row.querySelector('[data-packaging="percent"]').value = roundedPercents[index];
        });
    } else {
        allRows.forEach(row => {
            row.querySelector('[data-packaging="percent"]').value = 0;
        });
    }
    
    const totalRow = document.getElementById('packagingTotal');
    if (count > 0) {
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-packaging="percent"]').value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
            <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
            <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
            <div>-</div>
            <div></div>
        `;
    } else {
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
            <div>-</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Add an Overhead row
 */
function addOverheadRow() {
    overheadCount++;
    const deptNumber = document.getElementById('deptNumber')?.value;
    const currencySymbol = getCurrencySymbol();
    
    let container, row;
    
    let optionsHTML = '';
    overheadOptions.forEach(option => {
        optionsHTML += `<option value="${option}">`;
    });
    
    if (deptNumber === '22') {
        // BEDDING: Use Consumption Meter/Pc and Rate/Meter (like Process)
        container = document.getElementById('overheadInputsBedding');
        if (!container) {
            console.error('overheadInputsBedding container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'overhead-row';
        row.id = `overhead-${overheadCount}`;
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '150px 100px 90px 90px 80px 150px 40px';
        row.style.gap = '8px';
        row.style.marginBottom = '8px';
        row.innerHTML = `
            <input type="text" list="overheadList${overheadCount}" placeholder="Select or type overhead" data-overhead="name" data-overhead-id="${overheadCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <datalist id="overheadList${overheadCount}">
                ${optionsHTML}
            </datalist>
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-overhead="ratemeter" data-overhead-id="${overheadCount}" oninput="calculateOverheadRow(${overheadCount})" style="padding-left: 25px;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-overhead="dollarlbs" data-overhead-id="${overheadCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-overhead="dollarpiece" data-overhead-id="${overheadCount}" readonly style="padding-left: 20px; background: #f5f5f5;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-overhead="percent" data-overhead-id="${overheadCount}" readonly style="padding-right: 25px; background: #f5f5f5;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-overhead="remarks" data-overhead-id="${overheadCount}" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
            <button class="btn-remove" onclick="removeOverheadRow(${overheadCount})" style="background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 18px; width: 30px; height: 30px;">×</button>
        `;
        
    } else {
        // BATH: Use Rate/Kg
        container = document.getElementById('overheadInputs');
        if (!container) {
            console.error('overheadInputs container not found!');
            return;
        }
        
        row = document.createElement('div');
        row.className = 'overhead-row';
        row.id = `overhead-${overheadCount}`;
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '220px 90px 90px 90px 80px 200px 40px';
        row.style.gap = '8px';
        row.style.marginBottom = '8px';
        row.innerHTML = `
            <input type="text" list="overheadList${overheadCount}" placeholder="Select or type overhead" data-overhead="name" data-overhead-id="${overheadCount}" />
            <datalist id="overheadList${overheadCount}">
                ${optionsHTML}
            </datalist>
            <div class="input-with-symbol">
                <span class="symbol-left">${currencySymbol}</span>
                <input type="number" step="0.01" placeholder="0.00" data-overhead="ratekg" data-overhead-id="${overheadCount}" oninput="calculateOverheadRow(${overheadCount})" style="padding-left: 25px;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-overhead="dollarlbs" data-overhead-id="${overheadCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <span class="symbol-left">$</span>
                <input type="number" step="0.0001" placeholder="0.0000" data-overhead="dollarpiece" data-overhead-id="${overheadCount}" readonly style="padding-left: 20px;" />
            </div>
            <div class="input-with-symbol">
                <input type="number" step="0.01" placeholder="0.00" data-overhead="percent" data-overhead-id="${overheadCount}" readonly style="padding-right: 25px;" />
                <span class="symbol-right">%</span>
            </div>
            <input type="text" placeholder="Remarks" data-overhead="remarks" data-overhead-id="${overheadCount}" />
            <button class="btn-remove" onclick="removeOverheadRow(${overheadCount})">×</button>
        `;
    }
    
    container.appendChild(row);
    console.log('Overhead row added:', overheadCount, 'for dept:', deptNumber);
    recalculateAllOverheads();
}

function removeOverheadRow(id) {
    const row = document.getElementById(`overhead-${id}`);
    if (row) {
        row.remove();
        recalculateAllOverheads();
    }
}

function calculateOverheadRow(id) {
    try {
        const deptNumber = document.getElementById('deptNumber')?.value;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value) || 1;
        
        let dollarLbs, dollarPiece;
        
        if (deptNumber === '22') {
            // BEDDING: Use Consumption from HEADER and Rate/Meter from row
            const productType = document.getElementById('productType')?.value;
            let consumptionMeter = 0;
            
            if (productType === 'Piece') {
                // Get from single header input
                consumptionMeter = parseFloat(document.getElementById('processConsumption')?.value) || 0;
            } else if (productType === 'Sets') {
                // Get from total consumption (sum of all components)
                consumptionMeter = parseFloat(document.getElementById('processConsumptionTotal')?.value) || 0;
            }
            
            const rateMeter = parseFloat(document.querySelector(`[data-overhead="ratemeter"][data-overhead-id="${id}"]`)?.value) || 0;
            
            // $/Lbs = Rate/Meter ÷ (Exchange Rate × 2.2046)
            dollarLbs = rateMeter / (exchangeRate * 2.2046);
            
            // $/Piece = (Consumption Meter/Pc × Rate/Meter) ÷ Exchange Rate
            dollarPiece = (consumptionMeter * rateMeter) / exchangeRate;
            
        } else {
            // BATH: Use Rate/Kg
            const rateKg = parseFloat(document.querySelector(`[data-overhead="ratekg"][data-overhead-id="${id}"]`)?.value) || 0;
            const ppw = parseFloat(document.getElementById('ppw')?.value) || 0;
            
            // $/Lbs = Rate/Kg ÷ (Exchange Rate × 2.2046)
            dollarLbs = rateKg / (exchangeRate * 2.2046);
            
            // $/Piece = (Rate/Kg × (PPW/1000)) ÷ Exchange Rate
            const ppwKg = ppw / 1000;
            dollarPiece = (rateKg * ppwKg) / exchangeRate;
        }
        
        document.querySelector(`[data-overhead="dollarlbs"][data-overhead-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-overhead="dollarpiece"][data-overhead-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        recalculateAllOverheads();
    } catch (error) {
        console.error(`Error calculating overhead row ${id}:`, error);
    }
}

function recalculateAllOverheads() {
    const allRows = document.querySelectorAll('.overhead-row');
    
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    allRows.forEach(row => {
        const dollarLbs = parseFloat(row.querySelector('[data-overhead="dollarlbs"]').value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-overhead="dollarpiece"]').value) || 0;
        
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages with adjustment to ensure 100%
    if (totalDollarPiece > 0) {
        const rowArray = Array.from(allRows);
        const dollarPieces = rowArray.map(row => parseFloat(row.querySelector('[data-overhead="dollarpiece"]').value) || 0);
        const rawPercents = dollarPieces.map(dp => (dp / totalDollarPiece) * 100);
        const roundedPercents = rawPercents.map(p => Math.round(p));
        const sum = roundedPercents.reduce((a, b) => a + b, 0);
        const diff = 100 - sum;
        
        if (diff !== 0) {
            const maxIndex = rawPercents.indexOf(Math.max(...rawPercents));
            roundedPercents[maxIndex] += diff;
        }
        
        rowArray.forEach((row, index) => {
            row.querySelector('[data-overhead="percent"]').value = roundedPercents[index];
        });
    } else {
        allRows.forEach(row => {
            row.querySelector('[data-overhead="percent"]').value = 0;
        });
    }
    
    const totalRow = document.getElementById('overheadTotal');
    if (count > 0) {
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-overhead="percent"]').value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
            <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
            <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
            <div>-</div>
            <div></div>
        `;
    } else {
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
            <div>-</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Add a Profit row
 */
function addProfitRow() {
    profitCount++;
    const container = document.getElementById('profitInputs');
    const currencySymbol = getCurrencySymbol();
    
    const row = document.createElement('div');
    row.className = 'profit-row';
    row.id = `profit-${profitCount}`;
    
    let optionsHTML = '';
    profitOptions.forEach(option => {
        optionsHTML += `<option value="${option}">`;
    });
    
    row.innerHTML = `
        <input type="text" list="profitList${profitCount}" placeholder="Select or type profit/incentive" data-profit="name" data-profit-id="${profitCount}" />
        <datalist id="profitList${profitCount}">
            ${optionsHTML}
        </datalist>
        <div class="input-with-symbol">
            <span class="symbol-left">${currencySymbol}</span>
            <input type="number" step="0.01" placeholder="0.00" data-profit="ratepiece" data-profit-id="${profitCount}" oninput="calculateProfitRow(${profitCount})" style="padding-left: 25px;" />
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-profit="dollarlbs" data-profit-id="${profitCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <span class="symbol-left">$</span>
            <input type="number" step="0.0001" placeholder="0.0000" data-profit="dollarpiece" data-profit-id="${profitCount}" readonly style="padding-left: 20px;" />
        </div>
        <div class="input-with-symbol">
            <input type="number" step="0.01" placeholder="0.00" data-profit="percent" data-profit-id="${profitCount}" readonly style="padding-right: 25px;" />
            <span class="symbol-right">%</span>
        </div>
        <input type="text" placeholder="Remarks" data-profit="remarks" data-profit-id="${profitCount}" />
        <button class="btn-remove" onclick="removeProfitRow(${profitCount})">×</button>
    `;
    
    container.appendChild(row);
    recalculateAllProfits();
}

function removeProfitRow(id) {
    const row = document.getElementById(`profit-${id}`);
    if (row) {
        row.remove();
        recalculateAllProfits();
    }
}

function calculateProfitRow(id) {
    try {
        const ratePiece = parseFloat(document.querySelector(`[data-profit="ratepiece"][data-profit-id="${id}"]`).value) || 0;
        const ppw = parseFloat(document.getElementById('ppw').value) || 0;
        const exchangeRate = parseFloat(document.getElementById('exchangeRate').value) || 1;
        
        const dollarPiece = ratePiece / exchangeRate;
        
        const ppwKg = ppw / 1000;
        const rateKg = ppwKg > 0 ? ratePiece / ppwKg : 0;
        const dollarLbs = rateKg / (exchangeRate * 2.2046);
        
        document.querySelector(`[data-profit="dollarlbs"][data-profit-id="${id}"]`).value = dollarLbs.toFixed(4);
        document.querySelector(`[data-profit="dollarpiece"][data-profit-id="${id}"]`).value = dollarPiece.toFixed(4);
        
        recalculateAllProfits();
    } catch (error) {
        console.error(`Error calculating profit row ${id}:`, error);
    }
}

function recalculateAllProfits() {
    const allRows = document.querySelectorAll('.profit-row');
    
    let totalDollarLbs = 0;
    let totalDollarPiece = 0;
    let count = 0;
    
    allRows.forEach(row => {
        const dollarLbs = parseFloat(row.querySelector('[data-profit="dollarlbs"]').value) || 0;
        const dollarPiece = parseFloat(row.querySelector('[data-profit="dollarpiece"]').value) || 0;
        
        totalDollarLbs += dollarLbs;
        totalDollarPiece += dollarPiece;
        count++;
    });
    
    // Update percentages with adjustment to ensure 100%
    if (totalDollarPiece > 0) {
        const rowArray = Array.from(allRows);
        const dollarPieces = rowArray.map(row => parseFloat(row.querySelector('[data-profit="dollarpiece"]').value) || 0);
        const rawPercents = dollarPieces.map(dp => (dp / totalDollarPiece) * 100);
        const roundedPercents = rawPercents.map(p => Math.round(p));
        const sum = roundedPercents.reduce((a, b) => a + b, 0);
        const diff = 100 - sum;
        
        if (diff !== 0) {
            const maxIndex = rawPercents.indexOf(Math.max(...rawPercents));
            roundedPercents[maxIndex] += diff;
        }
        
        rowArray.forEach((row, index) => {
            row.querySelector('[data-profit="percent"]').value = roundedPercents[index];
        });
    } else {
        allRows.forEach(row => {
            row.querySelector('[data-profit="percent"]').value = 0;
        });
    }
    
    const totalRow = document.getElementById('profitTotal');
    if (count > 0) {
        let totalPercent = 0;
        allRows.forEach(row => {
            const percent = parseFloat(row.querySelector('[data-profit="percent"]').value) || 0;
            totalPercent += percent;
        });
        const costColor = Math.abs(totalPercent - 100) < 0.01 ? '#27ae60' : '#e74c3c';
        const roundedPercent = Math.round(totalPercent);
        
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ ${totalDollarLbs.toFixed(4)}</div>
            <div style="font-weight: bold;">$ ${totalDollarPiece.toFixed(4)}</div>
            <div style="background: ${costColor}; padding: 8px; border-radius: 6px; color: white;">${roundedPercent} %</div>
            <div>-</div>
            <div></div>
        `;
    } else {
        totalRow.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div>-</div>
            <div>-</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="font-weight: bold;">$ 0.0000</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0 %</div>
            <div>-</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}

/**
 * Old yarn functions (keep for backward compatibility)
 */
function addYarnRow() {
    addMaterialRow();
}

function removeYarnRow(id) {
    removeMaterialRow(id);
}

/**
 * Initialize manufacturing inputs
 */
function initializeManufacturing() {
    const processes = [
        'Weaving',
        'Fabric Dyeing',
        'Fabric Printing',
        'Additional Processing',
        'Yarn Dyeing',
        'Fabric Treatment'
    ];
    
    const container = document.getElementById('mfgInputs');
    processes.forEach(name => {
        const row = document.createElement('div');
        row.className = 'process-row';
        row.innerHTML = `
            <div class="form-field">
                <label>${name}</label>
            </div>
            <div class="form-field">
                <input type="number" step="0.01" placeholder="Wastage % (e.g., 0.08)" data-mfg-name="${name}" data-mfg="wastage" value="" />
            </div>
            <div class="form-field">
                <input type="number" step="0.01" placeholder="Rate" data-mfg-name="${name}" data-mfg="rate" value="" />
            </div>
        `;
        container.appendChild(row);
    });
}

/**
 * Initialize finishing inputs
 */
function initializeFinishing() {
    const processes = [
        'Cut & Sew (CSP)',
        'Embroidery'
    ];
    
    const container = document.getElementById('finishingInputs');
    processes.forEach(name => {
        const row = document.createElement('div');
        row.className = 'process-row';
        row.innerHTML = `
            <div class="form-field">
                <label>${name}</label>
            </div>
            <div class="form-field">
                <input type="number" step="0.01" placeholder="Wastage % (e.g., 0.02)" data-fin-name="${name}" data-fin="wastage" value="" />
            </div>
            <div class="form-field">
                <input type="number" step="0.01" placeholder="Rate" data-fin-name="${name}" data-fin="rate" value="" />
            </div>
        `;
        container.appendChild(row);
    });
}

/**
 * Initialize packaging inputs
 */
function initializePackaging() {
    const items = [
        { name: 'Corrugate Outer Box', type: 'outer' },
        { name: 'DPCI Label (Carton)', type: 'outer' },
        { name: 'DPCI Label (Poly Bag)', type: 'inner' },
        { name: 'Desiccant', type: 'outer' },
        { name: 'Poly Bag', type: 'inner' },
        { name: 'Velcro', type: 'piece' },
        { name: 'Inner Stiffeners', type: 'piece' },
        { name: 'Belly Band/Hang Tag', type: 'piece' },
        { name: 'Trims', type: 'piece' },
        { name: 'Wash Care Label', type: 'washLabel' },
        { name: 'RFID', type: 'piece' },
        { name: 'Stitching Thread', type: 'piece' },
        { name: 'Other Packaging', type: 'piece' }
    ];
    
    const container = document.getElementById('packagingInputs');
    const grid = document.createElement('div');
    grid.className = 'form-grid';
    
    items.forEach(item => {
        const field = document.createElement('div');
        field.className = 'form-field';
        field.innerHTML = `
            <label>${item.name}</label>
            <input type="number" step="0.01" placeholder="Rate (local currency)" 
                   data-pkg-name="${item.name}" 
                   data-pkg-type="${item.type}" 
                   data-pkg="rate" value="" />
        `;
        grid.appendChild(field);
    });
    
    container.appendChild(grid);
}

/**
 * Initialize overhead inputs
 */
function initializeOverhead() {
    const items = [
        'Power',
        'Wages (Skilled Labor)',
        'Operation Costs',
        'Depreciation',
        'Other Fixed Overheads',
        'Defective Allowance',
        'Inland Freight',
        'Clearing Charges'
    ];
    
    const container = document.getElementById('overheadInputs');
    const grid = document.createElement('div');
    grid.className = 'form-grid';
    
    items.forEach(name => {
        const field = document.createElement('div');
        field.className = 'form-field';
        field.innerHTML = `
            <label>${name}</label>
            <input type="number" step="0.01" placeholder="Rate (local currency)" data-oh-name="${name}" data-oh="rate" value="" />
        `;
        grid.appendChild(field);
    });
    
    container.appendChild(grid);
}

/**
 * Collect all input data
 */
function collectInputData() {
    // Program info
    const data = {
        coo: document.getElementById('coo').value,
        supplier: document.getElementById('supplier').value,
        programDesc: document.getElementById('programDesc').value,
        fobQuoted: parseFloat(document.getElementById('fobQuoted').value) || 0,
        fromCurrency: document.getElementById('fromCurrency').value,
        toCurrency: document.getElementById('toCurrency').value,
        exchangeRate: parseFloat(document.getElementById('exchangeRate').value) || 1,
        ppw: parseFloat(document.getElementById('ppw').value) || 0,
        gsm: parseFloat(document.getElementById('gsm').value) || 0,
        outerCasePack: parseFloat(document.getElementById('outerCasePack').value) || 1,
        innerCasePack: parseFloat(document.getElementById('innerCasePack').value) || 1,
        profit: parseFloat(document.getElementById('profit').value) || 0,
        blends: [],
        yarn: [],
        manufacturing: [],
        finishing: [],
        packaging: [],
        overhead: []
    };

    // Collect blend data
    document.querySelectorAll('[data-blend="name"]').forEach(input => {
        const id = input.dataset.blendId;
        const name = input.value;
        const percentInput = document.querySelector(`[data-blend="percentage"][data-blend-id="${id}"]`);
        const percent = parseFloat(percentInput.value) || 0;
        
        if (name || percent > 0) {
            data.blends.push({ name, percentage: percent });
        }
    });

    // Collect material/yarn data
    document.querySelectorAll('.material-row').forEach(row => {
        const name = row.querySelector('[data-material="name"]').value;
        const spec = row.querySelector('[data-material="spec"]').value;
        const ratio = parseFloat(row.querySelector('[data-material="ratio"]').value) || 0;
        const rateKg = parseFloat(row.querySelector('[data-material="ratekg"]').value) || 0;
        
        if (ratio > 0 || rateKg > 0) {
            data.yarn.push({ 
                name, 
                spec,
                weight: ratio,  // Using ratio as weight for calculator compatibility
                rate: rateKg 
            });
        }
    });

    // Collect manufacturing data
    document.querySelectorAll('[data-mfg-name]').forEach(input => {
        const name = input.dataset.mfgName;
        if (!data.manufacturing.find(m => m.name === name)) {
            data.manufacturing.push({ name, wastage: 0, rate: 0 });
        }
        const item = data.manufacturing.find(m => m.name === name);
        if (input.dataset.mfg === 'wastage') {
            item.wastage = parseFloat(input.value) || 0;
        } else if (input.dataset.mfg === 'rate') {
            item.rate = parseFloat(input.value) || 0;
        }
    });

    // Collect finishing data
    document.querySelectorAll('[data-fin-name]').forEach(input => {
        const name = input.dataset.finName;
        if (!data.finishing.find(f => f.name === name)) {
            data.finishing.push({ name, wastage: 0, rate: 0 });
        }
        const item = data.finishing.find(f => f.name === name);
        if (input.dataset.fin === 'wastage') {
            item.wastage = parseFloat(input.value) || 0;
        } else if (input.dataset.fin === 'rate') {
            item.rate = parseFloat(input.value) || 0;
        }
    });

    // Collect packaging data
    document.querySelectorAll('[data-pkg-name]').forEach(input => {
        const name = input.dataset.pkgName;
        const type = input.dataset.pkgType;
        const rate = parseFloat(input.value) || 0;
        data.packaging.push({ name, type, rate });
    });

    // Collect overhead data
    document.querySelectorAll('[data-oh-name]').forEach(input => {
        const name = input.dataset.ohName;
        const rate = parseFloat(input.value) || 0;
        data.overhead.push({ name, rate });
    });

    return data;
}

// Old calculate function removed - using new one above

/**
 * Display calculation results
 */
function displayResults(results) {
    // L2 Summary
    displayL2Summary(results.l2);
    
    // L3 Breakdown
    displayL3Breakdown(results.l3);
    
    // L4 Details
    displayL4Details(results.l4);
    
    // Variance
    displayVariance(results);
    
    // Pie Chart
    displayChart(results.l3);
    
    // Scroll to results
    document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth' });
}

function displayL2Summary(l2) {
    const html = `
        <div class="cost-item">
            <span class="cost-label">Material Cost</span>
            <span class="cost-value">$${l2.materialCost.toFixed(4)}</span>
        </div>
        <div class="cost-item">
            <span class="cost-label">Non-Material Cost</span>
            <span class="cost-value">$${l2.nonMaterialCost.toFixed(4)}</span>
        </div>
        <div class="cost-item">
            <span class="cost-label">Profit</span>
            <span class="cost-value">$${l2.profit.toFixed(4)}</span>
        </div>
        <div class="cost-item total">
            <span class="cost-label">TOTAL FOB</span>
            <span class="cost-value">$${l2.total.toFixed(4)}</span>
        </div>
    `;
    document.getElementById('l2Summary').innerHTML = html;
}

function displayL3Breakdown(l3) {
    const categories = [
        { label: 'Material', value: l3.material, percent: l3.materialPercent },
        { label: 'Manufacturing', value: l3.manufacturing, percent: l3.manufacturingPercent },
        { label: 'Finishing', value: l3.finishing, percent: l3.finishingPercent },
        { label: 'Packaging', value: l3.packaging, percent: l3.packagingPercent },
        { label: 'Overhead', value: l3.overhead, percent: l3.overheadPercent },
        { label: 'Profit', value: l3.profit, percent: l3.profitPercent }
    ];
    
    let html = '';
    categories.forEach(cat => {
        html += `
            <div class="cost-item">
                <span class="cost-label">${cat.label}</span>
                <span>
                    <span class="cost-value">$${cat.value.toFixed(4)}</span>
                    <span class="cost-percent">(${cat.percent.toFixed(1)}%)</span>
                </span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${cat.percent}%"></div>
            </div>
        `;
    });
    
    document.getElementById('l3Breakdown').innerHTML = html;
}

function displayL4Details(l4) {
    let html = '<div style="max-height: 500px; overflow-y: auto;">';
    
    // Material
    html += '<h4 style="margin-top: 15px; color: #0071ce;">Material</h4>';
    l4.material.items.forEach(item => {
        html += `<div class="cost-item" style="font-size: 0.9rem;">
            <span>${item.name}</span>
            <span class="cost-value">$${item.costUSD.toFixed(4)}</span>
        </div>`;
    });
    html += `<div class="cost-item" style="background: #fff3cd;">
        <span>Wastage (${(l4.material.wastage.percentage * 100).toFixed(1)}%)</span>
        <span class="cost-value">$${l4.material.wastage.costUSD.toFixed(4)}</span>
    </div>`;
    
    // Manufacturing
    html += '<h4 style="margin-top: 15px; color: #0071ce;">Manufacturing</h4>';
    l4.manufacturing.items.forEach(item => {
        html += `<div class="cost-item" style="font-size: 0.9rem;">
            <span>${item.name}</span>
            <span class="cost-value">$${item.costUSD.toFixed(4)}</span>
        </div>`;
    });
    
    // Finishing
    html += '<h4 style="margin-top: 15px; color: #0071ce;">Finishing</h4>';
    l4.finishing.items.forEach(item => {
        html += `<div class="cost-item" style="font-size: 0.9rem;">
            <span>${item.name}</span>
            <span class="cost-value">$${item.costUSD.toFixed(4)}</span>
        </div>`;
    });
    
    html += '</div>';
    document.getElementById('l4Details').innerHTML = html;
}

function displayVariance(results) {
    const isNegative = results.variance < 0;
    const html = `
        <div class="variance-item">
            <span>FOB Quoted</span>
            <span class="variance-value">$${results.fobQuoted.toFixed(2)}</span>
        </div>
        <div class="variance-item">
            <span>FOB Calculated</span>
            <span class="variance-value">$${results.totalFOB.toFixed(4)}</span>
        </div>
        <div class="variance-item">
            <span>Variance</span>
            <span class="variance-value ${isNegative ? 'variance-positive' : 'variance-negative'}">
                ${results.variance >= 0 ? '+' : ''}$${results.variance.toFixed(4)} 
                (${results.variancePercent >= 0 ? '+' : ''}${results.variancePercent.toFixed(2)}%)
            </span>
        </div>
    `;
    document.getElementById('variance').innerHTML = html;
}

function displayChart(l3) {
    const ctx = document.getElementById('costChart').getContext('2d');
    
    // Destroy existing chart
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    chartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Material', 'Manufacturing', 'Finishing', 'Packaging', 'Overhead', 'Profit'],
            datasets: [{
                data: [
                    l3.material,
                    l3.manufacturing,
                    l3.finishing,
                    l3.packaging,
                    l3.overhead,
                    l3.profit
                ],
                backgroundColor: [
                    '#0071ce',
                    '#ffc220',
                    '#27ae60',
                    '#e74c3c',
                    '#9b59b6',
                    '#34495e'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const percent = context.chart.data.datasets[0].data
                                .reduce((a, b) => a + b, 0);
                            return `${label}: $${value.toFixed(4)} (${(value/percent*100).toFixed(1)}%)`;
                        }
                    }
                }
            }
        }
    });
}

function resetForm() {
    if (confirm('Reset all inputs?')) {
        location.reload();
    }
}

/**
 * Add a blend row
 */
function addBlendRow() {
    blendCount++;
    const container = document.getElementById('blendInputs');
    
    const row = document.createElement('div');
    row.className = 'blend-row';
    row.id = `blend-${blendCount}`;
    row.innerHTML = `
        <input type="text" placeholder="Fiber name" data-blend="name" data-blend-id="${blendCount}" />
        <input type="number" step="0.01" placeholder="Percentage (%)" 
               data-blend="percentage" data-blend-id="${blendCount}" 
               oninput="calculateBlendTotal()" />
        <button class="btn-remove" onclick="removeBlendRow(${blendCount})">×</button>
    `;
    
    container.appendChild(row);
    calculateBlendTotal();
}

/**
 * Remove a blend row
 */
function removeBlendRow(id) {
    const row = document.getElementById(`blend-${id}`);
    if (row) {
        row.remove();
        calculateBlendTotal();
    }
}

/**
 * Update blend rows (legacy function for compatibility)
 */
function updateBlendRows() {
    // Keep for backward compatibility if needed
}

/**
 * Calculate and display blend total with color coding
 */
function calculateBlendTotal() {
    const inputs = document.querySelectorAll('[data-blend="percentage"]');
    let total = 0;
    let count = 0;
    
    inputs.forEach(input => {
        total += parseFloat(input.value) || 0;
        count++;
    });
    
    const totalDiv = document.getElementById('blendTotal');
    
    if (count > 0) {
        const isCorrect = Math.abs(total - 100) < 0.01; // Allow for floating point errors
        const color = isCorrect ? '#27ae60' : '#e74c3c';
        
        totalDiv.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div style="background: ${color}; padding: 8px; border-radius: 6px; color: white;">${total.toFixed(2)} %</div>
            <div></div>
        `;
    } else {
        totalDiv.innerHTML = `
            <div style="text-align: left; font-size: 1rem; font-weight: bold;">TOTAL</div>
            <div style="background: #95a5a6; padding: 8px; border-radius: 6px; color: white;">0.00 %</div>
            <div></div>
        `;
    }
    
    // Update all section headers
    updateAllSectionHeaders();
}
/**
 * Initialize blend calculation listeners
 */
function initializeBlendListeners() {
    // Listeners are added dynamically in updateBlendRows
}