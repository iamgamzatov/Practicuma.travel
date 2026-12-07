import { Router } from 'express'
import { tours } from '../data/data'
import { syncTours } from '../services/tour-sync.service'

export const toursRouter = Router()

toursRouter.get('/', (req, res) => {
    let result = tours
    if (req.query.category) {
        const category = String(req.query.category).trim().toLowerCase()
        result = result.filter((item) => item.category.toLowerCase().trim() === category)
    }
    if (req.query.difficulty) {
        const difficulties = String(req.query.difficulty).toLowerCase().split(',').map((element) => element.trim())

   
        result = result.filter((item) => difficulties.includes(item.difficulty.toLowerCase().trim()))
    }
    if (req.query.maxPrice) {
        const rawPrice = String(req.query.maxPrice).trim()
        if (rawPrice) {
            const limit = Number(rawPrice)
            if (Number.isFinite(limit) && limit >= 0 ) {
                result = result.filter((item) => item.price <= limit)
            }
        }
    }
    if (req.query.query) {
        const search = String(req.query.query).toLowerCase().trim()
        result = result.filter((item) => item.title.toLowerCase().includes(search))
    }
    res.json(result)
})

toursRouter.get('/:slug', (req, res) => {
    const slug = req.params.slug.toLowerCase().trim()
    
    const tour = tours.find((item) => item.slug.toLowerCase().trim() === slug )
    
    if (!tour) return res.status(404).json({ error: 'Тур не найден' })
    res.json(tour)
})

toursRouter.post('/sync', async (req, res) => {
    if (!Array.isArray(req.body)) 
        return res.status(400).json({error: 'Ожидается массив туров'})
    try {
        const result = await syncTours(req.body)
        res.status(200).json(result)
    } catch (error) { 
        console.error('проблема на стороне сервера в toursRouter', error)
        res.status(500).json({ error: 'Ошибка на сервере' }) 
    }

})