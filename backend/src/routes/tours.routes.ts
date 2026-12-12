import { Router } from 'express'
import { getAllTours, getTourBySlug, syncTours} from '../services/tour-sync.service'
import { syncPracticumaTours } from '../services/practicuma.service'

export const toursRouter = Router()

toursRouter.get('/', async (req, res) => {
    try {
        let result = await getAllTours()
        if (req.query.category) {
            const category = String(req.query.category).trim().toLowerCase()
            result = result.filter((item) => item.category.toLowerCase().trim() === category)
        }
        if (req.query.difficulty) {
            
            const difficulties = String(req.query.difficulty).toLowerCase().split(',').map((element) => element.trim())


            result = result.filter((item) => item.difficulty !== undefined && difficulties.includes(item.difficulty.toLowerCase().trim()))
        }
        if (req.query.maxPrice) {
            const rawPrice = String(req.query.maxPrice).trim()
            if (rawPrice) {
                const limit = Number(rawPrice)
                if (Number.isFinite(limit)&&  limit >= 0 ) {
                    result = result.filter((item) => item.price !== undefined && item.price <= limit)
                }
            }
        }
        if (req.query.query) {
            const search = String(req.query.query).toLowerCase().trim()
            result = result.filter((item) => item.title.toLowerCase().includes(search))
        }
        res.json(result)
    } catch (error) {
        console.error('проблема на стороне сервера в toursRouter', error)
        res.status(500).json({ error: 'Ошибка на сервере' }) 

    }
})

toursRouter.get('/:slug', async (req, res) => {
    try{
        const slug = req.params.slug.toLowerCase().trim()
        
        const tour = await getTourBySlug(slug)
        
        if (!tour) return res.status(404).json({ error: 'Тур не найден' })
        res.json(tour)
    } catch(error) {
        console.error('проблема на стороне сервера в toursRouter', error)
        res.status(500).json({ error: 'Ошибка на сервере' }) 
    }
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

toursRouter.post('/sync-practicuma', async (req, res) => {
    const token = req.header('X-Secret-Token')
    const key = process.env.ADMIN_SECRET
    if (!key || token !== key) return res.status(403).json({error: 'Ключ неверный'})
    try {
        const result = await syncPracticumaTours()
        res.status(200).json(result)
    } catch (error) {
        console.error(error)
        res.status(500).json({error: 'Ожидается массив туров или JSON'})
    
    }
})