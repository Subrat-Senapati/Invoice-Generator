import React, { useState, useEffect } from 'react';

const traders = [
  {
    id: 1,
    name: "M/S Omm Sai Traders",
    address: "At-Rahamba, Po-Postal, Dist-Cuttack, 754018",
    phone: "+91 9439263769",
    gstin: "21BGGPM4543P1Z5",
    invoicePrefix: "SSTO5/", // Fixed prefix for Omm Sai Traders
    poDate: "08.11.18" // Fixed PO Date for Omm Sai Traders
  },
  {
    id: 2,
    name: "M/S Laxmi Nursingha Traders",
    address: "At/Po - Eranch, Dist-Cuttack, 754105",
    phone: "+91 9124447428 / 9938826238",
    gstin: "21AXEPS8759F2Z5",
    invoicePrefix: "LNT/68/", // Fixed prefix for Laxmi Nursingha Traders
    poDate: "29.09.18" // Fixed PO Date for Laxmi Nursingha Traders
  }
];

function InvoiceForm({ onGenerateInvoice }) {
  const [selectedTrader, setSelectedTrader] = useState(traders[0]);
  const [invoicePrefix, setInvoicePrefix] = useState("");
  const [invoiceSuffix, setInvoiceSuffix] = useState("");
  const [formData, setFormData] = useState({
    invoiceNumber: '',
    date: '',
    consigneeName: '',
    consigneeAddress: '',
    consigneeCity: '',
    consigneeGSTIN: '',
    poNumber: '',
    poDate: traders[0].poDate, // Set initial PO Date
    placeOfSupply: 'Cuttack',
    dateOfSupply: '',
    timeOfSupply: '2.00pm',
    sentThrough: 'By Truck',
    items: [
      {
        partNo: '',
        partName: '',
        hsnCode: '',
        uom: '',
        quantity: '',
        rate: '',
        amount: ''
      }
    ],
    totalFreight: '0.00',
    cgstRate: '14',
    sgstRate: '14'
  });

  // Update PO Date when trader changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      poDate: selectedTrader.poDate
    }));
    
    // Reset invoice number when trader changes
    setInvoiceSuffix("");
  }, [selectedTrader]);

  // Update invoice number when suffix changes
  useEffect(() => {
    const fullInvoiceNumber = selectedTrader.invoicePrefix + invoiceSuffix;
    setFormData(prev => ({
      ...prev,
      invoiceNumber: fullInvoiceNumber
    }));
  }, [invoicePrefix, invoiceSuffix]);

  // Set date of supply same as invoice date
  useEffect(() => {
    if (formData.date) {
      setFormData(prev => ({
        ...prev,
        dateOfSupply: formData.date
      }));
    }
  }, [formData.date]);

  const handleTraderChange = (e) => {
    const traderId = parseInt(e.target.value);
    const trader = traders.find(t => t.id === traderId);
    setSelectedTrader(trader);
    setInvoicePrefix(trader.invoicePrefix);
  };

  const handleInvoiceSuffixChange = (e) => {
    setInvoiceSuffix(e.target.value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const updatedItems = [...formData.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [name]: value
    };

    // Calculate amount if quantity and rate are provided
    if ((name === 'quantity' || name === 'rate') && updatedItems[index].quantity && updatedItems[index].rate) {
      const qty = parseFloat(updatedItems[index].quantity) || 0;
      const rate = parseFloat(updatedItems[index].rate) || 0;
      updatedItems[index].amount = (qty * rate).toFixed(2);
    }

    setFormData({
      ...formData,
      items: updatedItems
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          partNo: '',
          partName: '',
          hsnCode: '',
          uom: '',
          quantity: '',
          rate: '',
          amount: ''
        }
      ]
    });
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const updatedItems = formData.items.filter((_, i) => i !== index);
      setFormData({
        ...formData,
        items: updatedItems
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate totals
    const totalTaxableAmount = formData.items.reduce((sum, item) => {
      return sum + (parseFloat(item.amount) || 0);
    }, 0);

    const cgstAmount = (totalTaxableAmount * (parseFloat(formData.cgstRate) / 100)).toFixed(2);
    const sgstAmount = (totalTaxableAmount * (parseFloat(formData.sgstRate) / 100)).toFixed(2);
    const totalAmount = (totalTaxableAmount + parseFloat(cgstAmount) + parseFloat(sgstAmount) + parseFloat(formData.totalFreight || 0)).toFixed(2);

    const invoiceData = {
      trader: selectedTrader,
      ...formData,
      totalTaxableAmount: totalTaxableAmount.toFixed(2),
      cgstAmount,
      sgstAmount,
      totalAmount
    };

    onGenerateInvoice(invoiceData);
  };

  return (
    <div className="invoice-form-container">
      <h2>Create GST Invoice</h2>
      <form onSubmit={handleSubmit} className="invoice-form">
        
        {/* Trader Selection */}
        <div className="form-section">
          <h3>Select Trader</h3>
          <div className="form-row">
            <div className="form-group full-width">
              <label>Trader *</label>
              <select 
                value={selectedTrader.id} 
                onChange={handleTraderChange}
                className="trader-select"
              >
                {traders.map(trader => (
                  <option key={trader.id} value={trader.id}>
                    {trader.name}
                  </option>
                ))}
              </select>
              <div className="trader-info">
                <p><strong>Address:</strong> {selectedTrader.address}</p>
                <p><strong>Phone:</strong> {selectedTrader.phone}</p>
                <p><strong>GSTIN:</strong> {selectedTrader.gstin}</p>
                <p><strong>Fixed PO Date:</strong> {selectedTrader.poDate}</p>
                {selectedTrader.invoicePrefix && (
                  <p><strong>Fixed Invoice Prefix:</strong> {selectedTrader.invoicePrefix}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="form-section">
          <h3>Invoice Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Invoice Number *</label>
              {selectedTrader.invoicePrefix ? (
                <div className="invoice-number-input">
                  <span className="invoice-prefix">{selectedTrader.invoicePrefix}</span>
                  <input
                    type="text"
                    value={invoiceSuffix}
                    onChange={handleInvoiceSuffixChange}
                    placeholder="Enter suffix (e.g., 1597)"
                    required
                    className="invoice-suffix"
                  />
                  <div className="invoice-full">
                    <strong>Full Invoice Number:</strong> {selectedTrader.invoicePrefix}{invoiceSuffix}
                  </div>
                </div>
              ) : (
                <input
                  type="text"
                  name="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={handleChange}
                  required
                  placeholder="Enter invoice number (e.g., 5530, LNT/130/18)"
                />
              )}
            </div>
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Consignee Details */}
        <div className="form-section">
          <h3>Consignee Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Consignee Name *</label>
              <input
                type="text"
                name="consigneeName"
                value={formData.consigneeName}
                onChange={handleChange}
                required
                placeholder="e.g., P.E.O Kantapada G.P"
              />
            </div>
            <div className="form-group">
              <label>Consignee GSTIN</label>
              <input
                type="text"
                name="consigneeGSTIN"
                value={formData.consigneeGSTIN}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group full-width">
              <label>Consignee Address *</label>
              <input
                type="text"
                name="consigneeAddress"
                value={formData.consigneeAddress}
                onChange={handleChange}
                required
                placeholder="Block- Kantapada"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>City *</label>
              <input
                type="text"
                name="consigneeCity"
                value={formData.consigneeCity}
                onChange={handleChange}
                required
                placeholder="Dist-Cuttack"
              />
            </div>
            <div className="form-group">
              <label>Place of Supply *</label>
              <select
                name="placeOfSupply"
                value={formData.placeOfSupply}
                onChange={handleChange}
                required
              >
                <option value="Cuttack">Cuttack</option>
                <option value="Bhubaneswar">Bhubaneswar</option>
                <option value="Jagatsinghpur">Jagatsinghpur</option>
                <option value="Niali">Niali</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* PO Details - Fixed based on trader */}
        <div className="form-section">
          <h3>Purchase Order Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>PO Number</label>
              <input
                type="text"
                name="poNumber"
                value={formData.poNumber}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>
            <div className="form-group">
              <label>PO Date (Fixed)</label>
              <input
                type="text"
                value={formData.poDate}
                readOnly
                className="fixed-field"
              />
              <small className="field-note">Fixed date based on selected trader</small>
            </div>
          </div>
        </div>

        {/* Items Details */}
        <div className="form-section">
          <h3>Items Details</h3>
          {formData.items.map((item, index) => (
            <div key={index} className="item-row">
              <h4>Item {index + 1}</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Part No.</label>
                  <input
                    type="text"
                    name="partNo"
                    value={item.partNo}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Optional"
                  />
                </div>
                <div className="form-group">
                  <label>Part Name *</label>
                  <input
                    type="text"
                    name="partName"
                    value={item.partName}
                    onChange={(e) => handleItemChange(index, e)}
                    required
                    placeholder="e.g., RCC Rings, TMT STEEL"
                  />
                </div>
                <div className="form-group">
                  <label>HSN Code</label>
                  <input
                    type="text"
                    name="hsnCode"
                    value={item.hsnCode}
                    onChange={(e) => handleItemChange(index, e)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>UOM</label>
                  <select
                    name="uom"
                    value={item.uom}
                    onChange={(e) => handleItemChange(index, e)}
                  >
                    <option value="">Select Unit</option>
                    <option value="pc">pc</option>
                    <option value="Kg">Kg</option>
                    <option value="Bag">Bag</option>
                    <option value="Meter">Meter</option>
                    <option value="Liter">Liter</option>
                    <option value="Box">Box</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, e)}
                    required
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Rate *</label>
                  <input
                    type="number"
                    name="rate"
                    value={item.rate}
                    onChange={(e) => handleItemChange(index, e)}
                    required
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input
                    type="text"
                    name="amount"
                    value={item.amount}
                    readOnly
                    className="amount-field"
                  />
                </div>
              </div>
              {formData.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="remove-item-btn"
                >
                  Remove Item
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="add-item-btn"
          >
            + Add Another Item
          </button>
        </div>

        {/* Tax and Shipping Details */}
        <div className="form-section">
          <h3>Tax & Shipping Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>CGST Rate (%) *</label>
              <select
                name="cgstRate"
                value={formData.cgstRate}
                onChange={handleChange}
                required
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="9">9%</option>
                <option value="14">14%</option>
                <option value="18">18%</option>
              </select>
            </div>
            <div className="form-group">
              <label>SGST Rate (%) *</label>
              <select
                name="sgstRate"
                value={formData.sgstRate}
                onChange={handleChange}
                required
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="9">9%</option>
                <option value="14">14%</option>
                <option value="18">18%</option>
              </select>
            </div>
            <div className="form-group">
              <label>Freight Amount</label>
              <input
                type="number"
                name="totalFreight"
                value={formData.totalFreight}
                onChange={handleChange}
                step="0.01"
                min="0"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date of Supply *</label>
              <input
                type="date"
                name="dateOfSupply"
                value={formData.dateOfSupply}
                onChange={handleChange}
                required
                className="readonly-field"
                readOnly
              />
              <small className="field-note">Same as invoice date</small>
            </div>
            <div className="form-group">
              <label>Time of Supply</label>
              <select
                name="timeOfSupply"
                value={formData.timeOfSupply}
                onChange={handleChange}
              >
                <option value="9.00am">9.00 AM</option>
                <option value="10.00am">10.00 AM</option>
                <option value="11.00am">11.00 AM</option>
                <option value="12.00pm">12.00 PM</option>
                <option value="1.00pm">1.00 PM</option>
                <option value="2.00pm">2.00 PM</option>
                <option value="3.00pm">3.00 PM</option>
                <option value="4.00pm">4.00 PM</option>
                <option value="5.00pm">5.00 PM</option>
              </select>
            </div>
            <div className="form-group">
              <label>Sent Through</label>
              <select
                name="sentThrough"
                value={formData.sentThrough}
                onChange={handleChange}
              >
                <option value="By Truck">By Truck</option>
                <option value="By Courier">By Courier</option>
                <option value="By Train">By Train</option>
                <option value="By Hand">By Hand</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="generate-btn">
            Generate Invoice
          </button>
        </div>
      </form>
    </div>
  );
}

export default InvoiceForm;