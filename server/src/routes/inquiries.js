import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { isValidPhoneNumber, isValidPositiveBigIntId, sendError } from '../utils/validation.js'

const router = Router()

function validateInquiryBody(body) {
  const errors = []
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object.'] }
  }

  const propertyIdRaw = body.property_id
  if (!isValidPositiveBigIntId(propertyIdRaw)) {
    errors.push('property_id must be a valid positive property ID.')
  }

  let visitorName = ''
  if (typeof body.visitor_name !== 'string' || !body.visitor_name.trim()) {
    errors.push('visitor_name is required.')
  } else {
    visitorName = body.visitor_name.trim()
    if (visitorName.length < 2 || visitorName.length > 100) {
      errors.push('visitor_name must be between 2 and 100 characters.')
    }
  }

  let visitorPhone = ''
  if (typeof body.visitor_phone !== 'string' || !body.visitor_phone.trim()) {
    errors.push('visitor_phone is required.')
  } else {
    visitorPhone = body.visitor_phone.trim()
    if (!isValidPhoneNumber(visitorPhone)) {
      errors.push('visitor_phone must be a valid phone number (7 to 15 digits, optional + prefix).')
    }
  }

  let message = ''
  if (body.message !== undefined && body.message !== null) {
    if (typeof body.message !== 'string') {
      errors.push('message must be a string.')
    } else {
      message = body.message.trim()
      if (message.length > 1000) {
        errors.push('message must be 1000 characters or fewer.')
      }
    }
  }

  return {
    errors,
    data: {
      propertyId: String(propertyIdRaw ?? '').trim(),
      visitorName,
      visitorPhone,
      message,
    },
  }
}

router.get('/', requireAuth, async (request, response, next) => {
  try {
    const result = await query(
      `SELECT
         i.id,
         i.property_id,
         p.title AS property_title,
         p.locality AS property_locality,
         p.city AS property_city,
         p.listing_type AS property_listing_type,
         i.visitor_name,
         i.visitor_phone,
         i.message,
         i.created_at
       FROM inquiries i
       INNER JOIN properties p ON p.id = i.property_id
       WHERE p.owner_id = $1
       ORDER BY i.created_at DESC, i.id DESC`,
      [request.user.id],
    )

    return response.json({
      success: true,
      data: result.rows,
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/', async (request, response, next) => {
  const { errors, data } = validateInquiryBody(request.body)
  if (errors.length) {
    return sendError(
      response,
      400,
      'INVALID_INQUIRY_DATA',
      'Please check your contact inquiry details.',
      { details: errors },
    )
  }

  try {
    const propertyCheck = await query('SELECT id FROM properties WHERE id = $1', [data.propertyId])
    if (!propertyCheck.rows.length) {
      return sendError(response, 404, 'PROPERTY_NOT_FOUND', 'The referenced property does not exist.')
    }

    const inserted = await query(
      `INSERT INTO inquiries (property_id, visitor_name, visitor_phone, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, property_id, visitor_name, visitor_phone, message, created_at`,
      [data.propertyId, data.visitorName, data.visitorPhone, data.message],
    )

    return response.status(201).json({
      success: true,
      data: inserted.rows[0],
    })
  } catch (error) {
    return next(error)
  }
})

export default router
