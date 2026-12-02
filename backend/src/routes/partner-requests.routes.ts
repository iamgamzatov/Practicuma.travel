import { Router } from 'express'
interface PartnerRequest { company: string; name: string; email: string; phone: string; region: string; message: string; id: string; submittedAt: string }
const partnerRequests: PartnerRequest[] = []

export const partnerRequestsRouter = Router()

partnerRequestsRouter.post('/', (req, res) => {
    const company = String(req.body?.company ?? '').trim()
    const name = String(req.body?.name ?? '').trim()
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const phone = String(req.body?.phone ?? '').trim()
    const region = String(req.body?.region ?? '').trim()
    const message = String(req.body?.message ?? '').trim()
    
    if (!company || !name || !email.includes('@') || !phone || !region || !message) {
        return res.status(400).json({ error: 'Заполните все обязательные поля корректно'})
    }
    const submittedAt = new Date().toISOString()
    const newRequest = { id: `partner-${Date.now()}`, company, name, email, phone, region, message, submittedAt }
    partnerRequests.push(newRequest)
    res.status(201).json(newRequest)
})