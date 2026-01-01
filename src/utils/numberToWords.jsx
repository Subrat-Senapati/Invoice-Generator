export const numberToWords = (num) => {
  if (num === 0) return 'Zero';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const numString = num.toString();
  
  if (num < 10) return ones[num];
  if (num < 20) return teens[num - 10];
  if (num < 100) {
    return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
  }
  
  // Handle thousands
  if (num < 1000) {
    return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '');
  }
  
  // Handle thousands and lakhs
  if (num < 100000) {
    const thousands = Math.floor(num / 1000);
    const remainder = num % 1000;
    return numberToWords(thousands) + ' Thousand' + (remainder !== 0 ? ' ' + numberToWords(remainder) : '');
  }
  
  if (num < 10000000) {
    const lakhs = Math.floor(num / 100000);
    const remainder = num % 100000;
    return numberToWords(lakhs) + ' Lakh' + (remainder !== 0 ? ' ' + numberToWords(remainder) : '');
  }
  
  return 'Number too large';
};

export const getAmountInWords = (amount) => {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  
  let words = numberToWords(rupees) + ' rupes';
  
  if (paise > 0) {
    words += ' and ' + numberToWords(paise) + ' paise';
  }
  
  return words + ' only';
};

// Special formatting for common amounts from your PDF
export const formatAmountInWords = (amount) => {
  const specialCases = {
    54250: 'Fiftyfour thousand Twot hundred Fifty rupes only',
    2006: 'Two thousand Six rupes only',
    72000: 'Seventytwo thousand rupes only',
    18240: 'Eighteen thousand Two hundred Fourty rupes only'
  };
  
  if (specialCases[amount]) {
    return specialCases[amount];
  }
  
  return getAmountInWords(amount);
};