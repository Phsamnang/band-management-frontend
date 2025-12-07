// Format date helper for Khmer format
export const formatDateKhmer = (dateString: string) => {
  try {
    const date = new Date(dateString);
    const days = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
    const months = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
    
    const day = days[date.getDay()];
    const dayNum = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ទី ${dayNum} ខែ ${month} ឆ្នាំ${year}`;
  } catch {
    return dateString;
  }
};

// Format currency helper
export const formatCurrency = (amount: string | number | null | undefined) => {
  if (amount === null || amount === undefined) return "-";
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `$${num.toFixed(2)}`;
};

// Format invoice number with leading zeros
export const formatInvoiceNumber = (num: string | number) => {
  const invoiceNum = typeof num === 'string' ? parseInt(num) : num;
  return `N° ${String(invoiceNum).padStart(6, '0')}`;
};

