import type { Order } from "@/lib/data"

export function generateInvoiceHTML(order: Order, userName: string, address: any) {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date)
  }

  const calculateSubtotal = () => {
    return order.products.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const subtotal = calculateSubtotal()
  const tax = subtotal * 0.1 // Assuming 10% tax
  const total = order.totalAmount

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice #${order.id}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 0;
          color: #333;
        }
        .invoice-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 30px;
        }
        .invoice-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        .invoice-title {
          font-size: 24px;
          font-weight: bold;
          color: #1a1a1a;
        }
        .invoice-details {
          margin-bottom: 30px;
        }
        .invoice-details-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .invoice-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        .invoice-table th, .invoice-table td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        .invoice-table th {
          background-color: #f8f8f8;
        }
        .invoice-total {
          display: flex;
          justify-content: flex-end;
        }
        .invoice-total-table {
          width: 300px;
        }
        .invoice-total-table td {
          padding: 5px;
        }
        .invoice-total-table .total {
          font-weight: bold;
          font-size: 18px;
        }
        .invoice-footer {
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #777;
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="invoice-header">
          <div>
            <div class="invoice-title">INVOICE</div>
            <div>E-commerce Store</div>
          </div>
          <div>
            <div>Invoice #: ${order.id}</div>
            <div>Date: ${formatDate(order.createdAt)}</div>
          </div>
        </div>
        
        <div class="invoice-details">
          <div class="invoice-details-row">
            <div>
              <div><strong>Billed To:</strong></div>
              <div>${userName}</div>
              ${
                address
                  ? `
                <div>${address.street}</div>
                <div>${address.city}, ${address.state} ${address.pincode}</div>
                <div>${address.country}</div>
              `
                  : ""
              }
            </div>
            <div>
              <div><strong>Payment Information:</strong></div>
              <div>Payment ID: ${order.razorpayOrderId}</div>
              <div>Status: ${order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}</div>
            </div>
          </div>
        </div>
        
        <table class="invoice-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.products
              .map(
                (item) => `
              <tr>
                <td>${item.productId} - ${item.variantId}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
        
        <div class="invoice-total">
          <table class="invoice-total-table">
            <tr>
              <td>Subtotal:</td>
              <td>$${subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td>Tax (10%):</td>
              <td>$${tax.toFixed(2)}</td>
            </tr>
            <tr class="total">
              <td>Total:</td>
              <td>$${total.toFixed(2)}</td>
            </tr>
          </table>
        </div>
        
        <div class="invoice-footer">
          <p>Thank you for your business!</p>
          <p>If you have any questions about this invoice, please contact support@example.com</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function downloadInvoice(order: Order, userName: string, address: any) {
  const invoiceHTML = generateInvoiceHTML(order, userName, address)

  // Create a Blob with the HTML content
  const blob = new Blob([invoiceHTML], { type: "text/html" })

  // Create a URL for the Blob
  const url = URL.createObjectURL(blob)

  // Create a temporary link element
  const link = document.createElement("a")
  link.href = url
  link.download = `invoice-${order.id}.html`

  // Append the link to the body
  document.body.appendChild(link)

  // Trigger the download
  link.click()

  // Clean up
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
