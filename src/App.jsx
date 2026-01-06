import React, { useState } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoiceTemplate from './components/InvoiceTemplate';
import './App.css';

function App() {
  const [invoiceData, setInvoiceData] = useState(null);
  const [showTemplate, setShowTemplate] = useState(false);

  const handleGenerateInvoice = (data) => {
    // Set default dates if not provided
    const processedData = {
      ...data,
      dateOfSupply: data.dateOfSupply || data.date,
      date: data.date || new Date().toISOString().split('T')[0]
    };
    setInvoiceData(processedData);
    setShowTemplate(true);
  };

  const handleBackToForm = () => {
    setShowTemplate(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>GST Invoice Generator</h1>
        <p>Select trader, fill details, and generate exact PDF replica</p>
      </header>

      <main className="App-main">
        {!showTemplate ? (
          <InvoiceForm 
            onGenerateInvoice={handleGenerateInvoice} 
            // Pass existing data back to form
            initialData={invoiceData}
          />
        ) : (
          <InvoiceTemplate 
            invoiceData={invoiceData} 
            onBack={handleBackToForm}
          />
        )}
      </main>

      <footer className="App-footer">
        <p>GST Invoice Generator © 2024 | Exact PDF Design Replication</p>
      </footer>
    </div>
  );
}

export default App;