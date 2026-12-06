import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

router.get('/', async (_request, response, next) => {
  try {
    const result = await query(
      `SELECT city, locality, COUNT(*)::integer AS count
       FROM properties
       GROUP BY city, locality
       ORDER BY count DESC, locality ASC`,
    )

    const cities = [...new Set(result.rows.map((row) => row.city))]
    return response.json({
      success: true,
      data: {
        cities,
        localities: result.rows,
      },
    })
  } catch (error) {
    return next(error)
  }
})

export default router
