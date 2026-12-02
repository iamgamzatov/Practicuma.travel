import { Router } from 'express'
import { mapPoints } from '../data/data'

export const mapPointsRouter = Router()

mapPointsRouter.get('/', (req, res) => {
    let result = mapPoints
    if (req.query.region) {
        const region  = String(req.query.region).trim().toLowerCase()
        result = result.filter((item) => item.region.toLowerCase().trim() === region)
    }
    res.json(result)
})