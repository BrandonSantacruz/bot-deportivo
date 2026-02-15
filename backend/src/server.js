import express from 'express'
import cors from 'cors'
import config from './config.js'
import predictionsRouter from './routes/predictions.js'
import subscriptionsRouter from './routes/subscriptions.js'
import usersRouter from './routes/users.js'
import adminRouter from './routes/admin.js'
import blogRouter from './routes/blog.js'

const app = express()

// Middleware
app.use(cors({
  origin: config.FRONTEND_URL,
  credentials: true
}))

app.use(express.json())

// Routes
app.use('/api/predictions', predictionsRouter)
app.use('/api/subscriptions', subscriptionsRouter)
app.use('/api/users', usersRouter)
app.use('/api/admin', adminRouter)
app.use('/api/blog', blogRouter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' })
})

// Error handling
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

const PORT = config.PORT
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
