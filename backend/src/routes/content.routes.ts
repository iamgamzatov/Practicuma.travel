import { Router } from 'express'
import { contentItems } from '../data/data'

export const contentRouter = Router()

contentRouter.get('/', (req, res) => {
    let result = contentItems
    if (req.query.type) {
        const type = String(req.query.type).trim().toLowerCase()
        result = result.filter((item) => item.type.toLowerCase().trim() === type)
    }
    res.json(result)
})