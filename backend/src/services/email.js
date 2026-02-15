import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
})

export const emailService = {
  // Send daily predictions email
  sendDailyPredictions: async (email, predictions) => {
    const html = `
      <h2>Today's Predictions</h2>
      <p>${predictions.length} predictions for you today</p>
      <a href="${process.env.FRONTEND_URL}/dashboard">View All Predictions</a>
    `

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Today's Football Predictions - PredictPro",
      html
    })
  },

  // Send verification email
  sendVerificationEmail: async (email, token) => {
    const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`

    const html = `
      <h2>Verify Your Email</h2>
      <p>Click the link below to verify your email address:</p>
      <a href="${verificationLink}">Verify Email</a>
    `

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your PredictPro Account',
      html
    })
  },

  // Send subscription confirmation
  sendSubscriptionConfirmation: async (email, plan, amount) => {
    const html = `
      <h2>Subscription Confirmed</h2>
      <p>Welcome to ${plan} plan!</p>
      <p>Amount: $${amount}/month</p>
    `

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Subscription Confirmation',
      html
    })
  }
}
