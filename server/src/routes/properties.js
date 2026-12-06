import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { isValidPhoneNumber, isValidPositiveBigIntId, sendError } from '../utils/validation.js'

const router = Router()

const queryParameters = new Set([
  'city',
  'locality',
  'listing_type',
  'property_type',
  'bhk',
  'min_bhk',
  'min_price',
  'max_price',
  'furnishing',
  'featured',
  'q',
  'sort',
  'page',
  'limit',
])

const listingTypes = new Set(['rent', 'buy', 'commercial'])
const propertyTypes = new Set([
  'full_house',
  'pg_hostel',
  'flatmates',
  'apartment',
  'independent_house',
  'villa',
  'plot',
  'office',
  'shop',
  'commercial_building',
])
const commercialPropertyTypes = new Set(['office', 'shop', 'commercial_building'])
const furnishingTypes = new Set(['unfurnished', 'semi_furnished', 'fully_furnished', 'not_applicable'])
const propertyStatuses = new Set(['active', 'paused', 'closed'])

const sortOptions = {
  newest: 'created_at DESC, id DESC',
  price_asc: 'price ASC, id ASC',
  price_desc: 'price DESC, id DESC',
  area_asc: 'area_sqft ASC, id ASC',
  area_desc: 'area_sqft DESC, id DESC',
}

const propertyColumns = `
  id, slug, title, description, city, locality, address, listing_type, property_type,
  bhk, bathrooms, area_sqft, price, furnishing, image_url, images, amenities,
  available_from, contact_name, contact_phone, owner_id, owner_email, status, is_featured, is_sample, created_at, updated_at
`

function optionalString(queryObject, name, errors, maxLength = 100) {
  const value = queryObject[name]
  if (value === undefined) return undefined
  if (typeof value !== 'string') {
    errors.push(`${name} must be a single string value.`)
    return undefined
  }

  const normalized = value.trim()
  if (!normalized || normalized.length > maxLength) {
    errors.push(`${name} must contain between 1 and ${maxLength} characters.`)
    return undefined
  }
  return normalized
}

function optionalEnum(queryObject, name, allowedValues, errors) {
  const value = optionalString(queryObject, name, errors, 40)
  if (value === undefined) return undefined
  const normalized = value.toLowerCase()
  if (!allowedValues.has(normalized)) {
    errors.push(`${name} must be one of: ${[...allowedValues].join(', ')}.`)
    return undefined
  }
  return normalized
}

function optionalInteger(queryObject, name, errors, minimum, maximum) {
  const value = optionalString(queryObject, name, errors, 12)
  if (value === undefined) return undefined
  if (!/^\d+$/.test(value)) {
    errors.push(`${name} must be an integer.`)
    return undefined
  }

  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
    errors.push(`${name} must be between ${minimum} and ${maximum}.`)
    return undefined
  }
  return parsed
}

function optionalPrice(queryObject, name, errors) {
  const value = optionalString(queryObject, name, errors, 32)
  if (value === undefined) return undefined
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    errors.push(`${name} must be a non-negative amount with up to two decimal places.`)
    return undefined
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed > 999999999999.99) {
    errors.push(`${name} is outside the supported range.`)
    return undefined
  }
  return value
}

function optionalBoolean(queryObject, name, errors) {
  const value = optionalString(queryObject, name, errors, 10)
  if (value === undefined) return undefined
  if (value === 'true') return true
  if (value === 'false') return false
  errors.push(`${name} must be true or false.`)
  return undefined
}

function validatePropertyQuery(queryObject) {
  const errors = []
  for (const name of Object.keys(queryObject)) {
    if (!queryParameters.has(name)) errors.push(`Unsupported query parameter: ${name}.`)
  }

  const city = optionalString(queryObject, 'city', errors)
  const locality = optionalString(queryObject, 'locality', errors)
  const listingType = optionalEnum(queryObject, 'listing_type', listingTypes, errors)
  const propertyType = optionalEnum(queryObject, 'property_type', propertyTypes, errors)
  const bhk = optionalInteger(queryObject, 'bhk', errors, 1, 20)
  const minBhk = optionalInteger(queryObject, 'min_bhk', errors, 1, 20)
  const minPrice = optionalPrice(queryObject, 'min_price', errors)
  const maxPrice = optionalPrice(queryObject, 'max_price', errors)
  const furnishing = optionalEnum(queryObject, 'furnishing', furnishingTypes, errors)
  const featured = optionalBoolean(queryObject, 'featured', errors)
  const search = optionalString(queryObject, 'q', errors, 100)

  const sort = queryObject.sort === undefined ? 'newest' : optionalString(queryObject, 'sort', errors, 40)
  if (sort !== undefined && !Object.hasOwn(sortOptions, sort)) {
    errors.push(`sort must be one of: ${Object.keys(sortOptions).join(', ')}.`)
  }

  const page = queryObject.page === undefined ? 1 : optionalInteger(queryObject, 'page', errors, 1, 1000000)
  const limit = queryObject.limit === undefined ? 12 : optionalInteger(queryObject, 'limit', errors, 1, 100)

  if (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice)) {
    errors.push('min_price cannot be greater than max_price.')
  }

  return {
    errors,
    filters: { city, locality, listingType, propertyType, bhk, minBhk, minPrice, maxPrice, furnishing, featured, search },
    sort,
    page,
    limit,
  }
}

function validateCreateProperty(body) {
  const errors = []
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object.'] }
  }

  const readText = (key, min, max, fallback) => {
    const raw = body[key]
    if (raw === undefined || raw === null || raw === '') {
      if (fallback !== undefined) return fallback
      errors.push(`${key} is required.`)
      return ''
    }
    if (typeof raw !== 'string') {
      errors.push(`${key} must be a string.`)
      return ''
    }
    const trimmed = raw.trim()
    if (trimmed.length < min || trimmed.length > max) {
      errors.push(`${key} must be between ${min} and ${max} characters.`)
    }
    return trimmed
  }

  const title = readText('title', 5, 180)
  const description = readText('description', 10, 2000)
  const city = readText('city', 2, 80, 'Bengaluru')
  const locality = readText('locality', 2, 100)
  const address = readText('address', 5, 250)
  const listingType = String(body.listing_type ?? '').trim().toLowerCase()
  const propertyType = String(body.property_type ?? '').trim().toLowerCase()
  const furnishing = String(body.furnishing ?? 'semi_furnished').trim().toLowerCase()
  const contactName = readText('contact_name', 2, 100)
  const contactPhone = readText('contact_phone', 7, 25)
  if (contactPhone && !isValidPhoneNumber(contactPhone)) {
    errors.push('contact_phone must be a valid phone number (7 to 15 digits, optional + prefix).')
  }

  if (!listingTypes.has(listingType)) {
    errors.push(`listing_type must be one of: ${[...listingTypes].join(', ')}.`)
  }
  if (!propertyTypes.has(propertyType)) {
    errors.push(`property_type must be one of: ${[...propertyTypes].join(', ')}.`)
  }
  if (listingTypes.has(listingType) && propertyTypes.has(propertyType)) {
    const isCommListing = listingType === 'commercial'
    const isCommProperty = commercialPropertyTypes.has(propertyType)
    if (isCommListing !== isCommProperty) {
      errors.push('Commercial listing_type requires office, shop, or commercial_building property_type.')
    }
  }
  const effectiveFurnishing = propertyType === 'plot' ? 'not_applicable' : furnishing
  if (!furnishingTypes.has(effectiveFurnishing)) {
    errors.push(`furnishing must be one of: ${[...furnishingTypes].join(', ')}.`)
  }

  const areaSqft = Number(body.area_sqft)
  if (!Number.isInteger(areaSqft) || areaSqft <= 0 || areaSqft > 1000000) {
    errors.push('area_sqft must be a positive integer.')
  }

  const price = Number(body.price)
  if (!Number.isFinite(price) || price < 0 || price > 999999999999.99) {
    errors.push('price must be a non-negative number.')
  }

  let bhk = null
  if (body.bhk !== undefined && body.bhk !== null && body.bhk !== '') {
    bhk = Number(body.bhk)
    if (!Number.isInteger(bhk) || bhk < 1 || bhk > 20) {
      errors.push('bhk must be an integer between 1 and 20.')
    }
  }

  let bathrooms = 1
  if (body.bathrooms !== undefined && body.bathrooms !== null && body.bathrooms !== '') {
    bathrooms = Number(body.bathrooms)
    if (!Number.isInteger(bathrooms) || bathrooms < 0 || bathrooms > 20) {
      errors.push('bathrooms must be an integer between 0 and 20.')
    }
  }

  const defaultImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
  const imageUrl = body.image_url ? String(body.image_url).trim() : defaultImage
  if (!/^https?:\/\/.+/.test(imageUrl)) {
    errors.push('image_url must be a valid http:// or https:// URL.')
  }

  let amenities = []
  if (Array.isArray(body.amenities)) {
    amenities = body.amenities
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0, 20)
  }

  let availableFrom = new Date().toISOString().slice(0, 10)
  if (body.available_from) {
    const dateStr = String(body.available_from).trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      errors.push('available_from must use YYYY-MM-DD format.')
    } else {
      availableFrom = dateStr
    }
  }

  const status = body.status === undefined ? 'active' : String(body.status).trim().toLowerCase()
  if (!propertyStatuses.has(status)) {
    errors.push(`status must be one of: ${[...propertyStatuses].join(', ')}.`)
  }

  return {
    errors,
    data: {
      title,
      description,
      city,
      locality,
      address,
      listingType,
      propertyType,
      bhk,
      bathrooms,
      areaSqft,
      price,
      furnishing: effectiveFurnishing,
      imageUrl,
      images: [imageUrl],
      amenities,
      availableFrom,
      contactName,
      contactPhone,
      status,
    },
  }
}

function validateUpdateProperty(body, existing, isFullPut) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object.'] }
  }

  const formatDateValue = (value) => {
    if (!value) return new Date().toISOString().slice(0, 10)
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    const str = String(value).trim()
    return /^\d{4}-\d{2}-\d{2}/.test(str) ? str.slice(0, 10) : str
  }

  if (isFullPut) {
    return validateCreateProperty({
      ...body,
      status: body.status ?? existing.status ?? 'active',
      available_from: body.available_from ?? formatDateValue(existing.available_from),
    })
  }

  const merged = {
    title: body.title !== undefined ? body.title : existing.title,
    description: body.description !== undefined ? body.description : existing.description,
    city: body.city !== undefined ? body.city : existing.city,
    locality: body.locality !== undefined ? body.locality : existing.locality,
    address: body.address !== undefined ? body.address : existing.address,
    listing_type: body.listing_type !== undefined ? body.listing_type : existing.listing_type,
    property_type: body.property_type !== undefined ? body.property_type : existing.property_type,
    bhk: body.bhk !== undefined ? body.bhk : existing.bhk,
    bathrooms: body.bathrooms !== undefined ? body.bathrooms : existing.bathrooms,
    area_sqft: body.area_sqft !== undefined ? body.area_sqft : existing.area_sqft,
    price: body.price !== undefined ? body.price : existing.price,
    furnishing: body.furnishing !== undefined ? body.furnishing : existing.furnishing,
    image_url: body.image_url !== undefined ? body.image_url : existing.image_url,
    amenities: body.amenities !== undefined ? body.amenities : existing.amenities,
    available_from: body.available_from !== undefined ? body.available_from : formatDateValue(existing.available_from),
    contact_name: body.contact_name !== undefined ? body.contact_name : existing.contact_name,
    contact_phone: body.contact_phone !== undefined ? body.contact_phone : existing.contact_phone,
    status: body.status !== undefined ? body.status : (existing.status ?? 'active'),
  }

  return validateCreateProperty(merged)
}

router.get('/', async (request, response, next) => {
  const { errors, filters, sort, page, limit } = validatePropertyQuery(request.query)
  if (errors.length) {
    return sendError(response, 400, 'INVALID_QUERY_PARAMETERS', 'One or more query parameters are invalid.', { details: errors })
  }

  const conditions = []
  const values = []
  const addCondition = (sql, value) => {
    values.push(value)
    conditions.push(sql.replaceAll('?', `$${values.length}`))
  }

  if (filters.city !== undefined) addCondition('LOWER(city) = LOWER(?)', filters.city)
  if (filters.locality !== undefined) addCondition('LOWER(locality) = LOWER(?)', filters.locality)
  if (filters.listingType !== undefined) addCondition('listing_type = ?', filters.listingType)
  if (filters.propertyType !== undefined) addCondition('property_type = ?', filters.propertyType)
  if (filters.bhk !== undefined) addCondition('bhk = ?', filters.bhk)
  if (filters.minBhk !== undefined) addCondition('bhk >= ?', filters.minBhk)
  if (filters.minPrice !== undefined) addCondition('price >= ?', filters.minPrice)
  if (filters.maxPrice !== undefined) addCondition('price <= ?', filters.maxPrice)
  if (filters.furnishing !== undefined) addCondition('furnishing = ?', filters.furnishing)
  if (filters.featured !== undefined) addCondition('is_featured = ?', filters.featured)
  if (filters.search !== undefined) {
    const pattern = `%${filters.search}%`
    addCondition('(title ILIKE ? OR locality ILIKE ? OR city ILIKE ? OR address ILIKE ?)', pattern)
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const offset = (page - 1) * limit

  try {
    const countResult = await query(
      `SELECT COUNT(*)::integer AS total FROM properties ${whereClause}`,
      values,
    )
    const total = countResult.rows[0].total
    const dataValues = [...values, limit, offset]
    const dataResult = await query(
      `SELECT ${propertyColumns}
       FROM properties
       ${whereClause}
       ORDER BY ${sortOptions[sort]}
       LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
      dataValues,
    )
    const totalPages = Math.ceil(total / limit)

    return response.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1 && total > 0,
      },
    })
  } catch (error) {
    return next(error)
  }
})

router.get('/mine', requireAuth, async (request, response, next) => {
  try {
    const result = await query(
      `SELECT ${propertyColumns}
       FROM properties
       WHERE owner_id = $1
       ORDER BY created_at DESC, id DESC`,
      [request.user.id],
    )
    return response.json({ success: true, data: result.rows })
  } catch (error) {
    return next(error)
  }
})

router.get('/:id', async (request, response, next) => {
  const { id } = request.params
  if (!isValidPositiveBigIntId(id)) {
    return sendError(response, 400, 'INVALID_PROPERTY_ID', 'Property ID must be a positive 64-bit integer.')
  }

  try {
    const result = await query(
      `SELECT ${propertyColumns} FROM properties WHERE id = $1`,
      [id],
    )
    if (!result.rows.length) {
      return sendError(response, 404, 'PROPERTY_NOT_FOUND', 'No property exists with that ID.')
    }
    return response.json({ success: true, data: result.rows[0] })
  } catch (error) {
    return next(error)
  }
})

router.post('/', requireAuth, async (request, response, next) => {
  const { errors, data } = validateCreateProperty(request.body)
  if (errors.length) {
    return sendError(response, 400, 'INVALID_PROPERTY_DATA', 'One or more property fields are invalid.', { details: errors })
  }

  try {
    const duplicateCheck = await query(
      `SELECT id FROM properties
       WHERE LOWER(TRIM(title)) = LOWER($1)
         AND LOWER(TRIM(address)) = LOWER($2)
         AND listing_type = $3
         AND property_type = $4
       LIMIT 1`,
      [data.title, data.address, data.listingType, data.propertyType],
    )
    if (duplicateCheck.rows.length > 0) {
      return sendError(
        response,
        409,
        'DUPLICATE_PROPERTY',
        'A listing with this title, address, and type already exists.',
      )
    }

    const slugBase = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
    const slug = `user-${slugBase || 'listing'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

    const result = await query(
      `INSERT INTO properties (
        slug, title, description, city, locality, address, listing_type, property_type,
        bhk, bathrooms, area_sqft, price, furnishing, image_url, images, amenities,
        available_from, contact_name, contact_phone, owner_id, owner_email, status, is_featured, is_sample
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21, $22, FALSE, FALSE
      )
      RETURNING ${propertyColumns}`,
      [
        slug,
        data.title,
        data.description,
        data.city,
        data.locality,
        data.address,
        data.listingType,
        data.propertyType,
        data.bhk,
        data.bathrooms,
        data.areaSqft,
        data.price,
        data.furnishing,
        data.imageUrl,
        data.images,
        data.amenities,
        data.availableFrom,
        data.contactName,
        data.contactPhone,
        request.user.id,
        request.user.email,
        data.status,
      ],
    )

    return response.status(201).json({ success: true, data: result.rows[0] })
  } catch (error) {
    return next(error)
  }
})

async function handleUpdateProperty(request, response, next, isFullPut) {
  const { id } = request.params
  if (!isValidPositiveBigIntId(id)) {
    return sendError(response, 400, 'INVALID_PROPERTY_ID', 'Property ID must be a positive 64-bit integer.')
  }

  try {
    const existingResult = await query(
      `SELECT ${propertyColumns} FROM properties WHERE id = $1`,
      [id],
    )
    if (!existingResult.rows.length) {
      return sendError(response, 404, 'PROPERTY_NOT_FOUND', 'No property exists with that ID.')
    }

    const existing = existingResult.rows[0]
    if (!existing.owner_id || existing.owner_id !== request.user.id) {
      return sendError(
        response,
        403,
        'FORBIDDEN',
        'You do not have permission to modify this property listing.',
      )
    }

    const { errors, data } = validateUpdateProperty(request.body, existing, isFullPut)
    if (errors.length) {
      return sendError(
        response,
        400,
        'INVALID_PROPERTY_DATA',
        'One or more property fields are invalid.',
        { details: errors },
      )
    }

    const duplicateCheck = await query(
      `SELECT id FROM properties
       WHERE id <> $5
         AND LOWER(TRIM(title)) = LOWER($1)
         AND LOWER(TRIM(address)) = LOWER($2)
         AND listing_type = $3
         AND property_type = $4
       LIMIT 1`,
      [data.title, data.address, data.listingType, data.propertyType, id],
    )
    if (duplicateCheck.rows.length > 0) {
      return sendError(
        response,
        409,
        'DUPLICATE_PROPERTY',
        'Another listing with this title, address, and type already exists.',
      )
    }

    const updatedResult = await query(
      `UPDATE properties
       SET title = $1,
           description = $2,
           city = $3,
           locality = $4,
           address = $5,
           listing_type = $6,
           property_type = $7,
           bhk = $8,
           bathrooms = $9,
           area_sqft = $10,
           price = $11,
           furnishing = $12,
           image_url = $13,
           images = $14,
           amenities = $15,
           available_from = $16,
           contact_name = $17,
           contact_phone = $18,
           status = $19
       WHERE id = $20 AND owner_id = $21
       RETURNING ${propertyColumns}`,
      [
        data.title,
        data.description,
        data.city,
        data.locality,
        data.address,
        data.listingType,
        data.propertyType,
        data.bhk,
        data.bathrooms,
        data.areaSqft,
        data.price,
        data.furnishing,
        data.imageUrl,
        data.images,
        data.amenities,
        data.availableFrom,
        data.contactName,
        data.contactPhone,
        data.status,
        id,
        request.user.id,
      ],
    )

    return response.json({ success: true, data: updatedResult.rows[0] })
  } catch (error) {
    return next(error)
  }
}

router.put('/:id', requireAuth, (request, response, next) => handleUpdateProperty(request, response, next, true))
router.patch('/:id', requireAuth, (request, response, next) => handleUpdateProperty(request, response, next, false))

router.delete('/:id', requireAuth, async (request, response, next) => {
  const { id } = request.params
  if (!isValidPositiveBigIntId(id)) {
    return sendError(response, 400, 'INVALID_PROPERTY_ID', 'Property ID must be a positive 64-bit integer.')
  }

  try {
    const existingResult = await query('SELECT id, owner_id FROM properties WHERE id = $1', [id])
    if (!existingResult.rows.length) {
      return sendError(response, 404, 'PROPERTY_NOT_FOUND', 'No property exists with that ID.')
    }

    const existing = existingResult.rows[0]
    if (!existing.owner_id || existing.owner_id !== request.user.id) {
      return sendError(
        response,
        403,
        'FORBIDDEN',
        'You do not have permission to delete this property listing.',
      )
    }

    const deleted = await query(
      'DELETE FROM properties WHERE id = $1 AND owner_id = $2 RETURNING id',
      [id, request.user.id],
    )

    return response.json({ success: true, data: { id: deleted.rows[0].id } })
  } catch (error) {
    return next(error)
  }
})

export default router
