import transporter from "../config/nodemailer.js";

const currency = "Rs";

const buildItemsRows = (items) => {
    return items.map(item => `
        <tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${item.name} (${item.size})</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${currency} ${item.price}</td>
        </tr>
    `).join('')
}

// Sends an order invoice to the customer's checkout email right after an order is placed
const sendInvoiceEmail = async (order, orderId) => {
    try {
        const { address, items, amount, paymentMethod, date } = order
        if (!address?.email) return

        const html = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
                <h2>Thank you for your order, ${address.firstName}!</h2>
                <p>Your order has been placed successfully. Here is your invoice.</p>
                <p>
                    <b>Order ID:</b> ${orderId}<br/>
                    <b>Date:</b> ${new Date(date).toLocaleString()}<br/>
                    <b>Payment Method:</b> ${paymentMethod}
                </p>
                <table style="width:100%;border-collapse:collapse;margin-top:16px;">
                    <thead>
                        <tr style="background:#f5f5f5;">
                            <th style="padding:8px;text-align:left;">Item</th>
                            <th style="padding:8px;text-align:center;">Qty</th>
                            <th style="padding:8px;text-align:right;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${buildItemsRows(items)}
                    </tbody>
                </table>
                <p style="text-align:right;margin-top:12px;font-size:16px;"><b>Total: ${currency} ${amount}</b></p>
                <hr/>
                <p>
                    <b>Shipping Address:</b><br/>
                    ${address.firstName} ${address.lastName}<br/>
                    ${address.street}, ${address.city}, ${address.state} ${address.zipcode}<br/>
                    ${address.country}<br/>
                    Phone: ${address.phone}
                </p>
            </div>
        `

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: address.email,
            subject: `Invoice for your order #${orderId}`,
            html
        })
    } catch (error) {
        console.log("Failed to send invoice email:", error.message)
    }
}

// Sends a tracking/status update email whenever the admin changes an order's status
const sendTrackingUpdateEmail = async (order, orderId, status) => {
    try {
        const { address } = order
        if (!address?.email) return

        const html = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
                <h2>Order Update</h2>
                <p>Hi ${address.firstName}, your order status has been updated.</p>
                <p>
                    <b>Order ID:</b> ${orderId}<br/>
                    <b>Current Status:</b> ${status}
                </p>
                <p>You can track your order anytime from your account's orders page.</p>
            </div>
        `

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: address.email,
            subject: `Order #${orderId} status update: ${status}`,
            html
        })
    } catch (error) {
        console.log("Failed to send tracking update email:", error.message)
    }
}

export { sendInvoiceEmail, sendTrackingUpdateEmail }
