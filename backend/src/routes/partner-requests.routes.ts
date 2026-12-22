import { Router } from 'express'
import { db } from '../prisma/db'

export const partnerRequestsRouter = Router()

partnerRequestsRouter.post('/', async (req, res) => {
  
    const company = String(req.body?.company ?? '').trim()
    const name = String(req.body?.name ?? '').trim()
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const phone = String(req.body?.phone ?? '').trim()
    const region = String(req.body?.region ?? '').trim()
    const message = String(req.body?.message ?? '').trim()
        
    if (!company || !name || !email.includes('@') || !phone || !region || !message) {
        return res.status(400).json({ error: 'Заполните все обязательные поля корректно'})
    }
    try {
        const newRequest = await db.orm.public.PartnerRequest.create({ company, name, email, phone, region, message })
        res.status(201).json(newRequest)
    } catch (error) {
        console.error('Ошибка при создании в базу данных!', error)
        res.status(500).json({ error: 'Ошибка при создании в базу данных' })
    }
})

partnerRequestsRouter.get('/', async (req, res) => {
    try {
        const resultsRequest = await db.orm.public.PartnerRequest
            .orderBy((t) => t.submittedAt.desc())
            .all()
        res.status(200).json(resultsRequest)
    } catch (error) {
        console.error('Ошибка при получении списка из базы данных', error)
        res.status(500).json( {error: 'Ошибка при получении списка из базы данных'})
    }
})