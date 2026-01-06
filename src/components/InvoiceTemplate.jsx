import { formatAmountInWords } from '../utils/numberToWords';

function InvoiceTemplate({ invoiceData, onBack }) {
    if (!invoiceData) return null;

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}.${month}.${year}`;
    };

    // Format time for display (remove seconds if present)
    const formatTime = (timeString) => {
        if (!timeString) return '';
        // Remove any seconds if present
        return timeString.replace(/:00$/, '');
    };

    // Calculate R/O (round off) value - Round DOWN to nearest 10
    const calculateRoundOff = (totalAmount) => {
        const amount = parseFloat(totalAmount);
        // Get the last digit of the integer part
        const integerPart = Math.floor(amount);
        const lastDigit = integerPart % 10;

        // Round down to nearest 10
        const roundedToTen = integerPart - lastDigit;

        // Calculate difference
        const difference = amount - roundedToTen;

        return (difference).toFixed(2);
    };

    // Calculate rounded total amount - Round DOWN to nearest 10
    const calculateRoundedTotal = (totalAmount) => {
        const amount = parseFloat(totalAmount);
        const integerPart = Math.floor(amount);
        const lastDigit = integerPart % 10;

        // Round down to nearest 10
        const roundedToTen = integerPart - lastDigit;

        return roundedToTen.toFixed(2);
    };

    // Get rounded total and round off values
    const roundedTotal = calculateRoundedTotal(invoiceData.totalAmount);
    const roundOffValue = calculateRoundOff(invoiceData.totalAmount);

    return (
        <div className="invoice-template-container">
            <div className="template-controls">
                <button onClick={onBack} className="back-btn">
                    ← Back to Form
                </button>
                <button onClick={() => window.print()} className="print-btn">
                    🖨️ Print Invoice
                </button>
            </div>

            <table className="outer-table">
                <tbody>

                    {/* TITLE */}
                    <tr>
                        <td colSpan="8" className="invoice-header">GST INVOICE</td>
                    </tr>

                    {/* SELLER + INVOICE */}
                    <tr>
                        <td colSpan="5" className="seller-info">
                            <div className="seller-name">{invoiceData.trader.name}</div>
                            <div className="seller-address">{invoiceData.trader.address}</div>
                            <div className="seller-contact">Ph. No. : {invoiceData.trader.phone}</div>
                            <div className="seller-gstin">GSTIN No. : {invoiceData.trader.gstin}</div>
                        </td>
                        <td colSpan="3" className="invoice-info">
                            <div className="invoice-details-no"><b>Invoice No :</b> {invoiceData.invoiceNumber}</div>
                            <div className="invoice-details-date"><b>Date :</b> {formatDate(invoiceData.date)}</div>
                        </td>
                    </tr>

                    {/* CONSIGNEE + PO - Fixed to match image format */}
                    <tr>
                        <td colSpan="4" className="consignee-details">
                            <b className="consignee-header">Consignee :</b><br />
                            <div className="consignee-line">
                                <span className="consignee-label">NAME :</span> {invoiceData.consigneeName}
                            </div>
                            <div className="consignee-line">
                                <span className="consignee-label">ADDRESS :</span> {invoiceData.consigneeAddress}
                            </div>
                            <div className="consignee-line">
                                <span className="consignee-label">CITY :</span> {invoiceData.consigneeCity}
                            </div>
                            <div className="consignee-line">
                                <span className="consignee-label">GSTIN NO. :</span> {invoiceData.consigneeGSTIN || ""}
                            </div>
                        </td>
                        <td colSpan="4" className="po-details">
                            <div className="po-line">
                                <b>P.O. No :</b> {invoiceData.poNumber}
                            </div>
                            <div className="po-line">
                                <b>Date :</b> {invoiceData.poDate}
                            </div>
                            <div className="po-line">
                                <b>Nature of Supply :</b> Goods
                            </div>
                            <div className="po-line">
                                <b>Place of Supply :</b> {invoiceData.placeOfSupply}
                            </div>
                            <div className="po-line">
                                <b>Date of Supply :</b> {formatDate(invoiceData.dateOfSupply)}
                            </div>
                            <div className="po-line">
                                <b>Time of Supply :</b> {formatTime(invoiceData.timeOfSupply)}
                            </div>
                            <div className="po-line">
                                <b>Sent Through :</b> {invoiceData.sentThrough}
                            </div>
                        </td>
                    </tr>

                    {/* MATERIAL */}
                    <tr>
                        <td colSpan="8" className="building_material">BUILDING MATERIALS</td>
                    </tr>

                    {/* ITEMS HEADER - Fixed: Direct table rows */}
                    <tr className="items-main-table">
                        <th rowSpan="2">Sr. No.</th>
                        <th colSpan="2">Description of Goods</th>
                        <th rowSpan="2">HSN Code GST</th>
                        <th rowSpan="2" style={{ minWidth: "80px" }}>UOM</th>
                        <th rowSpan="2">QTY</th>
                        <th rowSpan="2">RATE</th>
                        <th rowSpan="2">AMOUNT</th>
                    </tr>
                    <tr className="items-main-table">
                        <th>Part No.</th>
                        <th>Part Name</th>
                    </tr>

                    {/* ITEMS BODY - Fixed: Direct table rows */}
                    {invoiceData.items.map((item, i) => (
                        <tr key={i} className="items-main-table">
                            <td>{i + 1}</td>
                            <td>{item.partNo}</td>
                            <td>{item.partName}</td>
                            <td>{item.hsnCode}</td>
                            <td>{item.uom}</td>
                            <td>{item.quantity}</td>
                            <td>{Number(item.rate).toFixed(2)}</td>
                            <td>{Number(item.amount).toFixed(2)}</td>
                        </tr>
                    ))}

                    {/* EMPTY ROWS */}
                    {[...Array(Math.max(0, 10 - invoiceData.items.length))].map((_, i) => (
                        <tr key={`empty-${i}`} className="items-main-table">
                            <td>&nbsp;</td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                        </tr>
                    ))}

                    {/* PACKING + TOTALS */}
                    <tr>
                        <td colSpan="4">
                            <div className="packing-detail">
                                <b>Packing Detail</b><br />
                                Total No.of Boxes :<br />
                                Total Weight :<br /><br />
                            </div>

                            <div className="term-and-condition">
                                <b>Term & Condition : </b><br />
                                <span>1. Interest 24% p.a. will be charged if the invoice is not paid after due date. <br /></span>
                                <span>2. All disputes are Subject to Odisha Jurisdiction only.</span>
                            </div>
                        </td>
                        <td colSpan="4">
                            {[
                                { label: "Total Freight", value: Number(invoiceData.totalFreight).toFixed(2) },
                                { label: "Total Taxable Amount", value: invoiceData.totalTaxableAmount },
                                { label: `CGST @ ${invoiceData.cgstRate}%`, value: invoiceData.cgstAmount },
                                { label: `SGST @ ${invoiceData.sgstRate}%`, value: invoiceData.sgstAmount },
                                { label: "R/O", value: " (-) " + roundOffValue }
                            ].map((item, index) => (
                                <div key={index} className="totals-cell">
                                    <span>{item.label}:</span>
                                    <span>{item.value}</span>
                                </div>
                            ))}
                        </td>
                    </tr>

                    {/* AMOUNT */}
                    <tr>
                        <td colSpan="4" className="totals-cell-words">
                            Amount in Words: 
                            {" " + formatAmountInWords(Math.trunc(invoiceData.totalAmount))}
                        </td>
                        <td colSpan="4" >
                            <div className="totals-cell">
                                <span>Total Amount : </span>
                                <span>{roundedTotal}</span>
                            </div>
                        </td>
                    </tr>

                    {/* DECLARATION */}
                    <tr>
                        <td colSpan="4">
                            <div className="declaration-cell">
                                <b>Declaration :</b><br />
                                We declare that this invoice shows that actual price of the
                                goods described and that all particulars are true & correct and our registration
                                certificate under the Goods & Service Tax Act.
                            </div>
                        </td>
                        <td colSpan="4">
                            <div className="signature">
                                For {invoiceData.trader.name}<br />
                                Auth. Signatory
                            </div>
                        </td>
                    </tr>

                </tbody>
            </table>

        </div>
    );
}

export default InvoiceTemplate;