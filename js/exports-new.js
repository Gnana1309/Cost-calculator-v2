/**
 * Export Functions for PDF, Excel, and PowerPoint
 */

/**
 * Export to PDF using html2canvas and jsPDF
 */
async function exportToPDF() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        // Generate output first
        const { l4Data, grandTotal } = window.calculatedData;
        updateProgramDetails();
        updateOutputDateTime();
        generateL2Output(l4Data, grandTotal);
        generateL3Output(l4Data, grandTotal);
        generateL4Output(l4Data, grandTotal);
        generatePieChart(l4Data, grandTotal);
        
        // Show output panel temporarily
        const outputPanel = document.getElementById('outputPanel');
        outputPanel.style.display = 'block';
        
        const a4Sheet = document.querySelector('.a4-sheet');
        
        // Capture as canvas
        const canvas = await html2canvas(a4Sheet, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // Convert to PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        
        // Get program name for filename
        const programName = document.getElementById('programDescription')?.value || 'Cost_Analysis';
        const filename = `${programName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
        
        pdf.save(filename);
        
        // Hide output panel again
        outputPanel.style.display = 'none';
        
        console.log('✅ PDF exported successfully!');
        
    } catch (error) {
        console.error('Error exporting PDF:', error);
        alert('Error exporting PDF. Please try again.');
    }
}

/**
 * Export to Excel - Complete A4 Printable Format with ALL Inputs, Formulas & Walmart Styling
 * Uses ExcelJS for full cell styling support
 */
async function exportToExcel() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        const { l4Data, grandTotal } = window.calculatedData;
        
        // ========== WALMART STYLE DEFINITIONS ==========
        const styles = {
            walmartBlue: { argb: 'FF0071CE' },
            walmartYellow: { argb: 'FFFFC220' },
            darkGray: { argb: 'FF2C3E50' },
            lightGray: { argb: 'FFECF0F1' },
            successGreen: { argb: 'FF27AE60' },
            dangerRed: { argb: 'FFE74C3C' },
            white: { argb: 'FFFFFFFF' },
            lightBlue: { argb: 'FFF0F8FF' },
            headerFont: { name: 'Segoe UI', size: 12, bold: true, color: { argb: 'FFFFFFFF' } },
            titleFont: { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF0071CE' } },
            normalFont: { name: 'Segoe UI', size: 10, color: { argb: 'FF2C3E50' } },
            boldFont: { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF2C3E50' } }
        };
        
        // ========== COLLECT ALL INPUT DATA ==========
        
        // Program Details
        const retailMarket = document.getElementById('retailMarket')?.value || '';
        const deptNumber = document.getElementById('deptNumber')?.value || '';
        const deptName = document.getElementById('deptName')?.value || '';
        const country = document.getElementById('countryOfOrigin')?.value || '';
        const supplier = document.getElementById('supplierName')?.value || '';
        const program = document.getElementById('programDescription')?.value || 'Cost Analysis';
        const dimension = document.getElementById('productDimension')?.value || '';
        const productType = document.getElementById('productType')?.value || '';
        const gsm = parseFloat(document.getElementById('gsm')?.value) || 0;
        const ppw = parseFloat(document.getElementById('ppw')?.value) || 0;
        const endsPerInch = parseFloat(document.getElementById('endsPerInch')?.value) || 0;
        const picksPerInch = parseFloat(document.getElementById('picksPerInch')?.value) || 0;
        const threadCount = parseFloat(document.getElementById('threadCount')?.value) || 0;
        const currencyFrom = document.getElementById('fromCurrency')?.value || '';
        const currencyTo = document.getElementById('toCurrency')?.value || '';
        const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value) || 1;
        const fobQuoted = parseFloat(document.getElementById('fobQuoted')?.value) || 0;
        const totalCalculated = parseFloat(document.getElementById('totalDisplay')?.value) || 0;
        const numComponents = parseInt(document.getElementById('numComponents')?.value) || 1;
        
        // Case Pack Details
        const supplierCasePack = parseFloat(document.getElementById('outerCasePack')?.value) || 0;
        const warehouseCasePack = parseFloat(document.getElementById('innerCasePack')?.value) || 0;
        
        // Consumption (Bedding)
        const processConsumption = parseFloat(document.getElementById('processConsumption')?.value) || 0;
        
        // Defective Allowance
        const defectiveAllowance = parseFloat(document.getElementById('defectiveAllowance')?.value) || 0;
        const defectiveAmount = parseFloat(document.getElementById('defectiveAllowanceAmount')?.value) || 0;
        
        // Determine department type
        const isBath = deptNumber === '20';
        const isBedding = deptNumber === '22';
        
        // ========== COLLECT BLEND DATA ==========
        const blendData = [];
        const blendRows = document.querySelectorAll('#blendInputs .blend-row');
        blendRows.forEach(row => {
            const fiberName = row.querySelector('.blend-fiber')?.value || '';
            const percentage = parseFloat(row.querySelector('.blend-percentage')?.value) || 0;
            if (fiberName) {
                blendData.push({ fiber: fiberName, percentage: percentage });
            }
        });
        
        // ========== COLLECT MATERIAL DATA (with raw inputs using data-material attributes) ==========
        const materialData = [];
        const materialContainer = isBedding ? '#materialInputsBedding' : '#materialInputs';
        const materialRows = document.querySelectorAll(`${materialContainer} .material-row`);
        materialRows.forEach(row => {
            const rowData = {};
            if (isBath || (!isBath && !isBedding)) {
                // Bath (Dept 20) or default
                rowData.name = row.querySelector('[data-material="name"]')?.value || '';
                rowData.specification = row.querySelector('[data-material="spec"]')?.value || '';
                rowData.ratio = parseFloat(row.querySelector('[data-material="ratio"]')?.value) || 0;
                rowData.ratePerKg = parseFloat(row.querySelector('[data-material="ratekg"]')?.value) || 0;
                rowData.waste = parseFloat(row.querySelector('[data-material="waste"]')?.value) || 0;
                rowData.dollarPerLbs = parseFloat(row.querySelector('[data-material="dollarlbs"]')?.value) || 0;
                rowData.dollarPerPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
                rowData.percentOfCost = parseFloat(row.querySelector('[data-material="percent"]')?.value) || 0;
                rowData.remarks = row.querySelector('[data-material="remarks"]')?.value || '';
            } else {
                // Bedding (Dept 22)
                rowData.fiber = row.querySelector('[data-material="fiber"]')?.value || '';
                rowData.yarnSpec = row.querySelector('[data-material="yarnspec"]')?.value || '';
                rowData.ratePerKg = parseFloat(row.querySelector('[data-material="ratekg"]')?.value) || 0;
                rowData.consumptionKg = parseFloat(row.querySelector('[data-material="consumption"]')?.value) || 0;
                rowData.waste = parseFloat(row.querySelector('[data-material="waste"]')?.value) || 0;
                rowData.dollarPerLbs = parseFloat(row.querySelector('[data-material="dollarlbs"]')?.value) || 0;
                rowData.dollarPerPiece = parseFloat(row.querySelector('[data-material="dollarpiece"]')?.value) || 0;
                rowData.percentOfCost = parseFloat(row.querySelector('[data-material="percent"]')?.value) || 0;
                rowData.remarks = row.querySelector('[data-material="remarks"]')?.value || '';
            }
            if (rowData.name || rowData.fiber) {
                materialData.push(rowData);
            }
        });
        
        // ========== COLLECT PROCESS DATA (using data-process attributes) ==========
        const processData = [];
        const processContainer = isBedding ? '#processInputsBedding' : '#processInputs';
        const processRows = document.querySelectorAll(`${processContainer} .process-row`);
        processRows.forEach(row => {
            const rowData = {
                name: row.querySelector('[data-process="name"]')?.value || '',
                rate: parseFloat(row.querySelector('[data-process="ratekg"]')?.value || row.querySelector('[data-process="ratemeter"]')?.value) || 0,
                waste: parseFloat(row.querySelector('[data-process="waste"]')?.value) || 0,
                dollarPerLbs: parseFloat(row.querySelector('[data-process="dollarlbs"]')?.value) || 0,
                dollarPerPiece: parseFloat(row.querySelector('[data-process="dollarpiece"]')?.value) || 0,
                percentOfCost: parseFloat(row.querySelector('[data-process="percent"]')?.value) || 0,
                remarks: row.querySelector('[data-process="remarks"]')?.value || ''
            };
            if (rowData.name) {
                processData.push(rowData);
            }
        });
        
        // ========== COLLECT CSP DATA (using data-csp attributes) ==========
        const cspData = [];
        const cspRows = document.querySelectorAll('#cspInputs .csp-row');
        cspRows.forEach(row => {
            const rowData = {
                name: row.querySelector('[data-csp="name"]')?.value || '',
                ratePerPiece: parseFloat(row.querySelector('[data-csp="ratepiece"]')?.value) || 0,
                waste: parseFloat(row.querySelector('[data-csp="waste"]')?.value) || 0,
                dollarPerLbs: parseFloat(row.querySelector('[data-csp="dollarlbs"]')?.value) || 0,
                dollarPerPiece: parseFloat(row.querySelector('[data-csp="dollarpiece"]')?.value) || 0,
                percentOfCost: parseFloat(row.querySelector('[data-csp="percent"]')?.value) || 0,
                remarks: row.querySelector('[data-csp="remarks"]')?.value || ''
            };
            if (rowData.name) {
                cspData.push(rowData);
            }
        });
        
        // ========== COLLECT PACKAGING DATA (using data-packaging attributes) ==========
        const packagingData = [];
        const packagingRows = document.querySelectorAll('#packagingInputs .packaging-row');
        packagingRows.forEach(row => {
            const rowData = {
                name: row.querySelector('[data-packaging="name"]')?.value || '',
                ratePerPiece: parseFloat(row.querySelector('[data-packaging="ratepiece"]')?.value) || 0,
                waste: parseFloat(row.querySelector('[data-packaging="waste"]')?.value) || 0,
                dollarPerLbs: parseFloat(row.querySelector('[data-packaging="dollarlbs"]')?.value) || 0,
                dollarPerPiece: parseFloat(row.querySelector('[data-packaging="dollarpiece"]')?.value) || 0,
                percentOfCost: parseFloat(row.querySelector('[data-packaging="percent"]')?.value) || 0,
                remarks: row.querySelector('[data-packaging="remarks"]')?.value || ''
            };
            if (rowData.name) {
                packagingData.push(rowData);
            }
        });
        
        // ========== COLLECT OVERHEAD DATA (using data-overhead attributes) ==========
        const overheadData = [];
        const overheadContainer = isBedding ? '#overheadInputsBedding' : '#overheadInputs';
        const overheadRows = document.querySelectorAll(`${overheadContainer} .overhead-row`);
        overheadRows.forEach(row => {
            const rowData = {
                name: row.querySelector('[data-overhead="name"]')?.value || '',
                rate: parseFloat(row.querySelector('[data-overhead="ratekg"]')?.value || row.querySelector('[data-overhead="ratemeter"]')?.value) || 0,
                dollarPerLbs: parseFloat(row.querySelector('[data-overhead="dollarlbs"]')?.value) || 0,
                dollarPerPiece: parseFloat(row.querySelector('[data-overhead="dollarpiece"]')?.value) || 0,
                percentOfCost: parseFloat(row.querySelector('[data-overhead="percent"]')?.value) || 0,
                remarks: row.querySelector('[data-overhead="remarks"]')?.value || ''
            };
            if (rowData.name) {
                overheadData.push(rowData);
            }
        });
        
        // ========== COLLECT PROFIT DATA (using data-profit attributes) ==========
        const profitData = [];
        const profitRows = document.querySelectorAll('#profitInputs .profit-row');
        profitRows.forEach(row => {
            const rowData = {
                name: row.querySelector('[data-profit="name"]')?.value || '',
                ratePerPiece: parseFloat(row.querySelector('[data-profit="ratepiece"]')?.value) || 0,
                dollarPerLbs: parseFloat(row.querySelector('[data-profit="dollarlbs"]')?.value) || 0,
                dollarPerPiece: parseFloat(row.querySelector('[data-profit="dollarpiece"]')?.value) || 0,
                percentOfCost: parseFloat(row.querySelector('[data-profit="percent"]')?.value) || 0,
                remarks: row.querySelector('[data-profit="remarks"]')?.value || ''
            };
            if (rowData.name) {
                profitData.push(rowData);
            }
        });
        
        // ========== BUILD EXCEL DATA ==========
        const sheetData = [];
        
        // Row tracking for formulas
        let currentRow = 1;
        
        // HEADER
        sheetData.push(['WALMART COST ANALYSIS - COMPLETE INPUT SHEET']);
        sheetData.push(['Generated:', new Date().toLocaleString(), '', '', 'Exchange Rate:', exchangeRate]);
        sheetData.push([]);
        currentRow = 4;
        
        // ========== PROGRAM DETAILS ==========
        sheetData.push(['PROGRAM DETAILS', '', '', '', '', '', '']);
        sheetData.push(['Retail Market', retailMarket, '', 'Department', `${deptNumber} - ${deptName}`, '', 'Product Type', productType]);
        sheetData.push(['Country of Origin', country, '', 'Supplier Name', supplier, '', 'Program', program]);
        sheetData.push(['Dimension/Size', dimension, '', 'Currency', `${currencyFrom} → ${currencyTo}`, '', 'Exchange Rate', exchangeRate]);
        
        if (isBath) {
            sheetData.push(['GSM', gsm, '', 'Product Weight (g)', ppw, '', '', '']);
        } else if (isBedding) {
            sheetData.push(['Ends/Inch', endsPerInch, '', 'Picks/Inch', picksPerInch, '', 'Thread Count', threadCount]);
            sheetData.push(['Consumption (m/pc)', processConsumption, '', '', '', '', '', '']);
        }
        
        sheetData.push(['Supplier Case Pack', supplierCasePack, '', 'Warehouse Case Pack', warehouseCasePack, '', '', '']);
        sheetData.push([]);
        currentRow = sheetData.length + 1;
        
        // ========== FOB COMPARISON ==========
        const fobRow = sheetData.length + 1;
        sheetData.push(['FOB COMPARISON', '', '', '', '', '', '', '']);
        sheetData.push(['FOB Quoted', fobQuoted, '', 'Total Calculated', totalCalculated, '', 'Difference', { f: `B${fobRow+1}-E${fobRow+1}` }]);
        sheetData.push(['', '', '', '', '', '', 'Diff %', { f: `IF(B${fobRow+1}=0,0,(B${fobRow+1}-E${fobRow+1})/B${fobRow+1}*100)` }]);
        sheetData.push([]);
        
        // ========== BLEND DETAILS ==========
        if (blendData.length > 0) {
            sheetData.push(['BLEND DETAILS', '', '', '', '', '', '', '']);
            sheetData.push(['Fiber Name', 'Percentage %', '', '', '', '', '', '']);
            const blendStartRow = sheetData.length + 1;
            blendData.forEach(blend => {
                sheetData.push([blend.fiber, blend.percentage, '', '', '', '', '', '']);
            });
            sheetData.push(['TOTAL', { f: `SUM(B${blendStartRow}:B${sheetData.length})` }, '', '', '', '', '', '']);
            sheetData.push([]);
        }
        
        // ========== L4.1 RAW MATERIAL ==========
        sheetData.push(['L4.1 - RAW MATERIAL COSTS', '', '', '', '', '', '', '']);
        if (isBath) {
            sheetData.push(['Material Name', 'Specification', 'Ratio %', 'Rate/Kg', 'Waste %', '$/Lbs', '$/Piece', '% of Cost', 'Remarks']);
        } else {
            sheetData.push(['Fiber', 'Yarn Spec', 'Rate/Kg', 'Consumption Kg', 'Waste %', '$/Lbs', '$/Piece', '% of Cost', 'Remarks']);
        }
        const materialStartRow = sheetData.length + 1;
        
        if (isBath) {
            materialData.forEach((m, idx) => {
                const row = materialStartRow + idx;
                sheetData.push([
                    m.name,
                    m.specification,
                    m.ratio,
                    m.ratePerKg,
                    m.waste,
                    m.dollarPerLbs,
                    m.dollarPerPiece,
                    m.percentOfCost,
                    m.remarks
                ]);
            });
        } else {
            materialData.forEach((m, idx) => {
                const row = materialStartRow + idx;
                sheetData.push([
                    m.fiber || m.name,
                    m.yarnSpec || m.specification,
                    m.ratePerKg,
                    m.consumptionKg || 0,
                    m.waste,
                    m.dollarPerLbs,
                    m.dollarPerPiece,
                    m.percentOfCost,
                    m.remarks
                ]);
            });
        }
        const materialEndRow = sheetData.length;
        sheetData.push(['MATERIAL TOTAL', '', '', '', '', '', { f: `SUM(G${materialStartRow}:G${materialEndRow})` }, { f: `SUM(H${materialStartRow}:H${materialEndRow})` }, '']);
        sheetData.push([]);
        const materialTotalRow = sheetData.length;
        
        // ========== L4.2 PROCESS/MANUFACTURING ==========
        sheetData.push(['L4.2 - MANUFACTURING / PROCESS COSTS', '', '', '', '', '', '', '']);
        sheetData.push(['Process Name', isBath ? 'Rate/Kg' : 'Rate/Meter', 'Waste %', '$/Lbs', '$/Piece', '% of Cost', 'Remarks', '']);
        const processStartRow = sheetData.length + 1;
        processData.forEach(p => {
            sheetData.push([p.name, p.rate, p.waste, p.dollarPerLbs, p.dollarPerPiece, p.percentOfCost, p.remarks, '']);
        });
        const processEndRow = sheetData.length;
        sheetData.push(['PROCESS TOTAL', '', '', '', { f: `SUM(E${processStartRow}:E${processEndRow})` }, { f: `SUM(F${processStartRow}:F${processEndRow})` }, '', '']);
        sheetData.push([]);
        const processTotalRow = sheetData.length;
        
        // ========== L4.3 CSP ==========
        sheetData.push(['L4.3 - CSP (CUT, SEW & PACK)', '', '', '', '', '', '', '']);
        sheetData.push(['CSP Name', 'Rate/Piece', 'Waste %', '$/Lbs', '$/Piece', '% of Cost', 'Remarks', '']);
        const cspStartRow = sheetData.length + 1;
        cspData.forEach(c => {
            sheetData.push([c.name, c.ratePerPiece, c.waste, c.dollarPerLbs, c.dollarPerPiece, c.percentOfCost, c.remarks, '']);
        });
        const cspEndRow = sheetData.length;
        sheetData.push(['CSP TOTAL', '', '', '', { f: `SUM(E${cspStartRow}:E${cspEndRow})` }, { f: `SUM(F${cspStartRow}:F${cspEndRow})` }, '', '']);
        sheetData.push([]);
        const cspTotalRow = sheetData.length;
        
        // ========== L4.4 PACKAGING ==========
        sheetData.push(['L4.4 - PACKAGING & TRIMS', '', '', '', '', '', '', '']);
        sheetData.push(['Packaging/Trim Name', 'Rate/Piece', 'Waste %', '$/Lbs', '$/Piece', '% of Cost', 'Remarks', '']);
        const packStartRow = sheetData.length + 1;
        packagingData.forEach(p => {
            sheetData.push([p.name, p.ratePerPiece, p.waste, p.dollarPerLbs, p.dollarPerPiece, p.percentOfCost, p.remarks, '']);
        });
        const packEndRow = sheetData.length;
        sheetData.push(['PACKAGING TOTAL', '', '', '', { f: `SUM(E${packStartRow}:E${packEndRow})` }, { f: `SUM(F${packStartRow}:F${packEndRow})` }, '', '']);
        sheetData.push([]);
        const packTotalRow = sheetData.length;
        
        // ========== L4.5 OVERHEAD ==========
        sheetData.push(['L4.5 - OVERHEADS', '', '', '', '', '', '', '']);
        sheetData.push(['Overhead Name', isBath ? 'Rate/Kg' : 'Rate/Meter', '$/Lbs', '$/Piece', '% of Cost', 'Remarks', '', '']);
        const ohStartRow = sheetData.length + 1;
        overheadData.forEach(o => {
            sheetData.push([o.name, o.rate, o.dollarPerLbs, o.dollarPerPiece, o.percentOfCost, o.remarks, '', '']);
        });
        const ohEndRow = sheetData.length;
        sheetData.push(['OVERHEAD TOTAL', '', '', { f: `SUM(D${ohStartRow}:D${ohEndRow})` }, { f: `SUM(E${ohStartRow}:E${ohEndRow})` }, '', '', '']);
        sheetData.push([]);
        const ohTotalRow = sheetData.length;
        
        // ========== L4.6 PROFIT ==========
        sheetData.push(['L4.6 - PROFIT & GOVT INCENTIVES', '', '', '', '', '', '', '']);
        sheetData.push(['Profit/Incentive Name', 'Rate/Piece', '$/Lbs', '$/Piece', '% of Cost', 'Remarks', '', '']);
        const profitStartRow = sheetData.length + 1;
        profitData.forEach(p => {
            sheetData.push([p.name, p.ratePerPiece, p.dollarPerLbs, p.dollarPerPiece, p.percentOfCost, p.remarks, '', '']);
        });
        const profitEndRow = sheetData.length;
        sheetData.push(['PROFIT TOTAL', '', '', { f: `SUM(D${profitStartRow}:D${profitEndRow})` }, { f: `SUM(E${profitStartRow}:E${profitEndRow})` }, '', '', '']);
        
        // Defective Allowance
        if (defectiveAllowance > 0) {
            sheetData.push(['Defective Allowance', `${defectiveAllowance}%`, '', defectiveAmount, '', '', '', '']);
        }
        sheetData.push([]);
        
        // ========== GRAND TOTAL SUMMARY WITH PIE CHART ==========
        
        // Helper function to create visual bar
        function createVisualBar(percent) {
            const filled = Math.round(percent / 5); // Each block = 5%
            const empty = 20 - filled;
            return '█'.repeat(Math.max(0, filled)) + '░'.repeat(Math.max(0, empty));
        }
        
        // Calculate percentages for visual bars
        const totalFOB = l4Data.material.total + l4Data.process.total + l4Data.csp.total + 
                         l4Data.packaging.total + l4Data.overhead.total + l4Data.profit.total;
        
        const materialPct = totalFOB > 0 ? (l4Data.material.total / totalFOB * 100) : 0;
        const processPct = totalFOB > 0 ? (l4Data.process.total / totalFOB * 100) : 0;
        const cspPct = totalFOB > 0 ? (l4Data.csp.total / totalFOB * 100) : 0;
        const packagingPct = totalFOB > 0 ? (l4Data.packaging.total / totalFOB * 100) : 0;
        const overheadPct = totalFOB > 0 ? (l4Data.overhead.total / totalFOB * 100) : 0;
        const profitPct = totalFOB > 0 ? (l4Data.profit.total / totalFOB * 100) : 0;
        
        sheetData.push(['GRAND TOTAL SUMMARY', '', '', '', '', 'PIE CHART (Visual)', '', '']);
        sheetData.push(['Category', '$/Piece', '% of Total', '', '', 'Distribution', '', '']);
        const summaryStartRow = sheetData.length + 1;
        
        sheetData.push(['L4.1 Material', l4Data.material.total, { f: `B${summaryStartRow}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(materialPct), `${materialPct.toFixed(1)}%`, '🟦']);
        sheetData.push(['L4.2 Process', l4Data.process.total, { f: `B${summaryStartRow+1}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(processPct), `${processPct.toFixed(1)}%`, '🟩']);
        sheetData.push(['L4.3 CSP', l4Data.csp.total, { f: `B${summaryStartRow+2}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(cspPct), `${cspPct.toFixed(1)}%`, '🟨']);
        sheetData.push(['L4.4 Packaging', l4Data.packaging.total, { f: `B${summaryStartRow+3}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(packagingPct), `${packagingPct.toFixed(1)}%`, '🟧']);
        sheetData.push(['L4.5 Overhead', l4Data.overhead.total, { f: `B${summaryStartRow+4}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(overheadPct), `${overheadPct.toFixed(1)}%`, '🟥']);
        sheetData.push(['L4.6 Profit', l4Data.profit.total, { f: `B${summaryStartRow+5}/B${summaryStartRow+6}*100` }, '', '', createVisualBar(profitPct), `${profitPct.toFixed(1)}%`, '🟪']);
        sheetData.push(['GRAND TOTAL (FOB)', { f: `SUM(B${summaryStartRow}:B${summaryStartRow+5})` }, '100.00%', '', '', '', '', '']);
        
        
        
        // ========== CREATE STYLED WORKSHEET USING EXCELJS ==========
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Walmart Cost Calculator';
        workbook.created = new Date();
        
        const worksheet = workbook.addWorksheet('Cost Analysis', {
            pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true }
        });
        
        // Set column widths
        worksheet.columns = [
            { width: 24 },  // A: Names
            { width: 14 },  // B: Values
            { width: 12 },  // C: Values
            { width: 14 },  // D: Values
            { width: 12 },  // E: Values
            { width: 26 },  // F: Visual Bar
            { width: 10 },  // G: % display
            { width: 6 },   // H: Color indicator
            { width: 18 }   // I: Remarks
        ];
        
        // Track section header rows for styling
        const sectionHeaders = [];
        const columnHeaders = [];
        const totalRows = [];
        
        // Add data to worksheet
        sheetData.forEach((rowData, rowIndex) => {
            const row = worksheet.addRow(rowData.map(cell => {
                if (cell && typeof cell === 'object' && cell.f) {
                    return { formula: cell.f };
                }
                return cell;
            }));
            
            // Identify row types for styling
            const firstCell = rowData[0]?.toString() || '';
            
            // Main title (row 1)
            if (rowIndex === 0) {
                row.height = 30;
                row.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: 'FF0071CE' } };
                worksheet.mergeCells(rowIndex + 1, 1, rowIndex + 1, 9);
            }
            // Section headers (L4.1, L4.2, etc. and PROGRAM DETAILS, FOB, BLEND, GRAND TOTAL)
            else if (firstCell.startsWith('L4.') || 
                     firstCell === 'PROGRAM DETAILS' || 
                     firstCell === 'FOB COMPARISON' || 
                     firstCell === 'BLEND DETAILS' ||
                     firstCell === 'GRAND TOTAL SUMMARY') {
                sectionHeaders.push(rowIndex + 1);
                row.height = 22;
                row.eachCell((cell, colNumber) => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0071CE' } };
                    cell.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.alignment = { vertical: 'middle' };
                });
            }
            // Column headers (rows after section headers with header text)
            else if (firstCell === 'Material Name' || firstCell === 'Fiber' || 
                     firstCell === 'Process Name' || firstCell === 'CSP Name' ||
                     firstCell === 'Packaging/Trim Name' || firstCell === 'Overhead Name' ||
                     firstCell === 'Profit/Incentive Name' || firstCell === 'Category' ||
                     firstCell === 'Fiber Name' || firstCell === 'Retail Market') {
                columnHeaders.push(rowIndex + 1);
                row.eachCell((cell, colNumber) => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC220' } };
                    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF2C3E50' } };
                    cell.alignment = { vertical: 'middle' };
                });
            }
            // Total rows
            else if (firstCell.includes('TOTAL') || firstCell === 'GRAND TOTAL (FOB)') {
                totalRows.push(rowIndex + 1);
                row.eachCell((cell, colNumber) => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECF0F1' } };
                    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF2C3E50' } };
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FF0071CE' } },
                        bottom: { style: 'double', color: { argb: 'FF0071CE' } }
                    };
                });
            }
            // Data rows - alternate background
            else if (rowData.length > 0 && rowData[0]) {
                const isEvenRow = rowIndex % 2 === 0;
                row.eachCell((cell, colNumber) => {
                    cell.font = { name: 'Segoe UI', size: 10, color: { argb: 'FF2C3E50' } };
                    if (isEvenRow) {
                        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' } };
                    }
                    // Format number cells
                    if (typeof cell.value === 'number') {
                        if (colNumber >= 6 && colNumber <= 7) {
                            cell.numFmt = '$#,##0.0000';
                        } else if (colNumber === 8) {
                            cell.numFmt = '0.00%';
                        }
                    }
                });
            }
            
            // Apply borders to all cells with content
            row.eachCell((cell, colNumber) => {
                if (cell.value) {
                    cell.border = cell.border || {
                        top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
                        left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
                        bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
                        right: { style: 'thin', color: { argb: 'FFD0D0D0' } }
                    };
                }
            });
        });
        
        // Generate filename
        const filename = `${program.replace(/\s+/g, '_')}_${supplier.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
        
        // Export using ExcelJS
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        
        console.log('✅ Excel exported with Walmart styling!');
        alert('✅ Excel exported successfully!\n\nIncludes:\n• Walmart colors & fonts\n• All input data\n• Verification formulas\n• Visual bar chart');
        
    } catch (error) {
        console.error('Error exporting Excel:', error);
        alert('Error exporting Excel: ' + error.message);
    }
}

/**
 * Export to PowerPoint (single slide with image)
 */
async function exportToPowerPoint() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        // Generate output first
        const { l4Data, grandTotal } = window.calculatedData;
        updateProgramDetails();
        updateOutputDateTime();
        generateL2Output(l4Data, grandTotal);
        generateL3Output(l4Data, grandTotal);
        generateL4Output(l4Data, grandTotal);
        generatePieChart(l4Data, grandTotal);
        
        // Show output panel temporarily
        const outputPanel = document.getElementById('outputPanel');
        outputPanel.style.display = 'block';
        
        const a4Sheet = document.querySelector('.a4-sheet');
        
        // Capture as canvas
        const canvas = await html2canvas(a4Sheet, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // Convert to base64
        const imgData = canvas.toDataURL('image/png');
        
        // Get program name
        const program = document.getElementById('programDescription')?.value || 'Cost Analysis';
        
        // Create presentation
        const pptx = new PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE'; // 16:9 format
        
        // Check if content is too tall (A4 height vs available slide height)
        const canvasAspect = canvas.height / canvas.width;
        const a4Aspect = 297 / 210; // A4 aspect ratio
        
        // Calculate how many items in L4 to determine if we need 2 slides
        const totalL4Items = Object.values(l4Data).reduce((sum, section) => sum + section.items.length, 0);
        
        // If more than 20 L4 items or canvas is very tall, split into 2 slides
        if (totalL4Items > 20 || canvasAspect > 1.6) {
            // SLIDE 1: Top half (Header + L2 + L3 + Pie Chart)
            const slide1 = pptx.addSlide();
            slide1.background = { color: 'FFFFFF' };
            
            slide1.addText(`${program} - Cost Analysis (1/2)`, {
                x: 0.5,
                y: 0.2,
                w: 12.5,
                h: 0.4,
                fontSize: 16,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            // Crop top half of image
            const halfHeight = canvas.height / 2;
            const topCanvas = document.createElement('canvas');
            topCanvas.width = canvas.width;
            topCanvas.height = halfHeight;
            const topCtx = topCanvas.getContext('2d');
            topCtx.drawImage(canvas, 0, 0, canvas.width, halfHeight, 0, 0, canvas.width, halfHeight);
            const topImgData = topCanvas.toDataURL('image/png');
            
            slide1.addImage({
                data: topImgData,
                x: 0.5,
                y: 0.8,
                w: 12.5,
                h: 6.2,
                sizing: { type: 'contain', w: 12.5, h: 6.2 }
            });
            
            // SLIDE 2: Bottom half (L4 Details)
            const slide2 = pptx.addSlide();
            slide2.background = { color: 'FFFFFF' };
            
            slide2.addText(`${program} - Cost Analysis (2/2)`, {
                x: 0.5,
                y: 0.2,
                w: 12.5,
                h: 0.4,
                fontSize: 16,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            // Crop bottom half of image
            const bottomCanvas = document.createElement('canvas');
            bottomCanvas.width = canvas.width;
            bottomCanvas.height = halfHeight;
            const bottomCtx = bottomCanvas.getContext('2d');
            bottomCtx.drawImage(canvas, 0, halfHeight, canvas.width, halfHeight, 0, 0, canvas.width, halfHeight);
            const bottomImgData = bottomCanvas.toDataURL('image/png');
            
            slide2.addImage({
                data: bottomImgData,
                x: 0.5,
                y: 0.8,
                w: 12.5,
                h: 6.2,
                sizing: { type: 'contain', w: 12.5, h: 6.2 }
            });
            
        } else {
            // Single slide - content fits
            const slide = pptx.addSlide();
            slide.background = { color: 'FFFFFF' };
            
            slide.addText(`${program} - Cost Analysis`, {
                x: 0.5,
                y: 0.3,
                w: 12.5,
                h: 0.5,
                fontSize: 18,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            slide.addImage({
                data: imgData,
                x: 0.5,
                y: 1.0,
                w: 12.5,
                h: 6.5,
                sizing: { type: 'contain', w: 12.5, h: 6.5 }
            });
        }
        
        // Hide output panel
        outputPanel.style.display = 'none';
        

        const filename = `${program.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pptx`;
        pptx.writeFile({ fileName: filename });
        
        console.log('✅ PowerPoint exported successfully!');
        
    } catch (error) {
        console.error('Error exporting PowerPoint:', error);
        alert('Error exporting PowerPoint. Please try again.');
    }
}
