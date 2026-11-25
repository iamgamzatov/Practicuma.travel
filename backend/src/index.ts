import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
dotenv.config()

const PORT = process.env.PORT || 4000
const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
    const timestamp = new Date().toISOString()
    res.json( {status : 'ok', timestamp})
})

app.listen(PORT, () => {
    console.log(`Успех - ${PORT}`)
})