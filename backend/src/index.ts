import dotenv from 'dotenv'
import cors from 'cors'
import express, { Request, Response, NextFunction } from 'express'
import { syncPracticumaTours } from './services/practicuma.service'

import { toursRouter } from './routes/tours.routes'
import { mapPointsRouter } from './routes/map-points.routes'
import { contentRouter } from './routes/content.routes'
import { partnerRequestsRouter } from './routes/partner-requests.routes'

dotenv.config()

const PORT = process.env.PORT || 4000
const app = express()
app.use(cors())
app.use(express.json())
app.use('/api/tours', toursRouter)
app.use('/api/map-points', mapPointsRouter)
app.use('/api/content', contentRouter)
app.use('/api/partner-requests', partnerRequestsRouter)
app.get('/api/health', (req, res) => {
    const timestamp = new Date().toISOString()
    res.json( {status : 'ok', timestamp})
})
app.use((req: Request, res: Response) => {
    res.status(404)
    res.json( {error: 'Маршрут не найден'} )
})
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) =>{
    if (err instanceof SyntaxError ) {
        return res.status(400).json( { error: 'переданы некорректные данные' })
    }
    console.error('что-то не так', err)
    res.status(500).json({ error: 'Внутренняя ошибка сервера)'} )

})

app.listen(PORT, () => {
    console.log(`Успех - http://localhost:${PORT}/api/`)
    const intervalMs = 5 * 60 * 1000
    const syncWithPracticuma = async () => {
        try {
            const status = await syncPracticumaTours()
            console.log(status)
        } catch (err) { console.error('Ошибка фонового обновления:', err)}
    }
    syncWithPracticuma()
    setInterval(syncWithPracticuma, intervalMs)
})