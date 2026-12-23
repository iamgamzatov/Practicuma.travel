import "dotenv/config"
import cors from 'cors'
import express, { Request, Response, NextFunction } from 'express'
import { syncPracticumaTours } from './services/practicuma.service'

import { toursRouter } from './routes/tours.routes'
import { mapPointsRouter } from './routes/map-points.routes'
import { contentRouter } from './routes/content.routes'
import { partnerRequestsRouter } from './routes/partner-requests.routes'
import { db } from './prisma/db'


const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map( (item) => item.trim() ).filter(Boolean)
if (allowedOrigins.length === 0) console.warn('Переменная пустая => CORS_ORIGINS пустой!')

const PORT = process.env.PORT || 4000
const app = express()
app.use(cors({origin: allowedOrigins}))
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

function isInvalidJsonBodyError(err: unknown): err is SyntaxError & { status: number; body: string } {
    if (err instanceof SyntaxError){
        return 'status' in err && err.status === 400 && 'body' in err
    }
    return false
}

app.use((err: unknown, req: Request, res: Response, next: NextFunction) =>{
    if (res.headersSent)
        return next(err)

    if (isInvalidJsonBodyError(err)){
        return res.status(400).json( { error: 'Переданы некорректные данные' })
    }
    console.error('что-то не так', err)
    res.status(500).json({ error: 'Внутренняя ошибка сервера'} )

})

let syncTimer: NodeJS.Timeout | undefined
let isShuttingDown = false



const server = app.listen(PORT, () => {
    console.log(`Успех - http://localhost:${PORT}/api/health    `)
    const intervalMs = 50 * 60 * 1000
    const syncWithPracticuma = async () => {
        try {
            const status = await syncPracticumaTours()
            console.log(status)
        } catch (err) { console.error('Ошибка фонового обновления:', err)}
    }
    syncWithPracticuma()
    syncTimer = setInterval(syncWithPracticuma, intervalMs)
})

function shutdown(signal: string) {
    if (isShuttingDown) return
    isShuttingDown = true
    console.log('Сервер останавливается', signal)

    if (syncTimer) clearInterval(syncTimer)
    server.close( async(err) => {
                    let exitCode = 0
                    if (err) {
                        console.error(err)
                        exitCode = 1
                    }
                    try {
                        await db.close()
                    } catch (dbErr) {
                        console.error(dbErr)
                        exitCode = 1
                    }
                    process.exit(exitCode)
    } )
}   

process.on('SIGTERM', () => {
    shutdown('SIGTERM')
})

process.on('SIGINT', () => {
    shutdown('SIGINT')
})