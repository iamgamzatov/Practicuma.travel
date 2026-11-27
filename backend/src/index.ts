import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import { tours, mapPoints, contentItems } from './data/data'
dotenv.config()

const partnerRequests: Array<{ company: string; name: string; email: string; phone: string; region: string; message: string; id: string; submittedAt: string}> = []

const PORT = process.env.PORT || 4000
const app = express()
app.use(cors())
app.use(express.json())

app.post('/api/partner-requests', (req, res) => {

})

app.get('/api/health', (req, res) => {
    const timestamp = new Date().toISOString()
    res.json( {status : 'ok', timestamp})
})

app.get('/api/tours', (req, res) => {
    let result = tours
    if (req.query.category) {
        result = result.filter((item) => item.category === req.query.category)
    }
    if (req.query.difficulty) {
        result = result.filter((item) => item.difficulty === req.query.difficulty)
    }
    if (req.query.maxPrice) {
        const limit = Number(req.query.maxPrice)
        if (!Number.isNaN(limit)) {
            result = result.filter((item) => item.price <= limit)
        }
    }
    if (req.query.query) {
        const search = String(req.query.query).toLowerCase().trim()
        result = result.filter((item) => item.title.toLowerCase().includes(search))
    }
    res.json(result)
})

app.get('/api/tours/:slug', (req, res) => {
    
    const tour = tours.find((item) => item.slug === req.params.slug.toLowerCase())
    
    if (!tour) return res.status(404).json({ error: 'Тур не найден' })
    res.json(tour)
})

app.get('/api/map-points', (req, res) => {
    let result = mapPoints
    if (req.query.region) {
        result = result.filter((item) => item.region.toLowerCase() === String(req.query.region).trim().toLowerCase())
    }
    res.json(result)

})

app.get('/api/content', (req, res) => {
    let result = contentItems
    if (req.query.type) {
        result = result.filter((item) => item.type.toLowerCase() === String(req.query.type).trim().toLowerCase())
    }
    res.json(result)
})

app.listen(PORT, () => {
    console.log(`Успех - ${PORT}`)
})

